"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, Microscope } from "lucide-react";
import { INVESTIGATIONS_CATALOG } from "@/data/investigationsCatalog";
import { useAppStore } from "@/lib/store";
import type { InvestigationModality, Side } from "@/lib/types";

const LATERALITY_OPTIONS: Side[] = ["Left", "Right", "Bilateral"];

export function InvestigationsSection() {
  const {
    activeCase,
    setInvestigations,
    toggleInvestigationStudy,
    updateInvestigationOrder,
  } = useAppStore();
  const inv = activeCase.investigations;
  const [activeModality, setActiveModality] =
    useState<InvestigationModality>("xray-ankle");

  const activeConfig =
    INVESTIGATIONS_CATALOG.find((m) => m.id === activeModality) ||
    INVESTIGATIONS_CATALOG[0];

  const totalSelected =
    inv.orders.length +
    (inv.xrayAnkleOther.trim() ? 1 : 0) +
    (inv.xrayFootOther.trim() ? 1 : 0) +
    (inv.otherInvestigations.trim() ? 1 : 0);

  const toggleCtTag = (tag: string) => {
    const exists = inv.ctTags.includes(tag);
    setInvestigations({
      ctTags: exists
        ? inv.ctTags.filter((t) => t !== tag)
        : [...inv.ctTags, tag],
    });
  };

  const toggleUsgArea = (orderId: string, currentAreas: string[], area: string) => {
    const exists = currentAreas.includes(area);
    updateInvestigationOrder(orderId, {
      usgSpecificAreas: exists
        ? currentAreas.filter((a) => a !== area)
        : [...currentAreas, area],
    });
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/70">
      {/* Optional Accordion Header */}
      <button
        type="button"
        onClick={() => setInvestigations({ enabled: !inv.enabled })}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left"
      >
        <div className="flex items-center gap-2">
          {inv.enabled ? (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-500" />
          )}
          <Microscope className="h-4 w-4 text-blue-600" />
          <span className="text-xs font-semibold text-gray-800">
            Add Investigations (Optional)
          </span>
          {totalSelected > 0 && (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
              {totalSelected} selected
            </span>
          )}
        </div>
        <span className="text-[11px] font-medium text-gray-500">
          {inv.enabled ? "Hide" : "Expand"}
        </span>
      </button>

      {inv.enabled && (
        <div className="border-t border-gray-200 bg-white p-3.5 space-y-3 rounded-b-xl">
          {/* Default Laterality Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-gray-100">
            <span className="text-xs font-medium text-gray-600">
              Default Laterality for New Orders:
            </span>
            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
              {LATERALITY_OPTIONS.map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setInvestigations({ defaultLaterality: side })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    inv.defaultLaterality === side
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {side}
                </button>
              ))}
            </div>
          </div>

          {/* Modality Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {INVESTIGATIONS_CATALOG.map((mod) => {
              const count = inv.orders.filter((o) => o.modality === mod.id).length;
              const isActive = activeModality === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModality(mod.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span>{mod.shortLabel}</span>
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Modality Panel */}
          <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3 space-y-3">
            <div className="text-xs font-bold text-gray-800">
              {activeConfig.label}
            </div>

            {activeConfig.studies.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeConfig.studies.map((study) => {
                  const selectedOrder = inv.orders.find(
                    (o) =>
                      o.modality === activeConfig.id && o.studyName === study,
                  );
                  return (
                    <button
                      key={study}
                      type="button"
                      onClick={() =>
                        toggleInvestigationStudy(activeConfig.id, study)
                      }
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        selectedOrder
                          ? "border-blue-500 bg-blue-50 text-blue-800"
                          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {selectedOrder ? "✓ " : "+ "}
                      {study}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Per-order Laterality & USG Specific Area */}
            {inv.orders
              .filter((o) => o.modality === activeConfig.id)
              .map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-blue-200 bg-white p-2.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gray-800">
                      {order.studyName}
                    </span>
                    <div className="inline-flex rounded-md border border-gray-200 bg-gray-50 p-0.5">
                      {LATERALITY_OPTIONS.map((side) => (
                        <button
                          key={side}
                          type="button"
                          onClick={() =>
                            updateInvestigationOrder(order.id, {
                              laterality: side,
                            })
                          }
                          className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                            order.laterality === side
                              ? "bg-blue-600 text-white"
                              : "text-gray-600 hover:text-gray-900"
                          }`}
                        >
                          {side}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* USG Foot — Specific Area */}
                  {order.modality === "usg" &&
                    order.studyName === "USG Foot — Specific Area" &&
                    activeConfig.usgSpecificAreas && (
                      <div className="space-y-2 pt-1 border-t border-gray-100">
                        <div className="text-[11px] font-semibold text-gray-600">
                          Specific Area(s):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeConfig.usgSpecificAreas.map((area) => {
                            const active =
                              order.usgSpecificAreas?.includes(area) || false;
                            return (
                              <button
                                key={area}
                                type="button"
                                onClick={() =>
                                  toggleUsgArea(
                                    order.id,
                                    order.usgSpecificAreas || [],
                                    area,
                                  )
                                }
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                                  active
                                    ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                                    : "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100"
                                }`}
                              >
                                {active ? "✓ " : ""}
                                {area}
                              </button>
                            );
                          })}
                        </div>
                        <input
                          type="text"
                          value={order.usgCustomArea || ""}
                          onChange={(e) =>
                            updateInvestigationOrder(order.id, {
                              usgCustomArea: e.target.value,
                            })
                          }
                          placeholder="Custom area (free text)..."
                          className="w-full rounded-lg border border-gray-300 px-2.5 py-1 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    )}
                </div>
              ))}

            {/* CT Quick Tags */}
            {activeConfig.id === "ct" && activeConfig.quickTags && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-gray-600">
                  CT Options:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeConfig.quickTags.map((tag) => {
                    const active = inv.ctTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleCtTag(tag)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          active
                            ? "border-blue-500 bg-blue-50 text-blue-800"
                            : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Modality-specific free-text notes */}
            {activeConfig.id === "xray-ankle" && (
              <input
                type="text"
                value={inv.xrayAnkleOther}
                onChange={(e) =>
                  setInvestigations({ xrayAnkleOther: e.target.value })
                }
                placeholder={activeConfig.otherPlaceholder}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
              />
            )}
            {activeConfig.id === "xray-foot" && (
              <input
                type="text"
                value={inv.xrayFootOther}
                onChange={(e) =>
                  setInvestigations({ xrayFootOther: e.target.value })
                }
                placeholder={activeConfig.otherPlaceholder}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
              />
            )}
            {activeConfig.id === "ct" && (
              <input
                type="text"
                value={inv.ctNote}
                onChange={(e) => setInvestigations({ ctNote: e.target.value })}
                placeholder={activeConfig.notePlaceholder}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
              />
            )}
            {activeConfig.id === "mri" && (
              <input
                type="text"
                value={inv.mriNote}
                onChange={(e) => setInvestigations({ mriNote: e.target.value })}
                placeholder={activeConfig.notePlaceholder}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
              />
            )}
            {activeConfig.id === "other" && (
              <textarea
                rows={2}
                value={inv.otherInvestigations}
                onChange={(e) =>
                  setInvestigations({ otherInvestigations: e.target.value })
                }
                placeholder={activeConfig.otherPlaceholder}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
