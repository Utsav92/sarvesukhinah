// How Treasure texts connect to the rest of the Divine Library. Each edge is written by hand from what the text is about
// (never inferred by a model); card ids are checked against the Deck at runtime and unknown ids are dropped.
import { FIGURES } from "@/data/library";
import INDEX from "@/data/treasure-index.json";

type Rule = { cards?: string[]; related?: string[]; why: string };
const R: Record<string, Rule> = {
  "rigveda": { cards: ["agni", "indra", "surya", "varuna", "soma", "ushas", "rudra", "vayu", "yama", "maruts", "ashvins", "vishnu"], related: ["atharvaveda", "shukla-yajurveda", "samaveda", "aitareyabrahmana", "aitareyaupanisad", "rgvedakhilani"], why: "Hymns to these gods are the Rigveda's main subject" },
  "atharvaveda": { cards: ["agni", "indra", "surya", "yama", "dhanvantari"], related: ["rigveda", "upanishad-mundaka", "upanishad-prashna", "upanishad-mandukya"], why: "Hymns and charms addressed to these deities" },
  "shukla-yajurveda": { cards: ["agni", "surya", "vishnu", "rudra"], related: ["rigveda", "upanishad-isha", "upanishad-brihadaranyaka", "satapathabrahmana"], why: "Sacrificial mantras for these deities" },
  "samaveda": { cards: ["agni", "indra", "soma"], related: ["rigveda", "upanishad-chandogya"], why: "Melodies for Rigvedic hymns to these gods" },
  "bhagavad-gita": { cards: ["krishna", "arjuna", "vyasa"], related: ["mahabharata", "astavakragita", "yogasutra"], why: "Krishna teaches Arjuna; Vyasa is the traditional author of the epic" },
  "mahabharata": { cards: ["krishna", "arjuna", "bhishma", "yudhishthira", "draupadi", "karna", "vyasa", "vishnu"], related: ["bhagavad-gita", "harivamsa", "bhagavatapurana"], why: "Central figures of the epic" },
  "valmiki-ramayana": { cards: ["rama", "sita", "hanuman", "lakshmana", "ravana", "bharata", "valmiki", "vishnu"], related: ["ramcharitmanas", "mahabharata"], why: "Central figures of the epic" },
  "ramcharitmanas": { cards: ["rama", "sita", "hanuman", "lakshmana", "ravana", "bharata", "tulsidas"], related: ["valmiki-ramayana"], why: "Tulsidas retells the Rama story" },
  "harivamsa": { cards: ["krishna", "vishnu", "vyasa"], related: ["mahabharata", "bhagavatapurana"], why: "The life of Krishna and the Yadava line" },
  "bhagavatapurana": { cards: ["krishna", "vishnu", "parikshit", "prahlada", "dhruva"], related: ["visnupurana", "harivamsa", "gitagovinda"], why: "Stories of Vishnu's avatars and devotees" },
  "visnupurana": { cards: ["vishnu", "krishna", "prahlada", "dhruva", "matsya", "kurma", "varaha", "narasimha", "vamana", "parashurama"], related: ["bhagavatapurana", "harivamsa"], why: "Vishnu and his avatars" },
  "sivapurana": { cards: ["shiva", "parvati", "ganesha", "kartikeya", "rudra"], related: ["lingapurana", "skandapurana"], why: "Shiva and his family" },
  "lingapurana": { cards: ["shiva", "rudra"], related: ["sivapurana"], why: "Worship of Shiva" },
  "devimahatmya": { cards: ["durga", "chamunda", "parvati"], related: ["kalikapurana", "sivapurana"], why: "The goddess's victories over the demons" },
  "kalikapurana": { cards: ["kali", "parvati", "shiva"], related: ["devimahatmya"], why: "Devi worship" },
  "skandapurana": { cards: ["kartikeya", "shiva", "parvati"], related: ["sivapurana"], why: "Skanda (Kartikeya) and Shiva's holy places" },
  "garudapurana": { cards: ["vishnu", "garuda", "yama"], related: ["visnupurana"], why: "Vishnu, Garuda and the afterlife" },
  "matsyapurana": { cards: ["matsya", "vishnu", "manu"], related: ["visnupurana"], why: "The fish avatar and Manu" },
  "kurmapurana": { cards: ["kurma", "vishnu", "shiva"], related: ["visnupurana"], why: "The tortoise avatar" },
  "varahapurana": { cards: ["varaha", "vishnu"], related: ["visnupurana"], why: "The boar avatar" },
  "narasimhapurana": { cards: ["narasimha", "prahlada", "vishnu"], related: ["visnupurana"], why: "The man-lion avatar" },
  "agnipurana": { cards: ["agni", "vishnu"], related: ["visnupurana"], why: "Agni teaches Vasishtha" },
  "manusmrti": { cards: ["manu"], related: ["yajnavalkyasmrti", "naradasmrti", "arthasastra"], why: "Attributed to Manu" },
  "yajnavalkyasmrti": { cards: ["yajnavalkya"], related: ["manusmrti"], why: "Attributed to Yajnavalkya" },
  "patanjalayogasastra": { cards: ["patanjali", "vyasa"], related: ["yogasutra", "yogasutrabhasya", "hathayogapradipika", "gherandasamhita"], why: "Patanjali's sutras with Vyasa's commentary" },
  "yogasutra": { cards: ["patanjali"], related: ["patanjalayogasastra", "yogasutrabhasya"], why: "Patanjali's Yoga Sutras" },
  "yogasutrabhasya": { cards: ["patanjali", "vyasa"], related: ["patanjalayogasastra", "yogasutra"], why: "Vyasa's commentary on the Yoga Sutras" },
  "astavakragita": { cards: ["janaka"], related: ["bhagavad-gita"], why: "Ashtavakra teaches King Janaka" },
  "gitagovinda": { cards: ["krishna", "jayadeva"], related: ["bhagavatapurana"], why: "Jayadeva's poem of Krishna and Radha" },
  "carakasamhita": { cards: ["charaka", "dhanvantari"], related: ["susrutasamhita"], why: "Ayurveda, attributed to Charaka" },
  "susrutasamhita": { cards: ["sushruta", "dhanvantari"], related: ["carakasamhita"], why: "Ayurvedic surgery, attributed to Sushruta" },
  "astadhyayi": { cards: ["panini"], related: ["nirukta"], why: "Panini's grammar" },
  "arthasastra": { related: ["manusmrti"], why: "Statecraft" },
};
const idSet = new Set(FIGURES.map((f) => f.id)), textSet = new Set(INDEX.map((t) => t.id)), nameOf = new Map(FIGURES.map((f) => [f.id, f.name]));
const titleOf = new Map(INDEX.map((t) => [t.id, t.title]));
export type Links = { why: string; cards: { id: string; name: string }[]; texts: { id: string; title: string }[] };

