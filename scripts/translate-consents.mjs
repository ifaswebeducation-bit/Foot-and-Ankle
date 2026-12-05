#!/usr/bin/env node
/**
 * One-time static consent translator for Foot & Ankle Clinic.
 *
 * Usage:
 *   GEMINI_API_KEY="your-key" node scripts/translate-consents.mjs
 *   GEMINI_API_KEY="your-key" node scripts/translate-consents.mjs --lang=hi
 *
 * Reads all English consent JSONs in src/data/consents/*.json,
 * translates medical & legal text into hi, gu, pa, ta, ml, kn, mr, bn
 * while preserving markdown formatting (__Heading:__, • bullets)
 * and blank auto-fill placeholders (Patient Name: ____, Dr. ____, etc.),
 * writes src/data/consents/{lang}/{fileName}, and regenerates
 * src/data/consents/translatedRegistry.ts for static Next.js bundling.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONSENTS_DIR = path.resolve(__dirname, "../src/data/consents");
const REGISTRY_PATH = path.join(CONSENTS_DIR, "translatedRegistry.ts");

const TARGET_LANGUAGES = {
  hi: "Hindi (हिन्दी)",
  gu: "Gujarati (ગુજરાતી)",
  pa: "Punjabi (ਪੰਜਾਬੀ)",
  ta: "Tamil (தமிழ்)",
  ml: "Malayalam (മലയാളം)",
  kn: "Kannada (ಕನ್ನಡ)",
  mr: "Marathi (मराठी)",
  bn: "Bengali (বাংলা)",
};

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error("Error: GEMINI_API_KEY environment variable is required.");
  console.error('Example: GEMINI_API_KEY="..." node scripts/translate-consents.mjs');
  process.exit(1);
}

const langArg = process.argv.find((a) => a.startsWith("--lang="));
const requestedLangs = langArg
  ? [langArg.split("=")[1]].filter((l) => l in TARGET_LANGUAGES)
  : Object.keys(TARGET_LANGUAGES);

if (requestedLangs.length === 0) {
  console.error(`Invalid --lang value. Valid: ${Object.keys(TARGET_LANGUAGES).join(", ")}`);
  process.exit(1);
}

function toTemplateId(fileName) {
  return fileName
    .replace(/\.json$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

async function translateText(text, langCode, langName) {
  const prompt = `You are a certified medical and legal translator for orthopedic surgical consent forms in India.
Translate the following English surgical consent text into ${langName} (${langCode}).

STRICT RULES:
1. Preserve ALL markdown formatting exactly: __Heading:__ markers, • bullet symbols, and line breaks.
2. Keep blank auto-fill markers and English field prefixes intact so the app's regex auto-fill continues to work:
   - Keep "Patient Name: ____" or "__Patient Name:__ ____"
   - Keep "Age/Sex: ____" or "__Age/Sex:__ ____"
   - Keep "CR Number: ____" or "__CR Number:__ ____"
   - Keep "Dr. ____"
   - Keep "Surgeon's Name: ____" or "__Surgeon's Name:__ ____"
   - Keep "Witness Name: ____" or "__Witness Name:__ ____"
   - Keep "Date: ____" or "__Date:__ ____"
   - Keep "__Patient Consent:__" and "__Surgeon Declaration:__" section headers recognizable.
3. Translate all medical/legal explanations accurately, clearly, and respectfully in ${langName}.
4. Output ONLY the translated text — no commentary, no code fences.

TEXT TO TRANSLATE:
${text}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.1 },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const translated = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!translated) {
    throw new Error("Empty translation returned from Gemini API.");
  }
  return translated.trim();
}

async function rebuildRegistry(allJsonFiles) {
  const imports = [];
  const entriesByLang = {};

  for (const lang of Object.keys(TARGET_LANGUAGES)) {
    const langDir = path.join(CONSENTS_DIR, lang);
    let existingFiles = [];
    try {
      existingFiles = await fs.readdir(langDir);
    } catch {
      continue;
    }

    const langEntries = [];
    for (const fileName of allJsonFiles) {
      if (!existingFiles.includes(fileName)) continue;
      const id = toTemplateId(fileName);
      const varName = `${lang}_${id.replace(/[^a-z0-9]/g, "_")}`;
      imports.push(`import ${varName} from "./${lang}/${fileName}";`);
      langEntries.push(`    "${id}": ${varName} as ConsentRawFile,`);
    }

    if (langEntries.length > 0) {
      entriesByLang[lang] = langEntries.join("\n");
    }
  }

  const registryBody = Object.entries(entriesByLang)
    .map(([lang, body]) => `  ${lang}: {\n${body}\n  },`)
    .join("\n");

  const content = `import type { ConsentLanguage, ConsentRawFile } from "@/lib/types";
${imports.length > 0 ? "\n" + imports.join("\n") : ""}

/**
 * Static registry of pre-translated consent JSON files.
 * Populated automatically when running \`node scripts/translate-consents.mjs\`.
 */
export const TRANSLATED_CONSENTS: Partial<
  Record<Exclude<ConsentLanguage, "en">, Record<string, ConsentRawFile>>
> = {
${registryBody}
};
`;

  await fs.writeFile(REGISTRY_PATH, content, "utf8");
}

async function main() {
  const entries = await fs.readdir(CONSENTS_DIR, { withFileTypes: true });
  const jsonFiles = entries
    .filter(
      (e) =>
        e.isFile() &&
        e.name.endsWith(".json") &&
        e.name !== "Foot and Ankle Examination.json",
    )
    .map((e) => e.name)
    .sort();

  console.log(`Found ${jsonFiles.length} consent JSON files.`);

  for (const lang of requestedLangs) {
    const langName = TARGET_LANGUAGES[lang];
    const outDir = path.join(CONSENTS_DIR, lang);
    await fs.mkdir(outDir, { recursive: true });
    console.log(`\n=== Translating to ${langName} (${lang}) ===`);

    for (const fileName of jsonFiles) {
      const outPath = path.join(outDir, fileName);
      try {
        await fs.access(outPath);
        console.log(`  [skip] ${fileName} (already exists)`);
        continue;
      } catch {
        // File does not exist yet — translate
      }

      const raw = JSON.parse(
        await fs.readFile(path.join(CONSENTS_DIR, fileName), "utf8"),
      );
      const translatedChunks = [];
      for (const chunk of raw.chunks) {
        const translatedText = await translateText(chunk.text, lang, langName);
        translatedChunks.push({
          ...chunk,
          text: translatedText,
        });
      }

      const translatedJson = {
        ...raw,
        language: lang,
        chunks: translatedChunks,
      };

      await fs.writeFile(
        outPath,
        JSON.stringify(translatedJson, null, 2),
        "utf8",
      );
      console.log(`  [done] ${fileName}`);
    }
  }

  await rebuildRegistry(jsonFiles);
  console.log(`\nUpdated static registry at ${REGISTRY_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
