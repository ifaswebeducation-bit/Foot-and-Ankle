import type {
  ClinicProfile,
  ConsentEntry,
  ConsentLanguage,
  ConsentProcedure,
  ConsentRawFile,
  ParsedConsentSection,
  PatientInfo,
} from "./types";

/**
 * Unescape docx-to-markdown artifacts:
 * \. -> .  \( -> (  \) -> )  \- -> -  \_ -> _  \+ -> +
 */
export function unescapeConsentText(text: string): string {
  return text
    .replace(/\\\./g, ".")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\-/g, "-")
    .replace(/\\_/g, "_")
    .replace(/\\\+/g, "+");
}

/**
 * Parse a consent JSON file into structured body sections and signature clauses,
 * preserving every legal clause 100% verbatim.
 */
export function parseConsentJson(
  raw: ConsentRawFile,
  fileName: string,
  language: ConsentLanguage = "en",
  isFallbackEnglish = false,
): ConsentProcedure {
  const stitched = raw.chunks.map((c) => c.text).join("\n\n");
  const unescaped = unescapeConsentText(stitched);

  // Extract procedure name from first __...Consent Form__ heading or fallback to fileName
  const firstLineMatch = unescaped.match(/__([^_\n]+Consent Form)__/i);
  let procedureName = firstLineMatch
    ? firstLineMatch[1].replace(/\s*Consent Form\s*/i, "").trim()
    : fileName.replace(".json", "").replace(/_/g, " ").trim();

  // Handle known source typo in Calcaneum malunion.json if present in title
  if (/calaneus/i.test(procedureName)) {
    procedureName = procedureName.replace(/calaneus/gi, "Calcaneum");
  }

  // Extract department header if present
  const deptMatch = unescaped.match(/__(Foot & Ankle Unit[^_\n]*)__/i);
  const departmentHeader = deptMatch
    ? deptMatch[1].trim()
    : "Foot & Ankle Unit, Department of Orthopedics";

  // Separate body from trailing signature block (__Patient Consent:__ ...)
  const sigSplitIdx = unescaped.search(/__\s*Patient Consent\s*:?\s*__/i);
  const bodyRaw =
    sigSplitIdx !== -1 ? unescaped.slice(0, sigSplitIdx) : unescaped;
  const sigRaw = sigSplitIdx !== -1 ? unescaped.slice(sigSplitIdx) : "";

  const signatureClauses = extractSignatureClauses(sigRaw, procedureName);
  const bodySections = parseBodySections(bodyRaw);

  const id = fileName
    .replace(".json", "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  return {
    id,
    fileName,
    procedureName,
    departmentHeader,
    language,
    isFallbackEnglish,
    bodySections,
    signatureClauses,
  };
}

function extractSignatureClauses(sigRaw: string, procedureName: string) {
  let patientConsentText = `I consent to undergo the proposed ${procedureName} procedure.`;
  let surgeonDeclarationText =
    "I have discussed the contents of this form with the patient, and I have addressed all of the patient’s concerns and expectations.";

  if (!sigRaw) return { patientConsentText, surgeonDeclarationText };

  const pcMatch = sigRaw.match(
    /__\s*Patient Consent\s*:?\s*__\s*\n+([^\n•]+)/i,
  );
  if (pcMatch?.[1]?.trim()) {
    patientConsentText = pcMatch[1].replace(/__/g, "").trim();
  }

  const sdMatch = sigRaw.match(
    /__\s*Surgeon Declaration\s*:?\s*__\s*\n+([^\n•]+)/i,
  );
  if (sdMatch?.[1]?.trim()) {
    surgeonDeclarationText = sdMatch[1].replace(/__/g, "").trim();
  }

  return { patientConsentText, surgeonDeclarationText };
}

