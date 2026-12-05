"use client";

import { useState, useEffect, useCallback } from "react";
import { liveQuery } from "dexie";
import { db } from "@/lib/db";
import type { ClinicProfile } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { X, Upload, Building2 } from "lucide-react";

const emptyProfile: Omit<ClinicProfile, "id"> = {
  doctorName: "",
  qualifications: "",
  registrationNo: "",
  clinicName: "",
  address: "",
  phone: "",
  email: "",
  logoBase64: "",
};

export default function ClinicSetupModal() {
  const { showClinicSetup, setShowClinicSetup, setClinicProfile } =
    useAppStore();
  const [profile, setProfile] =
    useState<Omit<ClinicProfile, "id">>(emptyProfile);
  const [isFirstLaunch, setIsFirstLaunch] = useState(false);

  // Live subscription: a profile saved in another tab shows up here immediately,
  // and first-launch detection runs only once.
  useEffect(() => {
    let first = true;
    const sub = liveQuery(() => db.clinicProfile.toArray()).subscribe({
      next: (profiles) => {
        if (profiles.length > 0) {
          setClinicProfile(profiles[0]);
          if (first) {
            const { id: _, ...rest } = profiles[0];
            void _;
            setProfile(rest);
          }
        } else if (first) {
          setIsFirstLaunch(true);
          setShowClinicSetup(true);
        }
        first = false;
      },
      error: () => {},
    });
    return () => sub.unsubscribe();
  }, [setShowClinicSetup, setClinicProfile]);

  const handleSave = useCallback(async () => {
    // One transaction so two tabs saving at once can never create duplicate profiles.
    const savedId = await db.transaction("rw", db.clinicProfile, async () => {
      const existing = await db.clinicProfile.toArray();
      if (existing.length > 0 && existing[0].id !== undefined) {
        await db.clinicProfile.update(existing[0].id, profile);
        return existing[0].id;
      }
      return (await db.clinicProfile.add(profile as ClinicProfile)) as number;
    });
    setClinicProfile({ ...profile, id: savedId });
    setShowClinicSetup(false);
    setIsFirstLaunch(false);
  }, [profile, setShowClinicSetup, setClinicProfile]);

  const handleSkip = useCallback(() => {
    setShowClinicSetup(false);
    setIsFirstLaunch(false);
  }, [setShowClinicSetup]);

  const handleLogoUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxW = 300;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const base64 = canvas.toDataURL("image/png", 0.8);
          setProfile((p) => ({ ...p, logoBase64: base64 }));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    },
    [],
  );

  if (!showClinicSetup) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              {isFirstLaunch
                ? "Welcome — Set Up Your Clinic"
                : "Edit Clinic Profile"}
            </h2>
          </div>
          {!isFirstLaunch && (
            <button
              type="button"
              onClick={() => setShowClinicSetup(false)}
              className="rounded-lg p-1 hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          )}
        </div>

        <div className="space-y-4 px-6 py-4">
          {isFirstLaunch && (
            <p className="text-sm text-gray-600">
              Enter your clinic details to auto-fill consents and stamp printed
              reports. All data stays on your device.
            </p>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Clinic Logo (optional)
            </label>
            <div className="flex items-center gap-3">
              {profile.logoBase64 ? (
                <img
                  src={profile.logoBase64}
                  alt="Logo"
                  className="h-12 w-12 rounded-lg border object-contain"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-dashed border-gray-300">
                  <Upload className="h-5 w-5 text-gray-400" />
                </div>
              )}
              <label className="cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </label>
              {profile.logoBase64 && (
                <button
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, logoBase64: "" }))}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Doctor Name (without Dr.)"
              value={profile.doctorName}
              onChange={(v) => setProfile((p) => ({ ...p, doctorName: v }))}
              placeholder="Inderjeet Singh"
            />
            <Field
              label="Qualifications"
              value={profile.qualifications}
              onChange={(v) => setProfile((p) => ({ ...p, qualifications: v }))}
              placeholder="MS Ortho, FNB Foot & Ankle"
            />
            <Field
              label="Registration No."
              value={profile.registrationNo}
              onChange={(v) => setProfile((p) => ({ ...p, registrationNo: v }))}
              placeholder="MCI-12345"
            />
            <Field
              label="Clinic / Hospital"
              value={profile.clinicName}
              onChange={(v) => setProfile((p) => ({ ...p, clinicName: v }))}
              placeholder="City Ortho Clinic"
            />
          </div>
          <Field
            label="Address"
            value={profile.address}
            onChange={(v) => setProfile((p) => ({ ...p, address: v }))}
            placeholder="123 Main St, City"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Phone"
              value={profile.phone}
              onChange={(v) => setProfile((p) => ({ ...p, phone: v }))}
              placeholder="+91 98765 43210"
            />
            <Field
              label="Email"
              value={profile.email}
              onChange={(v) => setProfile((p) => ({ ...p, email: v }))}
              placeholder="doc@clinic.com"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t px-6 py-4">
          {isFirstLaunch && (
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              Skip (Demo Mode)
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-700">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
}
