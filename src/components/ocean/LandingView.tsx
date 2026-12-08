"use client";

import { useEffect, useRef, useState } from "react";
import { Brain, Compass, Eye, Flower2, Layers, Music } from "lucide-react";
import ResilientImage from "./ResilientImage";
import RetakeDialog from "./RetakeDialog";
import {
  CARDS,
  CardMeta,
  HERO_BG_IMG,
  I18N,
  Lang,
  QuizMode,
} from "@/lib/ocean-data";

interface LandingViewProps {
  lang: Lang;
  hasSavedResult: boolean;
  onStartQuiz: (mode: QuizMode) => void;
  onViewSavedResult: () => void;
  onClearSavedResult: () => void;
}

const TRACKING_MAP: Record<string, string> = {
  SEEKER: "tracking-[0.22em]",
  STRATEGIST: "tracking-[-0.02em]",
  PERFORMER: "tracking-[0.04em]",
  SOOTHER: "tracking-[0.14em]",
  OBSERVER: "tracking-[0.1em]",
  PENCARI: "tracking-[0.2em]",
  STRATEG: "tracking-[-0.01em]",
  PENAMPIL: "tracking-[0.06em]",
  PENENANG: "tracking-[0.1em]",
  PENGAMAT: "tracking-[0.1em]",
};

function CardTraitIcon({ icon }: { icon: CardMeta["icon"] }) {
  switch (icon) {
    case "compass":
      return <Compass className="w-3.5 h-3.5" />;
    case "layers":
      return <Layers className="w-3.5 h-3.5" />;
    case "music":
      return <Music className="w-3.5 h-3.5" />;
    case "flower":
      return <Flower2 className="w-3.5 h-3.5" />;
    case "eye":
      return <Eye className="w-3.5 h-3.5" />;
  }
}

