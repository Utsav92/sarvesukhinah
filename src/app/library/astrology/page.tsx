import type { Metadata } from "next";
import Link from "next/link";
import { Kinetic } from "@/components/kinetic";
import { Sky } from "@/components/sky";

export const metadata: Metadata = { title: "Astrology · Divine Library", description: "A 3D map of existence: the navagraha and the 27 nakshatras, planets, stars, other solar systems, nebulae, black holes and galaxies, each shown where it is." };

export default function SkyPage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / Astrology</p>
        <h1 className="mt-1 text-[clamp(2rem,4.5vw,3.25rem)] leading-[1]"><Kinetic text="Astrology" /></h1>
        <p className="lead mt-2 max-w-3xl text-base">All of existence in one map: from Earth and its satellites, past the planets and the nakshatras, out to galaxies 200 crore light years away. Drag to look around, scroll or pinch to travel.</p>
      </header>
      <div className="pb-6"><Sky /></div>
      <footer className="mx-auto max-w-7xl space-y-2 px-4 pb-20 text-xs text-ivory/60 sm:px-6">
        <p>Each nakshatra is marked by one commonly given principal star (yogatara). Traditions differ on some of them. Distances are approximate, especially for far stars.</p>
        <p>Star data: <a className="underline" href="https://github.com/astronexus/HYG-Database" rel="noreferrer" target="_blank">HYG Database</a> by David Nash, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noreferrer" target="_blank">CC BY-SA 4.0</a>, reduced to stars up to magnitude 6.5. Sun, Moon and planet positions: Astronomy Engine by Don Cross (MIT). Rahu and Ketu are the mean lunar nodes. Planet surfaces and Milky Way image: <a className="underline" href="https://www.solarsystemscope.com/textures/" rel="noreferrer" target="_blank">Solar System Scope</a>, CC BY 4.0. In the 3D view stars are drawn as illustrations in their real colour; no telescope can photograph their surfaces like this. Exoplanets: NASA Exoplanet Archive. Asteroid orbits: NASA/JPL Small-Body Database. Satellite orbits: CelesTrak. Galaxies: Sloan Digital Sky Survey DR18. Constellation lines: d3-celestial by Olaf Frohn (BSD). Further datasets as published for Gaia Sky: ESA/Gaia/DPAC, Hunt &amp; Reffert (2023), ATNF Pulsar Catalogue, Karachentsev et al., NASA Exoplanet Archive, Kevin Jardine (dust and gas maps), NASA LRO, NASA VTAD (ISS and Voyager models), Paul on Sketchfab (JWST model, CC BY 4.0), Solar System Scope and others credited by the Gaia Sky team. This page was inspired by <a className="underline" href="https://gaiasky.space" rel="noreferrer" target="_blank">Gaia Sky</a>, a free 3D universe app for computers. It uses datasets published for Gaia Sky (reduced or sampled for the web) and none of its code. Also: Hipparcos (van Leeuwen 2007), CNS5, GD-1, Kharchenko et al. (2013) and Gaia DR2 cluster catalogues, ESA Gaia DR3 and DR4. The planet climate types follow <a className="underline" href="https://github.com/alphaparrot/ExoPlaSim" rel="noreferrer" target="_blank">ExoPlaSim</a>; the globes are illustrations, not output from that model. Galaxy close-ups and exoplanet surfaces are also illustrations.</p>
      </footer>
    </>
  );
}