/** Connections for one text: figure cards, related texts and, for an Upanishad, its Veda and sister Upanishads. */
export function linksFor(id: string): Links | null {
  const t = INDEX.find((x) => x.id === id) as ({ note?: string } | undefined);
  let r = R[id];
  if (!r && id.startsWith("upanishad-")) {
    const veda = t?.note?.match(/Attached to the ([A-Za-z ]+)\./)?.[1];
    const same = INDEX.filter((x) => x.id.startsWith("upanishad-") && x.id !== id && (x as { note?: string }).note?.includes(`Attached to the ${veda}.`)).slice(0, 6).map((x) => x.id);
    const vedaText = veda === "Rigveda" ? "rigveda" : veda === "Samaveda" ? "samaveda" : veda === "Atharvaveda" ? "atharvaveda" : veda?.includes("Yajurveda") ? "shukla-yajurveda" : "";
    r = { related: [...(vedaText ? [vedaText] : []), ...same], why: `Listed with the ${veda ?? "Vedas"} in the Muktika tradition` };
  }
  if (!r) return null;
  const cards = (r.cards ?? []).filter((c) => idSet.has(c)).map((c) => ({ id: c, name: nameOf.get(c)! }));
  const texts = (r.related ?? []).filter((c) => textSet.has(c) && c !== id).map((c) => ({ id: c, title: titleOf.get(c)! }));
  return cards.length || texts.length ? { why: r.why, cards, texts } : null;
}
/** Treasure texts that mention a figure card, for the card page. */
export function textsForCard(cardId: string): { id: string; title: string }[] {
  return Object.entries(R).filter(([tid, r]) => textSet.has(tid) && r.cards?.includes(cardId)).map(([tid]) => ({ id: tid, title: titleOf.get(tid)! }));
}
