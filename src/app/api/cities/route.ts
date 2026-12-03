import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public lookup behind the State → City dropdowns. ?country=IN|US|GB lists the states / regions;
// adding &state=<name> lists that state's cities. The "Online — country" hubs are never offered.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const country = u.searchParams.get("country") ?? "", state = u.searchParams.get("state");
  if (!["IN", "US", "GB"].includes(country)) return NextResponse.json({ error: "Unknown country" }, { status: 400 });
  const base = { active: true, country, NOT: { slug: { startsWith: "online-" } } };
  const headers = { "Cache-Control": "public, max-age=3600, s-maxage=86400" };
  if (!state) {
    const rows = await db.city.groupBy({ by: ["state"], where: base, orderBy: { state: "asc" } });
    return NextResponse.json({ states: rows.map((r) => r.state) }, { headers });
  }
  const cities = await db.city.findMany({ where: { ...base, state }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  return NextResponse.json({ cities }, { headers });
}
