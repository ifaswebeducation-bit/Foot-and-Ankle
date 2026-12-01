"use client";

import { useAppStore } from "@/lib/store";
import type { Side, Sex } from "@/lib/types";

export default function PatientBanner() {
  const { activeCase, setPatient, resetAll } = useAppStore();
  const { patient } = activeCase;

  return (
    <div className="sticky top-0 z-30 border-b bg-white print:hidden">
      <div className="mx-auto w-full max-w-[1920px] px-3 py-2.5 sm:px-5 lg:px-6 xl:px-8">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          <BannerField
            label="Patient Name"
            value={patient.name}
            onChange={(v) => setPatient({ name: v })}
            className="col-span-2 sm:col-span-2"
            placeholder="Full name"
          />
          <BannerField
            label="Age"
            value={patient.age}
            onChange={(v) => setPatient({ age: v })}
            placeholder="e.g. 45"
            className="col-span-1"
          />
          <div className="col-span-1">
            <label className="mb-0.5 block text-xs font-medium uppercase tracking-wide text-gray-500">
              Sex
            </label>
            <select
              value={patient.sex}
              onChange={(e) => setPatient({ sex: e.target.value as Sex })}
              className="min-h-[40px] w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none lg:text-[15px]"
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <BannerField
            label="CR Number"
            value={patient.crNumber}
            onChange={(v) => setPatient({ crNumber: v })}
            placeholder="CR / UHID"
          />
          <BannerField
            label="Phone"
            value={patient.phone}
            onChange={(v) => setPatient({ phone: v })}
            placeholder="+91..."
          />
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-gray-500">
              Side
            </label>
            <select
              value={patient.side}
              onChange={(e) => setPatient({ side: e.target.value as Side })}
              className="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-sm font-semibold text-blue-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="Left">Left</option>
              <option value="Right">Right</option>
              <option value="Bilateral">Bilateral</option>
            </select>
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-gray-500">
              Date
            </label>
            <input
              type="date"
              value={patient.date}
              onChange={(e) => setPatient({ date: e.target.value })}
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 border-t pt-2">
          <button
            type="button"
            onClick={resetAll}
            className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
          >
            New Patient
          </button>
          {(() => {
            const list =
              activeCase.diagnosis.finalList.length > 0
                ? activeCase.diagnosis.finalList
                : activeCase.diagnosis.provisionalList;
            const dxSummary = list
              .map((d) => (d.text ? `${d.text} (${d.side})` : ""))
              .filter(Boolean)
              .join("; ");
            if (!dxSummary) return null;
            return (
              <div className="truncate text-xs text-gray-600">
                <span className="font-semibold text-gray-800">Dx:</span>{" "}
                {dxSummary}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

function BannerField({
  label,
  value,
  onChange,
  placeholder,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-gray-500">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}
