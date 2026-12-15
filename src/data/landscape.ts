// The full set of entries on the map. Names, families and groups follow the public listing of the Landscape of Consciousness
// published by Closer To Truth (Robert Lawrence Kuhn and Alex Gomez-Marin). Every dot links back to its entry there.
// Positions were computed once by a fixed force layout so the server and the browser draw the same picture.
import data from "./landscape.json";

export type LNode = { id: string; kind: "idea" | "fam" | "sub" | "imp"; fam?: string | null; sub?: string; title?: string; slug?: string; cur?: boolean; x: number; y: number };
export const LAND = data.nodes as LNode[];
export const THINKER_EDGES = data.tedges as [string, string, string][];
export const SOURCE = "https://loc.closertotruth.com";
export const sourceUrl = (slug: string) => `${SOURCE}/theory/${slug}`;

// Short descriptions of the groups inside Materialism, written for this site.
export const SUB_INFO: Record<string, string> = {
  "Computational & Functionalism": "Mind as information processing. What matters is what a system does, so the right organisation in any material could be conscious.",
  "Electromagnetic Field": "Consciousness tied to the electromagnetic fields the brain generates, which could bind its activity into one whole.",
  "Eliminative/Illusionism": "Views that deny experience has the mysterious extra quality it seems to have, and explain why we believe it does.",
  "Embodied & Enactive": "Mind arises from a living body acting in its world, not from the brain alone.",
  "First-Order": "Experience is the brain's direct representation of the world. No second-level state is needed.",
  "Higher-Order": "A state is conscious only when the mind has a further state that is about it.",
  "Homeostatic & Affective": "Consciousness begins with feeling: the body regulating its own life, and the brain sensing how that is going.",
  "Language Relationships": "How speech, inner speech and symbols shape, or make possible, conscious thought.",
  "Mind-Brain Identity": "Mental states are brain states, so understanding the brain is understanding the mind.",
  "Neurobiological": "The search for the specific brain structures and activity patterns behind consciousness, such as workspaces, loops and cortical areas.",
  "Philosophical": "Arguments about what a physical account of consciousness must look like, including critiques and defences.",
  "Phylogenetic/Evolutionary": "How consciousness evolved, which animals have it, and what it was for.",
  "Relational": "Consciousness depends on relations to other minds, to society, or to the wider environment.",
};
