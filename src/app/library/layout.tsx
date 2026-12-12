import { deityImages } from "@/components/intro";
import { HomeBillboard } from "@/components/billboard";
import { CardRouter } from "@/components/library";

// The Divine Library uses the same dark canvas, fonts and effects as Services, Seva and Auspicious days:
// deity pictures behind the page that follow the card you point at, drifting colour pools and the liquid blob.
export default async function LibraryLayout({ children }: LayoutProps<"/library">) {
  const slides = (await deityImages()).slice(0, 8);
  return (
    <div className="dl cinema min-h-screen">
      <HomeBillboard slides={slides} />
      <CardRouter />
      {children}
    </div>
  );
}
