import { create } from "zustand";
import type {
  ActiveCase,
  ClinicProfile,
  ConsentEntry,
  ConsentLanguage,
  DiabeticFootModuleState,
  DiabeticUlcerEntry,
  DiagnosisEntry,
  FootAnkleExamState,
  PathologyModulesState,
  PatientInfo,
  Side,
  TraumaModuleState,
} from "./types";
import {
  createInitialExamState,
  createInitialModulesState,
} from "@/data/footAnkleExamSchema";

export function makeId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyConsentEntry(
  side: Side = "Right",
  language: ConsentLanguage = "en",
): ConsentEntry {
  return {
    id: makeId("consent"),
    consentTemplateId: "",
    procedureName: "",
    side,
    language,
    witnessName: "",
    patientRelation: "",
    customNotes: "",
    acknowledgments: {},
    signatures: {
      patient: "",
      surgeon: "",
      witness: "",
    },
    signedAt: {
      patient: "",
      surgeon: "",
      witness: "",
    },
  };
}

export function createEmptyUlcerEntry(side: "Left" | "Right" = "Right"): DiabeticUlcerEntry {
  return {
    id: makeId("ulcer"),
    side,
    sites: [],
    customSite: "",
    lengthCm: "",
    widthCm: "",
    depthCm: "",
    woundBase: "",
    probeToBone: "Not Done",
    infectionSigns: [],
    wagnerGrade: "",
    utGrade: "",
    utStage: "",
  };
}

function createInitialActiveCase(): ActiveCase {
  return {
    patient: {
      name: "",
      age: "",
      sex: "Male",
      crNumber: "",
      phone: "",
      side: "Right",
      date: new Date().toISOString().split("T")[0],
    },
    exam: createInitialExamState(),
    modules: createInitialModulesState(),
    diagnosis: {
      provisionalList: [],
      finalList: [],
      notes: "",
    },
    consents: [createEmptyConsentEntry("Right", "en")],
  };
}

/**
 * Normalize legacy or partial ActiveCase records from IndexedDB / JSON import.
 */
