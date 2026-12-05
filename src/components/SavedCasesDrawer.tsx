"use client";

import { useState, useCallback, useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { normalizeActiveCase, useAppStore } from "@/lib/store";
import type { DiagnosisEntry, DiagnosisState, PatientCase } from "@/lib/types";
import { createInitialExamState } from "@/data/footAnkleExamSchema";
import {
  downloadCasesCsv,
  downloadCasesZip,
  generateCasesZipBlob,
} from "@/lib/batchExport";
import { isFileShareSupported, MIME_ZIP, shareZipFile } from "@/lib/shareCase";
import {
  X,
  Trash2,
  Download,
  Upload,
  AlertTriangle,
  FileSpreadsheet,
  FolderArchive,
  Share2,
  Loader2,
} from "lucide-react";

export default function SavedCasesDrawer() {
  const {
    showSavedCases,
    setShowSavedCases,
    loadCase,
    setClinicProfile,
    clinicProfile,
  } = useAppStore();
  const rawCases = useLiveQuery(
    () =>
      showSavedCases
        ? db.cases.orderBy("updatedAt").reverse().toArray()
        : Promise.resolve([] as PatientCase[]),
    [showSavedCases],
    [],
  );
  const cases = useMemo(() => rawCases ?? [], [rawCases]);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

  const canShareZip = useMemo(() => isFileShareSupported(MIME_ZIP), []);

  const selectedCases = useMemo(
    () => cases.filter((c) => c.id !== undefined && selectedIds.has(c.id)),
    [cases, selectedIds],
  );

  const toggleSelect = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    const allIds = cases
      .map((c) => c.id)
      .filter((id): id is number => id !== undefined);
    setSelectedIds((prev) =>
      prev.size === allIds.length && allIds.length > 0
        ? new Set()
        : new Set(allIds),
    );
  }, [cases]);

  const handleBatchZip = useCallback(async () => {
    if (selectedCases.length === 0) return;
    setBatchProgress({ current: 0, total: selectedCases.length });
    try {
      await downloadCasesZip(selectedCases, clinicProfile, (current, total) =>
        setBatchProgress({ current, total }),
      );
    } finally {
      setBatchProgress(null);
    }
  }, [selectedCases, clinicProfile]);

  const handleBatchShareZip = useCallback(async () => {
    if (selectedCases.length === 0) return;
    setBatchProgress({ current: 0, total: selectedCases.length });
    try {
      const { blob, filename } = await generateCasesZipBlob(
        selectedCases,
        clinicProfile,
        (current, total) => setBatchProgress({ current, total }),
      );
      await shareZipFile(blob, filename, selectedCases.length);
    } finally {
      setBatchProgress(null);
    }
  }, [selectedCases, clinicProfile]);

  const handleBatchCsv = useCallback(() => {
    if (selectedCases.length === 0) return;
    downloadCasesCsv(selectedCases);
  }, [selectedCases]);

  const handleLoadCase = useCallback(
    (c: PatientCase) => {
      if (c.patient && c.exam) {
        loadCase(
          c.id ?? null,
          normalizeActiveCase(c as unknown as Record<string, unknown>),
          c.updatedAt ?? null,
        );
      } else {
        // Fallback for any legacy v1 case records
        const legacy = c as unknown as Record<string, unknown>;
        loadCase(
          c.id ?? null,
          normalizeActiveCase({
            patient: {
              name: (legacy.patientName as string) || "",
              age: (legacy.age as string) || "",
              sex: (legacy.sex as PatientCase["patient"]["sex"]) || "Male",
              crNumber: (legacy.uhid as string) || "",
              phone: (legacy.phone as string) || "",
              side: (legacy.side as PatientCase["patient"]["side"]) || "Right",
              date: c.updatedAt.split("T")[0],
            },
            exam: createInitialExamState(),
            diagnosis: { provisionalList: [], finalList: [], notes: "" },
            consent: {
              selectedConsentId: (legacy.consentProcedure as string) || "",
            },
          }),
          c.updatedAt ?? null,
        );
      }
      setShowSavedCases(false);
    },
    [loadCase, setShowSavedCases],
  );

  const handleDelete = useCallback(async (id: number) => {
    await db.cases.delete(id);
  }, []);

  const handleExportAll = useCallback(async () => {
    const allCases = await db.cases.toArray();
    const profiles = await db.clinicProfile.toArray();
    const data = { clinicProfile: profiles[0] || null, cases: allCases };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `foot-ankle-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const data = JSON.parse(reader.result as string);
          await db.transaction("rw", db.clinicProfile, db.cases, async () => {
            if (data.clinicProfile) {
              const { id: _p, ...profileRest } = data.clinicProfile;
              void _p;
              const existing = await db.clinicProfile.toArray();
              if (existing.length > 0 && existing[0].id !== undefined) {
                await db.clinicProfile.update(existing[0].id, profileRest);
              } else {
                await db.clinicProfile.add(profileRest);
              }
            }
            if (data.cases && Array.isArray(data.cases)) {
              await db.cases.bulkAdd(
                data.cases.map((c: PatientCase) => {
                  const { id: _, ...rest } = c;
                  void _;
                  return rest as PatientCase;
                }),
              );
            }
          });
          alert("Backup imported successfully!");
        } catch {
          alert("Invalid backup file.");
        }
      };
      reader.readAsText(file);
    },
    [],
  );

  const handleClearAll = useCallback(async () => {
    await db.cases.clear();
    await db.clinicProfile.clear();
    setClinicProfile(null);
    setConfirmClear(false);
    alert("All local data cleared.");
  }, [setClinicProfile]);

  if (!showSavedCases) return null;

  return (
    <div className="fixed inset-0 z-40 flex print:hidden">
      <div
        className="flex-1 bg-black/30"
        onClick={() => setShowSavedCases(false)}
      />
      <div className="flex w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-lg font-semibold text-gray-900">Saved Cases</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="rounded-lg px-2 py-1 text-xs font-medium text-gray-500 hover:bg-gray-100"
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => setShowSavedCases(false)}
              className="rounded-lg p-1 hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="space-y-2 border-b bg-gray-50 p-4">
            <button
              type="button"
              onClick={handleExportAll}
              className="flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white"
            >
              <Download className="h-4 w-4" />
              Export All Data (JSON)
            </button>
            <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white">
              <Upload className="h-4 w-4" />
              Import Backup (JSON)
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
              />
            </label>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex w-full items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Clear All Local Data
              </button>
            ) : (
              <div className="rounded-lg border border-red-300 bg-red-50 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-red-700">
                  <AlertTriangle className="h-4 w-4" />
                  This will permanently delete all saved cases and your clinic
                  profile.
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="border-b bg-gray-50 px-4 py-2 text-[11px] text-gray-600">
          {cases.length} {cases.length === 1 ? "case" : "cases"} stored locally
          on this device · Export ZIP or Backup JSON anytime
        </div>

        {cases.length > 0 && (
          <div className="flex items-center justify-between border-b bg-white px-4 py-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-gray-700">
              <input
                type="checkbox"
                checked={
                  selectedIds.size > 0 && selectedIds.size === cases.length
                }
                onChange={toggleSelectAll}
                className="h-4 w-4 rounded border-gray-300 text-blue-600"
              />
              Select All
            </label>
            {selectedIds.size > 0 && (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                {selectedIds.size} selected
              </span>
            )}
          </div>
        )}

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-b bg-blue-50 px-4 py-2">
            <button
              type="button"
              disabled={!!batchProgress}
              onClick={handleBatchZip}
              className="flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {batchProgress ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Exporting {batchProgress.current} of {batchProgress.total}...
                </>
              ) : (
                <>
                  <FolderArchive className="h-3.5 w-3.5" />
                  Export ZIP (.docx)
                </>
              )}
            </button>
            {canShareZip && (
              <button
                type="button"
                disabled={!!batchProgress}
                onClick={handleBatchShareZip}
                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share ZIP
              </button>
            )}
            <button
              type="button"
              disabled={!!batchProgress}
              onClick={handleBatchCsv}
              className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-green-600" />
              Audit (.csv)
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {cases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <p className="text-sm">No saved cases yet</p>
            </div>
          ) : (
            <div className="divide-y">
              {cases.map((c) => {
                const name = c.patient?.name || "Unnamed Patient";
                const cr = c.patient?.crNumber || "";
                const side = c.patient?.side || "";
                const age = c.patient?.age || "";
                const sex = c.patient?.sex || "";
                const diagObj = c.diagnosis as Partial<DiagnosisState> & {
                  final?: string;
                  provisional?: string;
                };
                const firstFinal = (diagObj?.finalList as DiagnosisEntry[] | undefined)?.[0]?.text;
                const firstProv = (diagObj?.provisionalList as DiagnosisEntry[] | undefined)?.[0]?.text;
                const dx =
                  firstFinal ||
                  firstProv ||
                  diagObj?.final ||
                  diagObj?.provisional ||
                  "";
                return (
                  <div
                    key={c.id}
                    className="flex items-center gap-2.5 px-4 py-3 hover:bg-gray-50"
                  >
                    {c.id !== undefined && (
                      <input
                        type="checkbox"
                        checked={selectedIds.has(c.id)}
                        onChange={() => toggleSelect(c.id!)}
                        className="h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600"
                        aria-label={`Select ${name}`}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => handleLoadCase(c)}
                      className="flex-1 text-left"
                    >
                      <div className="text-sm font-medium text-gray-900">
                        {name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {cr && `CR: ${cr} · `}
                        {side} · {age}
                        {sex ? `/${sex[0]}` : ""}
                        {dx && ` · ${dx}`}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {new Date(c.updatedAt).toLocaleString()}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => c.id !== undefined && handleDelete(c.id)}
                      className="ml-2 rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
