"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { useAppStore } from "@/lib/store";
import { db } from "@/lib/db";
import type { PatientCase } from "@/lib/types";
import {
  ClipboardList,
  FileSignature,
  Save,
  FolderOpen,
  Printer,
  Settings,
  Stethoscope,
} from "lucide-react";
import PatientBanner from "./PatientBanner";
import ClinicSetupModal from "./ClinicSetupModal";
import SavedCasesDrawer from "./SavedCasesDrawer";
import ExamModule from "./exam/ExamModule";
import ConsentModule from "./consent/ConsentModule";
import PrintExam from "./print/PrintExam";
import PrintConsent from "./print/PrintConsent";
import ExportShareMenu from "./ExportShareMenu";

export default function AppShell() {
  const {
    activeTab,
    setActiveTab,
    setShowClinicSetup,
    setShowSavedCases,
    activeCase,
    activeCaseId,
    setActiveCaseId,
  } = useAppStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = useCallback(async () => {
    const now = new Date().toISOString();
    const caseData: Omit<PatientCase, "id"> = {
      createdAt: now,
      updatedAt: now,
      patient: activeCase.patient,
      exam: activeCase.exam,
      modules: activeCase.modules,
      diagnosis: activeCase.diagnosis,
      consents: activeCase.consents,
    };

    if (activeCaseId) {
      await db.cases.update(activeCaseId, { ...caseData, updatedAt: now });
    } else {
      const id = await db.cases.add(caseData as PatientCase);
      setActiveCaseId(id as number);
    }

    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1500);
  }, [activeCase, activeCaseId, setActiveCaseId]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  if (!mounted) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-sm text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="border-b bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-6 w-6 text-blue-600" />
            <div>
              <h1 className="text-sm font-bold leading-tight text-gray-900">
                Foot & Ankle Clinic
              </h1>
              <p className="text-[10px] text-gray-500">
                Examination & Surgical Consents
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowClinicSetup(true)}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Clinic Setup</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSavedCases(true)}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              <FolderOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Cases</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Save className="h-4 w-4" />
              {savedFeedback ? "✓ Saved" : "Save"}
            </button>
            <ExportShareMenu />
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1 rounded-lg bg-gray-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-900"
            >
              <Printer className="h-4 w-4" />
              <span className="hidden sm:inline">Print</span>
            </button>
          </div>
        </div>
      </header>

      {/* Patient Banner */}
      <PatientBanner />

      {/* Tab Navigation */}
      <div className="border-b bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl px-3">
          <button
            type="button"
            onClick={() => setActiveTab("exam")}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "exam"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Examination
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("consent")}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "consent"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <FileSignature className="h-4 w-4" />
            Surgical Consent
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden print:hidden">
        <div
          className={
            activeTab === "exam"
              ? "flex flex-1 flex-col overflow-hidden"
              : "hidden"
          }
        >
          <ExamModule />
        </div>
        <div
          className={
            activeTab === "consent"
              ? "flex flex-1 flex-col overflow-hidden"
              : "hidden"
          }
        >
          <ConsentModule />
        </div>
      </main>

      {/* Privacy Footer */}
      <footer className="border-t bg-gray-50 py-2 text-center print:hidden">
        <p className="text-[10px] text-gray-500">
          🔒 100% Local-First: All patient records and signatures are stored
          exclusively on your device. No data is transmitted to external servers.
        </p>
      </footer>

      {/* Print Templates (hidden on screen) */}
      <div id="pdf-print-root" className="hidden print:block">
        <PrintExam />
        <PrintConsent />
      </div>

      {/* Modals */}
      <ClinicSetupModal />
      <SavedCasesDrawer />
    </>
  );
}
