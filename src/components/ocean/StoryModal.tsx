"use client";

import { useEffect, useState } from "react";
import { Check, Download, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import ResilientImage from "./ResilientImage";
import { OceanMark } from "./OceanHeader";
import {
  computeProfileParts,
  I18N,
  Lang,
  TRAITS,
  TraitKey,
  TraitScores,
} from "@/lib/ocean-data";

interface StoryModalProps {
  open: boolean;
  lang: Lang;
  scores: TraitScores;
  onClose: () => void;
}

const SHORT_LABELS: Record<TraitKey, string> = {
  O: "OPEN",
  C: "CONSC",
  E: "EXTRA",
  A: "AGREE",
  N: "NEURO",
};

const MUTED_GREYS = ["#3F3F46", "#2E2E34", "#38383E", "#27272A"];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    const timeout = setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      clearTimeout(timeout);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };
    img.src = src;
  });
}

/**
 * next/font exposes hashed family names through CSS variables; canvas needs the
 * resolved family string, so read it from a probe element.
 */
function fontFamilyFor(className: string): string {
  const probe = document.createElement("span");
  probe.className = className;
  probe.style.cssText =
    "position:absolute;left:-9999px;top:0;visibility:hidden;font-size:16px";
  document.body.appendChild(probe);
  const family = getComputedStyle(probe).fontFamily;
  probe.remove();
  return family || "sans-serif";
}

