import type { ConsentLanguage, ConsentRawFile } from "@/lib/types";

/**
 * Static registry of pre-translated consent JSON files.
 * Populated automatically when running `node scripts/translate-consents.mjs`.
 */
export const TRANSLATED_CONSENTS: Partial<
  Record<Exclude<ConsentLanguage, "en">, Record<string, ConsentRawFile>>
> = {};
