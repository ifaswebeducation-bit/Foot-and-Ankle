import { showsBothSides, sideText } from "@/lib/side";
import type {
  ActiveCase,
  FootAnkleExamState,
  Side,
  SiteFindingDetail,
  ToeDeformityDetail,
} from "./types";
import {
  ROM_DEFINITIONS,
  SENSORY_DERMATOMES,
  MOTOR_MYOTOMES,
  SPECIAL_TEST_GROUPS,
  computeIfasSummary,
} from "@/data/footAnkleExamSchema";
import { getConsentByIdOrName } from "./consentData";

function formatSideVal<T extends string | number>(
  side: Side,
  val: { left: T; right: T },
): string {
  if (showsBothSides(side)) return `L: ${val.left} | R: ${val.right}`;
  if (side === "Left") return `${val.left}`;
  return `${val.right}`;
}

function formatToeDetail(
  name: string,
  detail?: ToeDeformityDetail,
): string {
  if (!detail) return name;
  const parts: string[] = [];
  if (detail.toes.length > 0) {
    parts.push(`Toes ${detail.toes.join(", ")}`);
  }
  if (detail.flexibility) {
    parts.push(detail.flexibility);
  }
  const suffix = parts.length > 0 ? ` (${parts.join(", ")})` : "";
  const note = detail.note?.trim() ? ` — ${detail.note.trim()}` : "";
  return `${name}${suffix}${note}`;
}

function formatSiteDetail(
  name: string,
  detail?: SiteFindingDetail,
  fallbackNote?: string,
): string {
  const zones = detail?.zones?.length ? detail.zones.join(", ") : "";
  const note = detail?.note?.trim() || fallbackNote?.trim() || "";
  const combined = [zones, note].filter(Boolean).join(" — ");
  return combined ? `${name}: ${combined}` : name;
}

