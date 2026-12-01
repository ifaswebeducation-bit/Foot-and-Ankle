import type { FootAnkleExamState } from "@/lib/types";

export const EXAM_SECTIONS = [
  { id: "footwear-gait", label: "1. Footwear & Gait" },
  { id: "standing-inspection", label: "2. Standing Inspection" },
  { id: "palpation-vascular", label: "3. Palpation & Vascular" },
  { id: "deformity", label: "4. Deformity" },
  { id: "movements", label: "5. Movements (ROM)" },
  { id: "neurology", label: "6. Neurology" },
  { id: "special-tests", label: "7. Special Tests" },
  { id: "diagnosis-plan", label: "8. Diagnosis & Plan" },
] as const;

export const FOOTWEAR_MODIFICATION_OPTIONS = [
  "Shoe Raise",
  "Heel Raise",
  "Insoles",
  "Flat Borders",
  "Wedges",
];

export const WEAR_PATTERN_OPTIONS = ["Medial", "Lateral", "Heel", "Anterior"];

export const WALKING_AID_OPTIONS = ["None", "Walker", "Crutches", "Cane"];

export const ORTHOTIC_OPTIONS = [
  "None",
  "AFO",
  "KAFO",
  "CAM Boot",
  "FRO",
  "Soft Braces",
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

export function createInitialExamState(): FootAnkleExamState {
  const rom: FootAnkleExamState["rom"] = {};
  for (const r of ROM_DEFINITIONS) {
    rom[r.id] = { left: "", right: "" };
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

    equinusAngle: "0",
    silfverskioldTest: "Negative",
    heelStanding: "Neutral",
    heelProne: "Neutral",
    archDeformity: "Neutral",

    rom,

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
