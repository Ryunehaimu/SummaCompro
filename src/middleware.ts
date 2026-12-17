import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { authConfig } from '@/auth.config';

const { auth } = NextAuth(authConfig);

export default auth((request) => {
  const session = request.auth;
  const { pathname } = request.nextUrl;

  // Serve Markdown for AI agents requesting Accept: text/markdown on public pages
  const accept = request.headers.get('accept') || '';
  if (
    request.method === 'GET' &&
    accept.includes('text/markdown') &&
    !pathname.startsWith('/admin') &&
    !pathname.startsWith('/api') &&
    !pathname.startsWith('/_next') &&
    !pathname.startsWith('/.well-known')
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/api/markdown';
    url.searchParams.set('path', pathname);
    return NextResponse.rewrite(url);
  }

  const isAdminRoute = pathname.startsWith('/admin');
  const isApiAdminRoute = pathname.startsWith('/api/content') || pathname.startsWith('/api/upload');
  const isLoginPage = pathname === '/admin/login';

  if (isLoginPage) {
    if (session?.user) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  if (isAdminRoute) {
    if (!session?.user) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if ((session.user as { role?: string }).role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  if (isApiAdminRoute && request.method !== 'GET') {
    if (!session?.user || (session.user as { role?: string }).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/',
    '/about',
    '/assets',
    '/projects/:path*',
    '/board',
    '/foreword',
    '/contact',
    '/privacy',
    '/terms',
    '/admin/:path*',
    '/api/content/:path*',
    '/api/upload/:path*',
  ],
};
