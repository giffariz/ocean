"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { MotionConfig } from "motion/react";
import OceanHeader from "./OceanHeader";
import QuizView from "./QuizView";
import RetakeDialog from "./RetakeDialog";
import {
  computeTraitScores,
  DEEP_QUESTIONS,
  I18N,
  QUICK_QUESTIONS,
  QuizMode,
  TraitScores,
  ViewState,
} from "@/lib/ocean-data";
import {
  clearProgress,
  clearSavedResult,
  orderPool,
  questionsFromOrder,
  readChosenMode,
  readProgress,
  readProgressMode,
  routeFor,
  saveProgress,
  saveResult,
  useOceanLang,
} from "./ocean-store";

const EMPTY_SCORES: TraitScores = { O: 0, C: 0, E: 0, A: 0, N: 0 };

export default function QuizRoute() {
  const router = useRouter();
  const { lang, setLang } = useOceanLang();
  const [mode, setMode] = useState<QuizMode>("quick");
  const pool = mode === "deep" ? DEEP_QUESTIONS : QUICK_QUESTIONS;
  const t = I18N[lang];

  const [order, setOrder] = useState<number[]>(() => pool.map((_, index) => index));
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    new Array(pool.length).fill(null)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isSummary, setIsSummary] = useState(false);
  const [ready, setReady] = useState(false);
  const [computedScores, setComputedScores] = useState<TraitScores>(EMPTY_SCORES);
  const [toastOpen, setToastOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const questions = useMemo(() => questionsFromOrder(pool, order), [order, pool]);

  // Mode comes from the run in progress, else the length last chosen on the landing page.
  useEffect(() => {
    const resolvedMode: QuizMode = readProgressMode() ?? readChosenMode();
    const activePool = resolvedMode === "deep" ? DEEP_QUESTIONS : QUICK_QUESTIONS;
    const progress = readProgress(resolvedMode, activePool.length);
    setMode(resolvedMode);
    if (progress && progress.answers.some((value) => value !== null)) {
      setOrder(progress.order);
      setAnswers(progress.answers);
      setCurrentIdx(progress.idx);
    } else {
      const nextOrder = orderPool(activePool);
      const blank = new Array(activePool.length).fill(null) as (number | null)[];
      setOrder(nextOrder);
      setAnswers(blank);
      setCurrentIdx(0);
      saveProgress(resolvedMode, nextOrder, blank, 0);
    }
    setIsSummary(false);
    setReady(true);
  }, []);

  useEffect(() => {
    if (mode !== "deep") {
      setToastOpen(false);
      return;
    }
    setToastOpen(true);
    toastTimerRef.current = setTimeout(() => setToastOpen(false), 3800);
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [mode]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const finalizeSummary = useCallback(
    (finalAnswers: (number | null)[]) => {
      const nextScores = computeTraitScores(questions, finalAnswers);
      setComputedScores(nextScores);
      setIsSummary(true);
      saveResult({ mode, scores: nextScores });
      clearProgress();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [mode, questions]
  );

  const handleSelectAnswer = useCallback(
    (value: number) => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      const nextAnswers = [...answers];
      nextAnswers[currentIdx] = value;
      setAnswers(nextAnswers);

      advanceTimerRef.current = setTimeout(() => {
        if (currentIdx < questions.length - 1) {
          setCurrentIdx((idx) => idx + 1);
          saveProgress(mode, order, nextAnswers, currentIdx + 1);
        } else {
          finalizeSummary(nextAnswers);
        }
      }, 170);
    },
    [answers, currentIdx, finalizeSummary, mode, order, questions.length]
  );

  const handlePrev = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setCurrentIdx((idx) => Math.max(0, idx - 1));
  }, []);

  const handleNext = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (typeof answers[currentIdx] !== "number") return;
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((idx) => idx + 1);
      saveProgress(mode, order, answers, currentIdx + 1);
    } else {
      finalizeSummary(answers);
    }
  }, [answers, currentIdx, finalizeSummary, mode, order, questions.length]);

  const restart = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    clearSavedResult();
    const nextOrder = orderPool(pool);
    const blank = new Array(pool.length).fill(null) as (number | null)[];
    setOrder(nextOrder);
    setAnswers(blank);
    setCurrentIdx(0);
    setIsSummary(false);
    setComputedScores(EMPTY_SCORES);
    saveProgress(mode, nextOrder, blank, 0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [mode, pool]);

  const answeredSome = answers.some((value) => value !== null);

  const navigateTo = useCallback(
    (view: ViewState) => {
      if (view === "landing" && !isSummary && answeredSome) {
        setLeaveOpen(true);
        return;
      }
      router.push(routeFor(view));
    },
    [router, isSummary, answeredSome]
  );

  const handleLeave = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setLeaveOpen(false);
    clearProgress();
    router.push(routeFor("landing"));
  }, [router]);

  const progressPct = isSummary ? 100 : ((currentIdx + 1) / questions.length) * 100;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#141518] text-[#F4F4F5]">
        <OceanHeader
          view="quiz"
          lang={lang}
          quizMode={mode}
          progressPct={progressPct}
          totalQuestions={questions.length}
          onNavigate={navigateTo}
          onSetLang={setLang}
        />

        {!ready && <div className="flex-1" aria-hidden="true" />}

        {ready && <QuizView
          lang={lang}
          mode={mode}
          questions={questions}
          currentIdx={currentIdx}
          answers={answers}
          isSummary={isSummary}
          computedScores={computedScores}
          onSelectAnswer={handleSelectAnswer}
          onPrev={handlePrev}
          onNext={handleNext}
          onRetake={restart}
          onOpenResult={() => router.replace(routeFor("result"))}
        />}

        <footer className="w-full bg-[#101113] border-t border-white/[0.07] py-6 mt-auto">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4 font-tt-mono text-[11px] uppercase tracking-wider text-zinc-400">
            <span>{t.footer_brand}</span>
            <a
              href="https://giffariz.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#E5B869] transition-colors"
            >
              GIFF
            </a>
          </div>
        </footer>

        <RetakeDialog
          open={leaveOpen}
          lang={lang}
          onCancel={() => setLeaveOpen(false)}
          onConfirm={handleLeave}
          copy={{
            eyebrow: t.leave_eyebrow,
            title: t.leave_title,
            desc: t.leave_desc,
            confirm: t.leave_confirm,
            cancel: t.leave_cancel,
          }}
        />

        {toastOpen && mode === "deep" && (
          <div className="fixed bottom-6 right-6 z-50 max-w-sm rounded-xl bg-[#1C1D21] text-white p-4 shadow-2xl border-2 border-[#E5B869]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-block text-base uppercase text-[#E5B869]">
                  {t.toast_deep_title}
                </p>
                <p className="text-xs text-zinc-300 mt-1">
                  {t.toast_deep_body}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setToastOpen(false)}
                className="text-zinc-400 hover:text-white"
                aria-label={t.modal_close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
