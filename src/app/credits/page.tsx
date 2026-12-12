import type { Metadata } from "next";
import { Page } from "@/lib/ui";

export const metadata: Metadata = { title: "Credits" };

// The GeoNames licence (CC BY 4.0) requires this credit for as long as the site uses its place names.
export default function Credits() {
  return (
    <Page>
      <article className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-4xl">Credits</h1>
        <p className="mt-4">Place names from <a className="underline" href="https://www.geonames.org" rel="noopener noreferrer">GeoNames</a>, used under the <a className="underline" href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a> licence.</p>
        <section id="rights" className="mt-10 border-t border-ivory/20 pt-6">
          <h2 className="text-2xl">Copyright &amp; licences</h2>
          <p className="mt-3">© 2026 Sarve Sukhinah BeHappy Private Limited. All rights reserved.</p>
          <p className="mt-3">The design, source code, written content, original images and the way the Divine Library is selected, arranged and connected are our copyright. You may not copy, reproduce, scrape, mirror, republish, sell or build a competing service from them, or use them to train or fine-tune AI models, without our prior written permission. Personal viewing and short quotations with a link back to this site are welcome.</p>
          <p className="mt-3">Some material is not ours and stays under its own licence: summaries and pictures taken from Wikipedia, Wikidata, Wikimedia Commons and Sanskrit Wikisource are used under Creative Commons licences (mostly CC BY-SA) and are credited on the pages where they appear. Those licences let anyone reuse that material with credit and the same licence; our copyright does not take that permission away.</p>
          <p className="mt-3">To ask for permission, or to report a copy of this site, write to the support address in the footer.</p>
        </section>
      </article>
    </Page>
  );
}
