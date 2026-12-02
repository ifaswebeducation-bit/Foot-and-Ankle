"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { generateClinicalSummary } from "@/lib/examSummary";
import { getConsentByIdOrName } from "@/lib/consentData";
import Letterhead, { PrintFooter } from "./Letterhead";

export default function PrintExam() {
  const activeCase = useAppStore((s) => s.activeCase);
  const { patient, diagnosis } = activeCase;

  const summaryText = useMemo(
    () => generateClinicalSummary(activeCase),
    [activeCase],
  );

  const hasDiag =
    diagnosis.provisionalList.length > 0 ||
    diagnosis.finalList.length > 0 ||
    diagnosis.notes.trim().length > 0;

  return (
    <div className="hidden print:block print-page">
      <Letterhead />

      <h2 className="mb-1 text-center text-base font-bold text-gray-900">
        FOOT &amp; ANKLE EXAMINATION REPORT
      </h2>

      {/* Patient Info */}
      <div className="mb-3 grid grid-cols-4 gap-2 rounded border bg-gray-50 p-2 text-xs">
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
        <div>
          <strong>Phone:</strong> {patient.phone || "—"}
        </div>
        <div>
          <strong>Date:</strong> {patient.date || "—"}
        </div>
      </div>

      {/* Diagnosis Highlight */}
      {hasDiag && (
        <div className="mb-3 space-y-1.5 rounded border border-gray-300 bg-gray-50 p-2 text-xs break-inside-avoid">
          {diagnosis.provisionalList.length > 0 && (
            <div>
              <strong>Provisional Diagnoses:</strong>
              <ol className="ml-4 list-decimal">
                {diagnosis.provisionalList.map((d) => (
                  <li key={d.id}>
                    {d.text || "—"} ({d.side})
                    {d.notes ? ` — ${d.notes}` : ""}
                  </li>
                ))}
              </ol>
            </div>
          )}
          {diagnosis.finalList.length > 0 && (
            <div>
              <strong>Final Diagnoses:</strong>
              <ol className="ml-4 list-decimal">
                {diagnosis.finalList.map((d) => (
                  <li key={d.id}>
                    {d.text || "—"} ({d.side})
                    {d.notes ? ` — ${d.notes}` : ""}
                  </li>
                ))}
              </ol>
            </div>
          )}
          {diagnosis.notes && (
            <div>
              <strong>Plan / Notes:</strong> {diagnosis.notes}
            </div>
          )}
          {(activeCase.plannedSurgeries.selectedConsentIds.length > 0 ||
            (activeCase.plannedSurgeries.hasOthers &&
              activeCase.plannedSurgeries.customSurgeryNames.length > 0)) && (
            <div className="mt-1">
              <strong>Planned Surgery / Procedure:</strong>{" "}
              {[
                ...activeCase.plannedSurgeries.selectedConsentIds.map(
                  (id) => getConsentByIdOrName(id)?.procedureName || id,
                ),
                ...(activeCase.plannedSurgeries.hasOthers
                  ? activeCase.plannedSurgeries.customSurgeryNames
                  : []),
              ].join(", ")}
            </div>
          )}
          {(activeCase.investigations.orders.length > 0 ||
            activeCase.investigations.xrayAnkleOther.trim() ||
            activeCase.investigations.xrayFootOther.trim() ||
            activeCase.investigations.otherInvestigations.trim()) && (
            <div className="mt-1">
              <strong>Investigations Ordered:</strong>
              <ul className="list-disc pl-5 mt-0.5">
                {activeCase.investigations.orders.map((o) => (
                  <li key={o.id}>
                    {o.studyName} ({o.laterality})
                    {o.usgSpecificAreas && o.usgSpecificAreas.length > 0
                      ? ` — ${o.usgSpecificAreas.join(", ")}`
                      : ""}
                    {o.usgCustomArea?.trim() ? ` (${o.usgCustomArea.trim()})` : ""}
                  </li>
                ))}
                {activeCase.investigations.xrayAnkleOther.trim() && (
                  <li>Other Ankle X-Ray: {activeCase.investigations.xrayAnkleOther.trim()}</li>
                )}
                {activeCase.investigations.xrayFootOther.trim() && (
                  <li>Other Foot X-Ray: {activeCase.investigations.xrayFootOther.trim()}</li>
                )}
                {activeCase.investigations.otherInvestigations.trim() && (
                  <li>Other: {activeCase.investigations.otherInvestigations.trim()}</li>
                )}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Structured Findings */}
      <pre className="whitespace-pre-wrap font-sans text-[10px] leading-relaxed text-gray-900">
        {summaryText}
      </pre>

      <PrintFooter
        patientName={patient.name}
        crNumber={patient.crNumber}
        date={patient.date}
      />
    </div>
  );
}
