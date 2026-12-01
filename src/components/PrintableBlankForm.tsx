"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { getConsentContent } from "@/lib/consentData";
import { interpolateConsentText } from "@/lib/consentParser";
import Letterhead, { PrintFooter } from "./print/Letterhead";
import FormattedConsentText from "./consent/FormattedConsentText";

export interface BlankFormOptions {
  includeExam: boolean;
  includeDiabetic: boolean;
  includeVas: boolean;
  includeConsent: boolean;
}

function BlankLine({
  value,
  placeholder = "________________________",
}: {
  value?: string;
  placeholder?: string;
}) {
  if (value && value.trim()) {
    return <span className="font-semibold text-black">{value}</span>;
  }
  return (
    <span className="inline-block min-w-[110px] border-b border-gray-700 text-transparent select-none">
      {placeholder}
    </span>
  );
}

function Cb({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span className="inline-block h-2.5 w-2.5 border border-black" />
      <span>{label}</span>
    </span>
  );
}

export default function PrintableBlankForm({
  options,
}: {
  options: BlankFormOptions;
}) {
  const activeCase = useAppStore((s) => s.activeCase);
  const clinicProfile = useAppStore((s) => s.clinicProfile);
  const letterheadMode = useAppStore((s) => s.letterheadMode);
  const { patient, consents } = activeCase;

  const selectedConsents = useMemo(
    () => consents.filter((c) => c.consentTemplateId),
    [consents],
  );

  const ageSexStr =
    patient.age || patient.sex
      ? `${patient.age || "___"} / ${patient.sex || "___"}`
      : "";

  return (
    <div className="bg-white text-black text-[9.5px] leading-[1.25]">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 8mm 10mm;
          }
        }
        .hospital-form-table th,
        .hospital-form-table td {
          border: 1px solid #334155 !important;
        }
      `}</style>

      {options.includeExam && (
        <>
          {/* ==================== PAGE 1 ==================== */}
          <div className="print:break-after-page">
            <Letterhead forceMode={letterheadMode} bordered />

            <div className="border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-100 px-2 py-1">
                <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-900">
                  Foot &amp; Ankle Clinical Examination Sheet
                </h2>
                <span className="text-[8.5px] font-medium text-slate-700">
                  Page 1 of 2 &bull; Pen &amp; Paper Assessment Form
                </span>
              </div>

              {/* Patient Demographics Box */}
              <div className="border-b border-slate-800">
                <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                  Patient Details
                </div>
                <div className="grid grid-cols-3 gap-x-3 gap-y-1 p-1.5 text-[9px]">
              <div>
                <span className="font-semibold">Name: </span>
                <BlankLine value={patient.name} />
              </div>
              <div>
                <span className="font-semibold">Age / Sex: </span>
                <BlankLine value={ageSexStr} placeholder="____ / ____" />
              </div>
              <div>
                <span className="font-semibold">CR No: </span>
                <BlankLine value={patient.crNumber} placeholder="______________" />
              </div>
              <div>
                <span className="font-semibold">Phone: </span>
                <BlankLine value={patient.phone} placeholder="______________" />
              </div>
              <div>
                <span className="font-semibold">Side: </span>
                {patient.side ? (
                  <span className="font-semibold">{patient.side}</span>
                ) : (
                  <span className="inline-flex gap-2">
                    <Cb label="L" /> <Cb label="R" /> <Cb label="B/L" />
                  </span>
                )}
              </div>
              <div>
                <span className="font-semibold">Date: </span>
                <BlankLine value={patient.date} placeholder="____/____/____" />
              </div>
              </div>
            </div>

            {/* 1. Footwear & Gait */}
            <div className="border-b border-slate-800">
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                1. Footwear &amp; Gait
              </div>
              <div className="space-y-1 p-1.5 text-[8.5px]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="font-semibold">Modifications:</span>
                  <Cb label="Shoe Raise" />
                  <Cb label="Heel Raise" />
                  <Cb label="Insoles" />
                  <Cb label="Flat Borders" />
                  <Cb label="Wedges" />
                  <span>
                    <Cb label="Others:" /> ____________
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="font-semibold">Wear Patterns:</span>
                  <Cb label="Medial" />
                  <Cb label="Lateral" />
                  <Cb label="Heel" />
                  <Cb label="Anterior" />
                  <span>
                    <Cb label="Others:" /> ____________
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="font-semibold">Walking Aids:</span>
                  <Cb label="None" />
                  <Cb label="Walker" />
                  <Cb label="Crutches" />
                  <Cb label="Cane" />
                  <span>
                    <Cb label="Others:" /> ____________
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="font-semibold">Orthotics:</span>
                  <Cb label="None" />
                  <Cb label="AFO" />
                  <Cb label="KAFO" />
                  <Cb label="CAM Boot" />
                  <Cb label="FRO" />
                  <Cb label="Soft Braces" />
                  <span>
                    <Cb label="Others:" /> ____________
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="font-semibold">Gait Pattern:</span>
                  <Cb label="Normal" />
                  <Cb label="Antalgic" />
                  <Cb label="Short Limb" />
                  <Cb label="High Steppage" />
                  <Cb label="Broad Based" />
                  <span>
                    <Cb label="Others:" /> ____________
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-0.5">
                  <span>
                    <span className="font-semibold">FPA:</span> ____°
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold">Rocker:</span>
                    <Cb label="1" /> <Cb label="2" /> <Cb label="3" />
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold">Stance:</span>
                    <Cb label="Normal" /> <Cb label="Collapsed" />{" "}
                    <Cb label="High" />
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold">Lift-off:</span>
                    <Cb label="Inversion" /> <Cb label="Arches" />{" "}
                    <Cb label="Supination" />
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold">WB Border:</span>
                    <Cb label="Medial" /> <Cb label="Equal" />{" "}
                    <Cb label="Lateral" />
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Standing Inspection */}
            <div className="border-b border-slate-800">
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                2. Standing Inspection
              </div>
              <div className="p-1.5">
              <div className="space-y-1 text-[9px]">
                <div>
                  <span className="font-semibold">General:</span> ASIS/Patella/MM{" "}
                  <Cb label="Level" /> <Cb label="Asymmetric" /> | McKenzie{" "}
                  <Cb label="−" /> <Cb label="+" /> | Exostosis{" "}
                  <Cb label="Abs" /> <Cb label="Pres" /> (Site: ____________) |
                  Local: <Cb label="Swelling" /> <Cb label="Scar" />{" "}
                  <Cb label="Sinus" /> <Cb label="Erythema" />{" "}
                  <Cb label="Edema" />
                </div>
                <div>
                  <span className="font-semibold">From Front:</span> MM/LM{" "}
                  <Cb label="Normal" /> <Cb label="Altered" /> | FF-HF{" "}
                  <Cb label="Neutral" /> <Cb label="Add" /> <Cb label="Abd" /> |
                  Ray/Toe: <Cb label="H.Varus" /> <Cb label="H.Valgus" />{" "}
                  <Cb label="Claw" /> <Cb label="Mallet" /> <Cb label="Hammer" />{" "}
                  <Cb label="Syn" /> <Cb label="Poly" /> (Toes: _____{" "}
                  <Cb label="Flex" /> <Cb label="Rigid" />) |{" "}
                  <Cb label="Others:" /> ________
                </div>
                <div>
                  <span className="font-semibold">From Side:</span> Arch{" "}
                  <Cb label="Normal" /> <Cb label="Exagg" />{" "}
                  <Cb label="Flat" /> | HV Bunion <Cb label="Abs" />{" "}
                  <Cb label="Pres" /> | Sagittal: ________________________
                </div>
                <div>
                  <span className="font-semibold">From Back:</span> Heel{" "}
                  <Cb label="Neutral" /> <Cb label="Varus" />{" "}
                  <Cb label="Valgus" /> | Heel Rise <Cb label="Normal" />{" "}
                  <Cb label="Weak" /> <Cb label="Unable" /> | Coleman{" "}
                  <Cb label="ND" /> <Cb label="Flex" /> <Cb label="Rigid" /> |
                  Too Many Toes <Cb label="−" /> <Cb label="+" />
                </div>
                <div className="pt-0.5">
                  <span className="font-semibold">From Below (Plantar):</span>
                  <div className="mt-0.5 grid grid-cols-3 gap-2">
                    <div>
                      <span className="font-medium">Callosities:</span>{" "}
                      <Cb label="Abs" /> <Cb label="Pres" /> — Loc: ____________
                    </div>
                    <div>
                      <span className="font-medium">Trophic Ulcers:</span>{" "}
                      <Cb label="Abs" /> <Cb label="Pres" /> — Loc: ____________
                    </div>
                    <div>
                      <span className="font-medium">Web Space Fungal:</span>{" "}
                      <Cb label="Abs" /> <Cb label="Pres" /> — Loc: ____________
                    </div>
                  </div>
                </div>
              </div>
            </div>

            </div>

            {/* 3. Palpation & Vascular */}
            <div className="border-b border-slate-800">
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                3. Palpation &amp; Pulses
              </div>
              <div className="p-1.5">
              <div className="mb-1 flex flex-wrap items-center gap-x-3 text-[9px]">
                <span>
                  <span className="font-semibold">Temp Rise:</span>{" "}
                  <Cb label="Abs" /> <Cb label="Pres" />
                </span>
                <span>
                  <span className="font-semibold">Tenderness:</span>{" "}
                  <Cb label="None" /> <Cb label="MM" /> <Cb label="LM" />{" "}
                  <Cb label="Joint Line" /> <Cb label="TA" /> (____________)
                </span>
                <span>
                  <span className="font-semibold">Nodules:</span>{" "}
                  <Cb label="Abs" /> <Cb label="Pres" />
                </span>
              </div>
              <table className="w-full border-collapse border border-black text-[8.5px]">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Pulse
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Left
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Right
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Details / Remarks
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {["ATA", "PTA", "DPA"].map((p) => (
                    <tr key={p}>
                      <td className="border border-black px-1.5 py-0.5 font-semibold">
                        {p}
                      </td>
                      <td className="border border-black px-1.5 py-0.5">
                        <div className="flex gap-2">
                          <Cb label="N" /> <Cb label="Dim" /> <Cb label="Abs" />
                        </div>
                      </td>
                      <td className="border border-black px-1.5 py-0.5">
                        <div className="flex gap-2">
                          <Cb label="N" /> <Cb label="Dim" /> <Cb label="Abs" />
                        </div>
                      </td>
                      <td className="border border-black px-1.5 py-0.5"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>

            {/* 4. Deformity */}
            <div>
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                4. Deformity
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 p-1.5 text-[8.5px]">
                <span>
                  <span className="font-semibold">Equinus:</span> ____°
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold">Silfverskiöld:</span>
                  <Cb label="Neg" /> <Cb label="Gastroc" />{" "}
                  <Cb label="Combined" />
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold">Standing Heel:</span>
                  <Cb label="N" /> <Cb label="Varus" /> <Cb label="Valgus" />
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold">Prone Heel:</span>
                  <Cb label="N" /> <Cb label="Varus" /> <Cb label="Valgus" />
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold">Arch:</span>
                  <Cb label="N" /> <Cb label="Cavus" /> <Cb label="Planus" />
                </span>
              </div>
            </div>
            </div>

            <PrintFooter
              patientName={patient.name}
              crNumber={patient.crNumber}
              date={patient.date}
            />
          </div>

          {/* ==================== PAGE 2 ==================== */}
          <div className="print:break-before-page">
            {/* Subtle 12mm top margin / running patient strip for Page 2 */}
            <div className="mb-1.5 flex min-h-[12mm] items-end justify-between border-b border-slate-800 pb-1 text-[8.5px] text-slate-700">
              <div className="flex flex-wrap gap-x-4">
                <span>
                  <strong className="text-slate-900">Name:</strong>{" "}
                  {patient.name || "________________________"}
                </span>
                <span>
                  <strong className="text-slate-900">CR No:</strong>{" "}
                  {patient.crNumber || "______________"}
                </span>
                <span>
                  <strong className="text-slate-900">Date:</strong>{" "}
                  {patient.date || "____/____/____"}
                </span>
              </div>
              <span className="font-semibold text-slate-900">
                Page 2 of 2
              </span>
            </div>

            <div className="border border-slate-800">
            {/* 5. Movements (ROM) */}
            <div className="border-b border-slate-800">
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                5. Movements (Range of Motion)
              </div>
              <div className="p-1.5">
              <table className="hospital-form-table w-full border-collapse border border-slate-800 text-[8.5px]">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Joint
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Movement
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Normal
                    </th>
                    <th className="w-14 border border-black px-1.5 py-0.5 text-center">
                      L (°)
                    </th>
                    <th className="w-14 border border-black px-1.5 py-0.5 text-center">
                      R (°)
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Remarks
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Ankle", "Dorsiflexion", "0–20°"],
                    ["Ankle", "Plantarflexion", "0–50°"],
                    ["Subtalar", "Inversion", "0–30°"],
                    ["Subtalar", "Eversion", "0–15°"],
                    ["Midtarsal", "Adduction / Abduction", "0–20° / 0–10°"],
                    ["1st MTP", "Dorsiflexion / Plantarflexion", "0–70° / 0–45°"],
                  ].map(([joint, mov, norm]) => (
                    <tr key={`${joint}-${mov}`}>
                      <td className="border border-black px-1.5 py-0.5 font-semibold">
                        {joint}
                      </td>
                      <td className="border border-black px-1.5 py-0.5">
                        {mov}
                      </td>
                      <td className="border border-black px-1.5 py-0.5 text-gray-600">
                        {norm}
                      </td>
                      <td className="border border-black px-1.5 py-0.5"></td>
                      <td className="border border-black px-1.5 py-0.5"></td>
                      <td className="border border-black px-1.5 py-0.5"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>

            {/* 6. Neurology */}
            <div className="border-b border-slate-800">
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                6. Neurology (L4 / L5 / S1)
              </div>
              <div className="p-1.5">
              <table className="hospital-form-table w-full border-collapse border border-slate-800 text-[8.5px]">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Root
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Sensory (Intact / Dim / Abs)
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Motor Power
                    </th>
                    <th className="border border-black px-1.5 py-0.5 text-left">
                      Remarks
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["L4", "Medial Foot / Tibialis Anterior"],
                    ["L5", "1st Web Space / EHL"],
                    ["S1", "Lateral Foot / Peronei & Gastroc"],
                  ].map(([root, desc]) => (
                    <tr key={root}>
                      <td className="border border-black px-1.5 py-0.5 font-semibold">
                        {root} ({desc})
                      </td>
                      <td className="border border-black px-1.5 py-0.5">
                        <div className="flex gap-2">
                          <Cb label="Intact" /> <Cb label="Dim" />{" "}
                          <Cb label="Abs" />
                        </div>
                      </td>
                      <td className="border border-black px-1.5 py-0.5">
                        L: ___/5 &nbsp;&nbsp; R: ___/5
                      </td>
                      <td className="border border-black px-1.5 py-0.5"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            </div>

            {/* 7. Special Tests */}
            <div className="border-b border-slate-800">
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                7. Special Tests
              </div>
              <div className="p-1.5">
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    group: "Ankle Instability",
                    tests: ["Anterior Drawer", "Talar Tilt", "Squeeze Test"],
                  },
                  {
                    group: "Tendo-Achilles",
                    tests: ["Thompson / Simmonds", "Matles Test", "Palpable Gap"],
                  },
                  {
                    group: "PTTD",
                    tests: [
                      "Single Heel Rise",
                      "Double Heel Rise",
                      "Too Many Toes",
                    ],
                  },
                  {
                    group: "Tarsal Tunnel",
                    tests: ["Tinel Sign", "Dorsiflexion-Eversion Test"],
                  },
                ].map((g) => (
                  <table
                    key={g.group}
                    className="w-full border-collapse border border-black text-[8px]"
                  >
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-black px-1 py-0.5 text-left">
                          {g.group}
                        </th>
                        <th className="border border-black px-1 py-0.5 text-left">
                          Result
                        </th>
                        <th className="border border-black px-1 py-0.5 text-left">
                          Details
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.tests.map((t) => (
                        <tr key={t}>
                          <td className="border border-black px-1 py-0.5 font-medium">
                            {t}
                          </td>
                          <td className="border border-black px-1 py-0.5">
                            <div className="flex gap-1.5">
                              <Cb label="−" /> <Cb label="+" />{" "}
                              <Cb label="ND" />
                            </div>
                          </td>
                          <td className="border border-black px-1 py-0.5"></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
              </div>
            </div>

            {/* Optional Diabetic Foot / Ulcer Box */}
            {options.includeDiabetic && (
              <div className="mb-2 border border-black p-1.5 text-[9px]">
                <div className="mb-1 border-b border-gray-400 pb-0.5 text-[10px] font-bold uppercase">
                  Diabetic Foot / Ulcer Assessment
                </div>
                <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                  <div>Site: ______________</div>
                  <div>Size (L×W×D): __________</div>
                  <div>Base: ______________</div>
                  <div>
                    PTB: <Cb label="−" /> <Cb label="+" />
                  </div>
                  <div>Wagner Grade: ______</div>
                  <div>UT Stage: __________</div>
                  <div>Monofilament: ______/10</div>
                  <div>ABI: _______________</div>
                </div>
              </div>
            )}

            {/* Optional VAS Pain Scale */}
            {options.includeVas && (
              <div className="mb-2 border border-black p-1.5 text-[9px]">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase">
                    VAS Pain Scale (Circle One)
                  </span>
                  <span className="text-[8px] text-gray-600">
                    0 = No Pain &nbsp;|&nbsp; 10 = Worst Imaginable Pain
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <span
                      key={n}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-black text-[9px] font-bold"
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}

            </div>

            {/* 8. Diagnosis & Sign-Off */}
            <div>
              <div className="border-b border-slate-800 bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-900">
                8. Diagnosis &amp; Sign-Off
              </div>
              <div className="space-y-1.5 p-1.5 text-[8.5px]">
                <div>
                  <span className="font-semibold">Provisional Diagnosis:</span>
                  <div className="mt-2 border-b border-gray-500" />
                  <div className="mt-3 border-b border-gray-500" />
                  <div className="mt-3 border-b border-gray-500" />
                </div>
                <div>
                  <span className="font-semibold">Final Diagnosis:</span>
                  <div className="mt-2 border-b border-gray-500" />
                  <div className="mt-3 border-b border-gray-500" />
                  <div className="mt-3 border-b border-gray-500" />
                </div>
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div className="col-span-2 min-h-[55px] border border-gray-500 p-1">
                    <span className="font-semibold">Plan / Advice:</span>
                  </div>
                  <div className="flex min-h-[55px] flex-col justify-between border border-gray-500 p-1 text-center">
                    <span className="font-semibold">
                      Doctor Signature &amp; Stamp
                    </span>
                    <span className="text-[8px] text-gray-500">
                      {clinicProfile?.doctorName
                        ? `Dr. ${clinicProfile.doctorName}`
                        : "________________________"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            </div>

            <PrintFooter
              patientName={patient.name}
              crNumber={patient.crNumber}
              date={patient.date}
            />
          </div>
        </>
      )}

      {/* ==================== OPTIONAL CONSENT FORMS (PEN SIGNATURE) ==================== */}
      {options.includeConsent &&
        selectedConsents.map((consent) => {
          const proc = getConsentContent(
            consent.consentTemplateId,
            consent.language || "en",
          );
          if (!proc) return null;
          const effectivePatient = {
            ...patient,
            side: consent.side || patient.side,
          };

          return (
            <div key={consent.id} className="print:break-before-page">
              <Letterhead />
              <div className="mb-2 border-b border-black pb-1 text-center">
                <h2 className="text-sm font-bold uppercase">
                  Surgical Consent: {proc.procedureName}
                </h2>
                <p className="text-[9px] text-gray-700">
                  Patient: {patient.name || "________________"} | Age/Sex:{" "}
                  {ageSexStr || "________"} | CR No:{" "}
                  {patient.crNumber || "____________"} | Side:{" "}
                  {effectivePatient.side || "______"} | Date:{" "}
                  {patient.date || "____/____/____"}
                </p>
              </div>

              <div className="space-y-2 text-[10px] leading-snug">
                {proc.bodySections.map((sec, idx) => (
                  <div key={idx}>
                    {sec.title && (
                      <h3 className="font-bold text-black">{sec.title}</h3>
                    )}
                    {sec.blocks.map((blk, bIdx) => (
                      <FormattedConsentText
                        key={bIdx}
                        text={interpolateConsentText(blk.text ?? "", {
                          patient: effectivePatient,
                          clinicProfile,
                          consent,
                        })}
                      />
                    ))}
                  </div>
                ))}
              </div>

              {/* Blank Pen-Signature Boxes */}
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-black pt-3 text-[9px]">
                <div className="flex min-h-[60px] flex-col justify-between border border-black p-1.5">
                  <span className="font-bold">Patient / Guardian Signature</span>
                  <span>Name: {patient.name || "________________"}</span>
                  <span>Date: ____/____/____</span>
                </div>
                <div className="flex min-h-[60px] flex-col justify-between border border-black p-1.5">
                  <span className="font-bold">Surgeon Signature</span>
                  <span>
                    Dr.{" "}
                    {clinicProfile?.doctorName || "________________________"}
                  </span>
                  <span>Date: ____/____/____</span>
                </div>
                <div className="flex min-h-[60px] flex-col justify-between border border-black p-1.5">
                  <span className="font-bold">Witness Signature</span>
                  <span>Name: ________________________</span>
                  <span>Date: ____/____/____</span>
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
}
