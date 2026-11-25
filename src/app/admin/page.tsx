"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, Plus } from "lucide-react";

import { supabaseBrowser } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";
import { RESOURCES } from "./_lib/resources";

type Counts = { total: number; hidden: number };

/** Har bir bo'lim uchun jami va yashirilgan materiallar soni. */
function useCounts() {
  const [counts, setCounts] = useState<Record<string, Counts> | null>(null);

  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) return;

    let alive = true;

    const run = async () => {
      const entries = await Promise.all(
        RESOURCES.map(async (r) => {
          const all = await sb
            .from(r.table)
            .select("*", { count: "exact", head: true });
          const hidden = await sb
            .from(r.table)
            .select("*", { count: "exact", head: true })
            .eq("published", false);

          return [
            r.key,
            { total: all.count ?? 0, hidden: hidden.count ?? 0 },
          ] as const;
        }),
      );

      if (alive) setCounts(Object.fromEntries(entries));
    };

    void run();
    return () => {
      alive = false;
    };
  }, []);

  return counts;
}

export default function AdminDashboardPage() {
  const counts = useCounts();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-[22px] leading-tight font-extrabold tracking-tight sm:text-[26px]">
          Boshqaruv paneli
        </h1>
        <p className="mt-1.5 text-sm text-muted sm:text-[15px]">
          Bu yerdan qo‘shilgan material saytda darhol ko‘rinadi — qayta
          joylashtirish shart emas.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RESOURCES.map((r) => {
          const Icon = r.icon;
          const c = counts?.[r.key];
          return (
            <div
              key={r.key}
              className="flex flex-col rounded-2xl border border-line bg-panel p-5"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-panel2"
                  style={{ color: r.accent }}
                >
                  <Icon className="size-5" strokeWidth={2.4} />
                </span>
                {c ? (
                  <p className="text-right">
                    <span className="block text-[26px] leading-none font-extrabold tabular-nums">
                      {c.total}
                    </span>
                    <span className="mt-1 block text-[10.5px] font-bold text-muted">
                      JAMI
                    </span>
                  </p>
                ) : (
                  <div className="skeleton h-9 w-12 rounded-lg" aria-hidden />
                )}
              </div>

              <h2 className="text-[15.5px] font-extrabold">{r.nav}</h2>

              {c && (
                <p className="mt-1.5 flex flex-wrap gap-x-3 text-[12px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="size-3.5 text-green" strokeWidth={2.5} />
                    {c.total - c.hidden} saytda
                  </span>
                  {c.hidden > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <EyeOff className="size-3.5" strokeWidth={2.5} />
                      {c.hidden} yashirilgan
                    </span>
                  )}
                </p>
              )}

              <div className="mt-4 flex flex-1 items-end gap-2">
                <Link
                  href={`/admin/${r.key}`}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-2 rounded-xl",
                    "border border-line bg-panel2 px-3 py-2.5 text-[13px] font-bold",
                    "transition-colors hover:border-cyan/50 hover:bg-hover",
                  )}
                >
                  <Plus className="size-4" strokeWidth={2.6} />
                  Qo‘shish / tahrirlash
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------- Saytdagi bo'limlar ---------- */}
      <div className="mt-6 rounded-2xl border border-line bg-panel p-5">
        <h2 className="mb-1 text-[15px] font-extrabold">
          Qo‘shilgan material qayerda ko‘rinadi?
        </h2>
        <p className="mb-4 text-[13px] text-muted">
          Har bir bo‘lim saytning tegishli sahifasiga qo‘shiladi.
        </p>
        <ul className="space-y-2">
          {[
            { label: "Grammatika mavzulari", href: "/grammar" },
            { label: "Lug‘at va flashcard", href: "/vocabulary" },
            { label: "Testlar", href: "/quiz" },
          ].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-panel2 px-3.5 py-2.5 text-[13.5px] font-bold transition-colors hover:border-cyan/50"
              >
                {l.label}
                <ArrowRight className="size-4 shrink-0 text-muted" strokeWidth={2.4} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
