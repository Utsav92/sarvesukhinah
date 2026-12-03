"use client";
import { usePathname } from "next/navigation";
import { HomeBillboard } from "@/components/billboard";

// Pages that are not on the dark ".cinema" canvas. Staff screens are left plain.
const PLAIN = /^\/(login|register|forgot-password|reset-password|verify-email|unsubscribe|forbidden|account|legal|credits)(\/|$)/;

export function PlainBackdrop({ slides }: { slides: string[] }) {
  if (!PLAIN.test(usePathname() ?? "")) return null;
  return <div className="page-backdrop"><HomeBillboard slides={slides} /></div>;
}
