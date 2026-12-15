import { ADD } from "./library-decks-more";
// Original text. One figure per line: Name|देवनागरी|short introduction|relation:id,relation:id
// The relation reads from this figure to the other ("son:arjuna" = "<Name> is the son of Arjuna.").
const BASE: Record<string, string> = {
vedic: `
Agni|अग्नि|The fire who carries offerings to the gods.|friend:indra,son:aditi
Varuna|वरुण|Guardian of cosmic order and lord of the waters.|son:aditi
Mitra|मित्र|The deity of friendship and agreements.|son:aditi,companion:varuna
Aryaman|अर्यमन्|The deity of hospitality and marriage bonds.|son:aditi
Bhaga|भग|The giver of one's rightful share.|son:aditi
Pushan|पूषन्|Protector of travellers and herds.|son:aditi
Savitr|सवितृ|The rousing Sun addressed in the Gayatri mantra.|form:surya
Ushas|उषस्|The dawn, praised in many hymns.|companion:surya
Ratri|रात्रि|The night.|sister:ushas
Soma|सोम|The sacred drink and its deity.|companion:indra
Rudra|रुद्र|The fierce healer of the Veda, later honoured as Shiva.|form:shiva
Maruts|मरुत्|The storm band that rides with Indra.|companion:indra,son:rudra
Parjanya|पर्जन्य|The rain cloud who makes the earth fruitful.|companion:varuna
Ashvins|अश्विनौ|The twin physicians of the gods.|son:surya,son:sanjna
Brihaspati|बृहस्पति|Priest and teacher of the gods.|guru:indra
Tvashtr|त्वष्टृ|The divine craftsman.|son:aditi
Vishvakarma|विश्वकर्मा|Architect of the gods.|father:sanjna
Prithvi|पृथ्वी|The Earth as mother.|wife:dyaus
Dyaus|द्यौस्|The sky as father.|father:ushas
Aranyani|अरण्यानी|The spirit of the forest.|daughter:prithvi
Vach|वाच्|Sacred speech.|form:saraswati
Prajapati|प्रजापति|The lord of creatures.|form:brahma
Vivasvan|विवस्वान्|The shining one, a name of the Sun.|form:surya
Apam Napat|अपां नपात्|The fire born within the waters.|form:agni
Matarishvan|मातरिश्वन्|The one who brought fire down to humans.|companion:agni
Ribhus|ऋभवः|Skilled artisans who earned a place among the gods.|disciple:tvashtr
Nirriti|निर्ऋति|The power of dissolution, asked to stay away.|companion:yama
Vishvedevas|विश्वेदेवाः|All the gods invoked together.|companion:indra
Apas|आपः|The sacred waters.|companion:varuna
Pitrs|पितरः|The honoured ancestors.|companion:yama
Aja Ekapad|अज एकपाद्|The one-footed deity of the Vedic hymns.|form:rudra
Ahir Budhnya|अहिर्बुध्न्य|The serpent of the deep.|form:rudra
Aditya|आदित्य|The sons of Aditi as a company.|son:aditi
Vasus|वसवः|Eight deities of the natural world.|companion:indra
`,
puranic: `
Kubera|कुबेर|Lord of wealth and guardian of the north.|friend:shiva,brother:ravana
Kamadeva|कामदेव|The god of love.|foe:shiva
Rati|रति|Consort of Kamadeva.|wife:kamadeva
Dhanvantari|धन्वन्तरि|Physician who rose from the ocean with nectar.|form:vishnu
Chitragupta|चित्रगुप्त|The record keeper of deeds.|serves:yama
Dattatreya|दत्तात्रेय|Teacher honoured as Brahma, Vishnu and Shiva in one.|son:atri,son:anasuya
Ayyappa|अय्यप्पन्|Deity of Sabarimala, held to be born of Shiva and Mohini.|son:shiva,son:mohini
Ardhanarishvara|अर्धनारीश्वर|Shiva and Parvati joined in one body.|form:shiva,form:parvati
Nataraja|नटराज|Shiva as lord of the dance.|form:shiva
Dakshinamurti|दक्षिणामूर्ति|Shiva as the silent teacher.|form:shiva
Virabhadra|वीरभद्र|The warrior who sprang from Shiva's anger at Daksha's sacrifice.|son:shiva,foe:daksha
Bhairava|भैरव|The fearsome form of Shiva.|form:shiva
Harihara|हरिहर|Vishnu and Shiva worshipped as one.|form:vishnu,form:shiva
`,
vishnu: `
Mohini|मोहिनी|The enchanting form who shared out the nectar.|form:vishnu
Kalki|कल्कि|The avatar yet to come at the end of the age.|form:vishnu
Buddha|बुद्ध|Counted among the avatars in several Puranic lists.|form:vishnu
Hayagriva|हयग्रीव|The horse-headed form, patron of knowledge.|form:vishnu
Jagannath|जगन्नाथ|Lord of Puri, worshipped with Balabhadra and Subhadra.|form:krishna
Venkateshvara|वेङ्कटेश्वर|Lord of the Tirumala hills.|form:vishnu
Vithoba|विठोबा|Lord of Pandharpur, standing on a brick.|form:krishna
Ranganatha|रङ्गनाथ|Vishnu reclining at Srirangam.|form:vishnu
Narayana|नारायण|Vishnu as the refuge of all beings.|form:vishnu
Nara|नर|The sage companion of Narayana.|companion:narayana
Yajna|यज्ञ|Vishnu as the sacrifice itself.|form:vishnu
Prithu Avatar|पृथु|The ideal first king, counted among Vishnu's descents.|form:vishnu
Kapila|कपिल|Sage and teacher of Sankhya, counted as an avatar.|form:vishnu,son:kardama
Rishabha|ऋषभ|A king and renunciant counted among the avatars.|form:vishnu
Hamsa|हंस|The swan form who taught the sages.|form:vishnu
Jaya|जय|A gatekeeper of Vaikuntha, cursed to be born as an asura.|serves:vishnu,form:hiranyakashipu
Vijaya|विजय|The other gatekeeper of Vaikuntha.|brother:jaya
Sudarshana|सुदर्शन|The discus of Vishnu, honoured as a deity.|serves:vishnu
Vishvaksena|विष्वक्सेन|Commander of Vishnu's attendants.|serves:vishnu
`,
krishna: `
Devaki|देवकी|Mother of Krishna.|mother:krishna,sister:kamsa
Vasudeva|वसुदेव|Father of Krishna.|father:krishna,husband:devaki,brother:kunti
Yashoda|यशोदा|Foster mother who raised Krishna.|mother:krishna
Nanda|नन्द|Chief of the cowherds and Krishna's foster father.|father:krishna,husband:yashoda
Rohini Devi|रोहिणी|Mother of Balarama.|mother:balarama,wife:vasudeva
Subhadra|सुभद्रा|Sister of Krishna and wife of Arjuna.|sister:krishna,wife:arjuna
Rukmini|रुक्मिणी|Chief queen of Krishna.|wife:krishna
Rukmi|रुक्मी|Rukmini's brother, who opposed the marriage.|brother:rukmini
Satyabhama|सत्यभामा|Spirited queen of Krishna.|wife:krishna
Jambavati|जाम्बवती|Queen of Krishna and daughter of Jambavan.|wife:krishna,daughter:jambavan
Kalindi|कालिन्दी|The Yamuna, married to Krishna.|wife:krishna,daughter:surya
Pradyumna|प्रद्युम्न|Son of Krishna and Rukmini.|son:krishna,son:rukmini
Aniruddha|अनिरुद्ध|Son of Pradyumna.|son:pradyumna
Usha|उषा|Princess who married Aniruddha.|wife:aniruddha,daughter:banasura
Samba|साम्ब|Son of Krishna and Jambavati.|son:krishna,son:jambavati
Sudama|सुदामा|Krishna's poor childhood friend.|friend:krishna
Uddhava|उद्धव|Krishna's friend and messenger to Vraja.|friend:krishna
Akrura|अक्रूर|The one who brought Krishna to Mathura.|devotee:krishna
Satyaki|सात्यकि|Yadava warrior devoted to Arjuna and Krishna.|disciple:arjuna,friend:krishna
Kritavarma|कृतवर्मा|Yadava warrior who fought for the Kauravas.|foe:satyaki
Lalita|ललिता सखी|Foremost of Radha's companions.|friend:radha
Vishakha Sakhi|विशाखा सखी|A close companion of Radha.|friend:radha
Putana|पूतना|Demoness sent to harm the infant Krishna.|foe:krishna,serves:kamsa
Trinavarta|तृणावर्त|The whirlwind demon.|foe:krishna
Bakasura|बकासुर|The crane demon of Vraja.|foe:krishna
Aghasura|अघासुर|The serpent demon of Vraja.|brother:bakasura,foe:krishna
Dhenukasura|धेनुकासुर|The donkey demon slain by Balarama.|foe:balarama
Keshi|केशी|The horse demon.|foe:krishna,serves:kamsa
Chanura|चाणूर|Wrestler of Kamsa.|serves:kamsa,foe:krishna
Shishupala|शिशुपाल|King of Chedi who insulted Krishna.|foe:krishna
Jarasandha|जरासन्ध|King of Magadha, slain by Bhima.|foe:bhima,foe:krishna
Narakasura|नरकासुर|Asura king whose defeat is recalled at Diwali.|foe:krishna,foe:satyabhama
Muchukunda|मुचुकुन्द|The sleeping king whose gaze burned Kalayavana.|devotee:krishna
Kalayavana|कालयवन|Invader who chased Krishna into a cave.|foe:krishna,foe:muchukunda
Satrajit|सत्राजित|Owner of the Syamantaka jewel.|father:satyabhama
Garga|गर्ग|Family priest who named Krishna.|guru:krishna
Sandipani|सान्दीपनि|Krishna's teacher at Ujjain.|guru:krishna,guru:balarama,guru:sudama
Revati|रेवती|Wife of Balarama.|wife:balarama
`,
devi: `
Annapurna|अन्नपूर्णा|The giver of food.|form:parvati
Gauri|गौरी|The radiant form of Parvati.|form:parvati
Uma|उमा|A name of Parvati found as early as the Kena Upanishad.|form:parvati
Meenakshi|मीनाक्षी|Queen goddess of Madurai.|form:parvati
Kamakshi|कामाक्षी|Goddess of Kanchi.|form:parvati
Lalita Tripurasundari|ललिता त्रिपुरसुन्दरी|The supreme goddess of Shri Vidya.|form:parvati
Bhuvaneshvari|भुवनेश्वरी|Mistress of the worlds.|form:durga
Shailaputri|शैलपुत्री|First of the nine Durgas.|form:durga
Brahmacharini|ब्रह्मचारिणी|Second of the nine Durgas.|form:durga
Chandraghanta|चन्द्रघण्टा|Third of the nine Durgas.|form:durga
Kushmanda|कूष्माण्डा|Fourth of the nine Durgas.|form:durga
Skandamata|स्कन्दमाता|Fifth of the nine, mother of Skanda.|form:durga,mother:kartikeya
Katyayani|कात्यायनी|Sixth of the nine Durgas.|form:durga
Kalaratri|कालरात्रि|Seventh of the nine Durgas.|form:durga
Mahagauri|महागौरी|Eighth of the nine Durgas.|form:durga
Siddhidatri|सिद्धिदात्री|Ninth of the nine Durgas.|form:durga
Chamunda|चामुण्डा|Slayer of Chanda and Munda.|form:kali,foe:chanda,foe:munda
Kaushiki|कौशिकी|The goddess who came forth from Parvati.|form:parvati
Brahmani|ब्रह्माणी|Mother goddess bearing Brahma's power.|power:brahma
Vaishnavi|वैष्णवी|Mother goddess bearing Vishnu's power.|power:vishnu
Maheshvari|माहेश्वरी|Mother goddess bearing Shiva's power.|power:shiva
Kaumari|कौमारी|Mother goddess bearing Skanda's power.|power:kartikeya
Varahi|वाराही|Mother goddess bearing Varaha's power.|power:varaha
Indrani|इन्द्राणी|Queen of the gods, also called Shachi.|wife:indra,power:indra
Narasimhi|नारसिंही|Power of Narasimha.|power:narasimha
Bhudevi|भूदेवी|The Earth goddess.|wife:vishnu,mother:sita
Tulsi|तुलसी|The holy basil, dear to Vishnu.|devotee:vishnu
Gayatri|गायत्री|The mantra worshipped as a goddess.|form:saraswati
Savitri Devi|सावित्री|Goddess of the solar mantra.|power:brahma
Yamuna|यमुना|River goddess and sister of Yama.|sister:yama,daughter:surya
Narmada|नर्मदा|River goddess of central India.|devotee:shiva
Svaha|स्वाहा|Consort of Agni, invoked with offerings.|wife:agni
Svadha|स्वधा|Invoked in offerings to ancestors.|daughter:daksha
Shashthi|षष्ठी|Protector of children.|form:devasena
Santoshi Mata|सन्तोषी माता|A modern-era goddess of contentment.|daughter:ganesha
`,
tantric: `
Tara|तारा|Second of the ten Mahavidyas.|form:parvati
Chhinnamasta|छिन्नमस्ता|The self-beheaded Mahavidya.|form:parvati
Dhumavati|धूमावती|The widow form among the Mahavidyas.|form:parvati
Bagalamukhi|बगलामुखी|The Mahavidya who stills hostile speech.|form:parvati
Matangi|मातङ्गी|Mahavidya of speech and the arts.|form:saraswati
Kamala|कमला|Tenth Mahavidya, a form of Lakshmi.|form:lakshmi
Bhairavi|भैरवी|Mahavidya and consort of Bhairava.|wife:bhairava
Pratyangira|प्रत्यङ्गिरा|Lion-faced protective goddess.|power:narasimha
Sharabha|शरभ|A composite form of Shiva.|form:shiva
Matsyendranath|मत्स्येन्द्रनाथ|Master honoured as a founder of Hatha and Kaula paths.|devotee:shiva
Kurukulla|कुरुकुल्ला|A goddess of attraction in tantric worship.|form:parvati
`,
ramayana: `
Kausalya|कौसल्या|Mother of Rama.|mother:rama,wife:dasharatha
Kaikeyi|कैकेयी|Queen whose boons sent Rama to the forest.|mother:bharata,wife:dasharatha
Sumitra|सुमित्रा|Mother of Lakshmana and Shatrughna.|mother:lakshmana,wife:dasharatha
Shatrughna|शत्रुघ्न|Youngest brother of Rama.|brother:rama,son:sumitra
Manthara|मन्थरा|Maid who turned Kaikeyi's mind.|serves:kaikeyi
Sumantra|सुमन्त्र|Minister and charioteer of Dasharatha.|serves:dasharatha
Urmila|ऊर्मिला|Wife of Lakshmana.|wife:lakshmana,daughter:janaka
Mandavi|माण्डवी|Wife of Bharata.|wife:bharata
Shrutakirti|श्रुतकीर्ति|Wife of Shatrughna.|wife:shatrughna
Janaka|जनक|Philosopher king of Mithila.|father:sita
Lava|लव|Son of Rama and Sita.|son:rama,son:sita
Kusha|कुश|Son of Rama and Sita.|son:rama,brother:lava,disciple:valmiki
Jatayu|जटायु|The vulture who fought to save Sita.|foe:ravana,friend:dasharatha
Sampati|सम्पाति|Brother of Jatayu who pointed the way to Lanka.|brother:jatayu
Shabari|शबरी|Forest devotee who welcomed Rama.|devotee:rama
Guha|गुह|Chief of the Nishadas who helped Rama cross the river.|friend:rama
Jambavan|जाम्बवान्|Wise king of the bears.|serves:sugriva
Angada|अङ्गद|Vanara prince and envoy.|son:vali,serves:rama
Vali|वाली|King of Kishkindha, brother of Sugriva.|brother:sugriva,son:indra,foe:rama
Tara Vanari|तारा|Wise queen of Vali.|wife:vali
Nala Vanara|नल|Builder of the bridge to Lanka.|son:vishvakarma,serves:rama
Nila|नील|Vanara general.|son:agni,serves:sugriva
Anjana|अञ्जना|Mother of Hanuman.|mother:hanuman
Kesari|केसरी|Father of Hanuman.|father:hanuman,husband:anjana
Mandodari|मन्दोदरी|Virtuous queen of Ravana.|wife:ravana
Indrajit|इन्द्रजित्|Ravana's mighty son.|son:ravana,foe:lakshmana
Kumbhakarna|कुम्भकर्ण|Ravana's giant brother who slept for months.|brother:ravana
Shurpanakha|शूर्पणखा|Ravana's sister.|sister:ravana
Maricha|मारीच|Took the shape of the golden deer.|serves:ravana
Khara|खर|Demon chief of Janasthana.|brother:ravana,foe:rama
Dushana|दूषण|General who fell with Khara.|serves:khara
Akshayakumara|अक्षयकुमार|Son of Ravana slain by Hanuman.|son:ravana,foe:hanuman
Atikaya|अतिकाय|Son of Ravana.|son:ravana,foe:lakshmana
Trijata|त्रिजटा|Kind rakshasi who comforted Sita.|friend:sita
Sarama|सरमा|Wife of Vibhishana and friend to Sita.|wife:vibhishana
Tataka|ताटका|Forest demoness slain by the young Rama.|foe:rama
Subahu|सुबाहु|Demon who disturbed Vishvamitra's sacrifice.|son:tataka
Kabandha|कबन्ध|Headless demon who sent Rama to Sugriva.|foe:rama
Viradha|विराध|Demon of the Dandaka forest.|foe:rama
Ahalya|अहल्या|Wife of Gautama, restored by Rama.|wife:gautama,devotee:rama
Rishyashringa|ऋष्यशृङ्ग|Sage who led the sacrifice for sons.|friend:dasharatha
Shanta|शान्ता|Wife of Rishyashringa.|wife:rishyashringa
Maya Sita|माया सीता|The shadow Sita of later tellings.|form:sita
Ahiravana|अहिरावण|Netherworld demon of regional Ramayanas.|foe:hanuman
`,
mahabharata: `
Pandu|पाण्डु|Father of the Pandavas.|husband:kunti,son:vyasa
Dhritarashtra|धृतराष्ट्र|Blind king and father of the Kauravas.|brother:pandu,son:vyasa
Vidura|विदुर|Wise counsellor of the Kurus.|brother:pandu,son:vyasa
Gandhari|गान्धारी|Queen who bound her own eyes.|wife:dhritarashtra
Madri|माद्री|Mother of Nakula and Sahadeva.|wife:pandu
Nakula|नकुल|Pandava known for skill with horses.|son:madri,son:ashvins
Sahadeva|सहदेव|Youngest Pandava.|brother:nakula,son:madri
Duryodhana|दुर्योधन|Eldest Kaurava.|son:dhritarashtra,son:gandhari,friend:karna
Duhshasana|दुःशासन|Kaurava who dragged Draupadi into the court.|brother:duryodhana,foe:draupadi
Vikarna|विकर्ण|Kaurava who spoke up for Draupadi.|brother:duryodhana
Duhshala|दुःशला|The one sister of the Kauravas.|sister:duryodhana
Jayadratha|जयद्रथ|King of Sindhu.|husband:duhshala,foe:arjuna
Shakuni|शकुनि|Gandhari's brother and master of dice.|brother:gandhari,foe:sahadeva
Drona|द्रोण|Teacher of arms to the princes.|guru:arjuna,guru:duryodhana,son:bharadvaja
Kripa|कृप|Royal teacher who survived the war.|guru:yudhishthira
Kripi|कृपी|Wife of Drona.|wife:drona,sister:kripa
Ashvatthama|अश्वत्थामा|Son of Drona.|son:drona,son:kripi
Ekalavya|एकलव्य|Self-taught archer who gave his thumb.|devotee:drona
Abhimanyu|अभिमन्यु|Young hero who entered the wheel formation.|son:arjuna,son:subhadra
Uttara|उत्तरा|Wife of Abhimanyu.|wife:abhimanyu
Parikshit|परीक्षित्|Heir of the Pandavas who heard the Bhagavata.|son:abhimanyu,son:uttara
Janamejaya|जनमेजय|King who held the serpent sacrifice.|son:parikshit
Ghatotkacha|घटोत्कच|Mighty son of Bhima.|son:bhima,son:hidimbi
Barbarika|बर्बरीक|Warrior honoured today as Khatu Shyam.|son:ghatotkacha
Hidimba|हिडिम्ब|Forest rakshasa slain by Bhima.|brother:hidimbi,foe:bhima
Ulupi|उलूपी|Naga princess who married Arjuna.|wife:arjuna
Chitrangada|चित्राङ्गदा|Princess of Manipura.|wife:arjuna
Babruvahana|बभ्रुवाहन|Son of Arjuna and Chitrangada.|son:arjuna,son:chitrangada
Iravan|इरावान्|Son of Arjuna and Ulupi.|son:arjuna,son:ulupi
Shantanu|शन्तनु|Kuru king and father of Bhishma.|husband:ganga,father:bhishma
Satyavati|सत्यवती|Queen of Shantanu and mother of Vyasa.|wife:shantanu,mother:vyasa
Vichitravirya|विचित्रवीर्य|Kuru king whose queens bore Pandu and Dhritarashtra.|son:satyavati
Ambika|अम्बिका|Mother of Dhritarashtra.|wife:vichitravirya,mother:dhritarashtra
Ambalika|अम्बालिका|Mother of Pandu.|wife:vichitravirya,mother:pandu
Amba|अम्बा|Princess who vowed to bring down Bhishma.|foe:bhishma,sister:ambika
Shikhandi|शिखण्डी|Warrior in whom Amba was reborn.|son:drupada,foe:bhishma
Drupada|द्रुपद|King of Panchala.|father:draupadi
Dhrishtadyumna|धृष्टद्युम्न|Brother of Draupadi, born of fire.|brother:draupadi,foe:drona
Virata|विराट|King who sheltered the Pandavas in disguise.|father:uttara
Kichaka|कीचक|Commander slain by Bhima.|serves:virata,foe:bhima
Sanjaya|सञ्जय|Narrator of the war and the Gita.|serves:dhritarashtra,disciple:vyasa
Shalya|शल्य|King of Madra and Karna's charioteer.|brother:madri
Bhurishrava|भूरिश्रवा|Kuru warrior.|foe:satyaki
Vrishasena|वृषसेन|Son of Karna.|son:karna
Adhiratha|अधिरथ|Charioteer who raised Karna.|father:karna
Radha of Anga|राधा (कर्णमाता)|Foster mother of Karna.|mother:karna,wife:adhiratha
Nala|नल|King whose story consoled Yudhishthira.|friend:yudhishthira
Damayanti|दमयन्ती|Wise and steadfast queen of Nala.|wife:nala
Savitri|सावित्री|Princess who won her husband back from Yama.|devotee:yama
Satyavan|सत्यवान्|Husband of Savitri.|husband:savitri
`,
rishis: `
Vasishtha|वसिष्ठ|Seer and family priest of the solar kings.|son:brahma,guru:rama
Vishvamitra|विश्वामित्र|King who became a seer; seer of the Gayatri mantra.|guru:rama,guru:lakshmana
Atri|अत्रि|One of the seven seers.|son:brahma
Anasuya|अनसूया|Wife of Atri, famed for virtue.|wife:atri
Angiras|अङ्गिरस्|Seer linked with the fire rite.|son:brahma,father:brihaspati
Pulastya|पुलस्त्य|Mind-born son of Brahma.|son:brahma
Pulaha|पुलह|Mind-born son of Brahma.|son:brahma
Kratu|क्रतु|Mind-born son of Brahma.|son:brahma
Marichi|मरीचि|Mind-born son of Brahma.|son:brahma
Kashyapa|कश्यप|Father of gods, asuras, nagas and birds.|son:marichi,husband:aditi,husband:diti,husband:kadru,husband:vinata
Bhrigu|भृगु|Seer who tested the three great gods.|son:brahma
Chyavana|च्यवन|Aged seer restored to youth by the Ashvins.|son:bhrigu,friend:ashvins
Jamadagni|जमदग्नि|Father of Parashurama.|father:parashurama
Renuka|रेणुका|Mother of Parashurama.|mother:parashurama,wife:jamadagni
Gautama|गौतम|Seer of the Gautami (Godavari) legend.|devotee:shiva
Bharadvaja|भरद्वाज|Seer who hosted Rama.|friend:rama,son:brihaspati
Shukracharya|शुक्राचार्य|Teacher of the asuras.|son:bhrigu,guru:bali
Durvasa|दुर्वासा|Seer famed for his temper.|son:atri,friend:kunti
Yajnavalkya|याज्ञवल्क्य|Great teacher of the Brihadaranyaka Upanishad.|guru:janaka
Maitreyi|मैत्रेयी|Seeker of immortality through knowledge.|wife:yajnavalkya
Gargi|गार्गी|Scholar who questioned Yajnavalkya.|friend:yajnavalkya
Uddalaka|उद्दालक आरुणि|Teacher of 'That thou art'.|guru:yajnavalkya
Shvetaketu|श्वेतकेतु|Student of 'That thou art'.|son:uddalaka
Nachiketas|नचिकेतस्|Boy who questioned Death.|disciple:yama
Satyakama|सत्यकाम जाबाल|Student accepted for his honesty, also taught by the fire.|disciple:haridrumata,disciple:agni
Haridrumata|हारिद्रुमत गौतम|Teacher of Satyakama.|
Ashtavakra|अष्टावक्र|Young sage of the Ashtavakra Gita.|guru:janaka
Dadhichi|दधीचि|Gave his bones for the thunderbolt.|friend:indra
Lopamudra|लोपामुद्रा|Seeress and wife of Agastya.|wife:agastya
Arundhati|अरुन्धती|Wife of Vasishtha, shown to new brides as a star.|wife:vasishtha
Shakti Muni|शक्ति|Son of Vasishtha.|son:vasishtha
Parashara|पराशर|Father of Vyasa.|father:vyasa,son:shakti-muni
Shuka|शुक|Son of Vyasa who narrated the Bhagavata.|son:vyasa,guru:parikshit
Vaishampayana|वैशम्पायन|Reciter of the Mahabharata to Janamejaya.|disciple:vyasa,guru:janamejaya
Jaimini|जैमिनि|Founder of Mimamsa.|disciple:vyasa
Patanjali|पतञ्जलि|Compiler of the Yoga Sutra.|form:shesha
Panini|पाणिनि|Great grammarian of Sanskrit.|devotee:shiva
Bharata Muni|भरत मुनि|Author of the Natyashastra.|disciple:brahma
Charaka|चरक|Master of Ayurveda.|line:bharadvaja
Sushruta|सुश्रुत|Master of surgery.|disciple:dhanvantari
Badarayana|बादरायण|Author of the Brahma Sutra.|form:vyasa
Kardama|कर्दम|Prajapati and father of Kapila.|son:brahma
Devahuti|देवहूति|Mother and student of Kapila.|mother:kapila,wife:kardama
Sanaka|सनक|One of the four child sages.|son:brahma
Sanandana|सनन्दन|One of the four child sages.|brother:sanaka
Sanatana Kumara|सनातन|One of the four child sages.|brother:sanaka
Sanatkumara|सनत्कुमार|Teacher of Narada in the Chandogya.|brother:sanaka,guru:narada
Saubhari|सौभरि|Seer who left the water for household life.|devotee:vishnu
Mandavya|माण्डव्य|Seer whose curse caused Vidura's birth.|foe:yama
Romaharshana|रोमहर्षण|Narrator of the Puranas.|disciple:vyasa
Shaunaka|शौनक|Host of the great recitation at Naimisha.|friend:romaharshana
`,
asura: `
Diti|दिति|Mother of the Daityas.|mother:hiranyakashipu,daughter:daksha
Danu|दनु|Mother of the Danavas.|wife:kashyapa,daughter:daksha
Vritra|वृत्र|The serpent who held back the waters.|foe:indra
Namuchi|नमुचि|Asura slain with sea foam.|foe:indra
Shambara|शम्बर|Foe of Indra in the Veda.|foe:indra
Vala|वल|Cave that hid the cows.|foe:brihaspati
Madhu|मधु|Asura who rose against Brahma.|foe:vishnu
Kaitabha|कैटभ|Companion of Madhu.|brother:madhu
Andhaka|अन्धक|Blind asura subdued by Shiva.|foe:shiva
Jalandhara|जलन्धर|Asura born of Shiva's fire.|foe:shiva
Tripurasura|त्रिपुरासुर|Lords of three cities burnt by Shiva.|foe:shiva,son:tarakasura
Gajasura|गजासुर|Elephant asura whose hide Shiva wears.|foe:shiva
Raktabija|रक्तबीज|Each drop of his blood became another of him.|foe:kali
Shumbha|शुम्भ|Asura king of the Devi Mahatmya.|foe:durga
Nishumbha|निशुम्भ|Brother of Shumbha.|brother:shumbha
Chanda|चण्ड|General of Shumbha.|serves:shumbha
Munda|मुण्ड|Companion of Chanda.|serves:shumbha
Dhumralochana|धूम्रलोचन|General of Shumbha.|serves:shumbha
Holika|होलिका|Her burning is recalled at Holi.|sister:hiranyakashipu,foe:prahlada
Kayadhu|कयाधु|Mother of Prahlada.|mother:prahlada,wife:hiranyakashipu
Virochana|विरोचन|Son of Prahlada and father of Bali.|son:prahlada,father:bali
Banasura|बाणासुर|Thousand-armed son of Bali.|son:bali,devotee:shiva
Mayasura|मयासुर|Architect of the asuras.|father:mandodari,friend:arjuna
Rahu|राहु|The head that seizes sun and moon.|foe:vishnu
Ketu|केतु|The body severed from Rahu.|form:rahu
Vatapi|वातापि|Demon digested by Agastya.|foe:agastya
Ilvala|इल्वल|Brother of Vatapi.|brother:vatapi
Vishrava|विश्रवा|Sage and father of Ravana.|father:ravana,son:pulastya
Kaikasi|कैकसी|Mother of Ravana.|mother:ravana,wife:vishrava
Sumali|सुमाली|Grandfather of Ravana.|father:kaikasi
Lavanasura|लवणासुर|Asura slain by Shatrughna.|foe:shatrughna
Hidimbi|हिडिम्बी|Forest woman who married Bhima.|wife:bhima
Alambusha|अलम्बुष|Rakshasa of the great war.|foe:iravan
Bhasmasura|भस्मासुर|Undone by his own boon.|foe:mohini
Mura|मुर|Asura who gave Krishna the name Murari.|serves:narakasura
Surapadman|सूरपद्मन्|Asura overcome by Murugan.|foe:kartikeya,brother:tarakasura
`,
beings: `
Kadru|कद्रू|Mother of the nagas.|mother:vasuki,daughter:daksha
Vinata|विनता|Mother of Garuda.|mother:garuda,daughter:daksha
Takshaka|तक्षक|Naga king who bit Parikshit.|foe:parikshit,son:kadru
Karkotaka|कर्कोटक|Naga who helped Nala.|friend:nala,son:kadru
Kaliya|कालिय|Serpent of the Yamuna subdued by Krishna.|foe:krishna
Manasa|मनसा|Serpent goddess.|sister:vasuki
Astika|आस्तीक|Stopped the serpent sacrifice.|son:manasa,friend:janamejaya
Jaratkaru|जरत्कारु|Ascetic father of Astika.|husband:manasa
Airavata|ऐरावत|White elephant of Indra.|mount:indra
Uchchaihshravas|उच्चैःश्रवस्|Divine horse from the ocean.|companion:indra
Kamadhenu|कामधेनु|The wish-giving cow.|companion:vasishtha
Nandini|नन्दिनी|Daughter of Kamadhenu.|daughter:kamadhenu
Urvashi|उर्वशी|Famed apsara.|wife:pururavas
Menaka|मेनका|Apsara and mother of Shakuntala.|wife:vishvamitra,mother:shakuntala
Rambha|रम्भा|Apsara of Indra's court.|serves:indra
Tilottama|तिलोत्तमा|Apsara formed to divide two asura brothers.|serves:brahma
Chitraratha|चित्ररथ|King of the Gandharvas.|friend:arjuna
Tumburu|तुम्बुरु|Celestial singer.|friend:narada
Vishvavasu|विश्वावसु|Gandharva of the old hymns.|friend:soma
Sharabhanga|शरभङ्ग|Perfected sage who met Rama.|devotee:rama
Mayura|मयूर|Peacock of Skanda.|mount:kartikeya
Mushaka|मूषक|Mouse of Ganesha.|mount:ganesha
Simha|सिंह|Lion of Durga.|mount:durga
Uluka|उलूक|Owl associated with Lakshmi.|mount:lakshmi
Makara|मकर|Water creature of Ganga.|mount:ganga
Brahma's Swan|ब्रह्म हंस|Swan of Brahma.|mount:brahma
Gajendra|गजेन्द्र|Elephant saved when he called on Vishnu.|devotee:vishnu
Ananta|अनन्त|The endless one, a name of Shesha.|form:shesha
`,
grahas: `
Chandra|चन्द्र|The Moon.|son:atri
Mangala|मङ्गल|Mars.|son:prithvi
Budha|बुध|Mercury.|son:chandra
Guru Graha|गुरु|Jupiter, identified with Brihaspati.|form:brihaspati
Shukra Graha|शुक्र|Venus, identified with Shukracharya.|form:shukracharya
Chhaya|छाया|Shadow of Sanjna and mother of Shani.|mother:shani,wife:surya
Ashvini|अश्विनी|1st nakshatra; deity the Ashvins.|wife:chandra,ruled:ashvins
Bharani|भरणी|2nd nakshatra; deity Yama.|wife:chandra,ruled:yama
Krittika|कृत्तिका|3rd nakshatra; deity Agni.|wife:chandra,ruled:agni
Rohini|रोहिणी|4th nakshatra; deity Prajapati.|wife:chandra,ruled:prajapati
Mrigashira|मृगशिरा|5th nakshatra; deity Soma.|wife:chandra,ruled:soma
Ardra|आर्द्रा|6th nakshatra; deity Rudra.|wife:chandra,ruled:rudra
Punarvasu|पुनर्वसु|7th nakshatra; deity Aditi.|wife:chandra,ruled:aditi
Pushya|पुष्य|8th nakshatra; deity Brihaspati.|wife:chandra,ruled:brihaspati
Ashlesha|आश्लेषा|9th nakshatra; deity the serpents.|wife:chandra,ruled:vasuki
Magha|मघा|10th nakshatra; deity the ancestors.|wife:chandra,ruled:pitrs
Purva Phalguni|पूर्व फाल्गुनी|11th nakshatra; deity Bhaga.|wife:chandra,ruled:bhaga
Uttara Phalguni|उत्तर फाल्गुनी|12th nakshatra; deity Aryaman.|wife:chandra,ruled:aryaman
Hasta|हस्त|13th nakshatra; deity Savitr.|wife:chandra,ruled:savitr
Chitra|चित्रा|14th nakshatra; deity Tvashtr.|wife:chandra,ruled:tvashtr
Svati|स्वाति|15th nakshatra; deity Vayu.|wife:chandra,ruled:vayu
Vishakha|विशाखा|16th nakshatra; deities Indra and Agni.|wife:chandra,ruled:indra,ruled:agni
Anuradha|अनुराधा|17th nakshatra; deity Mitra.|wife:chandra,ruled:mitra
Jyeshtha|ज्येष्ठा|18th nakshatra; deity Indra.|wife:chandra,ruled:indra
Mula|मूल|19th nakshatra; deity Nirriti.|wife:chandra,ruled:nirriti
Purva Ashadha|पूर्वाषाढा|20th nakshatra; deity the waters.|wife:chandra,ruled:apas
Uttara Ashadha|उत्तराषाढा|21st nakshatra; deity the Vishvedevas.|wife:chandra,ruled:vishvedevas
Shravana|श्रवण|22nd nakshatra; deity Vishnu.|wife:chandra,ruled:vishnu
Dhanishtha|धनिष्ठा|23rd nakshatra; deity the Vasus.|wife:chandra,ruled:vasus
Shatabhisha|शतभिषा|24th nakshatra; deity Varuna.|wife:chandra,ruled:varuna
Purva Bhadrapada|पूर्वभाद्रपदा|25th nakshatra; deity Aja Ekapad.|wife:chandra,ruled:aja-ekapad
Uttara Bhadrapada|उत्तरभाद्रपदा|26th nakshatra; deity Ahir Budhnya.|wife:chandra,ruled:ahir-budhnya
Revati Nakshatra|रेवती|27th nakshatra; deity Pushan.|wife:chandra,ruled:pushan
`,
kings: `
Svayambhuva Manu|स्वायम्भुव मनु|First Manu.|son:brahma,father:uttanapada
Shatarupa|शतरूपा|First queen, wife of Svayambhuva Manu.|wife:svayambhuva-manu
Priyavrata|प्रियव्रत|King, brother of Uttanapada.|son:svayambhuva-manu
Suruchi|सुरुचि|Dhruva's stepmother.|wife:uttanapada
Uttama|उत्तम|Half-brother of Dhruva.|son:suruchi
Vena|वेन|Unjust king removed by the sages.|line:dhruva
Prithu|पृथु|King after whom the Earth is called Prithvi.|son:vena,form:prithu-avatar
Ikshvaku|इक्ष्वाकु|Founder of the solar line.|son:manu
Mandhata|मान्धाता|Great world ruler of the solar line.|line:ikshvaku
Trishanku|त्रिशङ्कु|King held between earth and heaven.|line:ikshvaku,friend:vishvamitra
Harishchandra|हरिश्चन्द्र|King who would not break his word.|son:trishanku,foe:vishvamitra
Sagara|सगर|King whose sons dug the ocean.|line:ikshvaku
Bhagiratha|भगीरथ|Brought Ganga down to earth.|line:sagara,devotee:ganga
Dilipa|दिलीप|King who served the cow Nandini.|line:ikshvaku,devotee:nandini
Raghu|रघु|Ancestor after whom Rama's house is named.|son:dilipa
Aja|अज|Father of Dasharatha.|son:raghu,father:dasharatha
Ambarisha|अम्बरीष|Devotee king protected by the discus.|line:ikshvaku,devotee:vishnu
Shibi|शिबि|Offered his own flesh to save a dove.|line:yayati
Ila|इला|Child of Manu from whom the lunar line descends.|daughter:manu
Pururavas|पुरूरवस्|Early lunar king, beloved of Urvashi.|son:ila,son:budha
Ayu|आयु|Son of Pururavas.|son:pururavas,son:urvashi
Nahusha|नहुष|King who briefly held Indra's throne.|son:ayu
Yayati|ययाति|King who borrowed his son's youth.|son:nahusha
Devayani|देवयानी|Daughter of Shukracharya and queen of Yayati.|wife:yayati,daughter:shukracharya
Sharmishtha|शर्मिष्ठा|Mother of Puru.|wife:yayati
Yadu|यदु|Ancestor of the Yadavas.|son:yayati,son:devayani
Puru|पूरु|Gave his youth to his father; ancestor of the Kurus.|son:yayati,son:sharmishtha
Dushyanta|दुष्यन्त|King who married Shakuntala.|line:puru
Shakuntala|शकुन्तला|Heroine raised in Kanva's hermitage.|wife:dushyanta
King Bharata|चक्रवर्ती भरत|Emperor after whom Bharat is named in Puranic tradition.|son:dushyanta,son:shakuntala
Hasti|हस्ती|Founder of Hastinapura.|line:king-bharata
Kuru|कुरु|Ancestor of the Kauravas.|line:hasti
Pratipa|प्रतीप|Father of Shantanu.|line:kuru,father:shantanu
Shurasena|शूरसेन|Yadava chief, father of Vasudeva.|line:yadu,father:vasudeva
Ugrasena|उग्रसेन|King of Mathura restored by Krishna.|father:kamsa
Kartavirya Arjuna|कार्तवीर्य अर्जुन|Thousand-armed king.|line:yadu,foe:parashurama
Rantideva|रन्तिदेव|King who gave away his last water.|line:king-bharata
Bharata Jada|जड भरत|Sage-king who feigned dullness.|son:rishabha
Nimi|निमि|Ancestor of the kings of Mithila.|son:ikshvaku
Vikramaditya|विक्रमादित्य|Model king of many tales.|devotee:kali
`,
saints: `
Adi Shankaracharya|आदि शंकराचार्य|Teacher of Advaita Vedanta.|devotee:shiva,devotee:krishna
Gaudapada|गौडपाद|Early Advaita master.|devotee:narayana
Govinda Bhagavatpada|गोविन्द भगवत्पाद|Teacher of Shankara.|disciple:gaudapada,guru:adi-shankaracharya
Sureshvara|सुरेश्वर|Disciple of Shankara.|disciple:adi-shankaracharya
Padmapada|पद्मपाद|Disciple of Shankara.|disciple:adi-shankaracharya
Nathamuni|नाथमुनि|Recovered the Tamil hymns of the Alvars.|devotee:ranganatha
Yamunacharya|यामुनाचार्य|Shri Vaishnava teacher.|line:nathamuni
Ramanuja|रामानुज|Teacher of Vishishtadvaita.|line:yamunacharya,devotee:ranganatha
Madhva|मध्वाचार्य|Teacher of Dvaita.|devotee:krishna
Nimbarka|निम्बार्क|Teacher of Dvaitadvaita.|devotee:radha
Vallabha|वल्लभाचार्य|Founder of Pushtimarga.|devotee:krishna
Chaitanya|चैतन्य महाप्रभु|Spread congregational chanting in Bengal.|devotee:krishna,devotee:radha
Nityananda|नित्यानन्द|Companion of Chaitanya.|friend:chaitanya
Rupa Goswami|रूप गोस्वामी|Theologian of devotion.|disciple:chaitanya
Jiva Goswami|जीव गोस्वामी|Philosopher of Gaudiya Vaishnavism.|disciple:rupa-goswami
Ramananda|रामानन्द|North Indian bhakti teacher.|devotee:rama
Kabir|कबीर|Weaver-poet of the formless Rama.|disciple:ramananda
Ravidas|रविदास|Poet-saint of equality.|disciple:ramananda
Tulsidas|तुलसीदास|Author of the Ramcharitmanas.|devotee:rama,devotee:hanuman
Surdas|सूरदास|Poet of Krishna's childhood.|disciple:vallabha
Mirabai|मीराबाई|Poet-princess devoted to Krishna.|devotee:krishna
Narsinh Mehta|नरसिंह मेहता|Gujarati poet-saint.|devotee:krishna
Jayadeva|जयदेव|Author of the Gita Govinda.|devotee:radha
Vidyapati|विद्यापति|Maithili poet.|devotee:shiva
Dnyaneshwar|ज्ञानेश्वर|Author of the Dnyaneshwari.|disciple:nivruttinath,devotee:vithoba
Nivruttinath|निवृत्तिनाथ|Elder brother and guru of Dnyaneshwar.|devotee:shiva
Muktabai|मुक्ताबाई|Saint and sister of Dnyaneshwar.|sister:dnyaneshwar
Namdev|नामदेव|Poet-saint of Pandharpur.|devotee:vithoba
Janabai|जनाबाई|Poetess in Namdev's household.|disciple:namdev
Eknath|एकनाथ|Marathi scholar-saint.|devotee:vithoba
Tukaram|तुकाराम|Poet of the abhangas.|devotee:vithoba
Samarth Ramdas|समर्थ रामदास|Author of Dasbodh.|devotee:rama,devotee:hanuman
Gajanan Maharaj|गजानन महाराज|Saint of Shegaon.|devotee:vithoba
Sai Baba of Shirdi|शिर्डी साईं बाबा|Saint revered across faiths; some devotees see Dattatreya in him.|form:dattatreya
Swami Samarth|स्वामी समर्थ|Saint of Akkalkot.|form:dattatreya
Purandara Dasa|पुरन्दर दास|Father of Carnatic music.|devotee:vithoba
Kanaka Dasa|कनक दास|Kannada poet-saint.|devotee:krishna
Basava|बसवण्ण|Reformer of the Sharana movement.|devotee:shiva
Akka Mahadevi|अक्क महादेवी|Kannada mystic poet.|devotee:shiva
Allama Prabhu|अल्लम प्रभु|Mystic of the Sharanas.|friend:basava
Appar|अप्पर्|Tamil Shaiva poet-saint.|devotee:shiva
Sambandar|सम्बन्दर्|Child poet of the Tevaram.|devotee:shiva
Sundarar|सुन्दरर्|Poet of the Tevaram.|devotee:shiva
Manikkavachakar|माणिक्कवाचकर्|Author of the Tiruvachakam.|devotee:nataraja
Karaikkal Ammaiyar|कारैक्काल् अम्मैयार्|Early woman poet of Shiva.|devotee:shiva
Kannappa|कण्णप्प|Hunter who offered his eyes.|devotee:shiva
Andal|आण्डाल्|Poetess of the Tiruppavai.|devotee:ranganatha
Nammalvar|नम्माऴ्वार्|Foremost of the Alvars.|devotee:vishnu
Periyalvar|पेरियाऴ्वार्|Alvar who raised Andal.|father:andal
Lalleshwari|लल्लेश्वरी|Kashmiri mystic poet.|devotee:shiva
Abhinavagupta|अभिनवगुप्त|Master of Kashmir Shaivism.|devotee:shiva
Gorakhnath|गोरखनाथ|Great Nath yogi.|disciple:matsyendranath
Shankaradeva|शङ्करदेव|Saint of Assam.|devotee:krishna
Tyagaraja|त्यागराज|Composer of songs to Rama.|devotee:rama
Ramprasad Sen|रामप्रसाद सेन|Bengali poet of Kali.|devotee:kali
Swaminarayan|स्वामिनारायण|Founder of the Swaminarayan tradition.|devotee:krishna
Ramakrishna|रामकृष्ण परमहंस|Mystic of Dakshineswar.|devotee:kali
Sarada Devi|सारदा देवी|Holy Mother of the Ramakrishna order.|wife:ramakrishna
Vivekananda|विवेकानन्द|Carried Vedanta to the world.|disciple:ramakrishna
Nivedita|निवेदिता|Teacher and worker for India.|disciple:vivekananda
Aurobindo|श्री अरविन्द|Teacher of Integral Yoga.|devotee:krishna
Ramana Maharshi|रमण महर्षि|Sage of Arunachala and self-enquiry.|devotee:shiva
Sivananda|शिवानन्द|Founder of the Divine Life Society.|line:adi-shankaracharya
Yogananda|योगानन्द|Author of Autobiography of a Yogi.|devotee:krishna
Prabhupada|प्रभुपाद|Founder of ISKCON.|line:chaitanya
`,
folk: `
Khandoba|खण्डोबा|Family deity of many in Maharashtra and Karnataka.|form:shiva
Mhalsa|म्हाळसा|Consort of Khandoba.|wife:khandoba
Jyotiba|ज्योतिबा|Deity of the Kolhapur hills.|devotee:shiva
Bhavani|भवानी|Goddess of Tuljapur.|form:durga
Ekvira|एकवीरा|Goddess honoured by the Koli community.|form:renuka
Yellamma|यल्लम्मा|Goddess of Saundatti.|form:renuka
Mariamman|मारियम्मन्|Village goddess of rain and healing.|form:durga
Shitala|शीतला|Goddess prayed to against fevers.|form:durga
Ayyanar|ऐयनार्|Guardian of Tamil villages, often linked with Ayyappa.|friend:karuppasamy,form:ayyappa
Karuppasamy|करुप्पसामी|Fierce Tamil guardian.|serves:ayyanar
Muneeswarar|मुनीश्वरर्|Tamil guardian deity.|form:shiva
Gramadevata|ग्रामदेवता|The protecting deity of a village.|form:durga
Vetala|वेताळ|Guardian spirit of Konkan and Goa.|serves:shiva
Mhasoba|म्हसोबा|Rural guardian deity.|serves:khandoba
Gogaji|गोगाजी|Folk hero of Rajasthan who guards against snakebite.|friend:vasuki
Ramdevji|रामदेवजी|Folk deity of Rajasthan.|form:krishna
Tejaji|तेजाजी|Hero who kept his word to a serpent.|devotee:shiva
Kamakhya|कामाख्या|Goddess of the Nilachal hill.|form:sati
Vaishno Devi|वैष्णो देवी|Goddess of the Trikuta hills.|form:durga
Hinglaj|हिंगलाज|Goddess of a western Shakti shrine.|form:sati
Ambaji|अम्बाजी|Goddess of the Gujarat hills.|form:durga
Chotila Chamunda|चोटीला चामुण्डा|Hill goddess of Saurashtra.|form:chamunda
Khodiyar|खोडियार|Goddess honoured in Gujarat.|form:durga
Aiyappan Vavar|वावर|Companion honoured on the Sabarimala pilgrimage.|friend:ayyappa
Theyyam Muthappan|मुत्तप्पन्|Deity of north Kerala.|form:shiva
`,
cosmos: `
Hiranyagarbha|हिरण्यगर्भ|The golden womb of creation.|form:brahma
Purusha|पुरुष|The cosmic person of the Purusha Sukta.|form:narayana
Prakriti|प्रकृति|Primal nature.|companion:purusha
Brahman|ब्रह्मन्|The one reality of the Upanishads.|source:hiranyagarbha
Adi Shakti|आदिशक्ति|Primal power.|form:durga
Kala|काल|Time.|form:shiva
`,
};

export const MORE: Record<string, string> = Object.fromEntries([...new Set([...Object.keys(BASE), ...Object.keys(ADD)])].map((k) => [k, `${BASE[k] ?? ""}\n${ADD[k] ?? ""}`]));
