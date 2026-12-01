"use client";

import { saveAs } from "file-saver";
import { buildCaseFilename } from "./exportDocx";
import type { PatientInfo } from "./types";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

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
