// Original text for the Divine Library. Sources name the scripture a reader can check.
import { MORE } from "./library-decks";
import { SETS } from "./library-sets";
import { CORE_KINDS, FACTS, HOW, KINDS, ORDER, parse } from "./library-relations";
import wiki from "./library-wiki.json"; // made by scripts/import-library-wiki.mts

export const GROUPS = {
  supreme: { label: "Supreme & Trimurti", colour: "#fff1a8", ink: "#d99a00", source: "Upanishads and Puranas" },
  vedic: { label: "Vedic Devas", colour: "#ffb347", ink: "#ee7f00", source: "Rigveda" },
  shaiva: { label: "Shiva & His Forms", colour: "#9aa8ff", ink: "#5566ee", source: "Shiva Purana; Skanda Purana" },
  puranic: { label: "Puranic Devas", colour: "#ffd966", ink: "#bf8f00", source: "The Puranas" },
  vishnu: { label: "Vishnu & Avatars", colour: "#5fb8ff", ink: "#1c86d8", source: "Vishnu Purana; Bhagavata Purana" },
  krishna: { label: "Krishna's World", colour: "#4f86f7", ink: "#2c58dd", source: "Bhagavata Purana, canto 10; Harivamsha" },
  devi: { label: "Devi & Shakti", colour: "#ff6f9c", ink: "#e23b75", source: "Devi Mahatmya; Devi Bhagavata" },
  tantric: { label: "Tantric Deities", colour: "#d14fd1", ink: "#b02cb0", source: "Shakta Tantra traditions" },
  ramayana: { label: "Ramayana", colour: "#7ed67e", ink: "#26a047", source: "Valmiki Ramayana and later tellings" },
  mahabharata: { label: "Mahabharata", colour: "#c4d65a", ink: "#82a000", source: "Mahabharata" },
  rishis: { label: "Rishis & Prajapatis", colour: "#f3ead8", ink: "#8c6b34", source: "Upanishads, epics and Puranas" },
  asura: { label: "Asuras & Rakshasas", colour: "#ef5b45", ink: "#dd3f27", source: "Epics and Puranas" },
  beings: { label: "Nagas & Divine Beings", colour: "#b79cff", ink: "#7650dd", source: "Epics and Puranas" },
  grahas: { label: "Grahas & Nakshatras", colour: "#8fe3e0", ink: "#10a39d", source: "Taittiriya Brahmana; Jyotisha texts" },
  kings: { label: "Kings & Lineages", colour: "#d9a066", ink: "#b5702a", source: "Puranic genealogies" },
  saints: { label: "Saints, Acharyas & Moderns", colour: "#ff8f3f", ink: "#ef6a16", source: "Their works and traditional biographies" },
  folk: { label: "Regional & Folk", colour: "#3fbf9f", ink: "#10a07a", source: "Living regional tradition" },
  cosmos: { label: "Pre-Vedic & Indus", colour: "#aab6d6", ink: "#5a6a94", source: "Archaeology of the Indus Valley" },
} as const;
export type Group = keyof typeof GROUPS;
export type Figure = { id: string; name: string; deva: string; group: Group; about: string; source: string };

const f = (id: string, name: string, deva: string, group: Group, about: string, source: string): Figure => ({ id, name, deva, group, about, source });

