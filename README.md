# Mohammad Hassan

Personal site for Mohammad Hassan — finance commentator, investor educator, and founder of [RAFAAH.ai](https://rafaah.ai). English at `/`, Arabic at `/ar/`. Hosted on GitHub Pages at [mhmd.7sn.co](https://mhmd.7sn.co).

```bash
npm install
npm run dev
npm run build
```

## Publish

The deploy workflow (`.github/workflows/deploy.yml`) uses the official Astro GitHub Action and `actions/deploy-pages`. It runs on every push to `main`.

Mohammad still needs to:

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Set the custom domain to `mhmd.7sn.co` (the `public/CNAME` file is already in the project).
3. At the DNS host for `7sn.co`, add a **CNAME** record: host `mhmd` → `mhmd-7sn.github.io`.
4. After the certificate is issued, turn on **Enforce HTTPS**.

## Logo sources

Marks are stored in `public/logos/` and used to identify appearances, the app, and certificates. They remain trademarks of their owners.

| Mark | Source |
| --- | --- |
| Al Jazeera | [Wikimedia Commons, File:Aljazeera eng.svg](https://commons.wikimedia.org/wiki/File:Aljazeera_eng.svg) |
| Al Arabiya | [Wikimedia Commons, File:Al-Arabiya new logo.svg](https://commons.wikimedia.org/wiki/File:Al-Arabiya_new_logo.svg) |
| CNBC Arabia | [Wikimedia Commons, File:CNBC Arabia 2025.svg](https://commons.wikimedia.org/wiki/File:CNBC_Arabia_2025.svg) (from cnbcarabia.com) |
| Azhari TV | Official site logo, [azharitv.net](https://azharitv.net/wp-content/uploads/2025/02/logo-azhari.png) |
| Extra News (Egypt) | [Wikimedia Commons, File:Extra News.png](https://commons.wikimedia.org/wiki/File:Extra_News.png) |
| Université de Genève | [Wikimedia Commons, File:Uni GE logo.svg](https://commons.wikimedia.org/wiki/File:Uni_GE_logo.svg) (from unige.ch) |
| Corporate Finance Institute | Official logo, [cfi-logo.png](https://cdn.corporatefinanceinstitute.com/assets/cfi-logo.png) |
| RAFAAH.ai | Official mark, [rafaah.ai/assets/logo-transparent.png](https://rafaah.ai/assets/logo-transparent.png) |

All page copy lives in `src/content/i18n.ts`.
