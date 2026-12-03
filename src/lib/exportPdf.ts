"use client";

import { saveAs } from "file-saver";
import { buildCaseFilename } from "./exportDocx";
import type { PatientInfo } from "./types";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

const UNSUPPORTED_COLOR_FN = /\b(oklch|oklab|lab|lch)\(/i;

function normalizeColorToRgb(
  ctx: CanvasRenderingContext2D | null,
  value: string,
): string {
  if (!ctx || !UNSUPPORTED_COLOR_FN.test(value)) return value;
  // Modern Chrome keeps lab()/oklch() in ctx.fillStyle's serialization, so
  // paint a pixel and read it back to get a real sRGB value instead.
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#000000";
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
}

function sanitizeClonedColorsForHtml2Canvas(
  clonedDoc: Document,
  clonedRoot: HTMLElement,
): void {
  const win = clonedDoc.defaultView;
  if (!win) return;

  const probe = clonedDoc.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext("2d", { willReadFrequently: true });

  const colorProps = [
    "color",
    "backgroundColor",
    "borderTopColor",
    "borderRightColor",
    "borderBottomColor",
    "borderLeftColor",
    "outlineColor",
    "textDecorationColor",
  ] as const;

  const elements = [
    clonedRoot,
    ...Array.from(clonedRoot.querySelectorAll<HTMLElement>("*")),
  ];

  for (const el of elements) {
    const cs = win.getComputedStyle(el);
    for (const prop of colorProps) {
      const val = cs[prop];
      if (val && UNSUPPORTED_COLOR_FN.test(val)) {
        el.style[prop] = normalizeColorToRgb(ctx, val);
      }
    }
    if (cs.boxShadow && UNSUPPORTED_COLOR_FN.test(cs.boxShadow)) {
      el.style.boxShadow = "none";
    }
  }
}

export async function generateCasePdfBlob(): Promise<Blob> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("PDF export is only available in the browser.");
  }

  const root = document.getElementById("pdf-print-root");
  if (!root) {
    throw new Error("Print template root not found.");
  }

  const html2canvas = (await import("html2canvas")).default;
  const { jsPDF } = await import("jspdf");

  // Clone off-screen so we can render hidden print:block elements without affecting layout
  const clone = root.cloneNode(true) as HTMLElement;
  clone.id = "pdf-print-clone";
  clone.style.position = "fixed";
  clone.style.left = "-99999px";
  clone.style.top = "0";
  clone.style.width = "210mm";
  clone.style.background = "#ffffff";
  clone.style.display = "block";
  clone.style.visibility = "visible";
  clone.classList.remove("hidden");

  const pages = Array.from(clone.querySelectorAll<HTMLElement>(".print-page"));
  pages.forEach((p) => {
    p.classList.remove("hidden");
    p.style.display = "block";
    p.style.background = "#ffffff";
  });

  document.body.appendChild(clone);

  try {
    // Allow browser to lay out cloned DOM & decode any inline base64 images
    await new Promise((r) => setTimeout(r, 80));

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const targets = pages.length > 0 ? pages : [clone];
    let isFirstPdfPage = true;

    for (const target of targets) {
      const canvas = await html2canvas(target, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        onclone: (clonedDoc, clonedEl) => {
          sanitizeClonedColorsForHtml2Canvas(clonedDoc, clonedEl);
        },
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const imgWidthMm = A4_WIDTH_MM;
      const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;

      let heightLeft = imgHeightMm;
      let positionMm = 0;

      if (!isFirstPdfPage) {
        pdf.addPage();
      }
      isFirstPdfPage = false;

      pdf.addImage(imgData, "JPEG", 0, positionMm, imgWidthMm, imgHeightMm);
      heightLeft -= A4_HEIGHT_MM;

      while (heightLeft > 1) {
        positionMm -= A4_HEIGHT_MM;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, positionMm, imgWidthMm, imgHeightMm);
        heightLeft -= A4_HEIGHT_MM;
      }
    }

    return pdf.output("blob");
  } finally {
    document.body.removeChild(clone);
  }
}

export async function downloadCasePdf(patient: PatientInfo): Promise<string> {
  const blob = await generateCasePdfBlob();
  const filename = buildCaseFilename(patient, "pdf");
  saveAs(blob, filename);
  return filename;
}
