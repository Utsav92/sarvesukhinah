// "from kind to", read as: <from> <kind> <to>. "son": from is the son of to. "slew": from slew to.

/** The kind of every connection in the first, hand-written set. */
export const CORE_KINDS = `
vishnu rose brahma; saraswati wife brahma; daksha son brahma; narada son brahma; lakshmi wife vishnu; garuda mount vishnu; shesha serves vishnu; narada devotee vishnu
matsya avatar vishnu; kurma avatar vishnu; varaha avatar vishnu; narasimha avatar vishnu; vamana avatar vishnu; parashurama avatar vishnu; rama avatar vishnu; krishna avatar vishnu
parvati wife shiva; sati wife shiva; sati daughter daksha; sati birth parvati; nandi mount shiva; vasuki linked shiva; ganga linked shiva; ganesha son shiva; parvati created ganesha
kartikeya son shiva; shiva boon markandeya; markandeya linked yama; parvati identified durga; durga rose kali; durga slew mahishasura; markandeya linked durga; mahishasura foe indra
lakshmi linked kurma; kurma linked vasuki; matsya boon manu; varaha slew hiranyaksha; hiranyaksha brother hiranyakashipu; narasimha slew hiranyakashipu; prahlada son hiranyakashipu
narasimha linked prahlada; narada guru prahlada; bali line prahlada; vamana boon bali; sita wife rama; lakshmana brother rama; bharata brother rama; rama son dasharatha; hanuman devotee rama
rama friend sugriva; rama slew ravana; parashurama linked rama; ravana foe sita; hanuman linked sita; hanuman serves sugriva; hanuman son vayu; vibhishana brother ravana; vibhishana devotee rama
valmiki linked sita; narada linked valmiki; sugriva son surya; krishna guru arjuna; krishna friend draupadi; krishna slew kamsa; krishna linked kunti; draupadi wife arjuna; arjuna son indra
arjuna son kunti; bhima son kunti; bhima son vayu; yudhishthira son kunti; yudhishthira son yama; karna son kunti; karna son surya; karna foe arjuna; karna disciple parashurama; bhishma son ganga
bhishma disciple parashurama; arjuna line bhishma; vyasa linked bhishma; vyasa linked yudhishthira; ganesha linked vyasa
dhruva devotee vishnu; narada guru dhruva; dhruva son uttanapada; suniti mother dhruva; radha wife krishna; balarama brother krishna; balarama guru bhima; balarama form shesha
surya son aditi; indra son aditi; vamana son aditi; sanjna wife surya; yama son surya; shani son surya; manu son surya; aruna serves surya; aruna brother garuda; hanuman disciple surya
agastya guru rama; agastya linked surya; ravana devotee shiva; kartikeya son parvati; kartikeya brother ganesha; devasena wife kartikeya; indra linked devasena; valli wife kartikeya
kartikeya slew tarakasura; siddhi wife ganesha; ganesha foe gajamukha; ganesha son parvati
`;

/** Well-known deeds, boons, curses and births. */
export const FACTS = `
krishna slew putana; krishna slew trinavarta; krishna slew bakasura; krishna slew aghasura; krishna slew keshi; krishna slew chanura; krishna slew shishupala; krishna slew narakasura; balarama slew dhenukasura
bhima slew jarasandha; bhima slew kichaka; bhima slew hidimba; bhima slew duryodhana; bhima slew duhshasana; sahadeva slew shakuni; arjuna slew karna; arjuna slew jayadratha; dhrishtadyumna slew drona; muchukunda slew kalayavana
rama slew khara; rama slew tataka; rama slew vali; rama slew kumbhakarna; rama slew maricha; lakshmana slew indrajit; lakshmana slew atikaya; hanuman slew akshayakumara; shatrughna slew lavanasura
durga slew shumbha; durga slew nishumbha; chamunda slew chanda; chamunda slew munda; kali slew raktabija; indra slew vritra; indra slew namuchi; vishnu slew madhu; vishnu slew kaitabha; shiva slew tripurasura; shiva slew jalandhara; shiva slew gajasura
brahma boon ravana; brahma boon kumbhakarna; brahma boon hiranyakashipu; brahma boon mahishasura; brahma boon tarakasura; shiva boon arjuna; shiva boon banasura; shiva boon bhagiratha; durvasa boon kunti; yama boon savitri; yama boon nachiketas; shantanu boon bhishma; vishnu boon dhruva
parashurama curse karna; gautama curse ahalya; shukracharya curse yayati; agastya curse nahusha; mandavya curse yama; durvasa curse indra; durvasa curse shakuntala; gandhari curse krishna
brahma created tilottama; vishvakarma created tilottama; vishvakarma created sudarshana; shiva rose virabhadra
jaya birth hiranyakashipu; jaya birth ravana; jaya birth shishupala; vijaya birth hiranyaksha; vijaya birth kumbhakarna; amba birth shikhandi
chandra identified soma; guru-graha identified brihaspati; shukra-graha identified shukracharya; ayyappa identified ayyanar; uma identified parvati
`;

