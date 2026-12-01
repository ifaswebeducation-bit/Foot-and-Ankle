/* ------------------------------------------------------------------ */
/*  Shared TypeScript types for the Foot & Ankle Clinical App         */
/* ------------------------------------------------------------------ */

export interface ClinicProfile {
  id?: number;
  doctorName: string;
  qualifications: string;
  registrationNo: string;
  clinicName: string;
  address: string;
  phone: string;
  email: string;
  logoBase64: string;
}

export type Side = "Left" | "Right" | "Bilateral";
export type Sex = "Male" | "Female" | "Other" | "";

export interface PatientInfo {
  name: string;
  age: string;
  sex: Sex;
  crNumber: string;
  phone: string;
  side: Side;
  date: string;
}

/* ---- Structured Foot & Ankle Exam State ---- */
export type PulseGrade = "Normal" | "Diminished" | "Absent";
export type SensoryGrade = "Intact" | "Diminished" | "Absent";
export type MotorPower = 0 | 1 | 2 | 3 | 4 | 5;
export type SpecialTestResult = "Not Done" | "-" | "+";

export interface BilateralValue<T> {
  left: T;
  right: T;
}

export interface SpecialTestEntry {
  left: SpecialTestResult;
  right: SpecialTestResult;
  note: string;
}

export interface FootAnkleExamState {
  /* 1. Footwear & Gait */
  footwearModifications: string[];
  wearPatterns: string[];
  walkingAids: string[];
  orthotics: string[];
  gaitPattern: string;
  gaitNote: string;
  footProgressionAngle: string;
  heelStrikeRocker: string;
  stanceArches: string;
  liftOff: string[];
  weightBearingBorder: string;

  /* 2. Standing Inspection */
  // General
  asisPatellaMmLevel: "Level" | "Asymmetric";
  asisPatellaMmNote: string;
  localFindings: string[];
  mckenzieSign: "-" | "+";
  attitudeOfLimb: string;
  exostosis: "Absent" | "Present";
  exostosisSite: string;
  // From Front
  mmLmRelation: "Normal" | "Altered";
  mmLmNote: string;
  forefootHindfootAlignment: "Neutral" | "Adduction" | "Abduction";
  rayToeDeformities: string[];
  // From Side
  longitudinalArchesSide: "Normal" | "Exaggerated" | "Flattened";
  sagittalPlaneDeformities: string;
  halluxValgusBunion: "Absent" | "Present";
  // From Back
  heelAlignmentBack: "Neutral" | "Varus" | "Valgus";
  heelRiseTest: "Normal / Inverts" | "Weak / Fails to Invert" | "Unable";
  colemanBlockTest: "Not Done" | "Flexible (Corrects)" | "Rigid (Persists)";
  tooManyToesSignBack: "-" | "+";
  // From Below (Plantar)
  callosities: "Absent" | "Present";
  callositiesSite: string;
  trophicUlcers: "Absent" | "Present";
  trophicUlcersSite: string;
  webSpaceFungal: "Absent" | "Present";

  /* 3. Palpation & Vascular */
  localTempRise: "Absent" | "Present";
  tendernessLandmarks: string[];
  tendernessNote: string;
  nodulesSwelling: "Absent" | "Present";
  nodulesNote: string;
  pulses: {
    ata: BilateralValue<PulseGrade>;
    pta: BilateralValue<PulseGrade>;
    dpa: BilateralValue<PulseGrade>;
  };
  pulsesComparable: boolean;

  /* 4. Deformity */
  equinusAngle: string;
  silfverskioldTest:
    | "Negative"
    | "Isolated Gastrocnemius Tightness"
    | "Combined Gastroc-Soleus Tightness";
  heelStanding: "Neutral" | "Varus" | "Valgus";
  heelProne: "Neutral" | "Varus" | "Valgus";
  archDeformity: "Neutral" | "Cavus" | "Planus";

  /* 5. Movements (ROM) */
  rom: Record<string, BilateralValue<string>>;

  /* 6. Neurology */
  sensory: {
    l4: BilateralValue<SensoryGrade>;
    l5: BilateralValue<SensoryGrade>;
    s1: BilateralValue<SensoryGrade>;
  };
  motor: {
    l4: BilateralValue<MotorPower>;
    l5: BilateralValue<MotorPower>;
    s1: BilateralValue<MotorPower>;
  };

  /* 7. Special Tests */
  specialTests: Record<string, SpecialTestEntry>;
}

export interface DiagnosisState {
  provisional: string;
  final: string;
  notes: string;
}

export interface ConsentState {
  selectedConsentId: string;
  witnessName: string;
  patientRelation: string;
  customNotes: string;
  acknowledgments: Record<string, boolean>;
  signatures: {
    patient: string;
    surgeon: string;
    witness: string;
  };
  signedAt: {
    patient: string;
    surgeon: string;
    witness: string;
  };
}

export interface ActiveCase {
  patient: PatientInfo;
  exam: FootAnkleExamState;
  diagnosis: DiagnosisState;
  consent: ConsentState;
}

/* ---- Consent JSON & Parsed Output ---- */
export interface ConsentRawFile {
  source: string;
  format: string;
  tokens: number;
  chunks: { heading: string; text: string; tokens: number }[];
}

export interface ConsentBlock {
  type: "paragraph" | "bullet-list" | "heading";
  text?: string;
  items?: string[];
}

export interface ParsedConsentSection {
  id: string;
  title: string;
  category:
    | "header"
    | "patient-info"
    | "introduction"
    | "purpose"
    | "benefits"
    | "risks"
    | "anesthetic-risks"
    | "alternatives"
    | "additional"
    | "imaging"
    | "images-use"
    | "understanding"
    | "general";
  blocks: ConsentBlock[];
}

export interface ConsentProcedure {
  id: string;
  fileName: string;
  procedureName: string;
  departmentHeader: string;
  bodySections: ParsedConsentSection[];
  signatureClauses: {
    patientConsentText: string;
    surgeonDeclarationText: string;
  };
}

/* ---- Patient Case (IndexedDB record) ---- */
export interface PatientCase {
  id?: number;
  createdAt: string;
  updatedAt: string;
  patient: PatientInfo;
  exam: FootAnkleExamState;
  diagnosis: DiagnosisState;
  consent: ConsentState;
}