const CORE: Figure[] = [
  f("brahma", "Brahma", "ब्रह्मा", "puranic", "The creator among the Trimurti, shown with four faces.", "Vishnu Purana, book 1"),
  f("vishnu", "Vishnu", "विष्णु", "vishnu", "The preserver, who descends in many forms to restore dharma.", "Vishnu Purana; Bhagavata Purana"),
  f("shiva", "Shiva", "शिव", "puranic", "The great ascetic and lord of transformation, dwelling on Kailasa.", "Shiva Purana; Shvetashvatara Upanishad"),
  f("ganesha", "Ganesha", "गणेश", "puranic", "The elephant-headed remover of obstacles, worshipped first.", "Shiva Purana, Rudra Samhita"),
  f("kartikeya", "Kartikeya", "कार्तिकेय", "puranic", "Commander of the army of the gods, also called Skanda and Murugan.", "Skanda Purana"),
  f("indra", "Indra", "इन्द्र", "vedic", "King of the gods and wielder of the thunderbolt.", "Rigveda 1.32"),
  f("surya", "Surya", "सूर्य", "vedic", "The Sun, invoked daily by worshippers.", "Rigveda 1.50"),
  f("vayu", "Vayu", "वायु", "vedic", "God of wind and breath.", "Rigveda 10.168"),
  f("yama", "Yama", "यम", "vedic", "Lord of death and judge of deeds.", "Katha Upanishad"),
  f("parvati", "Parvati", "पार्वती", "devi", "Daughter of the Himalaya and consort of Shiva.", "Shiva Purana; Kumarasambhava"),
  f("sati", "Sati", "सती", "devi", "Daughter of Daksha and first consort of Shiva.", "Bhagavata Purana, canto 4"),
  f("durga", "Durga", "दुर्गा", "devi", "The warrior goddess formed from the radiance of the gods.", "Devi Mahatmya"),
  f("kali", "Kali", "काली", "devi", "The fierce goddess of time who springs from Durga's brow.", "Devi Mahatmya, chapter 7"),
  f("lakshmi", "Lakshmi", "लक्ष्मी", "devi", "Goddess of fortune, who rose from the churned ocean.", "Vishnu Purana 1.9; Shri Sukta"),
  f("saraswati", "Saraswati", "सरस्वती", "devi", "Goddess of speech, learning and music.", "Rigveda 6.61"),
  f("ganga", "Ganga", "गङ्गा", "devi", "The river goddess who came down from heaven to earth.", "Ramayana, Bala Kanda"),
  f("matsya", "Matsya", "मत्स्य", "vishnu", "The fish form that saved Manu from the great flood.", "Bhagavata Purana 8.24"),
  f("kurma", "Kurma", "कूर्म", "vishnu", "The tortoise form that bore the mountain during the churning.", "Bhagavata Purana 8.7"),
  f("varaha", "Varaha", "वराह", "vishnu", "The boar form that lifted the Earth from the waters.", "Bhagavata Purana, canto 3"),
  f("narasimha", "Narasimha", "नरसिंह", "vishnu", "The man-lion who came out of a pillar to protect a child devotee.", "Bhagavata Purana, canto 7"),
  f("vamana", "Vamana", "वामन", "vishnu", "The small student who measured the worlds in three steps.", "Bhagavata Purana, canto 8"),
  f("parashurama", "Parashurama", "परशुराम", "vishnu", "The warrior sage who carries an axe.", "Mahabharata; Bhagavata Purana 9.15"),
  f("rama", "Rama", "राम", "vishnu", "Prince of Ayodhya, the model of righteous conduct.", "Valmiki Ramayana"),
  f("krishna", "Krishna", "कृष्ण", "vishnu", "Teacher of the Gita, beloved of Vraja and friend of the Pandavas.", "Bhagavata Purana, canto 10; Bhagavad Gita"),
  f("sita", "Sita", "सीता", "ramayana", "Daughter of the Earth and wife of Rama.", "Valmiki Ramayana"),
  f("lakshmana", "Lakshmana", "लक्ष्मण", "ramayana", "Rama's brother, who went with him to the forest.", "Valmiki Ramayana"),
  f("bharata", "Bharata", "भरत", "ramayana", "Rama's brother, who ruled only as his deputy.", "Valmiki Ramayana, Ayodhya Kanda"),
  f("dasharatha", "Dasharatha", "दशरथ", "ramayana", "King of Ayodhya.", "Valmiki Ramayana"),
  f("hanuman", "Hanuman", "हनुमान्", "ramayana", "The mighty vanara whose strength is matched by his devotion.", "Valmiki Ramayana, Sundara Kanda"),
  f("sugriva", "Sugriva", "सुग्रीव", "ramayana", "The vanara king who allied with Rama.", "Valmiki Ramayana, Kishkindha Kanda"),
  f("ravana", "Ravana", "रावण", "ramayana", "The learned, ten-headed king of Lanka.", "Valmiki Ramayana"),
  f("vibhishana", "Vibhishana", "विभीषण", "ramayana", "Ravana's brother, who chose dharma over family.", "Valmiki Ramayana, Yuddha Kanda"),
  f("arjuna", "Arjuna", "अर्जुन", "mahabharata", "The great archer who heard the Gita on the battlefield.", "Mahabharata; Bhagavad Gita"),
  f("bhima", "Bhima", "भीम", "mahabharata", "The strongest of the Pandavas.", "Mahabharata"),
  f("yudhishthira", "Yudhishthira", "युधिष्ठिर", "mahabharata", "The eldest Pandava, known for truthfulness.", "Mahabharata"),
  f("draupadi", "Draupadi", "द्रौपदी", "mahabharata", "Queen of the Pandavas, born from the sacrificial fire.", "Mahabharata, Adi Parva"),
  f("karna", "Karna", "कर्ण", "mahabharata", "The generous warrior, son of Kunti and the Sun.", "Mahabharata"),
  f("kunti", "Kunti", "कुन्ती", "mahabharata", "Mother of Karna and of three of the Pandavas.", "Mahabharata, Adi Parva"),
  f("bhishma", "Bhishma", "भीष्म", "mahabharata", "The grandsire of the Kurus, bound by his great vow.", "Mahabharata"),
  f("vyasa", "Vyasa", "व्यास", "rishis", "The sage who composed the Mahabharata.", "Mahabharata, Adi Parva"),
  f("valmiki", "Valmiki", "वाल्मीकि", "rishis", "The first poet, composer of the Ramayana.", "Valmiki Ramayana, Bala Kanda"),
  f("narada", "Narada", "नारद", "rishis", "The wandering sage and singer of Vishnu's names.", "Bhagavata Purana, canto 1"),
  f("prahlada", "Prahlada", "प्रह्लाद", "rishis", "The boy whose devotion did not waver.", "Bhagavata Purana, canto 7"),
  f("markandeya", "Markandeya", "मार्कण्डेय", "rishis", "The sage of long life, in whose Purana the Devi Mahatmya is told.", "Markandeya Purana"),
  f("hiranyakashipu", "Hiranyakashipu", "हिरण्यकशिपु", "asura", "The asura king who demanded to be worshipped as supreme.", "Bhagavata Purana, canto 7"),
  f("hiranyaksha", "Hiranyaksha", "हिरण्याक्ष", "asura", "The asura slain by the boar avatar.", "Bhagavata Purana, canto 3"),
  f("bali", "Bali", "बलि", "asura", "The generous asura king who gave all he had.", "Bhagavata Purana, canto 8"),
  f("mahishasura", "Mahishasura", "महिषासुर", "asura", "The buffalo demon who drove the gods from heaven.", "Devi Mahatmya, chapters 2-3"),
  f("kamsa", "Kamsa", "कंस", "krishna", "The tyrant of Mathura.", "Bhagavata Purana, canto 10"),
  f("daksha", "Daksha", "दक्ष", "rishis", "A lord of creatures whose sacrifice excluded Shiva.", "Bhagavata Purana, canto 4"),
  f("manu", "Manu", "मनु", "kings", "The forefather of humanity in the present age.", "Shatapatha Brahmana 1.8.1"),
  f("garuda", "Garuda", "गरुड", "beings", "The great eagle who carries Vishnu.", "Mahabharata, Adi Parva"),
  f("nandi", "Nandi", "नन्दी", "beings", "The bull who carries Shiva and guards his door.", "Shiva Purana"),
  f("shesha", "Shesha", "शेष", "beings", "The endless serpent on whom Vishnu rests.", "Bhagavata Purana, canto 5"),
  f("vasuki", "Vasuki", "वासुकि", "beings", "The serpent used as the churning rope.", "Mahabharata, Adi Parva"),
  f("dhruva", "Dhruva", "ध्रुव", "kings", "The child whose steady penance won him the place of the pole star.", "Bhagavata Purana 4.8-12"),
  f("uttanapada", "Uttanapada", "उत्तानपाद", "kings", "The king who was Dhruva's father.", "Bhagavata Purana, canto 4"),
  f("suniti", "Suniti", "सुनीति", "kings", "Dhruva's mother, who turned his hurt towards God.", "Bhagavata Purana 4.8"),
  f("radha", "Radha", "राधा", "krishna", "The beloved of Krishna and the heart of devotion in Vraja.", "Gita Govinda; Brahma Vaivarta Purana"),
  f("balarama", "Balarama", "बलराम", "krishna", "Krishna's elder brother, who carries the plough.", "Bhagavata Purana, canto 10"),
  f("aditi", "Aditi", "अदिति", "vedic", "Mother of the Adityas, the gods of light.", "Rigveda 1.89; Bhagavata Purana 8.16-18"),
  f("sanjna", "Sanjna", "संज्ञा", "puranic", "Wife of Surya, who could not at first bear his blaze.", "Vishnu Purana 3.2"),
  f("shani", "Shani", "शनि", "grahas", "The slow-moving graha, Saturn, who weighs deeds.", "Vishnu Purana 3.2"),
  f("aruna", "Aruna", "अरुण", "beings", "The dawn, charioteer of the Sun.", "Mahabharata, Adi Parva"),
  f("agastya", "Agastya", "अगस्त्य", "rishis", "The sage who taught Rama the hymn to the Sun.", "Valmiki Ramayana, Yuddha Kanda"),
  f("devasena", "Devasena", "देवसेना", "devi", "Consort of Kartikeya.", "Mahabharata, Vana Parva"),
  f("valli", "Valli", "वल्ली", "devi", "The hill girl whom Murugan wed, much loved in Tamil tradition.", "Kanda Puranam (Tamil)"),
  f("tarakasura", "Tarakasura", "तारकासुर", "asura", "The asura whom only a son of Shiva could defeat.", "Shiva Purana, Rudra Samhita"),
  f("siddhi", "Siddhi", "सिद्धि", "devi", "Success personified, wed to Ganesha with Buddhi.", "Shiva Purana, Rudra Samhita"),
  f("gajamukha", "Gajamukhasura", "गजमुखासुर", "asura", "An asura who, in one tradition, was subdued and became Ganesha's mouse.", "Regional Ganapati traditions"),
];

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

