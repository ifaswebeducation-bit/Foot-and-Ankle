"use client";

import { useState, useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { getAllConsents, getConsentByIdOrName } from "@/lib/consentData";
import { interpolateConsentText } from "@/lib/consentParser";
import type { ConsentProcedure } from "@/lib/types";
import { Search, CheckSquare, Square, FileText } from "lucide-react";
import SignatureBlock from "./SignatureBlock";
import FormattedConsentText from "./FormattedConsentText";

export default function ConsentModule() {
  const { activeCase, clinicProfile, setConsent, setAcknowledgment } =
    useAppStore();
  const { patient, diagnosis, consent } = activeCase;
  const [searchQuery, setSearchQuery] = useState("");

  const allConsents = useMemo(() => getAllConsents(), []);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return allConsents;
    const q = searchQuery.toLowerCase();
    return allConsents.filter((c) =>
      c.procedureName.toLowerCase().includes(q),
    );
  }, [allConsents, searchQuery]);

  const selectedConsent: ConsentProcedure | undefined = useMemo(
    () => getConsentByIdOrName(consent.selectedConsentId),
    [consent.selectedConsentId],
  );

  const activeDiagnosis =
    diagnosis.final.trim() || diagnosis.provisional.trim() || "—";

  const ackCategories = new Set([
    "risks",
    "anesthetic-risks",
    "alternatives",
    "understanding",
  ]);

  const autoFillCtx = useMemo(
    () => ({ patient, clinicProfile, consent }),
    [patient, clinicProfile, consent],
  );

  return (
    <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
      {/* Procedure Selector Sidebar */}
      <aside className="shrink-0 border-b bg-white lg:w-68 lg:border-b-0 lg:border-r">
        <div className="p-3">
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 31 procedures..."
              className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="max-h-44 overflow-y-auto lg:max-h-[calc(100vh-260px)]">
            {filtered.map((c) => {
              const isSelected =
                consent.selectedConsentId === c.id ||
                consent.selectedConsentId === c.procedureName;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setConsent({ selectedConsentId: c.id })}
                  className={`mb-0.5 w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors ${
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
      </aside>

      {/* Main Consent Document */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-3 sm:p-4 lg:p-6">
        {!selectedConsent ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <FileText className="mb-3 h-10 w-10 text-gray-300" />
            <p className="text-base font-medium text-gray-600">
              Select a surgical procedure to view & sign the consent form
            </p>
            <p className="mt-1 text-xs text-gray-400">
              {allConsents.length} procedures available · Auto-fills patient,
              side, diagnosis & surgeon details
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-4 pb-10">
            {/* Consent Title */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                {selectedConsent.procedureName} — Consent Form
              </h2>
              <p className="text-xs text-gray-500">
                {selectedConsent.departmentHeader}
              </p>

              {/* Laterality & Diagnosis Strip */}
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-blue-100 bg-blue-50/50 p-3 text-xs sm:grid-cols-4">
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    Patient Name
                  </span>
                  <span className="font-semibold text-gray-900">
                    {patient.name || "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    Age / Sex
                  </span>
                  <span className="font-semibold text-gray-900">
                    {patient.age || "—"} / {patient.sex || "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    CR Number
                  </span>
                  <span className="font-semibold text-gray-900">
                    {patient.crNumber || "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    Side
                  </span>
                  <span className="font-bold text-blue-700">
                    {patient.side}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    Diagnosis
                  </span>
                  <span className="font-semibold text-gray-900">
                    {activeDiagnosis}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    Operating Surgeon
                  </span>
                  <span className="font-semibold text-gray-900">
                    {clinicProfile?.doctorName
                      ? `Dr. ${clinicProfile.doctorName}`
                      : "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    Date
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
              const isAcked = consent.acknowledgments[ackKey] || false;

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
                        onClick={() => setAcknowledgment(ackKey, !isAcked)}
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
                                <span className="mt-0.5 text-gray-400">•</span>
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
                value={consent.customNotes}
                onChange={(e) => setConsent({ customNotes: e.target.value })}
                placeholder="Any specific implants, bone graft, or additional remarks discussed with the patient..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Interactive Signature Block */}
            <div className="pt-2">
              <h3 className="mb-3 text-base font-bold text-gray-900">
                Signatures & Declarations
              </h3>
              <SignatureBlock
                patientConsentText={selectedConsent.signatureClauses.patientConsentText}
                surgeonDeclarationText={
                  selectedConsent.signatureClauses.surgeonDeclarationText
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
