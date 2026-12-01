"use client";

import React from "react";

/**
 * Renders text containing __bold__ markdown markers as crisp <strong> spans
 * while keeping all legal wording 100% verbatim.
 */
export default function FormattedConsentText({ text }: { text: string }) {
  const parts = text.split(/(__[^_]+__)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("__") && part.endsWith("__") && part.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-gray-900">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
