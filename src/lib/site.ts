/** Public base URL (no trailing slash). Set APP_URL in staging/production. */
export const siteUrl = () => (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
/** Search engines are only invited when SITE_INDEXING=on (production only). Staging/dev stay noindex. */
export const indexingOn = () => process.env.SITE_INDEXING === "on";
/** JSON-LD must not be able to close the script tag. */
export const jsonLd = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

/** Shri Janak Pandya's phone numbers. Customers book by calling either one, so both are shown everywhere. */
export const PHONES = [
  { tel: "+917718996518", display: "+91 77189 96518" },
  { tel: "+919223582858", display: "+91 92235 82858" },
] as const;
export const PHONES_TEXT = PHONES.map((p) => p.display).join(" or ");

/** The one pandit who performs every ceremony arranged here. */
export const PANDIT_NAME = "Shri Janak Pandya";

/**
 * Shri Janak Pandya's pages, shown as logos in the footer. Paste each full web address (starting "https://") between
 * the quotes; a logo with no address yet is shown but does not link anywhere.
 */
export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/profile.php?id=61596919340542",
  instagram: "https://www.instagram.com/sarve_sukhinah",
  youtube: "https://m.youtube.com/channel/UC4V_nLbKLg_Cqz2M2zaKtww",
};
