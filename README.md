# Beyond The Wild

A one-page portfolio for **Beyond The Wild**: travel, animals and nature, personal and professional growth, and the life being built in Portugal. Built on the sand-and-ocean travel template: polaroid hero, postcard journal, boarding-pass Instagram card. Edited from a single config file.

The site keeps the [travel portfolio template](https://github.com/TruziqScripting/portfolio-template-travel) build. There is no framework. `config.js` is baked into real HTML so search engines, link previews and phones get the page without running JavaScript. GitHub Pages hosts it. A push to `main` that changes the config, the design or a photo runs the Build site action and republishes.

![Desktop preview](docs/screenshot-desktop.jpg)

<img src="docs/screenshot-mobile.jpg" alt="Mobile preview" width="260">

## Edit the site

Open [`config.js`](config.js). That file holds the words, the photos and the links.

| What you want to change | Where |
|---|---|
| Brand name, accent colour, logo emblem | `name`, `accent`, `photo` |
| Hero words, cover picture, polaroid caption | `hero`. The cover is `hero.cover`. The polaroid is the logo emblem in `photo`. |
| The "Coming up" ticket on the cover | Filled from the journal posts with `status: "upcoming"`. Set `hero.listTitle` to `null` to hide it. |
| About copy | `about`. The wording is Omar's own, keep it as written. The four cards are the `pillars` list. |
| Pillars and journal filters | `pillars`. The same four drive the About cards and the journal filters. |
| Journal posts | `journal.posts`. The Portugal chapter is the journal intro and the Lisbon notes. |
| Closing statement | `closing` (the sentence) and `closingLines` (how it is split over lines). |
| Instagram | `socials` and `contact`. One card covers follow and collaborations. |
| Creator name | `creatorName`. Leave it empty until the name is confirmed. |
| Menu labels | `nav` |

Delete a section's object (for example `journal`) and it disappears from the page. Adventure frames belong under **Travel & Exploration** (`pillar: "travel"`).

## Logo

The full logo (emblem plus wordmark) is [`assets/logo/beyond-the-wild-logo.jpg`](assets/logo/beyond-the-wild-logo.jpg). The circle emblem on its own, [`assets/logo/emblem.png`](assets/logo/emblem.png), is `photo` in `config.js`. The top bar, the polaroid, the footer, the favicon, the apple touch icon and the app icons in `site.webmanifest` are all made from it by `npm run images`.

## Before launch

Search the repo for `PLACEHOLDER` and replace:

- `creatorName` in `config.js`. It is intentionally empty. The page does not show a personal name until this is set. Then it is used in the page title, the footer and the structured data.
- Every image under `assets/placeholders/` including the cover.
- `seo.url`, `sitemap.xml` and `robots.txt` if you move off GitHub Pages onto a custom domain. Leave `seo.url` empty on GitHub Pages; the build detects it.

Instagram is the only profile. Collaborations are a direct message to that account.

## Add a journal note

1. Copy an object in `journal.posts`.
2. Set `pillar` to `travel`, `nature`, `growth` or `lifestyle`.
3. Point `image` at a photo. It is the postcard on the page and the picture at the top of the popup.
4. Set `status` to `"upcoming"` or `"placeholder"` when the note is not finished. Leave it off for a piece that is ready.
5. Leave `body` as `[]` until you have the story. Add paragraphs there when you do. Every card opens that story in a popup. An empty `body` shows the excerpt and a note to follow on Instagram.

`journal.preview` is how many notes show before **More stories**.

## Build

You do not need a local install to publish. Commit `config.js` or a file in `assets/` to `main`. The action [`.github/workflows/build.yml`](.github/workflows/build.yml) runs `npm run build` and commits the result.

On your computer:

```bash
npm install          # once: sharp (images), csso + terser (minify)
npm run build        # images → minify → index.html, sitemap.xml, robots.txt
npm run serve        # preview at http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` | Optimise images, minify CSS and JS, write `index.html`. |
| `npm run images` | Favicon and avatar sizes from `photo`, cover sizes and the share image from `hero.cover`. |
| `npm run minify` | Regenerate `styles.min.css` and `script.min.js`. Do this after any design change. |
| `node build.js` | Only regenerate the HTML, sitemap and robots file. |

The page links to the minified CSS and JS. Edit `styles.css` and `script.js`, then minify. GitHub Pages needs the [`.nojekyll`](.nojekyll) file, which is already here, so files that start with `_` are published.

## GitHub Pages

**Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)`.**

The live URL for this repository is detected as `https://truziqscripting.github.io/portfolio-template-travel/`. For a custom domain, add a `CNAME` file and set `seo.url` to the full address, including the trailing slash.

If the action cannot push: **Settings → Actions → General → Workflow permissions → Read and write permissions**, then re-run it.

## Fonts and credit

DM Serif Display and DM Sans are self-hosted under the [SIL Open Font License](assets/fonts/OFL.txt). No third-party font request.

This project is built on the travel portfolio template by [Omar Elhoushi](https://truziqscripting.github.io/omar-portfolio/). The template is MIT; see [LICENSE](LICENSE). Please keep this credit.
