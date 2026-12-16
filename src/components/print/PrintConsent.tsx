"use client";

import { sideText } from "@/lib/side";
import { useAppStore } from "@/lib/store";
import { getConsentContent } from "@/lib/consentData";
import { interpolateConsentText } from "@/lib/consentParser";
import {
  CONSENT_UI_LABELS,
  getFontClassForLanguage,
} from "@/data/consentUiLabels";
import type {
  ClinicProfile,
  ConsentEntry,
  ConsentLanguage,
  DiagnosisState,
  PatientInfo,
} from "@/lib/types";
import FormattedConsentText from "@/components/consent/FormattedConsentText";
import Letterhead, { PrintFooter } from "./Letterhead";

function SinglePrintableConsent({
  entry,
  lang,
  patient,
  diagnosis,
  clinicProfile,
}: {
  entry: ConsentEntry;
  lang: ConsentLanguage;
  patient: PatientInfo;
  diagnosis: DiagnosisState;
  clinicProfile: ClinicProfile | null;
}) {
  const proc = getConsentContent(entry.consentTemplateId, lang);
  if (!proc) return null;

  const uiLabels = CONSENT_UI_LABELS[lang];
  const fontClass = getFontClassForLanguage(lang);
  const effectivePatient = { ...patient, side: entry.side };
  const autoFillCtx = {
    patient: effectivePatient,
    clinicProfile,
    consent: entry,
  };

  const diagList =
    diagnosis.finalList.length > 0
      ? diagnosis.finalList
      : diagnosis.provisionalList;

  return (
    <div className={`hidden print:block print-page break-before-page ${fontClass}`}>
      <Letterhead />

      {/* Title */}
      <h2 className="mb-0.5 text-center text-base font-bold text-gray-900">
        {proc.procedureName.toUpperCase()} — {uiLabels.consentForm.toUpperCase()}
      </h2>
      <p className="mb-3 text-center text-[10px] text-gray-600">
        {proc.departmentHeader}
      </p>

      {/* Laterality & Diagnosis Summary Strip */}
      <div className="mb-3 grid grid-cols-4 gap-2 rounded border border-gray-400 bg-gray-50 p-2 text-[10px] break-inside-avoid">
        <div>
          <strong>{uiLabels.patientName}:</strong> {patient.name || "—"}
        </div>
        <div>
          <strong>{uiLabels.ageSex}:</strong> {patient.age || "—"}/
          {patient.sex || "—"}
        </div>
        <div>
          <strong>{uiLabels.crNumber}:</strong> {patient.crNumber || "—"}
        </div>
        <div>
          <strong>{uiLabels.side}:</strong> {entry.side || "______ (Left / Right / Bilateral)"}
        </div>
        <div className="col-span-2">
          <strong>{uiLabels.diagnosis}:</strong>{" "}
          {diagList.length === 0 ? (
            "—"
          ) : (
            <ol className="ml-4 list-decimal">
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
          <strong>{uiLabels.operatingSurgeon}:</strong>{" "}
          {clinicProfile?.doctorName ? `Dr. ${clinicProfile.doctorName}` : "—"}
        </div>
        <div>
          <strong>{uiLabels.date}:</strong> {patient.date || "—"}
        </div>
      </div>

      {/* Verbatim Consent Body Sections */}
      {proc.bodySections.map((section) => (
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

      {entry.customNotes.trim() && (
        <div className="mb-3 rounded border border-gray-300 p-2 text-[10px] break-inside-avoid">
          <strong>Additional Notes:</strong> {entry.customNotes}
        </div>
      )}

      {/* Signatures */}
      <div className="mt-5 grid grid-cols-3 gap-6 border-t pt-4 break-inside-avoid">
        {/* Patient / Guardian */}
        <div className="text-center">
          <p className="mb-1 min-h-[28px] text-[9px] text-gray-700">
            {proc.signatureClauses.patientConsentText}
          </p>
          {entry.signatures.patient ? (
            <img
              src={entry.signatures.patient}
              alt="Patient signature"
              className="mx-auto h-14 object-contain"
            />
          ) : (
            <div className="mx-auto h-14 w-full border-b border-gray-400" />
          )}
          <p className="mt-1 text-[10px] font-semibold text-gray-900">
            {patient.name || "___________________"}
          </p>
          {entry.patientRelation && (
            <p className="text-[9px] text-gray-600">({entry.patientRelation})</p>
          )}
          <p className="text-[9px] text-gray-600">{uiLabels.patientGuardian}</p>
          {entry.signedAt.patient && (
            <p className="text-[8px] text-gray-400">
              {new Date(entry.signedAt.patient).toLocaleString()}
            </p>
          )}
        </div>

        {/* Witness */}
        <div className="text-center">
          <p className="mb-1 min-h-[28px] text-[9px] text-gray-700">&nbsp;</p>
          {entry.signatures.witness ? (
            <img
              src={entry.signatures.witness}
              alt="Witness signature"
              className="mx-auto h-14 object-contain"
            />
          ) : (
            <div className="mx-auto h-14 w-full border-b border-gray-400" />
          )}
          <p className="mt-1 text-[10px] font-semibold text-gray-900">
            {entry.witnessName || "___________________"}
          </p>
          <p className="text-[9px] text-gray-600">{uiLabels.witness}</p>
          {entry.signedAt.witness && (
            <p className="text-[8px] text-gray-400">
              {new Date(entry.signedAt.witness).toLocaleString()}
            </p>
          )}
        </div>

        {/* Operating Surgeon */}
        <div className="text-center">
          <p className="mb-1 min-h-[28px] text-[9px] text-gray-700">
            {proc.signatureClauses.surgeonDeclarationText}
          </p>
          {entry.signatures.surgeon ? (
            <img
              src={entry.signatures.surgeon}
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
          <p className="text-[9px] text-gray-600">{uiLabels.operatingSurgeon}</p>
          {entry.signedAt.surgeon && (
            <p className="text-[8px] text-gray-400">
              {new Date(entry.signedAt.surgeon).toLocaleString()}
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

export default function PrintConsent() {
  const { activeCase, clinicProfile, bilingualPrint } = useAppStore();
  const { patient, diagnosis, consents } = activeCase;

  return (
    <>
      {consents.map((entry) => {
        if (!entry.consentTemplateId) return null;
        return (
          <div key={entry.id}>
            <SinglePrintableConsent
              entry={entry}
              lang={entry.language}
              patient={patient}
              diagnosis={diagnosis}
              clinicProfile={clinicProfile}
            />
            {bilingualPrint && entry.language !== "en" && (
              <SinglePrintableConsent
                entry={entry}
                lang="en"
                patient={patient}
                diagnosis={diagnosis}
                clinicProfile={clinicProfile}
              />
            )}
          </div>
        );
      })}
    </>
  );
}
