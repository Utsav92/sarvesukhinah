"use client";
import { useEffect } from "react";

/** Notes, on the visitor's own device, which ceremonies were opened, for "Because you looked at". Last 8, kept 60 days. */
export function RememberView({ slug, name }: { slug: string; name: string }) {
  useEffect(() => {
    const old = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1).split(".") ?? [];
    const next = [slug, ...old.filter((s) => s && s !== slug)].slice(0, 8);
    document.cookie = `${name}=${next.join(".")}; path=/; max-age=${60 * 86_400}; SameSite=Lax`;
  }, [slug, name]);
  return null;
}
