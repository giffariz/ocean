"use client";

import { ArrowLeft } from "lucide-react";
import { I18N, Lang, QuizMode, ViewState } from "@/lib/ocean-data";

interface OceanHeaderProps {
  view: ViewState;
  lang: Lang;
  quizMode: QuizMode;
  progressPct: number;
  totalQuestions: number;
  onNavigate: (view: ViewState) => void;
  onSetLang: (lang: Lang) => void;
}

export const OceanMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    <rect width="24" height="24" rx="5" fill="#E5B869" />
    <g fill="#17181B">
      <rect x="4.2" y="13.2" width="2.2" height="6.2" rx="1.1" />
      <rect x="7.55" y="8.8" width="2.2" height="10.6" rx="1.1" />
      <rect x="10.9" y="6.2" width="2.2" height="13.2" rx="1.1" />
      <rect x="14.25" y="10.9" width="2.2" height="8.5" rx="1.1" />
      <rect x="17.6" y="14.8" width="2.2" height="4.6" rx="1.1" />
    </g>
  </svg>
);

export default function OceanHeader({
  view,
  lang,
  quizMode,
  progressPct,
  totalQuestions,
  onNavigate,
  onSetLang,
}: OceanHeaderProps) {
  const t = I18N[lang];
  const isLanding = view === "landing";

  const subHeaderTitle =
    view === "quiz"
      ? `${quizMode === "quick" ? t.sub_mode_quick : t.sub_mode_deep} · ${totalQuestions} ${t.sub_unit_items}`
      : quizMode === "quick"
        ? t.sub_result_quick
        : t.sub_result_deep;

  return (
    <header className="w-full bg-[#17181B]/95 backdrop-blur-sm border-b border-white/[0.07] sticky top-0 z-40">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {isLanding ? (
          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="flex items-center gap-3 min-h-11 text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B869] rounded"
          >
            <OceanMark className="w-9 h-9 rounded-md shrink-0" />
            <div>
              <p className="font-block text-lg tracking-wide text-white leading-none">
                OCEAN
              </p>
              <p className="hidden min-[360px]:block font-tt-mono text-[10px] uppercase tracking-widest text-[#E5B869]">
                {t.header_sub}
              </p>
            </div>
          </button>
        ) : (
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate("landing")}
              className="inline-flex items-center gap-1.5 min-h-11 font-tt-mono text-[11px] font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B869] rounded px-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.nav_home}</span>
            </button>
            <div className="h-4 w-px bg-white/[0.1] shrink-0" />
            <div className="flex items-center gap-2.5 min-w-0">
              <OceanMark className="hidden sm:block w-7 h-7 rounded shrink-0" />
              <span className="hidden sm:inline font-tt-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-zinc-200 truncate">
                {subHeaderTitle}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 shrink-0">
          <div className="inline-flex rounded border border-white/15 bg-white/5 p-0.5 font-tt-mono text-xs uppercase">
            <button
              type="button"
              onClick={() => onSetLang("id")}
              className={`inline-flex items-center justify-center h-11 sm:h-auto min-w-[44px] sm:min-w-0 px-2.5 sm:py-1 rounded transition-colors whitespace-nowrap shrink-0 ${
                lang === "id"
                  ? "bg-[#F4F4F5] text-[#17181B] font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onSetLang("en")}
              className={`inline-flex items-center justify-center h-11 sm:h-auto min-w-[44px] sm:min-w-0 px-2.5 sm:py-1 rounded transition-colors whitespace-nowrap shrink-0 ${
                lang === "en"
                  ? "bg-[#F4F4F5] text-[#17181B] font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {view === "quiz" && (
        <div className="w-full h-1 bg-white/[0.06]">
          <div
            className="h-full bg-[#E5B869] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
        </div>
      )}
    </header>
  );
}
