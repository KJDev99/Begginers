import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { SUPABASE_ANON_KEY, SUPABASE_READY, SUPABASE_URL } from "./env";

/**
 * Serverdagi Supabase mijozi — foydalanuvchi sessiyasi bilan.
 * Faqat Server Component / Route Handler ichida ishlatiladi.
 */
export async function supabaseServer(): Promise<SupabaseClient | null> {
  if (!SUPABASE_READY) return null;
  const store = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) =>
            store.set(name, value, options),
          );
        } catch {
          // Server Component ichidan cookie yozib bo'lmaydi — sessiyani
          // `middleware.ts` yangilab turadi, shuning uchun jim o'tamiz.
        }
      },
    },
  });
}

/**
 * Sessiyasiz, faqat o'qish uchun mijoz — ommaviy (published) materiallarni
 * serverda olish uchun. Metadata va statik generatsiyada ishlatiladi.
 */
export function supabasePublic(): SupabaseClient | null {
  if (!SUPABASE_READY) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
