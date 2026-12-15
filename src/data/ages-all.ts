import { BASE_EVENTS, type AgeEvent } from "./ages";
import { MORE_EVENTS } from "./ages-more";
import { BATCH_EVENTS } from "./ages-batches";

export type Era = { id: number; name: string; short: string; span: string; intro: string };
export const ERAS: Era[] = [
  { id: 0, short: "Yugas", name: "Yugas of tradition", span: "Traditional cycles", intro: "The Puranas and epics measure time in kalpas, manvantaras and four yugas. These records are sacred narrative and traditional counting. They are kept apart from the documented dates of later eras, and none is presented as archaeology." },
  { id: 1, short: "Neolithic", name: "Neolithic", span: "c. 10,000 to 3300 BCE", intro: "Rock shelters, the first farmers and herders, and early villages of the subcontinent. The evidence is archaeological, so dates are estimates from digs and carbon dating, and the names of peoples are unknown." },
  { id: 2, short: "Indus", name: "Indus-Sarasvati", span: "c. 3300 to 1300 BCE", intro: "The Harappan cities of the Indus and Ghaggar-Hakra basins, their seals, weights and drains. The script is undeciphered, so what they believed is interpreted rather than known." },
  { id: 3, short: "Vedic", name: "Vedic age", span: "c. 1500 to 600 BCE", intro: "The Rigveda and the later Vedic texts, the ritual world of the Brahmanas, and the first Upanishads. Dates are scholarly estimates from language and from the order of texts." },
  { id: 4, short: "Sramana", name: "Mahajanapadas and Sramanas", span: "c. 600 to 322 BCE", intro: "Sixteen states rise on the Gangetic plain, while the Buddha, Mahavira and other wandering teachers challenge Vedic authority. Persians and Greeks reach the north-west." },
  { id: 5, short: "Maurya", name: "Maurya age", span: "322 to 185 BCE", intro: "India's first large empire, the statecraft of the Arthashastra, and Ashoka's inscriptions, which are the earliest deciphered Indian writing and dated by his own regnal years." },
  { id: 6, short: "Classical", name: "Classical formation", span: "185 BCE to 320 CE", intro: "Shungas, Indo-Greeks, Satavahanas and Kushanas. Sangam poems, the epics, the law books, the science of medicine and astronomy, the first stone images and cave temples all take shape." },
  { id: 7, short: "Gupta", name: "Gupta age", span: "320 to 550 CE", intro: "Sanskrit poetry and drama, mathematics and astronomy, the first stone temples, and the Puranas in written form. It is often called classical, a label that simplifies a complex period." },
  { id: 8, short: "Acharyas", name: "Temples and Acharyas", span: "550 to 900 CE", intro: "Chalukya and Pallava temple building, the Alvars and Nayanars, Shankara and the Advaita and Mimamsa debates, and the first Arab and Pratihara contacts in the west." },
  { id: 9, short: "Chola", name: "Chola and Rajput age", span: "900 to 1206 CE", intro: "Imperial Cholas, the Rajput kingdoms, great temples from Khajuraho to Puri, the raids of Mahmud and the Ghurid conquest, and the learning of Bhaskara II and Hemachandra." },
  { id: 10, short: "Sultanate", name: "Sultanate", span: "1206 to 1526 CE", intro: "The Delhi Sultanate and regional courts. Violence and reuse of temple stone sit beside Persian-Hindavi poets, bhakti saints and new regional kingdoms." },
  { id: 11, short: "Vijayanagara", name: "Vijayanagara", span: "1336 to 1646 CE", intro: "A southern empire that backed temples, Telugu, Kannada and Sanskrit letters, Carnatic music, and trade. Hampi is its surviving capital." },
  { id: 12, short: "Bhakti", name: "Bhakti", span: "c. 1100 to 1500 CE", intro: "Devotional poet-saints sing in the languages people speak, often against caste and ritual: Basava, Namdev, Ramananda, Kabir, Vallabha, Chaitanya." },
  { id: 13, short: "Mughal", name: "Mughal age", span: "1526 to 1707 CE", intro: "The Mughal Empire: Akbar's policy of conciliation and translation, Dara Shukoh's Upanishads, and Aurangzeb's orders on temples and the jizya, alongside Rajput, Ahom and Maratha resistance." },
  { id: 14, short: "Zenith", name: "Bhakti zenith", span: "c. 1500 to 1700 CE", intro: "The age of Tulsidas, Mirabai, Surdas, Tukaram and Eknath, the Goswamis of Vrindavan, Tansen's music, and later Vedanta in Kashi." },
  { id: 15, short: "Maratha", name: "Maratha Svarajya and Peshwa", span: "1630 to 1818 CE", intro: "Shivaji's state and the Peshwas, the Maratha reach to Delhi, Ahilyabai's temple rebuilding, Jai Singh's observatories and the fall of the Peshwa to the Company." },
  { id: 16, short: "Company", name: "Company, Crown and Renaissance", span: "1757 to 1947 CE", intro: "British rule, European study of Sanskrit, and the Hindu reform and revival: the Brahmo and Arya Samajes, Ramakrishna, Vivekananda, and the first Hindu communities overseas." },
  { id: 17, short: "Republic", name: "Republic of India", span: "1947 to 1999 CE", intro: "A secular constitution and a new law for Hindus, public religion on television, new orders and teachers, contested sites such as Ayodhya, and heritage listing." },
  { id: 18, short: "21st c.", name: "Twenty-first century", span: "2000 onward", intro: "UNESCO recognition of Hindu heritage, new temples at home and abroad, and rulings on law and sacred sites. Present events are recorded from public sources and may still be developing." },
  { id: 19, short: "Foretold", name: "What the Puranas foretell", span: "Foretold and scheduled", intro: "The Puranas' signs of Kali, Kalki, the next Manus and the dissolutions, which are scriptural promises and not predictions; and dated gatherings such as the Kumbh cycles, which are expected dates to confirm officially." },
];

