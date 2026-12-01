"use client";

import { useState, useCallback } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { useAppStore } from "@/lib/store";
import type { PatientCase } from "@/lib/types";
import { createInitialExamState } from "@/data/footAnkleExamSchema";
import { X, Trash2, Download, Upload, AlertTriangle } from "lucide-react";

export default function SavedCasesDrawer() {
  const {
    showSavedCases,
    setShowSavedCases,
    loadCase,
    setClinicProfile,
  } = useAppStore();
  const cases =
    useLiveQuery(
      () =>
        showSavedCases
          ? db.cases.orderBy("updatedAt").reverse().toArray()
          : Promise.resolve([] as PatientCase[]),
      [showSavedCases],
      [],
    ) ?? [];
  const [showSettings, setShowSettings] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleLoadCase = useCallback(
    (c: PatientCase) => {
      if (c.patient && c.exam) {
        loadCase(c.id ?? null, {
          patient: c.patient,
          exam: c.exam,
          diagnosis: c.diagnosis || { provisional: "", final: "", notes: "" },
          consent: c.consent || {
            selectedConsentId: "",
            witnessName: "",
            patientRelation: "",
            customNotes: "",
            acknowledgments: {},
            signatures: { patient: "", surgeon: "", witness: "" },
            signedAt: { patient: "", surgeon: "", witness: "" },
          },
        });
      } else {
        // Fallback for any legacy v1 case records
        const legacy = c as unknown as Record<string, unknown>;
        loadCase(c.id ?? null, {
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
          diagnosis: { provisional: "", final: "", notes: "" },
          consent: {
            selectedConsentId: (legacy.consentProcedure as string) || "",
            witnessName: "",
            patientRelation: "",
            customNotes: "",
            acknowledgments: {},
            signatures: { patient: "", surgeon: "", witness: "" },
            signedAt: { patient: "", surgeon: "", witness: "" },
          },
        });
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
          if (data.clinicProfile) {
            const existing = await db.clinicProfile.toArray();
            if (existing.length > 0 && existing[0].id !== undefined) {
              await db.clinicProfile.update(existing[0].id, data.clinicProfile);
              setClinicProfile({ ...data.clinicProfile, id: existing[0].id });
            } else {
              const newId = await db.clinicProfile.add(data.clinicProfile);
              setClinicProfile({ ...data.clinicProfile, id: newId as number });
            }
          }
          if (data.cases && Array.isArray(data.cases)) {
            for (const c of data.cases) {
              const { id: _, ...rest } = c;
              void _;
              await db.cases.add(rest);
            }
          }
          alert("Backup imported successfully!");
        } catch {
          alert("Invalid backup file.");
        }
      };
      reader.readAsText(file);
    },
    [setClinicProfile],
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
                const dx = c.diagnosis?.final || c.diagnosis?.provisional || "";
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                  >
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
