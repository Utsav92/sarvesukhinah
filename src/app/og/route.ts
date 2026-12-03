import { NextResponse } from "next/server";
import sharp from "sharp";
import { db } from "@/lib/db";
import { getObject } from "@/lib/storage";

// Default social-sharing image (1200x630). Uses the approved "og-default" artwork if there is one, else a plain brand card.
export async function GET() {
  const a = await db.mediaAsset.findFirst({ where: { approval: "APPROVED", purpose: "og-default" }, orderBy: { createdAt: "desc" } });
  let body: Buffer;
  try {
    if (!a) throw new Error("none");
    body = await sharp(await getObject(`${a.url}.1600.webp`).catch(() => getObject(a.url))).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 85 }).toBuffer();
  } catch {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#651C32"/><rect x="40" y="40" width="1120" height="550" fill="none" stroke="#C79A46" stroke-width="3"/><text x="600" y="310" font-family="Georgia, serif" font-size="96" fill="#FFF9F0" text-anchor="middle">SarveSukhinah</text><text x="600" y="390" font-family="Helvetica, Arial, sans-serif" font-size="32" fill="#E99A24" text-anchor="middle">Traditional Rituals. With Shri Janak Pandya.</text></svg>`;
    body = await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toBuffer();
  }
  return new NextResponse(new Uint8Array(body), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=300, s-maxage=3600" } });
}