export default function StoryModal({
  open,
  lang,
  scores,
  onClose,
}: StoryModalProps) {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const t = I18N[lang];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const keys: TraitKey[] = ["O", "C", "E", "A", "N"];
  const { parts, domKey } = computeProfileParts(scores);
  const dom = TRAITS[domKey];
  const domIntensity = scores[domKey];
  const domPart = parts[domKey];
  const archetype = lang === "id" ? dom.archetype_id : dom.archetype_en;

  const summary = lang === "id" ? dom.summary_id : dom.summary_en;
  const chips = (lang === "id" ? dom.keywords_id : dom.keywords_en).slice(0, 3);
  const intensityLabel = lang === "id" ? "INTENSITAS" : "INTENSITY";
  const portionLabel =
    lang === "id" ? "PORSI DOMINAN:" : "DOMINANT SHARE:";

  let greyIdx = 0;

  async function handleSaveStoryImage() {
    if (saving) return;
    setSaving(true);
    try {
      await document.fonts.ready;
      const sansFamily = fontFamilyFor("font-tt-mono");
        const heroFamily = fontFamilyFor("font-hero-block");
      const bodyFamily = fontFamilyFor("font-sans");

      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Base background
      ctx.fillStyle = "#141518";
      ctx.fillRect(0, 0, 1080, 1920);

      // Load image via Next.js same-origin optimizer to avoid CORS taint
      const sameOriginUrl = `/_next/image?url=${encodeURIComponent(dom.img)}&w=1080&q=85`;
      const loadedImg = await loadImage(sameOriginUrl);

      if (loadedImg) {
        const targetW = 1080;
        const targetH = 1380;
        const imgAspect = loadedImg.width / loadedImg.height;
        const boxAspect = targetW / targetH;
        let sx = 0;
        let sy = 0;
        let sw = loadedImg.width;
        let sh = loadedImg.height;
        if (imgAspect > boxAspect) {
          sw = loadedImg.height * boxAspect;
          sx = (loadedImg.width - sw) / 2;
        } else {
          sh = loadedImg.width / boxAspect;
          sy = 0; // object-top
        }
        ctx.drawImage(loadedImg, sx, sy, sw, sh, 0, 0, targetW, targetH);
      } else {
        const fallbackGrad = ctx.createRadialGradient(540, 520, 60, 540, 520, 720);
        fallbackGrad.addColorStop(0, `${dom.accent}55`);
        fallbackGrad.addColorStop(1, "#141518");
        ctx.fillStyle = fallbackGrad;
        ctx.fillRect(0, 0, 1080, 1380);
      }

      // Top scrim
      const topGrad = ctx.createLinearGradient(0, 0, 0, 180);
      topGrad.addColorStop(0, "rgba(20, 21, 24, 0.82)");
      topGrad.addColorStop(0.5, "rgba(20, 21, 24, 0.35)");
      topGrad.addColorStop(1, "rgba(20, 21, 24, 0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, 1080, 180);

      // Bottom scrim
      const botGrad = ctx.createLinearGradient(0, 820, 0, 1380);
      botGrad.addColorStop(0, "rgba(20, 21, 24, 0)");
      botGrad.addColorStop(0.55, "rgba(20, 21, 24, 0.85)");
      botGrad.addColorStop(1, "#141518");
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, 820, 1080, 560);

      // Top Header Left: logomark lima bar + OCEAN · IPIP
      // Badge 64px, batang diskalakan 64/24 dari SVG OceanMark.
      const markSize = 64;
      const markScale = markSize / 24;
      drawRoundedRect(ctx, 56, 56, markSize, markSize, 5 * markScale);
      ctx.fillStyle = "#E5B869";
      ctx.fill();
      ctx.fillStyle = "#17181B";
      [
        [4.2, 13.2, 2.2, 6.2],
        [7.55, 8.8, 2.2, 10.6],
        [10.9, 6.2, 2.2, 13.2],
        [14.25, 10.9, 2.2, 8.5],
        [17.6, 14.8, 2.2, 4.6],
      ].forEach(([bx, by, bw, bh]) => {
        drawRoundedRect(
          ctx,
          56 + bx * markScale,
          56 + by * markScale,
          bw * markScale,
          bh * markScale,
          1.1 * markScale
        );
        ctx.fill();
      });

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `bold 30px ${sansFamily}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("OCEAN · IPIP", 56 + markSize + 22, 56 + markSize / 2 + 1);

      // Top Header Right: Trait badge
      ctx.font = `800 26px ${sansFamily}`;
      const dimW = ctx.measureText(dom.dim).width + 104;
      const badgeX = 1080 - 56 - dimW;
      drawRoundedRect(ctx, badgeX, 56, dimW, 64, 32);
      ctx.fillStyle = "rgba(17, 18, 21, 0.92)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = dom.accent;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(badgeX + 42, 88, 8, 0, Math.PI * 2);
      ctx.fillStyle = dom.accent;
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.fillText(dom.dim, badgeX + 62, 89);

      // Bottom Section
      const baseBottom = 1808;

      // Footer: dua baris rata kiri, porsi profil lalu domain
      ctx.font = `500 30px ${sansFamily}`;
      ctx.fillStyle = "#D4D4D8";
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(`${portionLabel} ${domPart}%`, 56, baseBottom - 50);

      ctx.fillStyle = "#E4E4E7";
      ctx.font = `700 30px ${sansFamily}`;
      ctx.textAlign = "left";
      ctx.fillText("OCEAN.GIFFARIZ.COM", 56, baseBottom);

      // Stacked Mix Bar
      const barY = baseBottom - 110;
      const barW = 968;
      const barH = 12;
      ctx.save();
      drawRoundedRect(ctx, 56, barY, barW, barH, 6);
      ctx.clip();
      let curX = 56;
      let gIdx = 0;
      keys.forEach((k) => {
        const segW = (parts[k] / 100) * barW;
        ctx.fillStyle =
          k === domKey ? dom.accent : MUTED_GREYS[gIdx++ % MUTED_GREYS.length];
        ctx.fillRect(curX, barY, segW + 1, barH);
        curX += segW;
      });
      ctx.restore();

      // 5 Trait Mini Strip
      const stripY = barY - 80;
      const colW = 968 / 5;
      keys.forEach((k, idx) => {
        const x = 56 + idx * colW;
        const isDom = k === domKey;
        ctx.globalAlpha = isDom ? 1 : 0.72;
        ctx.beginPath();
        ctx.arc(x + 6, stripY, 6, 0, Math.PI * 2);
        ctx.fillStyle = isDom ? dom.accent : "#8E8E96";
        ctx.fill();

        ctx.fillStyle = isDom ? "#FFFFFF" : "#D4D4D8";
        ctx.font = `700 26px ${sansFamily}`;
        ctx.textAlign = "left";
        ctx.fillText(SHORT_LABELS[k], x + 28, stripY + 3);

        ctx.fillStyle = isDom ? "#FFFFFF" : "#D4D4D8";
        ctx.font = `${isDom ? 42 : 40}px ${heroFamily}`;
        ctx.fillText(`${scores[k]}%`, x, stripY + 48);
        ctx.globalAlpha = 1;
      });

      // Divider line
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(56, stripY - 48);
      ctx.lineTo(1024, stripY - 48);
      ctx.stroke();

      // Chips
      const chipY = stripY - 156;
      let chipX = 56;
      ctx.font = `700 26px ${sansFamily}`;
      chips.forEach((chip) => {
        const w = ctx.measureText(chip).width + 60;
        drawRoundedRect(ctx, chipX, chipY, w, 58, 29);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.15)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = "#F4F4F5";
        ctx.textAlign = "left";
        ctx.fillText(chip, chipX + 30, chipY + 36);
        chipX += w + 14;
      });

      // Summary lines
      ctx.font = `400 38px ${bodyFamily}`;
      const summaryLines = wrapLines(ctx, summary, 968);
      const summaryStartY = chipY - 50 - (summaryLines.length - 1) * 50;
      ctx.fillStyle = "#E4E4E7";
      ctx.textAlign = "left";
      summaryLines.forEach((line, idx) => {
        ctx.fillText(line, 56, summaryStartY + idx * 50);
      });

      // Title + Intensity
      const titleBaseY = summaryStartY - 70;
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `128px ${heroFamily}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(archetype, 56, titleBaseY);

      ctx.fillStyle = "#D4D4D8";
      ctx.font = `700 30px ${sansFamily}`;
      ctx.fillText(t.the_label, 56, titleBaseY - 156);

      ctx.fillStyle = "#E5B869";
      ctx.font = `88px ${heroFamily}`;
      ctx.textAlign = "right";
      ctx.fillText(`${domIntensity}%`, 1024, titleBaseY);

      ctx.fillStyle = "#D4D4D8";
      ctx.font = `700 26px ${sansFamily}`;
      ctx.fillText(intensityLabel, 1024, titleBaseY - 116);

      // Export PNG
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ocean-${dom.dim.toLowerCase()}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }, "image/png");

      setSaved(true);
      setTimeout(() => setSaved(false), 2400);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-[#17181B] p-5 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="font-tt-mono text-[10px] uppercase tracking-widest text-[#E5B869] font-bold">
                  {t.modal_eyebrow}
                </span>
                <h3 className="font-block text-lg uppercase text-white tracking-wide">
                  {t.modal_title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded border border-white/10 text-zinc-400 hover:text-white transition-colors"
                aria-label={t.modal_close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-[270px] h-[480px] mx-auto rounded-lg overflow-hidden border border-white/10 bg-[#141518] relative shrink-0">
              <div className="w-[1080px] h-[1920px] origin-top-left scale-[0.25] relative bg-[#141518] text-[#F4F4F5] select-none pointer-events-none">
                <div className="absolute inset-x-0 top-0 h-[1380px] overflow-hidden">
                  <ResilientImage
                    src={dom.img}
                    alt={archetype}
                    sizes="1080px"
                    accent={dom.accent}
                    className="object-cover object-top"
                  />
                  <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#141518]/80 via-[#141518]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 h-[560px] bg-gradient-to-t from-[#141518] via-[#141518]/85 to-transparent" />
                </div>

                <div className="relative z-10 w-full h-full flex flex-col justify-between">
                  <div className="px-14 pt-14 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <OceanMark className="w-16 h-16 shadow-lg" />
                      <span className="font-tt-mono text-[30px] font-bold uppercase tracking-[0.22em] text-white drop-shadow">
                        OCEAN · IPIP
                      </span>
                    </div>
                    <span
                      className="inline-flex items-center gap-4 h-16 px-8 rounded-full bg-[#141518]/90 border-2 font-tt-mono text-[26px] font-extrabold uppercase tracking-[0.14em] text-white shadow-lg"
                      style={{ borderColor: dom.accent }}
                    >
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: dom.accent }}
                      />
                      {dom.dim}
                    </span>
                  </div>

                  <div className="px-14 pb-28 flex flex-col gap-10">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-end justify-between gap-6">
                        <div className="flex flex-col gap-1">
                          <span className="font-tt-mono text-[30px] font-bold uppercase tracking-[0.35em] text-zinc-300">
                            {t.the_label}
                          </span>
                          <h1 className="font-hero-block text-[128px] uppercase text-white tracking-wide leading-[0.88]">
                            {archetype}
                          </h1>
                        </div>
                        <div className="flex flex-col items-end pb-1">
                          <span className="font-tt-mono text-[26px] font-bold uppercase tracking-[0.22em] text-zinc-300">
                            {intensityLabel}
                          </span>
                          <span className="font-hero-block text-[88px] text-[#E5B869] leading-[0.9] tabular-nums">
                            {domIntensity}%
                          </span>
                        </div>
                      </div>

                      <p className="text-[38px] text-zinc-200 leading-[1.32] max-w-[968px]">
                        {summary}
                      </p>

                      <div className="flex items-center gap-3 pt-1">
                        {chips.map((c) => (
                          <span
                            key={c}
                            className="px-[30px] py-[16px] leading-none rounded-full bg-white/[0.08] border border-white/15 font-tt-mono text-[26px] font-bold uppercase tracking-[0.14em] text-zinc-100"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-white/15 flex flex-col gap-4">
                      <div className="grid grid-cols-5 gap-4">
                        {keys.map((k) => {
                          if (k === domKey) {
                            return (
                              <div key={k} className="flex flex-col gap-1">
                                <div className="flex items-center gap-3">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{ backgroundColor: dom.accent }}
                                  />
                                  <span className="font-tt-mono text-[26px] font-bold uppercase tracking-wider text-white">
                                    {SHORT_LABELS[k]}
                                  </span>
                                </div>
                                <span className="font-hero-block text-[42px] text-white tabular-nums leading-none">
                                  {scores[k]}%
                                </span>
                              </div>
                            );
                          }
                          return (
                            <div key={k} className="flex flex-col gap-1 opacity-70">
                              <div className="flex items-center gap-3">
                                <span className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
                                <span className="font-tt-mono text-[26px] font-bold uppercase tracking-wider text-zinc-200">
                                  {SHORT_LABELS[k]}
                                </span>
                              </div>
                              <span className="font-hero-block text-[40px] text-zinc-200 tabular-nums leading-none">
                                {scores[k]}%
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="w-full h-3 rounded-full overflow-hidden flex bg-white/[0.08]">
                        {keys.map((k) => (
                          <div
                            key={k}
                            style={{
                              width: `${parts[k]}%`,
                              backgroundColor:
                                k === domKey
                                  ? dom.accent
                                  : MUTED_GREYS[greyIdx++ % MUTED_GREYS.length],
                            }}
                          />
                        ))}
                      </div>

                      <div className="flex flex-col gap-[20px] font-tt-mono text-[30px] uppercase tracking-[0.2em] text-zinc-300">
                        <span>
                          {portionLabel}{" "}
                          <strong className="text-zinc-200">{domPart}%</strong>
                        </span>
                        <span className="text-zinc-200 font-bold">
                          OCEAN.GIFFARIZ.COM
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded border border-white/15 font-tt-mono text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors whitespace-nowrap"
              >
                {t.modal_close}
              </button>
              <button
                type="button"
                onClick={handleSaveStoryImage}
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#E5B869] hover:bg-[#F0CA86] disabled:opacity-70 text-[#17181B] font-tt-mono text-xs font-extrabold uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                {saved ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{saved ? t.modal_saved : t.modal_save}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
