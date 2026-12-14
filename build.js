#!/usr/bin/env node
/*
 * build.js — bakes config.js into a plain, crawler-friendly index.html.
 * No dependencies. Run:  node build.js
 *
 *   config.js  +  template.html  ──►  index.html, sitemap.xml, robots.txt
 *
 * The generated index.html contains all your text as real HTML, so search engines,
 * link previews and screen readers see everything without running any JavaScript.
 * Sections: hero (cover, polaroid, ticket), About, Journal (postcard cards + story popup),
 * the closing statement band and the Instagram card.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");

const root = __dirname;
const cfg = require("./config.js");
const warn = (m) => console.warn("⚠  " + m);

// ── helpers ────────────────────────────────────────────────────────────────
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (i) => String(i + 1).padStart(2, "0");
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const exists = (p) => fs.existsSync(path.join(root, p));
const fileVer = (p) => (exists(p) ? crypto.createHash("sha1").update(fs.readFileSync(path.join(root, p))).digest("hex").slice(0, 8) : "0");
const slugify = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "note";
const lines = (v) => arr(v).map((t) => "<span>" + esc(t) + "</span>").join("");

// Public site URL: config.seo.url → GitHub Actions env → git remote → none.
function siteUrl() {
  let u = (cfg.seo && cfg.seo.url) || "";
  const fromRepo = (owner, repo) => {
    owner = owner.toLowerCase();
    return repo.toLowerCase() === owner + ".github.io" ? "https://" + owner + ".github.io/" : "https://" + owner + ".github.io/" + repo + "/";
  };
  if (!u && process.env.GITHUB_REPOSITORY) {
    const [o, r] = process.env.GITHUB_REPOSITORY.split("/");
    u = fromRepo(o, r);
  }
  if (!u) {
    try {
      const remote = cp.execSync("git remote get-url origin", { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
      const m = remote.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/);
      if (m) u = fromRepo(m[1], m[2]);
    } catch (e) { /* not a git checkout */ }
  }
  if (u && !u.endsWith("/")) u += "/";
  return u;
}
const creator = String(cfg.creatorName || "").trim();
const brand = cfg.name || "Beyond The Wild";
const url = siteUrl();
if (!url) warn("No site URL found. Set seo.url in config.js so canonical links, the sitemap and link previews work.");

// ── accent colour ───────────────────────────────────────────────────────────
const PAGE_BG = "#F5EDE0", INK = "#10303A";
const lin = (h, i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const lum = (h) => 0.2126 * lin(h, 1) + 0.7152 * lin(h, 3) + 0.0722 * lin(h, 5);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const toHex = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
const mixBlack = (h, t) => "#" + [1, 3, 5].map((i) => toHex(parseInt(h.slice(i, i + 2), 16) * (1 - t))).join("");
let accent = String(cfg.accent || "#B5451F").trim();
if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(accent)) { warn("accent must be a hex colour like #B5451F. Using terracotta."); accent = "#B5451F"; }
if (accent.length === 4) accent = "#" + accent.slice(1).split("").map((c) => c + c).join("");
accent = accent.toUpperCase();
// Text on accent-coloured buttons: whichever of white / deep ink reads better.
const onAccent = contrast(accent, "#FFFFFF") >= contrast(accent, INK) ? "#FFFFFF" : INK;
// Small accent-coloured text on the sand background: darken the accent until it reaches WCAG AA (4.5:1).
let accentInk = accent;
for (let t = 0; contrast(accentInk, PAGE_BG) < 4.5 && t < 1; t += 0.04) accentInk = mixBlack(accent, t);
if (contrast(accent, PAGE_BG) < 2.5) warn("Your accent colour is very light on the sand background. Buttons stay readable, but a deeper colour looks better.");

