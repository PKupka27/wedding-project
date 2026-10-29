#!/usr/bin/env node
/**
 * Hromadné nahrání fotek do alba přes admin API (presigned PUT) – tok „na klíč“.
 *
 *   ADMIN_API_KEY=… node scripts/ingest.mjs --slug janapetr12062027 --dir ./fotky/janapetr [--dry-run]
 *
 * - podsložky = kapitoly (název složky → id kapitoly bez diakritiky, např. "Obřad" → "obrad");
 *   soubory přímo v --dir jdou do --chapter (výchozí "obrad")
 * - zmenší (2560 px / q85 + náhled 800 px / q80, JPEG), otočí podle EXIF, HEIC přes heic-convert
 * - nahraje paralelně (--concurrency, výchozí 4), 3 pokusy na fotku, po chybě pokračuje
 * - manifest <dir>/.ingest.json: už nahrané soubory se při opakování přeskočí
 * - žádné S3 credentials: jen admin API (POST …/photos/upload-url → PUT → POST …/photos)
 *
 * Env: ADMIN_API_KEY (povinné mimo --dry-run), API_URL (výchozí https://api.dneszitranavzdy.cz/api).
 */
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".tif", ".tiff"]);
const CACHE_CONTROL = "private, max-age=31536000, immutable";   // musí sedět s podpisem z BE, jinak S3 403
const MAX_BYTES = 15 * 1024 * 1024;

const { values: opt } = parseArgs({
  options: {
    slug: { type: "string" },
    dir: { type: "string" },
    chapter: { type: "string", default: "obrad" },
    concurrency: { type: "string", default: "4" },
    retries: { type: "string", default: "3" },
    "dry-run": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (opt.help || !opt.slug || !opt.dir) {
  console.log(`Použití: ADMIN_API_KEY=… [API_URL=…] node scripts/ingest.mjs --slug <slug> --dir <složka> [--chapter obrad] [--concurrency 4] [--retries 3] [--dry-run]`);
  process.exit(opt.help ? 0 : 1);
}

const API = (process.env.API_URL || "https://api.dneszitranavzdy.cz/api").replace(/\/+$/, "");
const KEY = process.env.ADMIN_API_KEY;
const DRY = opt["dry-run"];
const CONCURRENCY = Math.max(1, Number(opt.concurrency) || 4);
const RETRIES = Math.max(1, Number(opt.retries) || 3);
if (!DRY && !KEY) { console.error("Chybí env ADMIN_API_KEY."); process.exit(1); }

const chapterId = (name) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "obrad";

const collator = new Intl.Collator("cs", { numeric: true, sensitivity: "base" });

/** Najde fotky: [{ file, rel, chapter }] seřazené podle kapitoly a přirozeně podle názvu. */
async function scan(root) {
  const out = [];
  async function walk(dir, chapter) {
    const entries = (await readdir(dir, { withFileTypes: true })).sort((a, b) => collator.compare(a.name, b.name));
    for (const e of entries) {
      if (e.name.startsWith(".") || e.name === "__MACOSX") continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) await walk(p, chapter ?? chapterId(e.name));   // vnořené složky patří do kapitoly 1. úrovně
      else if (IMAGE_EXT.has(path.extname(e.name).toLowerCase())) out.push({ file: p, rel: path.relative(root, p), chapter: chapter ?? opt.chapter });
    }
  }
  await walk(root, null);
  return out;
}

async function api(method, p, body) {
  const r = await fetch(`${API}${p}`, {
    method, headers: { "Content-Type": "application/json", "X-Admin-Key": KEY }, body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const text = await r.text().catch(() => "");
    const err = new Error(`${method} ${p} → ${r.status} ${text.slice(0, 200)}`);
    err.status = r.status;
    throw err;
  }
  return r.status === 204 ? null : r.json();
}

let sharp, heicConvert;
async function decode(file) {
  sharp ??= (await import("sharp")).default;
  const buf = await readFile(file);
  if (!/\.(heic|heif)$/i.test(file)) return buf;
  // Prebuilt sharp HEVC (HEIC z iPhonu) neumí → heic-convert (libheif ve WASM); kdyby selhal, zkusí to sharp (AVIF v .heif).
  try {
    heicConvert ??= (await import("heic-convert")).default;
    return Buffer.from(await heicConvert({ buffer: buf, format: "JPEG", quality: 0.95 }));
  } catch {
    return buf;
  }
}

async function variant(buf, max, quality) {
  const { data, info } = await sharp(buf).rotate().resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true }).toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

async function putS3(url, data) {
  const r = await fetch(url, { method: "PUT", body: data, headers: { "Content-Type": "image/jpeg", "Content-Length": String(data.length), "Cache-Control": CACHE_CONTROL } });
  if (!r.ok) throw new Error(`PUT S3 → ${r.status}`);
}

async function withRetry(fn) {
  for (let attempt = 1; ; attempt++) {
    try { return await fn(); } catch (e) {
      // 4xx (kromě 429) se opakovat nevyplatí – limit balíčku (409), špatný slug (404), klíč (401)
      if (attempt >= RETRIES || (e.status && e.status < 500 && e.status !== 429)) throw e;
      await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)));
    }
  }
}

