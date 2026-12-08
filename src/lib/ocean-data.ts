import idContent from "@/i18n/id";
import enContent from "@/i18n/en";
import { fullQuestions, quickQuestions, type Question } from "@/lib/questions";

export type Lang = "id" | "en";
export type TraitKey = "O" | "C" | "E" | "A" | "N";
export type QuizMode = "quick" | "deep";
export type ViewState = "landing" | "quiz" | "result";

export interface CardMeta {
  key: TraitKey;
  title: string;
  titleId: string;
  titleEn: string;
  dim: string;
  accent: string;
  chipsId: string[];
  chipsEn: string[];
  img: string;
  icon: "compass" | "layers" | "music" | "flower" | "eye";
  effectId: string;
  effectEn: string;
}

export interface QuestionItem {
  t: TraitKey;
  r: boolean;
  id: string;
  en: string;
}

export interface TraitMeta {
  key: TraitKey;
  dim: string;
  archetype_id: string;
  archetype_en: string;
  accent: string;
  img: string;
  summary_id: string;
  summary_en: string;
  desc_id: string;
  desc_en: string;
  keywords_id: string[];
  keywords_en: string[];
  r1_id: string;
  r1_en: string;
  r2_id: string;
  r2_en: string;
  r3_id: string;
  r3_en: string;
  r4_id: string;
  r4_en: string;
}

type TraitCopy = {
  name: string;
  title: string;
  description2: string;
  result: {
    summary: string;
    r1: string;
    r2: string;
    r3: string;
    r4: string;
  };
  core: string[];
  strength: string[];
  weakness: string[];
};

type Slug =
  | "openness"
  | "conscientiousness"
  | "extraversion"
  | "agreeableness"
  | "neuroticism";

const ID_COPY = idContent.characacters as unknown as Record<Slug, TraitCopy>;
const EN_COPY = enContent.characacters as unknown as Record<Slug, TraitCopy>;

const TRAIT_DEFS: Array<{
  key: TraitKey;
  slug: Slug;
  accent: string;
  img: string;
  icon: CardMeta["icon"];
  effectId: string;
  effectEn: string;
}> = [
  {
    key: "O",
    slug: "openness",
    accent: "#7C3AED",
    img: "/ocean/art/openness.webp",
    icon: "compass",
    effectId: "Penasaran, imajinatif, selalu mencari sudut pandang baru.",
    effectEn: "Curious, imaginative, always looking for a new angle.",
  },
  {
    key: "C",
    slug: "conscientiousness",
    accent: "#10B981",
    img: "/ocean/art/conscientiousness.webp",
    icon: "layers",
    effectId: "Tertata, konsisten, menyelesaikan apa yang sudah dimulai.",
    effectEn: "Orderly, consistent, finishes what has been started.",
  },
  {
    key: "E",
    slug: "extraversion",
    accent: "#F59E0B",
    img: "/ocean/art/extraversion.webp",
    icon: "music",
    effectId: "Ceria, energik, menghidupkan ruangan yang datar.",
    effectEn: "Cheerful, energetic, brings a flat room to life.",
  },
  {
    key: "A",
    slug: "agreeableness",
    accent: "#0EA5E9",
    img: "/ocean/art/agreeableness.webp",
    icon: "flower",
    effectId: "Hangat, sabar, meredakan ketegangan tanpa banyak bicara.",
    effectEn: "Warm, patient, eases tension without saying much.",
  },
  {
    key: "N",
    slug: "neuroticism",
    accent: "#F43F5E",
    img: "/ocean/art/neuroticism.webp",
    icon: "eye",
    effectId: "Peka, introspektif, menangkap hal yang orang lain lewatkan.",
    effectEn: "Sensitive, introspective, catches what others miss.",
  },
];

function buildTrait(
  key: TraitKey,
  idCopy: TraitCopy,
  enCopy: TraitCopy,
  accent: string,
  img: string
): TraitMeta {
  const resId = idCopy.result;
  const resEn = enCopy.result;

  return {
    key,
    dim: idCopy.name.toUpperCase(),
    archetype_id: idCopy.title.replace(/^Sang\s+/i, "").toUpperCase(),
    archetype_en: enCopy.title.replace(/^The\s+/i, "").toUpperCase(),
    accent,
    img,
    summary_id: resId.summary,
    summary_en: resEn.summary,
    desc_id: idCopy.description2,
    desc_en: enCopy.description2,
    keywords_id: idCopy.core,
    keywords_en: enCopy.core,
    r1_id: resId.r1,
    r1_en: resEn.r1,
    r2_id: resId.r2,
    r2_en: resEn.r2,
    r3_id: resId.r3,
    r3_en: resEn.r3,
    r4_id: resId.r4,
    r4_en: resEn.r4,
  };
}