const extra = Object.entries(MORE).flatMap(([group, block]) => block.trim().split("\n").filter(Boolean).map((line) => {
  const [name, deva, about, links] = line.split("|");
  return { figure: f(slug(name), name, deva, group as Group, about, GROUPS[group as Group].source), links: links.split(",").filter(Boolean).map((l) => l.split(":")) };
}));

// where a first-draft card belongs among the owner's decks
const MOVED: Record<string, Group> = {
  brahma: "supreme", vishnu: "supreme", shiva: "supreme", brahman: "supreme", "adi-shakti": "supreme",
  nataraja: "shaiva", dakshinamurti: "shaiva", virabhadra: "shaiva", bhairava: "shaiva", ardhanarishvara: "shaiva", rudra: "shaiva", harihara: "shaiva", sharabha: "shaiva",
  hiranyagarbha: "vedic", purusha: "vedic", prakriti: "vedic", kala: "shaiva",
};

export const written: Figure[] = [...CORE, ...extra.map((x) => x.figure)].map((x) => ({ ...x, group: MOVED[x.id] ?? x.group }));

const taken = new Set(written.map((x) => x.id));
const imported = wiki.cards.filter((c) => !taken.has(c.id) && taken.add(c.id));

export const FIGURES: Figure[] = [...written, ...imported.map((c) => f(c.id, c.name, c.deva, c.group as Group, c.about, "Wikipedia"))];
export const IMAGES: Record<string, string> = wiki.images;

