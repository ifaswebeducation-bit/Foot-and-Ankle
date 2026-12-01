import { create } from "zustand";
import type {
  ActiveCase,
  ClinicProfile,
  ConsentState,
  DiagnosisState,
  FootAnkleExamState,
  PatientInfo,
} from "./types";
import { createInitialExamState } from "@/data/footAnkleExamSchema";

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

  /* ---- updaters ---- */
  setPatient: (patch: Partial<PatientInfo>) => void;
  setExam: (patch: Partial<FootAnkleExamState>) => void;
  replaceExam: (exam: FootAnkleExamState) => void;
  setDiagnosis: (patch: Partial<DiagnosisState>) => void;
  setConsent: (patch: Partial<ConsentState>) => void;
  setAcknowledgment: (key: string, value: boolean) => void;
  setSignature: (
    role: "patient" | "surgeon" | "witness",
    dataUrl: string,
    signedAt?: string,
  ) => void;
  loadCase: (id: number | null, data: ActiveCase) => void;
  resetAll: () => void;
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
    diagnosis: {
      provisional: "",
      final: "",
      notes: "",
    },
    consent: {
      selectedConsentId: "",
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
    },
  };
}

export const useAppStore = create<AppState>((set) => ({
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

  activeCase: createInitialActiveCase(),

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

  setDiagnosis: (patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        diagnosis: { ...s.activeCase.diagnosis, ...patch },
      },
    })),

  setConsent: (patch) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        consent: { ...s.activeCase.consent, ...patch },
      },
    })),

  setAcknowledgment: (key, value) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        consent: {
          ...s.activeCase.consent,
          acknowledgments: {
            ...s.activeCase.consent.acknowledgments,
            [key]: value,
          },
        },
      },
    })),

  setSignature: (role, dataUrl, signedAt) =>
    set((s) => ({
      activeCase: {
        ...s.activeCase,
        consent: {
          ...s.activeCase.consent,
          signatures: {
            ...s.activeCase.consent.signatures,
            [role]: dataUrl,
          },
          signedAt: {
            ...s.activeCase.consent.signedAt,
            [role]:
              signedAt !== undefined
                ? signedAt
                : dataUrl
                  ? new Date().toISOString()
                  : "",
          },
        },
      },
    })),

  loadCase: (id, data) =>
    set({
      activeCaseId: id,
      activeCase: data,
    }),

  resetAll: () =>
    set({
      activeTab: "exam",
      activeCaseId: null,
      activeCase: createInitialActiveCase(),
    }),
}));
