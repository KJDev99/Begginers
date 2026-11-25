import type { MetadataRoute } from "next";

import { GRAMMAR_BASE } from "@/lib/grammar";
import { SITE_URL } from "@/lib/seo";
import { fetchRemoteContent } from "@/lib/supabase/content";
import { supabasePublic } from "@/lib/supabase/server";

/** Admin panelida qo'shilgan mavzular xaritaga tushishi uchun — soatda bir. */
export const revalidate = 3600;

/**
 * Sayt xaritasi: /sitemap.xml
 * Shaxsiy va boshqaruv sahifalari (/add-content, /progress, /admin)
 * ataylab kiritilmagan.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/alphabet`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/writing`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/grammar`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/vocabulary`, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${SITE_URL}/vocabulary/flashcard`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${SITE_URL}/quiz`, changeFrequency: "monthly", priority: 0.7 },
  ];

  // Loyiha materiali Supabase'ga ko'chirilgan — ikkalasini qo'shsak
  // har bir mavzu ikki marta tushardi. Supabase'da material bo'lsa
  // o'shani olamiz (yashirilganlari tushmaydi), bo'lmasa fayllardagini.
  const remote = await fetchRemoteContent(supabasePublic()).catch(() => null);

  const ids = remote?.grammar.length
    ? remote.grammar.map((g) => g.id)
    : GRAMMAR_BASE.map((g) => g.id);

  // Har bir grammatika mavzusi — alohida sahifa
  const grammar: MetadataRoute.Sitemap = ids.map((id) => ({
    url: `${SITE_URL}/grammar/${encodeURIComponent(id)}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...pages, ...grammar].map((p) => ({ ...p, lastModified: now }));
}
