#!/usr/bin/env node
/*
 * optimize-images.js — turns the photo named in config.js into small, fast variants.
 *
 *   npm install      (once)
 *   npm run images   (or: npm run build)
 *
 * Creates in assets/img/: avatar-{38,76,114,132,264,396}.{avif,webp,jpg}, avatar-og.jpg (link preview),
 * favicon-64.png, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png, plus cover-{800,1440,2000}.{avif,webp,jpg} and og.jpg
 * (1200×630 link preview) from hero.cover. Skips the work if the photo has not changed.
 * Without these files, build.js simply uses the photo as it is (still works, just heavier).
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

const coverSrc = cfg.hero && cfg.hero.cover ? path.join(__dirname, cfg.hero.cover) : null;
const hasCover = coverSrc && fs.existsSync(coverSrc) && !/\.svg$/i.test(coverSrc);
const input = fs.readFileSync(src);
const stampHash = crypto.createHash("sha1").update(input).update("v5");
const stamp0 = () => { if (hasCover) stampHash.update(fs.readFileSync(coverSrc)); return stampHash.digest("hex"); };
const stamp = stamp0();
const stampFile = path.join(out, ".source");
if (fs.existsSync(stampFile) && fs.readFileSync(stampFile, "utf8") === stamp && fs.existsSync(path.join(out, "avatar-396.avif")) && fs.existsSync(path.join(out, "favicon-64.png")) && fs.existsSync(path.join(out, "icon-512.png")) && (!hasCover || (fs.existsSync(path.join(out, "og.jpg")) && fs.existsSync(path.join(out, "cover-1440.jpg"))))) {
  console.log("✔ images up to date");
  process.exit(0);
}

const isSvg = /\.svg$/i.test(cfg.photo);
const square = (size) => sharp(input, isSvg ? { density: 384 } : {}).rotate().resize(size, size, { fit: "cover", position: "centre" });

(async () => {
  for (const f of fs.readdirSync(out)) if (/^(avatar-|cover-|favicon-|apple-touch|icon-)/.test(f) || f === "og.jpg") fs.unlinkSync(path.join(out, f));
  for (const w of [38, 76, 114, 132, 264, 396]) {
    await square(w).avif({ quality: 55, effort: 6 }).toFile(path.join(out, "avatar-" + w + ".avif"));
    await square(w).webp({ quality: 82 }).toFile(path.join(out, "avatar-" + w + ".webp"));
    await square(w).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(out, "avatar-" + w + ".jpg"));
  }
  await square(600).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(out, "avatar-og.jpg"));
  for (const s of [64, 32]) {
    // Square, with the sand background kept, so the icon reads on dark browser tabs too.
    await square(s).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(out, "favicon-" + s + ".png"));
  }
  await square(180).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(out, "apple-touch-icon.png"));
  for (const s of [192, 512]) await square(s).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(out, "icon-" + s + ".png")); // site.webmanifest
  if (hasCover) {
    // Wide cover picture, 16:7 crop, three sizes.
    const cin = fs.readFileSync(coverSrc);
    for (const w of [800, 1440, 2000]) {
      const mk = () => sharp(cin).rotate().resize(w, Math.round((w * 7) / 16), { fit: "cover", position: "centre" });
      await mk().avif({ quality: 50, effort: 6 }).toFile(path.join(out, "cover-" + w + ".avif"));
      await mk().webp({ quality: 78 }).toFile(path.join(out, "cover-" + w + ".webp"));
      await mk().jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(out, "cover-" + w + ".jpg"));
    }
    // Link-preview image (1200×630) from the same cover.
    await sharp(cin).rotate().resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(out, "og.jpg"));
  }
  fs.writeFileSync(stampFile, stamp);
  console.log("✔ images optimised from " + cfg.photo);
})().catch((e) => { console.error(e); process.exit(1); });
