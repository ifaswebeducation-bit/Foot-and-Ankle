import type { Side } from "./types";

/** An unselected side must never be guessed: say so wherever it is shown. */
export function sideText(side: Side | undefined): string {
  return side || "side not selected";
}

/** With no side chosen, record and show Left and Right separately. */
export function showsBothSides(side: Side): boolean {
  return side === "Bilateral" || side === "";
}
