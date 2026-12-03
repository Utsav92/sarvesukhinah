import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { readPrivate } from "@/lib/storage";

// Approved assets are public; pending/rejected are visible to admins only.
export async function GET(req: Request, ctx: RouteContext<"/media/[id]">) {
  const { id } = await ctx.params;
  const a = await db.mediaAsset.findUnique({ where: { id } });
  if (!a) return new NextResponse("Not found", { status: 404 });
  const isPublic = a.approval === "APPROVED";
  if (!isPublic) {
    const s = await auth();
    if (s?.user?.role !== "ADMIN") return new NextResponse("Not found", { status: 404 }); // don't reveal existence
  }
  // Approved images are public, so on the hosted site they are plain static CDN files (public/m); no storage service is needed.
  if (isPublic && process.env.STATIC_MEDIA === "1") {
    const w = Number(new URL(req.url).searchParams.get("w")) === 800 ? 800 : 1600;
    return NextResponse.redirect(new URL(`/m/${id}-${w}.webp`, req.url), { status: 308, headers: { "Cache-Control": "public, max-age=3600" } });
  }
  // ?w=800|1600 serves a resized WebP when available; anything else falls back to the original.
  const w = Number(new URL(req.url).searchParams.get("w"));
  let bytes: Buffer | null = null, mime = a.mime ?? "application/octet-stream";
  if (w === 800 || w === 1600) { try { bytes = await readPrivate(`${a.url}.${w}.webp`); mime = "image/webp"; } catch { bytes = null; } }
  bytes ??= await readPrivate(a.url);
  return new NextResponse(new Uint8Array(bytes), { headers: { "Content-Type": mime, "X-Content-Type-Options": "nosniff", "Cache-Control": isPublic ? "public, max-age=3600" : "private, no-store" } });
}
