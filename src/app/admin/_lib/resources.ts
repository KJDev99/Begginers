import { BookOpen, Library, Target } from "lucide-react";

import type { AnyRow } from "@/lib/supabase/types";
import type { ResourceConfig } from "./resource";

const LEVELS = ["A1", "A2", "B1", "B2"] as const;

type Level = (typeof LEVELS)[number];

const level = (v: string | undefined): string =>
  LEVELS.includes(v as Level) ? (v as Level) : "A1";

const str = (row: AnyRow, key: string): string => {
  const v = row[key];
  return v == null ? "" : String(v);
};

const len = (row: AnyRow, key: string): string => {
  const v = row[key];
  return Array.isArray(v) ? String(v.length) : "0";
};

/* ---------- Grammatika ---------- */

const grammar: ResourceConfig = {
  key: "grammar",
  table: "grammar",
  nav: "Grammatika",
  title: "Grammatika mavzulari",
  subtitle:
    "Mavzu nomi, ma’nosi va misollarini kiriting — sayt darhol ko‘rsatadi.",
  icon: BookOpen,
  accent: "var(--color-purple)",
  orderBy: "sort_order",
  orderAsc: true,
  sortField: "sort_order",
  levelField: "level",
  searchFields: ["form", "variants", "meaning", "uz", "category"],
  fields: [
    {
      name: "form",
      label: "Shakl (sarlavha)",
      kind: "text",
      required: true,
      ko: true,
      placeholder: "~고 싶다",
      half: true,
    },
    {
      name: "level",
      label: "Daraja",
      kind: "select",
      options: LEVELS,
      half: true,
    },
    {
      name: "category",
      label: "Turkum",
      kind: "text",
      placeholder: "연결어미",
      ko: true,
      half: true,
    },
    {
      name: "variants",
      label: "Bog‘liq shakllar",
      kind: "text",
      placeholder: "~고 싶어요 / ~고 싶었다",
      ko: true,
      half: true,
    },
    {
      name: "meaning",
      label: "Ma’nosi va qo‘llanishi",
      kind: "textarea",
      required: true,
      rows: 4,
      hint: "Oddiy matn yoki <b>qalin</b> kabi sodda HTML yozish mumkin.",
    },
    {
      name: "uz",
      label: "O‘zbekcha muqobili",
      kind: "textarea",
      rows: 2,
      placeholder: "…moqchiman, …gim kelyapti",
    },
    {
      name: "badge",
      label: "Daraja yorlig‘i",
      kind: "text",
      placeholder: "초급",
      ko: true,
      half: true,
    },
    {
      name: "examples",
      label: "Misollar",
      kind: "pairs",
      rows: 5,
      ko: true,
      placeholder: "저는 한국에 가고 싶어요 | Men Koreyaga bormoqchiman",
      hint: "Har qatorda bittasi: koreyscha | o‘zbekcha",
    },
    {
      name: "rules",
      label: "Qo‘shilish qoidalari",
      kind: "rules",
      rows: 4,
      ko: true,
      placeholder:
        "Fe’l o‘zagi + 고 싶다 :: 가다 → 가고 싶다 | 먹다 → 먹고 싶다",
      hint: "Har qatorda: qoida :: misol1 | misol2 (misollar shart emas)",
    },
    {
      name: "dialogs",
      label: "Dialoglar",
      kind: "dialogs",
      rows: 6,
      ko: true,
      placeholder:
        "어디에 가고 싶어요? | Qayerga bormoqchisiz?\n바다에 가고 싶어요 | Dengizga bormoqchiman",
      hint: "Har qatorda kr | uz. Bo‘sh qator — yangi dialog boshlanadi.",
    },
    { name: "published", label: "Saytda ko‘rinadi", kind: "switch" },
  ],
  columns: [
    { label: "Shakl", get: (r) => str(r, "form"), ko: true },
    { label: "Daraja", get: (r) => str(r, "level") },
    {
      label: "Turkum",
      get: (r) => str(r, "category"),
      ko: true,
      secondary: true,
    },
    { label: "Misol", get: (r) => len(r, "examples"), secondary: true },
  ],
};

/* ---------- Lug'at ---------- */

