// "Conscious Mind": a map of the main ways people explain consciousness. Original wording throughout.
// The shape of the map (families of explanation, then what each means for life) follows the "Landscape of Consciousness"
// idea published by Closer To Truth (Robert Lawrence Kuhn); every explanation below is written fresh for this page.
export type Theory = { id: string; name: string; by: string; text: string };
export type Category = {
  id: string; name: string; tag: string; hue: number;
  claim: string; why: string; problem: string; indian: string; read?: { id: string; label: string };
  theories: Theory[];
};
export type Implication = { id: string; name: string; text: string; links: string[] };

export const HARD_PROBLEM = "Brains process information, and we can study that with instruments. But being someone, having a felt view from the inside, is not something an instrument shows. Why should any physical activity feel like anything at all? Philosophers call this the hard problem of consciousness. Every family of ideas below is an attempt to answer it, to explain it away, or to change the question.";

export const CATEGORIES: Category[] = [
  {
    id: "materialism", name: "Materialism", tag: "Mind is what the brain does", hue: 28,
    claim: "Everything about consciousness is physical. There is no extra ingredient, no ghost in the machine: when the right physical processes run, experience is what that looks like from the inside. The family is large because it disagrees about which processes matter, whether neurons, computations, the body, or the way the brain describes itself.",
    why: "It fits everything science has found so far. Anaesthetics switch awareness off, brain injury changes personality, and electrodes can bring up a memory or a feeling. Nothing has ever needed a non-physical cause to explain it.",
    problem: "It must still say why those processes feel like something. Critics think a full account of brain activity would leave the feeling itself unexplained. Defenders reply that this intuition is the very thing to be explained.",
    indian: "The Cārvāka (Lokāyata) school argued the same thing in ancient India: consciousness arises from the four elements when they combine, the way the power to intoxicate arises from the ingredients of a drink. Most other schools wrote refutations of it, so we know its arguments largely through its critics.",
    theories: [
      { id: "illusionism", name: "Illusionism", by: "Daniel Dennett, Keith Frankish", text: "The brain gives itself a simplified picture of its own workings, and that picture says there is a magical inner glow. The glow is a misreport. What needs explaining is why we are so sure about it, not the glow itself." },
      { id: "identity", name: "Mind–brain identity", by: "U. T. Place, J. J. C. Smart", text: "A mental state is a brain state, in the way lightning is an electrical discharge. Pain and a particular pattern of nerve firing are one thing described in two vocabularies." },
      { id: "gwt", name: "Global workspace", by: "Bernard Baars, Stanislas Dehaene", text: "The brain has many specialist processes working unseen. Something becomes conscious when it wins a place in a shared workspace and is broadcast to the whole system, available for report, memory and decision." },
      { id: "recurrent", name: "Recurrent processing", by: "Victor Lamme", text: "A first sweep of signals up the visual system is unconscious. Experience begins when higher areas feed signals back down and the loop sustains itself." },
      { id: "hot", name: "Higher-order thought", by: "David Rosenthal, Hakwan Lau", text: "A state is conscious only when the mind has a thought about it, a quiet inner note saying that I am seeing red. Without that second-level representation there is processing but no experience." },
      { id: "first-order", name: "Representationalism", by: "Michael Tye, Fred Dretske", text: "The feel of an experience is just what it represents. To see red is to represent a surface as red in a rich, immediate way. Nothing more is needed inside." },
      { id: "functionalism", name: "Functionalism", by: "Hilary Putnam, Jerry Fodor", text: "What matters is the pattern of causes and effects, not the stuff. Anything that does what a mind does, whether neurons or silicon, would have a mind. This is the main reason AI consciousness is taken seriously." },
      { id: "predictive", name: "Predictive processing", by: "Andy Clark, Anil Seth, Karl Friston", text: "The brain is a prediction machine that guesses the causes of its signals. What we experience is the best guess, a controlled hallucination kept in check by the world." },
      { id: "embodied", name: "Embodied and enactive", by: "Francisco Varela, Evan Thompson, Alva Noë", text: "Mind is something an organism does with its whole body in its world. Seeing is a skilled way of exploring, not a picture painted in the head." },
      { id: "affective", name: "Homeostatic and affective", by: "Antonio Damasio, Jaak Panksepp", text: "Consciousness began as feeling: the body keeping itself alive and the brain sensing how that is going. Hunger, comfort and fear come first, and thought is built on them." },
      { id: "em-field", name: "Electromagnetic field", by: "Johnjoe McFadden, Susan Pockett", text: "Neurons generate a combined electromagnetic field that links their activity into one whole. The field, rather than each neuron, is where the unified experience lives." },
      { id: "attention-schema", name: "Attention schema", by: "Michael Graziano", text: "The brain keeps a simple model of its own attention, much as it models the body. Awareness is that model. We say we are conscious because the model says so." },
    ],
  },
  {
    id: "nonreductive", name: "Non-reductive physicalism", tag: "Physical, yet more than the parts", hue: 48,
    claim: "Everything is physical and nothing non-physical is added, yet mind cannot be broken down into physics. New kinds of fact appear at higher levels, as wetness does not exist in a single water molecule. Consciousness is real, causally effective, and a feature of whole living brains, not of their parts.",
    why: "It lets us keep both the success of science and the sense that feelings are not just a list of chemical steps. It treats biology, psychology and physics as separate valid levels of description.",
    problem: "If the physical level already settles what happens, what do the higher-level facts add? Critics say this threatens to make consciousness a bystander, and ask what exactly is supposed to emerge.",
    indian: "Close in spirit to the Sāṃkhya idea that new qualities unfold from prakṛti in stages, and to the older view that a living body and its capacities form one organised whole.",
    theories: [
      { id: "biological-naturalism", name: "Biological naturalism", by: "John Searle", text: "Consciousness is a real, first-person feature of brains, caused by neurons the way digestion is caused by a stomach. It is biological, so a computer program alone would not have it." },
      { id: "emergentism", name: "Emergentism", by: "C. D. Broad, Timothy O'Connor", text: "When matter is organised in a sufficiently rich way, something genuinely new arises that cannot be predicted from the parts, and that new thing can in turn act on them." },
      { id: "anomalous", name: "Anomalous monism", by: "Donald Davidson", text: "Every mental event is a physical event, but no strict laws connect mental descriptions to physical ones. Mind and matter share events and do not share laws." },
      { id: "multiple-realizability", name: "Multiple realizability", by: "Hilary Putnam, Jerry Fodor", text: "The same mental state, such as being in pain, can be carried out by very different bodies. So psychology cannot be reduced to one particular neural story." },
      { id: "hylomorphism", name: "Hylomorphism", by: "Aristotle, Thomas Aquinas", text: "A living thing is matter with a form, and the soul is that form: the organised way of living. Mind is neither a separate substance nor a mere heap of matter." },
    ],
  },
  {
    id: "quantum", name: "Quantum dimensions", tag: "Mind meets the quantum world", hue: 262,
    claim: "Ordinary physics, as classical machinery, may be the wrong place to look. These ideas turn to quantum theory, where observers, measurement and strange unity appear, and ask whether consciousness belongs there. The range goes from detailed biological proposals to philosophical readings of what quantum theory means.",
    why: "Quantum theory is the one part of physics that seems to give the observer a role, and it offers real examples of unity and non-computable-looking behaviour that classical machines lack.",
    problem: "A warm, wet brain looks like a very poor place to keep quantum states steady, and most physicists doubt it. Experimental support is thin and disputed, so this family is best treated as speculation worth testing, not as established science.",
    indian: "Popular writing often links these ideas to Vedānta. That link is weak: Vedānta rests on introspection and scripture, not on quantum theory. They are best compared as separate attempts to put consciousness at the centre of reality.",
    theories: [
      { id: "orch-or", name: "Orchestrated objective reduction", by: "Roger Penrose, Stuart Hameroff", text: "Penrose argued that understanding cannot be computed. With Hameroff he proposed that quantum events in microtubules inside neurons collapse under a gravity-linked rule, and each collapse is a moment of experience." },
      { id: "stapp", name: "Mind acts on the quantum brain", by: "Henry Stapp", text: "In von Neumann's form of quantum theory, a questioning mind chooses which question is put to nature. Stapp proposes that attention can hold a brain state in place through the quantum Zeno effect." },
      { id: "wigner", name: "Consciousness and collapse", by: "Eugene Wigner, John von Neumann", text: "The measurement chain has to end somewhere, and the observer's awareness is a natural stopping point. Wigner later gave this view up, but it still shapes discussions of the measurement problem." },
      { id: "qbism", name: "QBism", by: "Christopher Fuchs", text: "A quantum state describes an agent's beliefs about what they will experience, not a thing out in the world. Experience is placed at the base of how physics is understood." },
      { id: "implicate", name: "Implicate order", by: "David Bohm", text: "Behind the unfolded world we see lies a deeper, enfolded order in which mind and matter are two aspects of one movement." },
    ],
  },
  {
    id: "information", name: "Information", tag: "Pattern before substance", hue: 190,
    claim: "What matters is how things are organised and how much they integrate, not what they are made of. Some of these ideas treat information as the basic stuff of the world with an inner side. Others measure how tightly a system binds its parts into one whole and say that measure is consciousness.",
    why: "Information links brains, computers and physics in one language, and it offers a number that could be measured and compared across systems, which most ideas in this field cannot do.",
    problem: "Information is usually defined without any mention of experience, so the step from information to feeling has to be argued. Some proposals also predict consciousness in very simple devices, which many find hard to accept.",
    indian: "The classical notion of a bodiless witness, sākṣin, that knows the mind's contents without being one of them resembles the thought that experience is a different kind of thing from the processing it observes.",
    theories: [
      { id: "iit", name: "Integrated information theory", by: "Giulio Tononi, Christof Koch", text: "Experience is a unified whole, so a conscious system must be one whose parts cannot be separated without loss. The amount of this integration is called phi. The theory is influential and also controversial: in 2023 a group of researchers publicly called it pseudoscience, and others defended it." },
      { id: "double-aspect", name: "Double-aspect information", by: "David Chalmers", text: "Wherever information has a physical form it may also have a phenomenal side. The two are aspects of one underlying thing, which would make experience a basic feature of information." },
      { id: "it-from-bit", name: "It from bit", by: "John Archibald Wheeler", text: "Every physical thing gets its existence from answers to yes–no questions. If observation is basic to reality, then so is the observer." },
      { id: "fep", name: "Free energy principle", by: "Karl Friston", text: "Any living system keeps itself in being by reducing the surprise it meets. Some of its followers connect that self-organising activity to the inner point of view." },
      { id: "algorithmic", name: "Algorithmic information", by: "Giulio Ruffini", text: "The brain compresses a model of the world, and experience is what running that model feels like. Consciousness is linked to how well the data can be compressed." },
    ],
  },
  {
    id: "panpsychism", name: "Panpsychism", tag: "Experience is everywhere in some form", hue: 120,
    claim: "Mind is not something that appears late in evolution. It is a basic property of the world, as mass or charge is. Even the simplest things have some tiny form of experience, and brains are special for combining it into the rich consciousness we know.",
    why: "It avoids asking how feeling can come from something with no feeling at all. If it was there from the start, nothing has to be created out of nothing.",
    problem: "The combination problem: how do countless tiny experiences join into one unified mind? And no experiment currently tells a panpsychist world apart from an ordinary one.",
    indian: "It is not the same as any single Indian school, but it echoes the Upaniṣadic sense that the one self, ātman, lives in everything, and the Sāṃkhya picture in which the whole manifest world is shaped by the same three guṇas.",
    read: { id: "upanishad-isha", label: "Read the Isha Upanishad in the Treasure" },
    theories: [
      { id: "constitutive-panpsychism", name: "Constitutive panpsychism", by: "Galen Strawson, Philip Goff", text: "Our experience is built out of the micro-experiences of the particles in our brains. Physics describes what matter does, and experience is what matter is like in itself." },
      { id: "panprotopsychism", name: "Panprotopsychism", by: "David Chalmers", text: "Fundamental things carry not experience itself but properties that, in the right arrangement, add up to experience. It is a milder step than full panpsychism." },
      { id: "cosmopsychism", name: "Cosmopsychism", by: "Itay Shani, Philip Goff", text: "Start from the whole. The universe is the one conscious thing, and individual minds are aspects or fragments of it. This avoids the combination problem by starting with the whole." },
      { id: "process", name: "Process philosophy", by: "Alfred North Whitehead, David Ray Griffin", text: "Reality is made of events, not lasting objects, and each event has an element of feeling. A rock is a crowd of dim events, an animal a more organised one." },
      { id: "leibniz", name: "Monads", by: "Gottfried Leibniz", text: "The world is made of countless simple, mind-like units, each mirroring the whole from its own view. They are not interacting parts but expressions of one order." },
    ],
  },
  {
    id: "monism", name: "Neutral & dual-aspect monism", tag: "One thing, two faces", hue: 335,
    claim: "Mind and matter are not two kinds of thing, and one is not made from the other. Both are two ways in which a single deeper reality appears. From the outside it shows up as physics, and from the inside as experience.",
    why: "It takes both science and experience seriously without reducing either one. It gives a reason why the mental and the physical line up so well.",
    problem: "The neutral base is usually described only by what it is not. Critics ask whether it is a real explanation or a placeholder with a name.",
    indian: "Strongly reminiscent of Advaita's single reality that appears as both knower and known, and of Kashmir Śaiva teaching in which Śiva-consciousness takes the form of the entire world. The comparison is a useful one, but the Indian schools reach it through practice and scripture.",
    theories: [
      { id: "spinoza", name: "Spinoza's one substance", by: "Baruch Spinoza", text: "There is a single substance, God or Nature, and thought and extension are two of its attributes. Mind and body are one thing seen two ways." },
      { id: "neutral-monism", name: "Neutral monism", by: "William James, Ernst Mach, Bertrand Russell", text: "The basic stuff of the world is neither mental nor physical. Minds and bodies are different ways of grouping the same neutral elements." },
      { id: "russellian", name: "Russellian monism", by: "Bertrand Russell, Arthur Eddington, Derk Pereboom", text: "Physics tells us only what things do, never what they are in themselves. That hidden inner nature may be what gives rise to experience." },
      { id: "unus-mundus", name: "Unus mundus", by: "Carl Jung, Wolfgang Pauli", text: "Psyche and matter come from one unified underlying world. Meaningful coincidences, they suggested, may be glimpses of that shared root." },
    ],
  },
  {
    id: "dualism", name: "Dualisms", tag: "Mind and matter are different", hue: 8,
    claim: "Consciousness and the physical world are fundamentally different in kind. Either the mind is a separate substance, or experience is a distinct property that is not captured by physical description. Either way, no purely physical account can be complete.",
    why: "It starts from the plain fact that your own experience looks nothing like neurons. Subjective feeling, meaning and the sense of being a self seem to need their own place in a full picture.",
    problem: "How do two such different things interact? And since physics seems causally closed, there is little room for the mind to do anything. Most scientists also prefer simpler accounts.",
    indian: "Sāṃkhya is a classic dualism: puruṣa, the pure witnessing consciousness, and prakṛti, nature including mind and body. Nyāya–Vaiśeṣika too treats the self as a real substance that has consciousness. Both are among the best developed dualist systems anywhere.",
    read: { id: "samkhyakarika", label: "Read the Sāṃkhyakārikā in the Treasure" },
    theories: [
      { id: "cartesian", name: "Substance dualism", by: "René Descartes", text: "The mind is a thinking, non-extended substance, and the body an extended, non-thinking one. They interact, he thought, at a point in the brain." },
      { id: "property-dualism", name: "Property dualism", by: "David Chalmers", text: "There is only one kind of stuff, but it has two kinds of property: physical and experiential. Experience is real and not derived from the physical properties, though laws may link them." },
      { id: "interactionism", name: "Interactionism", by: "Karl Popper, John Eccles, Richard Swinburne", text: "A non-physical mind and a physical brain truly act on each other. The mind receives experience from the brain and directs it in return." },
      { id: "epiphenomenalism", name: "Epiphenomenalism", by: "T. H. Huxley, Frank Jackson", text: "Brain activity causes experience, but experience causes nothing. It rides along like the steam from a train's whistle." },
      { id: "occasionalism", name: "Parallelism and occasionalism", by: "Leibniz, Malebranche", text: "Mind and body never really touch. Either God arranges them to match each time, or they were set at the start like two clocks keeping perfect time." },
      { id: "samkhya", name: "Puruṣa and prakṛti", by: "Sāṃkhya, Īśvarakṛṣṇa", text: "Consciousness is a passive, unchanging witness, and everything that changes, including thought and ego, belongs to nature. Liberation is realising that the two were never joined." },
    ],
  },
  {
    id: "idealism", name: "Idealisms", tag: "Mind is the ground of everything", hue: 52,
    claim: "Consciousness is not a late arrival in a physical universe. It is the basic reality, and what we call matter is how mind appears, to itself or to other minds. The physical world is real as appearance, not as an independent substance.",
    why: "All we ever know directly is experience. Idealism takes that seriously, and it removes the hard problem, because nobody has to explain how mind comes from matter.",
    problem: "It has to explain why the world is so orderly and independent of our wishes, and why mind appears to depend on brains. Critics say it relabels matter and leaves the details unexplained.",
    indian: "This is where Indian philosophy is richest. Advaita Vedānta, Kashmir Śaivism and the Buddhist Yogācāra school are all idealist in different ways, and the Māṇḍūkya Upaniṣad's account of waking, dream, deep sleep and the fourth state, turīya, is a map of consciousness itself.",
    read: { id: "upanishad-mandukya", label: "Read the Mandukya Upanishad in the Treasure" },
    theories: [
      { id: "advaita", name: "Advaita Vedānta", by: "Gauḍapāda, Śaṅkara", text: "Brahman, pure consciousness, is the only reality, and it is the same as the inner self, ātman. The many-sided world is māyā: real as appearance, not as something separate from awareness." },
      { id: "kashmir-shaivism", name: "Kashmir Śaivism", by: "Abhinavagupta, Utpaladeva", text: "Consciousness, cit, is free and creative, and freely takes the form of the world. Recognising that you are that consciousness (pratyabhijñā) is liberation." },
      { id: "yogacara", name: "Yogācāra", by: "Asaṅga, Vasubandhu", text: "What we take for outer objects are patterns of mind, vijñapti. Experience is built from a store of seeds in the mind, and the aim is to see through the split between subject and object." },
      { id: "berkeley", name: "Subjective idealism", by: "George Berkeley", text: "To be is to be perceived. Things are collections of ideas, and their steadiness comes from being held in a mind greater than ours." },
      { id: "absolute", name: "Absolute idealism", by: "Hegel, F. H. Bradley", text: "Reality is one rational whole, a single mind coming to know itself. Our separate views are parts of that unfolding." },
      { id: "analytic-idealism", name: "Analytic idealism", by: "Bernardo Kastrup", text: "There is one universal mind. Individual people are like whirlpools in it, and the physical world is how that mind looks from within a dissociated point of view." },
      { id: "conscious-realism", name: "Conscious realism", by: "Donald Hoffman", text: "Evolution tuned our senses to what keeps us alive, not to truth. Space, time and objects are a user interface, and behind it lies a network of conscious agents." },
    ],
  },
  {
    id: "anomalous-states", name: "Anomalous & altered states", tag: "What the edges of experience show", hue: 285,
    claim: "Ordinary waking life is only one way for consciousness to be. Dreams, deep meditation, psychedelics, near-death experiences and unusual reports test every theory. Any serious account of consciousness has to say what is going on in them.",
    why: "They show how flexible experience is, and they sometimes reveal things the usual states hide, such as the dissolving of the sense of self.",
    problem: "Reports are hard to verify, evidence varies greatly in quality, and strong feelings of meaning are not proof that the experience was accurate. This page separates well-supported findings from contested claims.",
    indian: "Indian traditions map these states closely. The Upaniṣads speak of waking, dream and deep sleep, and a fourth state, turīya; the Yoga Sūtras describe stages of samādhi; the Bhagavad Gītā describes the steady mind.",
    read: { id: "yogasutra", label: "Read the Yoga Sutra in the Treasure" },
    theories: [
      { id: "meditation", name: "Meditation and samādhi", by: "Contemplative science: Richard Davidson, Antoine Lutz", text: "Long-term practitioners show measurable changes in attention, brain rhythms and sense of self. This is well supported as a change in brain function. What it reveals about reality is a further question." },
      { id: "psychedelics", name: "Psychedelics and the entropic brain", by: "Robin Carhart-Harris", text: "Psychedelics loosen the brain's usual top-down predictions. Brain activity becomes more varied, and with it come vivid imagery, dissolved boundaries and, often, a sense of meaning." },
      { id: "nde", name: "Near-death experiences", by: "Pim van Lommel, Sam Parnia", text: "People who nearly die often report light, calm and a sense of leaving the body. Brain-based explanations exist, and studies of awareness during cardiac arrest continue. The evidence for anything beyond the brain remains contested." },
      { id: "lucid", name: "Lucid dreaming", by: "Stephen LaBerge", text: "A dreamer becomes aware of dreaming, sometimes signalling with eye movements that have been confirmed in the laboratory. It shows that awareness can run without the outside world." },
      { id: "filter", name: "Filter or transmission theory", by: "William James, Henri Bergson, Aldous Huxley", text: "The brain may reduce a wider mind to what is useful for survival, as a radio tunes a signal. It is a philosophical idea with no decisive test, and most neuroscientists prefer the simpler view that the brain produces mind." },
      { id: "terminal-lucidity", name: "Reports of rebirth and terminal lucidity", by: "Ian Stevenson and others", text: "Collected cases of children recalling past lives, and of lucid moments in dying patients with severe dementia. These are interesting and studied, but they are contested, and the research has not been accepted as proof by mainstream science." },
    ],
  },
  {
    id: "phenomenology", name: "Phenomenology", tag: "Describe experience first", hue: 150,
    claim: "Phenomenology starts from how experience actually shows up from the inside and describes its structure carefully, before deciding what produces it. It asks what it is like to perceive, remember, imagine or live in a body among other people, and it treats those descriptions as facts that any theory must respect. Some thinkers use it to prepare the ground for science, and others to show what science leaves out.",
    why: "An explanation that skips the description risks explaining the wrong thing. Careful first-person description has also guided real research, as in neurophenomenology, where trained observers report their experience while their brains are recorded.",
    problem: "Reports about experience are hard to check from outside, and equally careful describers do not always agree. Critics add that description alone does not say what causes experience.",
    indian: "Indian traditions are rich in disciplined inner observation: the Upaniṣadic analysis of waking, dream and deep sleep, the stages of attention in the Yoga Sūtra, and the Buddhist analysis of experience as a stream of moments.",
    read: { id: "upanishad-mandukya", label: "Read the Mandukya Upanishad in the Treasure" },
    theories: [],
  },
  {
    id: "challenge", name: "Challenge theories", tag: "Question how the problem is posed", hue: 215,
    claim: "These views question the usual framing of the problem. Some say the puzzle may lie beyond human understanding, which is called mysterianism. Some say our concepts are wrong or incomplete, some doubt that present science can answer it, and some propose entirely new frameworks. They are grouped together by what they challenge, not by what they claim.",
    why: "The problem has resisted solution for a very long time, so it is reasonable to ask whether the question, the vocabulary or the method needs to change.",
    problem: "Saying the problem cannot be solved can look like giving up, and calling a framework new does not show that it works. Challenges need to say what would count as progress.",
    indian: "Indian traditions often say the knower cannot be fully turned into an object. The Kena Upaniṣad begins by asking by whom the mind is sent towards its objects, and the Bṛhadāraṇyaka says the seer of seeing cannot be seen.",
    read: { id: "upanishad-kena", label: "Read the Kena Upanishad in the Treasure" },
    theories: [],
  },
];

