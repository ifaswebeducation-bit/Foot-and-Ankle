"use client";

import JSZip from "jszip";
import { saveAs } from "file-saver";
import { normalizeActiveCase } from "./store";
import { buildCaseFilename, generateCaseDocxBlob } from "./exportDocx";
import type { ClinicProfile, PatientCase } from "./types";

function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  const str = value === undefined || value === null ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function generateCasesZipBlob(
  selectedCases: PatientCase[],
  clinicProfile: ClinicProfile | null,
  onProgress?: (current: number, total: number) => void,
): Promise<{ blob: Blob; filename: string }> {
  const zip = new JSZip();
  const total = selectedCases.length;
  const usedNames = new Set<string>();

  for (let i = 0; i < total; i++) {
    onProgress?.(i + 1, total);
    const raw = selectedCases[i];
    const normalized = normalizeActiveCase(
      raw as unknown as Record<string, unknown>,
    );
    const docxBlob = await generateCaseDocxBlob(normalized, clinicProfile);

    let filename = buildCaseFilename(normalized.patient, "docx");
    if (usedNames.has(filename)) {
      const base = filename.replace(/\.docx$/, "");
      filename = `${base}_${i + 1}.docx`;
    }
    usedNames.add(filename);
    zip.file(filename, docxBlob);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const dateStr = new Date().toISOString().split("T")[0];
  return { blob, filename: `FootAnkle_Cases_${dateStr}.zip` };
}

export async function downloadCasesZip(
  selectedCases: PatientCase[],
  clinicProfile: ClinicProfile | null,
  onProgress?: (current: number, total: number) => void,
): Promise<string> {
  const { blob, filename } = await generateCasesZipBlob(
    selectedCases,
    clinicProfile,
    onProgress,
  );
  saveAs(blob, filename);
  return filename;
}

export function downloadCasesCsv(selectedCases: PatientCase[]): string {
  const headers = [
    "Date",
    "Patient Name",
    "Age",
    "Sex",
    "CR Number",
    "Side",
    "Provisional Diagnosis",
    "Final Diagnosis",
    "VAS Score",
    "IFAS Raw (/68)",
    "IFAS Score (/100)",
    "Diabetic Ulcer Present",
    "Consented Procedures",
  ];

  const rows = selectedCases.map((raw) => {
    const c = normalizeActiveCase(raw as unknown as Record<string, unknown>);
    const prov = c.diagnosis.provisionalList
      .map((d) => `${d.text} (${d.side})`)
      .join("; ");
    const fin = c.diagnosis.finalList
      .map((d) => `${d.text} (${d.side})`)
      .join("; ");

    const scoresEnabled = c.modules?.scores?.enabled;
    const sideKey = c.patient.side === "Left" ? "left" : "right";
    const vasVal = scoresEnabled
      ? (c.modules.scores.vas?.[sideKey] ??
        c.modules.scores.vas?.left ??
        c.modules.scores.vas?.right)
      : null;
    const vas = typeof vasVal === "number" ? vasVal : "";

    const ifasAnswers = scoresEnabled
      ? Object.values(c.modules.scores.ifas?.[sideKey]?.answers || {})
      : [];
    const ifasRaw =
      ifasAnswers.length > 0
        ? ifasAnswers.reduce((sum, v) => sum + v, 0)
        : "";
    const ifasTotal =
      typeof ifasRaw === "number" ? Math.round((ifasRaw / 68) * 100) : "";

    const ulcerPresent =
      c.modules?.diabeticFoot?.enabled &&
      c.modules.diabeticFoot.ulcers.length > 0
        ? "Yes"
        : c.exam?.trophicUlcers === "Present"
          ? "Yes"
          : "No";

    const consentedProcs = c.consents
      .map((con) => `${con.procedureName} (${con.side})`)
      .join("; ");

    return [
      c.patient.date,
      c.patient.name,
      c.patient.age,
      c.patient.sex,
      c.patient.crNumber,
      c.patient.side,
      prov,
      fin,
      vas,
      ifasRaw,
      ifasTotal,
      ulcerPresent,
      consentedProcs,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  // UTF-8 BOM so Excel opens Indic Unicode text cleanly
  const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const dateStr = new Date().toISOString().split("T")[0];
  const filename = `FootAnkle_Audit_${dateStr}.csv`;
  saveAs(blob, filename);
  return filename;
}