export function normalizeActiveCase(raw: Record<string, unknown>): ActiveCase {
  const initial = createInitialActiveCase();
  const rawPatient = (raw.patient as Partial<PatientInfo>) || {};
  const patient: PatientInfo = { ...initial.patient, ...rawPatient };

  const rawExam = (raw.exam as Partial<FootAnkleExamState>) || {};
  const exam: FootAnkleExamState = {
    ...initial.exam,
    ...rawExam,
    toeDetails: rawExam.toeDetails || {},
    siteDetails: rawExam.siteDetails || {},
    palpationRemarks: {
      ...initial.exam.palpationRemarks,
      ...(rawExam.palpationRemarks || {}),
    },
    deformityRemarks: {
      ...initial.exam.deformityRemarks,
      ...(rawExam.deformityRemarks || {}),
    },
    rom: { ...initial.exam.rom, ...(rawExam.rom || {}) },
    romRemarks: { ...initial.exam.romRemarks, ...(rawExam.romRemarks || {}) },
    sensoryRemarks: {
      ...initial.exam.sensoryRemarks,
      ...(rawExam.sensoryRemarks || {}),
    },
    motorRemarks: {
      ...initial.exam.motorRemarks,
      ...(rawExam.motorRemarks || {}),
    },
    specialTests: {
      ...initial.exam.specialTests,
      ...(rawExam.specialTests || {}),
    },
  };

  const rawModules = (raw.modules as Partial<PathologyModulesState>) || {};
  const modules: PathologyModulesState = {
    diabeticFoot: {
      ...initial.modules.diabeticFoot,
      ...(rawModules.diabeticFoot || {}),
    },
    trauma: {
      ...initial.modules.trauma,
      ...(rawModules.trauma || {}),
    },
    scores: {
      ...initial.modules.scores,
      ...(rawModules.scores || {}),
      vas: {
        ...initial.modules.scores.vas,
        ...(rawModules.scores?.vas || {}),
      },
      ifas: {
        left: {
          answers: rawModules.scores?.ifas?.left?.answers || {},
        },
        right: {
          answers: rawModules.scores?.ifas?.right?.answers || {},
        },
      },
    },
  };

  // Migrate legacy diagnosis strings -> arrays
  const rawDiag = (raw.diagnosis as Record<string, unknown>) || {};
  let provisionalList: DiagnosisEntry[] = Array.isArray(rawDiag.provisionalList)
    ? (rawDiag.provisionalList as DiagnosisEntry[])
    : [];
  if (
    provisionalList.length === 0 &&
    typeof rawDiag.provisional === "string" &&
    rawDiag.provisional.trim()
  ) {
    provisionalList = [
      {
        id: makeId("diag"),
        text: rawDiag.provisional.trim(),
        side: patient.side,
        notes: "",
      },
    ];
  }

  let finalList: DiagnosisEntry[] = Array.isArray(rawDiag.finalList)
    ? (rawDiag.finalList as DiagnosisEntry[])
    : [];
  if (
    finalList.length === 0 &&
    typeof rawDiag.final === "string" &&
    rawDiag.final.trim()
  ) {
    finalList = [
      {
        id: makeId("diag"),
        text: rawDiag.final.trim(),
        side: patient.side,
        notes: "",
      },
    ];
  }

  // Migrate legacy single consent -> consents[]
  let consents: ConsentEntry[] = Array.isArray(raw.consents)
    ? (raw.consents as ConsentEntry[])
    : [];
  if (consents.length === 0 && raw.consent && typeof raw.consent === "object") {
    const legacy = raw.consent as Record<string, unknown>;
    const sigs = (legacy.signatures as Record<string, string>) || {};
    const signedAt = (legacy.signedAt as Record<string, string>) || {};
    consents = [
      {
        id: makeId("consent"),
        consentTemplateId: (legacy.selectedConsentId as string) || "",
        procedureName: "",
        side: patient.side,
        language: "en",
        witnessName: (legacy.witnessName as string) || "",
        patientRelation: (legacy.patientRelation as string) || "",
        customNotes: (legacy.customNotes as string) || "",
        acknowledgments:
          (legacy.acknowledgments as Record<string, boolean>) || {},
        signatures: {
          patient: sigs.patient || "",
          surgeon: sigs.surgeon || "",
          witness: sigs.witness || "",
        },
        signedAt: {
          patient: signedAt.patient || "",
          surgeon: signedAt.surgeon || "",
          witness: signedAt.witness || "",
        },
      },
    ];
  }
  if (consents.length === 0) {
    consents = [createEmptyConsentEntry(patient.side, "en")];
  }

  return {
    patient,
    exam,
    modules,
    diagnosis: {
      provisionalList,
      finalList,
      notes: typeof rawDiag.notes === "string" ? rawDiag.notes : "",
    },
    consents,
  };
}

interface AppState {
  /* ---- active tab ---- */
  activeTab: "exam" | "consent";
  setActiveTab: (tab: "exam" | "consent") => void;

  /* ---- modals / drawers ---- */
  showClinicSetup: boolean;
  setShowClinicSetup: (v: boolean) => void;
  showSavedCases: boolean;
  setShowSavedCases: (v: boolean) => void;

  /* ---- clinic profile (synced with Dexie) ---- */
  clinicProfile: ClinicProfile | null;
  setClinicProfile: (profile: ClinicProfile | null) => void;

  /* ---- active case (single source of truth) ---- */
  activeCaseId: number | null;
  setActiveCaseId: (id: number | null) => void;
  activeCase: ActiveCase;

  /* ---- Consent packet UI state ---- */
  activeConsentId: string;
  setActiveConsentId: (id: string) => void;
  bilingualPrint: boolean;
  setBilingualPrint: (v: boolean) => void;
  letterheadMode: "preprinted" | "digital";
  setLetterheadMode: (mode: "preprinted" | "digital") => void;
  letterheadHeightMm: number;
  setLetterheadHeightMm: (mm: number) => void;
  applyLetterheadToFilled: boolean;
  setApplyLetterheadToFilled: (v: boolean) => void;

