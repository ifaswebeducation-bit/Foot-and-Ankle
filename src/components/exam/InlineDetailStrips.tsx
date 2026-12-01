"use client";

import { ANATOMICAL_ZONE_PILLS } from "@/data/footAnkleExamSchema";
import { toggleMultiSelect } from "@/lib/examSummary";
import type { SiteFindingDetail, ToeDeformityDetail } from "@/lib/types";

export function ToeDeformityDetailStrip({
  deformityName,
  detail,
  onChange,
}: {
  deformityName: string;
  detail: ToeDeformityDetail;
  onChange: (next: ToeDeformityDetail) => void;
}) {
  const toggleToe = (toeNum: number) => {
    const exists = detail.toes.includes(toeNum);
    const nextToes = exists
      ? detail.toes.filter((t) => t !== toeNum)
      : [...detail.toes, toeNum].sort((a, b) => a - b);
    onChange({ ...detail, toes: nextToes });
  };

  return (
    <div className="mt-1.5 rounded-lg border border-blue-200 bg-blue-50/60 p-2.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-blue-900">
          {deformityName} Details
        </span>
        <div className="flex items-center gap-1">
          <span className="mr-1 text-[10px] font-medium text-gray-500">
            Toes:
          </span>
          {[1, 2, 3, 4, 5].map((n) => {
            const active = detail.toes.includes(n);
            return (
              <button
                key={n}
                type="button"
                onClick={() => toggleToe(n)}
                className={`h-6 w-6 rounded text-[11px] font-bold transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {n}
              </button>
            );
          })}
          <div className="ml-2 inline-flex rounded border border-gray-300 bg-white p-0.5">
            {(["Flexible", "Rigid"] as const).map((flex) => (
              <button
                key={flex}
                type="button"
                onClick={() =>
                  onChange({
                    ...detail,
                    flexibility: detail.flexibility === flex ? "" : flex,
                  })
                }
                className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                  detail.flexibility === flex
                    ? flex === "Rigid"
                      ? "bg-amber-600 text-white"
                      : "bg-emerald-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {flex}
              </button>
            ))}
          </div>
        </div>
      </div>
      <input
        type="text"
        value={detail.note}
        onChange={(e) => onChange({ ...detail, note: e.target.value })}
        placeholder={`Short note for ${deformityName}...`}
        className="w-full rounded border border-blue-200 bg-white px-2 py-1 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}

export function SiteFindingDetailStrip({
  findingName,
  detail,
  onChange,
  zoneOptions = ANATOMICAL_ZONE_PILLS,
  placeholder,
}: {
  findingName: string;
  detail: SiteFindingDetail;
  onChange: (next: SiteFindingDetail) => void;
  zoneOptions?: readonly string[];
  placeholder?: string;
}) {
  return (
    <div className="mt-1.5 rounded-lg border border-indigo-200 bg-indigo-50/50 p-2.5">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-bold text-indigo-900">
          {findingName} — Anatomical Zone & Details
        </span>
      </div>
      <div className="mb-2 flex flex-wrap gap-1">
        {zoneOptions.map((zone) => {
          const active = detail.zones.includes(zone);
          return (
            <button
              key={zone}
              type="button"
              onClick={() =>
                onChange({
                  ...detail,
                  zones: toggleMultiSelect(detail.zones, zone),
                })
              }
              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {zone}
            </button>
          );
        })}
      </div>
      <input
        type="text"
        value={detail.note}
        onChange={(e) => onChange({ ...detail, note: e.target.value })}
        placeholder={placeholder ?? `Site / size / details for ${findingName}...`}
        className="w-full rounded border border-indigo-200 bg-white px-2 py-1 text-xs text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none"
      />
    </div>
  );
}
