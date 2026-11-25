import type { Metadata } from "next";

import { JsonLd } from "@/components/JsonLd";
import { GRAMMAR_BASE } from "@/lib/grammar";
import { CAT } from "@/lib/korean";
import { fetchRemoteGrammar } from "@/lib/supabase/content";
import { supabasePublic } from "@/lib/supabase/server";
import {
  PAGE_KEYWORDS,
  SITE_URL,
  breadcrumbJsonLd,
  buildMetadata,
} from "@/lib/seo";
import { GrammarDetail } from "./GrammarDetail";

type Props = { params: Promise<{ id: string }> };

/** Admin panelidagi o'zgarishlar sahifa tavsifiga ham yetib borsin. */
export const revalidate = 3600;

/** HTML teglarini olib tashlab, toza tavsif matnini qaytaradi. */
const plainText = (s: string) =>
  s
    .replace(/<[^>]*>/g, "")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Loyiha bilan kelgan mavzularni oldindan tayyorlaymiz (statik HTML).
 * Admin panelida qo'shilganlari esa so'rov kelganda chiziladi.
 */
export function generateStaticParams() {
  return GRAMMAR_BASE.map((g) => ({ id: g.id }));
}

/**
 * Mavzuni avval Supabase'dan, bo'lmasa loyiha ro'yxatidan topadi.
 *
 * Tartib shunday: admin panelida tahrirlangan matn sahifa sarlavhasi va
 * tavsifida ham darhol ko'rinishi kerak. Supabase javob bermasa
 * `src/data/` dagi asl nusxa ishlatiladi.
 */
async function getGrammar(id: string) {
  const remote = await fetchRemoteGrammar(supabasePublic(), id).catch(
    () => null,
  );
  return remote ?? GRAMMAR_BASE.find((x) => x.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const g = await getGrammar(decodeURIComponent(id));

  if (!g) {
    return buildMetadata({
      title: "Grammatika mavzusi topilmadi",
      description: "Bunday grammatika mavzusi mavjud emas.",
      path: `/grammar/${id}`,
      noIndex: true,
    });
  }

  const meaning = plainText(g.m);
  const uz = g.u ? " O‘zbekcha muqobili: " + plainText(g.u) : "";
  const description = `${g.f} — ${meaning}${uz}`.slice(0, 300);

  return buildMetadata({
    title: `${g.f} — koreys tili grammatikasi (${g.l})`,
    description,
    keywords: [
      g.f,
      `${g.f} grammatikasi`,
      `${g.f} qoidasi`,
      `koreys tili ${g.f}`,
      CAT[g.c] || g.c,
      `koreys grammatikasi ${g.l}`,
      ...PAGE_KEYWORDS.grammar,
    ],
    path: `/grammar/${encodeURIComponent(g.id)}`,
  });
}

export default async function GrammarDetailPage({ params }: Props) {
  const { id: rawId } = await params;
  const id = decodeURIComponent(rawId);
  const g = await getGrammar(id);

  return (
    <>
      {g && (
        <>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "LearningResource",
              name: `${g.f} — koreys tili grammatikasi`,
              url: `${SITE_URL}/grammar/${encodeURIComponent(g.id)}`,
              inLanguage: "uz",
              learningResourceType: "Grammatika mavzusi",
              educationalLevel: g.l,
              teaches: plainText(g.m),
              about: CAT[g.c] || g.c || undefined,
              isAccessibleForFree: true,
              // Misollar sonidan foydalanish qulayligini ko'rsatamiz
              ...(g.e.length
                ? { exampleOfWork: { "@type": "CreativeWork", name: g.e[0][0] } }
                : {}),
            }}
          />
          <JsonLd
            data={breadcrumbJsonLd([
              { name: "Bosh sahifa", path: "/" },
              { name: "Grammatika", path: "/grammar" },
              { name: g.f, path: `/grammar/${encodeURIComponent(g.id)}` },
            ])}
          />
        </>
      )}
      <GrammarDetail id={id} />
    </>
  );
}
