#!/usr/bin/env node
/*
 * optimize-images.js — favicon from config.photo, and a full-bleed hero from config.hero.image.
 *
 *   npm install      (once)
 *   npm run images   (or: npm run build)
 *
 * Creates in assets/img/:
 *   avatar sizes, favicons, apple touch icon (from the mark / photo)
 *   hero-800/1200/1600/2000 avif, webp, jpg (width-only, no crop) and og.jpg (1200×630)
 * Skips the work if those source files have not changed.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cfg = require("./config.js");

let sharp;
try { sharp = require("sharp"); } catch (e) {
  console.error("sharp is not installed. Run:  npm install");
  process.exit(1);
}

const src = path.join(__dirname, cfg.photo);
if (!fs.existsSync(src)) { console.error("Photo not found: " + cfg.photo + " (check config.js)"); process.exit(1); }
const out = path.join(__dirname, "assets", "img");
fs.mkdirSync(out, { recursive: true });

const heroRel = cfg.hero && cfg.hero.image;
const heroSrc = heroRel ? path.join(__dirname, heroRel) : null;
const hasHero = heroSrc && fs.existsSync(heroSrc) && !/\.svg$/i.test(heroSrc);
const coverSrc = cfg.hero && cfg.hero.cover ? path.join(__dirname, cfg.hero.cover) : null;
const hasCover = coverSrc && fs.existsSync(coverSrc) && !/\.svg$/i.test(coverSrc) && coverSrc !== heroSrc;

const input = fs.readFileSync(src);
const stampHash = crypto.createHash("sha1").update(input).update("v3");
if (hasHero) stampHash.update(fs.readFileSync(heroSrc));
if (hasCover) stampHash.update(fs.readFileSync(coverSrc));
const stamp = stampHash.digest("hex");
const stampFile = path.join(out, ".source");
const heroReady = !hasHero || (fs.existsSync(path.join(out, "hero-1600.avif")) && fs.existsSync(path.join(out, "og.jpg")));
if (fs.existsSync(stampFile) && fs.readFileSync(stampFile, "utf8") === stamp && fs.existsSync(path.join(out, "avatar-396.avif")) && fs.existsSync(path.join(out, "favicon-64.png")) && heroReady) {
  console.log("✔ images up to date");
  process.exit(0);
}

const isSvg = /\.svg$/i.test(cfg.photo);
const square = (size) => sharp(input, isSvg ? { density: 384 } : {}).rotate().resize(size, size, { fit: "cover", position: "centre" });
const circle = (size) => Buffer.from("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"" + size + "\" height=\"" + size + "\"><circle cx=\"" + size / 2 + "\" cy=\"" + size / 2 + "\" r=\"" + size / 2 + "\"/></svg>");

(async () => {
  for (const f of fs.readdirSync(out)) if (/^(avatar-|cover-|hero-|favicon-|apple-touch)/.test(f) || f === "og.jpg") fs.unlinkSync(path.join(out, f));
  for (const w of [38, 76, 114, 132, 264, 396]) {
    await square(w).avif({ quality: 55, effort: 6 }).toFile(path.join(out, "avatar-" + w + ".avif"));
    await square(w).webp({ quality: 82 }).toFile(path.join(out, "avatar-" + w + ".webp"));
    await square(w).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(out, "avatar-" + w + ".jpg"));
  }
  await square(600).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(out, "avatar-og.jpg"));
  for (const s of [64, 32]) {
    const buf = await square(s).png().toBuffer();
    await sharp(buf).composite([{ input: circle(s), blend: "dest-in" }]).png({ compressionLevel: 9 }).toFile(path.join(out, "favicon-" + s + ".png"));
  }
  await square(180).png({ compressionLevel: 9 }).toFile(path.join(out, "apple-touch-icon.png"));

  if (hasHero) {
    const cin = fs.readFileSync(heroSrc);
    for (const w of [800, 1200, 1600, 2000]) {
      const mk = () => sharp(cin).rotate().resize({ width: w, withoutEnlargement: true });
      await mk().avif({ quality: 48, effort: 5 }).toFile(path.join(out, "hero-" + w + ".avif"));
      await mk().webp({ quality: 74 }).toFile(path.join(out, "hero-" + w + ".webp"));
      await mk().jpeg({ quality: 76, mozjpeg: true }).toFile(path.join(out, "hero-" + w + ".jpg"));
    }
    await sharp(cin).rotate().resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(out, "og.jpg"));
  }

  if (hasCover) {
    const cin = fs.readFileSync(coverSrc);
    for (const w of [800, 1440, 2000]) {
      const mk = () => sharp(cin).rotate().resize(w, Math.round((w * 7) / 16), { fit: "cover", position: "centre" });
      await mk().avif({ quality: 50, effort: 5 }).toFile(path.join(out, "cover-" + w + ".avif"));
      await mk().webp({ quality: 78 }).toFile(path.join(out, "cover-" + w + ".webp"));
      await mk().jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(out, "cover-" + w + ".jpg"));
    }
  }

  fs.writeFileSync(stampFile, stamp);
  console.log("✔ images optimised" + (hasHero ? " (hero + mark)" : " from " + cfg.photo));
})().catch((e) => { console.error(e); process.exit(1); });
