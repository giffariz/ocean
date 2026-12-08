"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Lang,
  QuizMode,
  QuestionItem,
  scoresFromLegacyAnswers,
  TraitScores,
  ViewState,
} from "@/lib/ocean-data";

export const RESULT_KEY = "ocean_ipip_result_v1";
export const PROGRESS_KEY = "ocean_ipip_progress_v1";
export const LANG_KEY = "ocean_lang";
export const MODE_KEY = "ocean_ipip_mode_v1";
export const STORAGE_EVENT = "ocean-storage-change";

const LEGACY_ANSWER_KEY = "big5-answers";
const LEGACY_QUESTION_KEY = "big5-questions";
const LEGACY_TYPE_KEY = "big5-test-type";

export interface SavedProfile {
  mode: QuizMode;
  scores: TraitScores;
}

interface QuizProgress {
  mode: QuizMode;
  order: number[];
  answers: (number | null)[];
  idx: number;
}

export const routeFor = (view: ViewState) =>
  view === "quiz" ? "/test" : view === "result" ? "/results" : "/";

export function setChosenMode(mode: QuizMode) {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // A blocked storage falls back to the quick test.
  }
}

export function readChosenMode(): QuizMode {
  return readRaw(MODE_KEY) === "deep" ? "deep" : "quick";
}

export function readProgressMode(): QuizMode | null {
  const raw = readRaw(PROGRESS_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { mode?: string };
    return parsed.mode === "deep" ? "deep" : parsed.mode === "quick" ? "quick" : null;
  } catch {
    return null;
  }
}

const isTraitScores = (value: unknown): value is TraitScores => {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return ["O", "C", "E", "A", "N"].every((key) => typeof record[key] === "number");
};

const readRaw = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const subscribeStorage = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
};

const emitStorageChange = () => {
  try {
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Events are best-effort; the local state still updates.
  }
};

export function saveResult(profile: SavedProfile) {
  try {
    window.localStorage.setItem(RESULT_KEY, JSON.stringify(profile));
    emitStorageChange();
  } catch {
    // Storage can be blocked; the caller keeps the result in memory.
  }
}

export function clearSavedResult() {
  try {
    [RESULT_KEY, LEGACY_ANSWER_KEY, LEGACY_QUESTION_KEY, LEGACY_TYPE_KEY].forEach((key) =>
      window.localStorage.removeItem(key)
    );
  } catch {
    // Storage can be blocked; there is nothing else to undo.
  }
  emitStorageChange();
}

export function saveProgress(mode: QuizMode, order: number[], answers: (number | null)[], idx: number) {
  const next: QuizProgress = { mode, order, answers, idx };
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // A blocked storage only costs the resume-on-refresh behaviour.
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}

export function readProgress(mode: QuizMode, poolSize: number): QuizProgress | null {
  const raw = readRaw(PROGRESS_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<QuizProgress>;
    if (parsed.mode !== mode) return null;
    if (!Array.isArray(parsed.order) || parsed.order.length !== poolSize) return null;
    if (!Array.isArray(parsed.answers) || parsed.answers.length !== poolSize) return null;
    const orderValid = parsed.order.every(
      (value) => Number.isInteger(value) && value >= 0 && value < poolSize
    );
    if (!orderValid) return null;
    const idx = typeof parsed.idx === "number" ? parsed.idx : 0;
    return {
      mode,
      order: parsed.order as number[],
      answers: parsed.answers as (number | null)[],
      idx: Math.min(Math.max(0, idx), poolSize - 1),
    };
  } catch {
    return null;
  }
}

export function orderPool(pool: QuestionItem[]): number[] {
  const order = pool.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function questionsFromOrder(pool: QuestionItem[], order: number[]): QuestionItem[] {
  return order.map((index) => pool[index]).filter(Boolean);
}

function migrateLegacyResult() {
  const profile = readLegacyProfile();
  if (!profile) return;
  saveResult(profile);
}

function readLegacyProfile(): SavedProfile | null {
  if (readRaw(RESULT_KEY)) return null;
  const answersRaw = readRaw(LEGACY_ANSWER_KEY);
  const questionsRaw = readRaw(LEGACY_QUESTION_KEY);
  if (!answersRaw || !questionsRaw) return null;
  try {
    const legacyScores = scoresFromLegacyAnswers(
      JSON.parse(answersRaw) as Record<string, number>,
      JSON.parse(questionsRaw)
    );
    if (!legacyScores) return null;
    const legacyType = readRaw(LEGACY_TYPE_KEY);
    return { mode: legacyType === "quick" ? "quick" : "deep", scores: legacyScores };
  } catch {
    return null;
  }
}

export function useSavedProfile() {
  const raw = useSyncExternalStore(
    subscribeStorage,
    () => readRaw(RESULT_KEY),
    () => null
  );

  useEffect(() => {
    migrateLegacyResult();
  }, []);

  const profile = useMemo<SavedProfile | null>(() => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<SavedProfile>;
      if (parsed && isTraitScores(parsed.scores)) {
        return { mode: parsed.mode === "deep" ? "deep" : "quick", scores: parsed.scores };
      }
    } catch {
      return null;
    }
    return null;
  }, [raw]);

  return { profile, hasSavedResult: Boolean(profile) };
}

export function useOceanLang() {
  const [lang, setLangState] = useState<Lang>("id");

  useEffect(() => {
    const stored = readRaw(LANG_KEY);
    if (stored === "id" || stored === "en") {
      setLangState(stored);
      document.documentElement.lang = stored;
    }
  }, []);

  const setLang = useCallback((nextLang: Lang) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem(LANG_KEY, nextLang);
    } catch {
      // Language still switches for this session.
    }
    document.documentElement.lang = nextLang;
  }, []);

  return { lang, setLang };
}