/** Each link is [one, other, sentence], so a path between two figures reads as a story. */
const CORE_LINKS: [string, string, string][] = [
  ["brahma", "vishnu", "Brahma is born on a lotus rising from Vishnu's navel."],
  ["brahma", "saraswati", "Saraswati is the consort of Brahma."],
  ["brahma", "daksha", "Daksha is a mind-born son of Brahma."],
  ["brahma", "narada", "Narada is a mind-born son of Brahma."],
  ["vishnu", "lakshmi", "Lakshmi is the consort of Vishnu."],
  ["vishnu", "garuda", "Garuda carries Vishnu."],
  ["vishnu", "shesha", "Vishnu rests on the coils of Shesha."],
  ["vishnu", "narada", "Narada sings the praise of Vishnu."],
  ...(["matsya", "kurma", "varaha", "narasimha", "vamana", "parashurama", "rama", "krishna"].map((id) => ["vishnu", id, `${id[0].toUpperCase()}${id.slice(1)} is an avatar of Vishnu.`]) as [string, string, string][]),
  ["shiva", "parvati", "Parvati is the consort of Shiva."],
  ["shiva", "sati", "Sati was the first consort of Shiva."],
  ["sati", "daksha", "Sati is the daughter of Daksha."],
  ["sati", "parvati", "Sati is born again as Parvati."],
  ["shiva", "nandi", "Nandi is the mount of Shiva."],
  ["shiva", "vasuki", "Shiva wears Vasuki around his neck."],
  ["shiva", "ganga", "Shiva caught the falling Ganga in his matted hair."],
  ["shiva", "ganesha", "Ganesha is the son of Shiva and Parvati."],
  ["parvati", "ganesha", "Parvati formed Ganesha."],
  ["shiva", "kartikeya", "Kartikeya is the son of Shiva."],
  ["shiva", "markandeya", "Shiva saved Markandeya from death."],
  ["yama", "markandeya", "Yama came to take Markandeya and was turned back."],
  ["parvati", "durga", "Parvati and Durga are revered as forms of the one Devi."],
  ["durga", "kali", "Kali springs from the brow of Durga."],
  ["durga", "mahishasura", "Durga slew Mahishasura."],
  ["durga", "markandeya", "The story of Durga is told in the Markandeya Purana."],
  ["indra", "mahishasura", "Mahishasura drove Indra from heaven."],
  ["lakshmi", "kurma", "Lakshmi rose from the ocean churned on Kurma's back."],
  ["kurma", "vasuki", "Vasuki was the rope for the churning that Kurma supported."],
  ["matsya", "manu", "Matsya saved Manu from the flood."],
  ["varaha", "hiranyaksha", "Varaha slew Hiranyaksha."],
  ["hiranyaksha", "hiranyakashipu", "Hiranyaksha and Hiranyakashipu are brothers."],
  ["narasimha", "hiranyakashipu", "Narasimha destroyed Hiranyakashipu."],
  ["prahlada", "hiranyakashipu", "Prahlada is the son of Hiranyakashipu."],
  ["narasimha", "prahlada", "Narasimha protected Prahlada."],
  ["narada", "prahlada", "Narada taught Prahlada before his birth."],
  ["prahlada", "bali", "Bali is the grandson of Prahlada."],
  ["vamana", "bali", "Vamana asked Bali for three steps of land."],
  ["rama", "sita", "Sita is the wife of Rama."],
  ["rama", "lakshmana", "Lakshmana is the brother of Rama."],
  ["rama", "bharata", "Bharata is the brother of Rama."],
  ["rama", "dasharatha", "Rama is the son of Dasharatha."],
  ["rama", "hanuman", "Hanuman serves Rama."],
  ["rama", "sugriva", "Rama and Sugriva made an alliance."],
  ["rama", "ravana", "Rama defeated Ravana."],
  ["rama", "parashurama", "Parashurama challenged Rama after the bow was broken."],
  ["sita", "ravana", "Ravana carried Sita away to Lanka."],
  ["hanuman", "sita", "Hanuman found Sita in Lanka."],
  ["hanuman", "sugriva", "Hanuman is the minister of Sugriva."],
  ["hanuman", "vayu", "Hanuman is the son of Vayu."],
  ["ravana", "vibhishana", "Vibhishana is the brother of Ravana."],
  ["vibhishana", "rama", "Vibhishana took refuge with Rama."],
  ["valmiki", "sita", "Valmiki sheltered Sita in his hermitage."],
  ["narada", "valmiki", "Narada told Valmiki about Rama."],
  ["sugriva", "surya", "Sugriva is the son of Surya."],
  ["krishna", "arjuna", "Krishna taught the Gita to Arjuna."],
  ["krishna", "draupadi", "Krishna protected Draupadi in the Kuru court."],
  ["krishna", "kamsa", "Krishna slew Kamsa."],
  ["krishna", "kunti", "Kunti is the aunt of Krishna."],
  ["arjuna", "draupadi", "Arjuna won Draupadi at her svayamvara."],
  ["arjuna", "indra", "Arjuna is the son of Indra."],
  ["arjuna", "kunti", "Arjuna is the son of Kunti."],
  ["bhima", "kunti", "Bhima is the son of Kunti."],
  ["bhima", "vayu", "Bhima is the son of Vayu."],
  ["yudhishthira", "kunti", "Yudhishthira is the son of Kunti."],
  ["yudhishthira", "yama", "Yudhishthira is the son of Yama, lord of dharma."],
  ["karna", "kunti", "Karna is the first son of Kunti."],
  ["karna", "surya", "Karna is the son of Surya."],
  ["karna", "arjuna", "Karna and Arjuna were great rivals."],
  ["karna", "parashurama", "Karna learned weapons from Parashurama."],
  ["bhishma", "ganga", "Bhishma is the son of Ganga."],
  ["bhishma", "parashurama", "Bhishma was a student of Parashurama."],
  ["bhishma", "arjuna", "Bhishma is the grandsire of Arjuna."],
  ["vyasa", "bhishma", "Vyasa tells the life of Bhishma in the Mahabharata."],
  ["vyasa", "yudhishthira", "Vyasa counselled Yudhishthira."],
  ["ganesha", "vyasa", "In a well-loved tradition, Ganesha wrote as Vyasa recited."],
  ["dhruva", "vishnu", "Vishnu blessed Dhruva after his penance."],
  ["dhruva", "narada", "Narada gave Dhruva his mantra."],
  ["dhruva", "uttanapada", "Dhruva is the son of King Uttanapada."],
  ["dhruva", "suniti", "Suniti is the mother of Dhruva."],
  ["radha", "krishna", "Radha is the beloved of Krishna."],
  ["balarama", "krishna", "Balarama is the elder brother of Krishna."],
  ["balarama", "bhima", "Balarama taught Bhima to fight with the mace."],
  ["balarama", "shesha", "Balarama is revered as a descent of Shesha."],
  ["aditi", "surya", "Surya is a son of Aditi."],
  ["aditi", "indra", "Indra is a son of Aditi."],
  ["aditi", "vamana", "Vamana was born to Aditi."],
  ["surya", "sanjna", "Sanjna is the wife of Surya."],
  ["yama", "surya", "Yama is the son of Surya."],
  ["shani", "surya", "Shani is the son of Surya and Chhaya."],
  ["manu", "surya", "Vaivasvata Manu is the son of Surya."],
  ["aruna", "surya", "Aruna drives the chariot of Surya."],
  ["aruna", "garuda", "Aruna and Garuda are brothers."],
  ["hanuman", "surya", "Hanuman learned from Surya."],
  ["agastya", "rama", "Agastya taught Rama the Aditya Hridayam."],
  ["agastya", "surya", "The Aditya Hridayam taught by Agastya praises Surya."],
  ["ravana", "shiva", "Ravana was a devotee of Shiva."],
  ["kartikeya", "parvati", "Kartikeya is honoured as the son of Parvati."],
  ["kartikeya", "ganesha", "Ganesha and Kartikeya are brothers."],
  ["kartikeya", "devasena", "Devasena is the consort of Kartikeya."],
  ["indra", "devasena", "Indra gave Devasena in marriage to Kartikeya."],
  ["kartikeya", "valli", "Murugan, who is Kartikeya, married Valli."],
  ["kartikeya", "tarakasura", "Kartikeya defeated Tarakasura."],
  ["ganesha", "siddhi", "Siddhi is a consort of Ganesha."],
  ["ganesha", "gajamukha", "Ganesha subdued Gajamukhasura."],
];

