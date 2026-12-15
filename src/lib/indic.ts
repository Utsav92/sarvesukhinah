// Script conversion for Sanskrit text. This changes the SCRIPT only; it is not a translation.
export type ScriptId = "orig" | "iast" | "deva" | "gu" | "bn" | "as" | "ta" | "te" | "kn" | "ml";
export const SCRIPTS: { id: ScriptId; label: string; native: string }[] = [
  { id: "orig", label: "As in the source", native: "" },
  { id: "deva", label: "Hindi / Marathi (Devanagari)", native: "देवनागरी" },
  { id: "gu", label: "Gujarati", native: "ગુજરાતી" },
  { id: "ta", label: "Tamil", native: "தமிழ்" },
  { id: "te", label: "Telugu", native: "తెలుగు" },
  { id: "ml", label: "Malayalam", native: "മലയാളം" },
  { id: "bn", label: "Bengali", native: "বাংলা" },
  { id: "as", label: "Assamese", native: "অসমীয়া" },
  { id: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { id: "iast", label: "English letters (IAST)", native: "IAST" },
];
const BASE: Record<string, [number, string]> = { gu: [0x0a80, "Gujarati"], bn: [0x0980, "Bengali"], as: [0x0980, "Bengali"], te: [0x0c00, "Telugu"], kn: [0x0c80, "Kannada"], ml: [0x0d00, "Malayalam"] };

// ---- IAST -> Devanagari
const IV: Record<string, [string, string]> = { a: ["अ", ""], ā: ["आ", "ा"], i: ["इ", "ि"], ī: ["ई", "ी"], u: ["उ", "ु"], ū: ["ऊ", "ू"], ṛ: ["ऋ", "ृ"], ṝ: ["ॠ", "ॄ"], "l̥": ["ऌ", "ॢ"], e: ["ए", "े"], ai: ["ऐ", "ै"], o: ["ओ", "ो"], au: ["औ", "ौ"] };
const IC: Record<string, string> = { kh: "ख", gh: "घ", ch: "छ", jh: "झ", ṭh: "ठ", ḍh: "ढ", th: "थ", dh: "ध", ph: "फ", bh: "भ", k: "क", g: "ग", ṅ: "ङ", c: "च", j: "ज", ñ: "ञ", ṭ: "ट", ḍ: "ड", ṇ: "ण", t: "त", d: "द", n: "न", p: "प", b: "ब", m: "म", y: "य", r: "र", l: "ल", v: "व", ś: "श", ṣ: "ष", s: "स", h: "ह", ḻ: "ळ", ḷ: "ळ" };
const IDIG = "०१२३४५६७८९";
export function iastToDeva(src: string): string {
  const s = src.normalize("NFC").replace(/r̥/g, "ṛ");
  let out = "", i = 0, pendingCons = false;
  const two = (k: number) => s.slice(i, i + k);
  while (i < s.length) {
    const c2 = two(2).toLowerCase(), c1 = s[i].toLowerCase();
    if (IC[c2] !== undefined) { if (pendingCons) out += "्"; out += IC[c2]; pendingCons = true; i += 2; continue; }
    if (IC[c1] !== undefined) { if (pendingCons) out += "्"; out += IC[c1]; pendingCons = true; i += 1; continue; }
    const v = IV[c2] ? c2 : IV[c1] ? c1 : "";
    if (v) { out += pendingCons ? IV[v][1] : IV[v][0]; pendingCons = false; i += v.length; continue; }
    if (pendingCons) out += "्";
    pendingCons = false;
    if (c1 === "ṃ" || c1 === "ṁ") out += "ं"; else if (c1 === "ḥ") out += "ः"; else if (c1 === "'" || c1 === "’") out += "ऽ";
    else if (c1 === "|") { out += s[i + 1] === "|" ? "॥" : "।"; if (s[i + 1] === "|") i++; }
    else if (/\d/.test(c1)) out += IDIG[Number(c1)]; else out += s[i];
    i++;
  }
  if (pendingCons) out += "्";
  return out;
}

// ---- Devanagari -> IAST
const DV: Record<string, string> = { "अ": "a", "आ": "ā", "इ": "i", "ई": "ī", "उ": "u", "ऊ": "ū", "ऋ": "ṛ", "ॠ": "ṝ", "ऌ": "ḷ", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au" };
const DM: Record<string, string> = { "ा": "ā", "ि": "i", "ी": "ī", "ु": "u", "ू": "ū", "ृ": "ṛ", "ॄ": "ṝ", "ॢ": "ḷ", "े": "e", "ै": "ai", "ो": "o", "ौ": "au" };
const DC: Record<string, string> = Object.fromEntries(Object.entries(IC).map(([k, v]) => [v, k]));
export function devaToIast(src: string): string {
  let out = "";
  const cs = [...src.normalize("NFC")];
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (DC[c]) { const nx = cs[i + 1]; out += DC[c]; if (nx === "्") i++; else if (nx && DM[nx]) { out += DM[nx]; i++; } else out += "a"; }
    else if (DV[c]) out += DV[c]; else if (c === "ं") out += "ṃ"; else if (c === "ः") out += "ḥ"; else if (c === "ँ") out += "m̐"; else if (c === "ऽ") out += "'";
    else if (c === "।") out += "|"; else if (c === "॥") out += "||"; else if (c >= "०" && c <= "९") out += String(IDIG.indexOf(c));
    else if (c === "॒" || c === "॑" || c === "᳡") out += c; else out += c;
  }
  return out;
}

// ---- Devanagari -> Tamil (Tamil script has no aspirated/voiced letters: they are marked with superscript 2, 3, 4)
const TV: Record<string, string> = { "अ": "அ", "आ": "ஆ", "इ": "இ", "ई": "ஈ", "उ": "உ", "ऊ": "ஊ", "ऋ": "ருʼ", "ए": "ஏ", "ऐ": "ஐ", "ओ": "ஓ", "औ": "ஔ", "ऎ": "எ", "ऒ": "ஒ" };
const TM: Record<string, string> = { "ा": "ா", "ि": "ி", "ी": "ீ", "ु": "ு", "ू": "ூ", "ृ": "ு", "े": "ே", "ै": "ை", "ो": "ோ", "ौ": "ௌ", "ॆ": "ெ", "ॊ": "ொ" };
const TC: Record<string, string> = { "क": "க", "ख": "க²", "ग": "க³", "घ": "க⁴", "ङ": "ங", "च": "ச", "छ": "ச²", "ज": "ஜ", "झ": "ஜ⁴", "ञ": "ஞ", "ट": "ட", "ठ": "ட²", "ड": "ட³", "ढ": "ட⁴", "ण": "ண", "त": "த", "थ": "த²", "द": "த³", "ध": "த⁴", "न": "ந", "प": "ப", "फ": "ப²", "ब": "ப³", "भ": "ப⁴", "म": "ம", "य": "ய", "र": "ர", "ल": "ல", "व": "வ", "श": "ஶ", "ष": "ஷ", "स": "ஸ", "ह": "ஹ", "ळ": "ள" };
const TDIG = "௦௧௨௩௪௫௬௭௮௯";
function devaToTamil(src: string): string {
  let out = ""; const cs = [...src.normalize("NFC")];
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (TC[c]) { const sup = TC[c].slice(1), nx = cs[i + 1]; out += TC[c][0];
      if (nx === "्") { out += "்"; i++; } else if (nx === "ृ") { out += "்ரு"; i++; } else if (nx && TM[nx]) { out += TM[nx]; i++; }
      out += sup; }
    else if (TV[c]) out += TV[c]; else if (c === "ं") out += "ஂ"; else if (c === "ः") out += "ஃ"; else if (c === "ऽ") out += "ʼ";
    else if (c >= "०" && c <= "९") out += TDIG[c.charCodeAt(0) - 0x966]; else out += c;
  }
  return out;
}

