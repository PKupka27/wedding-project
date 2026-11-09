// Spuštění: npm test  (Node ≥ 22.18 umí TypeScript bez buildu)
import { test } from "node:test";
import assert from "node:assert/strict";
import { swapPhotos, moveToChapter, orderItems, patchPhoto, srcKey, buildSrcIndex, photoForImg, markHero } from "../src/lib/albumEdit.ts";
import { defaultFocus, effectiveFocus, parseFocus, formatFocus } from "../src/lib/photoFocus.ts";

const S3 = "https://dzn.s3.eu-central-1.amazonaws.com/weddings/demo";
const chapters = () => [
  { id: "pripravy", photos: [{ id: "a", src: `${S3}/a.jpg?X-Amz-Signature=1`, thumb: `${S3}/a_t.jpg?sig=1` }, { id: "b", src: `${S3}/b.jpg?sig=2` }] },
  { id: "portrety", photos: [{ id: "c", src: `${S3}/c.jpg?sig=3` }] },
];

test("swapPhotos prohodí fotky v kapitole i mezi kapitolami", () => {
  const c = chapters();
  assert.deepEqual(swapPhotos(c, "a", "b")[0].photos.map((p) => p.id), ["b", "a"]);
  const x = swapPhotos(c, "a", "c");
  assert.deepEqual(x[0].photos.map((p) => p.id), ["c", "b"]);
  assert.deepEqual(x[1].photos.map((p) => p.id), ["a"]);
  assert.equal(swapPhotos(c, "a", "a"), c);
  assert.equal(swapPhotos(c, "a", "zzz"), c);
  assert.deepEqual(c[0].photos.map((p) => p.id), ["a", "b"], "vstup se nemění");
});

test("moveToChapter přesune na konec cílové kapitoly", () => {
  const x = moveToChapter(chapters(), "a", "portrety");
  assert.deepEqual(x[0].photos.map((p) => p.id), ["b"]);
  assert.deepEqual(x[1].photos.map((p) => p.id), ["c", "a"]);
  const c = chapters();
  assert.equal(moveToChapter(c, "a", "pripravy"), c);
});

test("orderItems a patchPhoto", () => {
  assert.deepEqual(orderItems(chapters()), [
    { id: "a", chapter: "pripravy" }, { id: "b", chapter: "pripravy" }, { id: "c", chapter: "portrety" },
  ]);
  const p = patchPhoto(chapters(), "c", { objectPosition: "50% 10%" });
  assert.equal(p[1].photos[0].objectPosition, "50% 10%");
});

test("srcKey ignoruje podpis i obal next/image", () => {
  const raw = `${S3}/a.jpg?X-Amz-Signature=abc`;
  assert.equal(srcKey(raw), `${S3}/a.jpg`);
  assert.equal(srcKey(`/_next/image?url=${encodeURIComponent(raw)}&w=1080&q=75`), `${S3}/a.jpg`);
  assert.equal(srcKey(`https://album.dneszitranavzdy.cz/_next/image?url=${encodeURIComponent(raw)}&w=640&q=75`), `${S3}/a.jpg`);
  assert.equal(srcKey("/redlichovi/x.jpg"), "/redlichovi/x.jpg");
  assert.equal(srcKey(`https://album.dneszitranavzdy.cz/_next/image?url=${encodeURIComponent("/redlichovi/x.jpg")}&w=1`, "http://localhost:3333/demo/edit"), "/redlichovi/x.jpg");
  assert.equal(srcKey("http://localhost:3333/redlichovi/x.jpg", "http://localhost:3333/demo/edit"), "/redlichovi/x.jpg");
});

test("photoForImg najde fotku podle src, náhledu i srcset a pozná titulní", () => {
  const idx = buildSrcIndex(chapters());
  const img = (src, srcset) => ({ getAttribute: (n) => (n === "src" ? src : n === "srcset" ? srcset ?? null : null) });
  assert.deepEqual(photoForImg(img(`/_next/image?url=${encodeURIComponent(`${S3}/b.jpg?sig=NEW`)}&w=1&q=75`), idx), { id: "b", hero: false });
  assert.deepEqual(photoForImg(img(`${S3}/a_t.jpg?sig=9`), idx), { id: "a", hero: false });
  assert.deepEqual(photoForImg(img(undefined, `${S3}/c.jpg?s 640w, ${S3}/c.jpg?s 1080w`), idx), { id: "c", hero: false });
  const hero = markHero(`${S3}/c.jpg?sig=3`);
  assert.deepEqual(photoForImg(img(`/_next/image?url=${encodeURIComponent(hero)}&w=3840&q=75`), idx), { id: "c", hero: true });
  assert.equal(photoForImg(img("/redlichovi/demo.jpg"), idx), null);
});

test("výchozí ohnisko míří výš (hlavy), ruční má přednost", () => {
  assert.equal(defaultFocus(true), "50% 20%");
  assert.equal(defaultFocus(false), "50% 35%");
  assert.equal(effectiveFocus(undefined, true), "50% 20%");
  assert.equal(effectiveFocus("  ", false), "50% 35%");
  assert.equal(effectiveFocus("30% 70%", true), "30% 70%");
});

test("parseFocus / formatFocus", () => {
  assert.deepEqual(parseFocus("top"), { x: 50, y: 0 });
  assert.deepEqual(parseFocus("center"), { x: 50, y: 50 });
  assert.deepEqual(parseFocus("left top"), { x: 0, y: 0 });
  assert.deepEqual(parseFocus("top right"), { x: 100, y: 0 });
  assert.deepEqual(parseFocus("12.5% 80%"), { x: 12.5, y: 80 });
  assert.deepEqual(parseFocus("nesmysl"), { x: 50, y: 50 });
  assert.equal(formatFocus({ x: 12.4, y: 120 }), "12% 100%");
});

test("photoForImg funguje i s relativními cestami a cizí doménou optimalizace obrázků", () => {
  const idx = buildSrcIndex([{ id: "x", photos: [{ id: "p1", src: "/redlichovi-tm/A.jpg" }] }]);
  const img = (src) => ({ getAttribute: (n) => (n === "src" ? src : null) });
  const page = "http://localhost:3399/demo/edit";
  assert.deepEqual(photoForImg(img(`https://album.dneszitranavzdy.cz/_next/image?url=${encodeURIComponent("/redlichovi-tm/A.jpg#dzn-hero")}&w=3840&q=75`), idx, page), { id: "p1", hero: true });
  assert.deepEqual(photoForImg(img("/redlichovi-tm/A.jpg"), idx, page), { id: "p1", hero: false });
});
