import crypto from "node:crypto";

export const MIN_LENGTH = 10, MAX_LENGTH = 128;
const COMMON = new Set(("password,password1,password123,passw0rd,p@ssw0rd,qwerty,qwerty123,qwertyuiop,123456,1234567,12345678,123456789,1234567890,0123456789,111111,000000,abc123,abcd1234,letmein,welcome,welcome1,admin,admin123,administrator,iloveyou,monkey,dragon,master,sunshine,princess,football,baseball,shadow,superman,batman,trustno1,changeme,default,login,pass,test,test123,guest,india123,india@123,india1234,krishna123,krishna@123,ganesh123,ganesha123,shiva123,omnamahshivaya,jaishreeram,hanuman123,radhakrishna,sairam123,mumbai123,delhi123,bangalore123,hyderabad123,chennai123,kolkata123,qazwsx,1q2w3e4r,zaq12wsx,asdfghjkl,asdf1234,zxcvbnm,pandit123,panditseva,panditseva123").split(","));

/** Local rules (sync). Returns human-readable problems; empty = acceptable. */
export function policyProblems(password: string, ctx: { email?: string; name?: string } = {}): string[] {
  const p: string[] = [], lower = password.toLowerCase();
  if (password.length < MIN_LENGTH) p.push(`Use at least ${MIN_LENGTH} characters.`);
  if (password.length > MAX_LENGTH) p.push(`Use at most ${MAX_LENGTH} characters.`);
  if (COMMON.has(lower) || COMMON.has(lower.replace(/[^a-z0-9@]/g, ""))) p.push("That password is too common.");
  if (/^(.)\1+$/.test(password)) p.push("Don’t repeat a single character.");
  if (/^(?:0123456789|1234567890|abcdefghij|qwertyuiop)/i.test(password)) p.push("Avoid simple sequences.");
  const local = ctx.email?.split("@")[0]?.toLowerCase();
  if (local && local.length >= 4 && lower.includes(local)) p.push("Don’t include your email name in your password.");
  for (const part of (ctx.name ?? "").toLowerCase().split(/\s+/)) if (part.length >= 4 && lower.includes(part)) { p.push("Don’t include your name in your password."); break; }
  if (new Set(password).size < 5) p.push("Use a more varied password.");
  return p;
}

/**
 * Has this password appeared in a known data breach? Uses the Pwned Passwords range API with k-anonymity:
 * only the first 5 characters of the SHA-1 hash leave this server, never the password. Fails OPEN (returns false)
 * if the service is unreachable, so an outage can never lock people out of registering.
 */
export async function isBreached(password: string, fetchFn: typeof fetch = fetch): Promise<boolean> {
  if (process.env.DISABLE_BREACH_CHECK === "true") return false; // tests/offline only; never set in production
  try {
    const sha1 = crypto.createHash("sha1").update(password).digest("hex").toUpperCase();
    const prefix = sha1.slice(0, 5), suffix = sha1.slice(5);
    const r = await fetchFn(`https://api.pwnedpasswords.com/range/${prefix}`, { headers: { "Add-Padding": "true", "User-Agent": "SarveSukhinah-password-check" }, signal: AbortSignal.timeout(2500) });
    if (!r.ok) return false;
    for (const line of (await r.text()).split("\n")) { const [s, n] = line.trim().split(":"); if (s === suffix && Number(n) > 0) return true; }
    return false;
  } catch { return false; }
}

export async function validateNewPassword(password: string, ctx: { email?: string; name?: string } = {}): Promise<string[]> {
  const p = policyProblems(password, ctx);
  if (p.length === 0 && (await isBreached(password))) p.push("That password has appeared in a data breach. Please choose a different one.");
  return p;
}