export const IMPLICATIONS: Implication[] = [
  { id: "ai", name: "AI consciousness", links: ["functionalism", "gwt", "iit", "biological-naturalism", "illusionism", "predictive"],
    text: "Could a machine be conscious? Functionalists and global-workspace theorists say yes in principle, if it has the right organisation. Searle and many biologists say a program alone cannot, because experience depends on living matter. Integrated information theory says it depends on the physical hardware, not the software. Illusionists say the real question is when we will start to believe our machines. Nobody has a test that settles it, so claims either way should be treated as open." },
  { id: "free-will", name: "Free will", links: ["stapp", "emergentism", "epiphenomenalism", "interactionism", "advaita"],
    text: "If the brain is physical and physics runs on its own, are our choices really ours? Epiphenomenalism says experience just watches. Interactionist and emergentist views leave room for the mind to act. Quantum approaches look for a gap in physics, though a random gap is not obviously freedom. Indian thought asks a different question: who is the doer, and is that doer the self or the habit-bound mind?" },
  { id: "afterlife", name: "Life after death", links: ["cartesian", "samkhya", "advaita", "filter", "terminal-lucidity", "identity"],
    text: "If mind is what the brain does, consciousness ends with the brain. Dualist and idealist views allow it to continue, and Indian traditions teach rebirth and liberation in several forms. Near-death and past-life reports are interesting, but science has not shown that anything survives. This page can describe what each view holds and what the evidence is. It cannot tell you which is true." },
  { id: "meaning", name: "Meaning and purpose", links: ["analytic-idealism", "process", "affective", "advaita", "kashmir-shaivism"],
    text: "If consciousness is an accident of matter, meaning is something we make. If it is basic to reality, as in idealism, panpsychism and Vedānta, then meaning is something we discover and belong to. The scientific facts are the same in both cases, which is why the choice between views feels so personal." },
  { id: "uploading", name: "Virtual immortality", links: ["functionalism", "iit", "multiple-realizability", "samkhya", "yogacara"],
    text: "Could a mind be copied into a computer and live on? If only the pattern matters, as in functionalism, a perfect copy could be you. If experience depends on a specific physical basis, as integrated information theory holds, a copy running on ordinary computers would not be. Buddhist and Advaita thought raise another point: what is the self that is supposed to survive?" },
];