export default function LandingView({
  lang,
  hasSavedResult,
  onStartQuiz,
  onViewSavedResult,
  onClearSavedResult,
}: LandingViewProps) {
  const [centerIdx, setCenterIdx] = useState(1);
  const activeCardRef = useRef<HTMLButtonElement | null>(null);
  const rosterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const id = window.requestAnimationFrame(() => {
      const el = rosterRef.current;
      const card = activeCardRef.current;
      if (!el || !card) return;
      const elBox = el.getBoundingClientRect();
      const cardBox = card.getBoundingClientRect();
      el.scrollLeft += cardBox.left - elBox.left - (el.clientWidth - cardBox.width) / 2;
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const el = rosterRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      if (!window.matchMedia("(max-width: 1023px)").matches) return;
      cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const mid = box.left + box.width / 2;
        const cards = Array.from(el.querySelectorAll("button"));
        let best = 0;
        let bestDist = Infinity;
        cards.forEach((card, i) => {
          const r = card.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - mid);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        });
        setCenterIdx((prev) => (prev === best ? prev : best));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  const [confirmRetake, setConfirmRetake] = useState(false);
  const t = I18N[lang];

  return (
    <div className="flex-1 flex flex-col">
      {/* HERO */}
      <section
        id="hero"
        className="relative w-full overflow-hidden bg-[#141518] border-b border-white/[0.07] flex flex-col justify-end md:min-h-[480px]"
      >
        <div className="relative w-full aspect-[16/9] md:absolute md:inset-0 md:aspect-auto md:h-auto pointer-events-none">
          {HERO_BG_IMG ? (
            <>
              <ResilientImage
                src={HERO_BG_IMG}
                alt="OCEAN"
                sizes="100vw"
                priority
                className="object-cover object-center grayscale contrast-125 opacity-[0.5] md:opacity-[0.44]"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#141518] md:from-[#17181B]/20 md:via-[#17181B]/10" />
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_20%,rgba(229,184,105,0.10),transparent_60%)]" />
          )}
        </div>

        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-8 pt-5 pb-8 md:pt-28 md:pb-11 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
          <h1 className="font-hero-block text-[76px] leading-[0.84] sm:text-[136px] sm:leading-[0.82] uppercase tracking-[0.04em] text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.75)]">
            {t.hero_title}
          </h1>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1D21]/80 backdrop-blur-sm border border-[#E5B869]/35 text-[#E5B869] font-tt-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em]">
              <Brain className="w-3.5 h-3.5 shrink-0" />
              <span>{t.hero_badge}</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section
        id="intro"
        className="relative w-full bg-[#17181B] border-b border-white/[0.07] py-9 sm:py-11"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <p className="font-tt-mono text-zinc-300 text-xs sm:text-sm max-w-[600px] leading-relaxed tracking-[0.015em]">
            {t.hero_desc}
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a
              href="#modes"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              {t.cta_choose}
            </a>
          </div>
        </div>
      </section>

      {/* ROSTER CAROUSEL */}
      <section
        id="roster"
        className="relative w-full py-16 sm:py-20 bg-[#141518] border-b border-white/[0.07]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col gap-7">
          <div className="flex flex-col items-start gap-4 border-b border-white/[0.07] pb-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="min-w-0">
              <p className="font-tt-mono text-[11px] uppercase tracking-[0.35em] text-[#E5B869] font-bold">
                {t.roster_eyebrow}
              </p>
              <h2 className="font-block text-2xl min-[360px]:text-3xl sm:text-4xl uppercase text-white tracking-wide mt-1.5">
                {t.roster_title}
              </h2>
            </div>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed lg:shrink-0">
              {t.roster_sub}
            </p>
          </div>

          <div ref={rosterRef} className="roster-scroll w-full flex items-center gap-3 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 py-10 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-4 sm:overflow-visible lg:flex-nowrap lg:gap-0 lg:-space-x-12 sm:py-4">
            {CARDS.map((c, idx) => {
              const dist = Math.abs(idx - centerIdx);
              const stateCls =
                dist === 0
                  ? "roster-card-active"
                  : dist === 1
                    ? "roster-card-inactive"
                    : "roster-card-far";
              const facets = lang === "id" ? c.chipsId : c.chipsEn;
              const effect = lang === "id" ? c.effectId : c.effectEn;
              const role = lang === "id" ? c.titleId : c.titleEn;

              return (
                <button
                  key={c.key}
                  ref={dist === 0 ? activeCardRef : undefined}
                  type="button"
                  onClick={(e) => {
                    setCenterIdx(idx);
                    const el = rosterRef.current;
                    if (el && window.matchMedia("(max-width: 1023px)").matches) {
                      const elBox = el.getBoundingClientRect();
                      const cardBox = e.currentTarget.getBoundingClientRect();
                      el.scrollTo({
                        left:
                          el.scrollLeft +
                          cardBox.left -
                          elBox.left -
                          (el.clientWidth - cardBox.width) / 2,
                        behavior: "smooth",
                      });
                    }
                  }}
                  aria-pressed={dist === 0}
                  className={`tt-card cursor-pointer flex flex-col w-[78vw] max-w-[280px] snap-center sm:w-[220px] lg:w-[244px] shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${stateCls}`}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <ResilientImage
                      src={c.img}
                      alt={role}
                      sizes="244px"
                      accent={c.accent}
                      className="object-cover object-top"
                    />
                    <div className="absolute inset-x-0 top-0 p-2.5 flex items-center justify-between gap-1.5 pointer-events-none z-10">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#141518]/90 backdrop-blur-sm border text-white font-tt-mono text-[10px] font-extrabold uppercase tracking-[0.08em] shadow-md"
                        style={{ borderColor: c.accent }}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: c.accent }}
                        />
                        {c.dim}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#17181B]/85 text-white border border-white/20 flex items-center justify-center shrink-0 shadow-sm">
                        <CardTraitIcon icon={c.icon} />
                      </span>
                    </div>
                    <div className="tt-art-fade absolute inset-0 pointer-events-none" />
                  </div>

                  <div className="-mt-16 relative z-10 tt-card-footer-fade px-3 pb-3.5 pt-6 flex flex-col items-center justify-between text-center gap-1.5 w-full">
                    <div className="w-full flex flex-col items-center gap-1">
                      <span className="font-tt-mono text-[9px] font-bold uppercase tracking-[0.35em] text-zinc-300 leading-none">
                        {t.the_label}
                      </span>
                      <h3
                        className={`font-tt-display text-[17px] sm:text-[18px] ${
                          TRACKING_MAP[role] ?? ""
                        } font-extrabold uppercase leading-none text-white w-full h-[22px] flex items-center justify-center whitespace-nowrap`}
                      >
                        {role}
                      </h3>
                    </div>
                    <p className="text-zinc-300 text-[11px] font-medium leading-[15px] min-h-[30px] flex items-center justify-center text-balance">
                      {effect}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {facets.map((f) => (
                        <span
                          key={f}
                          className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold text-zinc-200"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex md:hidden items-center justify-center gap-1.5 -mt-3" aria-hidden="true">
            {CARDS.map((c, i) => (
              <span
                key={c.key}
                className={`h-1 rounded-full transition-all duration-200 ${
                  i === centerIdx ? "w-5 bg-[#E5B869]" : "w-1.5 bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* MODES SECTION */}
      <section id="modes" className="w-full py-16 sm:py-20 bg-[#17181B]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/[0.07] pb-8">
            <div className="max-w-xl">
              <p className="font-tt-mono text-[11px] uppercase tracking-[0.35em] text-[#E5B869] font-bold">
                {t.sci_eyebrow}
              </p>
              <h2 className="font-block text-2xl min-[360px]:text-3xl sm:text-4xl uppercase text-white tracking-wide mt-1.5">
                {t.sci_title}
              </h2>
              <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                {t.sci_desc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-tt-mono text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase tracking-widest text-zinc-400">
                  {t.sci_row1_k}
                </span>
                <strong className="text-zinc-200 font-bold">{t.sci_row1_v}</strong>
              </div>
              <div className="h-7 w-px bg-white/[0.08] hidden sm:block" />
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase tracking-widest text-zinc-400">
                  {t.sci_row2_k}
                </span>
                <strong className="text-zinc-200 font-bold">{t.sci_row2_v}</strong>
              </div>
            </div>
          </div>

          {hasSavedResult ? (
            <div className="relative overflow-hidden rounded-lg border border-white/[0.09] bg-[#141518]">
              <div className="absolute inset-y-0 left-0 w-[3px] bg-[#E5B869]" />
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-6 sm:px-10 py-8 sm:py-10">
                <div className="flex flex-col gap-2 max-w-xl">
                  <p className="font-tt-mono text-[11px] uppercase tracking-[0.3em] text-[#E5B869] font-bold">
                    {t.saved_eyebrow}
                  </p>
                  <h3 className="font-block text-2xl sm:text-3xl uppercase text-white tracking-wide">
                    {t.saved_title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {t.saved_desc}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onViewSavedResult}
                    className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
                  >
                    {t.saved_banner}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRetake(true)}
                    className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 rounded border border-white/20 hover:border-[#E5B869] hover:bg-white/[0.03] text-white font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
                  >
                    {t.saved_retake}
                  </button>
                </div>
              </div>
              <p className="px-6 sm:px-10 pb-6 font-tt-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                {t.saved_retake_hint}
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 md:divide-x md:divide-white/[0.07]">
            <div className="md:pr-10 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 font-tt-mono text-[11px] uppercase tracking-[0.2em] text-[#E5B869] font-bold">
                  <span>01</span>
                  <span className="text-zinc-600">·</span>
                  <span>{t.proto_1_meta_l}</span>
                  <span className="text-zinc-600">·</span>
                  <span>{t.proto_1_meta_r}</span>
                </div>
                <h3 className="font-block text-2xl sm:text-3xl uppercase text-white tracking-wide">
                  {t.proto_1_title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
                  {t.proto_1_desc}
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onStartQuiz("quick")}
                  className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
                >
                  {t.proto_1_cta}
                </button>
              </div>
            </div>

            <div className="md:pl-10 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 font-tt-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 font-bold">
                  <span>02</span>
                  <span className="text-zinc-600">·</span>
                  <span>{t.proto_2_meta_l}</span>
                  <span className="text-zinc-600">·</span>
                  <span>{t.proto_2_meta_r}</span>
                </div>
                <h3 className="font-block text-2xl sm:text-3xl uppercase text-white tracking-wide">
                  {t.proto_2_title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
                  {t.proto_2_desc}
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onStartQuiz("deep")}
                  className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 rounded border border-white/20 hover:border-[#E5B869] hover:bg-white/[0.03] text-white font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
                >
                  {t.proto_2_cta}
                </button>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>

      <RetakeDialog
        open={confirmRetake}
        lang={lang}
        onCancel={() => setConfirmRetake(false)}
        onConfirm={() => {
          onClearSavedResult();
          setConfirmRetake(false);
        }}
      />
    </div>
  );
}
