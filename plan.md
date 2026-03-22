# Portfolio CMS - Phase 1 MVP Plan

## Context
Building a personal music portfolio CMS from scratch in an empty directory. The goal is a two-area application: a public-facing portfolio page (Bio + Music sections) and a password-protected admin panel to manage content. The user has existing sibling Next.js projects to align with. The reference design is a single-page music portfolio at wysiatimusic.com.

Stack: **Next.js 14 App Router + TypeScript + Tailwind CSS + SQLite (Prisma) + iron-session**

---

## Phase 1 Scope
1. Bio section (view + CMS edit)
2. Music section with HTML5 audio player (view + CMS track management)
3. Media uploads: audio, images, video stored in `/public/uploads/`
4. Password-protected admin panel
5. Designed frontend with Dark Glass aesthetic (see Design System below)
6. Site Settings managed via CMS (background photo, artist name, tagline)
7. Track reordering via up/down controls in the admin

---

## Design System

### Two-Page Layout

**`/` — Home (Hero + Bio)**
```
┌──────────────────────────────────────────────────┐
│  FULL-PAGE PHOTO BACKGROUND (set via CMS)         │
│  + dark overlay rgba(10, 8, 20, 0.65)             │
│                                                   │
│  ┌──────────────────────────────────────────┐    │
│  │ STICKY NAV  [Artist Name]   Bio · Music  │    │ ← glass blur
│  └──────────────────────────────────────────┘    │
│                                                   │
│         HERO  (100vh)                             │
│         ARTIST NAME  ← 800 weight, wide tracking  │
│         multidisciplinary artist  ← muted sub     │
│         ↓ scroll indicator (fades on scroll)      │
│                                                   │
│  ┌────────────────────────────────────┐           │
│  │  BIO                               │ ← glass card
│  │  bio text...                       │
│  └────────────────────────────────────┘           │
└──────────────────────────────────────────────────┘
```

**`/music` — Music (dedicated player page)**
```
┌──────────────────────────────────────────────────┐
│  SAME PHOTO BACKGROUND + overlay                  │
│                                                   │
│  ┌──────────────────────────────────────────┐    │
│  │ STICKY NAV  [Artist Name]   Bio · Music  │    │ ← Music link active
│  └──────────────────────────────────────────┘    │
│                                                   │
│  MUSIC  ← section heading                        │
│  ┌──────────────────────────────────────────┐    │
│  │ [cover]  Track Title    ▶  ━━●━━━━━━  │    │ ← track card
│  └──────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────┐    │
│  │ [cover]  Track Title    ▶  ────●───    │    │
│  └──────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

Nav links: **Bio** → `/#bio` (scrolls to bio on home), **Music** → `/music` (navigates to music page). Both pages share the same layout shell, background, and nav.

### Color Palette
| Token | Value | Usage |
|---|---|---|
| `--overlay` | `rgba(10, 8, 20, 0.65)` | Dark layer over background photo |
| `--surface` | `rgba(255,255,255,0.05)` | Glass cards, nav background |
| `--border` | `rgba(255,255,255,0.08)` | Card/nav borders |
| `--text-primary` | `rgba(255,255,255,0.92)` | Headings, body text |
| `--text-muted` | `rgba(255,255,255,0.40)` | Labels, secondary info |
| `--accent-warm` | `#A0714F` | Music section headings, cover art borders, section labels |
| `--accent-cool` | `#6FA8C0` | Player progress bar, nav active state, interactive hover |

### Glass Effect (applied to nav + cards)
```css
background: rgba(255, 255, 255, 0.05);
backdrop-filter: blur(12px);
border: 1px solid rgba(255, 255, 255, 0.08);
border-radius: 12px;
```

### Typography
- Font: **Inter** (already in stack) — no additional font dependency
- Hero name: `font-size: clamp(3rem, 8vw, 7rem)`, `font-weight: 800`, `letter-spacing: 0.05em`
- Section headings: `font-size: 0.75rem`, `letter-spacing: 0.2em`, `text-transform: uppercase`, color `--accent-warm`
- Body: `font-size: 1rem`, `line-height: 1.75`, color `--text-primary`

### Nav Scroll Behavior
- `IntersectionObserver` on `#bio` and `#music` sections drives active state (no library)
- Nav background transitions from transparent → glass on first scroll

---

## Project Initialization

