"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CircleOff,
  Eye,
  EyeOff,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { AnyRow } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import {
  emptyValues,
  encodeField,
  rowToValues,
  valuesToRow,
  type FieldDef,
  type ResourceConfig,
} from "../_lib/resource";
import { Field, FieldInput, control } from "./Form";

const LEVEL_FILTERS = ["Hammasi", "A1", "A2", "B1", "B2"];

type Values = Record<string, string | boolean>;

/** Maydonni to'ldirish shartlarini tekshiradi. @returns xato matni yoki `null` */
function validate(fields: FieldDef[], values: Values): string | null {
  for (const f of fields) {
    const encoded = encodeField(f.kind, values[f.name]);

    if (f.required) {
      const empty = Array.isArray(encoded)
        ? encoded.length === 0
        : typeof encoded === "string" && encoded.trim() === "";
      if (empty) return `“${f.label}” to‘ldirilishi kerak`;
    }

    if (f.minItems && Array.isArray(encoded) && encoded.length < f.minItems) {
      return `“${f.label}” uchun kamida ${f.minItems} ta kiritish kerak`;
    }
  }
  return null;
}

/**
 * Bitta bo'lim uchun to'liq boshqaruv: ro'yxat, qidiruv, qo'shish,
 * tahrirlash, o'chirish va ko'p material kiritish.
 *
 * Bo'limga xos hech narsa bu yerda yozilmagan — hammasi `ResourceConfig` dan
 * olinadi, shuning uchun yangi bo'lim qo'shish uchun shu komponent
 * o'zgartirilmaydi.
 */
