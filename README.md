# Portfolio template: Travel & lifestyle edition

The **travel variant** of the [portfolio template](https://github.com/TruziqScripting/portfolio-template) (its sibling, with the original black-and-white look). Same idea: a fast, one-page personal site that you set up by editing **one file**, with a warm travel-lifestyle design: sand and paper tones, deep ocean teal, a sunset accent, a big cover picture, a polaroid of you, an itinerary ticket and postcard-style destination cards. No framework, hosted for free on GitHub Pages.

**[Live demo →](https://truziqscripting.github.io/portfolio-template-travel/)** · Looking for the dark monochrome look? See the [original portfolio template](https://github.com/TruziqScripting/portfolio-template).

![Desktop preview](docs/screenshot-desktop.jpg)

<img src="docs/screenshot-mobile.jpg" alt="Mobile preview" width="260">

- **One config file.** Name, photo, cover picture, about text, destinations, focus areas, values, socials, accent colour and SEO all live in [`config.js`](config.js).
- **Travel look.** Light sand/cream theme, serif headlines (DM Serif Display) with a clean sans (DM Sans), grain texture, polaroid and postage-stamp details, gentle scroll animations that stop when visitors prefer reduced motion. Colours meet WCAG AA contrast.
- **Fast.** Lighthouse 95+ on mobile and 100 on desktop. Static HTML, minified CSS/JS, AVIF/WebP photos, no JavaScript needed to see your content.
- **SEO-ready.** Your text is baked into real HTML (not rendered in the browser), plus canonical URL, Open Graph / Twitter cards, `sitemap.xml`, `robots.txt` and structured data (schema.org Person).
- **Accessible.** Skip link, semantic landmarks, keyboard focus styles, reduced-motion support.
- **Free hosting** on GitHub Pages. A custom domain works too.

---

## Quick start (5 minutes, no coding tools needed)

1. Click the green **Use this template** button at the top of this repository → **Create a new repository**. Make it **Public** and give it a name, e.g. `portfolio`.
2. Open [`config.js`](config.js), click the ✏️ pencil, and replace the placeholder text with your own. Click **Commit changes**.
3. Upload your photo: open the `assets` folder → **Add file → Upload files** → drop in a square picture, e.g. `me.jpg`. Then set `photo: "assets/me.jpg"` in `config.js`.
4. Turn on GitHub Pages: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save.**
5. Wait about a minute. Your site is live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

Each time you commit a change to `config.js` or `assets/`, the *Build site* Action (**Actions** tab) rebuilds the page in about 30 seconds and commits the result ("Build site from config.js"), and GitHub Pages republishes it a minute later. You do not need to install anything. Editing only the README does not trigger a build.

> If the Action cannot push (rare, mostly on organisation accounts): **Settings → Actions → General → Workflow permissions → Read and write permissions**, then re-run it from the Actions tab.

---

## How it works (and why SEO is safe)

```
config.js  ──►  node build.js  ──►  index.html  (+ sitemap.xml, robots.txt)
assets/photo ─► node optimize-images.js ─► assets/img/*  (AVIF / WebP / JPG, favicons, share image)
styles.css, script.js ─► npm run minify ─► styles.min.css, script.min.js
```

The page is **built ahead of time**: [`build.js`](build.js) reads `config.js` and writes the complete `index.html` with all your content as ordinary HTML. Search engines, social-media link previews and screen readers get the full page immediately, with no client-side rendering. The build runs in two places:

- **On GitHub**, automatically, through the built-in Action [`.github/workflows/build.yml`](.github/workflows/build.yml). This is the zero-install route used in the Quick start.
- **On your computer**, if you prefer: `npm install` once, then `npm run build`.

The shipped `index.html` is already built from the placeholder content, so the demo works straight away.

---

## Editing `config.js`

It is a plain JavaScript object with comments on every field. The essentials:

| Field | What it does |
|---|---|
| `name` | Your name: page title, logo alt text, footer, structured data. |
| `accent` | Highlight colour for buttons, labels and focus rings (e.g. `"#0F7B6C"` lagoon, `"#9B3D6B"` plum). The page is light, so choose a rich colour. Button text switches between white and dark automatically, and small accent text is darkened to stay readable (WCAG AA). |
| `photo` | Path to your photo, e.g. `"assets/me.jpg"`. |
| `seo` | `title`, `description`, `url`. Leave `url` empty on GitHub Pages (auto-detected); set it for a custom domain. |
| `hero` | Badge, two-line headline (second line in italic), intro, the **cover picture** (`cover`, `coverAlt`; set `cover: null` to hide it), your polaroid caption and the itinerary list. |
| `places` | **Optional.** Destinations as postcard cards: `name`, `note`, `year` and an optional `image`. Set `places: null` to hide the section. |
| `about` | Heading, any number of paragraphs (the first is the large lead), optional quote. |
| `focus` | **Any number of cards** (title + text) and an optional hobby stamp with an icon (`star`, `bike`, `camera`, `music`, `book`, `plane`, `compass`). |
| `values`, `philosophy` | Lists of values and big statement lines. |
| `socials` | Instagram, LinkedIn, X, GitHub, YouTube, TikTok, email or any website. The first one becomes the main button in the top bar and hero. |
| `footer`, `nav`, `lang` | Footer slogan, menu labels, page language (`"en"`, `"nl"`, …). |

**Remove a section** by setting it to `null` (e.g. `values: null,`). It disappears from the page and the menu. Plain text only, no HTML; special characters are escaped for you.

---

## Swapping the photo and the cover picture

1. Put a **square** photo (at least 600×600 px) in `assets/`, for example `assets/me.jpg`. JPG, PNG, WebP and SVG all work.
2. Set `photo: "assets/me.jpg"` in `config.js`.
3. Commit. The GitHub Action (or `npm run build` locally) will **optimise it automatically**: sized AVIF, WebP and JPG versions for the top bar and hero, a round favicon, an Apple touch icon and a 600×600 share image for link previews, all written to `assets/img/`.

**Cover picture:** put a landscape image (at least 1600×700 px) in `assets/` and set `hero.cover` to its path. JPG, PNG and WebP are optimised into three sizes (800/1440/2000 px, AVIF/WebP/JPG) with a 16:7 crop; the generated sunset illustration `assets/cover.svg` is used as-is. Photos you add to individual `places` are used as they are, so keep them around 600×750 px and under ~150 KB.

Without the optimisation step the original file is used as it is. That works, but a big photo makes the page slower, so keep it under ~300 KB if you skip it. The optimiser uses [sharp](https://sharp.pixelplumbing.com/) and only reruns when the photo changes.

---

## Working on your computer

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git && cd YOUR-REPO
npm install          # once: sharp (images), csso + terser (minify)
npm run build        # images → minify → index.html
npm run serve        # preview at http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` | Everything below, in order. |
| `npm run images` | Optimise the photo from `config.js`. |
| `npm run minify` | Regenerate `styles.min.css` and `script.min.js` from `styles.css` and `script.js`. **Do this after any design change.** |
| `node build.js` | Only regenerate `index.html`, `sitemap.xml`, `robots.txt` (needs no `npm install`). |

The page links to `styles.min.css` and `script.min.js`; edit `styles.css` / `script.js` (the readable sources) and re-minify. File versions (`?v=…`) are updated automatically so visitors never see stale files. Colours and spacing are CSS variables at the top of `styles.css`. The page structure is in [`template.html`](template.html) (outer shell) and [`build.js`](build.js) (sections).

---

## Custom domain

Add a `CNAME` file with your domain (or set it under **Settings → Pages**), then set `seo.url: "https://yourdomain.com/"` in `config.js` so canonical links and the sitemap use it.

---

## Fonts and licences

- **Code and design:** MIT, see [LICENSE](LICENSE). Please keep the credit line below.
- **DM Serif Display** (headings) and **DM Sans** (text) are open source under the [SIL Open Font License 1.1](assets/fonts/OFL.txt). They are **self-hosted** in `assets/fonts/` (WOFF2, Latin and Latin Extended), so there are no third-party requests: faster, and friendlier to EU privacy rules. The OFL allows redistribution, so the files and licence text are included in this repository.
- Fonts use `font-display: swap` and the two main files are preloaded.
- Icons are simple inline SVGs (Lucide-style, ISC licence). The cover and avatar are illustrations made for this template, free to use.

---

## Troubleshooting

- **My changes do not show up.** Check the **Actions** tab for a green *Build site* run, then hard-refresh (the Pages CDN can take a minute).
- **The Action fails to push.** See the note under Quick start (Workflow permissions).
- **Page shows "Your Name".** Make sure you committed to the `main` branch and that Pages is set to `main` / root.
- **Build warnings** (printed by `build.js`) tell you about missing photos, bad accent colours or a missing site URL.

---

## Credits

Design by [Omar Elhoushi](https://truziqscripting.github.io/omar-portfolio/). Released under the [MIT licence](LICENSE).

See also: [portfolio-template](https://github.com/TruziqScripting/portfolio-template), the original black-and-white variant.
