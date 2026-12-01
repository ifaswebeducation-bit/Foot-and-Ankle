"use client";

import { useAppStore } from "@/lib/store";

export default function Letterhead({
  forceMode,
  bordered = false,
}: {
  forceMode?: "preprinted" | "digital";
  bordered?: boolean;
} = {}) {
  const clinicProfile = useAppStore((s) => s.clinicProfile);
  const letterheadMode = useAppStore((s) => s.letterheadMode);
  const letterheadHeightMm = useAppStore((s) => s.letterheadHeightMm);
  const applyLetterheadToFilled = useAppStore((s) => s.applyLetterheadToFilled);

  const effectiveMode =
    forceMode ?? (applyLetterheadToFilled ? letterheadMode : "digital");

  if (effectiveMode === "preprinted") {
    return (
      <div
        style={{ height: `${letterheadHeightMm}mm` }}
        className="w-full"
        aria-hidden="true"
      />
    );
  }

  if (!clinicProfile) return null;

  return (
    <div
      className={
        bordered
          ? "mb-2 border border-slate-800 bg-white px-3 py-2"
          : "mb-4 border-b-2 border-gray-800 pb-3"
      }
    >
      <div className="flex items-start gap-4">
        {clinicProfile.logoBase64 && (
          <img
            src={clinicProfile.logoBase64}
            alt="Clinic Logo"
            className="h-16 w-16 object-contain"
          />
        )}
        <div className="flex-1">
          <h1 className="text-lg font-bold text-gray-900">
            {clinicProfile.clinicName || "Foot & Ankle Clinic"}
          </h1>
          {clinicProfile.address && (
            <p className="text-xs text-gray-600">{clinicProfile.address}</p>
          )}
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-600">
            {clinicProfile.phone && <span>Ph: {clinicProfile.phone}</span>}
            {clinicProfile.email && <span>Email: {clinicProfile.email}</span>}
          </div>
        </div>
        <div className="text-right text-xs text-gray-700">
          {clinicProfile.doctorName && (
            <p className="font-semibold">Dr. {clinicProfile.doctorName}</p>
          )}
          {clinicProfile.qualifications && <p>{clinicProfile.qualifications}</p>}
          {clinicProfile.registrationNo && (
            <p>Reg: {clinicProfile.registrationNo}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function PrintFooter({
  patientName,
  crNumber,
  date,
}: {
  patientName: string;
  crNumber: string;
  date: string;
}) {
  return (
    <div className="mt-4 flex justify-between border-t pt-2 text-[9px] text-gray-500">
      <span>
        {patientName ? `Patient: ${patientName}` : "Patient: —"}
        {crNumber ? ` | CR No: ${crNumber}` : ""}
      </span>
      <span>{date ? `Date: ${date}` : ""}</span>
    </div>
  );
}
