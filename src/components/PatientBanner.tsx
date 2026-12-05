"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Pencil, UserPlus, User } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { Side, Sex } from "@/lib/types";

const inputCls =
  "min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

/**
 * Patient details bar.
 *
 * Expanded while the surgeon is entering demographics; once they move on
 * (focus leaves the bar, "Done", a case is loaded or saved) it collapses to a
 * single slim row showing only the patient's name, so the screen is left for
 * the exam / consent and the surgeon still sees who they are typing for.
 */
export default function PatientBanner() {
  const activeCase = useAppStore((s) => s.activeCase);
  const setPatient = useAppStore((s) => s.setPatient);
  const resetAll = useAppStore((s) => s.resetAll);
  const { patient } = activeCase;

  const hasName = patient.name.trim().length > 0;
  const [expanded, setExpanded] = useState(!hasName);
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // Cases loaded / saved / reset elsewhere re-evaluate the state:
  // a named patient collapses, a blank one opens for entry.
  useEffect(() => {
    const onBaseline = () => {
      const named = useAppStore.getState().activeCase.patient.name.trim().length > 0;
      setExpanded(!named);
    };
    window.addEventListener("fa:case-baseline", onBaseline);
    return () => window.removeEventListener("fa:case-baseline", onBaseline);
  }, []);

  // Focus the name field whenever the bar is opened via Edit / New Patient.
  const focusNameNext = useRef(false);
  useEffect(() => {
    if (expanded && focusNameNext.current) {
      focusNameNext.current = false;
      nameRef.current?.focus();
    }
  }, [expanded]);

  const handleBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null;
    if (next && rootRef.current?.contains(next)) return; // still inside the bar
    // Defer so tapping a button inside the bar (Done / New Patient) wins.
    window.setTimeout(() => {
      if (rootRef.current?.contains(document.activeElement)) return;
      if (useAppStore.getState().activeCase.patient.name.trim()) setExpanded(false);
    }, 120);
  };

  const list =
    activeCase.diagnosis.finalList.length > 0
      ? activeCase.diagnosis.finalList
      : activeCase.diagnosis.provisionalList;
  const dxSummary = list
    .map((d) => (d.text ? `${d.text} (${d.side})` : ""))
    .filter(Boolean)
    .join("; ");

  if (!expanded && hasName) {
    return (
      <div className="shrink-0 border-b bg-blue-50/70 print:hidden" ref={rootRef}>
        <div className="mx-auto flex w-full max-w-[1920px] items-center gap-2 px-3 py-1.5 sm:px-5 lg:px-6 xl:px-8">
          <button
            type="button"
            onClick={() => {
              focusNameNext.current = false;
              setExpanded(true);
            }}
            className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 text-left"
            aria-label="Edit patient details"
            aria-expanded={false}
          >
            <User className="h-4 w-4 shrink-0 text-blue-700" />
            <span className="truncate text-base font-semibold text-gray-900 sm:text-lg">
              {patient.name}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              focusNameNext.current = false;
              setExpanded(true);
            }}
            className="flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Edit details</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              focusNameNext.current = true;
              resetAll();
            }}
            className="flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
            title="Start a new patient"
          >
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">New Patient</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      onBlurCapture={handleBlurCapture}
      className="shrink-0 border-b bg-white print:hidden"
    >
      <div className="mx-auto max-h-[60dvh] w-full max-w-[1920px] overflow-y-auto px-3 py-2.5 sm:px-5 lg:px-6 xl:px-8">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          <Field label="Patient Name" className="col-span-2 sm:col-span-2">
            <input
              ref={nameRef}
              type="text"
              value={patient.name}
              onChange={(e) => setPatient({ name: e.target.value })}
              placeholder="Full name"
              autoComplete="off"
              className={`${inputCls} text-base`}
            />
          </Field>
          <Field label="Age">
            <input
              type="text"
              inputMode="numeric"
              value={patient.age}
              onChange={(e) => setPatient({ age: e.target.value })}
              placeholder="e.g. 45"
              className={`${inputCls} text-base`}
            />
          </Field>
          <Field label="Sex">
            <select
              value={patient.sex}
              onChange={(e) => setPatient({ sex: e.target.value as Sex })}
              className={`${inputCls} text-base`}
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </Field>
          <Field label="CR Number">
            <input
              type="text"
              value={patient.crNumber}
              onChange={(e) => setPatient({ crNumber: e.target.value })}
              placeholder="CR / UHID"
              className={`${inputCls} text-base`}
            />
          </Field>
          <Field label="Phone">
            <input
              type="tel"
              inputMode="tel"
              value={patient.phone}
              onChange={(e) => setPatient({ phone: e.target.value })}
              placeholder="+91..."
              className={`${inputCls} text-base`}
            />
          </Field>
          <Field label="Side">
            <select
              value={patient.side}
              onChange={(e) => setPatient({ side: e.target.value as Side })}
              className={`${inputCls} text-base font-semibold text-blue-700`}
            >
              <option value="Left">Left</option>
              <option value="Right">Right</option>
              <option value="Bilateral">Bilateral</option>
            </select>
          </Field>
          <Field label="Date">
            <input
              type="date"
              value={patient.date}
              onChange={(e) => setPatient({ date: e.target.value })}
              className={`${inputCls} text-base`}
            />
          </Field>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                focusNameNext.current = true;
                resetAll();
              }}
              className="flex min-h-[40px] items-center gap-1 rounded-lg bg-gray-100 px-3 text-xs font-medium text-gray-700 hover:bg-gray-200"
            >
              <UserPlus className="h-4 w-4" />
              New Patient
            </button>
          </div>
          {dxSummary && (
            <div className="hidden min-w-0 flex-1 truncate text-xs text-gray-600 sm:block">
              <span className="font-semibold text-gray-800">Dx:</span> {dxSummary}
            </div>
          )}
          {hasName && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="flex min-h-[40px] items-center gap-1 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <ChevronUp className="h-4 w-4" />
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-0.5 block text-[11px] font-medium uppercase tracking-wide text-gray-500">
        {label}
      </label>
      {children}
    </div>
  );
}
