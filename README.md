# Manthan Capital PTE — Official Website

Institutional static web presence for **Manthan Capital PTE**, a Singapore-based investment firm operating across two core verticals:
1. **Startup Venture Funding** (FinTech, Enterprise SaaS, Deep Tech / Applied AI from Pre-Seed to Series A)
2. **Bespoke Personal Funding** (Confidential structured liquidity for executives, entrepreneurs, and High-Net-Worth Individuals)

Built in pure **vanilla HTML5, CSS3, and minimal JavaScript**. Zero build steps, zero framework dependencies, and 100% compliant with Singapore Personal Data Protection Act (PDPA) standards.

---

## 📁 Repository Structure

```text
├── index.html                 # Homepage with hero, trust bar, dual segment cards, and institutional pillars
├── startups.html              # Venture thesis, 5-step process flow, and pitch form with 10MB PDF upload
├── personal-funding.html      # Confidentiality intro, HNWI value prop, 4-step process, FAQ accordion, lead form
├── about.html                 # Firm story, 4 institutional values, and leadership bios with placeholders
├── contact.html               # General inquiry form, Marina Bay office address, and department emails
├── 404.html                   # Institutional 404 error page (automatically served by Netlify)
├── robots.txt                 # Search crawler guidance allowing indexation and referencing sitemap
├── sitemap.xml                # Canonical XML sitemap covering all live routes
├── server.js                  # Lightweight Express static server for local preview (port 3000)
├── package.json               # Local development script runner
├── metadata.json              # AI Studio deployment metadata
├── assets/
│   ├── css/
│   │   └── style.css          # Institutional stylesheet (Deep Navy #0b1d33, Muted Gold #b8956a, Off-White #fafafa)
│   ├── js/
│   │   └── main.js            # Vanilla JS: sticky header, mobile nav toggle, FAQ accordion, PDF validation, char counter
│   └── images/
│       ├── logo.svg           # Institutional brand monogram and wordmark
│       ├── logo-light.svg     # White/gold logo variant for dark backgrounds & footer
│       ├── favicon.svg        # Crisp institutional favicon (vector source of truth)
│       ├── favicon.ico        # Multi-resolution raster favicon fallback
│       ├── favicon-16.png     # 16x16 raster favicon
│       ├── favicon-32.png     # 32x32 raster favicon
│       ├── apple-touch-icon.png # 180x180 iOS home-screen icon
│       └── og-image.png       # 1200x630 Open Graph / Twitter card image
└── README.md                  # Project documentation & deployment guide
```

---

## 🔗 Clean URLs

The site is served with **clean, extensionless URLs**. The Express server
(`server.js`) resolves them natively and permanently redirects legacy `.html`
paths to their canonical form:

| Clean URL | Legacy path (301 →) |
| --- | --- |
| `/` | `/index.html` |
| `/startups` | `/startups.html` |
| `/personal-funding` | `/personal-funding.html` |
| `/about` | `/about.html` |
| `/contact` | `/contact.html` |

Canonical links, `og:url` tags, and `sitemap.xml` all reference the clean
forms. On static hosts (e.g. Netlify) the same clean paths work because the
`.html` files sit at the site root and are resolved by the host's default
pretty-URL handling.

---

## 💻 Local Preview Instructions

You can preview the site locally using any standard static file server or the included lightweight server:

### Method 1: Using the Included Node Server
```bash
# 1. Install dependencies (only required for local server runner)
npm install

# 2. Start the local server
npm run dev
# Or: npm start

# 3. Open in your browser:
# http://localhost:3000
```

### Method 2: Using Python 3 Built-in HTTP Server
```bash
# From the root directory:
python3 -m http.server 3000
# Open http://localhost:3000
```

### Method 3: Using VS Code Live Server or npx serve
```bash
npx serve .
```

---

## 🚀 Netlify Drag-and-Drop Deployment Guide

Because this website is built with clean static assets without any build pipelines or compilers, it can be deployed directly to Netlify via drag-and-drop in less than 60 seconds:

### Step 1: Prepare Your Files
Ensure that all files (`index.html`, `startups.html`, `personal-funding.html`, `about.html`, `contact.html`, `404.html`, `sitemap.xml`, `robots.txt`, and the `assets/` directory) are in the root of your project folder.

