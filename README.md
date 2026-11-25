# HANGUK — Korean Learning World

O‘zbek tilida so‘zlashuvchilar uchun koreys tilini noldan o‘rgatuvchi ilova.
Avvalgi bitta `index.html` fayl **Next.js + TypeScript + Tailwind CSS** loyihasiga
ko‘chirildi. **Barcha o‘quv ma’lumotlari — alifbo, lug‘at va grammatika —
asl holicha, bitta belgi ham o‘zgartirilmagan.**

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:3000
```

Boshqa buyruqlar:

```bash
npm run build      # production build
npm start          # build qilingan ilovani ishga tushirish
npm run lint       # ESLint
npm run typecheck  # TypeScript tekshiruvi
```

## Sahifalar (har biri alohida route)

| Route                   | Nima qiladi                                                 |
| ----------------------- | ----------------------------------------------------------- |
| `/`                     | Bosh sahifa: rivojlanish statistikasi va bo‘limlar          |
| `/alphabet`             | Hangul alifbosi — 40 ta harf, talaffuz audiosi bilan        |
| `/grammar`              | Grammatika ro‘yxati: daraja, bosh undosh va qidiruv filtri  |
| `/grammar/[id]`         | Bitta grammatika mavzusi — qoidalar, dialoglar, misollar    |
| `/vocabulary`           | 146 so‘zlik lug‘at: guruh, daraja va qidiruv bo‘yicha       |
| `/vocabulary/flashcard` | Leitner tizimidagi flashcard takrori                        |
| `/quiz`                 | Testlar: tarjima, teskari tarjima va tinglab topish         |
| `/add-content`          | O‘z grammatikangiz, so‘zingiz va test savolingizni qo‘shish |
| `/progress`             | Natijalar, XP, kunlik seriya va nishonlar                   |

## Texnologiyalar

- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** — ranglar CSS o‘zgaruvchilarida, yorug‘/qorong‘i mavzu
- **NProgress** — sahifalar o‘rtasida yuqoridagi yuklanish chizig‘i
- **Sonner** — toast xabarlari
- **lucide-react** — ikonkalar
- **framer-motion** — qisqa, yengil animatsiyalar (`prefers-reduced-motion` hurmat qilinadi)
- **Web Speech API** — koreyscha talaffuz (`ko-KR`)

## Loyiha tuzilishi

```
src/
  app/                  # routelar; har birida loading.tsx (skeleton)
  components/
    ui/                 # qayta ishlatiladigan elementlar
    AppShell.tsx        # yon menyu + yuqori panel
    NavigationProgress.tsx
    Splash.tsx, ToastHost.tsx, ConfirmDialog.tsx
  data/                 # ASL MA'LUMOTLAR — o'zgartirilmaydi
    alphabet.ts         # C, DC, V, CV, LETTERS, ALL_LETTERS
    vocab.ts            # VOCAB (146 so'z)
    grammar-source.ts   # G1 + G2 + G3 (88 mavzu)
    grammar-legacy.ts   # eski ro'yxat (undan B1/B2 saqlanadi)
    badges.ts, types.ts
  lib/                  # holat, grammatika birlashtirish, test, talaffuz
```

### Ma’lumotlar haqida

`src/data/` ichidagi fayllar asl `index.html` dan **aynan ko‘chirilgan**:

- 40 ta harf (14 undosh, 5 qo‘sh undosh, 10 unli, 11 murakkab unli)
- 146 ta so‘z
- 95 ta grammatika mavzusi (88 ta yangi + eski ro‘yxatdan 7 ta B1/B2)

Yakuniy grammatika ro‘yxati `src/lib/grammar.ts` da asl loyihadagi tartibda
birlashtiriladi. (Asl `index.html` fayli keyinchalik repozitoriydan o‘chirilgan —
uning butun mazmuni `src/data/` ichida saqlanib qolgan.)

## SEO

Barcha sahifalarda to‘liq meta ma’lumotlar bor: `title`, `description`,
`keywords`, canonical havola, Open Graph va Twitter kartalari.

- **Statik HTML** — 95 ta grammatika mavzusi ham build paytida oldindan
  tayyorlanadi (`generateStaticParams`), ya’ni qidiruv robotlari kontentni
  darhol ko‘radi.
- **Structured data (JSON-LD)** — `WebSite`, `EducationalOrganization`,
  `Course`, `LearningResource`, `Quiz` va `BreadcrumbList`.
- **`/sitemap.xml`** — 101 ta manzil; **`/robots.txt`**;
  **`/manifest.webmanifest`**.
- Shaxsiy sahifalar (`/add-content`, `/progress`) `noindex` qilingan.
- Ikonkalar va Open Graph rasmi: `src/app/icon.png`, `src/app/apple-icon.png`,
  `public/og.png`.

### Domenni sozlash (muhim)

Canonical havolalar, sitemap va OG rasm manzillari sayt domenidan yasaladi.
Vercelda u avtomatik aniqlanadi. O‘z domeningiz bo‘lsa, uni ko‘rsating:

```bash
# .env.local  (yoki Vercel -> Settings -> Environment Variables)
NEXT_PUBLIC_SITE_URL=https://sizning-domeningiz.uz
```

Namuna `.env.example` faylida.

## Foydalanuvchi ma’lumotlari

Rivojlanish, qo‘shilgan so‘z/grammatika/savollar va tanlangan mavzu
brauzerning `localStorage` ida, avvalgi ilova bilan bir xil kalit ostida
(`hanguk_v2`) saqlanadi — ya’ni eski natijalar yo‘qolmaydi.

## Admin paneli (Supabase)

**Asosiy manba — Supabase.** Lug'at ham, grammatika ham o'sha yerda turadi
va `/admin` orqali tahrirlanadi; o'zgarish saytda darhol ko'rinadi, qayta
joylashtirish shart emas.

`src/data/` dagi fayllar **zaxira** sifatida qoladi: Supabase ulanmagan yoki
javob bermagan bo'lsa sayt o'shalar bilan to'liq ishlayveradi. Ikkisi bir
vaqtda qo'shilmaydi — Supabase'da material bo'lsa faqat o'sha ko'rsatiladi,
aks holda har bir so'z ikki marta chiqib ketardi.

### `slug` — nega muhim

Fayllardan ko'chirilgan yozuvlar asl id'sini `slug` ustunida saqlaydi
(`b0`, `n12`, `g3`). Sabab ikkita:

- Foydalanuvchilarning yodlagan so'zlari brauzerda **shu id bo'yicha**
  saqlanadi — id o'zgarsa hamma natija yo'qoladi.
- `/grammar/n0` kabi havolalar Google'da indekslangan.

Shuning uchun `slug` ni **hech qachon o'zgartirmang**. Admin panelida yangi
qo'shilgan yozuvlarda u bo'sh bo'ladi va id sifatida `uuid` ishlatiladi.

### Bir martalik sozlash

**1. Supabase loyihasi**

[supabase.com](https://supabase.com) → **New project**. Nomi `hanguk`,
region — Frankfurt. Bazaning parolini saqlab qo'ying.

**2. Jadvallar**

Supabase'da **SQL Editor → New query** → `supabase/schema.sql` faylini
to'liq nusxalab qo'ying → **Run**. Bu jadvallar, indekslar va huquq
siyosatlarini (RLS) yaratadi.

**2b. Mavjud materialni ko'chirish**

Loyiha bilan kelgan 146 ta so'z va 95 ta grammatika mavzusini bazaga
ko'chirish uchun SQL Editor'da `supabase/seed.sql` ni ishga tushiring.
Shundan keyin ular admin panelida ko'rinadi va tahrirlanadi.

Fayl `src/data/` dan avtomatik yasalgan. Qayta ishga tushirish xavfsiz:
mavjud `slug` ga tegilmaydi, ya'ni admin panelidagi tahrirlaringiz
saqlanib qoladi.

**3. Kalitlar**

**Settings → API Keys** bo'limidan oling va `.env.local` ga yozing:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxx
```

