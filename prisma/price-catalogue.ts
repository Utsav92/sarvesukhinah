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
  // 1. Ganesh, Shiva, Vishnu
  r(1, "Ganesh Sthapana", "₹1,500–₹4,000", { as: "Ganesh Chaturthi Sthapana" }),
  r(1, "Ganesh Chaturthi Puja", "₹2,100–₹5,000", { cat: "ganesh" }),
  r(1, "Ganesh Visarjan Vidhi", "₹1,100–₹3,000", { as: "Ganesh Visarjan Puja" }),
  r(1, "Sankashti Chaturthi Puja", "₹1,100–₹3,000"),
  r(1, "Ganesh Atharvashirsha Path", "₹1,100–₹3,100", { as: "Ganapati Atharvashirsha Path" }),
  r(1, "Maha Ganapati Homam", "₹7,000–₹18,000", { as: "Ganapati Homam", variant: "Maha Ganapati Homam" }),
  r(1, "Shiv Puja / Lingabhishek", "₹1,100–₹4,000", { cat: "shiva", fresh: true }),
  r(1, "Laghu Rudra", "₹8,000–₹20,000"),
  r(1, "Maha Rudra", "₹25,000–₹75,000"),
  r(1, "Ati Rudra Mahayajna", "₹1,00,000–₹5,00,000+", { cat: "shiva" }),
  r(1, "Ekadasha Rudrabhishek", "₹11,000–₹30,000", { cat: "shiva" }),
  r(1, "Mahamrityunjaya Jaap (short)", "₹3,100–₹8,000", { as: "Maha Mrityunjaya Jaap", variant: "Short" }),
  r(1, "Mahamrityunjaya Jaap (1.25 lakh chants)", "₹25,000–₹1,00,000+", { as: "Maha Mrityunjaya Jaap", variant: "1.25 lakh chants" }),
  r(1, "Maha Shivaratri Puja", "₹2,100–₹6,000", { as: "Maha Shivratri Puja" }),
  r(1, "Solah Somvar Puja", "₹1,100–₹3,100 per session", { cat: "shiva", fresh: true }),
  r(1, "Kaal Bhairav Puja", "₹2,100–₹6,000", { cat: "shiva" }),
  r(1, "Vishnu Puja", "₹1,100–₹3,500", { cat: "vishnu" }),
  r(1, "Vishnu Sahasranama Path", "₹1,100–₹3,500"),
  r(1, "Krishna Janmashtami Puja", "₹2,100–₹5,500", { as: "Janmashtami Puja" }),
  r(1, "Radha Krishna Puja", "₹1,500–₹4,500", { cat: "krishna" }),
  r(1, "Ram Navami Puja", "₹2,100–₹5,000"),
  r(1, "Akhand Ramayan Path", "₹8,000–₹25,000", { as: "Ramayan Path", variant: "Akhand" }),
  r(1, "Hanuman Puja", "₹1,100–₹3,500", { cat: "hanuman" }),
  r(1, "Hanuman Havan", "₹3,500–₹9,000", { cat: "hanuman" }),
  r(1, "Narasimha Puja", "₹2,100–₹6,000"),
  r(1, "Sudarshan Homam", "₹6,000–₹15,000", { as: "Sudarshana Homam" }),
  // 2. Devi, Lakshmi, Durga, festivals
  r(2, "Durga Puja (single session)", "₹2,500–₹7,000", { cat: "devi", as: "Durga Puja", variant: "Single session" }),
  r(2, "Navratri Ghatasthapana", "₹1,500–₹4,000"),
  r(2, "Navratri Puja (9-day service)", "₹12,000–₹40,000", { as: "Navratri Puja", variant: "9-day service" }),
  r(2, "Chandi Path", "₹5,000–₹15,000", { cat: "devi", fresh: true }),
  r(2, "Durga Saptashati Path", "₹3,100–₹9,000"),
  r(2, "Shata Chandi Yajna", "₹30,000–₹1,00,000+", { cat: "devi" }),
  r(2, "Sahasra Chandi Yajna", "₹1,00,000–₹5,00,000+", { cat: "devi" }),
  r(2, "Kali Puja", "₹3,100–₹9,000"),
  r(2, "Kali Homam", "₹6,000–₹18,000", { cat: "devi" }),
  r(2, "Mahalakshmi Puja", "₹1,500–₹5,000", { cat: "devi", fresh: true }),
  r(2, "Varalakshmi Vratham", "₹2,000–₹5,500", { as: "Varalakshmi Vratam" }),
  r(2, "Ashta Lakshmi Puja", "₹2,500–₹7,000", { cat: "devi" }),
  r(2, "Lakshmi Kubera Homam", "₹5,000–₹15,000"),
  r(2, "Saraswati Puja", "₹1,100–₹4,000"),
  r(2, "Saraswati Homam", "₹4,000–₹10,000"),
  r(2, "Gayatri Jaap", "₹2,100–₹8,000", { cat: "devi" }),
  r(2, "Gayatri Havan", "₹3,100–₹9,000", { cat: "devi" }),
  r(2, "Lalita Sahasranama Archana", "₹1,500–₹5,000", { as: "Lalitha Sahasranama Archana" }),
  r(2, "Baglamukhi Puja", "₹5,000–₹15,000"),
  r(2, "Baglamukhi Havan", "₹10,000–₹35,000", { cat: "devi" }),
  r(2, "Annapurna Devi Puja", "₹1,500–₹4,000", { as: "Annapurna Puja" }),
  r(2, "Santoshi Mata Puja", "₹1,100–₹3,100", { as: "Santoshi Mata Vrat" }),
  r(2, "Gauri Puja", "₹1,500–₹4,000", { cat: "devi" }),
  r(2, "Mangala Gauri Puja", "₹1,500–₹4,500", { as: "Mangala Gauri Vrat" }),
  r(2, "Kanya Pujan", "₹1,100–₹3,100"),
  r(2, "Tulsi Vivah", "₹2,100–₹6,000"),
  r(2, "Karwa Chauth Katha", "₹1,100–₹3,500", { as: "Karwa Chauth Puja" }),
  r(2, "Diwali Lakshmi Ganesh Puja", "₹2,100–₹6,000", { as: "Diwali Lakshmi Puja" }),
  r(2, "Dhanteras Puja", "₹1,500–₹4,500"),
  r(2, "Vishwakarma Puja", "₹2,100–₹6,000", { cat: "festival" }),
  r(2, "Ayudha Puja", "₹2,100–₹6,000", { cat: "festival", fresh: true }),
  // 3. Navagraha and Shanti
  r(3, "Navagraha Puja (basic)", "₹2,100–₹5,500", { as: "Navagraha Puja", variant: "Basic" }),
  r(3, "Navagraha Homam", "₹5,000–₹14,000"),
  r(3, "Surya Graha Shanti", "₹2,100–₹6,000"),
  r(3, "Chandra Graha Shanti", "₹2,100–₹6,000"),
  r(3, "Mangal Graha Shanti", "₹2,500–₹7,000", { cat: "navagraha" }),
  r(3, "Budh Graha Shanti", "₹2,100–₹6,000"),
  r(3, "Guru Graha Shanti", "₹2,500–₹7,000"),
  r(3, "Shukra Graha Shanti", "₹2,100–₹6,000"),
  r(3, "Shani Graha Shanti", "₹2,500–₹8,000", { as: "Shani Shanti Puja" }),
  r(3, "Rahu Graha Shanti", "₹2,500–₹8,000", { cat: "navagraha" }),
  r(3, "Ketu Graha Shanti", "₹2,500–₹8,000", { cat: "navagraha" }),
  r(3, "Mangal Dosh Nivaran", "₹3,500–₹10,000", { as: "Mangal Dosh Nivaran Puja" }),
  r(3, "Kaal Sarp Shanti", "₹5,000–₹15,000", { as: "Kalsarpa Dosh Nivaran Puja" }),
  r(3, "Pitra Dosh Shanti", "₹4,000–₹12,000", { as: "Pitra Dosh Nivaran Puja" }),
  r(3, "Gand Mool Nakshatra Shanti", "₹3,100–₹9,000"),
  r(3, "Nakshatra Shanti", "₹2,100–₹7,000"),
  r(3, "Grahan Shanti", "₹2,100–₹6,000", { as: "Grahan Dosh Puja" }),
  r(3, "Sade Sati Shanti", "₹3,100–₹9,000", { as: "Sade Sati Shanti Puja" }),
  r(3, "Shani Tailabhishek", "₹1,100–₹3,500", { cat: "navagraha" }),
  // 4. Birth, children, samskara
  r(4, "Garbhadhana Samskara", "₹2,100–₹6,000"),
  r(4, "Pumsavana Samskara", "₹2,100–₹6,000"),
  r(4, "Simantonnayana / Seemantham", "₹3,500–₹12,000", { as: "Simantonnayana Samskara" }),
  r(4, "Valaikappu Ceremony", "₹2,500–₹7,000", { cat: "samskara" }),
  r(4, "Jatakarma", "₹1,500–₹4,500", { as: "Jatakarma Samskara" }),
  r(4, "Namkaran", "₹1,500–₹5,000", { as: "Namkaran Samskara" }),
  r(4, "Nishkramana", "₹1,100–₹3,500", { as: "Nishkramana Samskara" }),
  r(4, "Annaprashan", "₹1,500–₹5,000", { as: "Annaprashan Samskara" }),
  r(4, "Mundan / Chudakarana", "₹1,500–₹5,000", { as: "Mundan Samskara" }),
  r(4, "Karnavedha", "₹1,500–₹4,000", { as: "Karnavedha Samskara" }),
  r(4, "Vidyarambha", "₹1,100–₹3,500", { as: "Vidyarambha Samskara" }),
  r(4, "Aksharabhyasam", "₹1,500–₹4,000", { cat: "samskara", fresh: true }),
  r(4, "Upanayana / Janeu", "₹5,000–₹18,000", { as: "Upanayana Samskara" }),
  r(4, "Vedarambha", "₹2,500–₹8,000", { cat: "samskara" }),
  r(4, "Samavartana", "₹3,000–₹10,000", { as: "Samavartana Samskara" }),
  r(4, "Ayushya Homam", "₹5,000–₹12,000"),
  // 5. Weddings
  r(5, "Roka / Sagai Puja", "₹2,100–₹6,000", { as: "Roka Ceremony" }),
  r(5, "Engagement Ceremony", "₹2,500–₹7,000", { as: "Sagai Ceremony" }),
  r(5, "Wedding Ganesh Sthapana", "₹1,500–₹4,000", { as: "Ganesh Sthapana for Wedding" }),
  r(5, "Mandap Muhurat", "₹2,100–₹6,000", { cat: "wedding" }),
  r(5, "Mandap Sthapana", "₹2,500–₹8,000", { cat: "wedding" }),
  r(5, "Pre-Wedding Graha Shanti", "₹3,100–₹10,000", { cat: "wedding" }),
  r(5, "Nandi Shraddha", "₹2,100–₹5,500"),
  r(5, "Kuldevta / Kuldevi Puja", "₹1,500–₹5,000", { cat: "wedding" }),
  r(5, "Wedding ceremony (basic)", "₹8,000–₹18,000", { cat: "wedding", pkg: true }),
  r(5, "Full Vedic wedding", "₹15,000–₹35,000", { cat: "wedding", pkg: true }),
  r(5, "Multi-day wedding rituals", "₹30,000–₹1,00,000+", { cat: "wedding", pkg: true }),
  r(5, "Wedding Anniversary Puja", "₹2,100–₹6,000", { as: "Vivah Anniversary Puja" }),
  // 6. House, business, vehicle
  r(6, "Bhoomi Pujan", "₹2,100–₹6,000"),
  r(6, "Shila Nyas / Foundation Puja", "₹3,000–₹9,000", { as: "Shilanyas Puja" }),
  r(6, "Bhumi Shuddhi", "₹2,100–₹5,000", { cat: "house" }),
  r(6, "Vastu Puja (basic)", "₹2,500–₹7,000", { as: "Vastu Shanti Puja", variant: "Basic" }),
  r(6, "Vastu Shanti with Havan", "₹7,000–₹18,000", { as: "Vastu Shanti Puja", variant: "With Havan" }),
  r(6, "Griha Pravesh (simple)", "₹3,500–₹8,000", { as: "Griha Pravesh", variant: "Simple" }),
  r(6, "Griha Pravesh + Havan + Shanti", "₹8,000–₹20,000", { as: "Griha Pravesh", variant: "With Havan and Shanti" }),
  r(6, "New House Kalash Sthapana", "₹1,100–₹3,500", { cat: "house" }),
  r(6, "Office Opening Puja", "₹2,100–₹6,000", { as: "Office Inauguration Puja" }),
  r(6, "Shop Opening Puja", "₹2,100–₹6,000"),
  r(6, "Factory Opening Puja", "₹4,000–₹15,000"),
  r(6, "Machinery Puja", "₹1,500–₹5,000"),
  r(6, "Car Puja", "₹501–₹2,100", { as: "Vehicle Puja", variant: "Car" }),
  r(6, "Bike Puja", "₹501–₹1,500", { as: "Vehicle Puja", variant: "Bike" }),
  r(6, "Chopda Pujan", "₹1,500–₹5,000"),
  r(6, "Business Havan", "₹4,000–₹12,000", { cat: "business" }),
  // 7. South Indian homams and special ceremonies
  r(7, "Ganapathi Homam", "₹4,000–₹10,000", { as: "Ganapathi Homam (South Indian)" }),
  r(7, "Sudarshana Homam", "₹6,000–₹15,000"),
  r(7, "Chandi Homam", "₹12,000–₹40,000"),
  r(7, "Dhanvantari Homam", "₹5,000–₹15,000"),
  r(7, "Ayushya Homam", "₹5,000–₹12,000"),
  r(7, "Purusha Sukta Homam", "₹4,000–₹12,000", { cat: "south" }),
  r(7, "Shri Sukta Homam", "₹4,000–₹12,000", { cat: "south" }),
  r(7, "Sarpa Samskara", "₹8,000–₹25,000", { cat: "south" }),
  r(7, "Bhagavathi Seva", "₹3,000–₹9,000", { cat: "south" }),
  r(7, "Ayyappa Puja", "₹3,000–₹9,000", { as: "Ayyappa Pooja" }),
  r(7, "Ayyappa Padi Puja", "₹7,000–₹18,000", { cat: "south" }),
  r(7, "Navavarana Puja", "₹5,000–₹20,000", { cat: "south" }),
  r(7, "Laksharchana", "₹5,000–₹20,000", { cat: "south" }),
  r(7, "Shashtiapthapoorthi", "₹15,000–₹40,000", { as: "Sashti Abdapoorthi" }),
  r(7, "Bheemaratha Shanti", "₹20,000–₹50,000"),
  r(7, "Sathabhishekam", "₹25,000–₹60,000", { cat: "south" }),
  r(7, "Kalyana Utsavam", "₹5,000–₹20,000", { cat: "south" }),
  // 8. Shraddha, Pind Daan, funeral
  r(8, "Antyeshti officiation", "₹3,000–₹10,000", { as: "Antyesti Antim Sanskar" }),
  r(8, "Asthi Sanchayan", "₹1,100–₹3,500", { cat: "funeral" }),
  r(8, "Asthi Visarjan", "₹1,500–₹5,000"),
  r(8, "Pind Daan", "₹2,100–₹7,000"),
  r(8, "Pitru Tarpan", "₹1,100–₹3,500", { as: "Tarpan" }),
  r(8, "Pitru Paksha Shraddha", "₹2,100–₹6,000"),
  r(8, "Annual Shraddha", "₹2,100–₹6,000"),
  r(8, "Ekoddishta Shraddha", "₹2,100–₹6,000", { cat: "funeral" }),
  r(8, "Sapindikarana", "₹3,500–₹10,000", { as: "Sapindi Karma" }),
  r(8, "Dashgatra / Dashkriya", "₹3,000–₹10,000", { as: "Dasha Karma" }),
  r(8, "Ekadasha Kriya", "₹2,100–₹7,000", { cat: "funeral" }),
  r(8, "Terahvin rituals", "₹3,500–₹12,000", { as: "Terahvi" }),
  r(8, "Narayan Bali", "₹8,000–₹25,000"),
  r(8, "Nag Bali", "₹8,000–₹25,000", { cat: "funeral" }),
  r(8, "Tripindi Shraddha", "₹5,000–₹15,000"),
  r(8, "Gaya Pind Daan", "₹3,000–₹12,000", { as: "Gaya Shraddha" }),
];