### Step 2: Open Netlify Drop
1. Log in to your [Netlify Dashboard](https://app.netlify.com).
2. Navigate to the **Sites** tab.
3. Scroll down to find the section labeled **"Want to deploy a new site without connecting to Git? Drag and drop your site folder here"** (or click **Add new site** → **Deploy manually**).

### Step 3: Drag and Drop
1. Drag the entire project folder from your computer and drop it directly onto the Netlify drop zone.
2. Netlify will instantly upload your static files and assign you a free `*.netlify.app` development URL (e.g., `https://manthan-capital.netlify.app`).

> **Note on 404 Routing:** Netlify automatically detects and serves `404.html` whenever a user navigates to an undefined URL or broken link. No custom redirect configuration (`_redirects`) is required.

---

## 🌐 Custom Domain & Free SSL Setup on Netlify

To configure your official institutional domain (`https://manthanworld.com`):

### Step 1: Add Custom Domain in Netlify
1. Go to your site dashboard on Netlify.
2. Click **Site configuration** → **Domain management**.
3. Under **Custom domains**, click **Add a custom domain**.
4. Enter your root domain name (`manthanworld.com`) and click **Verify**, then confirm **Yes, add domain**.

### Step 2: Configure DNS Records at Your Registrar
Log in to your DNS registrar (e.g., Cloudflare, Namecheap, GoDaddy, Singtel, or Google Domains) and configure the following DNS records:

| Type | Name / Host | Value / Target | TTL |
| :--- | :--- | :--- | :--- |
| **A Record** | `@` (or apex) | `75.2.60.5` *(Netlify's apex load balancer IP)* | Auto / 3600 |
| **CNAME** | `www` | `your-site-name.netlify.app` | Auto / 3600 |

### Step 3: Enable Free Automated SSL Certificate
1. Under **Domain management** → **HTTPS**, wait a few minutes for your DNS records to propagate globally.
2. Click **Verify DNS configuration**.
3. Once verified, Netlify will automatically provision a **free Let's Encrypt SSL/TLS Certificate** covering both `manthanworld.com` and `www.manthanworld.com`.
4. Check **Force HTTPS** to ensure all traffic is securely redirected over TLS 1.3.

---

## 📨 Connecting Live Form Endpoints (Free Google Sheets & Email Webhook)

All form submissions (Startup Pitches, Personal Funding Requests, General Inquiries) are routed to your free Google Sheets & Email backend via `SHEET_ENDPOINT_URL` configured in `assets/js/main.js`.

### 100% Free Serverless Setup (< 2 Minutes)

A complete, production-ready script is included in `google-apps-script-backend.js`:

1. **Create Google Sheet:** Open [sheets.new](https://sheets.new) and name it `Manthan Capital Inquiries`.
2. **Open Script Editor:** Click **Extensions** → **Apps Script**.
3. **Paste Backend Code:** Copy the full contents of `google-apps-script-backend.js`, paste it into `Code.gs`, and click **Save** (💾).
4. **Deploy Web App:**
   - Click **Deploy** → **New deployment**.
   - Select type: **Web app**.
   - Execute as: **Me** (your Google account).
   - Who has access: **Anyone** (allows website forms to submit).
   - Click **Deploy** and copy the generated Web App URL (ends in `/exec`).
5. **Update Endpoint:** Paste your URL into `SHEET_ENDPOINT_URL` at the top of `assets/js/main.js`.

### What This Provides:
- **Automatic Categorization:** Incoming submissions are sorted into dedicated tabs (`Startup Pitches`, `Personal Funding`, `Contact Inquiries`).
- **Instant Email Alerts:** Form submissions trigger free email alerts to `ventures@manthanworld.com` or `private@manthanworld.com`.
- **PDF Upload Handling:** Pitch deck PDFs uploaded through the portal are automatically converted and saved to a `Manthan Capital Pitch Decks` Google Drive folder with viewable links.
- **Zero Third-Party Cost:** Uses only native Google Workspace / free Gmail quotas.

### File uploads vs. the pitch deck link

The **pitch deck link is the primary (required) input** on the startup form.
The PDF upload box is hidden unless the resolved endpoint sets
`supportsFileUploads: true` — Formspree's free tier does not accept file
uploads, so it stays hidden by default. You can also override this per form:

```html
<form data-supports-file-uploads="true" ...>
```

---

## ⚖️ PDPA & Regulatory Notice

- **Personal Data Protection Act (PDPA):** Initial lead and pitch forms strictly omit requests for sensitive identifiers (NRIC, FIN, passport copies, banking login credentials, or personal bank statements) to guarantee institutional privacy and regulatory compliance.
- **Honeypot Anti-Spam Protection:** All forms include a hidden `_gotcha` honeypot field recognized natively by Formspree to silently drop automated bot spam.
- **Regulatory Status:** Manthan Capital PTE is a private corporate vehicle registered in Singapore (ACRA). Nothing on this website constitutes financial advice, an offer to sell securities, or a solicitation of loan products.