Yangi loyihalarda kalit **Publishable key** (`sb_publishable_…`), eskilarida
**anon public** (`eyJhbGciOi…`) deb nomlanadi — ikkisi ham ishlaydi.
Bu kalit ommaviy: brauzerga tushadi va yashirin emas. Hech qachon
**secret** / **service_role** kalitini bu yerga yozmaslik kerak.

So'ng serverni qayta ishga tushiring (`npm run dev`).

> Vercelda ham shu ikki o'zgaruvchini **Settings → Environment Variables**
> ga qo'shish kerak.

**4. O'zingizni admin qiling**

**Authentication → Users → Add user**: email va parol kiriting,
*Auto Confirm User* yoniq bo'lsin. So'ng SQL Editor'da:

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'siz@example.com'
on conflict (user_id) do nothing;
```

Tayyor — `/admin/login` dan kiring.

> Hisobni Dashboard orqali yaratish qulayroq. Agar SQL bilan yaratsangiz,
> `schema.sql` ning 12-bo'limidagi blokni ham ishga tushirish kerak —
> aks holda kirishda `Database error querying schema` chiqadi.

**Yana admin qo'shish**

Yangi odamni **Authentication → Users → Add user** bilan yaratib, so'ng:

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'yangi@example.com'
on conflict (user_id) do nothing;
```

Huquqni olib tashlash — shunchaki `admins` dan o'chirish:

```sql
delete from public.admins where email = 'yangi@example.com';
```

### Admin nimalar qila oladi

| Bo'lim | Manzil | Saytda qayerda ko'rinadi |
| --- | --- | --- |
| Grammatika | `/admin/grammar` | `/grammar` va mavzu sahifalari |
| Lug'at | `/admin/vocabulary` | `/vocabulary`, flashcard, testlar |
| Testlar | `/admin/quiz` | `/quiz` |

Har bir bo'limda: qo'shish, tahrirlash, o'chirish, qidirish, daraja bo'yicha
filtrlash va **saytdan yashirish** (qoralama). Lug'at va testlarda yana
**ko'p qo'shish** — bir textarea'ga o'nlab qatorni tashlab, hammasini
birdan kiritish mumkin.

### Yangi bo'lim qo'shish

Admin paneli bitta umumiy komponent ustida qurilgan. Yangi tur material
qo'shish uchun:

1. `supabase/schema.sql` ga jadval qo'shib, uni 8b bo'limidagi
   massivga (`array['grammar', 'vocabulary', 'quiz_questions']`) kiritasiz —
   huquq siyosatlari o'zi yasaladi.
2. `src/app/admin/_lib/resources.ts` ga bitta `ResourceConfig` yozasiz
   (maydonlar, ustunlar, qidiruv).
3. `src/app/admin/<kalit>/page.tsx` — uch qatorlik fayl.

Forma, ro'yxat, tahrirlash, o'chirish va yon menyu o'zi ishlab ketadi.

### Himoya

- `/admin` ni `src/middleware.ts` qo'riqlaydi — kirmagan odam `login` ga
  yuboriladi.
- Haqiqiy himoya ma'lumotlar bazasida: RLS siyosatlari bo'yicha **yozish
  faqat `admins` jadvalidagi foydalanuvchiga** ruxsat etilgan. Hamma esa
  faqat `published = true` qatorlarni o'qiydi.
- Shuning uchun `anon` kaliti ochiq bo'lsa ham xavfsiz.