// Links between ideas in different families. The label says what connects them.
export const LINKS: [string, string, string][] = [
  ["iit", "constitutive-panpsychism", "IIT implies some consciousness in simple systems"],
  ["orch-or", "panprotopsychism", "Penrose places proto-experience in the fabric of spacetime"],
  ["russellian", "panprotopsychism", "Both say physics leaves out matter's inner nature"],
  ["neutral-monism", "russellian", "Russellian monism grows from Russell's neutral monism"],
  ["advaita", "kashmir-shaivism", "Two non-dual schools that differ on the nature of the world"],
  ["yogacara", "analytic-idealism", "Both say the world is made of mind, over a thousand years apart"],
  ["samkhya", "cartesian", "Two classic dualisms from different continents"],
  ["filter", "interactionism", "Both treat the brain as an instrument for a wider mind"],
  ["filter", "nde", "Used to interpret near-death reports"],
  ["psychedelics", "predictive", "Psychedelics are explained as loosened predictions"],
  ["fep", "predictive", "Predictive processing is built on the free energy principle"],
  ["illusionism", "attention-schema", "Both say our sense of awareness is a self-model"],
  ["gwt", "hot", "Rival theories of what makes a state conscious"],
  ["double-aspect", "neutral-monism", "Information as the two-faced base"],
  ["meditation", "advaita", "Meditative states are central to the Advaita method"],
  ["spinoza", "advaita", "One substance with many appearances"],
  ["biological-naturalism", "emergentism", "Both say consciousness arises from biology yet is not reducible"],
  ["it-from-bit", "qbism", "Observation as basic to physics"],
  ["wigner", "stapp", "Consciousness and quantum measurement"],
  ["functionalism", "multiple-realizability", "If it can be built in many materials, silicon may count"],
];

export const ALL_THEORIES = CATEGORIES.flatMap((c) => c.theories.map((t) => ({ ...t, cat: c.id })));