async function main() {
  const root = path.resolve(opt.dir);
  if (!(await stat(root).catch(() => null))?.isDirectory()) { console.error(`Složka ${root} neexistuje.`); process.exit(1); }
  const manifestPath = path.join(root, ".ingest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8").catch(() => "{}"));
  manifest[opt.slug] ??= {};
  const done = manifest[opt.slug];
  const photos = await scan(root);
  const todo = photos.filter((p) => !done[p.rel]);
  const byChapter = Object.groupBy ? Object.groupBy(photos, (p) => p.chapter) : {};

  console.log(`Album ${opt.slug} · API ${API} · ${photos.length} fotek, z toho ${photos.length - todo.length} už nahraných (manifest).`);
  for (const [ch, list] of Object.entries(byChapter)) console.log(`  kapitola ${ch}: ${list.length}`);

  if (!DRY) {
    const album = await api("GET", `/admin/weddings/${encodeURIComponent(opt.slug)}/photos`);
    const known = new Set((album.chapters ?? []).map((c) => c.id));
    const unknown = [...new Set(todo.map((p) => p.chapter))].filter((c) => !known.has(c));
    if (unknown.length) console.warn(`  ⚠ kapitoly ${unknown.join(", ")} album nemá – fotky se uloží, ale zobrazí se na konci pod tímto id (přejmenujte složku nebo přidejte kapitolu v /sprava).`);
    if (album.photoLimit != null) {
      const free = album.photoLimit - (album.photoCount ?? 0);
      console.log(`  limit balíčku: ${album.photoCount ?? 0} / ${album.photoLimit} (volno ${free})`);
      if (todo.length > free) console.warn(`  ⚠ nahraje se nejvýš ${free} z ${todo.length} – zbytek BE odmítne (409).`);
    }
  }

  // sortOrder: pořadí v rámci kapitoly podle názvu souboru (navazuje na už nahrané z manifestu)
  const order = new Map();
  const perChapter = {};
  for (const p of photos) order.set(p.rel, (perChapter[p.chapter] = (perChapter[p.chapter] ?? 0) + 1));

  const failures = [];
  let ok = 0, n = 0, limitHit = false;
  const started = Date.now();
  async function one(p) {
    const label = `[${++n}/${todo.length}] ${p.rel}`;
    try {
      const buf = await decode(p.file);
      const full = await variant(buf, 2560, 85);
      const thumb = await variant(buf, 800, 80);
      if (full.data.length > MAX_BYTES) throw new Error(`po zmenšení stále ${(full.data.length / 1e6).toFixed(1)} MB`);
      if (DRY) { console.log(`${label} → ${p.chapter} · ${full.width}×${full.height} · ${(full.data.length / 1024).toFixed(0)} kB (dry-run)`); ok++; return; }
      if (limitHit) throw new Error("přeskočeno – limit balíčku");
      const t = await withRetry(() => api("POST", `/admin/weddings/${encodeURIComponent(opt.slug)}/photos/upload-url`,
        { contentType: "image/jpeg", size: full.data.length, thumbSize: thumb.data.length }));
      await withRetry(() => putS3(t.uploadUrl, full.data));
      await withRetry(() => putS3(t.thumbUploadUrl, thumb.data));
      const reg = await withRetry(() => api("POST", `/admin/weddings/${encodeURIComponent(opt.slug)}/photos`,
        { key: t.key, thumbKey: t.thumbKey, chapter: p.chapter, width: full.width, height: full.height, sortOrder: order.get(p.rel) }));
      done[p.rel] = { id: reg?.id, key: t.key, at: new Date().toISOString() };
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2));
      ok++;
      console.log(`${label} ✓ ${p.chapter}`);
    } catch (e) {
      if (e.status === 409) limitHit = true;
      const msg = String(e.message ?? e).split("\n").filter((l) => !/bad seek/.test(l)).join(" ").trim();
      failures.push({ rel: p.rel, error: msg });
      console.error(`${label} ✗ ${msg}`);
    }
  }

  let next = 0;
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, async () => {
    while (next < todo.length) await one(todo[next++]);
  }));

  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`\nHotovo za ${secs} s: ${ok} ${DRY ? "zpracováno (nic nenahráno)" : "nahráno"}, ${failures.length} chyb, ${photos.length - todo.length} přeskočeno.`);
  if (failures.length) {
    console.log("Neúspěšné (spusťte skript znovu – nahrané se přeskočí):");
    for (const f of failures) console.log(`  - ${f.rel}: ${f.error}`);
    process.exitCode = 2;
  }
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
