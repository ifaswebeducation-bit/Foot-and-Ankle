"use client";

import { showsBothSides } from "@/lib/side";
import { useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  CHARCOT_FLAGS,
  IFAS_QUESTIONS,
  IMMOBILIZATION_OPTIONS,
  ULCER_INFECTION_SIGNS,
  ULCER_SITE_PILLS,
  computeIfasSummary,
} from "@/data/footAnkleExamSchema";
import { toggleMultiSelect } from "@/lib/examSummary";
import type { DiabeticUlcerEntry, TraumaModuleState } from "@/lib/types";
import {
  Activity,
  Bandage,
  Footprints,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function PathologyAddOns() {
  const {
    activeCase,
    toggleModule,
    updateDiabeticFoot,
    addDiabeticUlcer,
    updateDiabeticUlcer,
    removeDiabeticUlcer,
    updateTrauma,
    setVasScore,
    setIfasAnswer,
  } = useAppStore();

  const { patient, modules } = activeCase;
  const { diabeticFoot, trauma, scores } = modules;
  const isBilateral = showsBothSides(patient.side);
  const singleSideKey: "left" | "right" =
    patient.side === "Left" ? "left" : "right";

  const [ifasActiveSide, setIfasActiveSide] = useState<"left" | "right">(
    singleSideKey,
  );
  const [ifasCollapsed, setIfasCollapsed] = useState(false);

  const activeIfasSide = isBilateral ? ifasActiveSide : singleSideKey;

  return (
    <div className="space-y-4">
      {/* Compact Add Modules Toggle Bar */}
      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-gray-700">
            Add Pathology Modules
          </span>
          <span className="text-[11px] text-gray-400">
            Toggle to append to Exam &amp; A4 Print Report
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => toggleModule("diabeticFoot")}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
              diabeticFoot.enabled
                ? "border-amber-500 bg-amber-50 text-amber-900"
                : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <Footprints className="h-4 w-4 shrink-0" />
              Diabetic Foot &amp; Ulcer
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                diabeticFoot.enabled
                  ? "bg-amber-600 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {diabeticFoot.enabled ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleModule("trauma")}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
              trauma.enabled
                ? "border-rose-500 bg-rose-50 text-rose-900"
                : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <Bandage className="h-4 w-4 shrink-0" />
              Trauma / Fracture
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                trauma.enabled
                  ? "bg-rose-600 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {trauma.enabled ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleModule("scores")}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
              scores.enabled
                ? "border-indigo-500 bg-indigo-50 text-indigo-900"
                : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <Activity className="h-4 w-4 shrink-0" />
              Clinical Scores (VAS + IFAS)
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                scores.enabled
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {scores.enabled ? "ON" : "OFF"}
            </span>
          </button>
        </div>
      </div>

      {/* MODULE A: DIABETIC FOOT & ULCER ASSESSMENT */}
      {diabeticFoot.enabled && (
        <section className="rounded-xl border border-amber-300 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 pb-2.5">
            <h2 className="text-sm font-bold text-amber-950 sm:text-base">
              Module A: Diabetic Foot &amp; Ulcer Assessment
            </h2>
            <button
              type="button"
              onClick={() => addDiabeticUlcer()}
              className="flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Ulcer
            </button>
          </div>

          {/* Ulcers List */}
          {diabeticFoot.ulcers.length === 0 ? (
            <div className="mb-4 rounded-lg border border-dashed border-amber-200 bg-amber-50/40 p-3 text-center text-xs text-gray-500">
              No ulcers logged. Click <strong>+ Add Ulcer</strong> to document
              ulcer site, dimensions, Wagner &amp; UT grade.
            </div>
          ) : (
            <div className="mb-4 space-y-3">
              {diabeticFoot.ulcers.map((u, idx) => (
                <UlcerCard
                  key={u.id}
                  index={idx}
                  ulcer={u}
                  onChange={(patch) => updateDiabeticUlcer(u.id, patch)}
                  onRemove={() => removeDiabeticUlcer(u.id)}
                />
              ))}
            </div>
          )}

          {/* Neuropathy & Vascular Screening */}
          <div className="rounded-lg border border-gray-200 bg-gray-50/60 p-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-700">
              Neuropathy, Vascular &amp; Charcot Screening
            </h3>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  10g Semmes-Weinstein Monofilament
                </label>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      "Intact",
                      "Reduced",
                      "Loss of Protective Sensation (LOPS)",
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateDiabeticFoot({ monofilament: opt })}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        diabeticFoot.monofilament === opt
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={diabeticFoot.monofilamentNote}
                  onChange={(e) =>
                    updateDiabeticFoot({ monofilamentNote: e.target.value })
                  }
                  placeholder="Sites note (e.g., insensate 1st/3rd/5th MTH)..."
                  className="mt-1.5 w-full rounded border border-gray-300 bg-white px-2.5 py-1 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  128 Hz Tuning Fork / Biothesiometer (VPT)
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["Normal", "Diminished", "Absent"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateDiabeticFoot({ vibration: opt })}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        diabeticFoot.vibration === opt
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                  <input
                    type="text"
                    value={diabeticFoot.vptVolts}
                    onChange={(e) =>
                      updateDiabeticFoot({ vptVolts: e.target.value })
                    }
                    placeholder="VPT (V)"
                    className="w-24 rounded border border-gray-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  ABI (Ankle-Brachial Index)
                </label>
                <input
                  type="text"
                  value={diabeticFoot.abi}
                  onChange={(e) => updateDiabeticFoot({ abi: e.target.value })}
                  placeholder="e.g. 0.95"
                  className="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Toe Pressure (mmHg)
                </label>
                <input
                  type="text"
                  value={diabeticFoot.toePressureMmHg}
                  onChange={(e) =>
                    updateDiabeticFoot({ toePressureMmHg: e.target.value })
                  }
                  placeholder="e.g. 65"
                  className="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Capillary Refill
                </label>
                <input
                  type="text"
                  value={diabeticFoot.capillaryRefill}
                  onChange={(e) =>
                    updateDiabeticFoot({ capillaryRefill: e.target.value })
                  }
                  placeholder="e.g. < 2 sec"
                  className="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Charcot Neuroarthropathy Flags
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CHARCOT_FLAGS.map((flag) => {
                  const active = diabeticFoot.charcotFlags.includes(flag);
                  return (
                    <button
                      key={flag}
                      type="button"
                      onClick={() =>
                        updateDiabeticFoot({
                          charcotFlags: toggleMultiSelect(
                            diabeticFoot.charcotFlags,
                            flag,
                          ),
                        })
                      }
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                        active
                          ? "border-red-600 bg-red-600 text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {flag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MODULE B: TRAUMA / FRACTURE ASSESSMENT */}
      {trauma.enabled && (
        <section className="rounded-xl border border-rose-300 bg-white p-4 shadow-sm">
          <div className="mb-3 border-b border-rose-100 pb-2.5">
            <h2 className="text-sm font-bold text-rose-950 sm:text-base">
              Module B: Trauma / Fracture Assessment
            </h2>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Injury Mechanism
                </label>
                <input
                  type="text"
                  value={trauma.mechanism}
                  onChange={(e) => updateTrauma({ mechanism: e.target.value })}
                  placeholder="e.g., Fall from height / RTA / Twisting injury..."
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Date &amp; Time of Injury
                </label>
                <input
                  type="datetime-local"
                  value={trauma.injuryDateTime}
                  onChange={(e) =>
                    updateTrauma({ injuryDateTime: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            {/* Soft Tissue Status */}
            <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-gray-700">
                  Soft Tissue Status:
                </span>
                {(["Closed", "Open"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => updateTrauma({ softTissueType: t })}
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                      trauma.softTissueType === t
                        ? "border-rose-600 bg-rose-600 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {trauma.softTissueType === "Closed" && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">
                    Tscherne Grade:
                  </span>
                  {(["0", "1", "2", "3"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateTrauma({ tscherneGrade: g })}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        trauma.tscherneGrade === g
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-gray-300 bg-white text-gray-700"
                      }`}
                    >
                      Grade {g}
                    </button>
                  ))}
                </div>
              )}

              {trauma.softTissueType === "Open" && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">
                    Gustilo-Anderson:
                  </span>
                  {(["I", "II", "IIIA", "IIIB", "IIIC"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateTrauma({ gustiloGrade: g })}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        trauma.gustiloGrade === g
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-gray-300 bg-white text-gray-700"
                      }`}
                    >
                      Type {g}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Skin & Swelling + Compartment Screen */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Wrinkle Sign
                </label>
                <div className="flex flex-wrap gap-1">
                  {(
                    ["Not Checked", "Positive (+)", "Negative (-)"] as const
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateTrauma({ wrinkleSign: opt })}
                      className={`rounded-lg border px-2 py-1 text-xs font-medium ${
                        trauma.wrinkleSign === opt
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-gray-300 bg-white text-gray-700"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Fracture Blisters
                </label>
                <div className="flex flex-wrap gap-1">
                  {(["None", "Clear", "Hemorrhagic"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateTrauma({ fractureBlisters: opt })}
                      className={`rounded-lg border px-2 py-1 text-xs font-medium ${
                        trauma.fractureBlisters === opt
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-gray-300 bg-white text-gray-700"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-end">
                <label className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-800">
                  <input
                    type="checkbox"
                    checked={trauma.tenseSwelling}
                    onChange={(e) =>
                      updateTrauma({ tenseSwelling: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-rose-600"
                  />
                  Tense Swelling Present
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Compartment Syndrome Screen
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      "Soft & Compressible",
                      "Tense / Pain on Passive Stretch",
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateTrauma({ compartmentStatus: opt })}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        trauma.compartmentStatus === opt
                          ? opt.includes("Tense")
                            ? "border-red-600 bg-red-600 text-white"
                            : "border-emerald-600 bg-emerald-600 text-white"
                          : "border-gray-300 bg-white text-gray-700"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Immobilization Applied
                </label>
                <div className="flex flex-wrap gap-1">
                  {IMMOBILIZATION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        updateTrauma({
                          immobilization:
                            opt as TraumaModuleState["immobilization"],
                        })
                      }
                      className={`rounded-lg border px-2 py-1 text-xs font-medium ${
                        trauma.immobilization === opt
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-gray-300 bg-white text-gray-700"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Neurovascular Status */}
            <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3 space-y-2">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Neurovascular (Pre-Reduction)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {(["Intact", "Deficit", "Not Assessed"] as const).map(
                      (opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => updateTrauma({ nvPreReduction: opt })}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                            trauma.nvPreReduction === opt
                              ? opt === "Deficit"
                                ? "border-red-600 bg-red-600 text-white"
                                : "border-emerald-600 bg-emerald-600 text-white"
                              : "border-gray-300 bg-white text-gray-700"
                          }`}
                        >
                          {opt}
                        </button>
                      ),
                    )}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Neurovascular (Post-Reduction)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {(["Intact", "Deficit", "Not Applicable"] as const).map(
                      (opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => updateTrauma({ nvPostReduction: opt })}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                            trauma.nvPostReduction === opt
                              ? opt === "Deficit"
                                ? "border-red-600 bg-red-600 text-white"
                                : "border-emerald-600 bg-emerald-600 text-white"
                              : "border-gray-300 bg-white text-gray-700"
                          }`}
                        >
                          {opt}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </div>
              <input
                type="text"
                value={trauma.nvDetails}
                onChange={(e) => updateTrauma({ nvDetails: e.target.value })}
                placeholder="Neurovascular details (pulses, capillary refill, nerve distribution)..."
                className="w-full rounded border border-gray-300 bg-white px-2.5 py-1 text-xs"
              />
            </div>
          </div>
        </section>
      )}

      {/* MODULE C: CLINICAL SCORES (VAS PAIN + OFFICIAL IFAS SCORE) */}
      {scores.enabled && (
        <section className="rounded-xl border border-indigo-300 bg-white p-4 shadow-sm space-y-5">
          <div className="border-b border-indigo-100 pb-2.5">
            <h2 className="text-sm font-bold text-indigo-950 sm:text-base">
              Module C: Clinical Scores (VAS Pain &amp; Official IFAS Score)
            </h2>
          </div>

          {/* 1. VAS Pain Score */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-700">
              1. VAS Pain Score (0–10)
            </h3>
            {isBilateral ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <VasControl
                  label="Left Foot / Ankle VAS"
                  value={scores.vas.left}
                  onChange={(v) => setVasScore("left", v)}
                />
                <VasControl
                  label="Right Foot / Ankle VAS"
                  value={scores.vas.right}
                  onChange={(v) => setVasScore("right", v)}
                />
              </div>
            ) : (
              <VasControl
                label={`${patient.side} Foot / Ankle VAS`}
                value={scores.vas[singleSideKey]}
                onChange={(v) => setVasScore(singleSideKey, v)}
              />
            )}
          </div>

          {/* 2. Official IFAS Score */}
          <div className="space-y-3 border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-700">
                  2. Official IFAS (Indian Foot &amp; Ankle Society) Score
                </h3>
                <p className="text-[11px] text-gray-500">
                  Consider the <strong>PAST 4 WEEKS</strong> as the timeframe.
                  Answer all 17 questions. For bilateral involvement, score Left
                  and Right separately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIfasCollapsed(!ifasCollapsed)}
                className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
              >
                {ifasCollapsed ? (
                  <>
                    Expand Questions <ChevronDown className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Collapse <ChevronUp className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>

            {/* Side Switcher if Bilateral + Score Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50/60 p-2.5">
              {isBilateral ? (
                <div className="flex gap-1.5">
                  {(["left", "right"] as const).map((sk) => {
                    const summary = computeIfasSummary(scores.ifas[sk].answers);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => setIfasActiveSide(sk)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          activeIfasSide === sk
                            ? "bg-indigo-600 text-white"
                            : "bg-white text-gray-700 border border-gray-300"
                        }`}
                      >
                        {sk === "left" ? "Left" : "Right"} ({summary.answeredCount}
                        /17 · {summary.ifasScore}/100)
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span className="text-xs font-semibold text-indigo-950">
                  Scoring: {patient.side} Side
                </span>
              )}

              {(() => {
                const summary = computeIfasSummary(
                  scores.ifas[activeIfasSide].answers,
                );
                return (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-white px-2.5 py-1 font-medium text-gray-700 border">
                      {summary.answeredCount} / 17 answered
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-gray-800 border">
                      Raw: {summary.rawScore} / 68
                    </span>
                    <span className="rounded-full bg-indigo-600 px-3 py-1 font-bold text-white">
                      IFAS: {summary.ifasScore} / 100
                    </span>
                  </div>
                );
              })()}
            </div>

            {!ifasCollapsed && (
              <div className="divide-y rounded-lg border">
                {IFAS_QUESTIONS.map((q) => {
                  const selectedScore =
                    scores.ifas[activeIfasSide].answers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="flex flex-col gap-2 p-3 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="text-xs text-gray-800 lg:max-w-xl">
                        <span className="mr-1.5 font-bold text-indigo-700">
                          {q.id}.
                        </span>
                        {q.text}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {q.options.map((opt) => {
                          const active = selectedScore === opt.score;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() =>
                                setIfasAnswer(activeIfasSide, q.id, opt.score)
                              }
                              className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                                active
                                  ? "border-indigo-600 bg-indigo-600 text-white"
                                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                              }`}
                            >
                              {opt.label}{" "}
                              <span className="opacity-70">({opt.score})</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function UlcerCard({
  index,
  ulcer,
  onChange,
  onRemove,
}: {
  index: number;
  ulcer: DiabeticUlcerEntry;
  onChange: (patch: Partial<DiabeticUlcerEntry>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50/30 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-amber-950">
            Ulcer #{index + 1}
          </span>
          <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5">
            {(["Left", "Right"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChange({ side: s })}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  ulcer.side === s
                    ? "bg-amber-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
          title="Remove ulcer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Site pills + custom site */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-700">
          Site
        </label>
        <div className="mb-1.5 flex flex-wrap gap-1">
          {ULCER_SITE_PILLS.map((site) => {
            const active = ulcer.sites.includes(site);
            return (
              <button
                key={site}
                type="button"
                onClick={() =>
                  onChange({ sites: toggleMultiSelect(ulcer.sites, site) })
                }
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  active
                    ? "border-amber-600 bg-amber-600 text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {site}
              </button>
            );
          })}
        </div>
        <input
          type="text"
          value={ulcer.customSite}
          onChange={(e) => onChange({ customSite: e.target.value })}
          placeholder="Custom site / anatomical description..."
          className="w-full rounded border border-gray-300 bg-white px-2.5 py-1 text-xs"
        />
      </div>

      {/* Dimensions & Probe to bone */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div>
          <label className="mb-0.5 block text-[11px] font-medium text-gray-600">
            Length (cm)
          </label>
          <input
            type="text"
            value={ulcer.lengthCm}
            onChange={(e) => onChange({ lengthCm: e.target.value })}
            placeholder="cm"
            className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs"
          />
        </div>
        <div>
          <label className="mb-0.5 block text-[11px] font-medium text-gray-600">
            Width (cm)
          </label>
          <input
            type="text"
            value={ulcer.widthCm}
            onChange={(e) => onChange({ widthCm: e.target.value })}
            placeholder="cm"
            className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs"
          />
        </div>
        <div>
          <label className="mb-0.5 block text-[11px] font-medium text-gray-600">
            Depth (cm)
          </label>
          <input
            type="text"
            value={ulcer.depthCm}
            onChange={(e) => onChange({ depthCm: e.target.value })}
            placeholder="cm"
            className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs"
          />
        </div>
        <div>
          <label className="mb-0.5 block text-[11px] font-medium text-gray-600">
            Probe-to-Bone
          </label>
          <select
            value={ulcer.probeToBone}
            onChange={(e) =>
              onChange({
                probeToBone: e.target.value as DiabeticUlcerEntry["probeToBone"],
              })
            }
            className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs"
          >
            <option value="Not Done">Not Done</option>
            <option value="Negative (-)">Negative (-)</option>
            <option value="Positive (+)">Positive (+)</option>
          </select>
        </div>
      </div>

      {/* Wound Base */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-700">
          Wound Base
        </label>
        <div className="flex flex-wrap gap-1">
          {(
            [
              "Granulating",
              "Slough",
              "Necrotic / Eschar",
              "Exposed Tendon",
              "Exposed Bone",
            ] as const
          ).map((wb) => (
            <button
              key={wb}
              type="button"
              onClick={() => onChange({ woundBase: wb })}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                ulcer.woundBase === wb
                  ? "border-amber-600 bg-amber-600 text-white"
                  : "border-gray-300 bg-white text-gray-700"
              }`}
            >
              {wb}
            </button>
          ))}
        </div>
      </div>

      {/* Infection Signs */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-700">
          Infection Signs
        </label>
        <div className="flex flex-wrap gap-1">
          {ULCER_INFECTION_SIGNS.map((sign) => {
            const active = ulcer.infectionSigns.includes(sign);
            return (
              <button
                key={sign}
                type="button"
                onClick={() =>
                  onChange({
                    infectionSigns: toggleMultiSelect(
                      ulcer.infectionSigns,
                      sign,
                    ),
                  })
                }
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  active
                    ? "border-red-600 bg-red-600 text-white"
                    : "border-gray-300 bg-white text-gray-700"
                }`}
              >
                {sign}
              </button>
            );
          })}
        </div>
      </div>

      {/* Classifications */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Wagner Grade (0–5)
          </label>
          <div className="flex flex-wrap gap-1">
            {(["0", "1", "2", "3", "4", "5"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChange({ wagnerGrade: g })}
                className={`h-7 w-8 rounded border text-xs font-bold ${
                  ulcer.wagnerGrade === g
                    ? "border-amber-700 bg-amber-700 text-white"
                    : "border-gray-300 bg-white text-gray-700"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            University of Texas (Grade × Stage)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {(["0", "1", "2", "3"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChange({ utGrade: g })}
                  className={`h-7 w-7 rounded border text-xs font-bold ${
                    ulcer.utGrade === g
                      ? "border-amber-700 bg-amber-700 text-white"
                      : "border-gray-300 bg-white text-gray-700"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <span className="text-xs text-gray-400">×</span>
            <div className="flex gap-1">
              {(["A", "B", "C", "D"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onChange({ utStage: st })}
                  className={`h-7 w-7 rounded border text-xs font-bold ${
                    ulcer.utStage === st
                      ? "border-rose-700 bg-rose-700 text-white"
                      : "border-gray-300 bg-white text-gray-700"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function VasControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (val: number) => void;
}) {
  const category =
    value === null
      ? "Not Rated"
      : value === 0
        ? "0 — No Pain"
        : value <= 3
          ? `${value} — Mild`
          : value <= 6
            ? `${value} — Moderate`
            : `${value} — Severe`;

  const badgeColor =
    value === null
      ? "bg-gray-100 text-gray-600"
      : value === 0
        ? "bg-emerald-100 text-emerald-800"
        : value <= 3
          ? "bg-lime-100 text-lime-800"
          : value <= 6
            ? "bg-amber-100 text-amber-800"
            : "bg-red-100 text-red-800";

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-700">{label}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeColor}`}>
          {category}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={10}
        step={1}
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mb-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500"
      />
      <div className="flex flex-wrap justify-between gap-1">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`h-7 w-7 rounded border text-xs font-bold transition-colors ${
              value === n
                ? n === 0
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : n <= 3
                    ? "border-lime-600 bg-lime-600 text-white"
                    : n <= 6
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-red-600 bg-red-600 text-white"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-gray-500">
        <span>0 No Pain</span>
        <span>1–3 Mild</span>
        <span>4–6 Moderate</span>
        <span>7–10 Severe</span>
      </div>
    </div>
  );
}