export const TRAITS: Record<TraitKey, TraitMeta> = TRAIT_DEFS.reduce(
  (acc, def) => {
    acc[def.key] = buildTrait(
      def.key,
      ID_COPY[def.slug],
      EN_COPY[def.slug],
      def.accent,
      def.img
    );
    return acc;
  },
  {} as Record<TraitKey, TraitMeta>
);

export const CARDS: CardMeta[] = TRAIT_DEFS.map((def) => {
  const idCopy = ID_COPY[def.slug];
  const enCopy = EN_COPY[def.slug];
  return {
    key: def.key,
    title: TRAITS[def.key].archetype_en,
    titleId: TRAITS[def.key].archetype_id,
    titleEn: TRAITS[def.key].archetype_en,
    dim: idCopy.name.toUpperCase(),
    accent: def.accent,
    chipsId: idCopy.core.slice(0, 2),
    chipsEn: enCopy.core.slice(0, 2),
    img: def.img,
    icon: def.icon,
    effectId: def.effectId,
    effectEn: def.effectEn,
  };
});

/** Hero art placeholder, swap for the new Stitch banner once exported. */
export const HERO_BG_IMG = "/ocean/art/hero.webp";

const TRAIT_OF: Record<string, TraitKey> = {
  openness: "O",
  conscientiousness: "C",
  extraversion: "E",
  agreeableness: "A",
  neuroticism: "N",
};

const mapQuestion = (q: Question): QuestionItem => ({
  t: TRAIT_OF[q.trait],
  r: q.reverse,
  id: q.text.id,
  en: q.text.en,
});

export const QUICK_QUESTIONS: QuestionItem[] = quickQuestions.map(mapQuestion);
export const DEEP_QUESTIONS: QuestionItem[] = fullQuestions.map(mapQuestion);

export function scoresFromLegacyAnswers(
  answers: Record<string, number>,
  questions: Array<{
    id: number;
    trait: string;
    reverse: boolean;
    text: { id: string; en: string };
  }>
): TraitScores | null {
  if (!Array.isArray(questions) || questions.length === 0) return null;
  const mapped = questions
    .filter((q) => TRAIT_OF[q.trait])
    .map((q) => ({
      t: TRAIT_OF[q.trait],
      r: q.reverse,
      id: q.text.id,
      en: q.text.en,
    }));
  if (mapped.length === 0) return null;
  const ordered = questions
    .filter((q) => TRAIT_OF[q.trait])
    .map((q) => {
      const value = answers[String(q.id)];
      return typeof value === "number" ? value : null;
    });
  if (ordered.every((v) => v === null)) return null;
  return computeTraitScores(mapped, ordered);
}

