"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { getConsentByIdOrName } from "@/lib/consentData";
import { interpolateConsentText } from "@/lib/consentParser";
import FormattedConsentText from "@/components/consent/FormattedConsentText";
import Letterhead, { PrintFooter } from "./Letterhead";

export default function PrintConsent() {
  const { activeCase, clinicProfile } = useAppStore();
  const { patient, diagnosis, consent } = activeCase;

  const selectedConsent = useMemo(
    () => getConsentByIdOrName(consent.selectedConsentId),
    [consent.selectedConsentId],
  );

  const autoFillCtx = useMemo(
    () => ({ patient, clinicProfile, consent }),
    [patient, clinicProfile, consent],
  );

  if (!selectedConsent) return null;

  const activeDiagnosis =
    diagnosis.final.trim() || diagnosis.provisional.trim() || "—";

  return (
    <div className="hidden print:block print-page break-before-page">
      <Letterhead />

      {/* Title */}
      <h2 className="mb-0.5 text-center text-base font-bold text-gray-900">
        {selectedConsent.procedureName.toUpperCase()} — CONSENT FORM
      </h2>
      <p className="mb-3 text-center text-[10px] text-gray-600">
        {selectedConsent.departmentHeader}
      </p>

      {/* Laterality & Diagnosis Summary Strip */}
      <div className="mb-3 grid grid-cols-4 gap-2 rounded border border-gray-400 bg-gray-50 p-2 text-[10px] break-inside-avoid">
        <div>
          <strong>Patient:</strong> {patient.name || "—"}
        </div>
        <div>
          <strong>Age/Sex:</strong> {patient.age || "—"}/{patient.sex || "—"}
        </div>
        <div>
          <strong>CR No:</strong> {patient.crNumber || "—"}
        </div>
        <div>
          <strong>Side:</strong> {patient.side}
        </div>
        <div className="col-span-2">
          <strong>Diagnosis:</strong> {activeDiagnosis}
        </div>
        <div>
          <strong>Surgeon:</strong>{" "}
          {clinicProfile?.doctorName ? `Dr. ${clinicProfile.doctorName}` : "—"}
        </div>
        <div>
          <strong>Date:</strong> {patient.date || "—"}
        </div>
      </div>

      {/* Verbatim Consent Body Sections */}
      {selectedConsent.bodySections.map((section) => (
        <div key={section.id} className="mb-2 break-inside-avoid">
          <h3 className="mb-0.5 text-[10px] font-bold uppercase text-gray-900">
            {section.title}
          </h3>
          {section.blocks.map((block, bIdx) => {
            if (block.type === "paragraph" && block.text) {
              return (
                <p
                  key={bIdx}
                  className="mb-1 text-[10px] leading-relaxed text-gray-800"
                >
                  <FormattedConsentText
                    text={interpolateConsentText(block.text, autoFillCtx)}
                  />
                </p>
              );
            }
            if (block.type === "bullet-list" && block.items) {
              return (
                <ul key={bIdx} className="ml-3 space-y-0.5">
                  {block.items.map((item, iIdx) => (
                    <li
                      key={iIdx}
                      className="text-[10px] leading-relaxed text-gray-800"
                    >
                      •{" "}
                      <FormattedConsentText
                        text={interpolateConsentText(item, autoFillCtx)}
                      />
                    </li>
                  ))}
                </ul>
              );
            }
            return null;
          })}
        </div>
      ))}

      {consent.customNotes.trim() && (
        <div className="mb-3 rounded border border-gray-300 p-2 text-[10px] break-inside-avoid">
          <strong>Additional Notes:</strong> {consent.customNotes}
        </div>
      )}

      {/* Signatures */}
      <div className="mt-5 grid grid-cols-3 gap-6 border-t pt-4 break-inside-avoid">
        {/* Patient / Guardian */}
        <div className="text-center">
          <p className="mb-1 min-h-[28px] text-[9px] text-gray-700">
            {selectedConsent.signatureClauses.patientConsentText}
          </p>
          {consent.signatures.patient ? (
            <img
              src={consent.signatures.patient}
              alt="Patient signature"
              className="mx-auto h-14 object-contain"
            />
          ) : (
            <div className="mx-auto h-14 w-full border-b border-gray-400" />
          )}
          <p className="mt-1 text-[10px] font-semibold text-gray-900">
            {patient.name || "___________________"}
          </p>
          {consent.patientRelation && (
            <p className="text-[9px] text-gray-600">
              ({consent.patientRelation})
            </p>
          )}
          <p className="text-[9px] text-gray-600">Patient / Guardian</p>
          {consent.signedAt.patient && (
            <p className="text-[8px] text-gray-400">
              {new Date(consent.signedAt.patient).toLocaleString()}
            </p>
          )}
        </div>

        {/* Witness */}
        <div className="text-center">
          <p className="mb-1 min-h-[28px] text-[9px] text-gray-700">&nbsp;</p>
          {consent.signatures.witness ? (
            <img
              src={consent.signatures.witness}
              alt="Witness signature"
              className="mx-auto h-14 object-contain"
            />
          ) : (
            <div className="mx-auto h-14 w-full border-b border-gray-400" />
          )}
          <p className="mt-1 text-[10px] font-semibold text-gray-900">
            {consent.witnessName || "___________________"}
          </p>
          <p className="text-[9px] text-gray-600">Witness</p>
          {consent.signedAt.witness && (
            <p className="text-[8px] text-gray-400">
              {new Date(consent.signedAt.witness).toLocaleString()}
            </p>
          )}
        </div>

        {/* Operating Surgeon */}
        <div className="text-center">
          <p className="mb-1 min-h-[28px] text-[9px] text-gray-700">
            {selectedConsent.signatureClauses.surgeonDeclarationText}
          </p>
          {consent.signatures.surgeon ? (
            <img
              src={consent.signatures.surgeon}
              alt="Surgeon signature"
              className="mx-auto h-14 object-contain"
            />
          ) : (
            <div className="mx-auto h-14 w-full border-b border-gray-400" />
          )}
          <p className="mt-1 text-[10px] font-semibold text-gray-900">
            {clinicProfile?.doctorName
              ? `Dr. ${clinicProfile.doctorName}`
              : "___________________"}
          </p>
          <p className="text-[9px] text-gray-600">Operating Surgeon</p>
          {consent.signedAt.surgeon && (
            <p className="text-[8px] text-gray-400">
              {new Date(consent.signedAt.surgeon).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      <PrintFooter
        patientName={patient.name}
        crNumber={patient.crNumber}
        date={patient.date}
      />
    </div>
  );
}