```bash
npx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
npm install prisma @prisma/client iron-session bcryptjs formidable clsx
npm install -D @types/bcryptjs @types/formidable
npx prisma init --datasource-provider sqlite
```

`.env.local`:
```
DATABASE_URL="file:./dev.db"
ADMIN_PASSWORD="choose-a-strong-password"
SESSION_SECRET="at-least-32-random-characters-here"
```

---

## Database Schema (`prisma/schema.prisma`)

```prisma
model Bio {
  id        Int      @id @default(1)   // singleton - always use id=1
  content   String
  updatedAt DateTime @updatedAt
}

model Track {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  audioPath   String   // /uploads/audio/filename.mp3
  coverPath   String?  // /uploads/images/filename.jpg
  order       Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model MediaFile {
  id         Int      @id @default(autoincrement())
  filename   String
  path       String   // /uploads/{type}/filename
  mimetype   String
  size       Int
  uploadedAt DateTime @default(now())
}

model SiteSettings {
  id             Int      @id @default(1)    // singleton - always use id=1
  artistName     String   @default("Your Name")
  tagline        String   @default("multidisciplinary artist")
  backgroundPath String?                      // /uploads/images/filename.jpg
  updatedAt      DateTime @updatedAt
}
```

Run: `npx prisma migrate dev --name init && npx prisma generate`

---

## File Structure

```
src/
├── app/
│   ├── page.tsx                     # Home page (Hero + Bio)
│   ├── music/
│   │   └── page.tsx                 # Music page (track list + players)
│   ├── layout.tsx                   # Root layout: shared background + nav shell
│   ├── globals.css
│   ├── api/
│   │   ├── auth/login/route.ts      # POST - verify password, set session
│   │   ├── auth/logout/route.ts     # POST - destroy session
│   │   ├── bio/route.ts             # GET (public) + PUT (admin)
│   │   ├── tracks/route.ts          # GET (public) + POST (admin)
│   │   ├── tracks/[id]/route.ts     # PUT + DELETE (admin)
│   │   ├── media/route.ts           # GET (admin, lists MediaFile records)
│   │   ├── upload/route.ts          # POST multipart (admin)
│   │   ├── settings/route.ts        # GET (public) + PUT (admin)
│   │   └── tracks/[id]/order/route.ts  # PUT (admin, reorder)
│   └── admin/
│       ├── layout.tsx               # Session guard + AdminNav
│       ├── login/page.tsx
│       ├── page.tsx                 # Redirects to /admin/bio
│       ├── bio/page.tsx
│       ├── tracks/page.tsx
│       ├── media/page.tsx
│       └── settings/page.tsx        # artist name, tagline, background photo upload
├── components/
│   ├── portfolio/
│   │   ├── Nav.tsx                  # 'use client', shared nav with active link logic
│   │   ├── BioSection.tsx           # used on home page
│   │   ├── MusicSection.tsx         # used on music page
│   │   └── MusicPlayer.tsx          # 'use client', HTML5 audio, no library
│   └── admin/
│       ├── AdminNav.tsx
│       ├── BioEditor.tsx            # textarea + save button
│       ├── TrackForm.tsx            # create/edit track with file upload
│       ├── TrackList.tsx            # list with edit/delete
│       ├── MediaLibrary.tsx         # grid view of all uploaded files
│       └── SiteSettingsForm.tsx     # artist name, tagline, background photo
└── lib/
    ├── prisma.ts                    # singleton PrismaClient
    ├── session.ts                   # iron-session config + requireAdmin()
    ├── auth.ts                      # verifyAdminPassword()
    └── types.ts                     # shared TS interfaces
```

---

## Key Implementation Details

### Session Auth (`src/lib/session.ts`)
- `iron-session` with signed cookie (`portfolio-admin-session`, httpOnly, sameSite strict)
- `requireAdmin(request)` helper returns 401 if `session.isAdmin !== true`
- Admin layout reads session via `cookies()` from `next/headers`, redirects to login if not authenticated

### Upload Route (`src/app/api/upload/route.ts`)
- `export const runtime = 'nodejs'` + `export const dynamic = 'force-dynamic'`
- `formidable` parses multipart body
- Routes by MIME: `audio/*` → `public/uploads/audio/`, `image/*` → `public/uploads/images/`, `video/*` → `public/uploads/video/`
- Filename: `Date.now() + '-' + originalName` (collision-safe, no UUID needed)
- Creates `MediaFile` DB record, returns `{ path, id }`

