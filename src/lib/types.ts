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

export type Side = "Left" | "Right" | "Bilateral" | "";
export type Sex = "Male" | "Female" | "Other" | "";
export type ConsentLanguage = "en" | "hi" | "gu" | "pa" | "ta" | "ml" | "kn" | "mr" | "bn";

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

export interface ToeDeformityDetail {
  toes: number[];
  flexibility: "Flexible" | "Rigid" | "";
  note: string;
}

export interface SiteFindingDetail {
  zones: string[];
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

  /* Inline detailing for Toe Deformities & Site-Specific Findings */
  toeDetails: Record<string, ToeDeformityDetail>;
  siteDetails: Record<string, SiteFindingDetail>;
  othersNotes?: Record<string, string>;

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
  palpationRemarks: {
    localTempRise: string;
    tenderness: string;
    nodulesSwelling: string;
    ata: string;
    pta: string;
    dpa: string;
  };

  /* 4. Deformity */
  equinusAngle: string;
  silfverskioldTest:
    | "Negative"
    | "Isolated Gastrocnemius Tightness"
    | "Combined Gastroc-Soleus Tightness";
  heelStanding: "Neutral" | "Varus" | "Valgus";
  heelProne: "Neutral" | "Varus" | "Valgus";
  archDeformity: "Neutral" | "Cavus" | "Planus";
  deformityRemarks: {
    equinus: string;
    silfverskiold: string;
    heelStanding: string;
    heelProne: string;
    archDeformity: string;
  };

  /* 5. Movements (ROM) */
  rom: Record<string, BilateralValue<string>>;
  romRemarks: Record<string, string>;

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
  sensoryRemarks: {
    l4: string;
    l5: string;
    s1: string;
  };
  motorRemarks: {
    l4: string;
    l5: string;
    s1: string;
  };

  /* 7. Special Tests */
  specialTests: Record<string, SpecialTestEntry>;
}

/* ---- Pathology Add-On Modules ---- */
export interface DiabeticUlcerEntry {
  id: string;
  side: "Left" | "Right" | "";
  sites: string[];
  customSite: string;
  lengthCm: string;
  widthCm: string;
  depthCm: string;
  woundBase:
    | "Granulating"
    | "Slough"
    | "Necrotic / Eschar"
    | "Exposed Tendon"
    | "Exposed Bone"
    | "";
  probeToBone: "Not Done" | "Negative (-)" | "Positive (+)";
  infectionSigns: string[];
  wagnerGrade: "0" | "1" | "2" | "3" | "4" | "5" | "";
  utGrade: "0" | "1" | "2" | "3" | "";
  utStage: "A" | "B" | "C" | "D" | "";
}

export interface DiabeticFootModuleState {
  enabled: boolean;
  ulcers: DiabeticUlcerEntry[];
  monofilament:
    | "Intact"
    | "Reduced"
    | "Loss of Protective Sensation (LOPS)"
    | "";
  monofilamentNote: string;
  vibration: "Normal" | "Diminished" | "Absent" | "";
  vptVolts: string;
  abi: string;
  toePressureMmHg: string;
  capillaryRefill: string;
  charcotFlags: string[];
}

export interface TraumaModuleState {
  enabled: boolean;
  mechanism: string;
  injuryDateTime: string;
  softTissueType: "Closed" | "Open" | "";
  tscherneGrade: "0" | "1" | "2" | "3" | "";
  gustiloGrade: "I" | "II" | "IIIA" | "IIIB" | "IIIC" | "";
  wrinkleSign: "Not Checked" | "Positive (+)" | "Negative (-)";
  fractureBlisters: "None" | "Clear" | "Hemorrhagic";
  tenseSwelling: boolean;
  compartmentStatus:
    | "Soft & Compressible"
    | "Tense / Pain on Passive Stretch"
    | "";
  nvPreReduction: "Intact" | "Deficit" | "Not Assessed";
  nvPostReduction: "Intact" | "Deficit" | "Not Applicable";
  nvDetails: string;
  immobilization:
    | "None"
    | "Below-Knee Slab"
    | "U-Slab"
    | "Jones Compression"
    | "External Fixator"
    | "CAM Boot";
}

export interface IfasSideScore {
  answers: Record<number, number>; // question 1..17 -> 4..0
}

export interface ClinicalScoresModuleState {
  enabled: boolean;
  vas: BilateralValue<number | null>;
  ifas: BilateralValue<IfasSideScore>;
}

export interface PathologyModulesState {
  diabeticFoot: DiabeticFootModuleState;
  trauma: TraumaModuleState;
  scores: ClinicalScoresModuleState;
}

/* ---- Multi-Diagnosis ---- */
export interface DiagnosisEntry {
  id: string;
  text: string;
  side: Side;
  notes: string;
}

export interface DiagnosisState {
  provisionalList: DiagnosisEntry[];
  finalList: DiagnosisEntry[];
  notes: string;
}

/* ---- Multi-Procedure Consent Packet ---- */
export interface ConsentEntry {
  id: string;
  consentTemplateId: string;
  procedureName: string;
  side: Side;
  language: ConsentLanguage;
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

export interface PlannedSurgeriesState {
  selectedConsentIds: string[];
  hasOthers: boolean;
  customSurgeryNames: string[];
}

export type InvestigationModality =
  | "xray-ankle"
  | "xray-foot"
  | "ct"
  | "mri"
  | "usg"
  | "other";

export interface InvestigationOrder {
  id: string;
  modality: InvestigationModality;
  studyName: string;
  laterality: Side;
  notes?: string;
  usgSpecificAreas?: string[];
  usgCustomArea?: string;
}

export interface InvestigationsState {
  enabled: boolean;
  defaultLaterality: Side;
  orders: InvestigationOrder[];
  xrayAnkleOther: string;
  xrayFootOther: string;
  ctTags: string[];
  ctNote: string;
  mriNote: string;
  otherInvestigations: string;
}

export interface ActiveCase {
  patient: PatientInfo;
  exam: FootAnkleExamState;
  modules: PathologyModulesState;
  diagnosis: DiagnosisState;
  plannedSurgeries: PlannedSurgeriesState;
  investigations: InvestigationsState;
  consents: ConsentEntry[];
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
  language: ConsentLanguage;
  isFallbackEnglish?: boolean;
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
  modules?: PathologyModulesState;
  diagnosis: DiagnosisState | Record<string, unknown>;
  plannedSurgeries?: PlannedSurgeriesState;
  investigations?: InvestigationsState;
  consents?: ConsentEntry[];
  consent?: Record<string, unknown>;
}