export function ResourceManager({ config }: { config: ResourceConfig }) {
  const sb = supabaseBrowser();
  const Icon = config.icon;

  const [rows, setRows] = useState<AnyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("Hammasi");

  /** `null` — forma yopiq, `"new"` — yangi, aks holda tahrirlanayotgan id. */
  const [editing, setEditing] = useState<string | null>(null);
  const [values, setValues] = useState<Values>(() => emptyValues(config.fields));
  const [saving, setSaving] = useState(false);

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");

  const [confirmId, setConfirmId] = useState<string | null>(null);

  /* ---------- O'qish ---------- */

  const load = useCallback(async () => {
    if (!sb) return;
    setLoading(true);
    const { data, error: err } = await sb
      .from(config.table)
      .select("*")
      .order(config.orderBy, { ascending: config.orderAsc ?? false })
      // Bir xil tartib raqamli yozuvlar o'rin almashib qolmasligi uchun.
      .order("created_at", { ascending: true });

    if (err) setError(err.message);
    else {
      setError(null);
      setRows((data ?? []) as AnyRow[]);
    }
    setLoading(false);
  }, [sb, config.table, config.orderBy, config.orderAsc]);

  /** Yangi yozuv ro'yxat oxiriga tushishi uchun keyingi tartib raqami. */
  const nextSortOrder = useCallback(async (): Promise<number | null> => {
    if (!sb || !config.sortField) return null;
    const { data } = await sb
      .from(config.table)
      .select(config.sortField)
      .order(config.sortField, { ascending: false })
      .limit(1)
      .maybeSingle();

    // Ustun nomi ish paytida aniqlangani uchun turini o'zimiz beramiz.
    const row = data as unknown as Record<string, unknown> | null;
    const last = row ? Number(row[config.sortField]) : 0;
    return Number.isFinite(last) ? last + 1 : 0;
  }, [sb, config.table, config.sortField]);

  useEffect(() => {
    void load();
  }, [load]);

  /* ---------- Filtrlash ---------- */

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (
        level !== "Hammasi" &&
        config.levelField &&
        String(r[config.levelField] ?? "") !== level
      ) {
        return false;
      }
      if (!q) return true;
      return config.searchFields.some((f) =>
        String(r[f] ?? "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [rows, query, level, config.levelField, config.searchFields]);

  const hiddenCount = rows.filter((r) => r.published === false).length;

  /* ---------- Yozish ---------- */

  const openNew = () => {
    setEditing("new");
    setValues(emptyValues(config.fields));
    setBulkOpen(false);
  };

  const openEdit = (row: AnyRow) => {
    setEditing(row.id);
    setValues(rowToValues(config.fields, row));
    setBulkOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setEditing(null);
    setValues(emptyValues(config.fields));
  };

  const save = async () => {
    if (!sb || !editing) return;

    const problem = validate(config.fields, values);
    if (problem) {
      toast.error(problem);
      return;
    }

    setSaving(true);
    const payload = valuesToRow(config.fields, values);

    let err;
    if (editing === "new") {
      const order = await nextSortOrder();
      if (order !== null && config.sortField) payload[config.sortField] = order;
      ({ error: err } = await sb.from(config.table).insert(payload));
    } else {
      ({ error: err } = await sb
        .from(config.table)
        .update(payload)
        .eq("id", editing));
    }

    setSaving(false);

    if (err) {
      toast.error(err.message);
      return;
    }

    toast.success(editing === "new" ? "Qo‘shildi ✓" : "Saqlandi ✓");
    closeForm();
    void load();
  };

  const remove = async (id: string) => {
    if (!sb) return;
    const { error: err } = await sb.from(config.table).delete().eq("id", id);
    setConfirmId(null);
    if (err) {
      toast.error(err.message);
      return;
    }
    toast.success("O‘chirildi");
    if (editing === id) closeForm();
    void load();
  };

  const togglePublished = async (row: AnyRow) => {
    if (!sb) return;
    const next = row.published === false;
    const { error: err } = await sb
      .from(config.table)
      .update({ published: next })
      .eq("id", row.id);

    if (err) {
      toast.error(err.message);
      return;
    }
    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, published: next } : r)),
    );
    toast.success(next ? "Saytda ko‘rinadi" : "Saytdan yashirildi");
  };

  const runBulk = async () => {
    if (!sb || !config.bulk) return;

    const lines = bulkText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = lines
      .map((l) => config.bulk!.parse(l))
      .filter((r): r is Record<string, unknown> => r !== null);

    if (!parsed.length) {
      toast.error("Hech bir qator to‘g‘ri yozilmagan");
      return;
    }

    // Qo'shilganlar ro'yxat oxirida, kiritilgan tartibda tursin.
    const start = await nextSortOrder();
    if (start !== null && config.sortField) {
      parsed.forEach((row, i) => {
        row[config.sortField!] = start + i;
      });
    }

    setSaving(true);
    const { error: err } = await sb.from(config.table).insert(parsed);
    setSaving(false);

    if (err) {
      toast.error(err.message);
      return;
    }

    const skipped = lines.length - parsed.length;
    toast.success(
      `${parsed.length} ta qo‘shildi${skipped ? ` · ${skipped} ta qator tashlab ketildi` : ""}`,
    );
    setBulkText("");
    setBulkOpen(false);
    void load();
  };

  /* ---------- Ko'rinish ---------- */

  return (
    <div>
      {/* ---------- Sarlavha ---------- */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2.5 text-[22px] leading-tight font-extrabold tracking-tight sm:text-[26px]">
            <Icon
              className="size-6 shrink-0"
              strokeWidth={2.4}
              style={{ color: config.accent }}
            />
            {config.title}
          </h1>
          <p className="mt-1.5 text-sm text-muted sm:text-[15px]">
            {config.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {config.bulk && (
            <Button
              variant="soft"
              onClick={() => {
                setBulkOpen((v) => !v);
                setEditing(null);
              }}
            >
              <Layers className="size-4" strokeWidth={2.5} />
              Ko‘p qo‘shish
            </Button>
          )}
          <Button variant="soft" onClick={() => void load()} aria-label="Yangilash">
            <RefreshCw
              className={cn("size-4", loading && "animate-spin")}
              strokeWidth={2.5}
            />
          </Button>
          <Button variant="primary" onClick={openNew}>
            <Plus className="size-4" strokeWidth={2.6} />
            Yangi qo‘shish
          </Button>
        </div>
      </div>

      {/* ---------- Hisob ---------- */}
      <div className="mb-5 grid grid-cols-3 gap-2.5">
        {[
          { label: "Jami", value: rows.length },
          { label: "Saytda", value: rows.length - hiddenCount },
          { label: "Yashirilgan", value: hiddenCount },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-line bg-panel px-3 py-2.5 text-center"
          >
            <p className="text-lg font-extrabold tabular-nums">{c.value}</p>
            <p className="text-[10.5px] font-bold text-muted">{c.label}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-pink/40 bg-pink/10 p-4 text-[13px] text-pink">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} />
          <span>
            Ma’lumot olinmadi: {error}
            <br />
            Supabase’da <code>schema.sql</code> ishga tushirilganini va
            hisobingiz <code>admins</code> jadvalida borligini tekshiring.
          </span>
        </div>
      )}

      {/* ---------- Ko'p qo'shish ---------- */}
      {bulkOpen && config.bulk && (
        <div className="mb-5 rounded-2xl border border-line bg-panel p-5">
          <Field label={config.bulk.label} hint={config.bulk.hint}>
            <textarea
              rows={7}
              value={bulkText}
              placeholder={config.bulk.placeholder}
              onChange={(e) => setBulkText(e.target.value)}
              className={cn(control, "ko resize-y leading-relaxed")}
            />
          </Field>
          <div className="flex gap-2">
            <Button
              variant="primary"
              onClick={() => void runBulk()}
              disabled={saving}
            >
              <Save className="size-4" strokeWidth={2.4} />
              {saving ? "Qo‘shilmoqda…" : "Hammasini qo‘shish"}
            </Button>
            <Button variant="ghost" onClick={() => setBulkOpen(false)}>
              Bekor qilish
            </Button>
          </div>
        </div>
      )}

      {/* ---------- Forma ---------- */}
      {editing && (
        <div className="mb-5 rounded-2xl border border-cyan/35 bg-panel p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-extrabold">
              {editing === "new" ? "Yangi material" : "Tahrirlash"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Formani yopish"
              className="grid size-8 place-items-center rounded-lg text-muted hover:bg-hover hover:text-text"
            >
              <X className="size-4" strokeWidth={2.5} />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <div className="grid gap-x-4 sm:grid-cols-2">
              {config.fields.map((f) => (
                <FieldInput
                  key={f.name}
                  field={f}
                  value={values[f.name]}
                  onChange={(next) =>
                    setValues((prev) => ({ ...prev, [f.name]: next }))
                  }
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={saving}
              >
                <Save className="size-4" strokeWidth={2.4} />
                {saving ? "Saqlanmoqda…" : "Saqlash"}
              </Button>
              <Button type="button" variant="ghost" size="lg" onClick={closeForm}>
                Bekor qilish
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ---------- Qidiruv va filtr ---------- */}
      {config.levelField && (
        <ChipRow className="mb-3">
          {LEVEL_FILTERS.map((l) => (
            <Chip key={l} active={l === level} onClick={() => setLevel(l)}>
              {l}
            </Chip>
          ))}
        </ChipRow>
      )}

      <div className="relative mb-5">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
          strokeWidth={2.4}
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Qidirish…"
          aria-label="Qidirish"
          className={cn(control, "pl-10")}
        />
      </div>

      {/* ---------- Ro'yxat ---------- */}
      {loading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      ) : !list.length ? (
        <div className="rounded-2xl border border-line bg-panel px-5 py-12 text-center">
          <CircleOff
            className="mx-auto size-8 text-muted"
            strokeWidth={2}
            aria-hidden
          />
          <p className="mt-3 text-sm font-bold">
            {rows.length ? "Shu shartga mos material yo‘q" : "Hali hech narsa qo‘shilmagan"}
          </p>
          <p className="mt-1 text-[13px] text-muted">
            {rows.length
              ? "Qidiruv yoki darajani o‘zgartirib ko‘ring."
              : "“Yangi qo‘shish” tugmasi bilan boshlang."}
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {list.map((row) => {
            const hidden = row.published === false;
            return (
              <li
                key={row.id}
                className={cn(
                  "rounded-xl border border-line bg-panel p-3.5 transition-colors sm:p-4",
                  hidden && "opacity-60",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <p
                        className={cn(
                          "min-w-0 text-[15px] font-extrabold",
                          config.columns[0].ko && "ko",
                        )}
                      >
                        {config.columns[0].get(row) || "—"}
                      </p>
                      {hidden && (
                        <span className="rounded-md bg-panel2 px-1.5 py-0.5 text-[10px] font-bold text-muted">
                          YASHIRILGAN
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12.5px] text-muted">
                      {config.columns.slice(1).map((c) => {
                        const text = c.get(row);
                        if (!text) return null;
                        return (
                          <span
                            key={c.label}
                            className={cn(
                              c.ko && "ko",
                              c.secondary && "hidden sm:inline",
                            )}
                          >
                            <span className="font-bold">{c.label}:</span> {text}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => void togglePublished(row)}
                      aria-label={hidden ? "Saytda ko‘rsatish" : "Saytdan yashirish"}
                      title={hidden ? "Saytda ko‘rsatish" : "Saytdan yashirish"}
                      className="grid size-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-cyan"
                    >
                      {hidden ? (
                        <EyeOff className="size-4" strokeWidth={2.4} />
                      ) : (
                        <Eye className="size-4" strokeWidth={2.4} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      aria-label="Tahrirlash"
                      title="Tahrirlash"
                      className="grid size-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-purple"
                    >
                      <Pencil className="size-4" strokeWidth={2.4} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(row.id)}
                      aria-label="O‘chirish"
                      title="O‘chirish"
                      className="grid size-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-pink/60 hover:text-pink"
                    >
                      <Trash2 className="size-4" strokeWidth={2.4} />
                    </button>
                  </div>
                </div>

                {confirmId === row.id && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-pink/40 bg-pink/10 px-3 py-2.5">
                    <p className="flex-1 text-[12.5px] font-bold text-pink">
                      Butunlay o‘chiriladi. Davom etamizmi?
                    </p>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => void remove(row.id)}
                    >
                      Ha, o‘chirish
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmId(null)}
                    >
                      Yo‘q
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!loading && list.length > 0 && (
        <p className="mt-4 text-center text-[11.5px] text-muted">
          {list.length} ta ko‘rsatilyapti · jami {rows.length} ta
        </p>
      )}
    </div>
  );
}
