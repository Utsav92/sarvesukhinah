// Decides what the full-screen close-up of a clicked object should show.
export type DetailSpec = {
  type: "scene" | "earth" | "planet" | "star" | "shadow" | "system" | "nebula" | "galaxy" | "cluster" | "pulsar" | "rock" | "craft" | "exoplanet" | "climate";
  name: string;
  scene?: string;
  tex?: string;
  color?: string;
  rings?: boolean;
  file?: string;
  focus?: string;
};
export type Detail = { title: string; sub: string; info: string; spec: DetailSpec };

const PLANETS: Record<string, string> = {
  mercury: "mercury", budha: "mercury", venus: "venus_atmosphere", shukra: "venus_atmosphere", mars: "mars", mangala: "mars", jupiter: "jupiter", guru: "jupiter", saturn: "saturn", shani: "saturn", uranus: "uranus", neptune: "neptune",
};
const MOONS = ["phobos", "deimos", "ceres", "io", "europa", "ganymede", "tethys", "dione", "rhea", "titan", "pluto"];
const STAR_COLORS: [RegExp, string][] = [
  [/proxima|trappist|barnard|wolf 359|lalande/i, "#ff5a2a"], [/betelgeuse|ardra|antares|jyeshtha/i, "#ff3d14"], [/aldebaran|rohini|swati|arcturus|pollux|eridani|61 cygni|alpha centauri b/i, "#ff8a2e"],
  [/rigel|chitra|spica|regulus|magha|achernar/i, "#6f9dff"], [/sirius|vega|abhijit|altair|shravana|fomalhaut|deneb/i, "#a9c6ff"], [/^sun|surya|alpha centauri|tau ceti|capella|procyon|polaris|dhruva|canopus|agastya/i, "#ffab40"],
];

export function viewFor(name: string, sub: string, kind: string | undefined, group: string): DetailSpec | null {
  const n = name.toLowerCase(), k = kind ?? "";
  if (/^(all of existence|show all|you are here)$/.test(n)) return group === "galaxy" && n === "you are here" ? { type: "star", name, color: "#ffab40" } : null;
  if (k === "Planet climates (ExoPlaSim)" || group === "climates") return { type: "climate", name };
  if (k === "Wormholes" || group === "wormholes") return { type: "scene", scene: "wormholes", name };
  if (k === "Black holes" || group === "blackholes" || /galactic centre|cygnus x-1|m87\*|sagittarius a/.test(n)) return { type: "scene", scene: "blackholes", name };
  if (k === "Other solar systems" || group === "systems") return { type: "system", name };
  if (k === "Nebulae" || group === "nebulae" || n === "orion nebula") return { type: "nebula", name };
  if (k === "Star clusters" || group === "clusters") return { type: "cluster", name };
  if (k === "Pulsars" || group === "pulsars" || /neutron star/.test(n)) return { type: "pulsar", name };
  if (/akash ganga|milky way/.test(n)) return { type: "galaxy", name };
  if (k === "Other galaxies" || group === "nearby" || /andromeda|messier 87/.test(n)) return { type: "galaxy", name };
  if (/oort/.test(n)) return { type: "scene", scene: "oort", name };
  if (/cosmic web|brahmanda/.test(n)) return { type: "scene", scene: "universe", name };
  if (/nearest stars/.test(n)) return { type: "scene", scene: "stars", name };
  if (/dust and gas/.test(n)) return { type: "scene", scene: "meshes", name };
  if (/aurora/.test(n)) return { type: "scene", scene: "volumes", name };
  if (/terrain/.test(n)) return { type: "scene", scene: "vt", name };
  if (/all satellites/.test(n)) return { type: "scene", scene: "satellites", name };
  if (/all dr4 asteroids/.test(n)) return { type: "scene", scene: "sso", name };
  if (/^(earth|prithvi)$/.test(n)) return { type: "earth", name };
  if (/^(moon|chandra)$/.test(n)) return { type: "planet", name, tex: "/sky/tex/moon.jpg" };
  if (/^(rahu|ketu)$/.test(n)) return { type: "shadow", name, color: n === "rahu" ? "#b58cff" : "#c9a27e" };
  if (PLANETS[n]) return { type: "planet", name, tex: `/sky/tex/${PLANETS[n]}.jpg`, rings: PLANETS[n] === "saturn" };
  if (MOONS.includes(n)) return { type: "planet", name, tex: `/sky/gaia/tex/${n}.jpg` };
  if (/voyager/.test(n)) return { type: "craft", name, file: "voyager" };
  if (/james webb/.test(n)) return { type: "craft", name, file: "jwst" };
  if (n === "gaia") return { type: "craft", name, file: "gaia" };
  if (/^(iss|international space station)$/.test(n)) return { type: "craft", name, file: "iss" };
  const shape = /^asteroid (\d+)$/.exec(n);
  if (shape) return { type: "rock", name, file: `mp_${shape[1]}.obj` };
  if (/asteroid/.test(n) || group === "asteroids" && !/^sun$/.test(n)) return { type: "rock", name };
  if (group === "exoplanets") return { type: "exoplanet", name };
  if (group === "constellations" || group === "satellites") return null;
  if (/^(dr4|gaia |photometric|ruwe|exoplanet candidates)/.test(n) || ["candidates", "photdist", "ruwe"].includes(group) || group.startsWith("dr4")) return null;
  if (/^(sun|surya)/.test(n) || k === "Different suns" || ["suns", "nakshatra", "rishi", "other"].includes(group) || /^(nakshatra|saptarishi|star)/i.test(sub))
    return { type: "star", name, color: STAR_COLORS.find(([re]) => re.test(name))?.[1] ?? "#ffb459" };
  return null;
}
