"use client";

import { showsBothSides, sideText } from "@/lib/side";
import type { ActiveCase, ClinicProfile } from "./types";

export const MIME_PDF = "application/pdf";
export const MIME_DOCX =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const MIME_ZIP = "application/zip";

export function isFileShareSupported(mimeType = MIME_PDF): boolean {
  if (typeof navigator === "undefined" || typeof File === "undefined") {
    return false;
  }
  if (typeof navigator.canShare !== "function") {
    return false;
  }
  try {
    const probe = new File(["x"], "probe", { type: mimeType });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export function buildEmailSubject(activeCase: ActiveCase): string {
  const { patient } = activeCase;
  const name = patient.name?.trim() || "Patient";
  const ref = patient.crNumber?.trim() || patient.date || "";
  return ref
    ? `Foot & Ankle Case Sheet – ${name} (${ref})`
    : `Foot & Ankle Case Sheet – ${name}`;
}

export function buildShortClinicalEmailBody(
  activeCase: ActiveCase,
  clinicProfile: ClinicProfile | null,
): string {
  const { patient, diagnosis, modules, consents } = activeCase;

  const lines: string[] = [
    `Patient: ${patient.name || "—"}`,
    `Age/Sex: ${patient.age || "—"} / ${patient.sex || "—"}`,
    `CR No: ${patient.crNumber || "—"} | Side: ${sideText(patient.side)} | Date: ${patient.date || "—"}`,
  ];

  const prov = diagnosis.provisionalList
    .map((d) => `${d.text} (${sideText(d.side)})`)
    .join("; ");
  const fin = diagnosis.finalList
    .map((d) => `${d.text} (${sideText(d.side)})`)
    .join("; ");

  if (prov) lines.push(`Provisional Diagnosis: ${prov}`);
  if (fin) lines.push(`Final Diagnosis: ${fin}`);

  if (modules?.scores?.enabled) {
    // Never pick one foot when the side is Bilateral or not yet chosen.
    const bothSides = showsBothSides(patient.side);
    const sideKeys: ("left" | "right")[] = bothSides
      ? ["left", "right"]
      : [patient.side === "Left" ? "left" : "right"];
    const scoreParts: string[] = [];
    for (const sideKey of sideKeys) {
      const prefix = bothSides ? (sideKey === "left" ? "L " : "R ") : "";
      const vas = modules.scores.vas?.[sideKey];
      const answeredVals = Object.values(
        modules.scores.ifas?.[sideKey]?.answers || {},
      );
      const ifasRaw = answeredVals.reduce((sum, v) => sum + v, 0);
      if (typeof vas === "number") scoreParts.push(`${prefix}VAS: ${vas}/10`);
      if (answeredVals.length > 0) {
        scoreParts.push(`${prefix}IFAS: ${Math.round((ifasRaw / 68) * 100)}/100`);
      }
    }
    if (scoreParts.length > 0) {
      lines.push(`Clinical Scores: ${scoreParts.join(" | ")}`);
    }
  }

  if (consents.length > 0) {
    const procs = consents
      .map((c) => `${c.procedureName} (${sideText(c.side)})`)
      .join(", ");
    lines.push(`Consented Procedures: ${procs}`);
  }

  lines.push("");
  lines.push("Full detailed report & signed consents attached.");

  if (clinicProfile?.doctorName || clinicProfile?.clinicName) {
    lines.push("");
    lines.push(
      [clinicProfile.doctorName, clinicProfile.clinicName]
        .filter(Boolean)
        .join(" · "),
    );
  }

  const full = lines.join("\n");
  if (full.length <= 1800) return full;
  return `${full.slice(0, 1750)}\n...\nFull detailed report & signed consents attached.`;
}

export async function shareCaseFile(
  blob: Blob,
  filename: string,
  mimeType: string,
  activeCase: ActiveCase,
  clinicProfile: ClinicProfile | null,
): Promise<{ shared: boolean }> {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.canShare !== "function" ||
    typeof File === "undefined"
  ) {
    return { shared: false };
  }

  const file = new File([blob], filename, { type: mimeType });
  if (!navigator.canShare({ files: [file] })) {
    return { shared: false };
  }

  try {
    await navigator.share({
      title: buildEmailSubject(activeCase),
      text: buildShortClinicalEmailBody(activeCase, clinicProfile),
      files: [file],
    });
    return { shared: true };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { shared: true };
    }
    // e.g. NotAllowedError when the tap's user activation has expired:
    // let the caller fall back to download + email instead of failing.
    console.warn("navigator.share failed", err);
    return { shared: false };
  }
}

export async function shareZipFile(
  blob: Blob,
  filename: string,
  count: number,
): Promise<{ shared: boolean }> {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.canShare !== "function" ||
    typeof File === "undefined"
  ) {
    return { shared: false };
  }

  const file = new File([blob], filename, { type: MIME_ZIP });
  if (!navigator.canShare({ files: [file] })) {
    return { shared: false };
  }

  try {
    await navigator.share({
      title: `Foot & Ankle Cases (${count})`,
      text: `Exported ${count} patient case(s) from Foot & Ankle Clinic.`,
      files: [file],
    });
    return { shared: true };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { shared: true };
    }
    throw err;
  }
}

export function openSmartEmail(
  target: "mailto" | "gmail",
  activeCase: ActiveCase,
  clinicProfile: ClinicProfile | null,
): void {
  if (typeof window === "undefined") return;
  const subject = encodeURIComponent(buildEmailSubject(activeCase));
  const body = encodeURIComponent(
    buildShortClinicalEmailBody(activeCase, clinicProfile),
  );

  if (target === "gmail") {
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`,
      "_blank",
      "noopener,noreferrer",
    );
  } else {
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }
}