export const I18N = {
  id: {
    header_sub: "PETA KEPRIBADIAN BIG FIVE",
    nav_home: "BERANDA",
    hero_title: "OCEAN",
    hero_badge: "TES KEPRIBADIAN IPIP",
    hero_desc:
      "Instrumen IPIP mengukur lima dimensi kepribadianmu dalam hitungan menit, dan skornya dihitung di perangkat ini.",
    cta_choose: "PILIH DURASI TES ↓",
    roster_eyebrow: "5 DIMENSI KEPRIBADIAN",
    roster_title: "KENALI KECENDERUNGAN UTAMAMU",
    roster_sub:
      "Setiap kartu mewakili satu dimensi Big Five beserta sifat psikologis yang diukur dalam tes.",
    sci_eyebrow: "STANDAR IPIP",
    sci_title: "DIBANGUN DARI ITEM IPIP",
    sci_desc:
      "Butir soalnya diambil dari IPIP, kumpulan item kepribadian yang dipakai luas dalam penelitian.",
    sci_row1_k: "METODE",
    sci_row1_v: "IPIP · 5 DIMENSI",
    sci_row2_k: "PENYIMPANAN",
    sci_row2_v: "100% LOKAL",
    the_label: "SANG",
    proto_1_meta_l: "5 MENIT",
    proto_1_meta_r: "40 SOAL",
    proto_1_title: "SESI KILAT",
    proto_1_desc:
      "Cocok untuk melihat gambaran besar kecenderungan utamamu dalam lima menit.",
    proto_1_cta: "MULAI SESI KILAT →",
    proto_2_meta_l: "15 MENIT",
    proto_2_meta_r: "140 SOAL",
    proto_2_title: "ANALISIS MENDALAM",
    proto_2_desc:
      "Telusuri lima dimensi lebih rinci dan lihat bagaimana trait membentuk perilaku harianmu.",
    proto_2_cta: "MULAI ANALISIS MENDALAM →",
    prompt_label: "SEBERAPA SESUAI PERNYATAAN INI DENGAN DIRIMU?",
    opt_1: "Sangat Tidak Setuju",
    opt_2: "Tidak Setuju",
    opt_3: "Netral",
    opt_4: "Setuju",
    opt_5: "Sangat Setuju",
    shortcut_hint: "PINTASAN KEYBOARD: TEKAN ANGKA 1–5 UNTUK MENJAWAB",
    btn_prev: "SEBELUMNYA",
    btn_next: "BERIKUTNYA",
    btn_see_result: "LIHAT RINGKASAN",
    done_eyebrow_quick: "SESI KILAT SELESAI",
    done_eyebrow_deep: "ANALISIS MENDALAM SELESAI",
    done_title: "RINGKASAN SKOR OCEAN",
    done_desc_quick:
      "Kamu menjawab 40 pernyataan, dan semuanya dihitung di perangkat ini. Ini gambaran awal profil Big Five-mu.",
    done_desc_deep:
      "Kamu menjawab 140 pernyataan, dan semuanya dihitung di perangkat ini. Ini gambaran profil Big Five-mu.",
    btn_retake: "ULANGI TES",
    btn_finish: "LIHAT HASIL LENGKAP →",
    res_eyebrow_quick: "PROFIL DOMINAN · SESI KILAT",
    res_eyebrow_deep: "PROFIL DOMINAN · ANALISIS MENDALAM",
    metric_intensity: "INTENSITAS SKOR",
    metric_part: "PORSI DOMINAN",
    card_caption_l: "SKOR TERTINGGI",
    ref_eyebrow: "POLA PERILAKU",
    ref_title: "CARA KERJA PROFIL DOMINANMU",
    r1_k: "KESAN PERTAMA",
    r1_sub: "Kesan pertama yang orang lain tangkap darimu.",
    r2_k: "KEKUATAN INTI",
    r2_sub: "Keunggulan utama yang menopang caramu memutuskan.",
    r3_k: "TITIK WASPADA",
    r3_sub: "Kecenderungan yang perlu diseimbangkan saat tekanan meningkat.",
    r4_k: "KEBIASAAN HARIAN",
    r4_sub: "Pola kecil yang sering muncul dalam rutinitas sehari-hari.",
    bd_eyebrow: "INTENSITAS SKOR TIAP DIMENSI",
    bd_title: "SPEKTRUM LIMA DIMENSI",
    bd_scale: "SKALA SKOR 0–100%",
    mix_eyebrow: "KOMPOSISI LENGKAP",
    mix_title: "KOMPOSISI KEPRIBADIANMU",
    mix_desc:
      "Kepribadian tidak ditentukan satu sifat tunggal. Kelima dimensi ini bekerja bersamaan membentuk caramu merespons situasi. Angka di bawah adalah porsi tiap dimensi (total 100%), bukan skor mentah.",
    btn_retake_quick: "ULANGI SESI KILAT",
    btn_retake_deep: "ULANGI ANALISIS MENDALAM",
    btn_home: "KEMBALI KE BERANDA →",
    btn_download_story: "UNDUH KARTU HASIL",
    modal_eyebrow: "PRATINJAU KARTU HASIL",
    modal_title: "SIAP KAMU BAGIKAN",
    modal_close: "TUTUP",
    modal_save: "SIMPAN GAMBAR",
    modal_saved: "TERSIMPAN · SIAP KAMU UNGGAH",
    footer_brand: "OCEAN · INSTRUMEN IPIP",
    need_answer: "PILIH SATU JAWABAN UNTUK LANJUT",
    saved_eyebrow: "HASIL TERSIMPAN",
    saved_title: "KAMU SUDAH PUNYA HASIL",
    saved_desc:
      "Hasil terakhirmu disimpan di penyimpanan lokal browser ini, bukan di server. Bisa hilang kalau data situs dibersihkan atau browser membuang cache. Unduh kartu hasilnya kalau mau disimpan permanen.",
    saved_retake: "ULANGI TES",
    saved_retake_hint: "Mengulang tes akan menghapus hasil lama di perangkat ini.",
    retake_eyebrow: "KONFIRMASI",
    retake_title: "INI AKAN MENGHAPUS HASIL LAMAMU",
    retake_desc:
      "Mengulang tes akan menghapus hasil yang tersimpan di penyimpanan lokal browser ini. Setelah dihapus, kamu akan memilih durasi tes baru seperti saat pertama kali. Tindakan ini tidak bisa dibatalkan.",
    retake_confirm: "HAPUS & TES ULANG",
    retake_cancel: "BATAL",
    leave_eyebrow: "KELUAR DARI SESI",
    leave_title: "KEMBALI KE BERANDA?",
    leave_desc:
      "Jawaban yang sudah kamu isi di sesi ini akan dihapus dan tes dimulai lagi dari soal pertama. Tindakan ini tidak bisa dibatalkan.",
    leave_confirm: "KELUAR & HAPUS",
    leave_cancel: "TETAP DI SINI",
    saved_banner: "LIHAT HASIL TERAKHIR →",
    sub_mode_quick: "SESI KILAT",
    sub_mode_deep: "ANALISIS MENDALAM",
    sub_result_quick: "HASIL SESI KILAT",
    sub_result_deep: "HASIL ANALISIS MENDALAM",
    sub_unit_items: "SOAL",
    toast_deep_title: "ANALISIS MENDALAM SIAP",
    toast_deep_body: "140 butir IPIP sudah dimuat di browser ini.",
  },
  en: {
    header_sub: "BIG FIVE PERSONALITY MAP",
    nav_home: "HOME",
    hero_title: "OCEAN",
    hero_badge: "IPIP PERSONALITY TEST",
    hero_desc:
      "The IPIP instrument measures five personality dimensions in minutes, scored on your device.",
    cta_choose: "CHOOSE TEST DURATION ↓",
    roster_eyebrow: "5 PERSONALITY DIMENSIONS",
    roster_title: "KNOW YOUR CORE TENDENCIES",
    roster_sub:
      "Each card represents one Big Five dimension and the psychological traits measured in the test.",
    sci_eyebrow: "IPIP STANDARD",
    sci_title: "BUILT ON IPIP ITEMS",
    sci_desc:
      "The items come from IPIP, an item pool used widely in personality research.",
    sci_row1_k: "METHOD",
    sci_row1_v: "IPIP · 5 DIMENSIONS",
    sci_row2_k: "STORAGE",
    sci_row2_v: "100% LOCAL",
    the_label: "THE",
    proto_1_meta_l: "5 MIN",
    proto_1_meta_r: "40 ITEMS",
    proto_1_title: "QUICK SESSION",
    proto_1_desc:
      "Ideal for a quick read on your dominant traits in five minutes.",
    proto_1_cta: "START QUICK SESSION →",
    proto_2_meta_l: "15 MIN",
    proto_2_meta_r: "140 ITEMS",
    proto_2_title: "DEEP ANALYSIS",
    proto_2_desc:
      "Trace the five dimensions in depth and see how your traits shape daily behavior.",
    proto_2_cta: "START DEEP ANALYSIS →",
    prompt_label: "HOW ACCURATELY DOES THIS STATEMENT DESCRIBE YOU?",
    opt_1: "Strongly Disagree",
    opt_2: "Disagree",
    opt_3: "Neutral",
    opt_4: "Agree",
    opt_5: "Strongly Agree",
    shortcut_hint: "KEYBOARD SHORTCUT: PRESS KEYS 1–5 TO ANSWER",
    btn_prev: "PREVIOUS",
    btn_next: "NEXT",
    btn_see_result: "VIEW SUMMARY",
    done_eyebrow_quick: "QUICK SESSION COMPLETE",
    done_eyebrow_deep: "DEEP ANALYSIS COMPLETE",
    done_title: "OCEAN SCORE SUMMARY",
    done_desc_quick:
      "You answered 40 statements. They were scored on this device, and this is the first read on your Big Five profile.",
    done_desc_deep:
      "You answered 140 statements. They were scored on this device, and this is your Big Five profile.",
    btn_retake: "RETAKE TEST",
    btn_finish: "VIEW FULL RESULT →",
    res_eyebrow_quick: "DOMINANT PROFILE · QUICK SESSION",
    res_eyebrow_deep: "DOMINANT PROFILE · DEEP ANALYSIS",
    metric_intensity: "SCORE INTENSITY",
    metric_part: "DOMINANT SHARE",
    card_caption_l: "HIGHEST SCORE",
    ref_eyebrow: "BEHAVIORAL PATTERNS",
    ref_title: "HOW YOUR DOMINANT TRAIT SHOWS UP",
    r1_k: "FIRST IMPRESSION",
    r1_sub: "The first thing others notice about you.",
    r2_k: "CORE STRENGTH",
    r2_sub: "The main strength behind how you decide.",
    r3_k: "WATCH-OUTS",
    r3_sub: "Tendencies to balance when pressure or stakes rise.",
    r4_k: "DAILY HABITS",
    r4_sub: "Subtle habits that show up in your day-to-day routine.",
    bd_eyebrow: "SCORE INTENSITY PER DIMENSION",
    bd_title: "FIVE-DIMENSION SPECTRUM",
    bd_scale: "0–100% SCORE SCALE",
    mix_eyebrow: "FULL COMPOSITION",
    mix_title: "YOUR PERSONALITY COMPOSITION",
    mix_desc:
      "No single trait defines you alone. All five dimensions interact to shape how you respond. The numbers below are each dimension's share of the whole (100% total), not raw scores.",
    btn_retake_quick: "RETAKE QUICK SESSION",
    btn_retake_deep: "RETAKE DEEP ANALYSIS",
    btn_home: "BACK TO HOME →",
    btn_download_story: "DOWNLOAD RESULT CARD",
    modal_eyebrow: "RESULT CARD PREVIEW",
    modal_title: "READY TO SHARE",
    modal_close: "CLOSE",
    modal_save: "SAVE IMAGE",
    modal_saved: "SAVED · READY TO POST",
    footer_brand: "OCEAN · IPIP INSTRUMENT",
    need_answer: "PICK ONE ANSWER TO CONTINUE",
    saved_eyebrow: "SAVED RESULT",
    saved_title: "YOU ALREADY HAVE A RESULT",
    saved_desc:
      "Your last result lives in this browser's local storage, not on a server. It can disappear if site data is cleared or the browser evicts it. Download the result card if you want to keep it.",
    saved_retake: "RETAKE TEST",
    saved_retake_hint: "Retaking deletes the old result on this device.",
    retake_eyebrow: "CONFIRM",
    retake_title: "THIS WILL DELETE YOUR SAVED RESULT",
    retake_desc:
      "Retaking will delete the result saved in this browser's local storage. Once deleted, you will pick a test length again, just like the first time. This cannot be undone.",
    retake_confirm: "DELETE & RETAKE",
    retake_cancel: "CANCEL",
    leave_eyebrow: "LEAVE SESSION",
    leave_title: "BACK TO HOME?",
    leave_desc:
      "The answers you have given in this session will be deleted and the test will start again from the first question. This cannot be undone.",
    leave_confirm: "LEAVE & DISCARD",
    leave_cancel: "STAY HERE",
    saved_banner: "VIEW LAST RESULT →",
    sub_mode_quick: "QUICK SESSION",
    sub_mode_deep: "DEEP ANALYSIS",
    sub_result_quick: "QUICK SESSION RESULT",
    sub_result_deep: "DEEP ANALYSIS RESULT",
    sub_unit_items: "ITEMS",
    toast_deep_title: "DEEP ANALYSIS READY",
    toast_deep_body: "All 140 IPIP items are loaded in this browser.",
  },
} as const;

