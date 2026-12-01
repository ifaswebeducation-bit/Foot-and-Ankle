import Dexie, { type EntityTable } from "dexie";
import type { ClinicProfile, PatientCase } from "./types";

const db = new Dexie("FootAnkleClinicDB") as Dexie & {
  clinicProfile: EntityTable<ClinicProfile, "id">;
  cases: EntityTable<PatientCase, "id">;
};

db.version(1).stores({
  clinicProfile: "++id",
  cases: "++id, createdAt, updatedAt, patientName, uhid",
});

db.version(2).stores({
  clinicProfile: "++id",
  cases: "++id, createdAt, updatedAt",
});

export { db };
