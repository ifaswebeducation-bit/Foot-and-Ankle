import type { InvestigationModality } from "@/lib/types";

export interface InvestigationModalityConfig {
  id: InvestigationModality;
  label: string;
  shortLabel: string;
  studies: string[];
  hasOtherText?: boolean;
  otherPlaceholder?: string;
  quickTags?: string[];
  hasNote?: boolean;
  notePlaceholder?: string;
  usgSpecificAreas?: string[];
}

export const INVESTIGATIONS_CATALOG: InvestigationModalityConfig[] = [
  {
    id: "xray-ankle",
    label: "X-Ray — Ankle",
    shortLabel: "X-Ray Ankle",
    studies: [
      "Ankle AP",
      "Ankle Lateral",
      "Ankle Mortise",
      "Weightbearing Ankle AP & Lateral",
      "Hindfoot Alignment View (Saltzman)",
    ],
    hasOtherText: true,
    otherPlaceholder: "Other Ankle X-Ray (free text)...",
  },
  {
    id: "xray-foot",
    label: "X-Ray — Foot",
    shortLabel: "X-Ray Foot",
    studies: [
      "Foot AP",
      "Foot Oblique",
      "Foot Weightbearing Lateral",
      "Broden's View",
      "Sesamoid View",
    ],
    hasOtherText: true,
    otherPlaceholder: "Other Foot X-Ray (free text)...",
  },
  {
    id: "ct",
    label: "CT Scan",
    shortLabel: "CT Scan",
    studies: ["CT Ankle", "CT Foot"],
    quickTags: ["With 3D Reconstruction", "Weightbearing CT"],
    hasNote: true,
    notePlaceholder: "Custom clinical note for CT...",
  },
  {
    id: "mri",
    label: "MRI",
    shortLabel: "MRI",
    studies: ["MRI Ankle", "MRI Foot"],
    hasNote: true,
    notePlaceholder: "e.g., specific ligament/tendon/osteochondral lesion focus...",
  },
  {
    id: "usg",
    label: "USG (Ultrasound)",
    shortLabel: "USG",
    studies: ["USG Ankle", "USG Foot — Specific Area"],
    usgSpecificAreas: [
      "Plantar Fascia (Plantar Fasciitis)",
      "Achilles Tendon",
      "Peroneal Tendons",
      "Tibialis Posterior Tendon",
      "Tarsal Tunnel",
      "Morton's Neuroma / Interdigital Space",
    ],
  },
  {
    id: "other",
    label: "Other Investigations",
    shortLabel: "Other",
    studies: [],
    hasOtherText: true,
    otherPlaceholder: "Add any additional imaging or lab investigation...",
  },
];
