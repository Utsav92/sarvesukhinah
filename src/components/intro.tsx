import { cacheLife } from "next/cache";
import { approvedImages } from "@/lib/site-images";
import { IntroTunnel } from "@/components/tunnel";

// Deity pictures for the starting screen, in the order they are flown past.
const DEITIES = ["ganesh-chaturthi-sthapana", "shiv-puja-lingabhishek", "vishnu-puja", "lakshmi-puja", "saraswati-puja", "hanuman-chalisa-path", "radha-krishna-puja", "ram-navami-puja", "durga-saptashati-path", "janmashtami-puja", "kali-puja", "narasimha-puja", "subramanya-shashti-pooja", "mahalakshmi-puja", "ganesh-chaturthi-puja", "maha-shivratri-puja", "navratri-puja", "hanuman-jayanti-puja", "ayyappa-pooja", "gayatri-jaap"];

export async function deityImages() {
  "use cache";
  cacheLife("hours");
  const found = await approvedImages(DEITIES.map((d) => `service:${d}`));
  return DEITIES.flatMap((d) => found.get(`service:${d}`) ?? []);
}

export async function Intro() {
  "use cache"; // part of the prerendered shell, so the intro is the first thing painted
  cacheLife("hours");
  const images = await deityImages();
  return images.length >= 8 ? <IntroTunnel images={images} /> : null;
}
