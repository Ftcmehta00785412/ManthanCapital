/**
 * Cloudflare Pages Worker (_worker.js)
 * Intercepts all requests on Cloudflare Pages and attaches full 6/6 HTTP security headers.
 * HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Clean URL Canonicalization: Redirect /page.html to /page (301 Permanent)
    if (url.pathname.endsWith('.html')) {
      const cleanPath = url.pathname.replace(/\.html$/, '');
      if (cleanPath === '/index') {
        return Response.redirect(new URL('/', request.url), 301);
      }
      return Response.redirect(new URL(cleanPath, request.url), 301);
    }

    // 2. Fetch static asset from Cloudflare Pages storage
    const response = await env.ASSETS.fetch(request);

    // 3. Clone response headers and enforce 6/6 security headers
    const newHeaders = new Headers(response.headers);
    newHeaders.set('Access-Control-Allow-Origin', '*');
    newHeaders.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    newHeaders.set('X-Content-Type-Options', 'nosniff');
    newHeaders.set('X-Frame-Options', 'SAMEORIGIN');
    newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    newHeaders.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    newHeaders.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://api.ipify.org; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https: blob:; media-src 'self' https: data: blob:; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://api.ipify.org https://formspree.io; frame-ancestors 'self' https://*.run.app https://*.google.com https://*.googleusercontent.com; base-uri 'self'; form-action 'self' https://script.google.com https://formspree.io;"
    );
    newHeaders.set('Link', '</assets/css/style.css>; rel=preload; as=style, </assets/fonts/inter-latin.woff2>; rel=preload; as=font; type=font/woff2; crossorigin, </assets/images/logo-light.svg>; rel=preload; as=image; type=image/svg+xml');

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders
    });
  }
};
