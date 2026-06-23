# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Dev server at http://localhost:3333
npm run build    # Production build
npm run start    # Run production server
npm run lint     # ESLint (Next.js config)
```

No test framework is configured.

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
