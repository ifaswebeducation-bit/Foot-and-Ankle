"use client";

import { useState, useMemo } from "react";
import { useAppStore } from "@/lib/store";
import {
  EXAM_SECTIONS,
  FOOTWEAR_MODIFICATION_OPTIONS,
  WEAR_PATTERN_OPTIONS,
  WALKING_AID_OPTIONS,
  ORTHOTIC_OPTIONS,
  GAIT_PATTERN_OPTIONS,
  HEEL_STRIKE_ROCKER_OPTIONS,
  STANCE_ARCH_OPTIONS,
  LIFT_OFF_OPTIONS,
  WEIGHT_BEARING_BORDER_OPTIONS,
  LOCAL_FINDINGS_OPTIONS,
  RAY_TOE_DEFORMITY_OPTIONS,
  TENDERNESS_LANDMARK_OPTIONS,
  ROM_DEFINITIONS,
  SENSORY_DERMATOMES,
  MOTOR_MYOTOMES,
  SPECIAL_TEST_GROUPS,
  PROVISIONAL_DIAGNOSIS_CHIPS,
  createInitialExamState,
  createNormalExamState,
} from "@/data/footAnkleExamSchema";
import {
  generateClinicalSummary,
  toggleMultiSelect,
} from "@/lib/examSummary";
import type {
  MotorPower,
  PulseGrade,
  SensoryGrade,
  SpecialTestResult,
} from "@/lib/types";
import {
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

export default function ExamModule() {
  const {
    activeCase,
    setExam,
    replaceExam,
    setDiagnosis,
    setActiveTab,
  } = useAppStore();
  const { patient, exam, diagnosis } = activeCase;
  const isBilateral = patient.side === "Bilateral";
  const singleSideKey: "left" | "right" =
    patient.side === "Left" ? "left" : "right";

  const [activeNav, setActiveNav] = useState<string>(EXAM_SECTIONS[0].id);
  const [copied, setCopied] = useState(false);

  const summaryText = useMemo(
    () => generateClinicalSummary(activeCase),
    [activeCase],
  );

  const scrollToSection = (id: string) => {
    setActiveNav(id);
    const el = document.getElementById(`exam-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleMarkAllNormal = () => {
    replaceExam(createNormalExamState());
  };

  const handleResetExam = () => {
    replaceExam(createInitialExamState());
  };

  const handleFullPainlessRom = () => {
    const nextRom = { ...exam.rom };
    for (const r of ROM_DEFINITIONS) {
      nextRom[r.id] = { left: r.normalUpper, right: r.normalUpper };
    }
    setExam({ rom: nextRom });
  };

  const handleNeurologyIntact = () => {
    setExam({
      sensory: {
        l4: { left: "Intact", right: "Intact" },
        l5: { left: "Intact", right: "Intact" },
        s1: { left: "Intact", right: "Intact" },
      },
      motor: {
        l4: { left: 5, right: 5 },
        l5: { left: 5, right: 5 },
        s1: { left: 5, right: 5 },
      },
    });
  };

  const handleToggleProvisionalChip = (chip: string) => {
    const current = diagnosis.provisional
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some(
      (c) => c.toLowerCase() === chip.toLowerCase(),
    );
    const next = exists
      ? current.filter((c) => c.toLowerCase() !== chip.toLowerCase())
      : [...current, chip];
    setDiagnosis({ provisional: next.join(", ") });
  };

  const handleCopySummary = () => {
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
      {/* Sticky Section Jump-Bar */}
      <aside className="shrink-0 border-b bg-white lg:w-60 lg:border-b-0 lg:border-r">
        <div className="flex gap-1.5 overflow-x-auto px-3 py-2 lg:flex-col lg:overflow-x-visible lg:p-3">
          <div className="hidden lg:flex lg:flex-col lg:gap-1.5 lg:mb-3 lg:pb-3 lg:border-b">
            <button
              type="button"
              onClick={handleMarkAllNormal}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark All Normal
            </button>
            <button
              type="button"
              onClick={handleResetExam}
              className="flex w-full items-center justify-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Exam
            </button>
          </div>

          {EXAM_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors lg:text-left ${
                activeNav === sec.id
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </aside>

      {/* Scrollable Workbench */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-3 sm:p-4 lg:p-6">
        <div className="mx-auto max-w-5xl space-y-5 pb-12">
          {/* Mobile 1-Tap Bar */}
          <div className="flex items-center justify-between gap-2 rounded-xl border bg-white p-3 lg:hidden">
            <span className="text-xs font-semibold text-gray-700">
              Quick Fill ({patient.side})
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleMarkAllNormal}
                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark All Normal
              </button>
              <button
                type="button"
                onClick={handleResetExam}
                className="rounded-lg border px-2.5 py-1.5 text-xs text-gray-600"
              >
                Reset
              </button>
            </div>
          </div>

          {/* 1. FOOTWEAR & GAIT */}
          <SectionCard
            id="footwear-gait"
            title="1. Footwear & Gait"
            onNormal={() =>
              setExam({
                footwearModifications: [],
                wearPatterns: [],
                walkingAids: ["None"],
                orthotics: ["None"],
                gaitPattern: "Normal",
                gaitNote: "",
                footProgressionAngle: "10",
                heelStrikeRocker: "Rocker 1",
                stanceArches: "Normal",
                liftOff: [],
                weightBearingBorder: "Equal",
              })
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <MultiPillField
                label="Footwear Modifications"
                options={FOOTWEAR_MODIFICATION_OPTIONS}
                selected={exam.footwearModifications}
                onToggle={(v) =>
                  setExam({
                    footwearModifications: toggleMultiSelect(
                      exam.footwearModifications,
                      v,
                    ),
                  })
                }
              />
              <MultiPillField
                label="Wear Patterns"
                options={WEAR_PATTERN_OPTIONS}
                selected={exam.wearPatterns}
                onToggle={(v) =>
                  setExam({
                    wearPatterns: toggleMultiSelect(exam.wearPatterns, v),
                  })
                }
              />
              <MultiPillField
                label="Walking Aids"
                options={WALKING_AID_OPTIONS}
                selected={exam.walkingAids}
                onToggle={(v) =>
                  setExam({
                    walkingAids: toggleMultiSelect(exam.walkingAids, v, true),
                  })
                }
              />
              <MultiPillField
                label="Orthotics"
                options={ORTHOTIC_OPTIONS}
                selected={exam.orthotics}
                onToggle={(v) =>
                  setExam({
                    orthotics: toggleMultiSelect(exam.orthotics, v, true),
                  })
                }
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <SinglePillField
                  label="Gait Pattern & Symmetry"
                  options={GAIT_PATTERN_OPTIONS}
                  value={exam.gaitPattern}
                  onChange={(v) => setExam({ gaitPattern: v })}
                />
                <input
                  type="text"
                  value={exam.gaitNote}
                  onChange={(e) => setExam({ gaitNote: e.target.value })}
                  placeholder="Optional gait note..."
                  className="mt-1.5 w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Foot Progression Angle (°)
                  </label>
                  <input
                    type="number"
                    value={exam.footProgressionAngle}
                    onChange={(e) =>
                      setExam({ footProgressionAngle: e.target.value })
                    }
                    placeholder="e.g. 10"
                    className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <SinglePillField
                  label="Heel Strike (Rocker)"
                  options={HEEL_STRIKE_ROCKER_OPTIONS}
                  value={exam.heelStrikeRocker}
                  onChange={(v) => setExam({ heelStrikeRocker: v })}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <SinglePillField
                label="Stance (Longitudinal Arches)"
                options={STANCE_ARCH_OPTIONS}
                value={exam.stanceArches}
                onChange={(v) => setExam({ stanceArches: v })}
              />
              <MultiPillField
                label="Lift Off"
                options={LIFT_OFF_OPTIONS}
                selected={exam.liftOff}
                onToggle={(v) =>
                  setExam({ liftOff: toggleMultiSelect(exam.liftOff, v) })
                }
              />
              <SinglePillField
                label="Weight-Bearing Border"
                options={WEIGHT_BEARING_BORDER_OPTIONS}
                value={exam.weightBearingBorder}
                onChange={(v) => setExam({ weightBearingBorder: v })}
              />
            </div>
          </SectionCard>

          {/* 2. STANDING INSPECTION */}
          <SectionCard
            id="standing-inspection"
            title="2. Standing Inspection"
            onNormal={() =>
              setExam({
                asisPatellaMmLevel: "Level",
                asisPatellaMmNote: "",
                localFindings: [],
                mckenzieSign: "-",
                attitudeOfLimb: "Plantigrade",
                exostosis: "Absent",
                exostosisSite: "",
                mmLmRelation: "Normal",
                mmLmNote: "",
                forefootHindfootAlignment: "Neutral",
                rayToeDeformities: [],
                longitudinalArchesSide: "Normal",
                sagittalPlaneDeformities: "None",
                halluxValgusBunion: "Absent",
                heelAlignmentBack: "Neutral",
                heelRiseTest: "Normal / Inverts",
                colemanBlockTest: "Not Done",
                tooManyToesSignBack: "-",
                callosities: "Absent",
                callositiesSite: "",
                trophicUlcers: "Absent",
                trophicUlcersSite: "",
                webSpaceFungal: "Absent",
              })
            }
          >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Sub-card: General */}
              <SubCard title="General">
                <div className="space-y-3">
                  <div>
                    <SinglePillField
                      label="B/L ASIS / Patella / MM Level"
                      options={["Level", "Asymmetric"]}
                      value={exam.asisPatellaMmLevel}
                      onChange={(v) =>
                        setExam({
                          asisPatellaMmLevel: v as "Level" | "Asymmetric",
                        })
                      }
                    />
                    {exam.asisPatellaMmLevel === "Asymmetric" && (
                      <input
                        type="text"
                        value={exam.asisPatellaMmNote}
                        onChange={(e) =>
                          setExam({ asisPatellaMmNote: e.target.value })
                        }
                        placeholder="Describe asymmetry / shortening..."
                        className="mt-1.5 w-full rounded border border-gray-300 px-2.5 py-1 text-xs"
                      />
                    )}
                  </div>
                  <MultiPillField
                    label="Local Findings"
                    options={LOCAL_FINDINGS_OPTIONS}
                    selected={exam.localFindings}
                    onToggle={(v) =>
                      setExam({
                        localFindings: toggleMultiSelect(exam.localFindings, v),
                      })
                    }
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <SinglePillField
                      label="McKenzie Sign"
                      options={["-", "+"]}
                      value={exam.mckenzieSign}
                      onChange={(v) => setExam({ mckenzieSign: v as "-" | "+" })}
                    />
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-700">
                        Attitude of Limb
                      </label>
                      <input
                        type="text"
                        value={exam.attitudeOfLimb}
                        onChange={(e) =>
                          setExam({ attitudeOfLimb: e.target.value })
                        }
                        className="w-full rounded border border-gray-300 px-2.5 py-1 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <SinglePillField
                      label="Exostosis"
                      options={["Absent", "Present"]}
                      value={exam.exostosis}
                      onChange={(v) =>
                        setExam({ exostosis: v as "Absent" | "Present" })
                      }
                    />
                    {exam.exostosis === "Present" && (
                      <input
                        type="text"
                        value={exam.exostosisSite}
                        onChange={(e) =>
                          setExam({ exostosisSite: e.target.value })
                        }
                        placeholder="Site of exostosis..."
                        className="mt-1.5 w-full rounded border border-gray-300 px-2.5 py-1 text-xs"
                      />
                    )}
                  </div>
                </div>
              </SubCard>

              {/* Sub-card: From Front */}
              <SubCard title="From Front">
                <div className="space-y-3">
                  <div>
                    <SinglePillField
                      label="Relation b/w MM & LM"
                      options={["Normal", "Altered"]}
                      value={exam.mmLmRelation}
                      onChange={(v) =>
                        setExam({ mmLmRelation: v as "Normal" | "Altered" })
                      }
                    />
                    {exam.mmLmRelation === "Altered" && (
                      <input
                        type="text"
                        value={exam.mmLmNote}
                        onChange={(e) => setExam({ mmLmNote: e.target.value })}
                        placeholder="Specify alteration..."
                        className="mt-1.5 w-full rounded border border-gray-300 px-2.5 py-1 text-xs"
                      />
                    )}
                  </div>
                  <SinglePillField
                    label="Forefoot–Hindfoot Alignment"
                    options={["Neutral", "Adduction", "Abduction"]}
                    value={exam.forefootHindfootAlignment}
                    onChange={(v) =>
                      setExam({
                        forefootHindfootAlignment: v as
                          | "Neutral"
                          | "Adduction"
                          | "Abduction",
                      })
                    }
                  />
                  <MultiPillField
                    label="Ray & Toe Deformities"
                    options={RAY_TOE_DEFORMITY_OPTIONS}
                    selected={exam.rayToeDeformities}
                    onToggle={(v) =>
                      setExam({
                        rayToeDeformities: toggleMultiSelect(
                          exam.rayToeDeformities,
                          v,
                        ),
                      })
                    }
                  />
                </div>
              </SubCard>

              {/* Sub-card: From Side */}
              <SubCard title="From Side">
                <div className="space-y-3">
                  <SinglePillField
                    label="Longitudinal Arches"
                    options={["Normal", "Exaggerated", "Flattened"]}
                    value={exam.longitudinalArchesSide}
                    onChange={(v) =>
                      setExam({
                        longitudinalArchesSide: v as
                          | "Normal"
                          | "Exaggerated"
                          | "Flattened",
                      })
                    }
                  />
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-700">
                      Sagittal Plane Deformities of Ankle & Rays
                    </label>
                    <input
                      type="text"
                      value={exam.sagittalPlaneDeformities}
                      onChange={(e) =>
                        setExam({ sagittalPlaneDeformities: e.target.value })
                      }
                      className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <SinglePillField
                    label="Bunion of Hallux Valgus"
                    options={["Absent", "Present"]}
                    value={exam.halluxValgusBunion}
                    onChange={(v) =>
                      setExam({ halluxValgusBunion: v as "Absent" | "Present" })
                    }
                  />
                </div>
              </SubCard>

              {/* Sub-card: From Back */}
              <SubCard title="From Back">
                <div className="space-y-3">
                  <SinglePillField
                    label="Heel Alignment"
                    options={["Neutral", "Varus", "Valgus"]}
                    value={exam.heelAlignmentBack}
                    onChange={(v) =>
                      setExam({
                        heelAlignmentBack: v as "Neutral" | "Varus" | "Valgus",
                      })
                    }
                  />
                  <SinglePillField
                    label="Heel Rise Test"
                    options={[
                      "Normal / Inverts",
                      "Weak / Fails to Invert",
                      "Unable",
                    ]}
                    value={exam.heelRiseTest}
                    onChange={(v) =>
                      setExam({
                        heelRiseTest: v as
                          | "Normal / Inverts"
                          | "Weak / Fails to Invert"
                          | "Unable",
                      })
                    }
                  />
                  <SinglePillField
                    label="Coleman Block Test"
                    options={[
                      "Not Done",
                      "Flexible (Corrects)",
                      "Rigid (Persists)",
                    ]}
                    value={exam.colemanBlockTest}
                    onChange={(v) =>
                      setExam({
                        colemanBlockTest: v as
                          | "Not Done"
                          | "Flexible (Corrects)"
                          | "Rigid (Persists)",
                      })
                    }
                  />
                  <SinglePillField
                    label="Too Many Toes Sign"
                    options={["-", "+"]}
                    value={exam.tooManyToesSignBack}
                    onChange={(v) =>
                      setExam({ tooManyToesSignBack: v as "-" | "+" })
                    }
                  />
                </div>
              </SubCard>

              {/* Sub-card: From Below (Plantar) */}
              <SubCard title="From Below (Plantar)" className="lg:col-span-2">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <SinglePillField
                      label="Callosities"
                      options={["Absent", "Present"]}
                      value={exam.callosities}
                      onChange={(v) =>
                        setExam({ callosities: v as "Absent" | "Present" })
                      }
                    />
                    {exam.callosities === "Present" && (
                      <input
                        type="text"
                        value={exam.callositiesSite}
                        onChange={(e) =>
                          setExam({ callositiesSite: e.target.value })
                        }
                        placeholder="Site..."
                        className="mt-1.5 w-full rounded border border-gray-300 px-2 py-1 text-xs"
                      />
                    )}
                  </div>
                  <div>
                    <SinglePillField
                      label="Trophic Ulcers"
                      options={["Absent", "Present"]}
                      value={exam.trophicUlcers}
                      onChange={(v) =>
                        setExam({ trophicUlcers: v as "Absent" | "Present" })
                      }
                    />
                    {exam.trophicUlcers === "Present" && (
                      <input
                        type="text"
                        value={exam.trophicUlcersSite}
                        onChange={(e) =>
                          setExam({ trophicUlcersSite: e.target.value })
                        }
                        placeholder="Site..."
                        className="mt-1.5 w-full rounded border border-gray-300 px-2 py-1 text-xs"
                      />
                    )}
                  </div>
                  <SinglePillField
                    label="Web Space Fungal Infections"
                    options={["Absent", "Present"]}
                    value={exam.webSpaceFungal}
                    onChange={(v) =>
                      setExam({ webSpaceFungal: v as "Absent" | "Present" })
                    }
                  />
                </div>
              </SubCard>
            </div>
          </SectionCard>

          {/* 3. PALPATION & VASCULAR */}
          <SectionCard
            id="palpation-vascular"
            title="3. Palpation & Vascular"
            onNormal={() =>
              setExam({
                localTempRise: "Absent",
                tendernessLandmarks: ["None"],
                tendernessNote: "",
                nodulesSwelling: "Absent",
                nodulesNote: "",
                pulses: {
                  ata: { left: "Normal", right: "Normal" },
                  pta: { left: "Normal", right: "Normal" },
                  dpa: { left: "Normal", right: "Normal" },
                },
                pulsesComparable: true,
              })
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SinglePillField
                label="Local Rise of Temperature"
                options={["Absent", "Present"]}
                value={exam.localTempRise}
                onChange={(v) =>
                  setExam({ localTempRise: v as "Absent" | "Present" })
                }
              />
              <div>
                <SinglePillField
                  label="Nodules / Swelling"
                  options={["Absent", "Present"]}
                  value={exam.nodulesSwelling}
                  onChange={(v) =>
                    setExam({ nodulesSwelling: v as "Absent" | "Present" })
                  }
                />
                {exam.nodulesSwelling === "Present" && (
                  <input
                    type="text"
                    value={exam.nodulesNote}
                    onChange={(e) => setExam({ nodulesNote: e.target.value })}
                    placeholder="Location / size..."
                    className="mt-1.5 w-full rounded border border-gray-300 px-2.5 py-1 text-xs"
                  />
                )}
              </div>
            </div>

            <div className="mt-4">
              <MultiPillField
                label="Tenderness & Landmarks"
                options={TENDERNESS_LANDMARK_OPTIONS}
                selected={exam.tendernessLandmarks}
                onToggle={(v) =>
                  setExam({
                    tendernessLandmarks: toggleMultiSelect(
                      exam.tendernessLandmarks,
                      v,
                      true,
                    ),
                  })
                }
              />
              <input
                type="text"
                value={exam.tendernessNote}
                onChange={(e) => setExam({ tendernessNote: e.target.value })}
                placeholder="Custom tenderness site / details..."
                className="mt-1.5 w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs"
              />
            </div>

            {/* Pulses Table */}
            <div className="mt-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Peripheral Pulses
                </span>
                <label className="flex items-center gap-1.5 text-xs text-gray-700">
                  <input
                    type="checkbox"
                    checked={exam.pulsesComparable}
                    onChange={(e) =>
                      setExam({ pulsesComparable: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  Comparable with contralateral side
                </label>
              </div>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Pulse</th>
                      {isBilateral ? (
                        <>
                          <th className="px-3 py-2 font-semibold">Left (L)</th>
                          <th className="px-3 py-2 font-semibold">Right (R)</th>
                        </>
                      ) : (
                        <th className="px-3 py-2 font-semibold">
                          {patient.side}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(["ata", "pta", "dpa"] as const).map((pulseKey) => (
                      <tr key={pulseKey}>
                        <td className="px-3 py-2 font-semibold uppercase text-gray-800">
                          {pulseKey}
                        </td>
                        {isBilateral ? (
                          <>
                            <td className="px-3 py-2">
                              <PulseSelector
                                value={exam.pulses[pulseKey].left}
                                onChange={(val) =>
                                  setExam({
                                    pulses: {
                                      ...exam.pulses,
                                      [pulseKey]: {
                                        ...exam.pulses[pulseKey],
                                        left: val,
                                      },
                                    },
                                  })
                                }
                              />
                            </td>
                            <td className="px-3 py-2">
                              <PulseSelector
                                value={exam.pulses[pulseKey].right}
                                onChange={(val) =>
                                  setExam({
                                    pulses: {
                                      ...exam.pulses,
                                      [pulseKey]: {
                                        ...exam.pulses[pulseKey],
                                        right: val,
                                      },
                                    },
                                  })
                                }
                              />
                            </td>
                          </>
                        ) : (
                          <td className="px-3 py-2">
                            <PulseSelector
                              value={exam.pulses[pulseKey][singleSideKey]}
                              onChange={(val) =>
                                setExam({
                                  pulses: {
                                    ...exam.pulses,
                                    [pulseKey]: {
                                      ...exam.pulses[pulseKey],
                                      [singleSideKey]: val,
                                    },
                                  },
                                })
                              }
                            />
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </SectionCard>

          {/* 4. DEFORMITY */}
          <SectionCard
            id="deformity"
            title="4. Deformity"
            onNormal={() =>
              setExam({
                equinusAngle: "0",
                silfverskioldTest: "Negative",
                heelStanding: "Neutral",
                heelProne: "Neutral",
                archDeformity: "Neutral",
              })
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Equinus Angle (°)
                </label>
                <input
                  type="number"
                  value={exam.equinusAngle}
                  onChange={(e) => setExam({ equinusAngle: e.target.value })}
                  placeholder="0"
                  className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <SinglePillField
                label="Silfverskiöld Test"
                options={[
                  "Negative",
                  "Isolated Gastrocnemius Tightness",
                  "Combined Gastroc-Soleus Tightness",
                ]}
                value={exam.silfverskioldTest}
                onChange={(v) =>
                  setExam({
                    silfverskioldTest: v as
                      | "Negative"
                      | "Isolated Gastrocnemius Tightness"
                      | "Combined Gastroc-Soleus Tightness",
                  })
                }
              />
              <SinglePillField
                label="Heel Varus / Valgus (Standing)"
                options={["Neutral", "Varus", "Valgus"]}
                value={exam.heelStanding}
                onChange={(v) =>
                  setExam({
                    heelStanding: v as "Neutral" | "Varus" | "Valgus",
                  })
                }
              />
              <SinglePillField
                label="Heel Varus / Valgus (Prone)"
                options={["Neutral", "Varus", "Valgus"]}
                value={exam.heelProne}
                onChange={(v) =>
                  setExam({
                    heelProne: v as "Neutral" | "Varus" | "Valgus",
                  })
                }
              />
              <SinglePillField
                label="Arch Deformity"
                options={["Neutral", "Cavus", "Planus"]}
                value={exam.archDeformity}
                onChange={(v) =>
                  setExam({
                    archDeformity: v as "Neutral" | "Cavus" | "Planus",
                  })
                }
              />
            </div>
          </SectionCard>

          {/* 5. MOVEMENTS (ROM TABLE) */}
          <SectionCard
            id="movements"
            title="5. Movements (ROM Table)"
            normalLabel="Full & Painless"
            onNormal={handleFullPainlessRom}
          >
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Joint</th>
                    <th className="px-3 py-2 font-semibold">Movement</th>
                    <th className="px-3 py-2 font-semibold">Normal Range</th>
                    {isBilateral ? (
                      <>
                        <th className="px-3 py-2 font-semibold">L (°)</th>
                        <th className="px-3 py-2 font-semibold">R (°)</th>
                      </>
                    ) : (
                      <th className="px-3 py-2 font-semibold">
                        {patient.side} (°)
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {ROM_DEFINITIONS.map((r) => {
                    const current = exam.rom[r.id] || { left: "", right: "" };
                    return (
                      <tr key={r.id} className="hover:bg-gray-50/50">
                        <td className="px-3 py-1.5 font-semibold text-gray-800">
                          {r.joint}
                        </td>
                        <td className="px-3 py-1.5 text-gray-700">
                          {r.movement}
                        </td>
                        <td className="px-3 py-1.5 text-gray-500">
                          {r.normalRange}
                        </td>
                        {isBilateral ? (
                          <>
                            <td className="px-3 py-1.5">
                              <input
                                type="text"
                                value={current.left}
                                onChange={(e) =>
                                  setExam({
                                    rom: {
                                      ...exam.rom,
                                      [r.id]: {
                                        ...current,
                                        left: e.target.value,
                                      },
                                    },
                                  })
                                }
                                placeholder={r.normalUpper}
                                className="w-20 rounded border border-gray-300 px-2 py-1 text-xs"
                              />
                            </td>
                            <td className="px-3 py-1.5">
                              <input
                                type="text"
                                value={current.right}
                                onChange={(e) =>
                                  setExam({
                                    rom: {
                                      ...exam.rom,
                                      [r.id]: {
                                        ...current,
                                        right: e.target.value,
                                      },
                                    },
                                  })
                                }
                                placeholder={r.normalUpper}
                                className="w-20 rounded border border-gray-300 px-2 py-1 text-xs"
                              />
                            </td>
                          </>
                        ) : (
                          <td className="px-3 py-1.5">
                            <input
                              type="text"
                              value={current[singleSideKey]}
                              onChange={(e) =>
                                setExam({
                                  rom: {
                                    ...exam.rom,
                                    [r.id]: {
                                      ...current,
                                      [singleSideKey]: e.target.value,
                                    },
                                  },
                                })
                              }
                              placeholder={r.normalUpper}
                              className="w-24 rounded border border-gray-300 px-2 py-1 text-xs"
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* 6. NEUROLOGY */}
          <SectionCard
            id="neurology"
            title="6. Neurology"
            normalLabel="Neurology Intact (5/5)"
            onNormal={handleNeurologyIntact}
          >
            <div className="space-y-4">
              {/* Sensory */}
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Sensory
                </h4>
                <div className="divide-y rounded-lg border">
                  {SENSORY_DERMATOMES.map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="text-xs">
                        <span className="font-bold text-gray-900">
                          {d.root}
                        </span>{" "}
                        – <span className="text-gray-700">{d.description}</span>
                      </div>
                      {isBilateral ? (
                        <div className="flex flex-wrap gap-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-gray-500">
                              L:
                            </span>
                            <SensorySelector
                              value={exam.sensory[d.id].left}
                              onChange={(val) =>
                                setExam({
                                  sensory: {
                                    ...exam.sensory,
                                    [d.id]: {
                                      ...exam.sensory[d.id],
                                      left: val,
                                    },
                                  },
                                })
                              }
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-gray-500">
                              R:
                            </span>
                            <SensorySelector
                              value={exam.sensory[d.id].right}
                              onChange={(val) =>
                                setExam({
                                  sensory: {
                                    ...exam.sensory,
                                    [d.id]: {
                                      ...exam.sensory[d.id],
                                      right: val,
                                    },
                                  },
                                })
                              }
                            />
                          </div>
                        </div>
                      ) : (
                        <SensorySelector
                          value={exam.sensory[d.id][singleSideKey]}
                          onChange={(val) =>
                            setExam({
                              sensory: {
                                ...exam.sensory,
                                [d.id]: {
                                  ...exam.sensory[d.id],
                                  [singleSideKey]: val,
                                },
                              },
                            })
                          }
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Motor */}
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Motor (MRC Power 0–5)
                </h4>
                <div className="divide-y rounded-lg border">
                  {MOTOR_MYOTOMES.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="text-xs">
                        <span className="font-bold text-gray-900">
                          {m.root}
                        </span>{" "}
                        – <span className="text-gray-700">{m.description}</span>
                      </div>
                      {isBilateral ? (
                        <div className="flex flex-wrap gap-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-gray-500">
                              L:
                            </span>
                            <MotorSelector
                              value={exam.motor[m.id].left}
                              onChange={(val) =>
                                setExam({
                                  motor: {
                                    ...exam.motor,
                                    [m.id]: {
                                      ...exam.motor[m.id],
                                      left: val,
                                    },
                                  },
                                })
                              }
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-gray-500">
                              R:
                            </span>
                            <MotorSelector
                              value={exam.motor[m.id].right}
                              onChange={(val) =>
                                setExam({
                                  motor: {
                                    ...exam.motor,
                                    [m.id]: {
                                      ...exam.motor[m.id],
                                      right: val,
                                    },
                                  },
                                })
                              }
                            />
                          </div>
                        </div>
                      ) : (
                        <MotorSelector
                          value={exam.motor[m.id][singleSideKey]}
                          onChange={(val) =>
                            setExam({
                              motor: {
                                ...exam.motor,
                                [m.id]: {
                                  ...exam.motor[m.id],
                                  [singleSideKey]: val,
                                },
                              },
                            })
                          }
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* 7. SPECIAL TESTS */}
          <SectionCard
            id="special-tests"
            title="7. Special Tests"
            normalLabel="All Negative (-)"
            onNormal={() => {
              const next = { ...exam.specialTests };
              for (const grp of SPECIAL_TEST_GROUPS) {
                for (const t of grp.tests) {
                  next[t.id] = {
                    ...(next[t.id] || { note: "" }),
                    left: "-",
                    right: "-",
                  };
                }
              }
              setExam({ specialTests: next });
            }}
          >
            <div className="space-y-4">
              {SPECIAL_TEST_GROUPS.map((grp) => (
                <div key={grp.group} className="rounded-lg border">
                  <div className="border-b bg-gray-50 px-3 py-2 text-xs font-bold uppercase tracking-wide text-gray-700">
                    {grp.group}
                  </div>
                  <div className="divide-y">
                    {grp.tests.map((t) => {
                      const entry = exam.specialTests[t.id] || {
                        left: "Not Done",
                        right: "Not Done",
                        note: "",
                      };
                      return (
                        <div
                          key={t.id}
                          className="flex flex-col gap-2 p-3 lg:flex-row lg:items-center lg:justify-between"
                        >
                          <span className="text-xs font-medium text-gray-800">
                            {t.label}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            {isBilateral ? (
                              <>
                                <div className="flex items-center gap-1">
                                  <span className="text-[11px] font-semibold text-gray-500">
                                    L:
                                  </span>
                                  <SpecialTestToggle
                                    value={entry.left}
                                    onChange={(val) =>
                                      setExam({
                                        specialTests: {
                                          ...exam.specialTests,
                                          [t.id]: { ...entry, left: val },
                                        },
                                      })
                                    }
                                  />
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-[11px] font-semibold text-gray-500">
                                    R:
                                  </span>
                                  <SpecialTestToggle
                                    value={entry.right}
                                    onChange={(val) =>
                                      setExam({
                                        specialTests: {
                                          ...exam.specialTests,
                                          [t.id]: { ...entry, right: val },
                                        },
                                      })
                                    }
                                  />
                                </div>
                              </>
                            ) : (
                              <SpecialTestToggle
                                value={entry[singleSideKey]}
                                onChange={(val) =>
                                  setExam({
                                    specialTests: {
                                      ...exam.specialTests,
                                      [t.id]: {
                                        ...entry,
                                        [singleSideKey]: val,
                                      },
                                    },
                                  })
                                }
                              />
                            )}
                            <input
                              type="text"
                              value={entry.note}
                              onChange={(e) =>
                                setExam({
                                  specialTests: {
                                    ...exam.specialTests,
                                    [t.id]: { ...entry, note: e.target.value },
                                  },
                                })
                              }
                              placeholder="Note..."
                              className="w-36 rounded border border-gray-300 px-2 py-1 text-xs"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* 8. DIAGNOSIS & CLINICAL PLAN */}
          <SectionCard id="diagnosis-plan" title="8. Diagnosis & Clinical Plan">
            <div className="space-y-4">
              {/* Provisional Diagnosis */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Provisional Diagnosis (Quick-Pick Chips + Free Text)
                </label>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {PROVISIONAL_DIAGNOSIS_CHIPS.map((chip) => {
                    const active = diagnosis.provisional
                      .toLowerCase()
                      .includes(chip.toLowerCase());
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleToggleProvisionalChip(chip)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={diagnosis.provisional}
                  onChange={(e) =>
                    setDiagnosis({ provisional: e.target.value })
                  }
                  placeholder="Enter provisional diagnosis..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Final Diagnosis */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-700">
                    Final Diagnosis
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDiagnosis({ final: diagnosis.provisional })
                    }
                    className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
                  >
                    Copy from Provisional
                  </button>
                </div>
                <input
                  type="text"
                  value={diagnosis.final}
                  onChange={(e) => setDiagnosis({ final: e.target.value })}
                  placeholder="Enter final diagnosis..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Plan / Notes */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Clinical Plan / Notes
                </label>
                <textarea
                  rows={2}
                  value={diagnosis.notes}
                  onChange={(e) => setDiagnosis({ notes: e.target.value })}
                  placeholder="Investigations, conservative trial, or planned surgical procedure..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Live Clinical Summary Box */}
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-gray-700">
                    Live Clinical Summary (EMR Ready)
                  </h4>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="flex items-center gap-1 rounded-lg bg-white border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "Copied!" : "Copy Text"}
                  </button>
                </div>
                <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-3 font-mono text-[11px] leading-relaxed text-gray-800 border">
                  {summaryText}
                </pre>
              </div>

              {/* Action Bar */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("consent")}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  Proceed to Surgical Consent
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Reusable UI Primitives                                            */
/* ------------------------------------------------------------------ */

function SectionCard({
  id,
  title,
  onNormal,
  normalLabel = "Normal",
  children,
}: {
  id: string;
  title: string;
  onNormal?: () => void;
  normalLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={`exam-sec-${id}`}
      className="scroll-mt-24 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between border-b pb-2.5">
        <h2 className="text-sm font-bold text-gray-900 sm:text-base">{title}</h2>
        {onNormal && (
          <button
            type="button"
            onClick={onNormal}
            className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {normalLabel}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function SubCard({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-lg border border-gray-200 bg-gray-50/50 p-3 ${className}`}>
      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-gray-700">
        {title}
      </h3>
      {children}
    </div>
  );
}

function MultiPillField({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-700">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onToggle(opt)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SinglePillField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-700">
        {label}
      </label>
      <div className="flex flex-wrap gap-1">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PulseSelector({
  value,
  onChange,
}: {
  value: PulseGrade;
  onChange: (v: PulseGrade) => void;
}) {
  const opts: PulseGrade[] = ["Normal", "Diminished", "Absent"];
  return (
    <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5">
      {opts.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
            value === opt
              ? opt === "Normal"
                ? "bg-emerald-600 text-white"
                : opt === "Diminished"
                  ? "bg-amber-500 text-white"
                  : "bg-red-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function SensorySelector({
  value,
  onChange,
}: {
  value: SensoryGrade;
  onChange: (v: SensoryGrade) => void;
}) {
  const opts: SensoryGrade[] = ["Intact", "Diminished", "Absent"];
  return (
    <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5">
      {opts.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
            value === opt
              ? opt === "Intact"
                ? "bg-emerald-600 text-white"
                : opt === "Diminished"
                  ? "bg-amber-500 text-white"
                  : "bg-red-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function MotorSelector({
  value,
  onChange,
}: {
  value: MotorPower;
  onChange: (v: MotorPower) => void;
}) {
  const levels: MotorPower[] = [0, 1, 2, 3, 4, 5];
  return (
    <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5">
      {levels.map((lvl) => (
        <button
          key={lvl}
          type="button"
          onClick={() => onChange(lvl)}
          className={`min-w-[28px] rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
            value === lvl
              ? lvl === 5
                ? "bg-emerald-600 text-white"
                : lvl >= 3
                  ? "bg-amber-500 text-white"
                  : "bg-red-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {lvl}
        </button>
      ))}
    </div>
  );
}

function SpecialTestToggle({
  value,
  onChange,
}: {
  value: SpecialTestResult;
  onChange: (v: SpecialTestResult) => void;
}) {
  const opts: SpecialTestResult[] = ["Not Done", "-", "+"];
  return (
    <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5">
      {opts.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
            value === opt
              ? opt === "+"
                ? "bg-red-600 text-white"
                : opt === "-"
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-700 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
