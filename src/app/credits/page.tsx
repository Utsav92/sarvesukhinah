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
      </article>
    </Page>
  );
}
