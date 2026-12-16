"use client";

import { sideText } from "@/lib/side";
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";
import { getConsentContent } from "./consentData";
import { interpolateConsentText } from "./consentParser";
import { generateClinicalSummary } from "./examSummary";
import { CONSENT_UI_LABELS } from "@/data/consentUiLabels";
import type {
  ActiveCase,
  ClinicProfile,
  ConsentEntry,
  PatientInfo,
} from "./types";

const A4_WIDTH_TWIPS = 11906;
const A4_HEIGHT_TWIPS = 16838;
const MARGIN_TWIPS = 900;

export function sanitizeFilenamePart(value: string, fallback: string): string {
  const cleaned = (value || "")
    .trim()
    .replace(/[^a-zA-Z0-9\u0900-\u0D7F_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || fallback;
}

export function buildCaseFilename(
  patient: PatientInfo,
  ext: "docx" | "pdf",
): string {
  const name = sanitizeFilenamePart(patient.name, "Patient");
  const cr = sanitizeFilenamePart(patient.crNumber, "NoCR");
  const date =
    patient.date && /^\d{4}-\d{2}-\d{2}$/.test(patient.date)
      ? patient.date
      : new Date().toISOString().split("T")[0];
  return `${name}_${cr}_${date}_CaseSheet_Consent.${ext}`;
}

function dataUrlToUint8Array(dataUrl: string): {
  bytes: Uint8Array;
  type: "png" | "jpg" | "gif" | "bmp";
} | null {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) return null;
  try {
    const [header, base64] = dataUrl.split(",");
    if (!base64) return null;
    const mimeMatch = header.match(/data:image\/([a-zA-Z0-9+.-]+);/);
    const rawExt = (mimeMatch?.[1] || "png").toLowerCase();
    const type: "png" | "jpg" | "gif" | "bmp" =
      rawExt === "jpeg" || rawExt === "jpg"
        ? "jpg"
        : rawExt === "gif"
          ? "gif"
          : rawExt === "bmp"
            ? "bmp"
            : "png";

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { bytes, type };
  } catch {
    return null;
  }
}

function buildLetterheadParagraphs(
  clinicProfile: ClinicProfile | null,
): (Paragraph | Table)[] {
  const items: (Paragraph | Table)[] = [];
  if (!clinicProfile) {
    items.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: [
          new TextRun({
            text: "FOOT & ANKLE CLINIC",
            bold: true,
            size: 30,
            color: "1E3A8A",
          }),
        ],
      }),
    );
    return items;
  }

  const logoData = clinicProfile.logoBase64
    ? dataUrlToUint8Array(clinicProfile.logoBase64)
    : null;

  const textRuns: TextRun[] = [];
  if (clinicProfile.clinicName) {
    textRuns.push(
      new TextRun({
        text: clinicProfile.clinicName,
        bold: true,
        size: 28,
        color: "1E3A8A",
      }),
    );
  }
  const doctorLine = [
    clinicProfile.doctorName,
    clinicProfile.qualifications,
    clinicProfile.registrationNo ? `Reg: ${clinicProfile.registrationNo}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  if (doctorLine) {
    textRuns.push(
      new TextRun({
        text: doctorLine,
        bold: true,
        size: 20,
        break: textRuns.length > 0 ? 1 : 0,
      }),
    );
  }

  const contactLine = [
    clinicProfile.address,
    clinicProfile.phone ? `Ph: ${clinicProfile.phone}` : "",
    clinicProfile.email,
  ]
    .filter(Boolean)
    .join(" | ");

  if (contactLine) {
    textRuns.push(
      new TextRun({
        text: contactLine,
        size: 18,
        color: "4B5563",
        break: textRuns.length > 0 ? 1 : 0,
      }),
    );
  }

  if (logoData) {
    items.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          bottom: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
          insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 15, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    children: [
                      new ImageRun({
                        data: logoData.bytes,
                        type: logoData.type,
                        transformation: { width: 56, height: 56 },
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 85, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    spacing: { after: 100 },
                    children: textRuns,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    );
  } else {
    items.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
        },
        children: textRuns,
      }),
    );
  }

  return items;
}

function buildPatientTable(patient: PatientInfo): Table {
  const makeCell = (label: string, value: string) =>
    new TableCell({
      width: { size: 33, type: WidthType.PERCENTAGE },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [
        new Paragraph({
          children: [
            new TextRun({ text: `${label}: `, bold: true, size: 19 }),
            new TextRun({ text: value || "—", size: 19 }),
          ],
        }),
      ],
    });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          makeCell("Patient", patient.name),
          makeCell(
            "Age / Sex",
            `${patient.age || "—"} / ${patient.sex || "—"}`,
          ),
          makeCell("CR No", patient.crNumber),
        ],
      }),
      new TableRow({
        children: [
          makeCell("Side", sideText(patient.side)),
          makeCell("Date", patient.date),
          makeCell("Phone", patient.phone),
        ],
      }),
    ],
  });
}

function buildSignatureTable(
  entry: ConsentEntry,
  labels: { patient: string; surgeon: string; witness: string },
): Table {
  const sigCell = (
    title: string,
    dataUrl: string,
    timestamp: string,
    extra?: string,
  ) => {
    const children: Paragraph[] = [
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: title, bold: true, size: 18 })],
      }),
    ];

    const img = dataUrlToUint8Array(dataUrl);
    if (img) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new ImageRun({
              data: img.bytes,
              type: img.type,
              transformation: { width: 130, height: 48 },
            }),
          ],
        }),
      );
    } else {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: "[Not Signed]",
              italics: true,
              size: 16,
              color: "9CA3AF",
            }),
          ],
        }),
      );
    }

    if (extra) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: extra, size: 16, color: "374151" })],
        }),
      );
    }

    if (timestamp) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Signed: ${timestamp}`,
              size: 15,
              color: "6B7280",
            }),
          ],
        }),
      );
    }

    return new TableCell({
      width: { size: 33, type: WidthType.PERCENTAGE },
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children,
    });
  };

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          sigCell(
            labels.patient,
            entry.signatures.patient,
            entry.signedAt.patient,
          ),
          sigCell(
            labels.surgeon,
            entry.signatures.surgeon,
            entry.signedAt.surgeon,
          ),
          sigCell(
            labels.witness,
            entry.signatures.witness,
            entry.signedAt.witness,
            entry.witnessName
              ? `${entry.witnessName}${entry.patientRelation ? ` (${entry.patientRelation})` : ""}`
              : undefined,
          ),
        ],
      }),
    ],
  });
}

