# Awde Fagos

Awde Fagos (`ዐውደ ፋጎስ`) is a multilingual editorial publishing platform built for long-form public reasoning across science, philosophy, theology, ethics, and discussion. The project combines a reading-first public site with an editorial back office for review workflows, governance, taxonomy, and community participation.

The application is built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Better Auth, and a Tiptap-based editor shell. The current implementation is especially tuned for an Amharic-first publishing experience, with English as a secondary locale and Ethiopian-calendar-aware presentation throughout the reading surface.

## Project Overview

Awde Fagos is designed to feel like a single publication rather than a collection of disconnected pages. Its core goals are:

- Publish articles, videos, and document-style posts from one shared editorial system
- Support multilingual publishing with Amharic and English reader flows
- Preserve revision history and review steps instead of treating publishing as a one-click action
- Keep public discussion attached to the published work through comments, reactions, and view tracking
- Provide a management surface for editors, reviewers, and administrators

The platform covers two main product areas:

### Public Reading Experience

- Homepage with featured stories, recent dispatches, category discovery, and discussion highlights
- Dedicated listings for writings and video discussions
- Individual post pages with rich content rendering, attachments, reactions, comments, and reading metadata
- Category pages, tag pages, and full-text-style search across published content
- About, membership, contact, login, signup, and profile routes
- Theme, locale, and favicon preferences stored in cookies

### Editorial and Administrative Experience

- Admin overview dashboard with publishing metrics
- Post listing and draft creation entry points
- Review queue for in-review revisions
- Draft request and edit request management surfaces
- Category and tag management screens
- Comment, user, settings, and analytics views
- Rich editor shell for mixed-media drafting

## Current Implementation Status

This repository already presents a complete product surface, but not every area is wired to live persistence in the same way.

- Public read paths are database-first. If PostgreSQL is configured, published posts, comments, categories, tags, reactions, views, and site settings are loaded from Prisma.
- If the database is not configured or unavailable, the public site falls back to in-repo editorial fixtures from `data/editorial-fixtures.ts`. This keeps the public UI explorable in local development without a live backend.
- Public write actions require a configured database. That includes comments, post reactions, post views, contact submissions, and authenticated sessions.
- Better Auth only activates when `DATABASE_URL` and an auth secret are present.
- Admin pages currently read from the fixture-backed editorial snapshot rather than live CRUD data. They function as real interface surfaces for the editorial system, but they are not yet fully connected to database-backed admin mutations.
- Email verification is stubbed to log verification links to the server console. A real email delivery provider still needs to be connected for production use.

## Core Product Capabilities

### Content Model

- Three post types: `ARTICLE`, `VIDEO`, and `DOCUMENT`
- Revision-based publishing with `DRAFT`, `REFINEMENT`, `EDIT_REQUEST`, and `HOTFIX` revision kinds
- Post states for draft, review, changes requested, approval, scheduling, publication, and archiving
- Support for attachments, cover media, YouTube embeds, excerpts, subtitles, and full HTML/text content

### Workflow and Governance

- Role model for `USER`, `MEMBER`, `AUTHOR`, `EDITOR`, and `ADMIN`
- Per-user capability flags such as draft creation and role badge display
- Draft request and post edit request flows
- Revision reviews with approval and change-request decisions
- Audit log model for user changes, publishing actions, moderation events, and revision activity

### Community Features

- Threaded comments with moderation states
- Reactions on posts and comments
- View tracking with a dedupe window
- Membership-aware user records and profile data

### Reader Experience

- Amharic-first site copy with English support
- Ethiopian calendar formatting helpers for timestamps
- Reading-time estimation and post metadata summaries
- Search across title, subtitle, excerpt, body text, taxonomy, and tags

## Architecture

### Frontend

- Next.js 16 App Router
- React 19 with server-rendered route segments
- Tailwind CSS v4 styling
- Shared UI primitives under `components/ui`
- Public-site, auth, post, contact, and admin components grouped by domain

### Backend and Data Access

- Prisma schema modeled around editorial publishing, revisions, moderation, memberships, and audit history
- PostgreSQL runtime access through `@prisma/adapter-pg`
- Central public data access in `server/data/repository.ts`
- Database-to-view-model mapping helpers in `server/data/public-records.ts`
- Route handlers for auth, preferences, comments, reactions, views, and contact submission

### Authentication

