/* ============================================================
   Supabase jadvallaridagi qatorlar (`supabase/schema.sql` ga mos)
   ============================================================ */

/** Barcha jadvallarda bor umumiy maydonlar. */
export type BaseRow = {
  id: string;
  published: boolean;
  created_at: string;
  updated_at: string;
};

/** Loyiha fayllaridan ko'chirilgan yozuvlarda bo'ladigan maydonlar. */
export type SeededRow = {
  /** Asl id ("n0", "b12"); admin panelida qo'shilganda `null` */
  slug: string | null;
  /** Ro'yxatdagi tartib */
  sort_order: number;
};

/** `public.grammar` */
export type GrammarRow = BaseRow & SeededRow & {
  /** A1 | A2 | B1 | B2 */
  level: string;
  /** Turkum kodi, masalan `조사` */
  category: string;
  /** Grammatika shakli — sarlavha, masalan `이/가` */
  form: string;
  /** Bog'liq shakllar */
  variants: string;
  /** Daraja yorlig'i (초급 / 중급 ...) */
  badge: string;
  /** Ma'nosi va qo'llanishi */
  meaning: string;
  /** O'zbekcha muqobili */
  uz: string;
  /** `[[koreyscha, o'zbekcha], ...]` */
  examples: [string, string][];
  /** `[[qoida, [jadval katakchalari]], ...]` */
  rules: [string, string[]?, string?][];
  /** `[[[kr, uz], [kr, uz]], ...]` — har biri bitta dialog */
  dialogs: [string, string][][];
};

/** `public.vocabulary` */
export type VocabRow = BaseRow & SeededRow & {
  kr: string;
  uz: string;
  /** Talaffuz (lotin) */
  pr: string;
  /** Guruh, masalan `Salomlashuv` */
  group_name: string;
  level: string;
  /** Emoji yoki belgi; bo'sh bo'lsa avtomatik tanlanadi */
  image: string;
};

/** `public.quiz_questions` */
export type QuizRow = BaseRow & {
  question: string;
  answer: string;
  /** Noto'g'ri variantlar */
  wrong: string[];
  level: string;
};

/** Admin huquqi bor foydalanuvchilar. */
export type AdminRow = {
  user_id: string;
  email: string | null;
  created_at: string;
};

/** Admin panelidagi istalgan jadval qatori. */
export type AnyRow = Record<string, unknown> & { id: string };
