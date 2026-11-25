"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, LogIn, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { SUPABASE_READY } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";
import { Field, control } from "../_components/Form";
import { SetupNotice } from "../_components/SetupNotice";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = supabaseBrowser();
    if (!sb) return;

    setBusy(true);
    setError(null);

    const { error: err } = await sb.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (err) {
      setBusy(false);
      setError(
        err.message === "Invalid login credentials"
          ? "Email yoki parol to‘g‘ri kelmadi"
          : err.message,
      );
      return;
    }

    // Sessiya cookie'ga yozildi — middleware endi ichkariga qo'yadi.
    router.replace(next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="text-left">
      <Field label="Email" htmlFor="email">
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
          className={control}
        />
      </Field>

      <Field label="Parol" htmlFor="password">
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={control}
        />
      </Field>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-pink/40 bg-pink/10 px-3.5 py-2.5 text-[13px] font-bold text-pink">
          <TriangleAlert className="mt-px size-4 shrink-0" strokeWidth={2.5} />
          {error}
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={busy}
      >
        <LogIn className="size-4" strokeWidth={2.5} />
        {busy ? "Kirilmoqda…" : "Kirish"}
      </Button>
    </form>
  );
}

export default function AdminLoginPage() {
  if (!SUPABASE_READY) {
    return (
      <div className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-7">
        <SetupNotice />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-purple to-cyan text-[20px] font-black text-ink">
            한
          </span>
          <h1 className="mt-4 text-[22px] font-extrabold tracking-tight">
            HANGUK admin
          </h1>
          <p className="mt-1.5 text-[13.5px] text-muted">
            Material qo‘shish uchun tizimga kiring.
          </p>
        </div>

        <div className={cn("rounded-2xl border border-line bg-panel p-5 sm:p-6")}>
          <Suspense
            fallback={<div className="skeleton h-56 rounded-xl" aria-hidden />}
          >
            <LoginForm />
          </Suspense>
        </div>

        <Link
          href="/"
          className="mt-5 flex items-center justify-center gap-1.5 text-[13px] font-bold text-muted hover:text-text"
        >
          <ArrowLeft className="size-4" strokeWidth={2.5} />
          Saytga qaytish
        </Link>
      </div>
    </div>
  );
}
