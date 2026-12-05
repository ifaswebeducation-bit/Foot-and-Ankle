import type {
  FootAnkleExamState,
  PathologyModulesState,
} from "@/lib/types";

export const EXAM_SECTIONS = [
  { id: "footwear-gait", label: "1. Footwear & Gait" },
  { id: "standing-inspection", label: "2. Standing Inspection" },
  { id: "palpation-vascular", label: "3. Palpation & Vascular" },
  { id: "deformity", label: "4. Deformity" },
  { id: "movements", label: "5. Movements (ROM)" },
  { id: "neurology", label: "6. Neurology" },
  { id: "special-tests", label: "7. Special Tests" },
  { id: "diagnosis-plan", label: "8. Diagnosis & Plan" },
  { id: "surgical-consent", label: "9. Surgical Consent" },
] as const;

export const FOOTWEAR_MODIFICATION_OPTIONS = [
  "Shoe Raise",
  "Heel Raise",
  "Insoles",
  "Flat Borders",
  "Wedges",
  "Others",
];

export const WEAR_PATTERN_OPTIONS = [
  "Medial",
  "Lateral",
  "Heel",
  "Anterior",
  "Others",
];

export const WALKING_AID_OPTIONS = [
  "None",
  "Walker",
  "Crutches",
  "Cane",
  "Others",
];

export const ORTHOTIC_OPTIONS = [
  "None",
  "AFO",
  "KAFO",
  "CAM Boot",
  "FRO",
  "Soft Braces",
  "Others",
];

export const GAIT_PATTERN_OPTIONS = [
  "Normal",
  "Antalgic",
  "Short Limb",
  "High Steppage",
  "Broad Based",
  "Others",
];

export const HEEL_STRIKE_ROCKER_OPTIONS = [
  "Rocker 1",
  "Rocker 2",
  "Rocker 3",
];

export const STANCE_ARCH_OPTIONS = ["Normal", "Collapsed", "High"];

export const LIFT_OFF_OPTIONS = ["Foot Inversion", "Arches", "Supination"];

export const WEIGHT_BEARING_BORDER_OPTIONS = [
  "Medial Border",
  "Equal",
  "Lateral Border",
];

export const LOCAL_FINDINGS_OPTIONS = [
  "Swelling",
  "Scar",
  "Sinus",
  "Erythema",
  "Bruise",
  "Edema",
  "Varicosities",
];

export const RAY_TOE_DEFORMITY_OPTIONS = [
  "Hallux Varus",
  "Hallux Valgus",
  "Claw Toe",
  "Mallet Toe",
  "Hammer Toe",
  "Syndactyly",
  "Polydactyly",
  "Others",
];

export const TENDERNESS_LANDMARK_OPTIONS = [
  "None",
  "Medial Malleolus (MM)",
  "Lateral Malleolus (LM)",
  "Ankle Joint Line",
  "Tendo-Achilles (TA)",
];

export interface RomDefinition {
  id: string;
  joint: string;
  movement: string;
  normalRange: string;
  normalUpper: string;
}

export const ROM_DEFINITIONS: RomDefinition[] = [
  {
    id: "ankle_df",
    joint: "Ankle",
    movement: "Dorsiflexion",
    normalRange: "0–15°",
    normalUpper: "15°",
  },
  {
    id: "ankle_pf",
    joint: "Ankle",
    movement: "Plantarflexion",
    normalRange: "0–55°",
    normalUpper: "55°",
  },
  {
    id: "subtalar_inv",
    joint: "Subtalar",
    movement: "Inversion",
    normalRange: "0–20°",
    normalUpper: "20°",
  },
  {
    id: "subtalar_ev",
    joint: "Subtalar",
    movement: "Eversion",
    normalRange: "0–10°",
    normalUpper: "10°",
  },
  {
    id: "midfoot_add",
    joint: "Midfoot",
    movement: "Adduction",
    normalRange: "Full",
    normalUpper: "Full",
  },
  {
    id: "midfoot_abd",
    joint: "Midfoot",
    movement: "Abduction",
    normalRange: "Full",
    normalUpper: "Full",
  },
  {
    id: "midfoot_pron",
    joint: "Midfoot",
    movement: "Pronation (DF+EV+ABD)",
    normalRange: "0–20°",
    normalUpper: "20°",
  },
  {
    id: "midfoot_sup",
    joint: "Midfoot",
    movement: "Supination (PF+IN+ADD)",
    normalRange: "0–35°",
    normalUpper: "35°",
  },
  {
    id: "mtpj_flex",
    joint: "MTPJ",
    movement: "Flexion",
    normalRange: "0–40°",
    normalUpper: "40°",
  },
  {
    id: "mtpj_ext",
    joint: "MTPJ",
    movement: "Extension",
    normalRange: "0–65°",
    normalUpper: "65°",
  },
  {
    id: "ipj_flex",
    joint: "IPJ",
    movement: "Flexion",
    normalRange: "0–60°",
    normalUpper: "60°",
  },
  {
    id: "ipj_ext",
    joint: "IPJ",
    movement: "Extension",
    normalRange: "0°",
    normalUpper: "0°",
  },
];

