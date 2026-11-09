# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Dev server at http://localhost:3333
npm run build    # Production build
npm run start    # Run production server
npm run lint     # ESLint (Next.js config)
npm test         # unit testy (tests/*.test.mjs)
```

Unit testy čisté logiky: `npm test` (node:test, Node ≥ 22.18 spouští .ts přímo; testy v tests/*.test.mjs).

## Architecture

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4

Single-page wedding photo book with three switchable visual themes selected via URL query param:
- `/?theme=klasicky` → ClassicTheme (warm beige, Playfair Display serif)
- `/?theme=moderni` → ModernTheme (dark #111, DM Sans sans-serif)
- `/?theme=romanticke` → RomanticTheme (soft pink, Cormorant Garamond italic serif)

### Data flow

`src/data/photos.ts` is the single source of truth. It exports `chapters: Chapter[]` used by all themes. Each `Chapter` contains a list of `Photo` objects:

```typescript
interface Photo {
  id: string;
  src: string;           // path relative to /public
  caption?: string;
  portrait?: boolean;    // true = 2:3 ratio, false/undefined = 3:2
  objectPosition?: string; // CSS crop focus
}
```

Photos are organized into 5 chapters (morning → rings → ceremony → golden hour → evening). The wedding is Adam & Eva, 18. října 2025, Czech language throughout.

### Component roles

- **`src/app/page.tsx`** — reads `searchParams.theme`, renders the matching theme component
- **`src/components/themes/`** — three self-contained theme components; all use `JustifiedGallery` and `Lightbox`
- **`src/components/JustifiedGallery.tsx`** — client component; groups photos into justified rows (1–3 photos per row, 360px row height on desktop, single column on mobile); portrait photos use flex ratio 0.667, landscape 1.5
- **`src/components/Lightbox.tsx`** — client component; fullscreen overlay with keyboard nav (←/→/Esc) and click-backdrop-to-close

### Path alias

`@/*` maps to `./src/*` (configured in tsconfig.json).

## Photo objectPosition rules

When editing photo data in `src/data/tomasMisaPhotos.ts` (or any future wedding data file), apply these rules to avoid cropped heads:

### Default values
- **Portrait photos** (`portrait: true`): always `objectPosition: "top"` — people's heads are typically in the upper portion; "center" causes head cropping at fixed row heights.
- **Landscape photos**: default `objectPosition: "center"`; change to `"top"` if the subject/couple is in the upper half of the frame (common for wide ceremony or group shots).

### When "top" still shows cropped heads
- The row height is too small — increase `ROW_H` for that row, or use the solo-row logic (already implemented in Zlato/Světlo: single-photo rows get 420/460 px instead of 280/320 px).
- Do NOT keep setting increasingly extreme objectPosition values; increase height instead.

### Mobile layout (Zlato + Světlo themes)
- Portrait photos: 2 per row at 300–320 px height via `mobileRows()`.
- Landscape photos: 1 per row (full width) at 200–220 px height.
- Implemented as a separate `<div className="md:hidden">` block; desktop layout unchanged.

### Workflow when user reports a cut head
1. Identify the photo ID from its position in the data array (count non-gift photos for hostina sections).
2. If `objectPosition: "center"` → change to `"top"`.
3. If already `"top"` and still cut → the row is too short; either the photo ends up in a solo row (auto-handled) or needs the global `ROW_H` bumped.
4. Use `replace_all: true` in Edit — the same photo ID usually appears in chaptersT176, chaptersT100, and chaptersT50.
