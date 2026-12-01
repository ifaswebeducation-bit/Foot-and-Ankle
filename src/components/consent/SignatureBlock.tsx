"use client";

import { useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import type { ConsentEntry } from "@/lib/types";
import type { ConsentUiLabels } from "@/data/consentUiLabels";
import { CONSENT_UI_LABELS } from "@/data/consentUiLabels";
import { Eraser } from "lucide-react";

type SignatureRole = "patient" | "witness" | "surgeon";

interface PadProps {
  consent: ConsentEntry;
  role: SignatureRole;
  title: string;
  declaration?: string;
}

function SignaturePad({ consent, role, title, declaration }: PadProps) {
  const {
    activeCase,
    clinicProfile,
    updateConsent,
    setConsentSignature,
  } = useAppStore();
  const { patient } = activeCase;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const dataUrl = consent.signatures[role];
  const signedAt = consent.signedAt[role];

  // Restore canvas image if dataUrl exists (e.g., loaded case or tab switch)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = dataUrl;
    }
  }, [dataUrl, consent.id]);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    isDrawingRef.current = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111827";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setConsentSignature(consent.id, role, canvas.toDataURL("image/png"));
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setConsentSignature(consent.id, role, "", "");
  };

  const displayName =
    role === "patient"
      ? patient.name || "Patient Name (from Banner)"
      : role === "surgeon"
        ? clinicProfile?.doctorName || "Operating Surgeon (from Clinic Setup)"
        : consent.witnessName;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-bold text-gray-900">{title}</h4>
        <button
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-gray-500 hover:bg-gray-100"
        >
          <Eraser className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {declaration && (
        <p className="mb-2 text-xs leading-relaxed text-gray-600">
          {declaration}
        </p>
      )}

      {/* Touch & Stylus Canvas */}
      <div className="mb-2.5 overflow-hidden rounded-lg border border-gray-300 bg-gray-50/40">
        <canvas
          ref={canvasRef}
          width={500}
          height={150}
          className="w-full cursor-crosshair touch-none"
          style={{ height: "110px" }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
      </div>

      {/* Role-specific metadata directly wired to Zustand */}
      {role === "patient" && (
        <div className="space-y-1.5">
          <div className="rounded bg-gray-50 px-2.5 py-1.5 text-xs text-gray-700">
            <span className="font-medium text-gray-500">Name:</span>{" "}
            {displayName}
          </div>
          <input
            type="text"
            value={consent.patientRelation}
            onChange={(e) =>
              updateConsent(consent.id, { patientRelation: e.target.value })
            }
            placeholder="Relationship if signed by Guardian/Attendant"
            className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}

      {role === "witness" && (
        <input
          type="text"
          value={consent.witnessName}
          onChange={(e) =>
            updateConsent(consent.id, { witnessName: e.target.value })
          }
          placeholder="Witness full name"
          className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
        />
      )}

      {role === "surgeon" && (
        <div className="rounded bg-gray-50 px-2.5 py-1.5 text-xs text-gray-700">
          <span className="font-medium text-gray-500">Surgeon:</span>{" "}
          {displayName}
        </div>
      )}

      {signedAt && (
        <p className="mt-1.5 text-[10px] text-gray-400">
          Signed: {new Date(signedAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}

export default function SignatureBlock({
  consent,
  labels = CONSENT_UI_LABELS.en,
  patientConsentText,
  surgeonDeclarationText,
}: {
  consent: ConsentEntry;
  labels?: ConsentUiLabels;
  patientConsentText?: string;
  surgeonDeclarationText?: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <SignaturePad
        consent={consent}
        role="patient"
        title={labels.patientGuardian}
        declaration={patientConsentText}
      />
      <SignaturePad consent={consent} role="witness" title={labels.witness} />
      <SignaturePad
        consent={consent}
        role="surgeon"
        title={labels.operatingSurgeon}
        declaration={surgeonDeclarationText}
      />
    </div>
  );
}