export const SENSORY_DERMATOMES = [
  {
    id: "l4" as const,
    root: "L4",
    description: "Medial border of foot (Saphenous N)",
  },
  {
    id: "l5" as const,
    root: "L5",
    description: "1st web space (Deep Peroneal N)",
  },
  {
    id: "s1" as const,
    root: "S1",
    description: "Lateral border & sole (Sural N)",
  },
];

export const MOTOR_MYOTOMES = [
  {
    id: "l4" as const,
    root: "L4",
    description: "Tibialis Anterior (Ankle Dorsiflexion)",
  },
  {
    id: "l5" as const,
    root: "L5",
    description: "EHL (Toe Dorsiflexion)",
  },
  {
    id: "s1" as const,
    root: "S1",
    description: "Peroneal muscles / Ankle Plantarflexion",
  },
];

export interface SpecialTestGroup {
  group: string;
  tests: { id: string; label: string }[];
}

export const SPECIAL_TEST_GROUPS: SpecialTestGroup[] = [
  {
    group: "Ankle Instability",
    tests: [
      { id: "anterior_drawer", label: "Anterior Drawer Test (Brostrom – ATFL)" },
      { id: "inversion_stress", label: "Inversion Stress Test (CFL)" },
      { id: "lateral_stress", label: "Lateral Stress Test (ITFL)" },
    ],
  },
  {
    group: "Tendo-Achilles",
    tests: [
      { id: "heel_lag", label: "Heel Lag" },
      { id: "palpable_gap", label: "Palpable Gap" },
      { id: "thompson_squeeze", label: "Thompson Squeeze Test" },
      { id: "obrien_needle", label: "O'Brien Needle Test" },
    ],
  },
  {
    group: "PTTD",
    tests: [
      { id: "resisted_inv_pf", label: "Resisted Inversion & Plantarflexion" },
      { id: "heel_raise_test", label: "Double & Single Heel Raise Test" },
      { id: "too_many_toes_pttd", label: "Too Many Toes Sign" },
      { id: "peroneal_instability", label: "Peroneal Tendon Instability Test" },
    ],
  },
  {
    group: "Tarsal Tunnel Syndrome",
    tests: [
      { id: "tinel_sign", label: "Tinel Sign" },
      { id: "kinoshita_test", label: "Kinoshita Dorsiflexion-Eversion Test" },
      { id: "tourniquet_test", label: "Tourniquet Test" },
    ],
  },
];

export const PROVISIONAL_DIAGNOSIS_CHIPS = [
  "Ankle Instability",
  "PTTD / Adult Acquired Flatfoot",
  "Hallux Valgus",
  "Cavovarus Deformity",
  "Tendo-Achilles Rupture",
  "Ankle / Subtalar Arthritis",
  "Tarsal Tunnel Syndrome",
  "Ankle / Hindfoot Fracture",
];

export const TOE_DEFORMITY_PILLS = [
  "Claw Toe",
  "Mallet Toe",
  "Hammer Toe",
  "Syndactyly",
  "Polydactyly",
] as const;

export const ANATOMICAL_ZONE_PILLS = [
  "Medial",
  "Lateral",
  "Dorsal",
  "Plantar",
  "Heel",
  "Midfoot",
  "Forefoot",
  "1st MTP",
  "5th MTP",
  "Ankle",
] as const;

export const PLANTAR_LOCATION_PILLS = [
  "1st MTH",
  "2nd–4th MTH",
  "5th MTH",
  "Great Toe",
  "Lesser Toes",
  "Heel",
  "Midfoot",
  "Lateral Border",
] as const;

export const WEB_SPACE_LOCATION_PILLS = [
  "1st Web",
  "2nd Web",
  "3rd Web",
  "4th Web",
  "All Web Spaces",
] as const;

export const ULCER_SITE_PILLS = [
  "1st MTH",
  "2nd–4th MTH",
  "5th MTH",
  "Great Toe",
  "Lesser Toes",
  "Heel",
  "Midfoot/Arch",
  "Lateral Border",
  "Dorsal",
  "Malleolus",
] as const;

export const ULCER_INFECTION_SIGNS = [
  "Purulent Discharge",
  "Foul Odor",
  "Surrounding Erythema >2 cm",
  "Cellulitis",
  "Lymphangitis",
  "Crepitus",
] as const;