/** kind → [sentence, heading on the "from" card, heading on the "to" card]. SONS/PARENT depend on gender. */
export const KINDS: Record<string, [string, string, string]> = {
  son: ["is the son of", "PARENT", "CHILD"], daughter: ["is the daughter of", "PARENT", "CHILD"],
  father: ["is the father of", "CHILD", "PARENT"], mother: ["is the mother of", "CHILD", "PARENT"], parent: ["is a parent of", "CHILD", "PARENT"],
  wife: ["is the wife of", "Consorts", "Consorts"], husband: ["is the husband of", "Consorts", "Consorts"], spouse: ["is the consort of", "Consorts", "Consorts"],
  brother: ["is the brother of", "Brothers & sisters", "Brothers & sisters"], sister: ["is the sister of", "Brothers & sisters", "Brothers & sisters"], sibling: ["is a sibling of", "Brothers & sisters", "Brothers & sisters"],
  mount: ["is the vehicle of", "Vahana of", "Vahana"], identified: ["is identified with", "Identified with", "Identified with"],
  form: ["is linked in tradition as a form of", "Form of", "Forms"], avatar: ["is an avatar of", "Avatar of", "Avatars"], power: ["is the shakti of", "Shakti of", "Shakti"],
  rose: ["gave rise to", "Gave rise to", "Arose from"], created: ["created", "Created", "Created by"], birth: ["took birth as", "Took birth as", "Earlier birth"],
  guru: ["is a teacher of", "Disciples", "Guru"], disciple: ["is a disciple of", "Guru", "Disciples"], devotee: ["is a devotee of", "Devotee of", "Devotees"],
  serves: ["serves", "Serves", "Served by"], boon: ["granted a boon to", "Granted boon to", "Received a boon from"],
  friend: ["is a friend of", "Friends", "Friends"], companion: ["is a companion of", "Friends", "Friends"], curse: ["cursed", "Gave curse to", "Cursed by"],
  slew: ["slew", "Slew", "Slain by"], foe: ["stood against", "Opposed", "Opposed"], line: ["descends in the line of", "Ancestors", "Descendants"],
  ruled: ["has as its presiding deity", "Presiding deity", "Presides over"], source: ["is spoken of as the source of", "Gave rise to", "Arose from"], set: ["is counted with", "Counted with", "Counted with"],
  linked: ["is linked with", "Linked with", "Linked with"],
};

/** The order sections appear on a card. */
export const ORDER = ["Father", "Mother", "Parents", "Consorts", "Sons", "Daughters", "Children", "Brothers & sisters", "Ancestors", "Descendants", "Vahana", "Vahana of", "Identified with", "Form of", "Forms", "Avatar of", "Avatars", "Shakti", "Shakti of",
  "Arose from", "Gave rise to", "Created by", "Created", "Earlier birth", "Took birth as", "Guru", "Disciples", "Devotee of", "Devotees", "Serves", "Served by", "Received a boon from", "Granted boon to", "Friends", "Cursed by", "Gave curse to", "Slew", "Slain by", "Opposed", "Presiding deity", "Presides over", "Counted with", "Linked with"];

export const parse = (block: string) => block.split(/[;\n]/).map((x) => x.trim()).filter(Boolean).map((x) => x.split(" ") as [string, string, string]);

