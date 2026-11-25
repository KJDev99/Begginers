-- ============================================================
--  HANGUK — Supabase sxemasi
--  Supabase -> SQL Editor -> New query -> shu faylni to'liq
--  nusxalab "Run" bosing. Qayta ishga tushirsa ham xavfsiz.
-- ============================================================

-- ---------- 1. Adminlar ----------
-- Faqat shu jadvaldagi foydalanuvchilar material qo'sha/o'zgartira oladi.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

-- ---------- 2. Grammatika ----------
create table if not exists public.grammar (
  id         uuid primary key default gen_random_uuid(),
  -- Loyiha fayllaridan ko'chirilgan yozuvlarning asl id'si ("n0", "g1").
  -- Havolalar (/grammar/n0) va SEO shu tufayli o'zgarmaydi.
  -- Admin panelida yangi qo'shilganda bo'sh qoladi.
  slug       text,
  -- Ro'yxatdagi tartib — kichikroq raqam oldinroq turadi.
  sort_order integer     not null default 0,
  level      text        not null default 'A1',   -- A1 | A2 | B1 | B2
  category   text        not null default '',     -- 조사, 연결어미, ...
  form       text        not null,                -- 이/가
  variants   text        not null default '',     -- bog'liq shakllar
  badge      text        not null default '',     -- 초급 / 중급
  meaning    text        not null default '',     -- ma'nosi
  uz         text        not null default '',     -- o'zbekcha muqobili
  examples   jsonb       not null default '[]'::jsonb,  -- [[kr, uz], ...]
  rules      jsonb       not null default '[]'::jsonb,  -- [[nom, [qatorlar]], ...]
  dialogs    jsonb       not null default '[]'::jsonb,  -- [[[kr,uz],[kr,uz]], ...]
  published  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- 3. Lug'at ----------
create table if not exists public.vocabulary (
  id         uuid primary key default gen_random_uuid(),
  -- Asl id ("b0", "b1"). Foydalanuvchining yodlagan so'zlari shu
  -- id bo'yicha saqlanadi — o'zgartirilsa natijalar yo'qoladi.
  slug       text,
  sort_order integer     not null default 0,
  kr         text        not null,
  uz         text        not null,
  pr         text        not null default '',     -- talaffuz (lotin)
  group_name text        not null default 'Boshqa',
  level      text        not null default 'A1',
  image      text        not null default '',     -- emoji; bo'sh bo'lsa avtomatik
  published  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- 4. Test savollari ----------
create table if not exists public.quiz_questions (
  id         uuid primary key default gen_random_uuid(),
  question   text        not null,
  answer     text        not null,
  wrong      jsonb       not null default '[]'::jsonb,  -- ["...", "...", "..."]
  level      text        not null default 'A1',
  published  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- 5. Avvalroq yaratilgan bazalar uchun ----------
-- `create table if not exists` mavjud jadvalga ustun qo'shmaydi,
-- shuning uchun yangi ustunlarni alohida qo'shamiz.
alter table public.grammar    add column if not exists slug text;
alter table public.vocabulary add column if not exists slug text;
alter table public.grammar
  add column if not exists sort_order integer not null default 0;
alter table public.vocabulary
  add column if not exists sort_order integer not null default 0;

-- ---------- 6. Indekslar ----------
create index if not exists grammar_published_idx    on public.grammar (published);
create index if not exists grammar_level_idx        on public.grammar (level);
create index if not exists vocabulary_published_idx on public.vocabulary (published);
create index if not exists vocabulary_group_idx     on public.vocabulary (group_name);
create index if not exists quiz_published_idx       on public.quiz_questions (published);

-- `slug` takrorlanmasligi kerak (bo'sh qiymatlar cheklanmaydi).
create unique index if not exists grammar_slug_key    on public.grammar (slug);
create unique index if not exists vocabulary_slug_key on public.vocabulary (slug);

-- ---------- 7. `updated_at` ni avtomatik yangilash ----------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists grammar_touch    on public.grammar;
drop trigger if exists vocabulary_touch on public.vocabulary;
drop trigger if exists quiz_touch       on public.quiz_questions;

create trigger grammar_touch    before update on public.grammar
  for each row execute function public.touch_updated_at();
create trigger vocabulary_touch before update on public.vocabulary
  for each row execute function public.touch_updated_at();
create trigger quiz_touch       before update on public.quiz_questions
  for each row execute function public.touch_updated_at();

-- ---------- 8. "Men adminmanmi?" ----------
-- `security definer` — funksiya `admins` ni RLS'ni chetlab o'tib o'qiydi,
-- shuning uchun siyosatlar o'z-o'ziga tsikl yasamaydi.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------- 9. Jadvallarga kirish huquqi (GRANT) ----------
-- GRANT jadvalga umuman tegish huquqini beradi, RLS esa qaysi qatorlarni
-- ko'rish/o'zgartirishni hal qiladi. Ikkisi birga ishlaydi: GRANT bo'lmasa
-- RLS siyosatlari ham yordam bermaydi ("permission denied" chiqadi).
grant usage on schema public to anon, authenticated;

grant select on public.grammar, public.vocabulary, public.quiz_questions
  to anon, authenticated;

-- Yozish huquqi tizimga kirganlarga beriladi, lekin quyidagi RLS
-- siyosatlari bo'yicha amalda faqat adminlar yozadi.
grant insert, update, delete
  on public.grammar, public.vocabulary, public.quiz_questions
  to authenticated;

grant select on public.admins to authenticated;

-- ---------- 10. RLS (qatorlar darajasidagi himoya) ----------
alter table public.admins         enable row level security;
alter table public.grammar        enable row level security;
alter table public.vocabulary     enable row level security;
alter table public.quiz_questions enable row level security;

-- 10a. Adminlar ro'yxatini faqat admin ko'radi (o'zgartirish — SQL Editor'dan).
drop policy if exists admins_select on public.admins;
create policy admins_select on public.admins
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 10b. Har bir material jadvali uchun: hamma `published` ni o'qiydi,
--     admin hammasini o'qiydi va yozadi.
do $$
declare t text;
begin
  foreach t in array array['grammar', 'vocabulary', 'quiz_questions'] loop
    execute format('drop policy if exists %I_public_read on public.%I', t, t);
    execute format('drop policy if exists %I_admin_read  on public.%I', t, t);
    execute format('drop policy if exists %I_admin_write on public.%I', t, t);

    -- Saytga kirgan har kim e'lon qilinganini o'qiydi
    execute format($f$
      create policy %I_public_read on public.%I
        for select to anon, authenticated
        using (published = true)
    $f$, t, t);

    -- Admin qoralamalarni ham ko'radi
    execute format($f$
      create policy %I_admin_read on public.%I
        for select to authenticated
        using (public.is_admin())
    $f$, t, t);

    -- Qo'shish / o'zgartirish / o'chirish — faqat admin
    execute format($f$
      create policy %I_admin_write on public.%I
        for all to authenticated
        using (public.is_admin())
        with check (public.is_admin())
    $f$, t, t);
  end loop;
end $$;

-- ============================================================
--  11. O'ZINGIZNI ADMIN QILISH
--
--  Avval: Supabase -> Authentication -> Users -> "Add user"
--         (Email + Password, "Auto Confirm User" yoniq bo'lsin)
--  So'ng quyidagi qatordagi email'ni o'zingizning email'ingizga
--  o'zgartirib, ishga tushiring:
-- ============================================================
-- insert into public.admins (user_id, email)
-- select id, email from auth.users where email = 'siz@example.com'
-- on conflict (user_id) do nothing;

-- ============================================================
--  12. FOYDALANUVCHI SQL BILAN YARATILGAN BO'LSA
--
--  Agar hisob Dashboard orqali emas, to'g'ridan-to'g'ri
--  `insert into auth.users` bilan yaratilgan bo'lsa, Supabase Auth
--  token ustunlarini matn deb o'qiydi va ular NULL bo'lsa kirishda
--  "Database error querying schema" chiqadi. Quyidagi blok shuni
--  tuzatadi (qayta ishga tushirsa ham xavfsiz):
-- ============================================================
do $fix$
declare col text;
begin
  for col in
    select c.column_name
      from information_schema.columns c
     where c.table_schema = 'auth'
       and c.table_name   = 'users'
       and c.data_type in ('text', 'character varying')
       and c.column_name not in ('email', 'phone', 'encrypted_password',
                                 'aud', 'role', 'instance_id')
       and c.is_generated = 'NEVER'
  loop
    execute format('update auth.users set %I = %L where %I is null',
                   col, '', col);
  end loop;
end
$fix$;