export const CHARCOT_FLAGS = [
  "Warmth >2°C vs contralateral",
  "Bounding Pulses",
  "Rocker-Bottom Deformity",
  "Acute Red Hot Swollen Foot",
] as const;

export const IMMOBILIZATION_OPTIONS = [
  "None",
  "Below-Knee Slab",
  "U-Slab",
  "Jones Compression",
  "External Fixator",
  "CAM Boot",
] as const;

export interface IfasQuestion {
  id: number;
  text: string;
  options: { label: string; score: number }[];
}

const FREQ_OPTIONS = [
  { label: "Never", score: 4 },
  { label: "Occasionally", score: 3 },
  { label: "Sometimes", score: 2 },
  { label: "Often", score: 1 },
  { label: "Always", score: 0 },
];

const SEVERITY_OPTIONS = [
  { label: "None", score: 4 },
  { label: "Very Mild", score: 3 },
  { label: "Mild", score: 2 },
  { label: "Moderate", score: 1 },
  { label: "Severe", score: 0 },
];

export const IFAS_QUESTIONS: IfasQuestion[] = [
  {
    id: 1,
    text: "Do you experience pain or discomfort in your ankle or foot?",
    options: FREQ_OPTIONS,
  },
  {
    id: 2,
    text: "Overall, how severe is the pain or discomfort in your ankle or foot?",
    options: SEVERITY_OPTIONS,
  },
  {
    id: 3,
    text: "How severe is your ankle or foot pain at rest?",
    options: SEVERITY_OPTIONS,
  },
  {
    id: 4,
    text: "Does the pain or discomfort in your ankle or foot disturb your sleep?",
    options: FREQ_OPTIONS,
  },
  {
    id: 5,
    text: "Do you have swelling in your ankle or foot?",
    options: FREQ_OPTIONS,
  },
  {
    id: 6,
    text: "Do you have stiffness in your ankle or foot?",
    options: FREQ_OPTIONS,
  },
  {
    id: 7,
    text: "How severe is the pain in your foot or ankle when you walk barefoot?",
    options: SEVERITY_OPTIONS,
  },
  {
    id: 8,
    text: "How severe is the pain in your foot or ankle when you walk with shoes or footwear?",
    options: SEVERITY_OPTIONS,
  },
  {
    id: 9,
    text: "How long can you walk without experiencing pain or discomfort in your ankle or foot?",
    options: [
      { label: ">30 minutes", score: 4 },
      { label: "21–30 minutes", score: 3 },
      { label: "11–20 minutes", score: 2 },
      { label: "1–10 minutes", score: 1 },
      { label: "<1 minute", score: 0 },
    ],
  },
  {
    id: 10,
    text: "How severe is the pain in your foot or ankle when walking on uneven surfaces?",
    options: FREQ_OPTIONS,
  },
  {
    id: 11,
    text: "How severe is the pain in your foot or ankle when you climb stairs?",
    options: FREQ_OPTIONS,
  },
  {
    id: 12,
    text: "How often does your ankle or foot pain interfere with your usual work, including household tasks?",
    options: FREQ_OPTIONS,
  },
  {
    id: 13,
    text: "How often does your ankle or foot twist, feel unstable, or give way when you walk?",
    options: FREQ_OPTIONS,
  },
  {
    id: 14,
    text: "How often do you face difficulty in using the Indian-style toilet? (If you do not use Indian-style toilet, difficulty in squatting for day-to-day activities)",
    options: FREQ_OPTIONS,
  },
  {
    id: 15,
    text: "How often are you unable to wear your usual footwear because of your foot or ankle problem?",
    options: FREQ_OPTIONS,
  },
  {
    id: 16,
    text: "How often do you use orthotics, inserts, insoles, special or modified shoes?",
    options: FREQ_OPTIONS,
  },
  {
    id: 17,
    text: "How often do you use walking aids or assistive devices?",
    options: FREQ_OPTIONS,
  },
];

export function computeIfasSummary(answers: Record<number, number>): {
  answeredCount: number;
  rawScore: number;
  ifasScore: number;
} {
  const keys = Object.keys(answers);
  let rawScore = 0;
  let answeredCount = 0;
  for (const k of keys) {
    const val = answers[Number(k)];
    if (typeof val === "number" && !Number.isNaN(val)) {
      rawScore += val;
      answeredCount += 1;
    }
  }
  const ifasScore = Math.round((rawScore / 68) * 100 * 10) / 10;
  return { answeredCount, rawScore, ifasScore };
}