function parseBodySections(bodyRaw: string): ParsedConsentSection[] {
  const lines = bodyRaw.split(/\r?\n/);
  const sections: ParsedConsentSection[] = [];
  let current: ParsedConsentSection | null = null;
  let currentBullets: string[] = [];

  const flushBullets = () => {
    if (current && currentBullets.length > 0) {
      current.blocks.push({
        type: "bullet-list",
        items: [...currentBullets],
      });
      currentBullets = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushBullets();
      continue;
    }

    // Check if standalone bold heading line: __Some Heading:__ (and not a bullet)
    const headingMatch = line.match(/^__([^_]+?)__\s*:?\s*$/);
    if (headingMatch) {
      const title = headingMatch[1].replace(/:$/, "").trim();
      const lower = title.toLowerCase();

      // Skip top-level form title and department header (rendered in our clean header)
      if (
        lower.includes("consent form") ||
        lower.includes("foot & ankle unit")
      ) {
        continue;
      }

      flushBullets();
      current = {
        id: `sec-${sections.length}`,
        title,
        category: classifySection(title),
        blocks: [],
      };
      sections.push(current);
      continue;
    }

    // Ensure a section exists if text appears before first heading
    if (!current) {
      current = {
        id: `sec-${sections.length}`,
        title: "Overview",
        category: "general",
        blocks: [],
      };
      sections.push(current);
    }

    // Bullet line
    if (line.startsWith("•")) {
      const bulletText = line.replace(/^•\s*/, "").trim();
      if (bulletText) {
        currentBullets.push(bulletText);
      }
      continue;
    }

    // Regular paragraph
    flushBullets();
    current.blocks.push({
      type: "paragraph",
      text: line,
    });
  }

  flushBullets();
  return sections;
}

function classifySection(title: string): ParsedConsentSection["category"] {
  const lower = title.toLowerCase();
  if (lower.includes("patient information")) return "patient-info";
  if (lower.includes("introduction")) return "introduction";
  if (lower.includes("purpose")) return "purpose";
  if (lower.includes("potential benefits")) return "benefits";
  if (lower.includes("potential risks")) return "risks";
  if (lower.includes("anesthetic risks")) return "anesthetic-risks";
  if (lower.includes("alternatives")) return "alternatives";
  if (lower.includes("additional procedures")) return "additional";
  if (lower.includes("imaging consent")) return "imaging";
  if (lower.includes("use of images")) return "images-use";
  if (lower.includes("understanding and consent")) return "understanding";
  return "general";
}

export interface AutoFillContext {
  patient: PatientInfo;
  clinicProfile: ClinicProfile | null;
  consent: ConsentEntry;
}

/**
 * Live blank auto-fill: replaces underscore placeholders with activeCase + clinicProfile values.
 */
