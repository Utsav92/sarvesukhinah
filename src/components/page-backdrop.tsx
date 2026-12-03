import { deityImages } from "@/components/intro";
import { PlainBackdrop } from "@/components/plain-backdrop";

/** Gives the plain pages (sign in, account, legal and so on) the same changing background as the rest of the site. */
export async function PlainPageBackdrop() {
  return <PlainBackdrop slides={(await deityImages()).slice(0, 8)} />;
}
