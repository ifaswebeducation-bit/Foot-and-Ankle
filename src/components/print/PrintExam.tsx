"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { generateClinicalSummary } from "@/lib/examSummary";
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
