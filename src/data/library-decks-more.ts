// Original text, same format as library-decks.ts. These bring each deck up to its intended size; Devanagari names come from Wikidata at import.
export const ADD: Record<string, string> = {
vedic: `
Suryaa||Daughter of the Sun, bride of the Ashvins in the Rigvedic wedding hymn.|son:surya,wife:ashvins
Dhishana||A Vedic goddess of wisdom and abundance.|linked:vach
Aramati||The spirit of devotion and right thought, a goddess of the earth.|linked:prithvi
Dyavaprithivi||Heaven and earth praised together as the two great parents.|linked:dyaus,linked:prithvi
Sharanyu||Daughter of Tvashtr and mother of the Ashvins and Yama in the Rigveda.|son:tvashtr,mother:yama
Yami||Twin sister of Yama, who pleads with him in a famous Rigvedic dialogue.|sister:yama
Mrityu||Death, personified in the Vedic and Upanishadic texts.|linked:yama
Rta||The cosmic order that the gods uphold, which later grew into the idea of dharma.|linked:varuna,linked:mitra
Brahmanaspati||Lord of sacred speech and prayer, closely tied to Brihaspati.|identified:brihaspati
Shraddha||Faith and trust, honoured as a goddess in Vedic hymns.|linked:agni
Raka||Goddess of the full moon night and of abundance.|linked:sinivali
Kuhu||Goddess of the moonless night.|linked:sinivali
Anumati||Goddess of the night before the full moon, who grants favour.|linked:raka
Bharati||Goddess of eloquence, one of the three divine women of the Apri hymns.|linked:vach,linked:saraswati
Mahi||The great earth, praised as a mother.|linked:prithvi
Hotra||The goddess of the offering priest's invocation.|linked:bharati
Dharma||The god of righteousness, father of Yudhishthira.|linked:yama,father:yudhishthira
Gandharvas||Celestial musicians who guard soma and sing in the courts of the gods.|serves:indra
Apsarases||Heavenly dancers of Indra's court.|serves:indra
Jataveda||A name of Agni, the one who knows all that is born.|identified:agni
Narasamsa||The praise of men, a form of Agni invoked in the Apri hymns.|form:agni
Dhatr||The creator and supporter, an early Aditya.|son:aditi
`,
shaiva: `
Mahesha||The great lord, a name of Shiva.|form:shiva
Sharva||A name and form of Shiva as the archer.|form:shiva
Bhava||Shiva as the source of existence.|form:shiva
Ugra||The fierce form of Shiva.|form:shiva
Kapali||Shiva as the one who carries the skull.|form:shiva,linked:bhairava
Mahadeva||The great god, Shiva as the highest of the gods.|form:shiva
Tryambaka||The three-eyed lord, invoked in the Mahamrityunjaya mantra.|form:shiva
Shankara||The giver of peace, a name and form of Shiva.|form:shiva
Vishvanatha||Shiva as lord of the universe, enshrined at Varanasi.|form:shiva
Somanatha||Shiva as lord of the moon, worshipped at Somnath.|form:shiva,linked:chandra
Aghora||The gentle-faced fierce aspect of Shiva, one of his five faces.|form:shiva
Chandeshvara||Foremost of Shiva's devotees, who receives the offerings left over from worship.|devotee:shiva
Mahakala||Shiva as lord of time and of Ujjain.|form:shiva,linked:kala
Kirata||Shiva as a mountain hunter who tested Arjuna.|form:shiva,linked:arjuna
Neelakantha||The blue-throated one, who held the world's poison in his throat.|form:shiva
Bhutanatha||Lord of the spirits and ghosts that follow him.|form:shiva
Gangadhara||Shiva bearing the river Ganga in his hair.|form:shiva,linked:ganga
`,
krishna: `
Pralamba||A demon who came among the cowherd boys and was struck down by Balarama.|slew:balarama
Vyomasura||A demon who stole cowherd boys and shut them in a cave.|slew:krishna
Arishtasura||A bull demon killed at Vraja.|slew:krishna
Kuvalayapida||The royal elephant sent against Krishna at Mathura.|slew:krishna
Kubja||A hunchbacked woman of Mathura whom Krishna healed.|devotee:krishna
Subala||A cowherd boy and close friend of Krishna.|friend:krishna
Madhumangala||The jester friend of Krishna in Vraja.|friend:krishna
Shridama||A cowherd friend who walked beside Krishna in the groves.|friend:krishna
Mitravinda||A queen of Krishna, princess of Avanti.|wife:krishna
Nagnajiti||A queen of Krishna, who won him by his strength against seven bulls.|wife:krishna
Bhadra||A queen of Krishna, his cousin from Kekaya.|wife:krishna
Champakalata||One of the eight chief gopis who serve Radha.|serves:radha
Tungavidya||One of the eight chief gopis, a teacher of music.|serves:radha
Indulekha||One of the eight chief gopis, a skilled artist.|serves:radha
Rangadevi||One of the eight chief gopis who serve Radha.|serves:radha
Sudevi||One of the eight chief gopis who serve Radha.|serves:radha
Chandravali||A gopi often spoken of as a rival to Radha in devotion.|devotee:krishna,linked:radha
Nalakuvara||A son of Kubera cursed to become a tree, freed by the child Krishna.|son:kubera,linked:krishna
Manigriva||A son of Kubera cursed to become a tree, freed by the child Krishna.|son:kubera,linked:krishna
Upananda||An elder of Vraja and brother of Nanda.|brother:nanda
Sunanda||A cowherd of Vraja in Krishna's family circle.|linked:nanda
Govardhana||The hill Krishna lifted to shelter Vraja from Indra's storm.|linked:krishna,linked:indra
Vrikasura||A demon who sought to burn Shiva's devotees and was outwitted.|foe:shiva
Shalva||A king who attacked Dvaraka and was defeated.|foe:krishna
Paundraka||A king who falsely claimed to be Vasudeva.|foe:krishna
Shankhachuda||A yaksha seized by Krishna in the groves.|foe:krishna
Charudeshna||A son of Krishna and Rukmini.|son:krishna,son:rukmini
Prasena||A Yadava lord who wore the Syamantaka jewel.|brother:satrajit
Devabhaga||A brother of Vasudeva, of the Yadava line.|brother:vasudeva
Vasudama||A cowherd friend of Krishna.|friend:krishna
Toka||A young cowherd friend of Krishna.|friend:krishna
Malakara||The garland maker of Mathura who welcomed Krishna.|devotee:krishna
Vrishabhanu||The father of Radha in the tradition of Vraja.|father:radha
Kirtida||The mother of Radha.|mother:radha
Paurnamasi||A wise old woman of Vraja who helps bring Radha and Krishna together.|serves:krishna
Vrinda||The keeper of Vrindavan's groves.|serves:radha
Asti||A wife of Kamsa.|wife:kamsa
Prapti||A wife of Kamsa.|wife:kamsa
Sunama||A younger brother of Kamsa.|brother:kamsa
`,
devi: `
Sharada||Goddess of learning, honoured at Sringeri and in Kashmir.|form:saraswati
Kameshvari||The goddess who fulfils desire, a form of Lalita.|form:lalita-tripurasundari
Bhadrakali||A fierce and kind goddess, sometimes a form of Kali, honoured in Kerala.|form:kali
Vindhyavasini||The goddess who lives in the Vindhya hills.|form:durga
Jwalamukhi||The flame goddess of the Himalayan foothills.|form:durga
`,
tantric: `
Shodashi||The sixteen-year-old goddess, the form of Tripura Sundari praised in the Sri Vidya.|form:lalita-tripurasundari
Dakini||A fierce yogini attendant in tantric practice.|serves:kali
Chausath-Yogini||The sixty-four yoginis who attend the great goddess.|serves:durga
Ucchishta-Ganapati||A tantric form of Ganesha worshipped with offerings left from a meal.|form:ganesha
Heramba||A five-faced form of Ganesha who rides a lion.|form:ganesha
Dakshina-Kali||The best-known form of Kali, worshipped at Kolkata and across Bengal.|form:kali
Smashana-Kali||Kali of the cremation ground.|form:kali
Mahakali||The great form of the goddess who destroys evil and time.|form:kali
`,
ramayana: `
Dhumraksha||A Rakshasa general of Ravana, killed by Hanuman.|serves:ravana
Mahodara||A Rakshasa warrior and counsellor of Ravana.|serves:ravana
Devantaka||A son of Ravana who fell in the war.|son:ravana
Sushena||The Vanara physician who knew the healing herbs.|serves:sugriva
Mainaka||The mountain who rose from the sea to give Hanuman rest.|friend:hanuman
Gavaksha||A Vanara general in Sugriva's army.|serves:sugriva
`,
mahabharata: `
Subala of Gandhara||King of Gandhara, father of Gandhari and Shakuni.|father:gandhari,father:shakuni
Satyajit||A prince of Panchala, brother of Drupada's children.|son:drupada
Uttamauja||A Panchala warrior who guarded Arjuna's chariot wheel.|friend:arjuna
Yudhamanyu||A Panchala warrior and ally of the Pandavas.|friend:arjuna
Shrutakarma||A son of Draupadi and Sahadeva.|son:draupadi
Yuyutsu||A son of Dhritarashtra who chose to join the Pandavas.|son:dhritarashtra
Sudeshna||The queen of Virata, in whose house the Pandavas lived unknown.|wife:virata
Bhanumati||The wife of Duryodhana.|wife:duryodhana
Lakshmana-Kumara||A son of Duryodhana, killed by Abhimanyu.|son:duryodhana
Vrishaketu||A son of Karna who survived the war.|son:karna
Purochana||The minister who built the house of lac to burn the Pandavas.|serves:duryodhana
Susharma||The king of Trigarta, who drew Arjuna away from the main field.|foe:arjuna
Kirmira||A Rakshasa killed by Bhima in the Kamyaka forest.|slew:bhima
`,
rishis: `
Shringi||The sage's son who cursed Parikshit.|son:kashyapa,foe:parikshit
Pramati||A sage of the Bhrigu line, father of Ruru.|son:chyavana
Brihadashva||The sage who told Yudhishthira the story of Nala.|friend:yudhishthira
Ugrashrava||The bard Sauti, who recited the Mahabharata at Naimisha.|disciple:romaharshana
Aitareya||The sage to whom the Aitareya Brahmana is credited.|linked:yajnavalkya
Yaska||The ancient author of the Nirukta on the meaning of Vedic words.|linked:panini
Pingala||The author of the Chandahshastra on Sanskrit metre.|linked:panini
Kaushitaki||A Vedic teacher of the Rigveda school named after him.|linked:vishvamitra
Sutapas||An ancient sage of the Puranas, performer of long penance.|linked:kashyapa
Trinabindu||A sage whose daughter Ilavida was the mother of Kubera.|father:ilavida
Kanada||The sage who taught the Vaisheshika view of atoms.|linked:gautama
Vatsyayana||The author of the Kama Sutra.|linked:panini
Shunahshepa||A boy offered for sacrifice and saved by Vishvamitra.|disciple:vishvamitra
Ruru||A sage of the Bhrigu line whose bride Pramadvara was brought back to life.|line:chyavana
Medhatithi||A Vedic seer of the Kanva family.|linked:kanva
Apala||A woman seer whose hymn to Indra is in the Rigveda.|devotee:indra
Galava||A student of Vishvamitra who asked to pay the teacher's fee.|disciple:vishvamitra
Ashvalayana||A Vedic teacher, pupil of Shaunaka.|disciple:shaunaka
Katyayana||The grammarian who commented on Panini.|disciple:panini
Kaundinya||A sage and teacher of the early Vedic schools.|linked:vasishtha
Baudhayana||The composer of one of the oldest Sulba and Dharma Sutras.|linked:vasishtha
Apastamba||The author of a well-known Dharma Sutra.|linked:baudhayana
Gobhila||A teacher of the Samaveda household rites.|linked:shaunaka
`,
asura: `
Tarakaksha||The eldest of the three sons of Taraka, lord of a golden city.|son:tarakasura
Vidyunmali||The second of the three lords of the triple city, killed by Shiva.|son:tarakasura
Kamalaksha||The youngest lord of the triple city.|son:tarakasura
Vipracitti||A leader of the Danavas.|son:danu
Puloman||A Danava whose daughter Shachi married Indra.|father:indrani
Vrishaparva||The Danava king and father of Sharmishtha.|father:sharmishtha
Dhundhu||A demon who lay under the sand and was killed by Kuvalashva's sons.|foe:vishnu
`,
beings: `
Surabhi||The wish-granting cow, mother of cattle.|linked:kamadhenu
Kalpavriksha||The wish-fulfilling tree of Indra's heaven.|linked:indra
Parijata||The coral tree brought from the churning of the ocean.|linked:indra,linked:krishna
Chintamani||The jewel that grants what the mind desires.|linked:kubera
Sumukha||A naga saved by Garuda's pity in the story of the serpent's pledge.|linked:garuda
Rajahamsa||The divine swan, mount of Brahma, who can separate milk from water.|mount:brahma
Kinnaras||Half-human, half-horse musicians of the northern mountains.|serves:kubera
Vidyadharas||Magical beings of the air who bear garlands.|linked:gandharvas
Siddhas||Perfected beings who live in the heavens.|linked:gandharvas
Charanas||Divine bards who sing praises of the gods.|linked:gandharvas
Yakshas||Nature spirits who guard treasures, ruled by Kubera.|serves:kubera
Yakshinis||The female yakshas, guardians of rivers, trees and wealth.|serves:kubera
Manibhadra||A leading yaksha, honoured as a guardian of traders.|serves:kubera
Purnabhadra||A leading yaksha, brother of Manibhadra.|brother:manibhadra
Padma-Naga||One of the eight great nagas.|serves:shesha
Mahapadma||One of the eight great nagas, who shakes the earth.|serves:shesha
Shankhapala||One of the eight great nagas.|serves:shesha
Kulika||One of the eight great nagas.|serves:shesha
Anumlocha||An apsara sent to disturb a sage's penance.|linked:urvashi
Purvachitti||An apsara of Indra's court.|linked:urvashi
Haha||A gandharva singer.|linked:chitraratha
Huhu||A gandharva singer.|linked:chitraratha
Pishachas||Flesh-eating spirits of the night.|serves:shiva
Bhutas||Ghostly spirits who follow Shiva.|serves:shiva
Ganas||The troops of Shiva, led by Ganesha.|serves:shiva
Pramathas||The wild attendants of Shiva.|serves:shiva
Pundarika-Elephant||One of the eight elephants that hold up the directions.|linked:airavata
Kumuda-Elephant||One of the eight elephants that hold up the directions.|linked:airavata
Pushpadanta||One of the eight elephants that hold up the directions.|linked:airavata
Supratika||One of the eight elephants that hold up the directions.|linked:airavata
Sarvabhauma||The elephant of the northern direction.|linked:airavata
Anjana-Elephant||The elephant of the western direction.|linked:airavata
Vamana-Elephant||The elephant of the southern direction.|linked:airavata
Kaustubha||The jewel that rose from the churned ocean and rests on Vishnu's chest.|linked:vishnu
Panchajanya||The conch of Vishnu.|linked:vishnu
`,
grahas: `
Gulika||A shadow point in Vedic astrology, linked with Saturn.|son:shani
Surya-Graha||The Sun as the first of the nine planets.|identified:surya
Mesha||The ram, the first sign of the zodiac, ruled by Mars.|linked:mangala
Vrishabha||The bull, the second sign, ruled by Venus.|linked:shukra-graha
Mithuna||The twins, the third sign, ruled by Mercury.|linked:budha
Karka||The crab, the fourth sign, ruled by the Moon.|linked:chandra
Simha-Rashi||The lion, the fifth sign, ruled by the Sun.|linked:surya
Kanya||The maiden, the sixth sign, ruled by Mercury.|linked:budha
Tula||The scales, the seventh sign, ruled by Venus.|linked:shukra-graha
Vrishchika||The scorpion, the eighth sign, ruled by Mars.|linked:mangala
Dhanu||The archer, the ninth sign, ruled by Jupiter.|linked:guru-graha
Makara-Rashi||The sea-goat, the tenth sign, ruled by Saturn.|linked:shani
Kumbha||The water-bearer, the eleventh sign, ruled by Saturn.|linked:shani
Meena||The fish, the twelfth sign, ruled by Jupiter.|linked:guru-graha
`,
kings: `
Mahabhisha||A king who became Shantanu in his next life.|birth:shantanu
Khatvanga||A king who helped the gods in battle and gave up his kingdom for liberation.|linked:ikshvaku
Nabhaga||A son of Manu, a king of the solar line.|son:manu
Sudarshana of Kosala||A king of Kosala known for his devotion.|linked:ikshvaku
Ashmaka||A king of the Ikshvaku line, son of Kalmashapada.|son:kalmashapada
Kuntibhoja||The king who adopted Kunti.|father:kunti
Suryavamsha||The solar dynasty, from which Rama came.|line:ikshvaku
Chandravamsha||The lunar dynasty, from which the Pandavas and Yadavas came.|line:yayati
Yaduvamsha||The line of Yadu, in which Krishna was born.|line:yadu
Kuruvamsha||The line of Kuru, ending in the war at Kurukshetra.|line:puru
Satyavrata||The king saved from the flood by Vishnu's fish.|linked:manu,linked:matsya
Marutta||A king remembered for a grand sacrifice and his gold.|linked:brihaspati
Sudasa||A Vedic king who won the battle of the ten kings.|linked:vasishtha
Trasadasyu||A Vedic king of the Purukutsa line.|linked:indra
Kuvalashva||A king who took on the demon Dhundhu.|foe:dhundhu
Ushinara||A king famous for giving his own flesh to a hawk to save a dove.|linked:shibi
Rituparna||A king of Ayodhya who knew the secret of dice.|linked:nala
Chitraketu||A king of Shurasena who became a Vidyadhara.|linked:shurasena
Nriga||A generous king turned into a lizard by a curse.|linked:krishna
Chandragupta-Maurya||The founder of the Maurya empire, guided by Chanakya.|linked:vikramaditya
Ashoka||The Maurya emperor who ruled most of the subcontinent.|son:chandragupta-maurya
Samudragupta||A Gupta emperor and patron of the arts.|linked:vikramaditya
Harshavardhana||An emperor of northern India in the seventh century.|linked:vikramaditya
Rajaraja-Chola||The Chola king who built the Brihadisvara temple.|linked:shiva
Krishnadevaraya||The greatest emperor of Vijayanagara and a poet.|devotee:venkateshvara
Prithviraj-Chauhan||The Chauhan king of Delhi and Ajmer.|linked:vikramaditya
Maharana-Pratap||The Mewar ruler who resisted Akbar.|linked:shivaji
Shivaji||The founder of the Maratha state.|devotee:bhavani
Raja-Bhoja||The Paramara king and scholar of Dhar.|linked:vikramaditya
Pulakeshin-II||A Chalukya emperor of the Deccan.|linked:harshavardhana
Lalitaditya||The Kashmir king who built the Martand Sun temple.|devotee:surya
Bimbisara||The king of Magadha who ruled before the Mauryas.|linked:chandragupta-maurya
Pushyamitra-Shunga||The founder of the Shunga line after the Mauryas.|linked:chandragupta-maurya
Rudrama-Devi||A queen of the Kakatiya line.|linked:shiva
Ahilyabai-Holkar||The queen of Indore who rebuilt temples across India.|devotee:shiva
`,
saints: `
Raghavendra-Swami||A Madhva saint of Mantralayam, honoured by many devotees.|devotee:madhva
Vadiraja-Tirtha||A Madhva saint and poet of Udupi.|devotee:madhva
Jayatirtha||The commentator who clarified Madhva's philosophy.|disciple:madhva
Vyasatirtha||A Madhva scholar and teacher of the Vijayanagara court.|devotee:madhva
Swami-Haridas||A musician-saint of Vrindavan.|devotee:krishna
Dadu-Dayal||A saint-poet of Rajasthan in the sant tradition.|linked:kabir
Narayana-Guru||A teacher of Kerala who taught one caste, one religion, one god.|linked:adi-shankaracharya
Swami-Rama-Tirtha||A Vedanta teacher who spoke in India and the West.|linked:vivekananda
Papa-Ramdas||A saint of Kanhangad who taught the repetition of Rama's name.|devotee:rama
Swami-Muktananda||A teacher of Siddha Yoga.|linked:sivananda
Muthuswami-Dikshitar||A composer of Carnatic music in praise of many deities.|linked:tyagaraja
Shyama-Shastri||A composer of Carnatic music devoted to the goddess.|linked:tyagaraja
Annamacharya||A fifteenth century poet who sang to Venkateshvara.|devotee:venkateshvara
Bhadrachala-Ramadasu||A seventeenth century devotee who built the temple of Rama at Bhadrachalam.|devotee:rama
Chokhamela||A Marathi saint-poet of the Varkari path.|devotee:vithoba
Gora-Kumbhar||A potter-saint of Pandharpur.|devotee:vithoba
Savata-Mali||A gardener-saint of the Varkari tradition.|devotee:vithoba
Bahinabai||A Marathi woman saint and poet.|disciple:tukaram
Lahiri-Mahasaya||A householder yogi who taught Kriya Yoga.|disciple:mahavatar-babaji
Sri-Yukteswar||A Kriya Yoga teacher of Bengal.|disciple:lahiri-mahasaya,guru:yogananda
Mahavatar-Babaji||The deathless yogi said to have revived Kriya Yoga.|linked:lahiri-mahasaya
Anandamayi-Ma||A twentieth century woman saint of Bengal.|linked:ramakrishna
Neem-Karoli-Baba||A saint of Kainchi, beloved of Hanuman devotees.|devotee:hanuman
Bhaktivinoda-Thakura||A Gaudiya Vaishnava reformer of nineteenth-century Bengal.|devotee:chaitanya
Bhaktisiddhanta-Sarasvati||A Gaudiya Vaishnava teacher, guru of Prabhupada.|guru:prabhupada
Dayananda-Sarasvati||The founder of the Arya Samaj.|linked:vivekananda
Raja-Ram-Mohan-Roy||A reformer who founded the Brahmo Samaj.|linked:vivekananda
Chinmayananda||A Vedanta teacher who founded Chinmaya Mission.|devotee:adi-shankaracharya
Sathya-Sai-Baba||A modern teacher with a following around the world.|linked:sai-baba-of-shirdi
`,
folk: `
Mallanna||A folk form of Shiva worshipped across the Deccan.|form:shiva
Beeralingeshwara||A herdsmen's god of Karnataka, linked with Shiva.|form:shiva
Chowdeshwari||A village goddess of Karnataka.|form:durga
Peddamma||A village goddess of Telangana.|form:durga
Sanjhi-Mata||A goddess honoured by girls in northern India.|form:parvati
Kuladevata||The family deity of a clan, worshipped across generations.|linked:bhavani
Naina-Devi||The goddess of the Naina Devi temple, one of the Shakti Peethas.|form:durga
Chintpurni||A Himachal goddess who is said to remove worry.|form:durga
Bahuchara-Mata||A Gujarati goddess worshipped by the hijra community.|form:durga
Mahalakshmi-of-Kolhapur||The goddess of Kolhapur, a Shakti Peetha.|form:lakshmi
Mukambika||The goddess of Kollur in Karnataka.|form:durga
Manjunatha||The form of Shiva worshipped at Dharmasthala.|form:shiva
Pochamma||A village goddess of Telangana who guards against smallpox.|form:shitala
Gangamma||A village goddess of Andhra, linked with Ganga.|linked:ganga
Poleramma||A village goddess of Andhra.|form:shitala
Sammakka||A tribal goddess honoured in the Medaram festival.|linked:durga
`,
cosmos: `
Kalibangan||An Indus city with fire altars and a ploughed field.|linked:pashupati-seal
Lothal||A port town of the Indus civilisation, with a dock.|linked:pashupati-seal
`,
};
