"use client";

import { useEffect, useRef } from "react";
import { I18N, Lang } from "@/lib/ocean-data";

export interface ConfirmCopy {
  eyebrow: string;
  title: string;
  desc: string;
  confirm: string;
  cancel: string;
}

interface RetakeDialogProps {
  open: boolean;
  lang: Lang;
  onCancel: () => void;
  onConfirm: () => void;
  copy?: ConfirmCopy;
}

export default function RetakeDialog({ open, lang, onCancel, onConfirm, copy }: RetakeDialogProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const t = I18N[lang];
  const c = copy ?? {
    eyebrow: t.retake_eyebrow,
    title: t.retake_title,
    desc: t.retake_desc,
    confirm: t.retake_confirm,
    cancel: t.retake_cancel,
  };

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
      if (event.key !== "Tab") return;
      const dialog = cancelRef.current?.closest("[role='alertdialog']");
      const focusables = dialog?.querySelectorAll<HTMLElement>("button");
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-8 bg-black/75 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="retake-confirm-title"
        aria-describedby="retake-confirm-body"
        className="relative w-full max-w-[440px] overflow-hidden rounded-lg border border-white/[0.12] bg-[#17181B] shadow-2xl"
      >
        <div className="absolute inset-x-0 top-0 h-[3px] bg-[#DC2626]" />
        <div className="flex flex-col gap-4 px-6 sm:px-7 pt-7 pb-6">
          <p className="font-tt-mono text-[11px] uppercase tracking-[0.3em] text-[#EF4444] font-bold">
            {c.eyebrow}
          </p>
          <h2
            id="retake-confirm-title"
            className="font-block text-2xl uppercase text-white tracking-wide leading-tight"
          >
            {c.title}
          </h2>
          <p id="retake-confirm-body" className="text-sm text-zinc-400 leading-relaxed">
            {c.desc}
          </p>
          <div className="flex flex-col sm:flex-row-reverse items-stretch gap-3 pt-2">
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex items-center justify-center px-5 py-3 rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white font-tt-mono text-xs font-extrabold uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#17181B]"
            >
              {c.confirm}
            </button>
            <button
              ref={cancelRef}
              type="button"
              onClick={onCancel}
              className="inline-flex items-center justify-center px-5 py-3 rounded border border-white/20 hover:border-white/40 hover:bg-white/[0.03] text-zinc-200 hover:text-white font-tt-mono text-xs font-extrabold uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#17181B]"
            >
              {c.cancel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
