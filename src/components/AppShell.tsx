"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { announceCaseBaseline, useAppStore } from "@/lib/store";
import { requestPersistentStorage, saveActiveCase } from "@/lib/saveCase";
import { useDraftAutosave } from "@/lib/draft";
import {
  ClipboardList,
  FileSignature,
  Save,
  FolderOpen,
  Printer,
  Settings,
  Stethoscope,
  FileText,
  AlertTriangle,
  X,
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

const APP_CREDITS = [
  "Dr. Inderjit Singh",
  "Dr. Siddhartha Sharma",
  "Dr. Rajesh Simon",
  "Dr. Sandeep Patel",
  "Dr. Ansh Gupta",
] as const;

export default function AppShell() {
  const {
    activeTab,
    setActiveTab,
    setShowClinicSetup,
    setShowSavedCases,
    activeCase,
    activeCaseId,
    setActiveCaseId,
    activeCaseVersion,
    setActiveCaseVersion,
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
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [conflict, setConflict] = useState(false);
  const savingRef = useRef(false);
  const { restored, dismissRestored, orphans, recoverOrphan, discardOrphan } =
    useDraftAutosave();

  const [printMode, setPrintMode] = useState<"filled" | "blank">("filled");
  const [showBlankPopover, setShowBlankPopover] = useState(false);
  const [blankOptions, setBlankOptions] = useState<BlankFormOptions>({
    includeExam: true,
    includeDiabetic: false,
    includeVas: false,
    includeConsent: false,
  });

  const handleSave = useCallback(
    async (mode: "normal" | "overwrite" | "copy" = "normal") => {
      if (savingRef.current) return; // ignore double-taps while a save is in flight
      savingRef.current = true;
      try {
        const res = await saveActiveCase(activeCase, {
          id: activeCaseId,
          version: activeCaseVersion,
          mode,
        });
        if (res.status === "conflict") {
          setConflict(true);
          return;
        }
        if (res.status === "error") {
          setNotice({ kind: "error", text: res.message });
          return;
        }
        setConflict(false);
        setActiveCaseId(res.id);
        setActiveCaseVersion(res.updatedAt);
        announceCaseBaseline();
        requestPersistentStorage();
        setSavedFeedback(true);
        setTimeout(() => setSavedFeedback(false), 1500);
      } finally {
        savingRef.current = false;
      }
    },
    [activeCase, activeCaseId, activeCaseVersion, setActiveCaseId, setActiveCaseVersion],
  );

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
      <div className="flex h-dvh flex-col overflow-hidden print:hidden">
      {/* Header */}
      <header className="relative z-40 shrink-0 border-b bg-white pt-[env(safe-area-inset-top)] print:hidden">
        <div className="mx-auto flex w-full max-w-[1920px] items-center justify-between gap-2 px-3 py-1.5 sm:px-5 lg:px-6 xl:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <Stethoscope className="h-6 w-6 shrink-0 text-blue-600" />
            <div className="hidden min-[430px]:block">
              <h1 className="text-sm font-bold leading-tight text-gray-900">
                Foot & Ankle Clinic
              </h1>
              <p className="hidden text-[10px] text-gray-500 md:block">
                Examination & Surgical Consents
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowClinicSetup(true)}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-gray-600 hover:bg-gray-100"
              aria-label="Clinic Setup"
              title="Clinic Setup"
            >
              <Settings className="h-5 w-5" />
              <span className="hidden xl:inline">Clinic Setup</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSavedCases(true)}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-gray-600 hover:bg-gray-100"
              aria-label="Saved cases"
              title="Saved cases"
            >
              <FolderOpen className="h-5 w-5" />
              <span className="hidden lg:inline">Cases</span>
            </button>
            <button
              type="button"
              onClick={() => handleSave()}
              className="flex min-h-[40px] items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
              aria-label="Save case"
            >
              <Save className="h-5 w-5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">{savedFeedback ? "✓ Saved" : "Save"}</span>
              {savedFeedback && <span className="sm:hidden">✓</span>}
            </button>
            <ExportShareMenu />
            <button
              type="button"
              onClick={handlePrint}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-lg bg-gray-800 px-2.5 text-xs font-medium text-white hover:bg-gray-900"
              aria-label="Print"
              title="Print"
            >
              <Printer className="h-5 w-5 sm:h-4 sm:w-4" />
              <span className="hidden lg:inline">Print</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowBlankPopover((v) => !v)}
                className="flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                aria-label="Print blank form"
                title="Print blank form"
              >
                <FileText className="h-5 w-5 text-gray-500 sm:h-4 sm:w-4" />
                <span className="hidden xl:inline">Print Blank Form</span>
              </button>

              {showBlankPopover && (
                <div className="absolute right-0 z-50 mt-1.5 max-h-[80dvh] w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-gray-200 bg-white p-3.5 shadow-xl">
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

      {/* Draft restore / recovery / error notices */}
      {(restored || orphans.length > 0 || notice) && (
        <div className="shrink-0 space-y-1 border-b bg-amber-50 px-3 py-1.5 text-xs text-amber-900 print:hidden sm:px-5">
          {restored && (
            <div className="flex items-center justify-between gap-2">
              <span>Your unsaved work was restored after the page reloaded.</span>
              <button
                type="button"
                onClick={dismissRestored}
                className="rounded p-1 hover:bg-amber-100"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {orphans.slice(0, 2).map((o) => (
            <div key={o.tabId} className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Unsaved draft found: <b>{o.patientName}</b> (
                {new Date(o.updatedAt).toLocaleString()})
              </span>
              <span className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => recoverOrphan(o.tabId)}
                  className="min-h-[36px] rounded-lg bg-amber-600 px-3 font-semibold text-white"
                >
                  Recover
                </button>
                <button
                  type="button"
                  onClick={() => discardOrphan(o.tabId)}
                  className="min-h-[36px] rounded-lg border border-amber-300 px-3 font-medium"
                >
                  Discard
                </button>
              </span>
            </div>
          ))}
          {notice && (
            <div
              className={`flex items-center justify-between gap-2 ${
                notice.kind === "error" ? "font-semibold text-red-700" : ""
              }`}
              role="alert"
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="rounded p-1 hover:bg-amber-100"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Patient Banner (collapses to just the name once entered) */}
      <PatientBanner />

      {/* Tab Navigation (tablet / desktop) */}
      <div className="hidden shrink-0 border-b bg-white print:hidden md:block">
        <div className="mx-auto flex w-full max-w-[1920px] px-3 sm:px-5 lg:px-6 xl:px-8">
          <TabButton
            active={activeTab === "exam"}
            onClick={() => setActiveTab("exam")}
            icon={<ClipboardList className="h-4 w-4" />}
            label="Examination"
          />
          <TabButton
            active={activeTab === "consent"}
            onClick={() => setActiveTab("consent")}
            icon={<FileSignature className="h-4 w-4" />}
            label="Surgical Consent"
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden print:hidden">
        <div
          className={
            activeTab === "exam"
              ? "flex min-h-0 flex-1 flex-col overflow-hidden"
              : "hidden"
          }
        >
          <ExamModule />
        </div>
        <div
          className={
            activeTab === "consent"
              ? "flex min-h-0 flex-1 flex-col overflow-hidden"
              : "hidden"
          }
        >
          <ConsentModule />
        </div>
      </main>

      {/* Phone bottom navigation: thumb-reach tabs, always visible */}
      <nav
        className="grid shrink-0 grid-cols-2 border-t bg-white print:hidden md:hidden"
        aria-label="Sections"
      >
        <BottomTab
          active={activeTab === "exam"}
          onClick={() => setActiveTab("exam")}
          icon={<ClipboardList className="h-5 w-5" />}
          label="Examination"
        />
        <BottomTab
          active={activeTab === "consent"}
          onClick={() => setActiveTab("consent")}
          icon={<FileSignature className="h-5 w-5" />}
          label="Surgical Consent"
        />
      </nav>

      {/* Credits & Privacy Footer */}
      <footer className="shrink-0 border-t bg-gray-50 px-3 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] text-center sm:px-5 md:py-1.5 lg:px-6 xl:px-8 print:hidden">
        <div className="mx-auto flex w-full max-w-[1920px] flex-col items-center gap-0.5">
          <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 text-[10px] leading-tight text-gray-600 md:gap-x-1.5 md:text-[11px]">
            <span className="font-semibold text-gray-700">Credits:</span>
            <ul
              aria-label="App credits"
              className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 md:gap-x-1.5"
            >
              {APP_CREDITS.map((name, idx) => (
                <li
                  key={name}
                  className="inline-flex items-center gap-1 md:gap-1.5"
                >
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-gray-300">
                      &middot;
                    </span>
                  )}
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="hidden text-[10px] text-gray-400 md:block">
            <span aria-hidden="true">🔒</span> 100% Local-First: All patient
            records and signatures are stored exclusively on your device. No
            data is transmitted to external servers.
          </p>
        </div>
      </footer>
      </div>

      {/* Save conflict: the record changed in another tab / by someone else */}
      {conflict && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-3 sm:items-center print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-2 flex items-center gap-2 text-base font-bold text-gray-900">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              This case was changed elsewhere
            </div>
            <p className="mb-4 text-sm text-gray-600">
              Another tab (or another person using this device) saved this case after you
              opened it. Choose how to save so nothing is lost.
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSave("copy")}
                className="min-h-[44px] rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Save mine as a new copy (safe)
              </button>
              <button
                type="button"
                onClick={() => handleSave("overwrite")}
                className="min-h-[44px] rounded-xl border border-red-300 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Overwrite the other version
              </button>
              <button
                type="button"
                onClick={() => setConflict(false)}
                className="min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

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

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[44px] items-center gap-1.5 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-blue-600 text-blue-600"
          : "border-transparent text-gray-500 hover:text-gray-700"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function BottomTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
        active ? "bg-blue-50 text-blue-700" : "text-gray-500 active:bg-gray-100"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
