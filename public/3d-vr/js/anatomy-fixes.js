// Corrections to the Anatomy view's default labels (js/anatomy.js). A shared part tags what it
// makes by what it is called in the kit, and the kit's name is not always the right word on a
// particular building: a pot finial is a kalasha on a temple and only a finial on the Gateway of
// India; the block that makes a monastery's assembly hall also makes the Leh Palace. These rules
// come from reading the list `node tools/check-anatomy.mjs` prints for every monument.
//
// kindOf(monument, key): the glossary kind a default tag is shown as on that monument (an entry
// of js/data.js), or null to leave it out. localOf(monument, kind, entry): the word for it used
// in India, where that word belongs to the monument's own tradition.

// Monuments in the European and modern traditions, by the `style` in js/data.js.
const WESTERN = /Colonial|Gothic|Neoclass|Baroque|Portuguese|Victorian|Deco|Modern|Contempor|Renaissance|Lutyens|Greek|Italian|Venetian|Expression|Brutal|Cantilever|Cable|truss|Memorial arch|Indo-British|Monumental/i;
// Those of the Persianate court traditions, whose terms are Persian and Urdu.
const PERSIANATE = /Mughal|Islam|Afghan|Deccan|Qutb|Nawabi|Rajput|Sikh|Saracenic|Maratha|Bundela|Tughlaq/i;
// Temples and the early sites, whose terms are Sanskrit and the regional languages.
const TEMPLE = /Nagara|Dravid|Kalinga|Jain|Hoysala|Maru|Kakatiya|Vijayanagar|Kerala|Chalukya|Pallava|Chola|Bhumija|Gupta|Buddhist|Rock-cut|Vesara|Himalayan|Nilachal|Bengal|Kashmiri|Monolithic/i;

// One monument's own corrections: key → kind, or null to leave the component out.
const PER = {
  // The palace is built of the block that makes a monastery's hall and its monks' houses.
  'leh-palace': { dukhang: 'mahal', quarters: 'wing' },
  // The wheel on these is the Ashoka Chakra, not a chariot's.
  'new-parliament-house': { wheel: 'chakra' },
  'supreme-court-of-india': { wheel: 'chakra' },
  // Pot finials on buildings that are not temples.
  'gateway-of-india': { kalasha: 'finial' },
  'india-gate': { kalasha: 'finial' },
  'old-parliament-house': { kalasha: 'finial' },
  'bekal-fort': { kalasha: 'finial' },
  'senate-house-chennai': { kalasha: 'finial' },
  'karla-caves': { kalasha: 'finial' },
};

export function kindOf(mo, key) {
  const own = PER[mo.id];
  if (own && key in own) return own[key];
  // The classical surround with a pediment frames windows as often as doors on these buildings.
  if (key === 'doorway' && WESTERN.test(mo.style)) return 'opening';
  return key;
}

const PERSIAN_WORDS = new Set(['dome', 'arch', 'tower', 'parapet', 'gateway', 'plinth', 'pool', 'pavilion', 'courtyard', 'tomb', 'mahal', 'durbar', 'citadel', 'moat', 'minaret', 'chamber', 'mosque', 'prayerhall', 'cloister', 'screen', 'bastion', 'finial']);
const SANSKRIT_WORDS = new Set(['column', 'pillar', 'flag', 'bell', 'lotus', 'wheel']);
export function localOf(mo, kind, entry) {
  if (!entry.local) return '';
  if (PERSIAN_WORDS.has(kind)) return PERSIANATE.test(mo.style) ? entry.local : '';
  if (SANSKRIT_WORDS.has(kind)) return TEMPLE.test(mo.style) && !PERSIANATE.test(mo.style) ? entry.local : '';
  return WESTERN.test(mo.style) && !TEMPLE.test(mo.style) && !PERSIANATE.test(mo.style) ? '' : entry.local;
}