export function generateClinicalSummary(activeCase: ActiveCase): string {
  const { patient, exam, modules, diagnosis } = activeCase;
  const side = patient.side;
  const lines: string[] = [];

  lines.push("FOOT & ANKLE CLINICAL EXAMINATION");
  lines.push(
    `Patient: ${patient.name || "—"} | Age/Sex: ${patient.age || "—"}/${patient.sex || "—"} | CR No: ${patient.crNumber || "—"}`,
  );
  lines.push(`Side: ${sideText(side)} | Date: ${patient.date || "—"}`);
  lines.push("");

  const formatListWithOthers = (items: string[], othersText?: string) =>
    items
      .map((item) =>
        item === "Others" && othersText?.trim()
          ? `Others: ${othersText.trim()}`
          : item,
      )
      .join(", ");

  // 1. Footwear & Gait
  lines.push("1. FOOTWEAR & GAIT:");
  if (exam.footwearModifications.length > 0) {
    lines.push(
      `  Modifications: ${formatListWithOthers(exam.footwearModifications, exam.othersNotes?.footwearModifications)}`,
    );
  }
  if (exam.wearPatterns.length > 0) {
    lines.push(
      `  Wear Patterns: ${formatListWithOthers(exam.wearPatterns, exam.othersNotes?.wearPatterns)}`,
    );
  }
  lines.push(
    `  Walking Aids: ${formatListWithOthers(exam.walkingAids, exam.othersNotes?.walkingAids) || "None"}`,
  );
  lines.push(
    `  Orthotics: ${formatListWithOthers(exam.orthotics, exam.othersNotes?.orthotics) || "None"}`,
  );
  const gaitStr =
    exam.gaitPattern === "Others" && exam.othersNotes?.gaitPattern?.trim()
      ? `Others: ${exam.othersNotes.gaitPattern.trim()}`
      : exam.gaitPattern;
  lines.push(
    `  Gait: ${gaitStr}${exam.gaitNote ? ` (${exam.gaitNote})` : ""}`,
  );
  if (exam.footProgressionAngle) {
    lines.push(`  Foot Progression Angle: ${exam.footProgressionAngle}°`);
  }
  lines.push(
    `  Heel Strike: ${exam.heelStrikeRocker} | Stance Arches: ${exam.stanceArches} | WB Border: ${exam.weightBearingBorder}`,
  );
  if (exam.liftOff.length > 0) {
    lines.push(`  Lift Off: ${exam.liftOff.join(", ")}`);
  }

  // 2. Standing Inspection
  lines.push("");
  lines.push("2. STANDING INSPECTION:");
  const exostosisStr =
    exam.exostosis === "Present"
      ? formatSiteDetail(
          "Present",
          exam.siteDetails?.["Exostosis"],
          exam.exostosisSite,
        )
      : "Absent";
  lines.push(
    `  General: B/L ASIS/Patella/MM ${exam.asisPatellaMmLevel}${exam.asisPatellaMmNote ? ` (${exam.asisPatellaMmNote})` : ""}; McKenzie Sign: ${exam.mckenzieSign}; Attitude: ${exam.attitudeOfLimb || "—"}; Exostosis: ${exostosisStr}`,
  );
  if (exam.localFindings.length > 0) {
    const detailedFindings = exam.localFindings.map((f) =>
      formatSiteDetail(f, exam.siteDetails?.[f]),
    );
    lines.push(`  Local Findings: ${detailedFindings.join("; ")}`);
  }

  const detailedToeDeformities = exam.rayToeDeformities.map((d) =>
    d === "Others" && exam.othersNotes?.rayToeDeformities?.trim()
      ? `Others: ${exam.othersNotes.rayToeDeformities.trim()}`
      : formatToeDetail(d, exam.toeDetails?.[d]),
  );
  lines.push(
    `  From Front: MM/LM Relation ${exam.mmLmRelation}${exam.mmLmNote ? ` (${exam.mmLmNote})` : ""}; Forefoot-Hindfoot: ${exam.forefootHindfootAlignment}${detailedToeDeformities.length > 0 ? `; Deformities: ${detailedToeDeformities.join("; ")}` : ""}`,
  );
  lines.push(
    `  From Side: Longitudinal Arches ${exam.longitudinalArchesSide}; Sagittal Deformities: ${exam.sagittalPlaneDeformities || "None"}; HV Bunion: ${exam.halluxValgusBunion}`,
  );
  lines.push(
    `  From Back: Heel ${exam.heelAlignmentBack}; Heel Rise: ${exam.heelRiseTest}; Coleman Block: ${exam.colemanBlockTest}; Too Many Toes: ${exam.tooManyToesSignBack}`,
  );
  const callositiesStr =
    exam.callosities === "Present"
      ? formatSiteDetail(
          "Present",
          exam.siteDetails?.["Callosities"],
          exam.callositiesSite,
        )
      : "Absent";
  const ulcersStr =
    exam.trophicUlcers === "Present"
      ? formatSiteDetail(
          "Present",
          exam.siteDetails?.["Trophic Ulcers"],
          exam.trophicUlcersSite,
        )
      : "Absent";
  const webSpaceStr =
    exam.webSpaceFungal === "Present"
      ? formatSiteDetail(
          "Present",
          exam.siteDetails?.["Web Space Fungal Infections"],
        )
      : "Absent";
  lines.push(
    `  From Below: Callosities ${callositiesStr}; Trophic Ulcers ${ulcersStr}; Web Space Fungal: ${webSpaceStr}`,
  );

  // 3. Palpation & Vascular
  lines.push("");
  lines.push("3. PALPATION & VASCULAR:");
  const tempRemark = exam.palpationRemarks?.localTempRise?.trim();
  const tendernessDetail = exam.tendernessLandmarks.some((l) => l !== "None")
    ? formatSiteDetail(
        exam.tendernessLandmarks.join(", "),
        exam.siteDetails?.["Tenderness"],
        exam.tendernessNote,
      )
    : exam.tendernessLandmarks.join(", ") || "None";
  const tendernessRemark = exam.palpationRemarks?.tenderness?.trim();
  lines.push(
    `  Local Temp Rise: ${exam.localTempRise}${tempRemark ? ` [${tempRemark}]` : ""} | Tenderness: ${tendernessDetail}${tendernessRemark ? ` [${tendernessRemark}]` : ""}`,
  );
  const nodulesStr =
    exam.nodulesSwelling === "Present"
      ? formatSiteDetail(
          "Present",
          exam.siteDetails?.["Nodules/Swelling"],
          exam.nodulesNote,
        )
      : "Absent";
  const nodulesRemark = exam.palpationRemarks?.nodulesSwelling?.trim();
  lines.push(
    `  Nodules/Swelling: ${nodulesStr}${nodulesRemark ? ` [${nodulesRemark}]` : ""}`,
  );
  const pulsePart = (key: "ata" | "pta" | "dpa", label: string) => {
    const r = exam.palpationRemarks?.[key]?.trim();
    return `${label} (${formatSideVal(side, exam.pulses[key])}${r ? `; ${r}` : ""})`;
  };
  lines.push(
    `  Pulses: ${pulsePart("ata", "ATA")}, ${pulsePart("pta", "PTA")}, ${pulsePart("dpa", "DPA")}${exam.pulsesComparable ? " [Comparable with contralateral side]" : ""}`,
  );

  // 4. Deformity
  lines.push("");
  lines.push("4. DEFORMITY:");
  const defR = exam.deformityRemarks || {
    equinus: "",
    silfverskiold: "",
    heelStanding: "",
    heelProne: "",
    archDeformity: "",
  };
  lines.push(
    `  Equinus Angle: ${exam.equinusAngle || "0"}°${defR.equinus ? ` [${defR.equinus}]` : ""} | Silfverskiöld: ${exam.silfverskioldTest}${defR.silfverskiold ? ` [${defR.silfverskiold}]` : ""}`,
  );
  lines.push(
    `  Heel Standing: ${exam.heelStanding}${defR.heelStanding ? ` [${defR.heelStanding}]` : ""} | Heel Prone: ${exam.heelProne}${defR.heelProne ? ` [${defR.heelProne}]` : ""} | Arch: ${exam.archDeformity}${defR.archDeformity ? ` [${defR.archDeformity}]` : ""}`,
  );

  // 5. Movements (ROM)
  const romEntries = ROM_DEFINITIONS.map((r) => {
    const val = exam.rom[r.id];
    const remark = exam.romRemarks?.[r.id]?.trim();
    if (!val) return null;
    const hasVal =
      showsBothSides(side)
        ? val.left || val.right
        : side === "Left"
          ? val.left
          : val.right;
    if (!hasVal && !remark) return null;
    return `${r.joint} ${r.movement}: ${formatSideVal(side, {
      left: val.left || "—",
      right: val.right || "—",
    })}${remark ? ` [${remark}]` : ""}`;
  }).filter(Boolean);

  if (romEntries.length > 0) {
    lines.push("");
    lines.push("5. MOVEMENTS (ROM):");
    for (const entry of romEntries) {
      lines.push(`  ${entry}`);
    }
  }

  // 6. Neurology
  lines.push("");
  lines.push("6. NEUROLOGY:");
  const sensoryStr = SENSORY_DERMATOMES.map((d) => {
    const r = exam.sensoryRemarks?.[d.id]?.trim();
    return `${d.root}: ${formatSideVal(side, exam.sensory[d.id])}${r ? ` [${r}]` : ""}`;
  }).join(" | ");
  const motorStr = MOTOR_MYOTOMES.map((m) => {
    const r = exam.motorRemarks?.[m.id]?.trim();
    return `${m.root}: ${formatSideVal(side, exam.motor[m.id])}/5${r ? ` [${r}]` : ""}`;
  }).join(" | ");
  lines.push(`  Sensory: ${sensoryStr}`);
  lines.push(`  Motor: ${motorStr}`);

  // 7. Special Tests
  const performedTests: string[] = [];
  for (const grp of SPECIAL_TEST_GROUPS) {
    for (const t of grp.tests) {
      const entry = exam.specialTests[t.id];
      if (!entry) continue;
      const relevant =
        showsBothSides(side)
          ? entry.left !== "Not Done" || entry.right !== "Not Done"
          : side === "Left"
            ? entry.left !== "Not Done"
            : entry.right !== "Not Done";
      if (relevant || entry.note?.trim()) {
        performedTests.push(
          `  ${t.label}: ${formatSideVal(side, { left: entry.left, right: entry.right })}${entry.note ? ` [${entry.note}]` : ""}`,
        );
      }
    }
  }
  if (performedTests.length > 0) {
    lines.push("");
    lines.push("7. SPECIAL TESTS:");
    lines.push(...performedTests);
  }

  // PATHOLOGY ADD-ON MODULES
  if (modules?.diabeticFoot?.enabled) {
    const df = modules.diabeticFoot;
    lines.push("");
    lines.push("ADD-ON MODULE A: DIABETIC FOOT & ULCER ASSESSMENT:");
    if (df.ulcers.length > 0) {
      df.ulcers.forEach((u, idx) => {
        const siteStr = [...u.sites, u.customSite].filter(Boolean).join(", ") || "Unspecified site";
        const dimStr =
          u.lengthCm || u.widthCm || u.depthCm
            ? `${u.lengthCm || "—"} × ${u.widthCm || "—"} × ${u.depthCm || "—"} cm`
            : "—";
        const utStr =
          u.utGrade || u.utStage ? `UT ${u.utGrade || "—"}${u.utStage || ""}` : "—";
        lines.push(
          `  Ulcer #${idx + 1} (${sideText(u.side)}): ${siteStr} | Size: ${dimStr} | Base: ${u.woundBase || "—"} | PTB: ${u.probeToBone} | Wagner: ${u.wagnerGrade || "—"} | ${utStr}${u.infectionSigns.length > 0 ? ` | Infection: ${u.infectionSigns.join(", ")}` : ""}`,
        );
      });
    } else {
      lines.push("  Ulcers: None logged");
    }
    lines.push(
      `  10g Monofilament: ${df.monofilament || "—"}${df.monofilamentNote ? ` (${df.monofilamentNote})` : ""} | Vibration/VPT: ${df.vibration || "—"}${df.vptVolts ? ` (${df.vptVolts} V)` : ""}`,
    );
    lines.push(
      `  Vascular: ABI ${df.abi || "—"} | Toe Pressure: ${df.toePressureMmHg ? `${df.toePressureMmHg} mmHg` : "—"} | Cap Refill: ${df.capillaryRefill || "—"}`,
    );
    if (df.charcotFlags.length > 0) {
      lines.push(`  Charcot Flags: ${df.charcotFlags.join(", ")}`);
    }
  }

  if (modules?.trauma?.enabled) {
    const tr = modules.trauma;
    lines.push("");
    lines.push("ADD-ON MODULE B: TRAUMA / FRACTURE ASSESSMENT:");
    lines.push(
      `  Mechanism: ${tr.mechanism || "—"} | Injury Date/Time: ${tr.injuryDateTime || "—"}`,
    );
    const softTissue =
      tr.softTissueType === "Closed"
        ? `Closed (Tscherne Grade ${tr.tscherneGrade || "—"})`
        : tr.softTissueType === "Open"
          ? `Open (Gustilo-Anderson ${tr.gustiloGrade || "—"})`
          : "—";
    lines.push(
      `  Soft Tissue: ${softTissue} | Wrinkle Sign: ${tr.wrinkleSign} | Blisters: ${tr.fractureBlisters}${tr.tenseSwelling ? " | Tense Swelling" : ""}`,
    );
    lines.push(
      `  Compartment Screen: ${tr.compartmentStatus || "—"} | Immobilization: ${tr.immobilization}`,
    );
    lines.push(
      `  Neurovascular: Pre-reduction ${tr.nvPreReduction}, Post-reduction ${tr.nvPostReduction}${tr.nvDetails ? ` (${tr.nvDetails})` : ""}`,
    );
  }

  if (modules?.scores?.enabled) {
    const sc = modules.scores;
    lines.push("");
    lines.push("ADD-ON MODULE C: CLINICAL SCORES (VAS & IFAS):");
    if (showsBothSides(side)) {
      const leftIfas = computeIfasSummary(sc.ifas.left.answers);
      const rightIfas = computeIfasSummary(sc.ifas.right.answers);
      lines.push(
        `  VAS Pain (0–10): Left = ${sc.vas.left ?? "—"} | Right = ${sc.vas.right ?? "—"}`,
      );
      lines.push(
        `  IFAS Score: Left = ${leftIfas.ifasScore}/100 (Raw ${leftIfas.rawScore}/68, ${leftIfas.answeredCount}/17 answered) | Right = ${rightIfas.ifasScore}/100 (Raw ${rightIfas.rawScore}/68, ${rightIfas.answeredCount}/17 answered)`,
      );
    } else {
      const sk = side === "Left" ? "left" : "right";
      const ifasSum = computeIfasSummary(sc.ifas[sk].answers);
      lines.push(`  VAS Pain (0–10): ${sc.vas[sk] ?? "—"}`);
      lines.push(
        `  IFAS Score: ${ifasSum.ifasScore}/100 (Raw ${ifasSum.rawScore}/68, ${ifasSum.answeredCount}/17 answered)`,
      );
    }
  }

  // 8. Diagnosis & Plan
  lines.push("");
  lines.push("8. DIAGNOSIS & PLAN:");
  if (diagnosis.provisionalList.length > 0) {
    lines.push("  Provisional Diagnoses:");
    diagnosis.provisionalList.forEach((d, idx) => {
      lines.push(
        `    ${idx + 1}. ${d.text || "—"} (${sideText(d.side)})${d.notes ? ` — ${d.notes}` : ""}`,
      );
    });
  } else {
    lines.push("  Provisional Diagnoses: —");
  }
  if (diagnosis.finalList.length > 0) {
    lines.push("  Final Diagnoses:");
    diagnosis.finalList.forEach((d, idx) => {
      lines.push(
        `    ${idx + 1}. ${d.text || "—"} (${sideText(d.side)})${d.notes ? ` — ${d.notes}` : ""}`,
      );
    });
  } else {
    lines.push("  Final Diagnoses: —");
  }
  if (diagnosis.notes.trim()) {
    lines.push(`  Plan / Notes: ${diagnosis.notes.trim()}`);
  }

  const { plannedSurgeries, investigations } = activeCase;
  if (
    plannedSurgeries &&
    (plannedSurgeries.selectedConsentIds.length > 0 ||
      (plannedSurgeries.hasOthers && plannedSurgeries.customSurgeryNames.length > 0))
  ) {
    lines.push("");
    lines.push("PLANNED SURGERY / PROCEDURE:");
    plannedSurgeries.selectedConsentIds.forEach((id) => {
      const name = getConsentByIdOrName(id)?.procedureName || id;
      lines.push(`  • ${name}`);
    });
    if (plannedSurgeries.hasOthers && plannedSurgeries.customSurgeryNames.length > 0) {
      plannedSurgeries.customSurgeryNames.forEach((name) => {
        lines.push(`  • ${name} (Custom)`);
      });
    }
  }

  const hasCtOrder = investigations?.orders.some((o) => o.modality === "ct");
  const hasMriOrder = investigations?.orders.some((o) => o.modality === "mri");
  const hasStandaloneCt =
    !hasCtOrder &&
    Boolean(investigations?.ctTags.length || investigations?.ctNote.trim());
  const hasStandaloneMri = !hasMriOrder && Boolean(investigations?.mriNote.trim());

  if (
    investigations &&
    (investigations.orders.length > 0 ||
      investigations.xrayAnkleOther.trim() ||
      investigations.xrayFootOther.trim() ||
      investigations.otherInvestigations.trim() ||
      hasStandaloneCt ||
      hasStandaloneMri)
  ) {
    lines.push("");
    lines.push("INVESTIGATIONS ORDERED:");
    investigations.orders.forEach((o) => {
      const extras: string[] = [];
      if (o.modality === "ct") {
        if (investigations.ctTags.length > 0) {
          extras.push(investigations.ctTags.join(", "));
        }
        if (investigations.ctNote.trim()) {
          extras.push(investigations.ctNote.trim());
        }
      }
      if (o.modality === "mri" && investigations.mriNote.trim()) {
        extras.push(investigations.mriNote.trim());
      }
      if (o.modality === "usg") {
        const areas = [
          ...(o.usgSpecificAreas || []),
          ...(o.usgCustomArea?.trim() ? [o.usgCustomArea.trim()] : []),
        ];
        if (areas.length > 0) {
          extras.push(`Area: ${areas.join(", ")}`);
        }
      }
      lines.push(
        `  • ${o.studyName} (${sideText(o.laterality)})${extras.length > 0 ? ` — ${extras.join(" | ")}` : ""}`,
      );
    });
    if (hasStandaloneCt) {
      const ctParts = [
        ...(investigations.ctTags.length > 0 ? [investigations.ctTags.join(", ")] : []),
        ...(investigations.ctNote.trim() ? [investigations.ctNote.trim()] : []),
      ];
      lines.push(`  • CT Scan Notes: ${ctParts.join(" | ")}`);
    }
    if (hasStandaloneMri) {
      lines.push(`  • MRI Notes: ${investigations.mriNote.trim()}`);
    }
    if (investigations.xrayAnkleOther.trim()) {
      lines.push(`  • Other Ankle X-Ray: ${investigations.xrayAnkleOther.trim()}`);
    }
    if (investigations.xrayFootOther.trim()) {
      lines.push(`  • Other Foot X-Ray: ${investigations.xrayFootOther.trim()}`);
    }
    if (investigations.otherInvestigations.trim()) {
      lines.push(`  • Other: ${investigations.otherInvestigations.trim()}`);
    }
  }

  return lines.join("\n");
}

export function getActiveSideKey(side: Side): "left" | "right" {
  return side === "Left" ? "left" : "right";
}

export function toggleMultiSelect(
  arr: string[],
  item: string,
  exclusiveNone = false,
): string[] {
  if (exclusiveNone) {
    if (item === "None") return ["None"];
    const withoutNone = arr.filter((x) => x !== "None");
    if (withoutNone.includes(item)) {
      const next = withoutNone.filter((x) => x !== item);
      return next.length === 0 ? ["None"] : next;
    }
    return [...withoutNone, item];
  }
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export type { FootAnkleExamState };