export const JOURNEYS: { id: string; title: string; text: string; steps: string[] }[] = [
  { id: "avatars", title: "The avatars of Vishnu", text: "Whenever the world is out of balance, Vishnu is said to descend. Walk from the fish that saved the Vedas to Krishna, who taught the Gita, and see how each descent answers a different crisis.", steps: ["matsya", "kurma", "varaha", "narasimha", "vamana", "parashurama", "rama", "krishna"] },
  { id: "devi", title: "The Goddess", text: "One power, many faces: from Sati's sacrifice to Parvati's penance, Durga's victory, Kali's fury and the gentler gifts of Lakshmi and Saraswati.", steps: ["sati", "parvati", "durga", "kali", "lakshmi", "saraswati"] },
  { id: "shiva", title: "Shiva's household", text: "Meet the family on Mount Kailasa: the ascetic lord, the mountain's daughter, two sons with very different temperaments, and the bull who waits at the door.", steps: ["shiva", "parvati", "ganesha", "kartikeya", "nandi"] },
  { id: "ramayana", title: "The road to Lanka", text: "From the palace at Ayodhya to the shores of Lanka: the exile, the abduction, the friendship with the Vanaras and the war that follows.", steps: ["dasharatha", "rama", "sita", "lakshmana", "ravana", "sugriva", "hanuman", "vibhishana"] },
  { id: "mahabharata", title: "The Mahabharata", text: "A family, a war and a teaching. Follow the narrator, the elders, the five brothers, their wife, their rival and the charioteer who spoke the Gita.", steps: ["vyasa", "bhishma", "kunti", "yudhishthira", "bhima", "arjuna", "draupadi", "karna", "krishna"] },
  { id: "mahavidyas", title: "The Ten Mahavidyas", text: "Ten great wisdom goddesses of the tantric tradition, from the fierce to the serene, each showing a different aspect of ultimate reality.", steps: ["kali", "tara", "shodashi", "bhuvaneshvari", "bhairavi", "chhinnamasta", "dhumavati", "bagalamukhi", "matangi", "kamala"] },
  { id: "navadurga", title: "The nine forms of Durga", text: "The nine forms honoured on the nine nights of Navaratri, one for each night, from the mountain's daughter to the giver of perfection.", steps: ["shailaputri", "brahmacharini", "chandraghanta", "kushmanda", "skandamata", "katyayani", "kalaratri", "mahagauri", "siddhidatri"] },
  { id: "navagraha", title: "The nine planets", text: "The Navagraha of Vedic astrology: the Sun, Moon and five planets, with the two shadow points, Rahu and Ketu, that cause eclipses.", steps: ["surya", "chandra", "mangala", "budha", "guru-graha", "shukra-graha", "shani", "rahu", "ketu"] },
  { id: "sages", title: "The great sages", text: "The seers to whom the Vedas were revealed and from whom many families trace their line.", steps: ["vasishtha", "vishvamitra", "atri", "bharadvaja", "gautama", "jamadagni", "kashyapa", "agastya"] },
  { id: "bhakti", title: "Saints of devotion", text: "Poets and teachers who sang of the divine in the language of the people, from Kabir's plain speech to Mirabai's songs for Krishna.", steps: ["kabir", "mirabai", "tulsidas", "surdas", "chaitanya", "tukaram", "ramana-maharshi", "vivekananda"] },
];

