"use client";

import { sideText } from "@/lib/side";
import { useState, useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { getAllConsents, getConsentContent } from "@/lib/consentData";
import { interpolateConsentText } from "@/lib/consentParser";
import {
  CONSENT_LANGUAGES,
  CONSENT_UI_LABELS,
  getFontClassForLanguage,
} from "@/data/consentUiLabels";
import type { ConsentProcedure, Side } from "@/lib/types";
import {
  Search,
  CheckSquare,
  Square,
  FileText,
  Plus,
  X,
  CopyCheck,
  Languages,
  AlertCircle,
} from "lucide-react";
import SignatureBlock from "./SignatureBlock";
import FormattedConsentText from "./FormattedConsentText";

export default function ConsentModule() {
  const {
    activeCase,
    clinicProfile,
    activeConsentId,
    setActiveConsentId,
    bilingualPrint,
    setBilingualPrint,
    addConsent,
    removeConsent,
    updateConsent,
    setConsentAcknowledgment,
    applySignaturesToAllConsents,
  } = useAppStore();

  const { patient, diagnosis, consents, plannedSurgeries } = activeCase;
  const [searchQuery, setSearchQuery] = useState("");
  const [syncedFeedback, setSyncedFeedback] = useState(false);
  // Phones/tablets (<lg): procedure list is a collapsible picker so the consent text gets the screen.
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeConsent =
    consents.find((c) => c.id === activeConsentId) || consents[0];

  const allConsents = useMemo(() => getAllConsents(), []);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return allConsents;
    const q = searchQuery.toLowerCase();
    return allConsents.filter((c) =>
      c.procedureName.toLowerCase().includes(q),
    );
  }, [allConsents, searchQuery]);

  const selectedConsent: ConsentProcedure | undefined =
    activeConsent?.consentTemplateId
      ? getConsentContent(
          activeConsent.consentTemplateId,
          activeConsent.language,
        )
      : undefined;

  const diagList =
    diagnosis.finalList.length > 0
      ? diagnosis.finalList
      : diagnosis.provisionalList;

  const uiLabels = CONSENT_UI_LABELS[activeConsent?.language || "en"];
  const fontClass = getFontClassForLanguage(activeConsent?.language || "en");

  const ackCategories = new Set([
    "risks",
    "anesthetic-risks",
    "alternatives",
    "understanding",
  ]);

  const autoFillCtx = useMemo(
    () => ({
      patient: { ...patient, side: activeConsent?.side || patient.side },
      clinicProfile,
      consent: activeConsent,
    }),
    [patient, clinicProfile, activeConsent],
  );

  const handleSelectProcedure = (proc: ConsentProcedure) => {
    if (!activeConsent) return;
    updateConsent(activeConsent.id, {
      consentTemplateId: proc.id,
      procedureName: proc.procedureName,
    });
    setPickerOpen(false);
  };

  const handleSyncAllSignatures = () => {
    if (!activeConsent) return;
    applySignaturesToAllConsents(activeConsent.id);
    setSyncedFeedback(true);
    setTimeout(() => setSyncedFeedback(false), 1800);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
      {/* Procedure Selector Sidebar */}
      <aside className="shrink-0 border-b bg-white lg:flex lg:w-72 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r xl:w-80">
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3 text-left text-sm font-semibold text-gray-800 lg:hidden"
          aria-expanded={pickerOpen}
        >
          <span className="min-w-0 truncate">
            {activeConsent?.procedureName
              ? `Procedure: ${activeConsent.procedureName}`
              : "Choose procedure…"}
          </span>
          <span className="shrink-0 text-xs font-medium text-blue-600">
            {pickerOpen ? "Close" : "Change"}
          </span>
        </button>
        <div
          className={`${
            pickerOpen || !activeConsent?.consentTemplateId ? "block" : "hidden"
          } lg:block`}
        >
        {plannedSurgeries.hasOthers &&
          plannedSurgeries.customSurgeryNames.length > 0 && (
            <div className="m-3 mb-0 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
              <div className="font-semibold">Custom Planned Surgery (Others):</div>
              <div className="mt-0.5 text-amber-800">
                {plannedSurgeries.customSurgeryNames.join(", ")}
              </div>
            </div>
          )}
        <div className="p-3">
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 31 procedures..."
              className="min-h-[44px] w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none lg:min-h-0"
            />
          </div>
          <div className="max-h-[45dvh] overflow-y-auto lg:max-h-none">
            {filtered.map((c) => {
              const isSelected =
                activeConsent?.consentTemplateId === c.id ||
                activeConsent?.consentTemplateId === c.procedureName;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectProcedure(c)}
                  className={`mb-0.5 min-h-[40px] w-full rounded-lg px-3 py-1.5 text-left text-sm font-medium transition-colors lg:min-h-0 lg:text-xs ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {c.procedureName}
                </button>
              );
            })}
          </div>
        </div>
        </div>
      </aside>

      {/* Main Consent Packet Area */}
      <div className="flex-1 min-w-0 overflow-y-auto bg-gray-50 p-3 sm:p-5 lg:p-6">
        <div className="mx-auto w-full max-w-[1920px] space-y-4 pb-10">
          {/* Tabbed Consent Packet Bar */}
          <div className="rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              {consents.map((c, idx) => {
                const isActive = c.id === activeConsent?.id;
                const label = c.procedureName || "Select Procedure";
                return (
                  <div
                    key={c.id}
                    className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveConsentId(c.id)}
                      className="text-left"
                    >
                      {idx + 1}. {label} ({sideText(c.side)})
                    </button>
                    {consents.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeConsent(c.id)}
                        className={`ml-1 rounded p-0.5 ${
                          isActive
                            ? "hover:bg-blue-700 text-blue-100"
                            : "hover:bg-gray-200 text-gray-400"
                        }`}
                        title="Remove consent from packet"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => addConsent()}
                className="flex items-center gap-1 rounded-lg border border-dashed border-blue-400 bg-blue-50/60 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Procedure Consent
              </button>
            </div>

            {/* Language Selector + Bilingual Print + Per-Consent Side */}
            {activeConsent && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                <div className="flex flex-wrap items-center gap-1">
                  <Languages className="mr-1 h-4 w-4 text-gray-500" />
                  {CONSENT_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() =>
                        updateConsent(activeConsent.id, { language: lang.code })
                      }
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                        activeConsent.language === lang.code
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {lang.nativeLabel}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={activeConsent.side}
                    onChange={(e) =>
                      updateConsent(activeConsent.id, {
                        side: e.target.value as Side,
                      })
                    }
                    className="rounded border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-800"
                  >
                    <option value="">Side: select</option>
                    <option value="Left">Side: Left</option>
                    <option value="Right">Side: Right</option>
                    <option value="Bilateral">Side: Bilateral</option>
                  </select>

                  {activeConsent.language !== "en" && (
                    <label className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/50 px-2.5 py-1 text-xs font-medium text-indigo-900">
                      <input
                        type="checkbox"
                        checked={bilingualPrint}
                        onChange={(e) => setBilingualPrint(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600"
                      />
                      Bilingual Print (EN +{" "}
                      {
                        CONSENT_LANGUAGES.find(
                          (l) => l.code === activeConsent.language,
                        )?.nativeLabel
                      }
                      )
                    </label>
                  )}
                </div>
              </div>
            )}
          </div>

          {!selectedConsent ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white py-20 text-gray-400">
              <FileText className="mb-3 h-10 w-10 text-gray-300" />
              <p className="text-base font-medium text-gray-600">
                Select a surgical procedure from the left sidebar
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {allConsents.length} procedures available · Auto-fills patient,
                side, diagnosis &amp; surgeon details
              </p>
            </div>
          ) : (
            <div className={`space-y-4 ${fontClass}`}>
              {/* Pending Translation Notice */}
              {selectedConsent.isFallbackEnglish && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    {uiLabels.pendingTranslationNotice} (showing English body
                    with localized labels)
                  </span>
                </div>
              )}

              {/* Consent Title & Header Strip */}
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                  {selectedConsent.procedureName} — {uiLabels.consentForm}
                </h2>
                <p className="text-xs text-gray-500">
                  {selectedConsent.departmentHeader}
                </p>

                {/* Laterality & Diagnosis Strip */}
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-blue-100 bg-blue-50/50 p-3 text-xs sm:grid-cols-4">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-gray-500">
                      {uiLabels.patientName}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {patient.name || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-gray-500">
                      {uiLabels.ageSex}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {patient.age || "—"} / {patient.sex || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-gray-500">
                      {uiLabels.crNumber}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {patient.crNumber || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-gray-500">
                      {uiLabels.side}
                    </span>
                    <span className="font-bold text-blue-700">
                      {sideText(activeConsent.side)}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-[10px] font-semibold uppercase text-gray-500">
                      {uiLabels.diagnosis}
                    </span>
                    {diagList.length === 0 ? (
                      <span className="font-semibold text-gray-900">—</span>
                    ) : (
                      <ol className="list-inside list-decimal font-semibold text-gray-900">
                        {diagList.map((d) => (
                          <li key={d.id}>
                            {d.text || "—"} ({sideText(d.side)})
                            {d.notes ? ` — ${d.notes}` : ""}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-gray-500">
                      {uiLabels.operatingSurgeon}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {clinicProfile?.doctorName
                        ? `Dr. ${clinicProfile.doctorName}`
                        : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-gray-500">
                      {uiLabels.date}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {patient.date || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Verbatim Consent Body Sections */}
              {selectedConsent.bodySections.map((section) => {
                const needsAck = ackCategories.has(section.category);
                const ackKey = `${selectedConsent.id}:${section.id}`;
                const isAcked = activeConsent.acknowledgments[ackKey] || false;

                return (
                  <div
                    key={section.id}
                    className={`rounded-xl border bg-white p-4 shadow-sm ${
                      needsAck
                        ? isAcked
                          ? "border-emerald-300 bg-emerald-50/20"
                          : "border-amber-200 bg-amber-50/20"
                        : "border-gray-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-gray-900 sm:text-sm">
                        {section.title}
                      </h3>
                      {needsAck && (
                        <button
                          type="button"
                          onClick={() =>
                            setConsentAcknowledgment(
                              activeConsent.id,
                              ackKey,
                              !isAcked,
                            )
                          }
                          className={`flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                            isAcked
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                          }`}
                        >
                          {isAcked ? (
                            <CheckSquare className="h-3.5 w-3.5" />
                          ) : (
                            <Square className="h-3.5 w-3.5" />
                          )}
                          {isAcked ? "Acknowledged" : "Acknowledge"}
                        </button>
                      )}
                    </div>

                    <div className="mt-2 space-y-2">
                      {section.blocks.map((block, bIdx) => {
                        if (block.type === "paragraph" && block.text) {
                          return (
                            <p
                              key={bIdx}
                              className="text-sm leading-relaxed text-gray-800"
                            >
                              <FormattedConsentText
                                text={interpolateConsentText(
                                  block.text,
                                  autoFillCtx,
                                )}
                              />
                            </p>
                          );
                        }
                        if (block.type === "bullet-list" && block.items) {
                          return (
                            <ul key={bIdx} className="space-y-1.5 pl-1">
                              {block.items.map((item, iIdx) => (
                                <li
                                  key={iIdx}
                                  className="flex gap-2 text-sm leading-relaxed text-gray-800"
                                >
                                  <span className="mt-0.5 text-gray-400">
                                    •
                                  </span>
                                  <span>
                                    <FormattedConsentText
                                      text={interpolateConsentText(
                                        item,
                                        autoFillCtx,
                                      )}
                                    />
                                  </span>
                                </li>
                              ))}
                            </ul>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Custom Notes */}
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-700">
                  Additional Procedure-Specific Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={activeConsent.customNotes}
                  onChange={(e) =>
                    updateConsent(activeConsent.id, {
                      customNotes: e.target.value,
                    })
                  }
                  placeholder="Any specific implants, bone graft, or additional remarks discussed with the patient..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Interactive Signature Block + Smart Signature Sync */}
              <div className="pt-2">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-gray-900">
                    Signatures &amp; Declarations
                  </h3>
                  {consents.length > 1 && (
                    <button
                      type="button"
                      onClick={handleSyncAllSignatures}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                    >
                      <CopyCheck className="h-4 w-4" />
                      {syncedFeedback
                        ? "✓ Applied to All Consents"
                        : "Apply These Signatures to All Consents in Packet"}
                    </button>
                  )}
                </div>
                <SignatureBlock
                  consent={activeConsent}
                  labels={uiLabels}
                  patientConsentText={
                    selectedConsent.signatureClauses.patientConsentText
                  }
                  surgeonDeclarationText={
                    selectedConsent.signatureClauses.surgeonDeclarationText
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
