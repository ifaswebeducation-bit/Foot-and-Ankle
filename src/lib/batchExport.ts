"use client";

import { showsBothSides, sideText } from "@/lib/side";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { normalizeActiveCase } from "./store";
import { buildCaseFilename, generateCaseDocxBlob } from "./exportDocx";
import { computeIfasSummary } from "../data/footAnkleExamSchema";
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
      .map((d) => `${d.text} (${sideText(d.side)})`)
      .join("; ");
    const fin = c.diagnosis.finalList
      .map((d) => `${d.text} (${sideText(d.side)})`)
      .join("; ");

    const scoresEnabled = c.modules?.scores?.enabled;
    const isBilateral = showsBothSides(c.patient.side);
    const sideKey = c.patient.side === "Left" ? "left" : "right";

    const formatSideNum = (val: number | null | undefined) =>
      typeof val === "number" ? String(val) : "";

    let vas: string | number = "";
    if (scoresEnabled) {
      if (isBilateral) {
        const l = formatSideNum(c.modules.scores.vas?.left);
        const r = formatSideNum(c.modules.scores.vas?.right);
        if (l || r) vas = `L: ${l || "—"} | R: ${r || "—"}`;
      } else {
        const vasVal = c.modules.scores.vas?.[sideKey];
        if (typeof vasVal === "number") vas = vasVal;
      }
    }

    const calcIfas = (answers: Record<number, number> | undefined) => {
      if (!answers || Object.keys(answers).length === 0) return null;
      const { rawScore, ifasScore } = computeIfasSummary(answers);
      return {
        raw: rawScore,
        norm: ifasScore,
      };
    };

    let ifasRaw: string | number = "";
    let ifasTotal: string | number = "";
    if (scoresEnabled) {
      if (isBilateral) {
        const l = calcIfas(c.modules.scores.ifas?.left?.answers);
        const r = calcIfas(c.modules.scores.ifas?.right?.answers);
        if (l || r) {
          ifasRaw = `L: ${l ? l.raw : "—"} | R: ${r ? r.raw : "—"}`;
          ifasTotal = `L: ${l ? l.norm : "—"} | R: ${r ? r.norm : "—"}`;
        }
      } else {
        const res = calcIfas(c.modules.scores.ifas?.[sideKey]?.answers);
        if (res) {
          ifasRaw = res.raw;
          ifasTotal = res.norm;
        }
      }
    }

    const ulcerPresent =
      c.modules?.diabeticFoot?.enabled &&
      c.modules.diabeticFoot.ulcers.length > 0
        ? "Yes"
        : c.exam?.trophicUlcers === "Present"
          ? "Yes"
          : "No";

    const consentedProcs = c.consents
      .map((con) => `${con.procedureName} (${sideText(con.side)})`)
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