/** Each view puts a tradition's chosen deity (or deities) at the centre. "All" has no centre. */
export const LENSES: { id: string; label: string; centres: string[]; note: string }[] = [
  { id: "all", label: "All", centres: [], note: "Every figure and every thread together." },
  { id: "vaishnava", label: "Vaishnava", centres: ["vishnu"], note: "Vaishnava traditions place Vishnu at the heart of all." },
  { id: "shaiva", label: "Shaiva", centres: ["shiva"], note: "Shaiva traditions place Shiva at the heart of all." },
  { id: "shakta", label: "Shakta", centres: ["durga"], note: "Shakta traditions place the Goddess at the heart of all." },
  { id: "smarta", label: "Smarta", centres: ["ganesha", "vishnu", "shiva", "durga", "surya"], note: "Smarta worship honours five forms together: Ganesha, Vishnu, Shiva, Devi and Surya." },
  { id: "saura", label: "Saura", centres: ["surya"], note: "Saura traditions worship Surya, the Sun, as supreme." },
  { id: "ganapatya", label: "Ganapatya", centres: ["ganesha"], note: "Ganapatya traditions worship Ganesha as supreme." },
  { id: "kaumara", label: "Kaumara", centres: ["kartikeya"], note: "Kaumara traditions worship Kartikeya, or Murugan, as supreme." },
];

