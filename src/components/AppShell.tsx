"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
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
import PrintableBlankForm, { type BlankFormOptions } from "./PrintableBlankForm";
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
    letterheadMode,
    setLetterheadMode,
    letterheadHeightMm,
    setLetterheadHeightMm,
    applyLetterheadToFilled,
    setApplyLetterheadToFilled,
  } = useAppStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  const [printMode, setPrintMode] = useState<"filled" | "blank">("filled");
  const [showBlankPopover, setShowBlankPopover] = useState(false);
  const [blankOptions, setBlankOptions] = useState<BlankFormOptions>({
    includeExam: true,
    includeDiabetic: false,
    includeVas: false,
    includeConsent: false,
  });

  const handleSave = useCallback(async () => {
    const now = new Date().toISOString();
    const casePayload = {
      updatedAt: now,
      patient: activeCase.patient,
      exam: activeCase.exam,
      modules: activeCase.modules,
      diagnosis: activeCase.diagnosis,
      plannedSurgeries: activeCase.plannedSurgeries,
      investigations: activeCase.investigations,
      consents: activeCase.consents,
    };

    if (activeCaseId) {
      await db.cases.update(activeCaseId, casePayload);
    } else {
      const id = await db.cases.add({
        ...casePayload,
        createdAt: now,
      } as PatientCase);
      setActiveCaseId(id as number);
    }

    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1500);
  }, [activeCase, activeCaseId, setActiveCaseId]);

  const handlePrint = useCallback(() => {
    setPrintMode("filled");
    setTimeout(() => {
      window.print();
    }, 50);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("fa_letterhead_settings");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.letterheadMode === "preprinted" || parsed.letterheadMode === "digital") {
          setLetterheadMode(parsed.letterheadMode);
        }
        if (typeof parsed.letterheadHeightMm === "number") {
          setLetterheadHeightMm(parsed.letterheadHeightMm);
        }
        if (typeof parsed.applyLetterheadToFilled === "boolean") {
          setApplyLetterheadToFilled(parsed.applyLetterheadToFilled);
        }
      }
    } catch {}
  }, [setLetterheadMode, setLetterheadHeightMm, setApplyLetterheadToFilled]);

  useEffect(() => {
    const onAfterPrint = () => setPrintMode("filled");
    window.addEventListener("afterprint", onAfterPrint);
    return () => window.removeEventListener("afterprint", onAfterPrint);
  }, []);

  const handlePrintBlank = useCallback(() => {
    setShowBlankPopover(false);
    setPrintMode("blank");
    setTimeout(() => {
      window.print();
    }, 50);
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
        <div className="mx-auto flex w-full max-w-[1920px] items-center justify-between px-3 py-2 sm:px-5 lg:px-6 xl:px-8">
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

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowBlankPopover((v) => !v)}
                className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <Printer className="h-4 w-4 text-gray-500" />
                <span className="hidden md:inline">Print Blank Form</span>
              </button>

              {showBlankPopover && (
                <div className="absolute right-0 z-50 mt-1.5 w-80 rounded-xl border border-gray-200 bg-white p-3.5 shadow-xl">
                  <div className="mb-2.5 text-xs font-bold text-gray-900">
                    Pen &amp; Paper Form Options
                  </div>

                  {/* Letterhead Mode Toggle */}
                  <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                      Letterhead Mode
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setLetterheadMode("preprinted")}
                        className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                          letterheadMode === "preprinted"
                            ? "bg-slate-800 text-white shadow-sm"
                            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        Pre-printed
                      </button>
                      <button
                        type="button"
                        onClick={() => setLetterheadMode("digital")}
                        className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                          letterheadMode === "digital"
                            ? "bg-slate-800 text-white shadow-sm"
                            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        Digital Header
                      </button>
                    </div>

                    {letterheadMode === "preprinted" && (
                      <div className="mt-2 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                          <span>Top Spacer Height:</span>
                          <span className="font-semibold text-slate-900">{letterheadHeightMm}mm</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[35, 45, 55].map((mm) => (
                            <button
                              key={mm}
                              type="button"
                              onClick={() => setLetterheadHeightMm(mm)}
                              className={`flex-1 rounded border px-1.5 py-1 text-[11px] font-medium ${
                                letterheadHeightMm === mm
                                  ? "border-blue-600 bg-blue-50 text-blue-700"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {mm}mm
                            </button>
                          ))}
                          <div className="flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5">
                            <input
                              type="number"
                              min={10}
                              max={90}
                              value={letterheadHeightMm}
                              onChange={(e) => setLetterheadHeightMm(Number(e.target.value))}
                              className="w-10 text-center text-[11px] font-medium text-slate-800 focus:outline-none"
                              aria-label="Custom letterhead height in mm"
                            />
                            <span className="text-[10px] text-slate-400">mm</span>
                          </div>
                        </div>
                        <label className="mt-1.5 flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-600">
                          <input
                            type="checkbox"
                            checked={applyLetterheadToFilled}
                            onChange={(e) => setApplyLetterheadToFilled(e.target.checked)}
                            className="rounded border-gray-300"
                          />
                          <span>Also use spacer on filled Exam/Consent prints</span>
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 text-xs text-gray-700">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blankOptions.includeExam}
                        onChange={(e) =>
                          setBlankOptions((o) => ({
                            ...o,
                            includeExam: e.target.checked,
                          }))
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Blank Foot &amp; Ankle Exam Sheet (2-Page A4)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blankOptions.includeDiabetic}
                        onChange={(e) =>
                          setBlankOptions((o) => ({
                            ...o,
                            includeDiabetic: e.target.checked,
                          }))
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Include Diabetic Foot / Ulcer Box</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blankOptions.includeVas}
                        onChange={(e) =>
                          setBlankOptions((o) => ({
                            ...o,
                            includeVas: e.target.checked,
                          }))
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Include VAS (0–10) Pain Scale</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blankOptions.includeConsent}
                        onChange={(e) =>
                          setBlankOptions((o) => ({
                            ...o,
                            includeConsent: e.target.checked,
                          }))
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Include Selected Consent Form(s) for Pen Signature</span>
                    </label>
                  </div>
                  <div className="mt-3 flex justify-end gap-2 border-t pt-2">
                    <button
                      type="button"
                      onClick={() => setShowBlankPopover(false)}
                      className="rounded-lg px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintBlank}
                      className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Print Now
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Patient Banner */}
      <PatientBanner />

      {/* Tab Navigation */}
      <div className="border-b bg-white print:hidden">
        <div className="mx-auto flex w-full max-w-[1920px] px-3 sm:px-5 lg:px-6 xl:px-8">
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
        {printMode === "blank" ? (
          <PrintableBlankForm options={blankOptions} />
        ) : (
          <>
            <PrintExam />
            <PrintConsent />
          </>
        )}
      </div>

      {/* Modals */}
      <ClinicSetupModal />
      <SavedCasesDrawer />
    </>
  );
}
