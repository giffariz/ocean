"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "motion/react";
import LandingView from "./LandingView";
import OceanHeader from "./OceanHeader";
import { I18N, QuizMode, ViewState } from "@/lib/ocean-data";
import {
  clearProgress,
  clearSavedResult,
  routeFor,
  setChosenMode,
  useOceanLang,
  useSavedProfile,
} from "./ocean-store";

export default function OceanApp() {
  const router = useRouter();
  const { lang, setLang } = useOceanLang();
  const { profile, hasSavedResult } = useSavedProfile();
  const t = I18N[lang];

  const navigateTo = useCallback(
    (view: ViewState) => {
      router.push(routeFor(view));
    },
    [router]
  );

  const handleStartQuiz = useCallback(
    (mode: QuizMode) => {
      setChosenMode(mode);
      clearProgress();
      router.push(routeFor("quiz"));
    },
    [router]
  );

  const handleClearSavedResult = useCallback(() => {
    clearSavedResult();
    clearProgress();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#141518] text-[#F4F4F5]">
        <OceanHeader
          view="landing"
          lang={lang}
          quizMode={profile?.mode ?? "quick"}
          progressPct={0}
          totalQuestions={0}
          onNavigate={navigateTo}
          onSetLang={setLang}
        />

        <LandingView
          lang={lang}
          hasSavedResult={hasSavedResult}
          onStartQuiz={handleStartQuiz}
          onViewSavedResult={() => router.push(routeFor("result"))}
          onClearSavedResult={handleClearSavedResult}
        />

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
      </div>
    </MotionConfig>
  );
}