const cache = new Map<string, RegExp>();
function has(name: string, ch: string) { let r = cache.get(name); if (!r) { r = new RegExp(`\\p{Script=${name}}`, "u"); cache.set(name, r); } return r.test(ch); }
/** Devanagari -> another Brahmic script by code-point offset; characters the target lacks stay as they were. */
function shift(src: string, id: ScriptId): string {
  const [base, name] = BASE[id]; let out = "";
  for (const ch of src.normalize("NFC")) {
    const cp = ch.codePointAt(0)!;
    if (cp >= 0x0901 && cp <= 0x097f && cp !== 0x0964 && cp !== 0x0965) {
      if (id === "as" && ch === "र") { out += "ৰ"; continue; }
      if (id === "as" && ch === "व") { out += "ৱ"; continue; }
      if (ch === "ळ" && (id === "bn" || id === "as")) { out += "ল"; continue; }
      if (ch === "व" && id === "bn") { out += "ব"; continue; }
      const m = String.fromCodePoint(cp - 0x900 + base); out += has(name, m) ? m : ch;
    } else out += ch;
  }
  return out;
}
export function convert(text: string, from: "deva" | "iast", to: ScriptId): string {
  if (to === "orig") return text;
  if (to === "iast") return from === "iast" ? text : devaToIast(text);
  const deva = from === "iast" ? iastToDeva(text) : text;
  if (to === "deva") return deva;
  if (to === "ta") return devaToTamil(deva);
  return shift(deva, to);
}