export const STARTERS = ["krishna", "durga", "ganesha", "shiva", "hanuman", "vishnu", "rama", "karna", "dhruva"];

export const byId = new Map(FIGURES.map((x) => [x.id, x]));

export type Relation = { from: string; kind: string; to: string; origin: "library" | "Wikidata" | "Wikipedia" };

const say = (from: string, kind: string, to: string) => `${byId.get(from)?.name} ${KINDS[kind]?.[0]} ${byId.get(to)?.name}.`;
const key = (a: string, b: string) => [a, b].sort().join("|");

const core: Relation[] = parse(CORE_KINDS).map(([from, kind, to]) => ({ from, kind, to, origin: "library" }));
const lines: Relation[] = extra.flatMap(({ figure, links }) => links.map(([kind, to]): Relation => ({ from: figure.id, kind, to, origin: "library" })));
const facts: Relation[] = parse(FACTS).map(([from, kind, to]) => ({ from, kind, to, origin: "library" }));
// a deed says more than the plain "stood against" or "form of" for the same two
const told = new Set(facts.map((r) => key(r.from, r.to)));
const own = [...core, ...lines.filter((r) => !(["foe", "form"].includes(r.kind) && told.has(key(r.from, r.to)))), ...facts];

// Wikidata fills family and teachers only where the library says nothing about the pair
const joined = new Set(own.map((r) => key(r.from, r.to)));
const data: Relation[] = (wiki.relations as string[][]).flatMap(([from, kind, to]) =>
  byId.has(from) && byId.has(to) && !joined.has(key(from, to)) ? [{ from, kind, to, origin: "Wikidata" as const }] : []);
for (const r of data) joined.add(key(r.from, r.to));
const mentions: Relation[] = imported.flatMap((c) => c.links.filter((to) => !joined.has(key(c.id, to))).map((to): Relation => ({ from: c.id, kind: "linked", to, origin: "Wikipedia" })));

// members of the same traditional set, joined only where nothing else is said about the pair
const setText = new Map<string, string>();
const counted: Relation[] = [];
for (const r of [...own, ...data, ...mentions]) joined.add(key(r.from, r.to));
for (const [title, ids] of SETS) {
  const members = [...new Set(ids)].filter((id) => byId.has(id));
  for (let i = 0; i < members.length; i++) for (let j = i + 1; j < members.length; j++) {
    const k = key(members[i], members[j]);
    if (joined.has(k)) continue;
    joined.add(k); setText.set(k, `${byId.get(members[i])!.name} and ${byId.get(members[j])!.name} are both among the ${title}.`);
    counted.push({ from: members[i], kind: "set", to: members[j], origin: "library" });
  }
}

