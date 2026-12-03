"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { isRegion } from "@/lib/currency";
import { REGION_COOKIE } from "@/lib/region";

export async function setRegion(fd: FormData) {
  const r = String(fd.get("region") ?? "");
  if (!isRegion(r)) return;
  (await cookies()).set(REGION_COOKIE, r, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
  revalidatePath("/", "layout");
}
