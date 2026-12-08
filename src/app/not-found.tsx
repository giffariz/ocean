"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const COPY = {
  id: {
    body: "Halaman ini tidak ada. Kembali ke beranda untuk mulai lagi.",
    cta: "Kembali ke beranda",
  },
  en: {
    body: "This page does not exist. Head back home to start again.",
    cta: "Back to home",
  },
};

export default function NotFound() {
  const [lang, setLang] = useState<"id" | "en">("id");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ocean_lang");
      if (saved === "id" || saved === "en") setLang(saved);
    } catch {
      // localStorage bisa diblokir; bahasa default tetap dipakai
    }
  }, []);

  const copy = COPY[lang];

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center gap-8 overflow-hidden bg-[#141518] px-6 py-16 text-center">
      <Image
        src="/ocean/art/hero.webp"
        alt=""
        fill
        sizes="100vw"
        priority
        className="object-cover object-[50%_40%] grayscale contrast-125 opacity-[0.28]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#17181B]/40 via-[#17181B]/55 to-[#141518]/95" />

      <div className="relative z-10 flex flex-col items-center gap-6">
        <span className="font-tt-mono text-[11px] font-bold uppercase tracking-[0.28em] text-[#E5B869]">
          Error 404
        </span>
        <h1 className="font-hero-block text-[110px] sm:text-[150px] uppercase leading-[0.8] tracking-[0.03em] text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.8)]">
          404
        </h1>
        <p className="max-w-[420px] text-sm sm:text-base leading-relaxed text-[#B9BBC2]">
          {copy.body}
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-3 px-7 py-3.5 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141518]"
        >
          {copy.cta}
        </Link>
      </div>
    </main>
  );
}
