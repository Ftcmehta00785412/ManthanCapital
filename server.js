import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Clean URL routes: /startups -> startups.html
const CLEAN_URLS = ['startups', 'personal-funding', 'about', 'contact'];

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

// Serve static assets with clean URL support (resolves /startups to startups.html)
app.use(express.static(__dirname, { extensions: ['html'] }));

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
