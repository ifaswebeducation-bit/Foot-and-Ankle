import type {
  ConsentLanguage,
  ConsentProcedure,
  ConsentRawFile,
} from "./types";
import { parseConsentJson } from "./consentParser";
import { TRANSLATED_CONSENTS } from "@/data/consents/translatedRegistry";

import ankleArthroscopy from "@/data/consents/Ankle arthroscopy.json";
import halluxValgus from "@/data/consents/Hallux valgus_varus.json";
import achillesRepair from "@/data/consents/Achilles tendon repair.json";
import achillesLengthening from "@/data/consents/Achilles lengthening.json";
import ankleArthroplasty from "@/data/consents/Ankle arthroplasty.json";
import ankleFusion from "@/data/consents/Ankle fusion.json";
import blairFusion from "@/data/consents/Blair fusion.json";
import brostrom from "@/data/consents/Broström procedure.json";
import calcMalunion from "@/data/consents/Calcaneum malunion.json";
import calcOsteotomy from "@/data/consents/Calcaneus osteotomy.json";
import cavovarus from "@/data/consents/Cavovarus reconstruction.json";
import flatfoot from "@/data/consents/Flatfoot reconstruction.json";
import gastrocnemius from "@/data/consents/Gastrocnemius Recession.json";
import ilizarov from "@/data/consents/Ilizarov deformity correction.json";
import lisfranc from "@/data/consents/Lisfranc fusion.json";
import morton from "@/data/consents/Mortons Neuroma Excision.json";
import oats from "@/data/consents/OATS_Cartilage Procedure for Osteochondral Defects.json";
import orifCalcaneus from "@/data/consents/ORIF Calcaneus Fracture.json";
import orifMalleolar from "@/data/consents/ORIF Malleolar_Chaput Fracture.json";
import orifMetatarsal from "@/data/consents/ORIF Metatarsal_Phalangeal Fractures.json";
import orifMidfoot from "@/data/consents/ORIF Midfoot Injury.json";
import orifPilon from "@/data/consents/ORIF Pilon Fracture.json";
import orifTalus from "@/data/consents/ORIF Talus Fracture.json";
import peroneal from "@/data/consents/Peroneal Tendon Dislocation.json";
import plantarFascia from "@/data/consents/Plantar Fascia Release.json";
import softTissue from "@/data/consents/Soft Tissue Procedures_Skin Grafts_Flaps.json";
import subtalarFusion from "@/data/consents/Subtalar fusion.json";
import talusMalunion from "@/data/consents/Talus malunion.json";
import tendonTransfer from "@/data/consents/Tendon Transfer Surgery.json";
import tripleArthrodesis from "@/data/consents/Triple arthrodesis.json";
import ttcFusion from "@/data/consents/TTC Fusion.json";

