import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
    // Robust hostname detection for Firebase Hosting / Proxies
    let hostname = request.headers.get('x-forwarded-host') || request.headers.get('host') || request.nextUrl.hostname;

    // Handle comma-separated values (common in proxies)
    if (hostname.includes(',')) {
        hostname = hostname.split(',')[0].trim();
    }

    // Remove port if present (e.g. localhost:3000 -> localhost)
    if (hostname.includes(':')) {
        hostname = hostname.split(':')[0];
    }

    // Log for debugging (viewable in Firebase Functions logs)
    console.log(`Middleware detected hostname: ${hostname}, path: ${request.nextUrl.pathname}`);

    const { pathname } = request.nextUrl;

    // Skip internal paths and static files
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api') ||
        pathname.startsWith('/static') ||
        pathname.includes('.') // files like favicon.ico, robots.txt
    ) {
        return NextResponse.next();
    }

    // Define platform domains (localhost and production domains)
    // In a real app, these should be env vars
    const platformDomains = ['localhost:3000', 'blog-8b4c5.web.app'];

    // Check if current hostname is a platform domain
    const isPlatformDomain = platformDomains.some(d => hostname.includes(d));

    if (isPlatformDomain) {
        return NextResponse.next();
    }

    // Specific formatting for flansquill.blog demo
    if (hostname === 'flansquill.blog' || hostname === 'www.flansquill.blog') {
        const url = request.nextUrl.clone();
        // Rewrite to the internal blog path
        // e.g. flansquill.blog/foo -> /flans-quill/foo
        // e.g. flansquill.blog/ -> /flans-quill
        // e.g. flansquill.blog/flans-quill/foo -> /flans-quill/foo (avoid double prefix)

        // If the path already starts with /flans-quill, use it as is (or minimal rewrite)
        // Otherwise, prepend the blogId
        if (!pathname.startsWith('/flans-quill')) {
            url.pathname = `/flans-quill${pathname === '/' ? '' : pathname}`;
        }

        return NextResponse.rewrite(url);
    }

    // It's a custom domain! Resolve it.
    // We fetch the blogId from our internal API
    const proto = request.headers.get('x-forwarded-proto') || 'http';
    const apiUrl = `${proto}://${hostname}/api/resolve-domain?domain=${hostname}`;

    try {
        const response = await fetch(apiUrl);
        if (response.ok) {
            const data = await response.json();
            if (data.blogId) {
                // Rewrite to the blog path
                // e.g. custom.com/my-post -> /blogId/my-post
                const url = request.nextUrl.clone();
                // Prevent double-prefixing if the path already includes the blogId
                if (pathname.startsWith(`/${data.blogId}`)) {
                    url.pathname = pathname;
                } else {
                    url.pathname = `/${data.blogId}${pathname}`;
                }
                return NextResponse.rewrite(url);
            }
        }
    } catch (error) {
        console.error('Middleware domain resolution error:', error);
    }

    // If resolution fails or domain not found, allow 404 or handle gracefully
    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
