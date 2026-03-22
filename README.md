# Portfolio CMS

A personal portfolio and content management system built with Next.js 14, Prisma, SQLite, and Tailwind CSS. Designed for a multidisciplinary artist — dark aesthetic, minimal UI, with a music player, bio section, media library, and a protected admin panel.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | SQLite (via Prisma ORM) |
| Styling | Tailwind CSS |
| Auth | iron-session (cookie-based) |
| File Uploads | formidable |
| Password Hashing | bcryptjs |

---

## Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Portfolio-CMS
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```bash
cp .env .env.local
```

Then edit `.env.local` with your values:

```env
# Path to the SQLite database file
DATABASE_URL="file:./prisma/dev.db"

# Admin panel password (choose a strong one)
ADMIN_PASSWORD="your-secure-password-here"

# Session secret — generate with: openssl rand -base64 32
SESSION_SECRET="your-session-secret-here"
```

> **Note:** Both `.env` and `.env.local` must exist. Prisma reads `DATABASE_URL` from `.env`, and Next.js reads all variables from `.env.local` at runtime.

To generate a secure `SESSION_SECRET`:
```bash
openssl rand -base64 32
```

### 4. Set up the database

Run Prisma migrations to create the SQLite database and all tables:

```bash
npx prisma migrate deploy
```

This reads every file inside `prisma/migrations/` and applies them in order to `prisma/dev.db`.

### 5. Generate the Prisma client

```bash
npx prisma generate
```

> This is also run automatically after `npm install` via a postinstall hook if you add one, but run it manually if you see Prisma import errors.

---

## Running the App

### Development

```bash
npm run dev
```

App runs at **http://localhost:3000**

### Production build

```bash
npm run build
npm run start
```

---

## Key Routes

| Route | Description |
|---|---|
| `/` | Public portfolio homepage |
| `/music` | Public music page with audio player |
| `/admin` | Admin dashboard (protected) |
| `/admin/login` | Admin login |
| `/admin/bio` | Edit bio content |
| `/admin/tracks` | Manage music tracks |
| `/admin/media` | Upload & browse media files |
| `/admin/settings` | Site settings (artist name, background image) |

---

## Admin Login

The admin panel uses a single-password setup (no username required). The password is set via the `ADMIN_PASSWORD` environment variable in `.env.local`.

Navigate to `/admin/login` and enter your password to access the CMS.

---

## File Uploads

Uploaded files (audio, images, video) are stored in the `public/uploads/` directory, which is created automatically on first upload. They are served as static assets at `/uploads/<filename>`.

Supported file types:
- **Audio:** `.mp3`, `.wav`, `.flac`, `.aac`, `.ogg`
- **Images:** `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`
- **Video:** `.mp4`, `.mov`, `.webm`

---

## Database — Prisma & Migrations

See the [Prisma & Migrations section](#prisma--migrations-explained) below for a full explanation.

### Quick commands

```bash
# Apply all pending migrations (use in prod / fresh installs)
npx prisma migrate deploy

# Create a new migration after editing schema.prisma (dev only)
npx prisma migrate dev --name describe_your_change

# Open Prisma Studio (visual DB browser)
npx prisma studio

# Reset the database (drops all data — dev only)
npx prisma migrate reset
```

---

## Prisma & Migrations Explained

### What is Prisma?

Prisma is the ORM (Object Relational Mapper) used to talk to the SQLite database. Instead of writing raw SQL, you define your data models in `prisma/schema.prisma` using Prisma's schema language. Prisma then:

1. Generates a type-safe TypeScript client (`@prisma/client`) you import in your code
2. Manages database migrations — versioned SQL files that evolve the schema over time

### The Schema File — `prisma/schema.prisma`

This file has three sections:

```prisma
// 1. Generator — tells Prisma to generate a JS/TS client
generator client {
  provider = "prisma-client-js"
}

// 2. Datasource — which database engine and where to find it
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")  // reads from .env
}

// 3. Models — your database tables
model Track {
  id        Int     @id @default(autoincrement())
  title     String
  audioPath String
  // ...
}
```

Each `model` becomes a database table. Each field becomes a column. Prisma reads `DATABASE_URL` from your `.env` file (not `.env.local`) when running CLI commands like `migrate` or `generate`.

### The Migrations Folder — `prisma/migrations/`

```
prisma/
├── schema.prisma          ← source of truth for your data model
├── dev.db                 ← the actual SQLite database file
└── migrations/
    ├── migration_lock.toml                   ← locks the DB provider (sqlite)
    └── 20260322165334_init/
        └── migration.sql                     ← the SQL that created all tables
```

Each subfolder inside `migrations/` is one migration. The folder name is a **timestamp + description** (e.g. `20260322165334_init`). Inside is a `migration.sql` file containing the raw SQL that was run against the database.

The initial migration (`_init`) created all four tables:

| Table | Purpose |
|---|---|
| `Bio` | Stores the artist bio (single row, id = 1) |
| `Track` | Each music track in the portfolio |
| `MediaFile` | Record of every uploaded file |
| `SiteSettings` | Artist name, tagline, background image (single row, id = 1) |

### How migrations work — the full flow

**When setting up fresh (or in production):**
```bash
npx prisma migrate deploy
```
Prisma reads `prisma/migrations/` in chronological order and runs any SQL files that haven't been applied yet. It tracks which migrations have already run inside a `_prisma_migrations` table in the database itself.

**When you change the schema during development:**
1. Edit `prisma/schema.prisma` (add a field, a new model, etc.)
2. Run:
   ```bash
   npx prisma migrate dev --name your_change_description
   ```
3. Prisma diffs the current schema against the last migration, generates a new `migration.sql` file, applies it to `dev.db`, and regenerates the Prisma client automatically.

**When you just want to regenerate the client** (after pulling changes, for example):
```bash
npx prisma generate
```

### The Prisma Client — `src/lib/prisma.ts`

The app imports a single shared Prisma client instance:

```ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

The `globalForPrisma` pattern prevents Next.js hot-reload in development from creating hundreds of database connections — it reuses one client stored on the Node.js `global` object.

---

## Project Structure

```
├── prisma/
│   ├── schema.prisma          # Database schema / models
│   ├── dev.db                 # SQLite database (gitignored)
│   └── migrations/            # Versioned SQL migration history
├── public/
│   └── uploads/               # Uploaded media files (auto-created)
├── src/
│   ├── app/
│   │   ├── (portfolio)/       # Public-facing portfolio pages
│   │   ├── admin/             # Protected CMS admin pages
│   │   └── api/               # API route handlers
│   ├── components/
│   │   ├── admin/             # Admin UI components
│   │   └── portfolio/         # Public portfolio components
│   └── lib/
│       ├── auth.ts            # Password verification
│       ├── prisma.ts          # Shared Prisma client
│       ├── session.ts         # iron-session config
│       └── types.ts           # Shared TypeScript types
├── .env                       # Prisma reads DATABASE_URL from here
├── .env.local                 # Next.js runtime env vars (gitignored)
└── next.config.js
```

---

## Useful Scripts

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm run type-check   # TypeScript check (no emit)

npx prisma studio    # Visual database browser (localhost:5555)
npx prisma migrate dev --name <name>   # Create a new migration
npx prisma migrate deploy              # Apply migrations (prod)
npx prisma generate                    # Regenerate Prisma client
```

---

## .gitignore Notes

Make sure these are in your `.gitignore`:

```
.env.local
prisma/dev.db
prisma/*.db-journal
public/uploads/
.next/
node_modules/
```

The `.env` file (with placeholder values) can be committed as a template. The `.env.local` file with real secrets should never be committed.