export async function generateCaseDocxBlob(
  activeCase: ActiveCase,
  clinicProfile: ClinicProfile | null,
): Promise<Blob> {
  const { patient, diagnosis, consents } = activeCase;
  const children: (Paragraph | Table)[] = [];

  // 1. Letterhead
  children.push(...buildLetterheadParagraphs(clinicProfile));

  // 2. Title
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 120, after: 120 },
      children: [
        new TextRun({
          text: "FOOT & ANKLE EXAMINATION REPORT",
          bold: true,
          size: 24,
        }),
      ],
    }),
  );

  // 3. Patient Details Table
  children.push(buildPatientTable(patient));

  // 4. Clinical Examination Summary
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_3,
      spacing: { before: 200, after: 80 },
      children: [
        new TextRun({
          text: "CLINICAL EXAMINATION FINDINGS",
          bold: true,
          size: 22,
          color: "1E3A8A",
        }),
      ],
    }),
  );

  const summaryText = generateClinicalSummary(activeCase);
  const summaryLines = summaryText.split("\n");
  for (const rawLine of summaryLines) {
    const line = rawLine.trim();
    if (!line) continue;
    const isSectionHeader =
      line === line.toUpperCase() && line.length > 3 && !line.startsWith("-");
    children.push(
      new Paragraph({
        spacing: { after: 50 },
        children: [
          new TextRun({
            text: line,
            bold: isSectionHeader,
            size: isSectionHeader ? 20 : 18,
            color: isSectionHeader ? "111827" : "374151",
          }),
        ],
      }),
    );
  }

  // 5. Provisional & Final Diagnoses
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_3,
      spacing: { before: 200, after: 80 },
      children: [
        new TextRun({
          text: "DIAGNOSIS",
          bold: true,
          size: 22,
          color: "1E3A8A",
        }),
      ],
    }),
  );

  if (diagnosis.provisionalList.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: "Provisional Diagnosis:",
            bold: true,
            size: 19,
          }),
        ],
      }),
    );
    diagnosis.provisionalList.forEach((d, idx) => {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: `${idx + 1}. ${d.text} (${sideText(d.side)})${d.notes ? ` — ${d.notes}` : ""}`,
              size: 18,
            }),
          ],
        }),
      );
    });
  }

  if (diagnosis.finalList.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 80, after: 40 },
        children: [
          new TextRun({
            text: "Final Diagnosis:",
            bold: true,
            size: 19,
          }),
        ],
      }),
    );
    diagnosis.finalList.forEach((d, idx) => {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: `${idx + 1}. ${d.text} (${sideText(d.side)})${d.notes ? ` — ${d.notes}` : ""}`,
              size: 18,
            }),
          ],
        }),
      );
    });
  }

  if (diagnosis.notes?.trim()) {
    children.push(
      new Paragraph({
        spacing: { before: 60, after: 60 },
        children: [
          new TextRun({ text: "Notes: ", bold: true, size: 18 }),
          new TextRun({ text: diagnosis.notes.trim(), size: 18 }),
        ],
      }),
    );
  }

  if (
    diagnosis.provisionalList.length === 0 &&
    diagnosis.finalList.length === 0 &&
    !diagnosis.notes?.trim()
  ) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: "No diagnosis recorded.",
            italics: true,
            size: 18,
            color: "6B7280",
          }),
        ],
      }),
    );
  }

  // 6. Procedure Consents (each starts on a new page)
  for (const entry of consents) {
    const proc = getConsentContent(entry.consentTemplateId, entry.language);
    if (!proc) continue;

    const uiLabels = CONSENT_UI_LABELS[entry.language];
    const effectivePatient = { ...patient, side: entry.side };
    const autoFillCtx = {
      patient: effectivePatient,
      clinicProfile,
      consent: entry,
    };

    // Page break before each consent
    children.push(
      new Paragraph({
        pageBreakBefore: true,
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: proc.procedureName,
            bold: true,
            size: 26,
            color: "1E3A8A",
          }),
        ],
      }),
    );

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: `${proc.departmentHeader} · Side: ${entry.side || "______ (Left / Right / Bilateral)"}`,
            size: 18,
            color: "4B5563",
          }),
        ],
      }),
    );

    children.push(buildPatientTable(effectivePatient));

    for (const sec of proc.bodySections) {
      children.push(
        new Paragraph({
          spacing: { before: 140, after: 60 },
          children: [
            new TextRun({
              text: sec.title,
              bold: true,
              size: 20,
              color: "111827",
            }),
          ],
        }),
      );

      for (const block of sec.blocks) {
        if (block.type === "paragraph" && block.text) {
          children.push(
            new Paragraph({
              spacing: { after: 60 },
              children: [
                new TextRun({
                  text: interpolateConsentText(block.text, autoFillCtx),
                  size: 18,
                }),
              ],
            }),
          );
        } else if (block.type === "heading" && block.text) {
          children.push(
            new Paragraph({
              spacing: { before: 80, after: 40 },
              children: [
                new TextRun({
                  text: interpolateConsentText(block.text, autoFillCtx),
                  bold: true,
                  size: 19,
                }),
              ],
            }),
          );
        } else if (block.type === "bullet-list" && block.items) {
          for (const item of block.items) {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: interpolateConsentText(item, autoFillCtx),
                    size: 18,
                  }),
                ],
              }),
            );
          }
        }
      }
    }

    if (entry.customNotes?.trim()) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 80 },
          children: [
            new TextRun({ text: "Additional Notes: ", bold: true, size: 18 }),
            new TextRun({ text: entry.customNotes.trim(), size: 18 }),
          ],
        }),
      );
    }

    // Signature clauses
    if (proc.signatureClauses.patientConsentText) {
      children.push(
        new Paragraph({
          spacing: { before: 140, after: 60 },
          children: [
            new TextRun({
              text: interpolateConsentText(
                proc.signatureClauses.patientConsentText,
                autoFillCtx,
              ),
              size: 18,
              italics: true,
            }),
          ],
        }),
      );
    }

    if (proc.signatureClauses.surgeonDeclarationText) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 120 },
          children: [
            new TextRun({
              text: interpolateConsentText(
                proc.signatureClauses.surgeonDeclarationText,
                autoFillCtx,
              ),
              size: 18,
              italics: true,
            }),
          ],
        }),
      );
    }

    // Signatures table
    children.push(
      buildSignatureTable(entry, {
        patient: uiLabels.patientGuardian || "Patient / Guardian",
        surgeon: uiLabels.operatingSurgeon || "Operating Surgeon",
        witness: uiLabels.witness || "Witness",
      }),
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: A4_WIDTH_TWIPS,
              height: A4_HEIGHT_TWIPS,
            },
            margin: {
              top: MARGIN_TWIPS,
              right: MARGIN_TWIPS,
              bottom: MARGIN_TWIPS,
              left: MARGIN_TWIPS,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function downloadCaseDocx(
  activeCase: ActiveCase,
  clinicProfile: ClinicProfile | null,
): Promise<string> {
  const blob = await generateCaseDocxBlob(activeCase, clinicProfile);
  const filename = buildCaseFilename(activeCase.patient, "docx");
  saveAs(blob, filename);
  return filename;
}
