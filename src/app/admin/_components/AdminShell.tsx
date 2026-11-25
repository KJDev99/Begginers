"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { RESOURCES } from "../_lib/resources";
import { useAdmin } from "../_lib/useAdmin";
import { SetupNotice } from "./SetupNotice";

const NAV = [
  {
    href: "/admin",
    label: "Boshqaruv",
    icon: LayoutDashboard,
    accent: "var(--color-cyan)",
  },
  ...RESOURCES.map((r) => ({
    href: `/admin/${r.key}`,
    label: r.nav,
    icon: r.icon,
    accent: r.accent,
  })),
];

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-purple to-cyan text-[15px] font-black text-ink">
        한
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] leading-tight font-extrabold">
          HANGUK
        </span>
        <span className="block text-[10.5px] font-bold tracking-[1.3px] text-muted">
          ADMIN
        </span>
      </span>
    </Link>
  );
}

function NavLinks({ vertical }: { vertical?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        vertical
          ? "flex flex-col gap-1"
          : "flex gap-1.5 overflow-x-auto pb-0.5",
      )}
    >
      {NAV.map((n) => {
        const Icon = n.icon;
        const active =
          n.href === "/admin" ? pathname === "/admin" : pathname === n.href;
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors",
              active
                ? "bg-hover text-text"
                : "text-muted hover:bg-hover hover:text-text",
            )}
          >
            <Icon
              className="size-4 shrink-0"
              strokeWidth={2.4}
              style={{ color: active ? n.accent : undefined }}
            />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Ruxsat yo'q yoki yuklanmoqda holatlari. */
function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md text-center">{children}</div>
    </div>
  );
}

/**
 * Admin bo'limining tashqi ko'rinishi: menyu, huquq tekshiruvi va
 * Supabase ulanmaganida — sozlash ko'rsatmasi.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { configured, loading, email, isAdmin, signOut } = useAdmin();
  const pathname = usePathname();

  // Kirish sahifasi qo'riqlanmaydi — aks holda hech kim kira olmaydi.
  if (pathname === "/admin/login") return <>{children}</>;

  if (!configured) {
    return (
      <div className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-7">
        <div className="mb-7 flex items-center justify-between gap-4">
          <Brand />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-muted hover:text-text"
          >
            <ArrowLeft className="size-4" strokeWidth={2.5} />
            Saytga qaytish
          </Link>
        </div>
        <SetupNotice />
      </div>
    );
  }

  if (loading) {
    return (
      <Centered>
        <div className="skeleton mx-auto h-11 w-11 rounded-2xl" />
        <p className="mt-4 text-sm text-muted">Tekshirilmoqda…</p>
      </Centered>
    );
  }

  if (!isAdmin) {
    return (
      <Centered>
        <ShieldAlert
          className="mx-auto size-10 text-pink"
          strokeWidth={2.2}
          aria-hidden
        />
        <h2 className="mt-4 text-[20px] font-extrabold">Ruxsat yo‘q</h2>
        <p className="mt-2 text-sm text-muted">
          {email
            ? `${email} hisobi admin emas. Supabase’da schema.sql ishga tushirilganini va shu foydalanuvchi admins jadvalida borligini tekshiring.`
            : "Avval tizimga kiring."}
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Button onClick={() => void signOut()} variant="soft">
            <LogOut className="size-4" strokeWidth={2.4} />
            Chiqish
          </Button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel2 px-4 py-2.5 text-sm font-bold hover:bg-hover"
          >
            Saytga qaytish
          </Link>
        </div>
      </Centered>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[232px_minmax(0,1fr)]">
      {/* ---------- Yon menyu (keng ekran) ---------- */}
      <aside className="hidden border-r border-line bg-panel lg:flex lg:flex-col">
        <div className="border-b border-line px-4 py-5">
          <Brand />
        </div>
        <div className="flex-1 p-3">
          <NavLinks vertical />
        </div>
        <div className="border-t border-line p-3">
          <p
            className="mb-2 truncate px-2 text-[11.5px] font-bold text-muted"
            title={email ?? ""}
          >
            <ShieldCheck
              className="mr-1.5 inline size-3.5 text-green"
              strokeWidth={2.6}
            />
            {email}
          </p>
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-bold text-muted transition-colors hover:bg-hover hover:text-text"
          >
            <ArrowLeft className="size-4" strokeWidth={2.4} />
            Saytga qaytish
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-bold text-muted transition-colors hover:bg-hover hover:text-pink"
          >
            <LogOut className="size-4" strokeWidth={2.4} />
            Chiqish
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* ---------- Tepa panel (kichik ekran) ---------- */}
        <header className="border-b border-line bg-panel px-4 py-3 lg:hidden">
          <div className="mb-3 flex items-center justify-between gap-3">
            <Brand />
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Chiqish"
              className="grid size-9 place-items-center rounded-xl border border-line text-muted hover:text-pink"
            >
              <LogOut className="size-4" strokeWidth={2.4} />
            </button>
          </div>
          <NavLinks />
        </header>

        <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-6 sm:px-7 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
