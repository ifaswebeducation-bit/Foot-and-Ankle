import type {
  ActiveCase,
  FootAnkleExamState,
  Side,
} from "./types";
import {
  ROM_DEFINITIONS,
  SENSORY_DERMATOMES,
  MOTOR_MYOTOMES,
  SPECIAL_TEST_GROUPS,
} from "@/data/footAnkleExamSchema";

function formatSideVal<T extends string | number>(
  side: Side,
  val: { left: T; right: T },
): string {
  if (side === "Bilateral") return `L: ${val.left} | R: ${val.right}`;
  if (side === "Left") return `${val.left}`;
  return `${val.right}`;
}

export function generateClinicalSummary(activeCase: ActiveCase): string {
  const { patient, exam, diagnosis } = activeCase;
  const side = patient.side;
  const lines: string[] = [];

  lines.push("FOOT & ANKLE CLINICAL EXAMINATION");
  lines.push(
    `Patient: ${patient.name || "—"} | Age/Sex: ${patient.age || "—"}/${patient.sex || "—"} | CR No: ${patient.crNumber || "—"}`,
  );
  lines.push(`Side: ${side} | Date: ${patient.date || "—"}`);
  lines.push("");

  // 1. Footwear & Gait
  lines.push("1. FOOTWEAR & GAIT:");
  if (exam.footwearModifications.length > 0) {
    lines.push(`  Modifications: ${exam.footwearModifications.join(", ")}`);
  }
  if (exam.wearPatterns.length > 0) {
    lines.push(`  Wear Patterns: ${exam.wearPatterns.join(", ")}`);
  }
  lines.push(`  Walking Aids: ${exam.walkingAids.join(", ") || "None"}`);
  lines.push(`  Orthotics: ${exam.orthotics.join(", ") || "None"}`);
  lines.push(
    `  Gait: ${exam.gaitPattern}${exam.gaitNote ? ` (${exam.gaitNote})` : ""}`,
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
  lines.push(
    `  General: B/L ASIS/Patella/MM ${exam.asisPatellaMmLevel}${exam.asisPatellaMmNote ? ` (${exam.asisPatellaMmNote})` : ""}; McKenzie Sign: ${exam.mckenzieSign}; Attitude: ${exam.attitudeOfLimb || "—"}; Exostosis: ${exam.exostosis}${exam.exostosis === "Present" && exam.exostosisSite ? ` (${exam.exostosisSite})` : ""}`,
  );
  if (exam.localFindings.length > 0) {
    lines.push(`  Local Findings: ${exam.localFindings.join(", ")}`);
  }
  lines.push(
    `  From Front: MM/LM Relation ${exam.mmLmRelation}${exam.mmLmNote ? ` (${exam.mmLmNote})` : ""}; Forefoot-Hindfoot: ${exam.forefootHindfootAlignment}${exam.rayToeDeformities.length > 0 ? `; Deformities: ${exam.rayToeDeformities.join(", ")}` : ""}`,
  );
  lines.push(
    `  From Side: Longitudinal Arches ${exam.longitudinalArchesSide}; Sagittal Deformities: ${exam.sagittalPlaneDeformities || "None"}; HV Bunion: ${exam.halluxValgusBunion}`,
  );
  lines.push(
    `  From Back: Heel ${exam.heelAlignmentBack}; Heel Rise: ${exam.heelRiseTest}; Coleman Block: ${exam.colemanBlockTest}; Too Many Toes: ${exam.tooManyToesSignBack}`,
  );
  lines.push(
    `  From Below: Callosities ${exam.callosities}${exam.callosities === "Present" && exam.callositiesSite ? ` (${exam.callositiesSite})` : ""}; Trophic Ulcers ${exam.trophicUlcers}${exam.trophicUlcers === "Present" && exam.trophicUlcersSite ? ` (${exam.trophicUlcersSite})` : ""}; Web Space Fungal: ${exam.webSpaceFungal}`,
  );

  // 3. Palpation & Vascular
  lines.push("");
  lines.push("3. PALPATION & VASCULAR:");
  lines.push(
    `  Local Temp Rise: ${exam.localTempRise} | Tenderness: ${exam.tendernessLandmarks.join(", ") || "None"}${exam.tendernessNote ? ` (${exam.tendernessNote})` : ""}`,
  );
  lines.push(
    `  Nodules/Swelling: ${exam.nodulesSwelling}${exam.nodulesSwelling === "Present" && exam.nodulesNote ? ` (${exam.nodulesNote})` : ""}`,
  );
  lines.push(
    `  Pulses: ATA (${formatSideVal(side, exam.pulses.ata)}), PTA (${formatSideVal(side, exam.pulses.pta)}), DPA (${formatSideVal(side, exam.pulses.dpa)})${exam.pulsesComparable ? " [Comparable with contralateral side]" : ""}`,
  );

  // 4. Deformity
  lines.push("");
  lines.push("4. DEFORMITY:");
  lines.push(
    `  Equinus Angle: ${exam.equinusAngle || "0"}° | Silfverskiöld: ${exam.silfverskioldTest}`,
  );
  lines.push(
    `  Heel Standing: ${exam.heelStanding} | Heel Prone: ${exam.heelProne} | Arch: ${exam.archDeformity}`,
  );

  // 5. Movements (ROM)
  const romEntries = ROM_DEFINITIONS.map((r) => {
    const val = exam.rom[r.id];
    if (!val) return null;
    const hasVal =
      side === "Bilateral"
        ? val.left || val.right
        : side === "Left"
          ? val.left
          : val.right;
    if (!hasVal) return null;
    return `${r.joint} ${r.movement}: ${formatSideVal(side, {
      left: val.left || "—",
      right: val.right || "—",
    })}`;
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
  const sensoryStr = SENSORY_DERMATOMES.map(
    (d) => `${d.root}: ${formatSideVal(side, exam.sensory[d.id])}`,
  ).join(" | ");
  const motorStr = MOTOR_MYOTOMES.map(
    (m) => `${m.root}: ${formatSideVal(side, exam.motor[m.id])}/5`,
  ).join(" | ");
  lines.push(`  Sensory: ${sensoryStr}`);
  lines.push(`  Motor: ${motorStr}`);

  // 7. Special Tests
  const performedTests: string[] = [];
  for (const grp of SPECIAL_TEST_GROUPS) {
    for (const t of grp.tests) {
      const entry = exam.specialTests[t.id];
      if (!entry) continue;
      const relevant =
        side === "Bilateral"
          ? entry.left !== "Not Done" || entry.right !== "Not Done"
          : side === "Left"
            ? entry.left !== "Not Done"
            : entry.right !== "Not Done";
      if (relevant) {
        performedTests.push(
          `  ${t.label}: ${formatSideVal(side, { left: entry.left, right: entry.right })}${entry.note ? ` (${entry.note})` : ""}`,
        );
      }
    }
  }
  if (performedTests.length > 0) {
    lines.push("");
    lines.push("7. SPECIAL TESTS:");
    lines.push(...performedTests);
  }

  // 8. Diagnosis & Plan
  lines.push("");
  lines.push("8. DIAGNOSIS & PLAN:");
  lines.push(`  Provisional Diagnosis: ${diagnosis.provisional || "—"}`);
  lines.push(`  Final Diagnosis: ${diagnosis.final || "—"}`);
  if (diagnosis.notes.trim()) {
    lines.push(`  Plan / Notes: ${diagnosis.notes.trim()}`);
  }

  return lines.join("\n");
}

export function getActiveSideKey(side: Side): "left" | "right" {
  return side === "Left" ? "left" : "right";
}

export function toggleMultiSelect(arr: string[], item: string, exclusiveNone = false): string[] {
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