  /* ---- patient & exam updaters ---- */
  setPatient: (patch: Partial<PatientInfo>) => void;
  setExam: (patch: Partial<FootAnkleExamState>) => void;
  replaceExam: (exam: FootAnkleExamState) => void;

  /* ---- pathology add-on module updaters ---- */
  toggleModule: (mod: "diabeticFoot" | "trauma" | "scores", enabled?: boolean) => void;
  updateDiabeticFoot: (patch: Partial<DiabeticFootModuleState>) => void;
  addDiabeticUlcer: (side?: "Left" | "Right") => void;
  updateDiabeticUlcer: (id: string, patch: Partial<DiabeticUlcerEntry>) => void;
  removeDiabeticUlcer: (id: string) => void;
  updateTrauma: (patch: Partial<TraumaModuleState>) => void;
  setVasScore: (sideKey: "left" | "right", val: number | null) => void;
  setIfasAnswer: (sideKey: "left" | "right", qId: number, score: number) => void;

  /* ---- multi-diagnosis updaters ---- */
  addDiagnosis: (kind: "provisionalList" | "finalList", text?: string, side?: Side) => void;
  updateDiagnosis: (
    kind: "provisionalList" | "finalList",
    id: string,
    patch: Partial<DiagnosisEntry>,
  ) => void;
  removeDiagnosis: (kind: "provisionalList" | "finalList", id: string) => void;
  copyAllProvisionalToFinal: () => void;
  setDiagnosisNotes: (notes: string) => void;

  /* ---- multi-consent packet updaters ---- */
  addConsent: (templateId?: string, procedureName?: string) => string;
  removeConsent: (id: string) => void;
  updateConsent: (id: string, patch: Partial<ConsentEntry>) => void;
  setConsentAcknowledgment: (consentId: string, key: string, value: boolean) => void;
  setConsentSignature: (
    consentId: string,
    role: "patient" | "surgeon" | "witness",
    dataUrl: string,
    signedAt?: string,
  ) => void;
  applySignaturesToAllConsents: (sourceConsentId: string) => void;

  loadCase: (id: number | null, data: ActiveCase) => void;
  resetAll: () => void;
}

const initialCase = createInitialActiveCase();