const consentFiles: { file: ConsentRawFile; name: string }[] = [
  { file: ankleArthroscopy as ConsentRawFile, name: "Ankle arthroscopy.json" },
  { file: halluxValgus as ConsentRawFile, name: "Hallux valgus_varus.json" },
  { file: achillesRepair as ConsentRawFile, name: "Achilles tendon repair.json" },
  { file: achillesLengthening as ConsentRawFile, name: "Achilles lengthening.json" },
  { file: ankleArthroplasty as ConsentRawFile, name: "Ankle arthroplasty.json" },
  { file: ankleFusion as ConsentRawFile, name: "Ankle fusion.json" },
  { file: blairFusion as ConsentRawFile, name: "Blair fusion.json" },
  { file: brostrom as ConsentRawFile, name: "Broström procedure.json" },
  { file: calcMalunion as ConsentRawFile, name: "Calcaneum malunion.json" },
  { file: calcOsteotomy as ConsentRawFile, name: "Calcaneus osteotomy.json" },
  { file: cavovarus as ConsentRawFile, name: "Cavovarus reconstruction.json" },
  { file: flatfoot as ConsentRawFile, name: "Flatfoot reconstruction.json" },
  { file: gastrocnemius as ConsentRawFile, name: "Gastrocnemius Recession.json" },
  { file: ilizarov as ConsentRawFile, name: "Ilizarov deformity correction.json" },
  { file: lisfranc as ConsentRawFile, name: "Lisfranc fusion.json" },
  { file: morton as ConsentRawFile, name: "Mortons Neuroma Excision.json" },
  {
    file: oats as ConsentRawFile,
    name: "OATS_Cartilage Procedure for Osteochondral Defects.json",
  },
  { file: orifCalcaneus as ConsentRawFile, name: "ORIF Calcaneus Fracture.json" },
  {
    file: orifMalleolar as ConsentRawFile,
    name: "ORIF Malleolar_Chaput Fracture.json",
  },
  {
    file: orifMetatarsal as ConsentRawFile,
    name: "ORIF Metatarsal_Phalangeal Fractures.json",
  },
  { file: orifMidfoot as ConsentRawFile, name: "ORIF Midfoot Injury.json" },
  { file: orifPilon as ConsentRawFile, name: "ORIF Pilon Fracture.json" },
  { file: orifTalus as ConsentRawFile, name: "ORIF Talus Fracture.json" },
  {
    file: peroneal as ConsentRawFile,
    name: "Peroneal Tendon Dislocation.json",
  },
  { file: plantarFascia as ConsentRawFile, name: "Plantar Fascia Release.json" },
  {
    file: softTissue as ConsentRawFile,
    name: "Soft Tissue Procedures_Skin Grafts_Flaps.json",
  },
  { file: subtalarFusion as ConsentRawFile, name: "Subtalar fusion.json" },
  { file: talusMalunion as ConsentRawFile, name: "Talus malunion.json" },
  {
    file: tendonTransfer as ConsentRawFile,
    name: "Tendon Transfer Surgery.json",
  },
  { file: tripleArthrodesis as ConsentRawFile, name: "Triple arthrodesis.json" },
  { file: ttcFusion as ConsentRawFile, name: "TTC Fusion.json" },
];

let _cached: ConsentProcedure[] | null = null;

export function getAllConsents(): ConsentProcedure[] {
  if (_cached) return _cached;
  _cached = consentFiles.map((cf) => parseConsentJson(cf.file, cf.name));
  _cached.sort((a, b) => a.procedureName.localeCompare(b.procedureName));
  return _cached;
}

export function getConsentByIdOrName(idOrName: string): ConsentProcedure | undefined {
  if (!idOrName) return undefined;
  return getAllConsents().find(
    (c) => c.id === idOrName || c.procedureName === idOrName,
  );
}

const _langCache = new Map<string, ConsentProcedure>();

/**
 * Load a consent procedure in the requested language.
 * Reads pre-translated JSON from src/data/consents/{lang}/{templateId}.json (via static registry),
 * falling back cleanly to English with `isFallbackEnglish: true` if not yet generated.
 */
export function getConsentContent(
  templateId: string,
  lang: ConsentLanguage = "en",
): ConsentProcedure | undefined {
  const english = getConsentByIdOrName(templateId);
  if (!english) return undefined;
  if (lang === "en") return english;

  const cacheKey = `${lang}:${english.id}`;
  const cached = _langCache.get(cacheKey);
  if (cached) return cached;

  const langMap = TRANSLATED_CONSENTS[lang];
  const normalizedId = english.id.trim().toLowerCase();
  const normalizedFileKey = english.fileName
    .trim()
    .replace(/\.json$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const rawTranslated =
    langMap?.[english.id] ||
    langMap?.[normalizedId] ||
    langMap?.[normalizedFileKey] ||
    langMap?.[english.fileName];
  if (rawTranslated) {
    const parsed = parseConsentJson(rawTranslated, english.fileName, lang, false);
    _langCache.set(cacheKey, parsed);
    return parsed;
  }

  // Fallback to English with subtle pending notice flag
  const fallback: ConsentProcedure = {
    ...english,
    language: lang,
    isFallbackEnglish: true,
  };
  _langCache.set(cacheKey, fallback);
  return fallback;
}