// ── photo (optimised variants if present, otherwise the file itself) ───────
if (!exists(cfg.photo)) warn("photo not found: " + cfg.photo);
const hasVariants = exists("assets/img/avatar-264.jpg") && exists("assets/img/avatar-264.avif") && exists("assets/img/avatar-264.webp");
const imgVer = hasVariants ? fileVer("assets/img/avatar-264.jpg") : fileVer(cfg.photo);
const q = (p) => p + "?v=" + imgVer;
function photo(ws, sizes, cls, size, priority) {
  const alt = esc(cfg.photoAlt || cfg.name);
  const attrs = " width=\"" + size + "\" height=\"" + size + "\" " + (priority === true ? "fetchpriority=\"high\"" : priority ? "loading=\"eager\"" : "loading=\"lazy\"") + " decoding=\"async\"";
  if (!hasVariants) return "<img class=\"" + cls + "\" src=\"" + q(cfg.photo) + "\" alt=\"" + alt + "\"" + attrs + ">";
  const set = (ext) => ws.map((x) => q("assets/img/avatar-" + x + "." + ext) + " " + x + "w").join(", ");
  const mid = ws[1];
  return "<picture><source type=\"image/avif\" srcset=\"" + set("avif") + "\" sizes=\"" + sizes + "\"><source type=\"image/webp\" srcset=\"" + set("webp") + "\" sizes=\"" + sizes + "\">" +
    "<img class=\"" + cls + "\" src=\"" + q("assets/img/avatar-" + mid + ".jpg") + "\" srcset=\"" + set("jpg") + "\" sizes=\"" + sizes + "\" alt=\"" + alt + "\"" + attrs + "></picture>";
}

// Wide cover picture: SVG/unknown formats are used as-is, rasters get optimised variants (optimize-images.js).
function cover(hero) {
  if (!hero.cover) return "";
  if (!exists(hero.cover)) { warn("cover not found: " + hero.cover); return ""; }
  const alt = esc(hero.coverAlt || "");
  const sizes = "(max-width: 1200px) 100vw, 1120px";
  if (/\.svg$/i.test(hero.cover) || !exists("assets/img/cover-1440.jpg")) {
    return "<img class=\"cover-img\" src=\"" + hero.cover + "?v=" + fileVer(hero.cover) + "\" alt=\"" + alt + "\" width=\"1600\" height=\"700\" decoding=\"async\" fetchpriority=\"high\">";
  }
  const v = fileVer("assets/img/cover-1440.jpg");
  const set = (ext) => [800, 1440, 2000].map((x) => "assets/img/cover-" + x + "." + ext + "?v=" + v + " " + x + "w").join(", ");
  return "<picture><source type=\"image/avif\" srcset=\"" + set("avif") + "\" sizes=\"" + sizes + "\"><source type=\"image/webp\" srcset=\"" + set("webp") + "\" sizes=\"" + sizes + "\">" +
    "<img class=\"cover-img\" src=\"assets/img/cover-1440.jpg?v=" + v + "\" srcset=\"" + set("jpg") + "\" sizes=\"" + sizes + "\" alt=\"" + alt + "\" width=\"1600\" height=\"700\" decoding=\"async\" fetchpriority=\"high\"></picture>";
}

// ── icons ──────────────────────────────────────────────────────────────────
const svg = (inner, size, sw) => "<svg width=\"" + size + "\" height=\"" + size + "\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"" + (sw || 1.8) + "\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">" + inner + "</svg>";
const ICONS = {
  instagram: "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>",
  linkedin: "<path d=\"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z\"/><rect width=\"4\" height=\"12\" x=\"2\" y=\"9\"/><circle cx=\"4\" cy=\"4\" r=\"2\"/>",
  x: "<path d=\"M4 4l16 16M20 4L4 20\"/>",
  github: "<path d=\"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4\"/><path d=\"M9 18c-4.51 2-5-2-7-2\"/>",
  youtube: "<path d=\"M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17\"/><path d=\"m10 15 5-3-5-3z\"/>",
  tiktok: "<path d=\"M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5\"/>",
  email: "<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"m22 7-10 6L2 7\"/>",
  website: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M2 12h20\"/><path d=\"M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z\"/>",
};
const HOBBY_ICONS = {
  plane: "<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"/>",
  compass: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\"/>",
  star: "<path d=\"m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z\"/>",
  bike: "<circle cx=\"5.5\" cy=\"16.5\" r=\"3.5\"/><circle cx=\"18.5\" cy=\"16.5\" r=\"3.5\"/><path d=\"M5.5 16.5 9 10h5l4.5 6.5\"/><path d=\"M14 10l-1.5-3.5H10\"/><path d=\"M15 6.5h2.5l1 3\"/>",
  camera: "<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>",
  music: "<path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/>",
  book: "<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20\"/>",
};
const NETWORK_NAMES = { instagram: "Instagram", linkedin: "LinkedIn", x: "X", github: "GitHub", youtube: "YouTube", tiktok: "TikTok", email: "Email", website: "Website" };
const VERBS = { instagram: "Follow", linkedin: "Connect", x: "Follow", github: "Follow", youtube: "Subscribe", tiktok: "Follow", email: "Say hi", website: "Visit" };

