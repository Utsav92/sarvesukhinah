// Writes the approved catalogue images as static CDN files in public/m/<id>-480.webp (starting screen), -800.webp and -1600.webp (the 1600 file is a
// 1280px / q72 rendition to keep the deployment small). Public images need no storage service; /media/[id] redirects to
// them when STATIC_MEDIA=1. Reads the local private-uploads folder and scripts/content-seed.json.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const seed = JSON.parse(await fs.readFile("scripts/content-seed.json", "utf8")) as { mediaAsset: { id: string; url: string }[] };
await fs.mkdir("public/m", { recursive: true });
let n = 0, miss = 0, i = 0;
async function worker() {
  while (i < seed.mediaAsset.length) {
    const a = seed.mediaAsset[i++];
    try {
      const orig = await fs.readFile(path.join("private-uploads", a.url));
      await sharp(orig).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 70 }).toFile(`public/m/${a.id}-480.webp`);
      await sharp(orig).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`public/m/${a.id}-800.webp`);
      await sharp(orig).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 72 }).toFile(`public/m/${a.id}-1600.webp`);
      n++;
    } catch { miss++; }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`static images written for ${n} assets (${miss} missing)`);
