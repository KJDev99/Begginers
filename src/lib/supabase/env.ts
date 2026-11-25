/**
 * Supabase ulanish sozlamalari.
 *
 * Sozlamalar `.env.local` dan o'qiladi. Agar ular hali kiritilmagan bo'lsa —
 * sayt baribir ishlaydi: shunchaki Supabase'dagi qo'shimcha materiallar
 * ko'rinmaydi va admin bo'limi "sozlash kerak" degan ko'rsatma chiqaradi.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Supabase ulangan-ulanmaganini bildiradi. */
export const SUPABASE_READY =
  SUPABASE_URL.startsWith("http") && SUPABASE_ANON_KEY.length > 20;
