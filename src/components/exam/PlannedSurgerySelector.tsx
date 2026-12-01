"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Check, ChevronDown, Plus, Search, X } from "lucide-react";
import { getAllConsents } from "@/lib/consentData";
import { useAppStore } from "@/lib/store";

export function PlannedSurgerySelector() {
  const { activeCase, togglePlannedSurgery, setPlannedSurgeries } = useAppStore();
  const { selectedConsentIds, hasOthers, customSurgeryNames } =
    activeCase.plannedSurgeries;

  const allConsents = useMemo(() => getAllConsents(), []);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [customInput, setCustomInput] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredConsents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allConsents;
    return allConsents.filter((c) =>
      c.procedureName.toLowerCase().includes(q),
    );
  }, [allConsents, query]);

  const selectedProcedures = useMemo(
    () =>
      selectedConsentIds
        .map((id) =>
          allConsents.find((c) => c.id === id || c.procedureName === id),
        )
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [selectedConsentIds, allConsents],
  );

  const handleAddCustomSurgery = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    if (!customSurgeryNames.includes(trimmed)) {
      setPlannedSurgeries({
        customSurgeryNames: [...customSurgeryNames, trimmed],
      });
    }
    setCustomInput("");
  };

  const handleRemoveCustomSurgery = (name: string) => {
    setPlannedSurgeries({
      customSurgeryNames: customSurgeryNames.filter((n) => n !== name),
    });
  };

  return (
    <div ref={containerRef} className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-gray-700">
          Planned Surgery / Procedure
        </label>
        {selectedProcedures.length > 0 && (
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
            {selectedProcedures.length} consent
            {selectedProcedures.length > 1 ? "s" : ""} auto-synced
          </span>
        )}
      </div>

      {/* Selected Chips */}
      {(selectedProcedures.length > 0 || hasOthers) && (
        <div className="flex flex-wrap gap-1.5">
          {selectedProcedures.map((proc) => (
            <span
              key={proc.id}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800"
            >
              {proc.procedureName}
              <button
                type="button"
                onClick={() => togglePlannedSurgery(proc.id)}
                className="rounded-full p-0.5 text-blue-600 hover:bg-blue-100 hover:text-blue-900"
                aria-label={`Remove ${proc.procedureName}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {hasOthers && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
              Others (Custom)
              <button
                type="button"
                onClick={() => setPlannedSurgeries({ hasOthers: false })}
                className="rounded-full p-0.5 text-amber-600 hover:bg-amber-100 hover:text-amber-900"
                aria-label="Remove Others"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Searchable Dropdown Trigger */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2 text-left text-sm text-gray-700 hover:border-gray-400 focus:border-blue-500 focus:outline-none"
        >
          <span className="truncate">
            {selectedProcedures.length === 0 && !hasOthers
              ? "Select planned surgery / procedure(s)..."
              : "Add or modify planned surgeries..."}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
        </button>

        {open && (
          <div className="absolute z-30 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg">
            <div className="border-b p-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search consent procedures..."
                  autoFocus
                  className="w-full rounded-lg border border-gray-200 py-1.5 pl-8 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
              {filteredConsents.map((proc) => {
                const isSelected = selectedConsentIds.includes(proc.id);
                return (
                  <button
                    key={proc.id}
                    type="button"
                    onClick={() => togglePlannedSurgery(proc.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                      isSelected
                        ? "bg-blue-50 font-medium text-blue-800"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="truncate">{proc.procedureName}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-blue-600" />
                    )}
                  </button>
                );
              })}

              {filteredConsents.length === 0 && (
                <p className="px-2.5 py-2 text-xs text-gray-400">
                  No matching procedures found. Select &ldquo;Others&rdquo; below to enter a custom surgery.
                </p>
              )}

              {/* Others Option */}
              <div className="mt-1 border-t pt-1">
                <button
                  type="button"
                  onClick={() => setPlannedSurgeries({ hasOthers: !hasOthers })}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                    hasOthers
                      ? "bg-amber-50 font-medium text-amber-800"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span>Others (Custom surgery name)</span>
                  {hasOthers && (
                    <Check className="h-4 w-4 shrink-0 text-amber-600" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Surgery Free-Text Input when "Others" is selected */}
      {hasOthers && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 space-y-2">
          <label className="block text-xs font-semibold text-amber-900">
            Custom Surgery Name(s)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomSurgery();
                }
              }}
              placeholder="Enter custom surgery name..."
              className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCustomSurgery}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
          {customSurgeryNames.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {customSurgeryNames.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white px-2.5 py-0.5 text-xs font-medium text-amber-900"
                >
                  {name}
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomSurgery(name)}
                    className="rounded-full p-0.5 text-amber-600 hover:bg-amber-100"
                    aria-label={`Remove ${name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
