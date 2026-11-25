"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { supabaseBrowser } from "@/lib/supabase/browser";
import { SUPABASE_READY } from "@/lib/supabase/env";

export type AdminSession = {
  /** Supabase sozlamalari kiritilganmi */
  configured: boolean;
  /** Tekshiruv tugadimi */
  loading: boolean;
  /** Tizimga kirgan foydalanuvchi email'i */
  email: string | null;
  /** `public.admins` jadvalida bormi */
  isAdmin: boolean;
  signOut: () => Promise<void>;
};

/**
 * Admin panelidagi joriy foydalanuvchini aniqlaydi.
 *
 * Huquq ikki joyda tekshiriladi: bu yerda — ko'rinish uchun, va ma'lumotlar
 * bazasidagi RLS siyosatlarida — haqiqiy himoya uchun.
 */
export function useAdmin(): AdminSession {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const sb: SupabaseClient | null = supabaseBrowser();
    if (!sb) {
      setLoading(false);
      return;
    }

    let alive = true;

    const check = async () => {
      const {
        data: { user },
      } = await sb.auth.getUser();

      if (!alive) return;
      setEmail(user?.email ?? null);

      if (!user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      const { data } = await sb.rpc("is_admin");
      if (!alive) return;
      setIsAdmin(data === true);
      setLoading(false);
    };

    void check();

    // Boshqa oynada chiqib ketilsa — bu yerda ham yangilanadi.
    const { data: sub } = sb.auth.onAuthStateChange(() => void check());
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    const sb = supabaseBrowser();
    if (sb) await sb.auth.signOut();
    window.location.href = "/admin/login";
  }, []);

  return { configured: SUPABASE_READY, loading, email, isAdmin, signOut };
}