/** Section 9: illustrative samagri budgets, applied to the listed ceremonies. NOT supplier prices. */
export const SAMAGRI: { label: string; range: string; services: string[] }[] = [
  { label: "Small daily puja", range: "₹300–₹1,000", services: [] }, // no ceremony in the catalogue; reported as unmapped
  { label: "Ganesh / Lakshmi Puja", range: "₹500–₹2,000", services: ["Ganesh Puja", "Ganesh Chaturthi Puja", "Lakshmi Puja", "Mahalakshmi Puja", "Diwali Lakshmi Puja", "Ganesh Lakshmi Puja for Business"] },
  { label: "Satyanarayan Puja", range: "₹800–₹2,500", services: ["Satyanarayan Puja", "Satyanarayan Puja for Home", "Satyanarayan Puja after Marriage", "Sri Satyanarayana Vratham"] },
  { label: "Rudrabhishek", range: "₹700–₹3,000", services: ["Rudrabhishek", "Shiv Puja / Lingabhishek"] },
  { label: "Griha Pravesh", range: "₹1,500–₹5,000", services: ["Griha Pravesh"] },
  { label: "Navagraha Havan", range: "₹1,500–₹5,000", services: ["Navagraha Homam", "Nava Graha Homam (South Indian)"] },
  { label: "Wedding ceremony", range: "₹3,000–₹12,000", services: ["Wedding ceremony (basic)", "Full Vedic wedding", "Multi-day wedding rituals", "Complete Hindu Wedding Package (North Indian)", "Hindu Wedding (Vivah Sanskar)", "Complete Hindu Wedding Package (Maharashtrian)", "Complete Hindu Wedding Package (Tamil Iyer)", "Complete Hindu Wedding Package (Telugu)", "Complete Hindu Wedding Package (Bengali)", "Complete Hindu Wedding Package (Kannada)", "Complete Hindu Wedding Package (Malayali)"] },
  { label: "Large homam / yajna", range: "₹5,000–₹30,000+", services: ["Ati Rudra Mahayajna", "Maha Rudra", "Shata Chandi Yajna", "Sahasra Chandi Yajna", "Maha Sudarshana Yajna", "Navchandi Yajna", "Gayatri Yajna", "Chandi Homam"] },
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
