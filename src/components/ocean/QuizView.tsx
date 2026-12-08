"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import {
  I18N,
  Lang,
  QuestionItem,
  QuizMode,
  TRAITS,
  TraitKey,
  TraitScores,
} from "@/lib/ocean-data";

interface QuizViewProps {
  lang: Lang;
  mode: QuizMode;
  questions: QuestionItem[];
  currentIdx: number;
  answers: (number | null)[];
  isSummary: boolean;
  computedScores: TraitScores;
  onSelectAnswer: (val: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onRetake: () => void;
  onOpenResult: () => void;
}

export default function QuizView({
  lang,
  mode,
  questions,
  currentIdx,
  answers,
  isSummary,
  computedScores,
  onSelectAnswer,
  onPrev,
  onNext,
  onRetake,
  onOpenResult,
}: QuizViewProps) {
  const t = I18N[lang];
  const currentQuestion = questions[currentIdx];
  const answeredCount = answers.filter((v) => v !== null).length;
  const selectedVal = answers[currentIdx];
  const isAnswered = typeof selectedVal === "number";
  // A tap always moves on by itself, so the arrow must not flash up in the gap.
  const [advancing, setAdvancing] = useState(false);

  useEffect(() => {
    setAdvancing(false);
  }, [currentIdx]);

  const selectAnswer = (val: number) => {
    setAdvancing(true);
    onSelectAnswer(val);
  };

  useEffect(() => {
    if (isSummary) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key >= "1" && e.key <= "5") {
        e.preventDefault();
        selectAnswer(Number(e.key));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (typeof answers[currentIdx] === "number") onNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSummary, onPrev, onNext, answers, currentIdx]);

  const likertOptions = [
    { val: 1, label: t.opt_1 },
    { val: 2, label: t.opt_2 },
    { val: 3, label: t.opt_3 },
    { val: 4, label: t.opt_4 },
    { val: 5, label: t.opt_5 },
  ];

  const traitKeys: TraitKey[] = ["O", "C", "E", "A", "N"];

  return (
    <div className="flex-1 flex flex-col justify-start sm:justify-center py-6 sm:py-16">
      <div className="max-w-[780px] w-full mx-auto px-4 sm:px-8">
        {!isSummary ? (
          <section className="flex flex-col gap-7 sm:gap-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
              <div className="flex items-baseline gap-2.5">
                <span className="font-hero-block text-4xl sm:text-5xl text-white tracking-wide tabular-nums leading-none">
                  {String(currentIdx + 1).padStart(2, "0")}
                </span>
                <span className="font-tt-mono text-xs uppercase tracking-[0.2em] text-zinc-400 tabular-nums">
                  / {questions.length}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-tt-mono text-[11px] uppercase tracking-wider text-zinc-400 tabular-nums">
                  {lang === "id"
                    ? `${answeredCount} TERJAWAB`
                    : `${answeredCount} ANSWERED`}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 py-2">
              <p className="font-tt-mono text-[11px] uppercase tracking-[0.25em] text-[#E5B869] font-bold">
                {t.prompt_label}
              </p>
              <motion.h2
                key={`q-${currentIdx}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="text-2xl sm:text-3xl font-semibold text-white leading-[1.38] tracking-[-0.01em] text-balance min-h-[4.125rem] sm:min-h-[5.2rem]"
              >
                {lang === "id" ? currentQuestion.id : currentQuestion.en}
              </motion.h2>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {likertOptions.map((opt) => {
                  const isSelected = selectedVal === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => selectAnswer(opt.val)}
                      className={`group flex sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-2 p-3.5 sm:py-5 sm:px-3 rounded-lg border transition-colors text-left sm:text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B869] ${
                        isSelected
                          ? "border-[#E5B869] bg-[#E5B869] text-[#17181B]"
                          : "border-white/[0.09] bg-[#17181B] hover:border-white/30"
                      }`}
                    >
                      <span
                        className={`font-tt-mono text-sm font-extrabold ${
                          isSelected
                            ? "text-[#17181B]"
                            : "text-zinc-300 group-hover:text-white"
                        }`}
                      >
                        {opt.val}
                      </span>
                      <span
                        className={`font-tt-mono text-[10px] uppercase tracking-wider leading-tight ${
                          isSelected
                            ? "text-[#17181B]/80 font-bold"
                            : "text-zinc-400"
                        }`}
                      >
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="font-tt-mono text-[10px] uppercase tracking-widest text-zinc-400 hidden sm:block">
                {t.shortcut_hint}
              </p>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={onPrev}
                disabled={currentIdx === 0}
                className="inline-flex items-center gap-1.5 min-h-11 font-tt-mono text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.btn_prev}</span>
              </button>
              {isAnswered && !advancing ? (
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
                >
                  <span>
                    {currentIdx === questions.length - 1
                      ? t.btn_see_result
                      : t.btn_next}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <span className="flex min-h-11 items-center font-tt-mono text-[10px] uppercase tracking-wider text-zinc-400 text-right max-w-[9.5rem] leading-relaxed sm:max-w-none">
                  {isAnswered ? "" : t.need_answer}
                </span>
              )}
            </div>
          </section>
        ) : (
          <motion.section
            key="quiz-summary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex flex-col gap-8"
          >
            <div className="flex flex-col gap-2 border-b border-white/[0.07] pb-6">
              <p className="font-tt-mono text-[11px] uppercase tracking-[0.3em] text-[#E5B869] font-bold">
                {mode === "quick" ? t.done_eyebrow_quick : t.done_eyebrow_deep}
              </p>
              <h2 className="font-block text-2xl min-[360px]:text-3xl sm:text-4xl uppercase text-white tracking-wide">
                {t.done_title}
              </h2>
              <p className="text-sm text-zinc-400 max-w-lg leading-relaxed">
                {mode === "quick" ? t.done_desc_quick : t.done_desc_deep}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {traitKeys.map((key) => {
                const meta = TRAITS[key];
                const pct = computedScores[key];
                return (
                  <div key={key} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between font-tt-mono text-xs">
                      <span className="text-white font-bold tracking-wider">
                        {meta.dim}
                      </span>
                      <span className="text-zinc-300 font-bold tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: meta.accent }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={onRetake}
                className="inline-flex items-center min-h-11 font-tt-mono text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors whitespace-nowrap"
              >
                {t.btn_retake}
              </button>
              <button
                type="button"
                onClick={onOpenResult}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-6 py-3 rounded bg-[#E5B869] hover:bg-[#F0CA86] text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
              >
                {t.btn_finish}
              </button>
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