export const RELATIONS: Relation[] = [...own, ...data, ...mentions, ...counted];

// sentences for the graph, the journeys and "connect two"
const written2 = new Set(CORE_LINKS.map(([a, b]) => key(a, b)));
export const LINKS: [string, string, string][] = [...CORE_LINKS, ...RELATIONS.filter((r) => r.origin !== "library" || !written2.has(key(r.from, r.to)))
  .map((r): [string, string, string] => [r.from, r.to, r.kind === "set" ? setText.get(key(r.from, r.to))! : r.origin === "Wikipedia" ? `The Wikipedia article on ${byId.get(r.from)?.name} mentions ${byId.get(r.to)?.name}.` : say(r.from, r.kind, r.to)])];

const female = new Set<string>(wiki.female), male = new Set<string>(wiki.male);
for (const { from, kind, to } of own) {
  if (["daughter", "wife", "mother", "sister"].includes(kind)) { female.add(from); male.delete(from); }
  if (["son", "husband", "father", "brother"].includes(kind)) { male.add(from); female.delete(from); }
  if (kind === "avatar" && from !== "matsya") male.add(from);
  if (kind === "wife" && !female.has(to)) male.add(to);
}
for (const f of written) if (f.group === "devi") female.add(f.id);

function heading(slot: string, other: string) {
  if (slot === "PARENT") return female.has(other) ? "Mother" : male.has(other) ? "Father" : "Parents";
  if (slot === "CHILD") return female.has(other) ? "Daughters" : male.has(other) ? "Sons" : "Children";
  return slot;
}

const sentences = new Map(CORE_LINKS.map(([a, b, text]) => [key(a, b), text]));
/** How two cards are joined, in a sentence: the retelling if there is one. */
function how({ from, kind, to, origin }: Relation) {
  if (kind === "set") return setText.get(key(from, to))!;
  if (origin === "Wikipedia") return `The Wikipedia article on ${byId.get(from)?.name} mentions ${byId.get(to)?.name}.`;
  if (origin === "Wikidata") return `${say(from, kind, to).slice(0, -1)}, as recorded in Wikidata.`;
  return HOW[`${from} ${kind} ${to}`] ?? sentences.get(key(from, to)) ?? say(from, kind, to);
}

const grouped = new Map<string, Map<string, Map<string, string>>>();
function put(id: string, title: string, other: string, text: string) {
  const mine = grouped.get(id) ?? grouped.set(id, new Map()).get(id)!;
  const under = mine.get(title) ?? mine.set(title, new Map()).get(title)!;
  if (!under.has(other)) under.set(other, text);
}
for (const r of RELATIONS) {
  const [, forFrom, forTo] = KINDS[r.kind] ?? KINDS.linked;
  const text = how(r);
  put(r.from, heading(forFrom, r.to), r.to, text);
  put(r.to, heading(forTo, r.from), r.from, text);
}

/** A card's connections under their headings, in a fixed order. */
export const sectionsOf = (id: string) => ORDER.flatMap((title) => {
  const others = grouped.get(id)?.get(title);
  return others ? [{ title, others: [...others].map(([other, text]) => ({ id: other, how: text })) }] : [];
});

const neighbours = new Map<string, { other: string; text: string }[]>(FIGURES.map((x) => [x.id, []]));
for (const [a, b, text] of LINKS) {
  if (neighbours.get(a)?.some((l) => l.other === b)) continue; // said once is enough
  neighbours.get(a)?.push({ other: b, text });
  neighbours.get(b)?.push({ other: a, text });
}
export const linksOf = (id: string) => neighbours.get(id) ?? [];

/** Shortest chain of links from one figure to another; null when there is none. */
export function findPath(from: string, to: string): { id: string; text: string }[] | null {
  const seen = new Map<string, { prev: string; text: string } | null>([[from, null]]);
  for (const queue = [from]; queue.length; ) {
    const id = queue.shift()!;
    for (const { other, text } of linksOf(id)) {
      if (!seen.has(other)) { seen.set(other, { prev: id, text }); queue.push(other); }
    }
  }
  if (!seen.has(to)) return null;
  const path: { id: string; text: string }[] = [];
  for (let id = to, step = seen.get(id); step; id = step.prev, step = seen.get(id)) path.unshift({ id, text: step.text });
  return path;
}
