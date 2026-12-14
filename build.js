#!/usr/bin/env node
/*
 * build.js — bakes config.js into a plain, crawler-friendly index.html.
 * No dependencies. Run:  node build.js
 *
 *   config.js  +  template.html  ──►  index.html, sitemap.xml, robots.txt
 *
 * Section order comes from config.sections. Each key has a renderer below.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");

const root = __dirname;
const cfg = require("./config.js");
const warn = (m) => console.warn("⚠  " + m);

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const exists = (p) => p && fs.existsSync(path.join(root, p));
const fileVer = (p) => (exists(p) ? crypto.createHash("sha1").update(fs.readFileSync(path.join(root, p))).digest("hex").slice(0, 8) : "0");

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
const url = siteUrl();
if (!url) warn("No site URL found. Set seo.url in config.js so canonical links, the sitemap and link previews work.");

function normHex(h, fallback) {
  let x = String(h || fallback).trim();
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(x)) return fallback;
  if (x.length === 4) x = "#" + x.slice(1).split("").map((c) => c + c).join("");
  return x.toUpperCase();
}
const lin = (h, i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const lum = (h) => 0.2126 * lin(h, 1) + 0.7152 * lin(h, 3) + 0.0722 * lin(h, 5);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const toHex = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
const mix = (h, t, toward) => "#" + [1, 3, 5].map((i) => toHex(parseInt(h.slice(i, i + 2), 16) + (toward - parseInt(h.slice(i, i + 2), 16)) * t)).join("");

const PAGE_BG = normHex(cfg.background, "#0C0E0C");
const DARK = "#0C0E0C";
const SAND = "#E7DCC8";
let accent = normHex(cfg.accent, "#C56B4A");
if (accent !== String(cfg.accent || "").trim().toUpperCase() && !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(cfg.accent || "").trim())) {
  warn("accent must be a hex colour like #C56B4A. Using clay.");
}
const onAccent = contrast(accent, "#FFFFFF") >= contrast(accent, DARK) ? "#FFFFFF" : DARK;
let accentInk = accent;
const inkToward = lum(PAGE_BG) < 0.4 ? 255 : 0;
for (let t = 0; contrast(accentInk, PAGE_BG) < 4.5 && t < 1; t += 0.04) accentInk = mix(accent, t, inkToward);
let accentDeep = accent;
for (let t = 0; contrast(accentDeep, SAND) < 4.5 && t < 1; t += 0.04) accentDeep = mix(accent, t, 0);

function safeUrl(u) {
  const s = String(u == null ? "" : u).trim();
  if (!s) return "";
  if (/^(https?:\/\/|mailto:|#|assets\/|\.\/)/i.test(s)) return s;
  warn("Blocked URL: " + s);
  return "";
}
function withVer(p) {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  return p + "?v=" + fileVer(p);
}

const pillars = arr(cfg.pillars);
function pillarById(id) { return pillars.find((p) => p.id === id); }
function pillarLabel(id) { const p = pillarById(id); return p ? p.label : id; }
function idFor(key) {
  const found = arr(cfg.sections).find((s) => s && s.key === key);
  return found && found.id ? found.id : key;
}

const PLAY = '<svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true"><path d="M1 1.2v13.6L13 8 1 1.2z"/></svg>';

function imgTag(src, alt, o) {
  o = o || {};
  if (!src) return "";
  if (!/^https?:\/\//i.test(src) && !exists(src)) warn("image not found: " + src);
  const attrs = [
    o.className ? 'class="' + o.className + '"' : "",
    'src="' + esc(withVer(src)) + '"',
    'alt="' + esc(alt || "") + '"',
  ].filter(Boolean);
  if (o.width) attrs.push('width="' + o.width + '"');
  if (o.height) attrs.push('height="' + o.height + '"');
  if (o.sizes) attrs.push('sizes="' + o.sizes + '"');
  attrs.push(o.priority ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"');
  return "<img " + attrs.join(" ") + ">";
}

function heroPicture(hero) {
  const src = hero.image;
  if (!src) return "";
  if (!exists(src)) { warn("hero image not found: " + src); return ""; }
  const sizes = "100vw";
  if (exists("assets/img/hero-1600.jpg") && exists("assets/img/hero-1600.avif")) {
    const v = fileVer("assets/img/hero-1600.jpg");
    const widths = [800, 1200, 1600, 2000].filter((w) => exists("assets/img/hero-" + w + ".jpg"));
    const set = (ext) => widths.map((w) => "assets/img/hero-" + w + "." + ext + "?v=" + v + " " + w + "w").join(", ");
    const mid = widths.indexOf(1600) >= 0 ? 1600 : widths[widths.length - 1];
    return '<picture><source type="image/avif" srcset="' + set("avif") + '" sizes="' + sizes + '">' +
      '<source type="image/webp" srcset="' + set("webp") + '" sizes="' + sizes + '">' +
      '<img src="assets/img/hero-' + mid + '.jpg?v=' + v + '" srcset="' + set("jpg") + '" sizes="' + sizes + '" alt="" width="2400" height="1600" decoding="async" fetchpriority="high"></picture>';
  }
  return imgTag(src, "", { width: 2400, height: 1600, priority: true });
}

const NETWORK_NAMES = { instagram: "Instagram", linkedin: "LinkedIn", x: "X", github: "GitHub", youtube: "YouTube", tiktok: "TikTok", email: "Email", website: "Website" };
const socials = arr(cfg.socials).filter((s) => s && s.url).map((s) => {
  const network = NETWORK_NAMES[s.network] ? s.network : "website";
  let raw = String(s.url).trim();
  if (network === "email" && !/^mailto:/i.test(raw)) raw = "mailto:" + raw;
  const href = safeUrl(raw);
  return {
    network,
    href,
    label: s.label || NETWORK_NAMES[network] || "Link",
    name: NETWORK_NAMES[network] || "Link",
    verb: s.verb || "Open",
    placeholder: !!s.placeholder,
    place: s.place || "social",
    ext: href && !/^mailto:/i.test(href),
  };
}).filter((s) => s.href);

function linkAttrs(s) {
  if (!s.ext) return "";
  const rel = s.network === "instagram" ? "noopener noreferrer me" : "noopener noreferrer";
  return ' target="_blank" rel="' + rel + '"';
}
const instagram = socials.find((s) => s.network === "instagram");
const IG_ICON = "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>";
function igPill(label, primary) {
  if (!instagram) return "";
  return '<a class="ig-pill' + (primary ? " ig-pill-primary" : "") + '" href="' + esc(instagram.href) + '"' + linkAttrs(instagram) + ">" + esc(label) + "</a>";
}
function igCard(follow, collab) {
  if (!instagram) return "";
  return '<div class="ig-card">' +
    '<span class="ig-id"><span class="ig-icon" aria-hidden="true">' + IG_ICON + "</span>" +
    '<span class="ig-handle">' + esc(instagram.label) + "</span></span>" +
    '<span class="ig-actions">' + igPill(follow, true) + igPill(collab, false) + "</span></div>";
}

function paras(list, cls) {
  return arr(list).map((p) => '        <p' + (cls ? ' class="' + cls + '"' : "") + ">" + esc(p) + "</p>").join("\n") + "\n";
}

function slugify(value) {
  const slug = String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug || "note";
}

const renderers = {
  hero(section) {
    const h = cfg.hero;
    const work = idFor("journal");
    const video = safeUrl(h.video);
    return '  <section class="hero" id="' + esc(section.id) + '" aria-label="Introduction">\n' +
      '    <div class="hero-media" aria-hidden="true">\n' +
      "      " + heroPicture(h) + "\n" +
      (video ? '      <video class="hero-video" data-hero-video data-src="' + esc(video) + '" poster="' + esc(withVer(h.image)) + '" muted loop playsinline preload="none"></video>\n' : "") +
      '      <div class="hero-shade"></div>\n' +
      "    </div>\n" +
      '    <div class="hero-copy">\n' +
      "      <h1>\n        <span>" + esc(h.titleLead) + '</span>\n        <span class="mid">' + esc(h.titleMid) + "</span>\n        <span>" + esc(h.titleEnd) + "</span>\n      </h1>\n" +
      (h.tagline ? '      <p class="tagline">' + esc(h.tagline) + "</p>\n" : "") +
      (cfg.journal ? '      <a class="btn" href="#' + esc(work) + '">' + esc(h.cta || "Read the journal") + ' <span aria-hidden="true">→</span></a>\n' : "") +
      "    </div>\n  </section>";
  },

  about(section) {
    const a = cfg.about;
    const before = arr(a.before);
    const lead = before[0] || "";
    const opening = before.slice(1);
    const cards = pillars.map((p) =>
      '        <li><a class="pillar-card" href="#' + esc(idFor("journal")) + '" data-pillar-link="' + esc(p.id) + '">' +
      '<span class="pillar-emoji" aria-hidden="true">' + (p.emoji || "") + "</span>" +
      "<span><span class=\"pillar-title\">" + esc(p.label) + "</span>" +
      '<span class="pillar-text">' + esc(p.text) + "</span></span></a></li>"
    ).join("\n");
    return '  <section class="section about reveal" id="' + esc(section.id) + '" aria-labelledby="' + esc(section.id) + '-title">\n' +
      '    <div class="read">\n' +
      '      <h2 class="display" id="' + esc(section.id) + '-title">' + esc(a.heading) + "</h2>\n" +
      (lead ? '      <p class="lead">' + esc(lead) + "</p>\n" : "") +
      (opening.length ? '      <div class="prose">\n' + paras(opening) + "      </div>\n" : "") +
      (a.cardsLabel ? '      <p class="cards-label">' + esc(a.cardsLabel) + "</p>\n" : "") +
      '      <ul class="pillar-cards">\n' + cards + "\n      </ul>\n" +
      '      <div class="prose">\n' + paras(a.after) +
      (a.signoff ? '        <p class="signoff">' + esc(a.signoff) + "</p>\n" : "") +
      (cfg.closing ? '        <p class="about-closing">' + esc(cfg.closing) + "</p>\n" : "") +
      "      </div>\n" +
      "    </div>\n  </section>";
  },

  journal(section) {
    const j = cfg.journal;
    const posts = arr(j.posts);
    const preview = j.preview || 6;
    const filters = pillars.map((pl) =>
      '          <button class="filter" type="button" data-filter="' + esc(pl.id) + '" aria-pressed="false">' + esc(pl.label) + "</button>"
    ).join("\n");
    const statusWord = { upcoming: "Upcoming", placeholder: "Placeholder" };
    const usedSlugs = new Set();
    const records = [];
    const cards = posts.map((post, i) => {
      let slug = slugify(post.slug || post.title);
      while (usedSlugs.has(slug)) slug += "-2";
      usedSlugs.add(slug);
      const status = statusWord[post.status] || "";
      const kicker = (status ? status + " · " : "") + pillarLabel(post.pillar);
      const meta = [post.date, post.minutes ? post.minutes + " min read" : ""].filter(Boolean).join(" · ");
      const thumb = imgTag(post.image, "", { width: 320, height: 200, className: "journal-thumb" });
      const text = '<div class="journal-body"><p class="journal-kicker">' + esc(kicker) + "</p><h3>" + esc(post.title) + "</h3>" +
        (post.excerpt ? '<p class="journal-excerpt">' + esc(post.excerpt) + "</p>" : "") +
        (meta ? '<p class="journal-meta"><span>' + esc(meta) + '</span><span class="journal-cue">Read</span></p>' : '<p class="journal-meta"><span class="journal-cue">Read</span></p>') +
        "</div>";
      const cls = "journal-post" + (i >= preview ? " is-extra" : "");
      records.push({
        slug,
        title: post.title || "",
        kicker,
        meta,
        excerpt: post.excerpt || "",
        image: withVer(post.image || ""),
        alt: post.alt || post.title || "",
        body: arr(post.body).map((p) => String(p)),
      });
      return '        <button type="button" class="' + cls + '" id="post-' + esc(slug) + '" data-post="' + esc(slug) + '" data-pillar="' + esc(post.pillar) + '" aria-haspopup="dialog" aria-controls="story" aria-label="' + esc("Read " + (post.title || "story")) + '">' + thumb + text + "</button>";
    }).join("\n");
    const count = posts.length === 1 ? "1 note" : posts.length + " notes";
    const more = posts.length > preview
      ? '      <button class="btn journal-more" type="button" data-journal-more hidden>' + esc(j.moreLabel || "More stories") + "</button>\n"
      : "";
    const data = JSON.stringify(records).replace(/</g, "\\u003c");
    const soon = j.soon || "The full story is coming soon. Follow along on Instagram.";
    const dialog = '  <dialog class="story" id="story" role="dialog" aria-modal="true" aria-labelledby="story-title">\n' +
      '    <div class="story-sheet">\n' +
      '      <button class="story-close" type="button" data-story-close>Close</button>\n' +
      '      <div class="story-scroll">\n' +
      '        <img class="story-photo" alt="" width="1200" height="750">\n' +
      '        <div class="story-copy">\n' +
      '          <p class="story-kicker"></p>\n' +
      '          <h2 class="display" id="story-title"></h2>\n' +
      '          <p class="story-meta"></p>\n' +
      '          <p class="story-excerpt"></p>\n' +
      '          <div class="story-body prose"></div>\n' +
      '          <div class="story-soon">\n' +
      '            <p>' + esc(soon) + "</p>\n" +
      "            " + igPill("Follow the journey", true) + "\n" +
      "          </div>\n" +
      '          <div class="story-pager">\n' +
      '            <button class="story-navbtn" type="button" data-story-prev>Previous</button>\n' +
      '            <button class="story-navbtn" type="button" data-story-next>Next</button>\n' +
      "          </div>\n" +
      "        </div>\n" +
      "      </div>\n" +
      "    </div>\n" +
      "  </dialog>\n" +
      '  <script type="application/json" id="journal-data">' + data + "</script>";
    return '  <section class="section journal reveal" id="' + esc(section.id) + '" aria-labelledby="' + esc(section.id) + '-title">\n' +
      '    <div class="read">\n' +
      '      <h2 class="display" id="' + esc(section.id) + '-title" tabindex="-1">' + esc(j.heading) + "</h2>\n" +
      (j.intro ? '      <p class="lede">' + esc(j.intro) + "</p>\n" : "") +
      '      <div class="filters-fade">\n' +
      '        <div class="filters" role="toolbar" aria-label="Filter the journal">\n' +
      '          <button class="filter" type="button" data-filter="all" aria-pressed="true">All</button>\n' +
      filters + "\n        </div>\n      </div>\n" +
      '      <p class="count" data-count aria-live="polite">' + count + "</p>\n" +
      '      <div class="journal-list" data-preview="' + preview + '">\n' + cards + "\n      </div>\n" +
      '      <p class="journal-empty" hidden>Nothing in this chapter yet.</p>\n' +
      more +
      "    </div>\n  </section>\n\n" + dialog;
  },

  social(section) {
    const s = cfg.social;
    return '  <section class="section social reveal" id="' + esc(section.id) + '" aria-labelledby="' + esc(section.id) + '-title">\n' +
      '    <div class="read">\n' +
      '      <h2 class="display" id="' + esc(section.id) + '-title">' + esc(s.heading) + "</h2>\n" +
      (s.intro ? '      <p class="lede">' + esc(s.intro) + "</p>\n" : "") +
      "      " + igCard(s.follow || "Follow the journey", s.collab || "DM for collabs") + "\n" +
      "    </div>\n  </section>";
  },

  footer(section) {
    const name = (cfg.creatorName && String(cfg.creatorName).trim()) || "";
    const links = navItems.map(([id, label]) => '<a href="#' + esc(id) + '">' + esc(label) + "</a>").join("");
    return '  <footer class="footer" id="' + esc(section.id) + '">\n' +
      '    <p class="closing">' + esc(cfg.closing || "") + "</p>\n" +
      (links ? '    <nav class="footer-nav" aria-label="Sections">' + links + "</nav>\n" : "") +
      '    <div class="footer-row">\n' +
      (name ? "      <span>" + esc(name) + "</span>\n" : "") +
      '      <span>© <span id="year">' + String(new Date().getFullYear()) + "</span> " + esc(cfg.name) + "</span>\n" +
      "    </div>\n" +
      "  </footer>";
  },
};

const rendered = [];
const navItems = [];
const plan = [];
arr(cfg.sections).forEach((section) => {
  if (!section || !section.key) return;
  if (!renderers[section.key]) { warn("Unknown section key: " + section.key + " (add a renderer in build.js)"); return; }
  if (cfg[section.key] == null) return;
  if (section.nav) navItems.push([section.id, section.nav]);
  plan.push(section);
});
plan.forEach((section) => rendered.push(renderers[section.key](section)));

const navHtml = navItems.map(([id, label]) => '<a href="#' + esc(id) + '" data-nav>' + esc(label) + "</a>").join("\n      ");
const menuHtml = navItems.map(([id, label]) => '<a href="#' + esc(id) + '">' + esc(label) + "</a>").join("\n      ");

const seo = cfg.seo || {};
const creator = String(cfg.creatorName || "").trim();
const brand = cfg.name || "Beyond The Wild";
const title = creator ? creator + " — " + brand : (seo.title || brand);
const description = seo.description || "";
const ogFile = exists("assets/img/og.jpg") ? "assets/img/og.jpg" : (cfg.hero && exists(cfg.hero.image) ? cfg.hero.image : "");
const ogImgUrl = ogFile && url ? url + ogFile + "?v=" + fileVer(ogFile) : (ogFile && !url ? "" : "");
const ogIsSvg = /\.svg$/i.test(ogFile);
const ogW = ogFile === "assets/img/og.jpg" ? "1200" : "2400";
const ogH = ogFile === "assets/img/og.jpg" ? "630" : "1600";
const publicSocials = socials.filter((s) => s.ext && !s.placeholder);
const jsonld = JSON.stringify(Object.assign(
  { "@context": "https://schema.org", "@type": "WebSite", name: brand },
  description ? { description } : {},
  url ? { url } : {},
  creator ? { author: { "@type": "Person", name: creator } } : { publisher: { "@type": "Organization", name: brand } },
  publicSocials.length ? { sameAs: publicSocials.map((s) => s.href) } : {}
)).replace(/</g, "\\u003c");

const imgVer = fileVer(exists("assets/img/favicon-64.png") ? "assets/img/favicon-64.png" : cfg.photo);
const icons = [
  exists("assets/mark.svg") ? '<link rel="icon" href="assets/mark.svg" type="image/svg+xml">' : "",
  exists("assets/img/favicon-64.png") ? '<link rel="icon" type="image/png" sizes="64x64" href="assets/img/favicon-64.png?v=' + imgVer + '">' : "",
  exists("assets/img/favicon-32.png") ? '<link rel="icon" type="image/png" sizes="32x32" href="assets/img/favicon-32.png?v=' + imgVer + '">' : "",
  exists("assets/img/apple-touch-icon.png") ? '<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png?v=' + imgVer + '">' : "",
].filter(Boolean).join("\n") + "\n";

const ogImage = ogImgUrl && !ogIsSvg
  ? '<meta property="og:image" content="' + esc(ogImgUrl) + '">\n' +
    '<meta property="og:image:width" content="' + ogW + '">\n' +
    '<meta property="og:image:height" content="' + ogH + '">\n' +
    '<meta property="og:image:alt" content="' + esc(seo.imageAlt || brand) + '">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<meta name="twitter:image" content="' + esc(ogImgUrl) + '">\n' +
    '<meta name="twitter:image:alt" content="' + esc(seo.imageAlt || brand) + '">\n'
  : '<meta name="twitter:card" content="summary">\n';

const home = arr(cfg.sections).find((s) => s && s.key === "hero");
const vars = {
  lang: esc(cfg.lang || "en"),
  title: esc(title),
  description: esc(description),
  name: esc(creator || brand),
  canonical: url ? '<link rel="canonical" href="' + esc(url) + '">\n' : "",
  ogUrl: url ? '<meta property="og:url" content="' + esc(url) + '">\n' : "",
  ogImage,
  jsonld,
  icons,
  themeColor: PAGE_BG,
  cssVer: fileVer("styles.min.css"),
  jsVer: fileVer("script.min.js"),
  accent, onAccent, accentInk, accentDeep,
  wordmark: esc(cfg.wordmark || brand),
  homeId: esc(home && home.id ? home.id : "top"),
  nav: navHtml,
  menuNav: menuHtml,
  menuNote: esc(cfg.menuNote || ""),
  main: rendered.join("\n\n"),
};

let html = fs.readFileSync(path.join(root, "template.html"), "utf8");
html = html.replace(/\{\{\{(\w+)\}\}\}/g, (m, k) => (k in vars ? vars[k] : m)).replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
const left = html.match(/\{\{\{?\w+\}?\}\}/g);
if (left) warn("Unresolved placeholders in template.html: " + left.join(", "));

fs.writeFileSync(path.join(root, "index.html"), html);
fs.writeFileSync(path.join(root, "robots.txt"), "User-agent: *\nAllow: /\n" + (url ? "\nSitemap: " + url + "sitemap.xml\n" : ""));
if (url) {
  fs.writeFileSync(path.join(root, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>' + esc(url) + "</loc></url>\n</urlset>\n");
} else if (exists("sitemap.xml")) fs.unlinkSync(path.join(root, "sitemap.xml"));
console.log("✔ index.html built for " + brand + (creator ? " (" + creator + ")" : "") + (url ? " → " + url : ""));