export const useAppStore = create<AppState>((set, get) => ({
  activeTab: "exam",
  setActiveTab: (tab) => set({ activeTab: tab }),

  showClinicSetup: false,
  setShowClinicSetup: (v) => set({ showClinicSetup: v }),
  showSavedCases: false,
  setShowSavedCases: (v) => set({ showSavedCases: v }),

  clinicProfile: null,
  setClinicProfile: (profile) => set({ clinicProfile: profile }),

  activeCaseId: null,
  setActiveCaseId: (id) => set({ activeCaseId: id }),

  activeCase: initialCase,
  activeConsentId: initialCase.consents[0].id,
  setActiveConsentId: (id) => set({ activeConsentId: id }),
  bilingualPrint: false,
  setBilingualPrint: (v) => set({ bilingualPrint: v }),
  letterheadMode: "preprinted",
  setLetterheadMode: (mode) => {
    set({ letterheadMode: mode });
    if (typeof window !== "undefined") {
      try {
        const prev = JSON.parse(localStorage.getItem("fa_letterhead_settings") || "{}");
        localStorage.setItem("fa_letterhead_settings", JSON.stringify({ ...prev, letterheadMode: mode }));
      } catch {}
    }
  },
  letterheadHeightMm: 45,
  setLetterheadHeightMm: (mm) => {
    const clamped = Math.max(10, Math.min(90, Number.isFinite(mm) ? mm : 45));
    set({ letterheadHeightMm: clamped });
    if (typeof window !== "undefined") {
      try {
        const prev = JSON.parse(localStorage.getItem("fa_letterhead_settings") || "{}");
        localStorage.setItem("fa_letterhead_settings", JSON.stringify({ ...prev, letterheadHeightMm: clamped }));
      } catch {}
    }
  },
  applyLetterheadToFilled: false,
  setApplyLetterheadToFilled: (v) => {
    set({ applyLetterheadToFilled: v });
    if (typeof window !== "undefined") {
      try {
        const prev = JSON.parse(localStorage.getItem("fa_letterhead_settings") || "{}");
        localStorage.setItem("fa_letterhead_settings", JSON.stringify({ ...prev, applyLetterheadToFilled: v }));
      } catch {}
    }
  },

  setPatient: (patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        patient: { ...s.activeCase.patient, ...patch },
      },
    })),

  setExam: (patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        exam: { ...s.activeCase.exam, ...patch },
      },
    })),

  replaceExam: (exam) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        exam,
      },
    })),

  toggleModule: (mod, enabled) =>
    set((s) => {
      const current = s.activeCase.modules[mod];
      const nextEnabled = enabled !== undefined ? enabled : !current.enabled;
      return {
        activeCase: {
          ...s.activeCase,
          modules: {
            ...s.activeCase.modules,
            [mod]: { ...current, enabled: nextEnabled },
          },
        },
      };
    }),

  updateDiabeticFoot: (patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        modules: {
          ...s.activeCase.modules,
          diabeticFoot: { ...s.activeCase.modules.diabeticFoot, ...patch },
        },
      },
    })),

  addDiabeticUlcer: (side) =>
    set((s) => {
      const defaultSide =
        side || (s.activeCase.patient.side === "Left" ? "Left" : "Right");
      return {
        activeCase: {
          ...s.activeCase,
          modules: {
            ...s.activeCase.modules,
            diabeticFoot: {
              ...s.activeCase.modules.diabeticFoot,
              ulcers: [
                ...s.activeCase.modules.diabeticFoot.ulcers,
                createEmptyUlcerEntry(defaultSide),
              ],
            },
          },
        },
      };
    }),

  updateDiabeticUlcer: (id, patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        modules: {
          ...s.activeCase.modules,
          diabeticFoot: {
            ...s.activeCase.modules.diabeticFoot,
            ulcers: s.activeCase.modules.diabeticFoot.ulcers.map((u) =>
              u.id === id ? { ...u, ...patch } : u,
            ),
          },
        },
      },
    })),

  removeDiabeticUlcer: (id) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        modules: {
          ...s.activeCase.modules,
          diabeticFoot: {
            ...s.activeCase.modules.diabeticFoot,
            ulcers: s.activeCase.modules.diabeticFoot.ulcers.filter(
              (u) => u.id !== id,
            ),
          },
        },
      },
    })),

  updateTrauma: (patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        modules: {
          ...s.activeCase.modules,
          trauma: { ...s.activeCase.modules.trauma, ...patch },
        },
      },
    })),

  setVasScore: (sideKey, val) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        modules: {
          ...s.activeCase.modules,
          scores: {
            ...s.activeCase.modules.scores,
            vas: {
              ...s.activeCase.modules.scores.vas,
              [sideKey]: val,
            },
          },
        },
      },
    })),

  setIfasAnswer: (sideKey, qId, score) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        modules: {
          ...s.activeCase.modules,
          scores: {
            ...s.activeCase.modules.scores,
            ifas: {
              ...s.activeCase.modules.scores.ifas,
              [sideKey]: {
                answers: {
                  ...s.activeCase.modules.scores.ifas[sideKey].answers,
                  [qId]: score,
                },
              },
            },
          },
        },
      },
    })),

  addDiagnosis: (kind, text = "", side) =>
    set((s) => {
      const entrySide = side || s.activeCase.patient.side;
      const next: DiagnosisEntry = {
        id: makeId("diag"),
        text,
        side: entrySide,
        notes: "",
      };
      return {
        activeCase: {
          ...s.activeCase,
          diagnosis: {
            ...s.activeCase.diagnosis,
            [kind]: [...s.activeCase.diagnosis[kind], next],
          },
        },
      };
    }),

  updateDiagnosis: (kind, id, patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        diagnosis: {
          ...s.activeCase.diagnosis,
          [kind]: s.activeCase.diagnosis[kind].map((d) =>
            d.id === id ? { ...d, ...patch } : d,
          ),
        },
      },
    })),

  removeDiagnosis: (kind, id) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        diagnosis: {
          ...s.activeCase.diagnosis,
          [kind]: s.activeCase.diagnosis[kind].filter((d) => d.id !== id),
        },
      },
    })),

  copyAllProvisionalToFinal: () =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        diagnosis: {
          ...s.activeCase.diagnosis,
          finalList: s.activeCase.diagnosis.provisionalList.map((d) => ({
            ...d,
            id: makeId("diag"),
          })),
        },
      },
    })),

  setDiagnosisNotes: (notes) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        diagnosis: {
          ...s.activeCase.diagnosis,
          notes,
        },
      },
    })),

  addConsent: (templateId = "", procedureName = "") => {
    const s = get();
    const entry = createEmptyConsentEntry(s.activeCase.patient.side, "en");
    entry.consentTemplateId = templateId;
    entry.procedureName = procedureName;
    set({
      activeCase: {
        ...s.activeCase,
        consents: [...s.activeCase.consents, entry],
      },
      activeConsentId: entry.id,
    });
    return entry.id;
  },

  removeConsent: (id) =>
    set((s) => {
      const remaining = s.activeCase.consents.filter((c) => c.id !== id);
      const nextConsents =
        remaining.length > 0
          ? remaining
          : [createEmptyConsentEntry(s.activeCase.patient.side, "en")];
      const nextActiveId =
        s.activeConsentId === id ? nextConsents[0].id : s.activeConsentId;
      return {
        activeCase: {
          ...s.activeCase,
          consents: nextConsents,
        },
        activeConsentId: nextActiveId,
      };
    }),

  updateConsent: (id, patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        consents: s.activeCase.consents.map((c) =>
          c.id === id ? { ...c, ...patch } : c,
        ),
      },
    })),

  setConsentAcknowledgment: (consentId, key, value) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        consents: s.activeCase.consents.map((c) =>
          c.id === consentId
            ? {
                ...c,
                acknowledgments: { ...c.acknowledgments, [key]: value },
              }
            : c,
        ),
      },
    })),

  setConsentSignature: (consentId, role, dataUrl, signedAt) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        consents: s.activeCase.consents.map((c) =>
          c.id === consentId
            ? {
                ...c,
                signatures: { ...c.signatures, [role]: dataUrl },
                signedAt: {
                  ...c.signedAt,
                  [role]:
                    signedAt !== undefined
                      ? signedAt
                      : dataUrl
                        ? new Date().toISOString()
                        : "",
                },
              }
            : c,
        ),
      },
    })),

  applySignaturesToAllConsents: (sourceConsentId) =>
    set((s) => {
      const source = s.activeCase.consents.find(
        (c) => c.id === sourceConsentId,
      );
      if (!source) return s;
      return {
        activeCase: {
          ...s.activeCase,
          consents: s.activeCase.consents.map((c) => ({
            ...c,
            witnessName: source.witnessName || c.witnessName,
            patientRelation: source.patientRelation || c.patientRelation,
            signatures: { ...source.signatures },
            signedAt: { ...source.signedAt },
          })),
        },
      };
    }),

  loadCase: (id, data) => {
    const normalized = normalizeActiveCase(data as unknown as Record<string, unknown>);
    set({
      activeCaseId: id,
      activeCase: normalized,
      activeConsentId: normalized.consents[0]?.id || "",
    });
  },

  resetAll: () => {
    const fresh = createInitialActiveCase();
    set({
      activeTab: "exam",
      activeCaseId: null,
      activeCase: fresh,
      activeConsentId: fresh.consents[0].id,
      bilingualPrint: false,
    });
  },
}));