export type TraitScores = Record<TraitKey, number>;

export function computeTraitScores(
  questions: QuestionItem[],
  answers: (number | null)[]
): TraitScores {
  const totals: Record<TraitKey, number[]> = { O: [], C: [], E: [], A: [], N: [] };

  questions.forEach((q, idx) => {
    const raw = answers[idx];
    if (typeof raw !== "number") return;
    totals[q.t].push(q.r ? 6 - raw : raw);
  });

  const computed = {} as TraitScores;
  (Object.keys(TRAITS) as TraitKey[]).forEach((key) => {
    const arr = totals[key];
    const avg = arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 3;
    computed[key] = Math.round(((avg - 1) / 4) * 100);
  });

  return computed;
}

/**
 * Percent share per trait, allocated so the five values always add up to 100.
 */
export function computeProfileParts(scores: TraitScores): {
  parts: TraitScores;
  domKey: TraitKey;
} {
  const keys: TraitKey[] = ["O", "C", "E", "A", "N"];
  const weights = keys.map((k) => Math.max(scores[k], 1));
  const total = weights.reduce((a, b) => a + b, 0);

  const floors = weights.map((w) => Math.floor((w / total) * 100));
  const remaining = 100 - floors.reduce((a, b) => a + b, 0);

  const order = weights
    .map((w, i) => ({ i, remainder: (w / total) * 100 - floors[i] }))
    .sort((a, b) => b.remainder - a.remainder);

  const parts = {} as TraitScores;
  keys.forEach((k, i) => {
    parts[k] = floors[i];
  });
  for (let n = 0; n < remaining; n += 1) {
    parts[keys[order[n].i]] += 1;
  }

  let domKey: TraitKey = keys[0];
  keys.forEach((k) => {
    if (scores[k] > scores[domKey]) domKey = k;
  });

  return { parts, domKey };
}
