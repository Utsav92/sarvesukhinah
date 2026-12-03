// 2026 India-wide INDICATIVE price catalogue, supplied by the business owner. UNVERIFIED planning estimates:
// not market-wide tariffs, not quotes, never chargeable. A customer only ever pays an accepted provider quote.
// Ranges are kept as the original text and parsed by parseRange(). Fee = pandit's dakshina only.

export type Opts = {
  as?: string;        // map to this EXISTING service title
  variant?: string;   // price is for a variant of the service (e.g. "Car")
  cat?: string;       // category slug when a new service must be created
  pkg?: boolean;      // new service is a wedding package
  fresh?: boolean;    // never alias-match; create/find by exact title
};
export type Row = { sec: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; title: string; range: string; o?: Opts };
const r = (sec: Row["sec"], title: string, range: string, o?: Opts): Row => ({ sec, title, range, o });

export const SECTION_NOTES: Partial<Record<Row["sec"], string>> = {
  7: "If this is performed through a temple, the temple's current official tariff applies instead of a generic estimate.",
  8: "Excludes cremation facilities, transport, offerings, donations, travel, accommodation and venue charges. Not the total cost of funeral arrangements.",
};

export const PANDIT_FEES: Row[] = [
  // Price figures are not published.
];

/** Section 9: illustrative samagri budgets, applied to the listed ceremonies. NOT supplier prices. */
export const SAMAGRI: { label: string; range: string; services: string[] }[] = [
  // Price figures are not published.
];
export const SAMAGRI_NOTE = "Illustrative budgeting allowance, not a supplier price. Larger rituals, ceremonial vessels, flowers and special offerings can raise costs considerably.";

/** Wedding sub-rituals that are normally part of an agreed wedding package. */
export const INCLUDED_IN_WEDDING = ["Kanyadaan", "Saptapadi"];
export const INCLUDED_NOTE = "Generally included within an agreed wedding ritual package. Avoid charging separately unless a genuinely separate service is requested.";

/** Aliases that collided with a separately-priced ceremony in the table; removed so search isn't ambiguous. */
export const ALIAS_REMOVALS: { service: string; alias: string }[] = [
  { service: "Durga Saptashati Path", alias: "Chandi Path" },
  { service: "Machinery Puja", alias: "Ayudha Puja" },
  { service: "Vidyarambha Samskara", alias: "Aksharabhyasam" },
];