export function createInitialModulesState(): PathologyModulesState {
  return {
    diabeticFoot: {
      enabled: false,
      ulcers: [],
      monofilament: "",
      monofilamentNote: "",
      vibration: "",
      vptVolts: "",
      abi: "",
      toePressureMmHg: "",
      capillaryRefill: "",
      charcotFlags: [],
    },
    trauma: {
      enabled: false,
      mechanism: "",
      injuryDateTime: "",
      softTissueType: "",
      tscherneGrade: "",
      gustiloGrade: "",
      wrinkleSign: "Not Checked",
      fractureBlisters: "None",
      tenseSwelling: false,
      compartmentStatus: "",
      nvPreReduction: "Not Assessed",
      nvPostReduction: "Not Applicable",
      nvDetails: "",
      immobilization: "None",
    },
    scores: {
      enabled: false,
      vas: { left: null, right: null },
      ifas: {
        left: { answers: {} },
        right: { answers: {} },
      },
    },
  };
}

export function createInitialExamState(): FootAnkleExamState {
  const rom: FootAnkleExamState["rom"] = {};
  const romRemarks: FootAnkleExamState["romRemarks"] = {};
  for (const r of ROM_DEFINITIONS) {
    rom[r.id] = { left: "", right: "" };
    romRemarks[r.id] = "";
  }

  const specialTests: FootAnkleExamState["specialTests"] = {};
  for (const g of SPECIAL_TEST_GROUPS) {
    for (const t of g.tests) {
      specialTests[t.id] = { left: "Not Done", right: "Not Done", note: "" };
    }
  }

  return {
    footwearModifications: [],
    wearPatterns: [],
    walkingAids: ["None"],
    orthotics: ["None"],
    gaitPattern: "Normal",
    gaitNote: "",
    footProgressionAngle: "",
    heelStrikeRocker: "Rocker 1",
    stanceArches: "Normal",
    liftOff: [],
    weightBearingBorder: "Equal",

    asisPatellaMmLevel: "Level",
    asisPatellaMmNote: "",
    localFindings: [],
    mckenzieSign: "-",
    attitudeOfLimb: "Plantigrade",
    exostosis: "Absent",
    exostosisSite: "",

    mmLmRelation: "Normal",
    mmLmNote: "",
    forefootHindfootAlignment: "Neutral",
    rayToeDeformities: [],

    longitudinalArchesSide: "Normal",
    sagittalPlaneDeformities: "None",
    halluxValgusBunion: "Absent",

    heelAlignmentBack: "Neutral",
    heelRiseTest: "Normal / Inverts",
    colemanBlockTest: "Not Done",
    tooManyToesSignBack: "-",

    callosities: "Absent",
    callositiesSite: "",
    trophicUlcers: "Absent",
    trophicUlcersSite: "",
    webSpaceFungal: "Absent",

    toeDetails: {},
    siteDetails: {},

    localTempRise: "Absent",
    tendernessLandmarks: ["None"],
    tendernessNote: "",
    nodulesSwelling: "Absent",
    nodulesNote: "",
    pulses: {
      ata: { left: "Normal", right: "Normal" },
      pta: { left: "Normal", right: "Normal" },
      dpa: { left: "Normal", right: "Normal" },
    },
    pulsesComparable: true,
    palpationRemarks: {
      localTempRise: "",
      tenderness: "",
      nodulesSwelling: "",
      ata: "",
      pta: "",
      dpa: "",
    },

    equinusAngle: "0",
    silfverskioldTest: "Negative",
    heelStanding: "Neutral",
    heelProne: "Neutral",
    archDeformity: "Neutral",
    deformityRemarks: {
      equinus: "",
      silfverskiold: "",
      heelStanding: "",
      heelProne: "",
      archDeformity: "",
    },

    rom,
    romRemarks,

    sensory: {
      l4: { left: "Intact", right: "Intact" },
      l5: { left: "Intact", right: "Intact" },
      s1: { left: "Intact", right: "Intact" },
    },
    motor: {
      l4: { left: 5, right: 5 },
      l5: { left: 5, right: 5 },
      s1: { left: 5, right: 5 },
    },
    sensoryRemarks: {
      l4: "",
      l5: "",
      s1: "",
    },
    motorRemarks: {
      l4: "",
      l5: "",
      s1: "",
    },

    specialTests,
  };
}

export function createNormalExamState(): FootAnkleExamState {
  const base = createInitialExamState();
  for (const r of ROM_DEFINITIONS) {
    base.rom[r.id] = { left: r.normalUpper, right: r.normalUpper };
  }
  for (const g of SPECIAL_TEST_GROUPS) {
    for (const t of g.tests) {
      base.specialTests[t.id] = { left: "-", right: "-", note: "" };
    }
  }
  base.footProgressionAngle = "10";
  return base;
}
