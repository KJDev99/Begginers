import { Database, KeyRound, Terminal, UserPlus } from "lucide-react";

const STEPS = [
  {
    icon: Database,
    title: "1. Supabase loyihasini yarating",
    body: [
      "supabase.com saytiga kiring → “New project”.",
      "Nomi: hanguk. Region: Frankfurt (eng yaqini). Parolni saqlab qo‘ying.",
    ],
  },
  {
    icon: Terminal,
    title: "2. Jadvallarni yarating",
    body: [
      "Supabase ichida: SQL Editor → “New query”.",
      "Loyihadagi supabase/schema.sql faylini to‘liq nusxalab qo‘ying va “Run” bosing.",
    ],
  },
  {
    icon: KeyRound,
    title: "3. Kalitlarni loyihaga ulang",
    body: [
      "Supabase: Settings → API Keys bo‘limi.",
      "“Publishable key” (sb_publishable_…) ni nusxalang — eski",
      "loyihalarda u “anon public” deb turadi, ikkisi ham ishlaydi.",
      "Loyiha papkasida .env.local fayl yaratib, ularni yozing:",
      "NEXT_PUBLIC_SUPABASE_URL=...",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY=...",
      "So‘ng serverni qayta ishga tushiring (npm run dev).",
    ],
  },
  {
    icon: UserPlus,
    title: "4. O‘zingizni admin qiling",
    body: [
      "Supabase: Authentication → Users → “Add user”.",
      "Email va parol kiriting, “Auto Confirm User” yoniq bo‘lsin.",
      "So‘ng SQL Editor’da schema.sql oxiridagi insert buyrug‘ini",
      "o‘z email’ingiz bilan ishga tushiring.",
    ],
  },
];

/** Supabase hali ulanmaganida ko'rsatiladigan qadamlar. */
export function SetupNotice() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 rounded-2xl border border-line bg-panel p-5 sm:p-6">
        <h2 className="text-[20px] font-extrabold tracking-tight">
          Supabase hali ulanmagan
        </h2>
        <p className="mt-2 text-sm text-muted">
          Admin paneli ishlashi uchun quyidagi 4 qadamni bajarish kerak. Sayt
          esa shu paytda ham to‘liq ishlayveradi — faqat admin orqali
          qo‘shilgan materiallar ko‘rinmaydi.
        </p>
      </div>

      <ol className="space-y-3">
        {STEPS.map((s) => {
          const Icon = s.icon;
          return (
            <li
              key={s.title}
              className="rounded-2xl border border-line bg-panel p-5"
            >
              <h3 className="mb-2.5 flex items-center gap-2.5 text-[14.5px] font-extrabold">
                <Icon className="size-4 shrink-0 text-cyan" strokeWidth={2.5} />
                {s.title}
              </h3>
              <div className="space-y-1.5 pl-[26px]">
                {s.body.map((line) => (
                  <p
                    key={line}
                    className={
                      line.startsWith("NEXT_PUBLIC")
                        ? "rounded-lg bg-panel2 px-2.5 py-1.5 font-mono text-[12px] break-all"
                        : "text-[13.5px] text-muted"
                    }
                  >
                    {line}
                  </p>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
