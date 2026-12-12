import { Fragment } from "react";
import { PHONES } from "@/lib/site";

/** "Call <number>" buttons, one per phone number. */
export function CallButtons({ className }: { className: string }) {
  return <>{PHONES.map((p) => <a key={p.tel} href={`tel:${p.tel}`} className={className}>Call {p.display}</a>)}</>;
}

/** Both numbers as links inside a sentence: "<number> or <number>". */
export function PhoneLinks({ className = "underline" }: { className?: string }) {
  return <>{PHONES.map((p, i) => <Fragment key={p.tel}>{i > 0 && " or "}<a className={`whitespace-nowrap ${className}`} href={`tel:${p.tel}`}>{p.display}</a></Fragment>)}</>;
}

/** Compact header version: the two numbers one above the other. */
export function HeaderPhones() {
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-ivory/65 sm:inline">Call</span>
      <span className="flex flex-row gap-2 text-[0.7rem] leading-tight sm:flex-col sm:gap-0 sm:text-[0.8rem]">{PHONES.map((p) => <a key={p.tel} href={`tel:${p.tel}`} className="nav-link whitespace-nowrap !py-0.5">{p.display}</a>)}</span>
    </div>
  );
}
