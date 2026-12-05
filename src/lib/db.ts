import Dexie, { type EntityTable } from "dexie";
import type { ActiveCase, ClinicProfile, PatientCase } from "./types";

/**
 * Per-tab working copy of the case being typed. Lets a reload / crash / OS tab
 * eviction on a phone restore exactly what the surgeon was entering, and keeps
 * two tabs (or two people sharing one device) from overwriting each other's
 * in-progress work.
 */
export interface CaseDraft {
  tabId: string;
  updatedAt: number;
  activeCaseId: number | null;
  activeCaseVersion: string | null;
  activeTab: "exam" | "consent";
  activeConsentId: string;
  activeCase: ActiveCase;
}

const db = new Dexie("FootAnkleClinicDB") as Dexie & {
  clinicProfile: EntityTable<ClinicProfile, "id">;
  cases: EntityTable<PatientCase, "id">;
  drafts: EntityTable<CaseDraft, "tabId">;
};

db.version(1).stores({
  clinicProfile: "++id",
  cases: "++id, createdAt, updatedAt, patientName, uhid",
});

db.version(2).stores({
  clinicProfile: "++id",
  cases: "++id, createdAt, updatedAt",
});

db.version(3).stores({
  clinicProfile: "++id",
  cases: "++id, createdAt, updatedAt",
  drafts: "tabId, updatedAt",
});

// Another tab (older bundle) is waiting to upgrade the schema: step aside so
// it is never blocked, then reload onto the new schema. Drafts survive reloads.
db.on("versionchange", () => {
  db.close();
  if (typeof window !== "undefined") window.location.reload();
});

export { db };