const socials = arr(cfg.socials).filter((s) => s && s.url).map((s) => {
  const network = ICONS[s.network] ? s.network : "website";
  let href = String(s.url).trim();
  if (network === "email" && !/^mailto:/i.test(href)) href = "mailto:" + href;
  return {
    network, href,
    label: s.label || NETWORK_NAMES[network],
    name: NETWORK_NAMES[network],
    verb: s.verb || VERBS[network],
    ext: !/^mailto:/i.test(href),
  };
});
const linkAttrs = (s) => (s.ext ? " target=\"_blank\" rel=\"noopener\"" : "");
const first = socials[0];

// ── sections ───────────────────────────────────────────────────────────────
const nav = Object.assign({ about: "About", journal: "Journal", contact: "Follow" }, cfg.nav || {});
const navItems = [];
const sections = [];
const h = cfg.hero || {};
const pillars = arr(cfg.pillars);
const pillarLabel = (id) => { const p = pillars.find((x) => x.id === id); return p ? p.label : id; };

// Journal posts: slugs, image and the data the story popup reads.
const jr = cfg.journal;
const usedSlugs = new Set();
const posts = jr ? arr(jr.posts).map((p) => {
  let slug = slugify(p.slug || p.title);
  while (usedSlugs.has(slug)) slug += "-2";
  usedSlugs.add(slug);
  if (p.image && !exists(p.image)) warn("journal image not found: " + p.image);
  const statusWord = { upcoming: "Upcoming", placeholder: "Placeholder" }[p.status] || "";
  return Object.assign({}, p, {
    slug,
    kicker: (statusWord ? statusWord + " · " : "") + pillarLabel(p.pillar),
    meta: [p.date, p.minutes ? p.minutes + " min read" : ""].filter(Boolean).join(" · "),
  });
}) : [];
const withVer = (p) => (!p ? "" : /^https?:\/\//i.test(p) ? p : p + "?v=" + fileVer(p));
const igHref = first && first.network === "instagram" ? first : socials.find((s) => s.network === "instagram");

const coverHtml = cover(h);
const upcoming = posts.filter((p) => p.status === "upcoming");
const ticketList = h.listTitle && upcoming.length ? upcoming : [];
sections.push(
  "  <section class=\"hero\" id=\"top\">\n    <div class=\"wrap hero-copy\">\n" +
  (h.badge ? "      <p class=\"badge\">" + esc(h.badge) + "</p>\n" : "") +
  "      <h1>" + lines(h.headline) + "</h1>\n" +
  (h.intro ? "      <p class=\"lede\">" + esc(h.intro) + "</p>\n" : "") +
  "      <div class=\"actions\">\n" +
  (jr ? "        <a class=\"btn btn-primary\" href=\"#journal\">" + esc(h.cta || "Read the journal") + " <span aria-hidden=\"true\">→</span></a>\n" : "") +
  (cfg.about ? "        <a class=\"btn btn-ghost\" href=\"#about\">" + esc(h.secondaryLabel || "About") + "</a>\n" : "") +
  "      </div>\n    </div>\n" +
  "    <div class=\"wrap\">\n      <div class=\"cover" + (coverHtml ? "" : " no-cover") + "\">\n" +
  (coverHtml ? "        <div class=\"cover-art\">" + coverHtml + "</div>\n" : "") +
  "        <figure class=\"polaroid\">\n          <div class=\"polaroid-frame\"><span class=\"tape\" aria-hidden=\"true\"></span>" + photo([132, 264, 396], "(max-width: 720px) 120px, 168px", "core-photo", 132, "eager") + "</div>\n" +
  (h.caption ? "          <figcaption>" + esc(h.caption) + "</figcaption>\n" : "") +
  "        </figure>\n" +
  (ticketList.length ? "        <div class=\"ticket\">\n          <p class=\"ticket-label\">" + esc(h.listTitle) + "</p>\n          <ol class=\"piece-list\">\n" +
    ticketList.map((p, i) => "            <li><span>" + num(i) + "</span><b><a href=\"#post-" + esc(p.slug) + "\">" + esc(p.title) + "</a></b><em>" + esc(p.date || "") + "</em></li>").join("\n") + "\n          </ol>\n        </div>\n" : "") +
  "      </div>\n    </div>\n  </section>"
);

const head = (s, withIntro, id) =>
  "      <div class=\"section-head\">\n        <span class=\"eyebrow\">" + esc(s.eyebrow) + "</span>\n        <h2" + (id ? " id=\"" + id + "\" tabindex=\"-1\"" : "") + ">" + lines(s.heading) + "</h2>\n" +
  (withIntro && (s.intro || s.text) ? "        <p class=\"prose\">" + esc(s.intro || s.text) + "</p>\n" : "") + "      </div>\n";
const section = (id, body) => "  <section class=\"section reveal\" id=\"" + id + "\">\n    <div class=\"wrap\">\n" + body + "    </div>\n  </section>";

if (cfg.about) {
  const a = cfg.about;
  const before = arr(a.before);
  navItems.push(["about", nav.about]);
  sections.push(section("about",
    head(a, false) + "      <div class=\"about-body\">\n" +
    before.map((p, i) => "        <p class=\"prose" + (i === 0 ? " lead-para" : "") + "\">" + esc(p) + "</p>").join("\n") + "\n" +
    (a.cardsLabel ? "        <p class=\"prose cards-label\">" + esc(a.cardsLabel) + "</p>\n" : "") +
    (pillars.length ? "        <ul class=\"focus-grid pillar-grid\">\n" +
      pillars.map((p) => "          <li><a class=\"card\" href=\"#journal\" data-pillar-link=\"" + esc(p.id) + "\"><span class=\"num\" aria-hidden=\"true\">" + esc(p.emoji || "") + "</span><h3>" + esc(p.label) + "</h3><p>" + esc(p.text) + "</p></a></li>").join("\n") + "\n        </ul>\n" : "") +
    arr(a.after).map((p) => "        <p class=\"prose\">" + esc(p) + "</p>").join("\n") + "\n" +
    (a.signoff ? "        <blockquote class=\"quote\"><p>" + esc(a.signoff) + "</p></blockquote>\n" : "") +
    "      </div>\n"));
}

if (jr) {
  navItems.push(["journal", nav.journal]);
  const preview = jr.preview || 6;
  const filters = pillars.map((p) => "          <button class=\"filter\" type=\"button\" data-filter=\"" + esc(p.id) + "\" aria-pressed=\"false\">" + esc(p.label) + "</button>").join("\n");
  const cards = posts.map((p, i) =>
    "        <button type=\"button\" class=\"place journal-post pv" + (i % 5) + (i >= preview ? " is-extra" : "") + "\" id=\"post-" + esc(p.slug) + "\" data-post=\"" + esc(p.slug) + "\" data-pillar=\"" + esc(p.pillar) + "\" aria-haspopup=\"dialog\" aria-controls=\"story\" aria-label=\"" + esc("Read " + p.title) + "\">" +
    "<span class=\"place-art" + (p.image ? " has-img" : "") + "\">" + (p.image ? "<img src=\"" + esc(withVer(p.image)) + "\" alt=\"" + esc(p.alt || p.title) + "\" width=\"600\" height=\"750\" loading=\"lazy\" decoding=\"async\">" : "") + "</span>" +
    "<span class=\"place-body\">" + (p.date ? "<span class=\"place-year\">" + esc(p.date) + "</span>" : "") + "<span class=\"place-title\">" + esc(p.title) + "</span>" + (p.excerpt ? "<span class=\"place-note\">" + esc(p.excerpt) + "</span>" : "") + "</span></button>").join("\n");
  const data = JSON.stringify(posts.map((p) => ({
    slug: p.slug, title: p.title || "", kicker: p.kicker, meta: p.meta, excerpt: p.excerpt || "",
    image: withVer(p.image || ""), alt: p.alt || p.title || "", body: arr(p.body).map(String),
  }))).replace(/</g, "\\u003c");
  const soon = jr.soon || "The full story is coming soon. Follow along on Instagram.";
  const dialog = "  <dialog class=\"story\" id=\"story\" aria-modal=\"true\" aria-labelledby=\"story-title\">\n" +
    "    <div class=\"story-sheet\">\n" +
    "      <button class=\"story-close btn btn-ghost\" type=\"button\" data-story-close>Close</button>\n" +
    "      <div class=\"story-scroll\">\n" +
    "        <img class=\"story-photo\" alt=\"\" width=\"1200\" height=\"750\">\n" +
    "        <div class=\"story-copy\">\n" +
    "          <p class=\"story-kicker\"></p>\n" +
    "          <h2 id=\"story-title\"></h2>\n" +
    "          <p class=\"story-meta\"></p>\n" +
    "          <p class=\"story-excerpt\"></p>\n" +
    "          <div class=\"story-body\"></div>\n" +
    "          <div class=\"story-soon\">\n" +
    "            <p>" + esc(soon) + "</p>\n" +
    (igHref ? "            <a class=\"btn btn-primary\" href=\"" + esc(igHref.href) + "\"" + linkAttrs(igHref) + ">" + svg(ICONS.instagram, 18, 2) + "Follow on Instagram</a>\n" : "") +
    "          </div>\n" +
    "          <div class=\"story-pager\">\n" +
    "            <button class=\"btn btn-ghost\" type=\"button\" data-story-prev>Previous</button>\n" +
    "            <button class=\"btn btn-ghost\" type=\"button\" data-story-next>Next</button>\n" +
    "          </div>\n" +
    "        </div>\n" +
    "      </div>\n" +
    "    </div>\n" +
    "  </dialog>\n" +
    "  <script type=\"application/json\" id=\"journal-data\">" + data + "<\/script>";
  sections.push(section("journal",
    head(jr, true, "journal-title") +
    "      <div class=\"filters\" role=\"toolbar\" aria-label=\"Filter the journal\">\n" +
    "          <button class=\"filter\" type=\"button\" data-filter=\"all\" aria-pressed=\"true\">All</button>\n" + filters + "\n      </div>\n" +
    "      <div class=\"places-grid journal-list\" data-preview=\"" + preview + "\">\n" + cards + "\n      </div>\n" +
    "      <p class=\"journal-empty\" hidden>Nothing in this chapter yet.</p>\n" +
    (posts.length > preview ? "      <p class=\"journal-more-row\"><button class=\"btn btn-ghost\" type=\"button\" data-journal-more hidden>" + esc(jr.moreLabel || "More stories") + "</button></p>\n" : "")) +
    "\n" + dialog);
}

if (arr(cfg.closingLines).length) {
  sections.push("  <section class=\"section close philosophy reveal\" id=\"closing\" aria-label=\"" + esc(cfg.closing || "") + "\">\n    <div class=\"wrap\">\n      <p class=\"statement-big\" role=\"presentation\">\n" +
    arr(cfg.closingLines).map((l) => "        <span>" + esc(l) + "</span>").join("\n") + "\n      </p>\n    </div>\n  </section>");
}

if (cfg.contact && socials.length) {
  const c = cfg.contact;
  navItems.push(["contact", nav.contact]);
  const card = (s) => "      <a class=\"ig-card\" href=\"" + esc(s.href) + "\"" + linkAttrs(s) + ">\n        <span class=\"ig-mark\" aria-hidden=\"true\">" + svg(ICONS[s.network], 22, 1.8) + "</span>\n        <span class=\"ig-copy\"><strong>" + esc(s.label) + "</strong><span>" + esc(s.name) + "</span></span>\n        <span class=\"ig-go\">" + esc(s.verb) + "</span>\n      </a>\n";
  sections.push(section("contact", head(c, true) +
    "      <div class=\"contact-cards\">\n" + socials.map(card).join("") + "      </div>\n"));
}

// ── head / meta ────────────────────────────────────────────────────────────
const seo = cfg.seo || {};
const title = creator ? creator + " — " + brand : (seo.title || brand);
const description = seo.description || "";
// Link preview: the wide cover cropped to 1200×630 (og.jpg) when it exists, else the square logo emblem.
const ogWide = exists("assets/img/og.jpg");
const ogImgFile = ogWide ? "assets/img/og.jpg" : exists("assets/img/avatar-og.jpg") ? "assets/img/avatar-og.jpg" : cfg.photo;
const ogImgUrl = url ? url + ogImgFile + "?v=" + fileVer(ogImgFile) : "";
const ogIsSvg = /\.svg$/i.test(ogImgFile);
const jsonld = JSON.stringify(Object.assign(
  { "@context": "https://schema.org", "@type": "WebSite", name: brand },
  description ? { description } : {},
  url ? { url } : {},
  creator ? { author: { "@type": "Person", name: creator } } : { publisher: { "@type": "Organization", name: brand } },
  ogImgUrl && !ogIsSvg ? { image: ogImgUrl } : {},
  socials.some((s) => s.ext) ? { sameAs: socials.filter((s) => s.ext).map((s) => s.href) } : {}
)).replace(/</g, "\\u003c");
const icons = exists("assets/img/favicon-64.png")
  ? ["<link rel=\"icon\" type=\"image/png\" sizes=\"64x64\" href=\"assets/img/favicon-64.png?v=" + imgVer + "\">",
     "<link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"assets/img/favicon-32.png?v=" + imgVer + "\">",
     "<link rel=\"apple-touch-icon\" href=\"assets/img/apple-touch-icon.png?v=" + imgVer + "\">"].join("\n") + "\n"
  : "<link rel=\"icon\" href=\"" + q(cfg.photo) + "\">\n";

const vars = {
  lang: esc(cfg.lang || "en"), title: esc(title), description: esc(description), name: esc(creator || brand), brand: esc(brand),
  canonical: url ? "<link rel=\"canonical\" href=\"" + esc(url) + "\">\n" : "",
  ogUrl: url ? "<meta property=\"og:url\" content=\"" + esc(url) + "\">\n" : "",
  ogImage: ogImgUrl && !ogIsSvg
    ? "<meta property=\"og:image\" content=\"" + esc(ogImgUrl) + "\">\n<meta property=\"og:image:width\" content=\"" + (ogWide ? 1200 : 600) + "\">\n<meta property=\"og:image:height\" content=\"" + (ogWide ? 630 : 600) + "\">\n<meta property=\"og:image:alt\" content=\"" + esc(seo.imageAlt || brand) + "\">\n<meta name=\"twitter:card\" content=\"summary_large_image\">\n<meta name=\"twitter:image\" content=\"" + esc(ogImgUrl) + "\">\n<meta name=\"twitter:image:alt\" content=\"" + esc(seo.imageAlt || brand) + "\">\n"
    : "<meta name=\"twitter:card\" content=\"summary\">\n",
  jsonld, icons,
  cssVer: fileVer("styles.min.css"), jsVer: fileVer("script.min.js"),
  accent, onAccent, accentInk,
  topAvatar: photo([38, 76, 114], "(max-width: 767px) 36px, 38px", "avatar", 38, "eager"),
  siteName: esc(brand),
  footAvatar: photo([38, 76, 114], "38px", "avatar", 38, false),
  nav: navItems.map(([id, label]) => "<a href=\"#" + id + "\">" + esc(label) + "</a>").join("\n      "),
  topCta: first ? "<a class=\"btn btn-primary top-cta\" href=\"" + esc(first.href) + "\"" + linkAttrs(first) + ">" + esc(first.name) + "</a>" : "",
  main: sections.join("\n\n"),
  footerSlogan: (cfg.footer && cfg.footer.slogan) ? "<p class=\"slogan\">" + esc(cfg.footer.slogan) + "</p>" : "",
  footerCreator: creator ? " · " + esc(creator) : "",
  footNav: navItems.map(([id, label]) => "<li><a href=\"#" + id + "\">" + esc(label) + "</a></li>").join("\n        "),
  footSocials: socials.length
    ? "<div>\n      <p class=\"footer-label\">Follow</p>\n      <ul class=\"footer-links\">\n        " +
      socials.map((s) => "<li><a href=\"" + esc(s.href) + "\"" + linkAttrs(s) + ">" + esc(s.label === s.name ? s.name : s.name + " " + s.label) + "</a></li>").join("\n        ") + "\n      </ul>\n    </div>"
    : "",
  year: String(new Date().getFullYear()),
};

let html = fs.readFileSync(path.join(root, "template.html"), "utf8");
html = html.replace(/\{\{\{(\w+)\}\}\}/g, (m, k) => (k in vars ? vars[k] : m)).replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
const left = html.match(/\{\{\{?\w+\}?\}\}/g);
if (left) warn("Unresolved placeholders in template.html: " + left.join(", "));

fs.writeFileSync(path.join(root, "index.html"), html);
fs.writeFileSync(path.join(root, "robots.txt"), "User-agent: *\nAllow: /\n" + (url ? "\nSitemap: " + url + "sitemap.xml\n" : ""));
if (url) {
  fs.writeFileSync(path.join(root, "sitemap.xml"), "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n  <url><loc>" + esc(url) + "</loc></url>\n</urlset>\n");
} else if (exists("sitemap.xml")) fs.unlinkSync(path.join(root, "sitemap.xml"));
console.log("✔ index.html built for " + brand + (url ? " → " + url : ""));
