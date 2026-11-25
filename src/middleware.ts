import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

import {
  SUPABASE_ANON_KEY,
  SUPABASE_READY,
  SUPABASE_URL,
} from "@/lib/supabase/env";

const LOGIN = "/admin/login";

/**
 * Sessiyani yangilab turadi va `/admin` bo'limini qo'riqlaydi.
 *
 * Bu faqat birinchi darajali tekshiruv — haqiqiy himoya ma'lumotlar
 * bazasidagi RLS siyosatlarida (`supabase/schema.sql`).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Supabase hali ulanmagan — admin sahifasi sozlash ko'rsatmasini chiqaradi.
  if (!SUPABASE_READY) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Muhim: `getUser()` sessiyani yangilaydi — cookie'lar shunda tozalanadi.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const onLogin = pathname === LOGIN;

  if (!user && !onLogin) {
    const url = request.nextUrl.clone();
    url.pathname = LOGIN;
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && onLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