export function interpolateConsentText(
  text: string,
  ctx: AutoFillContext,
): string {
  const { patient, clinicProfile, consent } = ctx;
  const blank = "________________";

  const ageSexValue =
    patient.age || patient.sex
      ? `${patient.age || "—"} / ${patient.sex || "—"}`
      : blank;

  const doctorName = clinicProfile?.doctorName?.trim() || blank;
  const patientName = patient.name?.trim() || blank;
  const crNumber = patient.crNumber?.trim() || blank;
  const witnessName = consent.witnessName?.trim() || blank;
  const dateStr = patient.date?.trim() || blank;

  return text
    .replace(/(__?Patient Name:__?\s*)_{3,}/gi, `$1${patientName}`)
    .replace(/(__?Age\/Sex:__?\s*)_{3,}/gi, `$1${ageSexValue}`)
    .replace(/(__?CR Number:__?\s*)_{3,}/gi, `$1${crNumber}`)
    .replace(/(Dr\.\s*)_{3,}/gi, `$1${doctorName}`)
    .replace(/(__?Surgeon[’']s Name:__?\s*)_{3,}/gi, `$1${doctorName}`)
    .replace(/(__?Witness Name:__?\s*)_{3,}/gi, `$1${witnessName}`)
    .replace(/(__?Date:__?\s*)_{3,}/gi, `$1${dateStr}`)
    .replace(/(__?ਮਰੀਜ਼ ਦਾ ਨਾਮ:__?\s*)_{3,}/g, `$1${patientName}`)
    .replace(/(__?ਉਮਰ\/ਲਿੰਗ:__?\s*)_{3,}/g, `$1${ageSexValue}`)
    .replace(/(__?(?:CR|ਸੀ\.ਆਰ\.) ਨੰਬਰ:__?\s*)_{3,}/gi, `$1${crNumber}`)
    .replace(/(ਡਾ\.\s*)_{3,}/g, `$1${doctorName}`)
    .replace(/(__?ਸਰਜਨ ਦਾ ਨਾਮ:__?\s*)_{3,}/g, `$1${doctorName}`)
    .replace(/(__?ਗਵਾਹ ਦਾ ਨਾਮ:__?\s*)_{3,}/g, `$1${witnessName}`)
    .replace(/(__?(?:ਮਿਤੀ|ਤਾਰੀਖ਼|ਤਾਰੀਖ):__?\s*)_{3,}/g, `$1${dateStr}`)
    .replace(/(__?நோயாளியின் பெயர்:__?\s*)_{3,}/g, `$1${patientName}`)
    .replace(/(__?வயது\/பாலினம்:__?\s*)_{3,}/g, `$1${ageSexValue}`)
    .replace(/(__?(?:CR|சி\.ஆர்\.) எண்:__?\s*)_{3,}/gi, `$1${crNumber}`)
    .replace(/((?:டாக்டர்|மருத்துவர்|Dr)\.?\s*)_{3,}/gi, `$1${doctorName}`)
    .replace(/(__?அறுவை சிகிச்சை நிபுணரின் பெயர்:__?\s*)_{3,}/g, `$1${doctorName}`)
    .replace(/(__?சாட்சியின் பெயர்:__?\s*)_{3,}/g, `$1${witnessName}`)
    .replace(/(__?தேதி:__?\s*)_{3,}/g, `$1${dateStr}`)
    .replace(/(__?രോഗിയുടെ പേര്:__?\s*)_{3,}/g, `$1${patientName}`)
    .replace(/(__?പ്രായം\/ലിംഗം:__?\s*)_{3,}/g, `$1${ageSexValue}`)
    .replace(/(__?CR നമ്പർ:__?\s*)_{3,}/gi, `$1${crNumber}`)
    .replace(/(ഡോ\.\s*)_{3,}/g, `$1${doctorName}`)
    .replace(/(__?സർജന്റെ പേര്:__?\s*)_{3,}/g, `$1${doctorName}`)
    .replace(/(__?സാക്ഷിയുടെ പേര്:__?\s*)_{3,}/g, `$1${witnessName}`)
    .replace(/(__?തീയതി:__?\s*)_{3,}/g, `$1${dateStr}`)
    .replace(/(__?ರೋಗಿಯ ಹೆಸರು:__?\s*)_{3,}/g, `$1${patientName}`)
    .replace(/(__?ವಯಸ್ಸು\/ಲಿಂಗ:__?\s*)_{3,}/g, `$1${ageSexValue}`)
    .replace(/(__?CR ಸಂಖ್ಯೆ:__?\s*)_{3,}/gi, `$1${crNumber}`)
    .replace(/(ಡಾ\.\s*)_{3,}/g, `$1${doctorName}`)
    .replace(/(__?ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರ ಹೆಸರು:__?\s*)_{3,}/g, `$1${doctorName}`)
    .replace(/(__?ಸಾಕ್ಷಿಯ ಹೆಸರು:__?\s*)_{3,}/g, `$1${witnessName}`)
    .replace(/(__?ದಿನಾಂಕ:__?\s*)_{3,}/g, `$1${dateStr}`);
}
