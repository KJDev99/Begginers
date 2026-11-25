"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { SUPABASE_ANON_KEY, SUPABASE_READY, SUPABASE_URL } from "./env";

let cached: SupabaseClient | null = null;

/**
 * Brauzerdagi Supabase mijozi.
 *
 * Sessiya cookie'da saqlanadi — shu sababli `middleware.ts` ham uni ko'radi.
 * @returns sozlamalar kiritilmagan bo'lsa `null`
 */
export function supabaseBrowser(): SupabaseClient | null {
  if (!SUPABASE_READY) return null;
  if (!cached) cached = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return cached;
}
