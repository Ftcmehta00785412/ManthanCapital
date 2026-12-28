import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Global Security Headers (6/6 compliance: HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://api.ipify.org; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https: blob:; media-src 'self' https: data: blob:; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://api.ipify.org https://formspree.io; frame-ancestors 'self' https://*.run.app https://*.google.com https://*.googleusercontent.com; base-uri 'self'; form-action 'self' https://script.google.com https://formspree.io;"
  );
  res.setHeader(
    'Link',
    '</assets/css/style.css>; rel=preload; as=style, </assets/fonts/inter-latin.woff2>; rel=preload; as=font; type=font/woff2; crossorigin, </assets/images/logo-light.svg>; rel=preload; as=image; type=image/svg+xml'
  );
  next();
});

// Clean URL routes: /startups -> startups.html
const CLEAN_URLS = ['startups', 'personal-funding', 'tools', 'about', 'contact'];

// Redirect legacy .html paths to their clean URL equivalents (single canonical form)
app.get('/:page', (req, res, next) => {
  const { page } = req.params;
  if (page.endsWith('.html')) {
    const clean = page.replace(/\.html$/, '');
    if (clean === 'index') return res.redirect(301, '/');
    if (CLEAN_URLS.includes(clean)) return res.redirect(301, `/${clean}`);
  }
  next();
});

// Hero background video (homepage only).
// Registered BEFORE the generic static handler so the explicit MIME types,
// byte-range support and caching headers apply. `acceptRanges` lets the
// browser stream and seek the MP4 properly.
const VIDEO_MIME_TYPES = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

app.use('/assets/video', express.static(path.join(__dirname, 'assets', 'video'), {
  acceptRanges: true,
  maxAge: '30d',
  immutable: true,
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    if (VIDEO_MIME_TYPES[ext]) {
      res.setHeader('Content-Type', VIDEO_MIME_TYPES[ext]);
    }
    res.setHeader('Accept-Ranges', 'bytes');
  }
}));

// MCP Server Card Discovery (SEP-1649 / SEP-2127)
app.get(['/.well-known/mcp/server-card.json', '/.well-known/mcp.json'], (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(path.join(__dirname, '.well-known', 'mcp', 'server-card.json'));
});

// RFC 9116 Security Policy & Vulnerability Disclosure
app.get(['/.well-known/security.txt', '/security.txt'], (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(path.join(__dirname, '.well-known', 'security.txt'));
});

// Serve static assets with clean URL support (resolves /startups to startups.html)
app.use(express.static(__dirname, { extensions: ['html'], dotfiles: 'allow' }));

// Fallback for the root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Custom 404 handler
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Manthan Capital PTE dev server running at http://0.0.0.0:${PORT}`);
});
