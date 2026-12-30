import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (request.nextUrl.pathname.startsWith('/admin')) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isOwner =
    user !== null &&
    Boolean(process.env.ADMIN_USER_ID) &&
    user.id === process.env.ADMIN_USER_ID;

  let needsMfa = false;
  if (isOwner) {
    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      needsMfa = true;
    }
  }

  const isFullyAuthenticatedAdmin = isOwner && !needsMfa;
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin') && !isFullyAuthenticatedAdmin) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    if (needsMfa) {
      loginUrl.searchParams.set('mfa', 'required');
    }
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === '/login' && isFullyAuthenticatedAdmin) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = '/admin';
    adminUrl.search = '';
    return NextResponse.redirect(adminUrl);
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/login'],
};
