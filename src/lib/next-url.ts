/** Only same-site relative paths are allowed as post-login destinations (no open redirects). */
export function safeNext(v: unknown, fallback = "/account"): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.includes("\\") && s.length < 300 ? s : fallback;
}
