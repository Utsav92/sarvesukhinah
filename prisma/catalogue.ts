// PROVISIONAL catalogue draft (original spec not available). Titles only; editorial copy is added via admin.
// Format: category slug -> [title, ...aliases]
export const CATALOGUE: Record<string, { title: string; items: string[][] }> = {
  astrology: { title: "Astrology Consultation", items: [["Astrological Consultation"],["Kundali Making"],["Kundali Match Making"],["Kundali Analysis"],["Other Astrology Queries"]] },
  muhurat: { title: "Muhurat", items: [["Muhurat Consultation"],["Vivah Muhurat Consultation"],["Griha Pravesh Muhurat"],["Business Opening Muhurat"],["Vehicle Purchase Muhurat"],["New Factory Muhurat"],["New Office Muhurat"],["Engagement Muhurat"],["Godh Bharai (Simant Sanskar) Muhurat"],["Other Muhurat"]] },
  vastu: { title: "Vastu Consultation", items: [["Vastu Consultation"]] },
  ganesh: { title: "Ganesh Pujas", items: [
    ["Ganesh Puja"],["Ganapati Atharvashirsha Path","Atharvashirsha Abhishek"],["Ganesh Chaturthi Sthapana"],["Ganapati Homam","Maha Ganapati Havan"],["Sankashti Chaturthi Puja"],["Vinayaka Chavithi Puja"],["Ganesh Visarjan Puja"],["Siddhivinayak Vrat Puja"] ]},
  shiva: { title: "Shiva Pujas", items: [
    ["Rudrabhishek","Rudra Abhishekam"],["Laghu Rudra"],["Maha Rudra"],["Maha Mrityunjaya Jaap"],["Maha Shivratri Puja"],["Somvar Vrat Puja"],["Pradosh Vrat Puja"],["Shiv Parivar Puja"],["Kalsarpa Dosh Nivaran Puja"],["Rameshwaram Style Shiva Abhishek"],["108 Bilva Archana"],["Sawan Shiv Puja"] ]},
  vishnu: { title: "Vishnu Pujas", items: [["Satyanarayan Puja","Satyanarayan Katha"],["Vishnu Sahasranama Path"],["Narasimha Puja"],["Tulsi Vivah"],["Ekadashi Vrat Puja"]] },
  rama: { title: "Rama Pujas", items: [["Ram Navami Puja"],["Ramayan Path"]] },
  krishna: { title: "Krishna Pujas", items: [["Janmashtami Puja"],["Krishna Janmotsav Abhishek"],["Bhagavat Saptah"],["Govardhan Puja"]] },
  hanuman: { title: "Hanuman Pujas", items: [["Sundarkand Path"],["Hanuman Chalisa Path"],["Hanuman Jayanti Puja"]] },
  devi: { title: "Devi & Shakti Pujas", items: [
    ["Durga Saptashati Path"],["Navratri Puja"],["Kanya Pujan"],["Lakshmi Puja"],["Saraswati Puja"],["Kali Puja"],["Gayatri Puja"],["Baglamukhi Puja"],["Navchandi Havan"],["Sri Suktam Path"],["Varalakshmi Vratam"],["Annapurna Puja"],["Shodashi Puja"],["Mahalakshmi Vrat Puja"] ]},
  navagraha: { title: "Navagraha & Shanti", items: [
    ["Navagraha Puja","Navagraha Shanti"],["Shani Shanti Puja"],["Rahu Ketu Shanti Puja"],["Mangal Dosh Nivaran Puja","Manglik Dosh Puja"],["Guru Graha Shanti"],["Surya Graha Shanti"],["Chandra Graha Shanti"],["Shukra Graha Shanti"],["Budh Graha Shanti"],["Pitra Dosh Nivaran Puja"],["Grahan Dosh Puja"],["Nakshatra Shanti"],["Gand Mool Nakshatra Shanti"],["Sade Sati Shanti Puja"],["Vastu Dosh Shanti"],["Ayush Homam Shanti"] ]},
  samskara: { title: "Birth & Childhood Samskaras", items: [
    ["Garbhadhana Samskara"],["Pumsavana Samskara"],["Simantonnayana Samskara","Godh Bharai Puja"],["Jatakarma Samskara"],["Namkaran Samskara","Naming Ceremony"],["Nishkramana Samskara"],["Annaprashan Samskara","Mukhe Bhaat"],["Mundan Samskara","Chudakarana"],["Karnavedha Samskara","Ear Piercing Ceremony"],["Vidyarambha Samskara"],["Upanayana Samskara","Janeu Ceremony","Munji"],["Samavartana Samskara"],["Shashthi Puja"],["Barsi Birthday Havan"] ]},
  wedding: { title: "Weddings & Marriage Ceremonies", items: [
    ["Roka Ceremony"],["Sagai Ceremony","Engagement Ceremony"],["Ganesh Sthapana for Wedding"],["Haldi Ceremony"],["Mehendi Ceremony Puja"],["Sangeet Ceremony Puja"],["Mangal Snan"],["Baraat Agwani Milni"],["Jaimala Ceremony","Varmala"],["Kanyadaan"],["Saptapadi","Saat Phere"],["Mangalsutra Dharan"],["Sindoor Daan"],["Griha Pravesh after Wedding","Bride Welcome Puja"],["Pagphera Ceremony"],["Vidaai Ceremony"],["Satyanarayan Puja after Marriage"],["Complete Hindu Wedding Package (North Indian)",],["Hindu Wedding (Vivah Sanskar)"],["Complete Hindu Wedding Package (Maharashtrian)"],["Complete Hindu Wedding Package (Tamil Iyer)"],["Complete Hindu Wedding Package (Telugu)"],["Complete Hindu Wedding Package (Bengali)"],["Complete Hindu Wedding Package (Kannada)"],["Complete Hindu Wedding Package (Malayali)"],["Kundali Milan"],["Vivah Anniversary Puja"] ]},
  house: { title: "House & Property Pujas", items: [
    ["Griha Pravesh","Gruhapravesham","Housewarming Puja"],["Bhoomi Pujan","Bhumi Puja"],["Vastu Shanti Puja"],["Vastu Havan"],["Navagraha Shanti for Home"],["Shilanyas Puja","Foundation Stone Ceremony"],["Dwar Sthapana"],["Satyanarayan Puja for Home"],["Rent Home Pravesh Puja"],["Land Purchase Puja"],["Farm Land Puja"],["Well Digging Puja","Kuan Pujan"] ]},
  business: { title: "Business & Vehicle Ceremonies", items: [
    ["Vehicle Puja","Vahan Puja"],["Shop Opening Puja","Dukaan Muhurat"],["Office Inauguration Puja"],["Ganesh Lakshmi Puja for Business"],["Chopda Pujan","Diwali Business Puja"],["Machinery Puja"],["Factory Opening Puja"],["Laxmi Kubera Puja"],["Business Dosh Nivaran"],["Digital Business Launch Muhurat Puja"],["Akshaya Tritiya Puja"],["Dhanvantari Puja"] ]},
  homam: { title: "Homam & Yagna", items: [
    ["Ganapati Havan"],["Navagraha Homam"],["Sudarshana Homam"],["Dhanvantari Homam"],["Lakshmi Kubera Homam"],["Maha Mrityunjaya Homam"],["Rudra Homam"],["Chandi Homam"],["Ayushya Homam"],["Santana Gopala Homam"],["Swayamvara Parvathi Homam"],["Navchandi Yajna"],["Gayatri Yajna"],["Agnihotra"],["Maha Sudarshana Yajna"],["Vastu Homam"],["Mrityunjaya Homam for Health"],["Shatru Nashak Homam"],["Saraswati Homam"],["Durga Homam"] ]},
  funeral: { title: "Ancestral Rites (Pitru Puja)", items: [
    ["Antyesti Antim Sanskar"],["Asthi Visarjan"],["Terahvi","13th Day Ceremony"],["Dasha Karma"],["Sapindi Karma"],["Pind Daan"],["Narayan Bali"],["Tripindi Shraddha"],["Mahalaya Shraddha"],["Pitru Paksha Shraddha"],["Annual Shraddha","Barsi"],["Gaya Shraddha"],["Tarpan"],["Nandi Shraddha"],["Kaal Sarp Pitra Puja"],["Pitra Shanti Havan"] ]},
  vrat: { title: "Vrat & Katha", items: [
    ["Vaibhav Lakshmi Vrat"],["Santoshi Mata Vrat"],["Karwa Chauth Puja"],["Hartalika Teej Puja"],["Vat Savitri Puja"],["Mangala Gauri Vrat"],["Ganga Dussehra Puja"],["Shravan Somvar Vrat Katha"],["Rishi Panchami Puja"],["Ahoi Ashtami Puja"],["Chhath Puja"],["Sheetala Saptami Puja"],["Nirjala Ekadashi Katha"],["Anant Chaturdashi Puja"],["Shani Jayanti Puja"],["Gangaur Puja"] ]},
  festival: { title: "Festivals", items: [
    ["Diwali Lakshmi Puja"],["Dhanteras Puja"],["Navratri Ghatasthapana"],["Dussehra Shastra Puja"],["Holika Dahan"],["Makar Sankranti Puja","Pongal Puja"],["Vasant Panchami Puja"],["Raksha Bandhan Puja"],["Guru Purnima Puja"],["Gudi Padwa Puja"],["Ugadi Puja"],["Onam Pooja"],["Durga Puja (Bengali)"],["Bhai Dooj Puja"],["Maha Shivratri Jagran"],["Akshaya Tritiya Puja at Home"],["Kartik Purnima Puja"],["Dev Diwali Puja"] ]},
  south: { title: "South Indian Rituals", items: [
    ["Sri Satyanarayana Vratham"],["Ayyappa Pooja"],["Kumbhabhishekam"],["Ganapathi Homam (South Indian)"],["Sudarshana Homam (South Indian)"],["Lalitha Sahasranama Archana"],["Vishnu Sahasranama Parayanam"],["Nava Graha Homam (South Indian)"],["Ayushya Homam (South Indian)"],["Sashti Abdapoorthi","60th Birthday Ceremony"],["Bheemaratha Shanti","70th Birthday Ceremony"],["Sahasra Chandra Darshana Shanti"],["Seemantham"],["Upanayanam (South Indian)"],["Thirukalyanam"],["Karthigai Deepam Puja"],["Sri Rama Navami Kalyanotsavam"],["Subramanya Shashti Pooja"],["Thaipusam Pooja"],["Aadi Perukku Pooja"] ]},
  temple: { title: "Temple Ceremonies", items: [
    ["Pran Pratishtha"],["Murti Sthapana"],["Temple Kalash Sthapana"],["Dhwaj Daan"],["Temple Foundation Puja"],["Mahaabhishek"],["Annakut Seva"],["Shringar Seva"],["Aarti Seva"],["Sahasra Kalasabhishekam"],["Temple Anniversary Puja"],["Shobha Yatra Puja"],["Ratha Yatra Puja"],["Prasad Distribution Seva"] ]},
};