- Better Auth mounted at `/api/auth/[...all]`
- Email/password login with required email verification
- Optional Google OAuth when Google credentials are present
- Custom user fields for role, locale, theme, draft permissions, and membership state

## Data Model Highlights

The Prisma schema is one of the most important parts of the project. It is built around editorial traceability rather than simple blog posts.

- `Post` stores publication-level state such as slug, type, status, visibility, scheduling, and links to the current and published revisions
- `PostRevision` stores the actual editorial content and media metadata
- `RevisionReview`, `DraftRequest`, and `PostEditRequest` model the approval workflow
- `Category`, `Tag`, `PostCategory`, and `PostTag` provide taxonomy
- `Comment`, `Reaction`, and `PostView` cover audience interaction
- `SiteSettings`, `Membership`, `UserPermission`, and `AuditLog` support governance and operations
- `ContactSubmission` persists messages from the public contact form

## Repository Layout

```text
app/                     Next.js routes, layouts, and API handlers
components/              UI, site, post, auth, contact, and admin components
data/editorial-fixtures.ts
                         Fixture content powering the fallback public experience
lib/                     Shared helpers for auth, env, content, calendar, metrics, and site config
server/data/             Repository and record-mapping layer
prisma/                  Prisma schema and SQL migration
scripts/                 Database bootstrap scripts for schema application and seed data
public/                  Static assets, logos, and favicons
```

## Tech Stack

- Next.js 16
- React 19
- TypeScript 5
- Tailwind CSS 4
- Prisma 7
- PostgreSQL
- Better Auth
- Supabase client helper
- Tiptap editor
- Zod for request validation

## Local Development

You can run the project in two modes:

### 1. UI-Only / Fixture Mode

Use this if you want to explore the public site without provisioning PostgreSQL first.

```bash
npm install
npm run dev
```

In this mode:

- Public pages render from `data/editorial-fixtures.ts`
- Admin pages still render from the editorial snapshot
- Auth, comments, reactions, view tracking, and contact persistence remain unavailable

### 2. Database-Backed Mode

Use this if you want persistent public data, auth, and working write APIs.

```bash
npm install
npm run db:generate
npm run db:apply-public-schema
npm run db:seed-public
npm run dev
```

The seed script loads the bundled fixture content into PostgreSQL, including users, taxonomy, posts, revisions, comments, reactions, views, and site settings.

## Environment Variables

Create a `.env` file in the project root. The most important variables are:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | For runtime data/auth | PostgreSQL connection used by the app at runtime |
| `DIRECT_URL` | For Prisma CLI | Direct database URL used by `prisma.config.ts` |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | Optional | Set to `false` if your Postgres provider needs relaxed SSL validation |
| `BETTER_AUTH_SECRET` or `NEXTAUTH_SECRET` | For auth | Secret used by Better Auth |
| `BETTER_AUTH_URL` or `NEXT_PUBLIC_SITE_URL` or `NEXTAUTH_URL` | Recommended | Public base URL for auth callbacks and links |
| `GOOGLE_CLIENT_ID` | Optional | Enables Google OAuth |
| `GOOGLE_CLIENT_SECRET` | Optional | Enables Google OAuth |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase client configuration |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Optional | Supabase public key |

Notes:

- Runtime Prisma usage reads `DATABASE_URL`.
- Prisma CLI config reads `DIRECT_URL`.
- Better Auth is disabled unless the runtime database and auth secret are both present.

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Run the production server after build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting output |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push Prisma schema to the database |
| `npm run db:migrate` | Run Prisma development migrations |
| `npm run db:apply-public-schema` | Apply the checked-in SQL migration directly |
| `npm run db:seed-public` | Seed the database from editorial fixtures |

## Development Notes

- `npm run dev` and `npm run build` are pinned to webpack. In this Windows environment, the Turbopack path falls back to WASM and fails with `turbo.createProject` errors.
- There is no dedicated automated test suite configured yet. Current validation is primarily `npm run lint`, `npm run typecheck`, and `npm run build`.
- The admin experience is already designed and navigable, but its data is still fixture-backed rather than fully persisted.
- The public experience is the most complete end-to-end path today, especially once the database seed is applied.

## Suggested Next Steps

If you are continuing development, the highest-value follow-on work is likely:

- Connect admin mutations to live Prisma writes
- Replace console-logged auth verification with a real mail provider
- Add test coverage around repository fallbacks, auth flows, and route handlers
- Expand locale handling beyond the current Amharic/English pair if needed