### Music Player (`src/components/portfolio/MusicPlayer.tsx`)
- `'use client'` component
- Native `<audio>` element + React state for play/pause, currentTime, duration
- Controls: play/pause button (SVG), `<input type="range">` progress bar, time display
- `src` prop = stored `/uploads/audio/...` path, served as Next.js static file

### Site Settings (`src/app/api/settings/route.ts`)
- `GET` - public, returns `SiteSettings` singleton (id=1), creates defaults if not exists
- `PUT` - admin only, upserts id=1 row
- Public page reads settings server-side alongside Bio + Tracks in a single render pass

### Track Reorder (`src/app/api/tracks/[id]/order/route.ts`)
- `PUT { direction: 'up' | 'down' }` - admin only
- Fetches all tracks ordered by `order ASC`, swaps the target track's order value with its neighbor
- `TrackList` component shows ↑↓ buttons; clicking calls this route then re-fetches track list

### Root Layout (`src/app/layout.tsx`)
- Server Component, fetches SiteSettings once — background image and artist name applied here
- Background photo as `style={{ backgroundImage }}` on the root div; overlay as absolute sibling
- Renders `<Nav artistName={settings.artistName} />` (client component) + `{children}`
- Both `/` and `/music` inherit this shell — background and nav consistent across pages

### Home Page (`src/app/page.tsx`)
- Server Component, fetches Bio directly via Prisma
- Hero section (full viewport height) + `#bio` BioSection below

### Music Page (`src/app/music/page.tsx`)
- Server Component, fetches Tracks (ordered by `order ASC`) via Prisma
- Renders `<MusicSection tracks={tracks} />`

### Nav (`src/components/portfolio/Nav.tsx`)
- `'use client'` component
- Uses `usePathname()` to set active state: Bio active on `/`, Music active on `/music`
- Links: **Bio** → `/#bio`, **Music** → `/music`
- Scroll listener: transparent → `backdrop-blur` glass after 20px scroll

### CSS Variables (`src/app/globals.css`)
```css
:root {
  --accent-warm: #A0714F;
  --accent-cool: #6FA8C0;
  --text-primary: rgba(255, 255, 255, 0.92);
  --text-muted: rgba(255, 255, 255, 0.40);
  --surface: rgba(255, 255, 255, 0.05);
  --border: rgba(255, 255, 255, 0.08);
}
```

---

## Build Order (always runnable state)

1. Scaffold + install deps + Prisma init + migrate (includes SiteSettings model)
2. `src/lib/` files (prisma, session, auth, types)
3. Auth API routes → test login/logout
4. Admin login page → verify browser auth flow
5. Admin layout with session guard → verify redirect
6. Settings API + SiteSettingsForm admin page → test background photo upload
7. Bio API routes + BioEditor admin page
8. Upload API route → test with curl + real file
9. Tracks API routes + TrackForm + TrackList admin page (with reorder buttons)
10. Root layout (background + nav shell) + Home page (hero + BioSection) + Music page (MusicSection + MusicPlayer)
11. Media Library admin page (read-only grid)

---

## Verification

- `npm run dev` builds without error
- `/` - home page shows hero + bio (or empty-state if no bio set)
- `/music` - music page shows track list with working audio players
- `/admin` - redirects to `/admin/login`
- Login with password → `/admin/bio` loads
- Edit bio → save → home page shows updated text
- Upload background photo in settings → both pages update
- Create track with audio file → appears on `/music`, audio plays
- ↑↓ reorder in admin → track order updates on `/music`
- `public/uploads/audio/` contains uploaded file
- `npx prisma studio` shows Bio, Track, MediaFile, SiteSettings tables

---

## Architecture Rationale

| Decision | Reason |
|---|---|
| SQLite + Prisma | No external server; one-line migration to Postgres later |
| iron-session | Minimal for single-password auth; no OAuth/NextAuth complexity |
| Local filesystem uploads | Zero config; migrate to S3/R2 by changing only the upload route |
| Custom HTML5 player | No dependency; full control; 50-80 lines |
| Two-page structure (/ + /music) | Music gets a dedicated space to grow; home stays clean and focused |
| Background + nav in root layout | One fetch, consistent across both pages, no duplication |
| Two-tone accent palette | Brown (#A0714F) for creative sections, blue (#6FA8C0) for interactive states |
| Plain textarea for bio | Right starting point; Tiptap can be added in a later phase |