export const CITIES = [
  ["mumbai","Mumbai","Maharashtra"],["delhi","Delhi","Delhi"],["bengaluru","Bengaluru","Karnataka"],["pune","Pune","Maharashtra"],["ahmedabad","Ahmedabad","Gujarat"],["hyderabad","Hyderabad","Telangana"],["chennai","Chennai","Tamil Nadu"],["kolkata","Kolkata","West Bengal"],["jaipur","Jaipur","Rajasthan"],["surat","Surat","Gujarat"],
] as const;

// Only services with real, reviewed copy are published. All others stay DRAFT.
export const PUBLISHED_COPY: Record<string, { summary: string; significance: string; samagri: string[] }> = {
  "Kundali Making": { summary: "Preparation of your kundali (birth chart) by Shri Janak Pandya from your date, time and place of birth.", significance: "Keep the date, exact time and place of birth ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Kundali Match Making": { summary: "Matching two kundalis for marriage, including guna milan, with guidance from Shri Janak Pandya.", significance: "Keep both partners' dates, times and places of birth ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Kundali Analysis": { summary: "A reading of your existing kundali by Shri Janak Pandya, covering planetary positions, periods (dasha) and your questions.", significance: "Keep your kundali, or your date, time and place of birth, ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Other Astrology Queries": { summary: "Have an astrology question that is not listed here? Call Shri Janak Pandya to discuss it.", significance: "Keep your question and your birth details ready when you call. Guidance follows traditional practice, and no outcome is guaranteed. It does not replace medical, legal or financial advice.", samagri: [] },
  "New Factory Muhurat": { summary: "Choosing an auspicious date and time to start a new factory, plant or production unit.", significance: "Keep the city, your preferred dates and the owner's birth details ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "New Office Muhurat": { summary: "Choosing an auspicious date and time to open or move into a new office.", significance: "Keep the city, your preferred dates and the owner's birth details ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Engagement Muhurat": { summary: "Choosing an auspicious date and time for an engagement (sagai) ceremony.", significance: "Keep both partners' birth details, the city and your preferred dates ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Godh Bharai (Simant Sanskar) Muhurat": { summary: "Choosing an auspicious date and time for the Godh Bharai (Simant Sanskar) ceremony for an expectant mother.", significance: "Keep the month of pregnancy, the city, birth details and your preferred dates ready when you call. Guidance follows traditional practice, and no outcome is guaranteed. It does not replace medical advice.", samagri: [] },
  "Other Muhurat": { summary: "Need a muhurat for an occasion that is not listed? Call Shri Janak Pandya to choose an auspicious date and time for it.", significance: "Keep the occasion, the city and your preferred dates ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Astrological Consultation": { summary: "A one-to-one consultation with Shri Janak Pandya on your horoscope (kundli), planetary periods and the questions you bring, such as marriage, career, family or health concerns.", significance: "Keep your date, time and place of birth ready when you call. Guidance follows traditional practice, and no outcome is guaranteed. It does not replace medical, legal or financial advice.", samagri: [] },
  "Muhurat Consultation": { summary: "Help from Shri Janak Pandya in choosing an auspicious date and time (muhurat) for a ceremony, a purchase or a new beginning.", significance: "Keep the occasion, the city and your preferred dates ready when you call. Birth details may also be asked for. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Griha Pravesh Muhurat": { summary: "Choosing an auspicious date and time to enter a new home, based on the Panchang and your family's custom.", significance: "Keep the city, the expected possession date and the family members' birth details ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Business Opening Muhurat": { summary: "Choosing an auspicious date and time to open a shop or start a new business venture.", significance: "Keep the city, your preferred dates and the owner's birth details ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Vehicle Purchase Muhurat": { summary: "Choosing an auspicious date and time to buy or take delivery of a new vehicle.", significance: "Keep the city and your expected delivery dates ready when you call. Guidance follows traditional practice, and no outcome is guaranteed.", samagri: [] },
  "Vastu Consultation": { summary: "Vastu Shastra guidance from Shri Janak Pandya for a home, plot, shop or office: layout, directions and the placement of rooms and key areas.", significance: "Keep the floor plan or photographs and the direction the main entrance faces ready when you call. Guidance follows traditional practice, and no outcome is guaranteed. It does not replace an architect or structural engineer.", samagri: [] },
  "Vivah Muhurat Consultation": { summary: "A Vivah Muhurat Consultation is commonly sought to help select an auspicious date and time for a wedding, traditionally based on astrological factors and family customs.", significance: "", samagri: [] },
  "Griha Pravesh": {
    summary: "A ceremony performed when a family first enters a new home, invoking blessings for peace, prosperity and well-being in the household.",
    significance: "Customs vary by region and family tradition. Many families choose an auspicious date (muhurat) with Shri Janak Pandya; the specific rites, mantras and samagri depend on tradition.",
    samagri: ["Kalash", "Mango leaves", "Coconut", "Rice (akshat)", "Kumkum and haldi", "Flowers and garlands", "Ghee lamp (diya)", "Incense", "Fruits and sweets for prasad"],
  },
  "Satyanarayan Puja": {
    summary: "A worship of Lord Vishnu as Satyanarayan, commonly performed on festive occasions, new beginnings and full-moon days, with a katha (narration) and prasad.",
    significance: "The katha is read in parts and followed by aarti and prasad distribution. Exact procedure differs by region and family tradition.",
    samagri: ["Kalash", "Panchamrit ingredients", "Banana leaves or plantain", "Tulsi leaves", "Flowers", "Sooji prasad ingredients", "Incense and diya"],
  },
  "Ganesh Puja": {
    summary: "Worship of Lord Ganesha, traditionally performed at the start of new ventures, ceremonies and festivals to seek removal of obstacles.",
    significance: "Often done first before other pujas. The detailed procedure varies by tradition.",
    samagri: ["Ganesha idol or image", "Durva grass", "Red flowers", "Modak or sweets", "Kumkum and akshat", "Incense and diya"],
  },
  "Vehicle Puja": {
    summary: "A blessing ceremony for a new vehicle, commonly performed on the day of purchase or delivery.",
    significance: "Rites and timing differ by region and family tradition.",
    samagri: ["Coconut", "Lemon", "Kumkum and haldi", "Flowers", "Incense and camphor"],
  },
};
