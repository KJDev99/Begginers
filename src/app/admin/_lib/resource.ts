import type { LucideIcon } from "lucide-react";

import type { AnyRow } from "@/lib/supabase/types";

/* ============================================================
   Admin paneli bo'limlarining umumiy tavsifi.

   Yangi bo'lim qo'shish uchun `resources.ts` ga bitta
   `ResourceConfig` yozish kifoya — forma, ro'yxat, qidiruv,
   tahrirlash va o'chirish o'zi ishlab ketadi.
   ============================================================ */

/** Maydon turlari. */
export type FieldKind =
  /** Bir qatorli matn */
  | "text"
  /** Ko'p qatorli matn */
  | "textarea"
  /** Ro'yxatdan tanlash */
  | "select"
  /** `koreyscha | o'zbekcha` juftliklari — har qatorda bittasi */
  | "pairs"
  /** Vergul bilan ajratilgan ro'yxat */
  | "list"
  /** `qoida :: katak1 | katak2` qatorlari */
  | "rules"
  /** Dialoglar: bo'sh qator bilan ajratilgan bloklar, har qatorda `kr | uz` */
  | "dialogs"
  /** Ha/yo'q */
  | "switch";

export type FieldDef = {
  /** Jadvaldagi ustun nomi */
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  /** Koreys shrifti qo'llanadi */
  ko?: boolean;
  placeholder?: string;
  hint?: string;
  /** `select` uchun variantlar */
  options?: readonly string[];
  rows?: number;
  /** `list`, `pairs` kabi maydonlar uchun eng kam element soni */
  minItems?: number;
  /** Keng ekranda yarim ustun egallaydi */
  half?: boolean;
};

export type ColumnDef = {
  label: string;
  /** Qatordan ko'rsatiladigan matnni oladi */
  get: (row: AnyRow) => string;
  ko?: boolean;
  /** Mobil ekranda yashiriladi */
  secondary?: boolean;
};

export type ResourceConfig = {
  /** URL bo'lagi: `/admin/<key>` */
  key: string;
  /** Supabase jadvali */
  table: string;
  /** Yon menyudagi nom */
  nav: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  /** Urg'u rangi (CSS o'zgaruvchisi) */
  accent: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  /** Qidiruvda tekshiriladigan ustunlar */
  searchFields: string[];
  /** Ro'yxat tartibi */
  orderBy: string;
  orderAsc?: boolean;
  /**
   * Tartib raqami saqlanadigan ustun. Ko'rsatilsa, yangi yozuv eng
   * oxirgi raqamdan keyin qo'yiladi — shunda admin ro'yxati saytdagi
   * tartib bilan bir xil bo'ladi.
   */
  sortField?: string;
  /** Daraja bo'yicha filtr ustuni (bo'lsa) */
  levelField?: string;
  /** Ko'p materialni bir vaqtda kiritish */
  bulk?: BulkImport;
};

export type BulkImport = {
  label: string;
  placeholder: string;
  hint: string;
  /** Bitta qatorni jadval qatoriga aylantiradi; yaroqsiz bo'lsa `null` */
  parse: (line: string) => Record<string, unknown> | null;
};

/* ---------- Maydon qiymatlarini matnga va orqaga o'tkazish ---------- */

const splitLines = (v: string): string[] =>
  v
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

const cells = (v: string): string[] => v.split("|").map((x) => x.trim());

/** Formadagi matnni ma'lumotlar bazasidagi qiymatga aylantiradi. */
export function encodeField(kind: FieldKind, raw: string | boolean): unknown {
  if (kind === "switch") return Boolean(raw);
  const v = String(raw ?? "");

  switch (kind) {
    case "pairs":
      return splitLines(v)
        .map(cells)
        .filter((a) => a[0])
        .map((a) => [a[0], a[1] ?? ""]);

    case "list":
      return v
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

    case "rules":
      return splitLines(v).map((line) => {
        const [head, tail] = line.split("::");
        const title = (head ?? "").trim();
        const list = tail ? cells(tail).filter(Boolean) : [];
        return [title, list];
      });

    case "dialogs":
      return v
        .split(/\n\s*\n/)
        .map((block) =>
          splitLines(block)
            .map(cells)
            .filter((a) => a[0])
            .map((a) => [a[0], a[1] ?? ""]),
        )
        .filter((d) => d.length);

    default:
      return v.trim();
  }
}

/** Ma'lumotlar bazasidagi qiymatni forma maydoni uchun matnga aylantiradi. */
export function decodeField(
  kind: FieldKind,
  value: unknown,
): string | boolean {
  if (kind === "switch") return value !== false;
  if (value == null) return "";

  switch (kind) {
    case "pairs":
      return Array.isArray(value)
        ? value
            .map((p) => (Array.isArray(p) ? `${p[0] ?? ""} | ${p[1] ?? ""}` : ""))
            .join("\n")
        : "";

    case "list":
      return Array.isArray(value) ? value.join(", ") : "";

    case "rules":
      return Array.isArray(value)
        ? value
            .map((r) => {
              if (!Array.isArray(r)) return "";
              const list = Array.isArray(r[1]) ? (r[1] as string[]) : [];
              return list.length
                ? `${r[0]} :: ${list.join(" | ")}`
                : String(r[0] ?? "");
            })
            .filter(Boolean)
            .join("\n")
        : "";

    case "dialogs":
      return Array.isArray(value)
        ? value
            .map((d) =>
              Array.isArray(d)
                ? d
                    .map((p) =>
                      Array.isArray(p) ? `${p[0] ?? ""} | ${p[1] ?? ""}` : "",
                    )
                    .join("\n")
                : "",
            )
            .filter(Boolean)
            .join("\n\n")
        : "";

    default:
      return String(value);
  }
}

/** Bo'sh forma qiymatlari. */
export function emptyValues(fields: FieldDef[]): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {};
  for (const f of fields) {
    out[f.name] =
      f.kind === "switch" ? true : f.kind === "select" ? (f.options?.[0] ?? "") : "";
  }
  return out;
}

/** Jadval qatorini forma qiymatlariga aylantiradi. */
export function rowToValues(
  fields: FieldDef[],
  row: AnyRow,
): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {};
  for (const f of fields) out[f.name] = decodeField(f.kind, row[f.name]);
  return out;
}

/** Forma qiymatlarini saqlanadigan qatorga aylantiradi. */
export function valuesToRow(
  fields: FieldDef[],
  values: Record<string, string | boolean>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.name] = encodeField(f.kind, values[f.name]);
  return out;
}
