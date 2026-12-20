import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { safeNext } from '@/lib/format';

/*
 * Keeps login sessions fresh and protects private pages:
 *  - /admin/*   → admin login
 *  - /account/*, /book/*, /mock-tests/<slug>/take → student login
 */
export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next(); // demo mode: pages show a setup notice

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const { pathname, searchParams } = request.nextUrl;
  const go = (path: string, next?: string) => {
    const to = new URL(path, request.url);
    if (next) to.searchParams.set('next', next);
    return NextResponse.redirect(to);
  };

  if (pathname.startsWith('/admin')) {
    const isLogin = pathname.startsWith('/admin/login');
    if (!user && !isLogin) return go('/admin/login');
    if (user && isLogin && !searchParams.has('error')) return go('/admin');
    return response;
  }

  const needsStudent = pathname.startsWith('/account') || pathname.startsWith('/book') || pathname === '/live/join' || /^\/mock-tests\/[^/]+\/(take|result)/.test(pathname);
  if (needsStudent && !user) return go('/login', pathname + request.nextUrl.search);
  if (user && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL(safeNext(searchParams.get('next')), request.url));
  }
  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/account/:path*', '/book/:path*', '/mock-tests/:slug/take', '/mock-tests/:slug/result/:path*', '/login', '/signup', '/live/join'],
};
