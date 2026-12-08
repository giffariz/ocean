"use client";

import { Download, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import ResilientImage from "./ResilientImage";
import {
  computeProfileParts,
  I18N,
  Lang,
  QuizMode,
  TRAITS,
  TraitKey,
  TraitScores,
  ViewState,
} from "@/lib/ocean-data";

interface ResultViewProps {
  lang: Lang;
  mode: QuizMode;
  scores: TraitScores;
  onOpenStoryModal: () => void;
  onRetakeQuiz: () => void;
  onNavigate: (view: ViewState) => void;
}

export default function ResultView({
  lang,
  mode,
  scores,
  onOpenStoryModal,
  onRetakeQuiz,
  onNavigate,
}: ResultViewProps) {
  const t = I18N[lang];
  const keys: TraitKey[] = ["O", "C", "E", "A", "N"];
  const { parts, domKey } = computeProfileParts(scores);
  const dom = TRAITS[domKey];
  const domIntensity = scores[domKey];
  const domPart = parts[domKey];
  const domArchetype = lang === "id" ? dom.archetype_id : dom.archetype_en;

  const behavioralCards = [
    {
      k: t.r1_k,
      sub: t.r1_sub,
      body: lang === "id" ? dom.r1_id : dom.r1_en,
    },
    {
      k: t.r2_k,
      sub: t.r2_sub,
      body: lang === "id" ? dom.r2_id : dom.r2_en,
    },
    {
      k: t.r3_k,
      sub: t.r3_sub,
      body: lang === "id" ? dom.r3_id : dom.r3_en,
    },
    {
      k: t.r4_k,
      sub: t.r4_sub,
      body: lang === "id" ? dom.r4_id : dom.r4_en,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="flex-1 w-full"
    >
      {/* DOMINANT ARCHETYPE HERO */}
      <section className="w-full py-12 sm:py-16 border-b border-white/[0.07]">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="md:col-span-7 flex flex-col gap-5">
            <div className="flex flex-col items-start gap-2">
              <span className="font-tt-mono text-[11px] uppercase tracking-widest text-[#E5B869] font-bold">
                {mode === "quick" ? t.res_eyebrow_quick : t.res_eyebrow_deep}
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141518] border text-white font-tt-mono text-[10px] font-extrabold uppercase tracking-wider"
                style={{ borderColor: dom.accent }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: dom.accent }}
                />
                <span>{dom.dim}</span>
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-tt-mono text-xs font-bold uppercase tracking-widest text-zinc-400">
                {t.the_label}
              </span>
              <h1 className="font-hero-block text-6xl sm:text-7xl uppercase text-white tracking-wide leading-none">
                {domArchetype}
              </h1>
            </div>

            <p className="text-base text-zinc-300 leading-relaxed max-w-xl text-pretty">
              {lang === "id" ? dom.summary_id : dom.summary_en}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2 max-w-md">
              <div className="p-4 rounded-lg border border-white/[0.07] bg-[#17181B] flex flex-col gap-1">
                <span className="font-tt-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {t.metric_intensity}
                </span>
                <span className="font-hero-block text-3xl text-white tabular-nums leading-none">
                  {domIntensity}%
                </span>
              </div>
              <div className="p-4 rounded-lg border border-white/[0.07] bg-[#17181B] flex flex-col gap-1">
                <span className="font-tt-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {t.metric_part}
                </span>
                <span className="font-hero-block text-3xl text-[#E5B869] tabular-nums leading-none">
                  {domPart}%
                </span>
              </div>
            </div>

            <div className="flex flex-col items-stretch sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-4 pt-1 max-w-md">
              <button
                type="button"
                onClick={onOpenStoryModal}
                className="inline-flex items-center justify-center gap-2.5 min-h-11 w-full sm:w-auto px-5 py-3 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>{t.btn_download_story}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center md:justify-end">
            <div className="relative w-full max-w-[300px] aspect-[4/5] rounded-xl overflow-hidden border border-white/10 bg-[#17181B]">
              <ResilientImage
                src={dom.img}
                alt={`${t.the_label} ${domArchetype}`}
                sizes="300px"
                accent={dom.accent}
                className="object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#141518] via-[#141518]/75 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between font-tt-mono text-[11px] uppercase tracking-wider z-10">
                <span className="text-zinc-300">{t.card_caption_l}</span>
                <span className="text-[#E5B869] font-extrabold tabular-nums">
                  {domIntensity}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEHAVIORAL PATTERNS */}
      <section className="w-full py-12 sm:py-16 border-b border-white/[0.07]">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-8 flex flex-col gap-8">
          <div className="flex flex-col gap-1.5">
            <p className="font-tt-mono text-[11px] uppercase tracking-widest text-[#E5B869] font-bold">
              {t.ref_eyebrow}
            </p>
            <h2 className="font-block text-2xl sm:text-3xl uppercase text-white tracking-wide">
              {t.ref_title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {behavioralCards.map((item) => (
              <div
                key={item.k}
                className="p-6 rounded-lg border border-white/[0.07] bg-[#17181B] flex flex-col gap-3"
              >
                <span className="font-tt-mono text-[11px] uppercase tracking-widest text-[#E5B869] font-bold">
                  {item.k}
                </span>
                <h3 className="text-base font-bold text-white">{item.sub}</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FIVE-DIMENSION SPECTRUM */}
      <section className="w-full py-12 sm:py-16 bg-[#17181B] border-b border-white/[0.07]">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-8 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
            <div>
              <p className="font-tt-mono text-[11px] uppercase tracking-widest text-[#E5B869] font-bold">
                {t.bd_eyebrow}
              </p>
              <h2 className="font-block text-2xl sm:text-3xl uppercase text-white tracking-wide mt-1">
                {t.bd_title}
              </h2>
            </div>
            <p className="font-tt-mono text-[11px] uppercase tracking-wider text-zinc-400">
              {t.bd_scale}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {keys.map((k) => {
              const trait = TRAITS[k];
              const val = scores[k];
              const desc = lang === "id" ? trait.desc_id : trait.desc_en;
              const kws = lang === "id" ? trait.keywords_id : trait.keywords_en;

              return (
                <div
                  key={k}
                  className="flex flex-col gap-3 p-6 rounded-lg border border-white/[0.07] bg-[#17181B]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: trait.accent }}
                      />
                      <span className="font-tt-mono text-xs font-extrabold uppercase tracking-wider text-white">
                        {trait.dim}
                      </span>
                    </div>
                    <span className="font-tt-mono text-sm font-extrabold text-white tabular-nums">
                      {val}%
                    </span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${val}%`, backgroundColor: trait.accent }}
                    />
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed">{desc}</p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {kws.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-0.5 rounded bg-white/[0.05] border border-white/10 font-tt-mono text-[10px] uppercase tracking-wider text-zinc-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FULL 100% PERSONALITY MIX */}
      <section className="w-full py-12 sm:py-16">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-8 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <p className="font-tt-mono text-[11px] uppercase tracking-widest text-[#E5B869] font-bold">
              {t.mix_eyebrow}
            </p>
            <h2 className="font-block text-2xl sm:text-3xl uppercase text-white tracking-wide">
              {t.mix_title}
            </h2>
            <p className="text-sm text-zinc-300 max-w-xl leading-relaxed">
              {t.mix_desc}
            </p>
          </div>

          <div className="flex flex-col gap-4 p-6 rounded-lg border border-white/[0.07] bg-[#17181B]">
            <div className="w-full h-3 rounded-full overflow-hidden flex bg-white/[0.06]">
              {keys.map((k) => (
                <div
                  key={k}
                  style={{
                    width: `${parts[k]}%`,
                    backgroundColor: TRAITS[k].accent,
                  }}
                  title={`${TRAITS[k].dim}: ${parts[k]}%`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2">
              {keys.map((k) => (
                <div key={k} className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: TRAITS[k].accent }}
                    />
                    <span className="font-tt-mono text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                      {TRAITS[k].dim}
                    </span>
                  </div>
                  <span className="font-tt-mono text-sm font-extrabold text-white tabular-nums">
                    {parts[k]}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onRetakeQuiz}
              className="inline-flex items-center gap-2 min-h-11 px-1 font-tt-mono text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {mode === "quick" ? t.btn_retake_quick : t.btn_retake_deep}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("landing")}
              className="inline-flex items-center gap-2 min-h-11 px-6 py-3 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-wider transition-colors whitespace-nowrap"
            >
              {t.btn_home}
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
