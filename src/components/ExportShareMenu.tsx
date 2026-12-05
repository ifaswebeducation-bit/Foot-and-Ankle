"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  ChevronDown,
  FileText,
  FileDown,
  Share2,
  Mail,
  Loader2,
} from "lucide-react";
import { saveAs } from "file-saver";
import { useAppStore } from "@/lib/store";
import {
  buildCaseFilename,
  downloadCaseDocx,
  generateCaseDocxBlob,
} from "@/lib/exportDocx";
import { downloadCasePdf, generateCasePdfBlob } from "@/lib/exportPdf";
import {
  MIME_DOCX,
  MIME_PDF,
  openSmartEmail,
  shareCaseFile,
} from "@/lib/shareCase";

export default function ExportShareMenu() {
  const activeCase = useAppStore((s) => s.activeCase);
  const clinicProfile = useAppStore((s) => s.clinicProfile);

  const [open, setOpen] = useState(false);
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // PDF rendering takes seconds; the browser only allows navigator.share()
  // shortly after a tap, so render ahead of time while the menu is open.
  const pdfPrefetch = useRef<Promise<Blob> | null>(null);

  const toggleMenu = () => {
    if (!open) {
      pdfPrefetch.current = generateCasePdfBlob();
      pdfPrefetch.current.catch(() => {});
    }
    setOpen((v) => !v);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }, []);

  const handleDownloadDocx = async () => {
    setOpen(false);
    setBusyLabel("Generating Word...");
    try {
      await downloadCaseDocx(activeCase, clinicProfile);
      showToast("Word document (.docx) downloaded");
    } catch (err) {
      console.error(err);
      showToast("Failed to generate Word document");
    } finally {
      setBusyLabel(null);
    }
  };

  const handleDownloadPdf = async () => {
    setOpen(false);
    setBusyLabel("Generating PDF...");
    try {
      await downloadCasePdf(activeCase.patient);
      showToast("PDF document (.pdf) downloaded");
    } catch (err) {
      console.error(err);
      showToast("Failed to generate PDF");
    } finally {
      setBusyLabel(null);
    }
  };

  const handleShare = async (format: "pdf" | "docx") => {
    setOpen(false);
    setBusyLabel(`Preparing ${format.toUpperCase()}...`);
    try {
      const filename = buildCaseFilename(activeCase.patient, format);
      const blob =
        format === "pdf"
          ? await (pdfPrefetch.current ?? generateCasePdfBlob())
          : await generateCaseDocxBlob(activeCase, clinicProfile);
      const mime = format === "pdf" ? MIME_PDF : MIME_DOCX;

      const res = await shareCaseFile(
        blob,
        filename,
        mime,
        activeCase,
        clinicProfile,
      );
      if (!res.shared) {
        // Fallback to Smart Email flow: download PDF + open mailto
        if (format === "pdf") {
          saveAs(blob, filename);
        } else {
          await downloadCasePdf(activeCase.patient);
        }
        showToast("PDF downloaded — attach it to the email window");
        openSmartEmail("mailto", activeCase, clinicProfile);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not share file");
    } finally {
      setBusyLabel(null);
    }
  };

  const handleSmartEmail = async (target: "mailto" | "gmail") => {
    setOpen(false);
    setBusyLabel("Preparing PDF...");
    try {
      await downloadCasePdf(activeCase.patient);
      showToast("PDF downloaded — attach it to the email window");
      openSmartEmail(target, activeCase, clinicProfile);
    } catch (err) {
      console.error(err);
      showToast("Failed to prepare PDF for email");
    } finally {
      setBusyLabel(null);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        disabled={!!busyLabel}
        onClick={toggleMenu}
        className="flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
      >
        {busyLabel ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
            <span className="hidden sm:inline">{busyLabel}</span>
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5 text-blue-600" />
            <span className="hidden sm:inline">Export &amp; Share</span>
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          </>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            Download
          </div>
          <button
            type="button"
            onClick={handleDownloadDocx}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700"
          >
            <FileText className="h-4 w-4 text-blue-600" />
            Download Word (.docx)
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700"
          >
            <FileDown className="h-4 w-4 text-red-600" />
            Download PDF (.pdf)
          </button>

          <div className="my-1 border-t border-gray-100" />
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            1-Tap Share
          </div>
          <button
            type="button"
            onClick={() => handleShare("pdf")}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700"
          >
            <Share2 className="h-4 w-4 text-emerald-600" />
            Share PDF (Mail / WhatsApp / Drive)
          </button>
          <button
            type="button"
            onClick={() => handleShare("docx")}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700"
          >
            <Share2 className="h-4 w-4 text-indigo-600" />
            Share Word (.docx)
          </button>

          <div className="my-1 border-t border-gray-100" />
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            Smart Email (Downloads PDF)
          </div>
          <button
            type="button"
            onClick={() => handleSmartEmail("mailto")}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700"
          >
            <Mail className="h-4 w-4 text-gray-600" />
            Open in Default Mail App
          </button>
          <button
            type="button"
            onClick={() => handleSmartEmail("gmail")}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700"
          >
            <Mail className="h-4 w-4 text-red-500" />
            Open in Gmail Web
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-gray-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