const vocabulary: ResourceConfig = {
  key: "vocabulary",
  table: "vocabulary",
  nav: "Lug‘at",
  title: "Lug‘at so‘zlari",
  subtitle: "So‘z, tarjimasi va guruhini kiriting. Rasm — emoji bilan.",
  icon: Library,
  accent: "var(--color-pink)",
  orderBy: "sort_order",
  orderAsc: true,
  sortField: "sort_order",
  levelField: "level",
  searchFields: ["kr", "uz", "pr", "group_name"],
  fields: [
    {
      name: "kr",
      label: "Koreyscha",
      kind: "text",
      required: true,
      ko: true,
      placeholder: "학교",
      half: true,
    },
    {
      name: "uz",
      label: "O‘zbekcha",
      kind: "text",
      required: true,
      placeholder: "maktab",
      half: true,
    },
    {
      name: "pr",
      label: "Talaffuz (lotin)",
      kind: "text",
      placeholder: "hakkyo",
      half: true,
    },
    {
      name: "group_name",
      label: "Guruh",
      kind: "text",
      placeholder: "Ta’lim",
      half: true,
    },
    {
      name: "level",
      label: "Daraja",
      kind: "select",
      options: LEVELS,
      half: true,
    },
    {
      name: "image",
      label: "Emoji",
      kind: "text",
      placeholder: "🏫",
      hint: "Bo‘sh qoldirsangiz guruh bo‘yicha avtomatik tanlanadi.",
      half: true,
    },
    { name: "published", label: "Saytda ko‘rinadi", kind: "switch" },
  ],
  columns: [
    { label: "Koreyscha", get: (r) => str(r, "kr"), ko: true },
    { label: "O‘zbekcha", get: (r) => str(r, "uz") },
    { label: "Guruh", get: (r) => str(r, "group_name"), secondary: true },
    { label: "Daraja", get: (r) => str(r, "level"), secondary: true },
  ],
  bulk: {
    label: "Ko‘p so‘zni bir vaqtda qo‘shish",
    placeholder:
      "학교 | maktab | hakkyo | Ta’lim | A1\n선생님 | o‘qituvchi | seonsaengnim | Ta’lim | A1",
    hint: "Har qatorda: koreyscha | o‘zbekcha | talaffuz | guruh | daraja",
    parse: (line) => {
      const c = line.split("|").map((x) => x.trim());
      if (!c[0] || !c[1]) return null;
      return {
        kr: c[0],
        uz: c[1],
        pr: c[2] ?? "",
        group_name: c[3] || "Boshqa",
        level: level(c[4]),
        published: true,
      };
    },
  },
};

/* ---------- Test savollari ---------- */

const quiz: ResourceConfig = {
  key: "quiz",
  table: "quiz_questions",
  nav: "Testlar",
  title: "Test savollari",
  subtitle: "Savol, to‘g‘ri javob va noto‘g‘ri variantlarni kiriting.",
  icon: Target,
  accent: "var(--color-green)",
  orderBy: "created_at",
  levelField: "level",
  searchFields: ["question", "answer"],
  fields: [
    {
      name: "question",
      label: "Savol",
      kind: "textarea",
      required: true,
      rows: 2,
      placeholder: "“학교” so‘zi nima degani?",
      ko: true,
    },
    {
      name: "answer",
      label: "To‘g‘ri javob",
      kind: "text",
      required: true,
      placeholder: "maktab",
      half: true,
    },
    {
      name: "level",
      label: "Daraja",
      kind: "select",
      options: LEVELS,
      half: true,
    },
    {
      name: "wrong",
      label: "Noto‘g‘ri variantlar",
      kind: "list",
      required: true,
      minItems: 2,
      placeholder: "kitob, daftar, qalam",
      hint: "Vergul bilan ajratilgan, kamida 2 ta.",
    },
    { name: "published", label: "Saytda ko‘rinadi", kind: "switch" },
  ],
  columns: [
    { label: "Savol", get: (r) => str(r, "question"), ko: true },
    { label: "Javob", get: (r) => str(r, "answer") },
    { label: "Variant", get: (r) => len(r, "wrong"), secondary: true },
    { label: "Daraja", get: (r) => str(r, "level"), secondary: true },
  ],
  bulk: {
    label: "Ko‘p savolni bir vaqtda qo‘shish",
    placeholder:
      "“학교” nima degani? | maktab | kitob, daftar, qalam | A1\n“물” nima degani? | suv | non, sut, choy | A1",
    hint: "Har qatorda: savol | javob | noto‘g‘ri variantlar (vergul bilan) | daraja",
    parse: (line) => {
      const c = line.split("|").map((x) => x.trim());
      const wrong = (c[2] ?? "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      if (!c[0] || !c[1] || wrong.length < 2) return null;
      return {
        question: c[0],
        answer: c[1],
        wrong: wrong.slice(0, 3),
        level: level(c[3]),
        published: true,
      };
    },
  },
};

/** Admin panelidagi barcha bo'limlar. */
export const RESOURCES: ResourceConfig[] = [grammar, vocabulary, quiz];

export const findResource = (key: string): ResourceConfig | undefined =>
  RESOURCES.find((r) => r.key === key);
