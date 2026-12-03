"use client";
import { useState } from "react";
import { burst } from "@/lib/burst";

type Text = { title: string; text: string };
const STEPS: { n: string; en: Text; hi: Text }[] = [
  { n: "01",
    en: { title: "Choose your ceremony", text: "Read what each puja involves and the typical samagri, in plain language." },
    hi: { title: "अपना अनुष्ठान चुनें", text: "सरल भाषा में पढ़ें कि हर पूजा में क्या होता है और आम तौर पर कौन-सी सामग्री लगती है।" } },
  { n: "02",
    en: { title: "Call Shri Janak Pandya", text: "Tell him the ceremony, date and place. No forms and no sign-in." },
    hi: { title: "श्री जनक पंड्या को फ़ोन करें", text: "उन्हें अनुष्ठान, तारीख़ और स्थान बताएँ। न कोई फ़ॉर्म भरना है, न साइन-इन करना है।" } },
  { n: "03",
    en: { title: "Agree the details", text: "Settle the timing, samagri and fee together on the phone." },
    hi: { title: "विवरण तय करें", text: "समय, सामग्री और शुल्क फ़ोन पर मिलकर तय करें।" } },
];

function Face({ n, lang, content, other, back = false }: { n: string; lang: "en" | "hi"; content: Text; other: string; back?: boolean }) {
  return (
    <div lang={lang} className={`flip-face ${back ? "flip-back" : ""}`}>
      <p className="gradient-text font-serif text-5xl">{n}</p>
      <h3 className="mt-4 text-2xl">{content.title}</h3>
      <p className="mt-2 text-ivory/75">{content.text}</p>
      <p className="mt-auto pt-5 text-sm font-semibold text-[#f3c77a]" lang={lang === "en" ? "hi" : "en"} aria-hidden="true">{other} ↻</p>
    </div>
  );
}

function Step({ n, en, hi }: (typeof STEPS)[number]) {
  const [turned, setTurned] = useState(false);
  return (
    <li className="flip-scroll flip-card"
      onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { count: 20, reach: Math.min(r.width, r.height) * 0.7 }); }}>
      <div className="flip-inner" data-turned={turned}>
        <Face n={n} lang="en" content={en} other="हिन्दी" />
        <Face n={n} lang="hi" content={hi} other="English" back />
      </div>
      {/* A mouse turns the card just by resting on it; this covers taps and the keyboard. */}
      <button type="button" className="flip-toggle" aria-pressed={turned} aria-label={`Show step ${n} in Hindi`}
        onClick={(e) => { if (e.detail === 0 || window.matchMedia("(hover: none)").matches) setTurned((t) => !t); }} />
    </li>
  );
}

/** The three steps as cards that flip over: English on the front, the same in Hindi on the back. */
export function FlipSteps() {
  return <ol className="mt-12 grid gap-5 md:grid-cols-3">{STEPS.map((s) => <Step key={s.n} {...s} />)}</ol>;
}
