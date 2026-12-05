import { db } from "./db";
import type { ActiveCase, PatientCase } from "./types";

export type SaveResult =
  | { status: "saved"; id: number; updatedAt: string; created: boolean }
  | { status: "conflict"; id: number; remoteUpdatedAt: string }
  | { status: "error"; message: string };

function toPayload(c: ActiveCase, updatedAt: string) {
  return {
    updatedAt,
    patient: c.patient,
    exam: c.exam,
    modules: c.modules,
    diagnosis: c.diagnosis,
    plannedSurgeries: c.plannedSurgeries,
    investigations: c.investigations,
    consents: c.consents,
  };
}

function describeError(err: unknown): string {
  const e = err as { name?: string; message?: string };
  if (e?.name === "QuotaExceededError")
    return "Device storage is full. Export a backup, delete old cases, then save again.";
  if (e?.name === "DatabaseClosedError" || e?.name === "VersionError")
    return "The database was updated in another tab. Reload this page — your draft is kept.";
  return e?.message || "Could not save. Your work is still on screen.";
}

/**
 * Save the active case atomically.
 *
 * Optimistic concurrency: if the stored record's `updatedAt` differs from the
 * version this tab loaded/saved last, someone else (another tab, or another
 * person using the same device) changed it → return "conflict" instead of
 * silently overwriting. `mode: "copy"` saves as a brand-new record.
 */
export async function saveActiveCase(
  active: ActiveCase,
  opts: {
    id: number | null;
    version: string | null;
    mode?: "normal" | "overwrite" | "copy";
  },
): Promise<SaveResult> {
  const mode = opts.mode ?? "normal";
  const now = new Date().toISOString();
  try {
    return await db.transaction("rw", db.cases, async (): Promise<SaveResult> => {
      const existing =
        mode !== "copy" && opts.id != null ? await db.cases.get(opts.id) : undefined;

      if (existing && existing.id != null) {
        if (
          mode === "normal" &&
          opts.version &&
          existing.updatedAt !== opts.version
        ) {
          return {
            status: "conflict",
            id: existing.id,
            remoteUpdatedAt: existing.updatedAt,
          };
        }
        // Never move updatedAt backwards (keeps ordering stable across clock skew).
        const stamp = existing.updatedAt && existing.updatedAt > now ? existing.updatedAt : now;
        await db.cases.update(existing.id, toPayload(active, stamp));
        return { status: "saved", id: existing.id, updatedAt: stamp, created: false };
      }

      const id = (await db.cases.add({
        ...toPayload(active, now),
        createdAt: now,
      } as PatientCase)) as number;
      return { status: "saved", id, updatedAt: now, created: true };
    });
  } catch (err) {
    return { status: "error", message: describeError(err) };
  }
}

/** Ask the browser not to evict our IndexedDB under storage pressure (iOS/Android). */
export function requestPersistentStorage(): void {
  try {
    void navigator.storage?.persist?.();
  } catch {}
}