/** How it happened, keyed like the facts above. Short retellings; tellings differ between texts. */
export const HOW: Record<string, string> = {
  "krishna slew putana": "Putana came disguised as a nurse with poison at her breast; the infant Krishna drew out her life with the milk.",
  "krishna slew trinavarta": "Trinavarta swept the child into the sky as a whirlwind; Krishna grew too heavy to carry and brought him down.",
  "krishna slew bakasura": "The giant crane swallowed Krishna, spat him out when he burned its throat, and was torn apart by the beak.",
  "krishna slew aghasura": "The cowherd boys walked into the serpent's mouth; Krishna entered and expanded until the serpent could not breathe.",
  "krishna slew keshi": "Keshi charged as a wild horse; Krishna thrust his arm into its mouth and it choked.",
  "krishna slew chanura": "At Kamsa's wrestling contest the boy Krishna overcame the champion Chanura.",
  "krishna slew shishupala": "At Yudhishthira's great sacrifice, after bearing a hundred insults, Krishna loosed his discus.",
  "krishna slew narakasura": "Krishna went to war against Naraka with Satyabhama and freed the women he held captive.",
  "balarama slew dhenukasura": "The donkey demon kicked Balarama, who swung it by the legs into the palm trees.",
  "bhima slew jarasandha": "After days of wrestling, Bhima, at Krishna's hint, split Jarasandha in two.",
  "bhima slew kichaka": "Kichaka pursued Draupadi in her disguise; Bhima met him at night in the dancing hall.",
  "bhima slew hidimba": "The forest rakshasa came upon the sleeping Pandavas, and Bhima fought and killed him.",
  "bhima slew duryodhana": "In the final mace duel Bhima struck Duryodhana's thigh, keeping the vow made after the dice game.",
  "bhima slew duhshasana": "Bhima killed him on the battlefield to avenge the dragging of Draupadi into the court.",
  "sahadeva slew shakuni": "On the last day of the war Sahadeva killed the master of the dice game, as he had vowed.",
  "arjuna slew karna": "Karna's chariot wheel sank into the earth, and as he strove to free it Arjuna, urged by Krishna, shot him.",
  "arjuna slew jayadratha": "Arjuna had vowed to kill him before sunset after Abhimanyu's death, and did so as the day closed.",
  "dhrishtadyumna slew drona": "Drona laid down his arms on hearing that Ashvatthama was dead, and Dhrishtadyumna cut him down.",
  "muchukunda slew kalayavana": "Kalayavana kicked the sleeper in the cave, taking him for Krishna, and was burned by Muchukunda's gaze.",
  "rama slew khara": "Khara attacked with a great army after Shurpanakha's complaint, and Rama defeated them in Janasthana.",
  "rama slew tataka": "At Vishvamitra's bidding the young Rama killed her to free the forest.",
  "rama slew vali": "As Vali fought Sugriva, Rama shot him from the cover of the trees.",
  "rama slew kumbhakarna": "Woken from sleep to fight for Lanka, Kumbhakarna fell to Rama's arrows.",
  "rama slew maricha": "Rama followed the golden deer and shot it; the dying Maricha cried out in Rama's voice.",
  "rama slew ravana": "After a long duel before Lanka, Rama struck Ravana down with the Brahma weapon.",
  "lakshmana slew indrajit": "Lakshmana, guided by Vibhishana, broke up Indrajit's rite and killed him.",
  "lakshmana slew atikaya": "Lakshmana overcame Ravana's armoured son with the Brahma weapon.",
  "hanuman slew akshayakumara": "While Hanuman laid waste the Ashoka grove, the prince came against him and fell.",
  "shatrughna slew lavanasura": "Shatrughna caught Lavana without his trident and killed him, then ruled at Mathura.",
  "durga slew mahishasura": "The asura changed from buffalo to lion to man; the Goddess pinned him and struck.",
  "durga slew shumbha": "Shumbha sought to possess the Goddess; she met him in single combat after his army fell.",
  "durga slew nishumbha": "Nishumbha attacked to avenge the generals and was cut down by the Goddess.",
  "chamunda slew chanda": "The goddess who sprang from the Devi's brow brought Chanda's head to her.",
  "chamunda slew munda": "With Chanda, Munda fell to her, and so she is named Chamunda.",
  "kali slew raktabija": "Kali caught his blood before it touched the ground, so no new Raktabija could rise.",
  "indra slew vritra": "With the thunderbolt made from Dadhichi's bones Indra struck Vritra and freed the waters.",
  "indra slew namuchi": "Bound by a promise about wet and dry, day and night, Indra used sea foam at twilight.",
  "vishnu slew madhu": "Madhu and Kaitabha threatened Brahma; Vishnu woke and overcame them.",
  "vishnu slew kaitabha": "Vishnu overcame Kaitabha together with Madhu after a long struggle on the waters.",
  "shiva slew tripurasura": "Shiva burned the three cities with a single arrow when they came into line.",
  "shiva slew jalandhara": "Shiva cut off Jalandhara's head with a discus.",
  "shiva slew gajasura": "Shiva killed the elephant asura and put on its hide.",
  "varaha slew hiranyaksha": "Varaha fought Hiranyaksha as he raised the Earth from the waters.",
  "narasimha slew hiranyakashipu": "At twilight, on a threshold, across his lap, Narasimha tore him with claws, so the boon was not broken.",
  "krishna slew kamsa": "Krishna dragged Kamsa from his seat in the wrestling arena and ended his tyranny.",
  "kartikeya slew tarakasura": "Only a son of Shiva could defeat him, and the young commander did so with his spear.",
  "brahma boon ravana": "For long austerity Ravana asked to be safe from gods and demons, and thought humans beneath notice.",
  "brahma boon kumbhakarna": "His tongue confused as he asked, Kumbhakarna received sleep instead of power.",
  "brahma boon hiranyakashipu": "He asked not to die by man or beast, by day or night, inside or outside, or by any weapon.",
  "brahma boon mahishasura": "Mahishasura won protection against men and gods, giving no thought to a woman.",
  "brahma boon tarakasura": "Taraka asked that only a son of Shiva should be able to kill him.",
  "shiva boon arjuna": "After testing him in the guise of a hunter, Shiva gave Arjuna the Pashupata weapon.",
  "shiva boon banasura": "Pleased by Bana's devotion, Shiva promised to guard his city.",
  "shiva boon bhagiratha": "Shiva agreed to receive the falling Ganga so that the earth would not be shattered.",
  "durvasa boon kunti": "Pleased by her service, he gave the girl Kunti a mantra to call upon gods.",
  "yama boon savitri": "Won over by her wise words as she followed him, Yama gave back her husband's life.",
  "yama boon nachiketas": "Having kept the boy waiting three nights, Yama offered three boons, the third being knowledge of the Self.",
  "shantanu boon bhishma": "Moved by his son's vow, Shantanu granted that death would come only when Bhishma chose.",
  "vishnu boon dhruva": "After Dhruva's penance Vishnu gave him a long reign and the fixed place of the pole star.",
  "shiva boon markandeya": "Shiva came out of the linga, turned back Yama and gave the boy long life.",
  "matsya boon manu": "The fish warned Manu of the flood and drew his boat to safety.",
  "vamana boon bali": "Moved by Bali's surrender, Vishnu gave him rule of Sutala and stood guard there.",
  "parashurama curse karna": "On learning that Karna was no brahmin, he said the weapon's mantra would fail him at the hour of need.",
  "gautama curse ahalya": "After Indra's deceit, Gautama cursed Ahalya to remain unseen or as stone until Rama came.",
  "shukracharya curse yayati": "For wronging Devayani, Shukracharya cursed Yayati with sudden old age.",
  "agastya curse nahusha": "When the proud Nahusha kicked him while being carried, Agastya cursed him to become a serpent.",
  "mandavya curse yama": "Punished too harshly for a childhood act, Mandavya cursed Yama to be born on earth, as Vidura.",
  "durvasa curse indra": "Indra let a garland he gave be trampled; the loss of fortune that followed led to the churning of the ocean.",
  "durvasa curse shakuntala": "Lost in thought, she did not greet him, and he said her beloved would forget her until he saw a token.",
  "gandhari curse krishna": "Grieving for her sons, Gandhari said Krishna's own clan would perish by quarrelling.",
  "brahma created tilottama": "She was formed to set the brothers Sunda and Upasunda against each other.",
  "vishvakarma created tilottama": "Vishvakarma fashioned her from the finest parts of all things.",
  "vishvakarma created sudarshana": "He made the discus from the brilliance he pared from the Sun.",
  "shiva rose virabhadra": "In grief and anger at Sati's death, Shiva brought forth Virabhadra from a lock of his hair.",
  "jaya birth hiranyakashipu": "Cursed by the child sages at Vaikuntha's gate, Jaya was born three times as Vishnu's opponent.",
  "jaya birth ravana": "This was the second of the three births under the sages' curse.",
  "jaya birth shishupala": "The third birth ended with Krishna, and Jaya returned to Vaikuntha.",
  "vijaya birth hiranyaksha": "Vijaya shared the curse and was first born as Hiranyaksha.",
  "vijaya birth kumbhakarna": "In the second birth Vijaya came as Ravana's brother.",
  "amba birth shikhandi": "Vowing to end Bhishma, Amba gave up her life and was born again in Drupada's house.",
};
