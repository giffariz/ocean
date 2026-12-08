"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "motion/react";
import OceanHeader from "./OceanHeader";
import ResultView from "./ResultView";
import RetakeDialog from "./RetakeDialog";
import StoryModal from "./StoryModal";
import { I18N, ViewState } from "@/lib/ocean-data";
import {
  clearProgress,
  clearSavedResult,
  routeFor,
  setChosenMode,
  useOceanLang,
  useSavedProfile,
} from "./ocean-store";

export default function ResultsRoute() {
  const router = useRouter();
  const { lang, setLang } = useOceanLang();
  const { profile } = useSavedProfile();
  const [mounted, setMounted] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [confirmRetake, setConfirmRetake] = useState(false);
  const leavingRef = useRef(false);
  const t = I18N[lang];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || profile || leavingRef.current) return;
    router.replace("/");
  }, [mounted, profile, router]);

  const mode = profile?.mode ?? "quick";

  const navigateTo = useCallback(
    (view: ViewState) => {
      router.push(routeFor(view));
    },
    [router]
  );

  const handleRetake = useCallback(() => {
    leavingRef.current = true;
    setChosenMode(mode);
    clearSavedResult();
    clearProgress();
    setConfirmRetake(false);
    router.push(routeFor("quiz"));
  }, [mode, router]);

  const shell = (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#141518] text-[#F4F4F5]">
        <OceanHeader
          view="result"
          lang={lang}
          quizMode={mode}
          progressPct={100}
          totalQuestions={mode === "deep" ? 140 : 40}
          onNavigate={navigateTo}
          onSetLang={setLang}
        />
        <div className="flex-1" />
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

  if (!profile) return shell;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#141518] text-[#F4F4F5]">
        <OceanHeader
          view="result"
          lang={lang}
          quizMode={mode}
          progressPct={100}
          totalQuestions={mode === "deep" ? 140 : 40}
          onNavigate={navigateTo}
          onSetLang={setLang}
        />

        <ResultView
          lang={lang}
          mode={mode}
          scores={profile.scores}
          onOpenStoryModal={() => setStoryOpen(true)}
          onRetakeQuiz={() => setConfirmRetake(true)}
          onNavigate={navigateTo}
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

        <StoryModal open={storyOpen} lang={lang} scores={profile.scores} onClose={() => setStoryOpen(false)} />
        <RetakeDialog
          open={confirmRetake}
          lang={lang}
          onCancel={() => setConfirmRetake(false)}
          onConfirm={handleRetake}
        />
      </div>
    </MotionConfig>
  );
}