// the eras of the 75 first records
const OLD: Record<string, [number, string, number?]> = {
  kalpa: [0, "Creation and cycles", 10], manvantara: [0, "Creation and cycles", 13], yugas: [0, "Creation and cycles", 14], "samudra-manthana": [0, "Satya Yuga", 21], prahlada: [0, "Satya Yuga", 22],
  "ramayana-age": [0, "Treta Yuga", 32], "mahabharata-war": [0, "Dvapara Yuga", 37], "kali-begins": [0, "Kali Yuga", 40],
  "indus-mature": [2, "Cities and crafts"], dholavira: [2, "Cities and crafts"],
  rigveda: [3, "Samhitas and hymns"], brahmanas: [3, "Brahmanas and ritual"], upanishads: [3, "Upanishads and thought"],
  mahajanapadas: [4, "States and invasions"], panini: [4, "Learning and law"],
  maurya: [5, "Empire and statecraft"], "ashoka-edicts": [5, "Ashoka and dhamma"],
  "natya-shastra": [6, "Texts and learning"], "charaka-sushruta": [6, "Texts and learning"], "yoga-sutras": [6, "Texts and learning"], "bhagavad-gita-text": [6, "Texts and learning"], bakhshali: [6, "Texts and learning"],
  gupta: [7, "Gupta rulers"], "brahma-sutras": [7, "Art, science and letters"], aryabhata: [7, "Science and mathematics"], nalanda: [7, "Temples, art and letters"], champa: [7, "Temples, art and letters"],
  "pallava-temples": [8, "Temples and architecture"], kailasa: [8, "Temples and architecture"], shankara: [8, "Acharyas and philosophy"], prambanan: [8, "Temples and architecture"], brahmagupta: [8, "Acharyas and philosophy"], "hindu-shahi": [9, "Raids and rebuilding"],
  "chola-brihadisvara": [9, "Chola world"], "chola-srivijaya": [9, "Chola world"], ramanuja: [9, "Science, letters and shrines"], "angkor-wat": [9, "Chola world"], konark: [9, "Science, letters and shrines"],
  madhva: [12, "Devotion in the south and west"], majapahit: [10, "Regional courts"], "madhava-series": [10, "Cultural exchange"], vijayanagara: [11, "Rise and rulers"], "hatha-yoga": [14, "Music and philosophy"],
  chaitanya: [12, "Devotion in the north"], "bhakti-poets": [14, "Rama and Krishna devotion"], shivaji: [15, "Shivaji and Svarajya"], asi: [16, "Reform and education"],
  brahmo: [16, "Reform and education"], "sati-ban": [16, "Company and Crown"], "phule-school": [16, "Reform and education"], "widow-remarriage": [16, "Reform and education"], "arya-samaj": [16, "Reform and education"], "narayana-guru": [16, "Saints, teachers and the diaspora"],
  "chicago-1893": [16, "Saints, teachers and the diaspora"], rkm: [16, "Reform and education"], mahad: [16, "Reform and education"], travancore: [16, "Reform and education"],
  independence: [17, "Nation and law"], constitution: [17, "Nation and law"], "somnath-1951": [17, "Heritage and learning"], "hindu-code": [17, "Nation and law"], iskcon: [17, "Spread abroad"], "places-of-worship": [17, "Nation and law"],
  nmm: [18, "UNESCO and heritage"], "yoga-day": [18, "Global spread and numbers"], "kumbh-unesco": [18, "UNESCO and heritage"], "kashi-corridor": [18, "Temples and rituals"], "ram-mandir": [18, "Temples and rituals"], "maha-kumbh-2025": [18, "Temples and rituals"],
  kalki: [19, "Kalki and the turning of the age"], "kali-end": [19, "Cycles that return"], "next-manu": [19, "Cycles that return"], pralaya: [19, "Cycles that return"], "kumbh-2027": [19, "Scheduled gatherings"], "maha-kumbh-next": [19, "Scheduled gatherings"],
};
const oldTagged: AgeEvent[] = BASE_EVENTS.map((x) => { const t = OLD[x.id]; if (!t) throw new Error(`no era for ${x.id}`); return { ...x, era: t[0], sub: t[1], year: t[2] ?? x.year }; });

// within an era, records are grouped by sub-category (in order of each group's earliest date), then by date
const all = [...oldTagged.filter((x) => x.id !== "kumbh-2027"), ...MORE_EVENTS, ...BATCH_EVENTS];
const subFirst = new Map<string, number>();
for (const x of all) { const k = `${x.era}|${x.sub}`; subFirst.set(k, Math.min(subFirst.get(k) ?? Infinity, x.year)); }
export const EVENTS: AgeEvent[] = all.sort((a, b) => (a.era! - b.era!) || (subFirst.get(`${a.era}|${a.sub}`)! - subFirst.get(`${b.era}|${b.sub}`)!) || (a.sub! < b.sub! ? -1 : a.sub! > b.sub! ? 1 : 0) || (a.year - b.year));
export { CATEGORIES, EVIDENCE } from "./ages";
export type { AgeEvent } from "./ages";
