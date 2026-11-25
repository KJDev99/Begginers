import type { SupabaseClient } from "@supabase/supabase-js";

import type { CustomQuiz, Grammar, VocabWord } from "@/data/types";
import { wordEmoji } from "@/data/vocab-emoji";
import type { GrammarRow, QuizRow, VocabRow } from "./types";

/** Supabase'dan kelgan materiallar to'plami. */
export type RemoteContent = {
  grammar: Grammar[];
  vocab: VocabWord[];
  quiz: CustomQuiz[];
};

export const EMPTY_CONTENT: RemoteContent = {
  grammar: [],
  vocab: [],
  quiz: [],
};

/** Massiv bo'lmagan qiymatni bo'sh massivga aylantiradi (jsonb himoyasi). */
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/* ---------- Jadval qatori → ilova tipi ---------- */

export function toGrammar(r: GrammarRow): Grammar {
  return {
    id: r.id,
    l: r.level || "A1",
    c: r.category || "",
    f: r.form,
    v: r.variants || "",
    i: r.badge || "",
    m: r.meaning || "",
    u: r.uz || "",
    d: arr(r.dialogs),
    e: arr(r.examples),
    r: arr(r.rules),
  };
}

export function toVocab(r: VocabRow): VocabWord {
  const group = r.group_name || "Boshqa";
  return {
    id: r.id,
    kr: r.kr,
    uz: r.uz,
    pr: r.pr || "",
    g: group,
    l: r.level || "A1",
    im: r.image || wordEmoji(r.kr, group),
  };
}

export function toQuiz(r: QuizRow): CustomQuiz {
  return { q: r.question, a: r.answer, w: arr<string>(r.wrong).slice(0, 3) };
}

/* ---------- O'qish ---------- */

/** Faqat e'lon qilingan (published) materiallarni oladi. */
export async function fetchRemoteContent(
  sb: SupabaseClient | null,
): Promise<RemoteContent> {
  if (!sb) return EMPTY_CONTENT;

  const pub = (table: string, order: string) =>
    sb.from(table).select("*").eq("published", true).order(order);

  const [g, v, q] = await Promise.all([
    pub("grammar", "form"),
    pub("vocabulary", "created_at"),
    pub("quiz_questions", "created_at"),
  ]);

  return {
    grammar: (g.data ?? []).map((row) => toGrammar(row as GrammarRow)),
    vocab: (v.data ?? []).map((row) => toVocab(row as VocabRow)),
    quiz: (q.data ?? []).map((row) => toQuiz(row as QuizRow)),
  };
}

/** Supabase'dagi yozuvlarning `id` si — uuid. */
export const isRemoteId = (id: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/** Bitta grammatikani `id` bo'yicha oladi (metadata uchun). */
export async function fetchRemoteGrammar(
  sb: SupabaseClient | null,
  id: string,
): Promise<Grammar | null> {
  if (!sb || !isRemoteId(id)) return null;
  const { data } = await sb
    .from("grammar")
    .select("*")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  return data ? toGrammar(data as GrammarRow) : null;
}
