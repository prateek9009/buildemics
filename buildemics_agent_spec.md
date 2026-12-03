# AGENTS.md — Buildemics Student Public Directory

## 1. Project Overview
Build a working, deployed public directory of Buildemics students (school students paired with PhD mentors for real research projects).
- **Core Loop:** A student logs in → gives explicit consent → uploads a resume (PDF) and/or projects → AI converts the uploads into a structured, editable profile card → publishes to a public, searchable, LLM-indexable directory.
- **Reference UX:** Clean, searchable card directory inspired by `zynd.ai`, where each card opens to a full, dedicated profile page.
- **Code Quality Mandate:** Keep the architecture clean, modular, and easy to understand/explain in a 1-minute demo and technical interview. Avoid unnecessary abstractions.

---

## 2. Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS + `Inter` font (`next/font/google`)
- **Database & ORM:** PostgreSQL (Neon or Supabase) + Prisma
- **Auth:** Clerk (or NextAuth/Auth.js) — support open signup or a clear test login
- **AI / PDF Parsing:** Gemini API or OpenAI API with structured JSON output (Zod schema) + `pdf-parse` (or multimodal PDF input)
- **Deployment:** Vercel

---

## 3. Brand & Design System (Buildemics)
Follow the clean, modern look of `buildemics.com`. **Purple must be used as an accent, NOT the background of every screen.**

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `spark` | `#5C1FD0` | Primary buttons, links, active states, accents |
| `deep` | `#2F1AA3` | Dark sections, gradient end, strong hover states |
| `lilac` | `#BA8CEE` | Highlights, badges, gradient start |
| `ink` | `#252829` | Primary text |
| `chalk` | `#F1F5F6` | Page background |
| `lavender` | `#F4F2FF` | Tinted cards, subtle surfaces |

- **Typography:** `Inter` everywhere.
- **Responsiveness:** Must look polished and be easy to browse on both mobile and desktop.

---

## 4. Database Schema Guidelines (Prisma)
At minimum, model a `StudentProfile` table with:
- `id`, `userId` (unique, from Auth), `slug` (unique, clean URL e.g. `aarav-sharma`)
- `isPublic` (Boolean, **default: `false`** — controlled by the consent toggle)
- `isFeatured` (Boolean, **default: `false`** — admin flag for "Buildemics Researcher" badge)
- `hideSchool` (Boolean, default: `false`), `hideEmail` (Boolean, default: `true`)
- `name`, `email`, `school`, `grade`, `headline`, `bio`
- `skills` (`String[]`), `subjects` (`String[]`)
- `projects` (`Json` — array of `{ title, description, type: "research" | "project", link, tags }`)
- `links` (`Json` — `{ github, linkedin, portfolio, other }`)
- `createdAt`, `updatedAt`

---

## 5. Mandatory Requirements

### A. Auth, Profile & Consent
1. Working login/signup flow.
2. Authenticated `/dashboard` (or `/profile`) page.
3. Clear opt-in toggle: **"Show my profile in the Buildemics public directory."**
   - Defaults to `false`.
   - When `false`, the profile MUST NOT appear in the public directory, `/students/[slug]`, `sitemap.xml`, or `llms.txt`.
   - Can be toggled on/off at any time with immediate effect.

### B. Resume & Project Upload + AI Card Generation
1. Allow uploading a resume PDF and/or manually adding project links, files, or short descriptions.
2. Send extracted text/PDF + project inputs to the LLM to generate structured JSON:
   - `name`, `school`, `grade`, `headline`, `skills[]`, `subjects[]`, `projects[]`, `links{}`.
   - Handle messy, incomplete, or poorly formatted resumes gracefully (never crash; leave missing fields blank/editable).
3. Render the AI output in an **editable review form** so the student can verify and tweak every field before saving/publishing.

### C. Public Directory & Individual Profile Pages
1. Publicly accessible at `/` (or `/directory`) **without logging in**.
2. Search bar + filters by **skill**, **subject**, **grade**, or **project**.
3. **Featured Students First:** Always sort `isFeatured: desc` first, then `updatedAt: desc`.
   - Render a prominent **"Buildemics Researcher"** badge on featured cards and profile pages.
4. Clicking a card opens `/students/[slug]` with the full profile, projects, skills, and a **Copy Share Link** button.

### D. LLM-Indexable Directory (Critical)
1. **Server-Side Rendering (SSR):** `/students/[slug]` and the directory must be server-rendered (no client-only fetching for core profile content).
2. **Clean URLs:** `/students/firstname-lastname`.
3. **Structured Data:** Inject `<script type="application/ld+json">` with valid `schema.org/Person` JSON-LD on every public profile page (respecting privacy flags).
4. **Dynamic Sitemap:** `app/sitemap.ts` listing `/` and all `isPublic: true` student profile URLs.
5. **`llms.txt`:** `app/llms.txt/route.ts` returning clean Markdown (`text/plain; charset=utf-8`) describing the Buildemics Student Directory and listing all public student profiles with their URLs, headlines, skills, and research summaries.
6. **`robots.txt`:** `app/robots.ts` explicitly allowing AI crawlers (`GPTBot`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`) and pointing to `/sitemap.xml`.
7. **Metadata:** Dynamic `generateMetadata` on `/students/[slug]` with title, description, and Open Graph tags.

---

## 6. High-ROI Nice-to-Haves
- **Seed Data:** Create `prisma/seed.ts` with 8–10 realistic high-school student profiles (3–4 with `isFeatured: true` and `isPublic: true`) covering diverse research areas (e.g., climate science, AI/ML, biotech, economics, robotics) so the directory looks rich on first load.
- **Per-Field Privacy:** Checkboxes in the dashboard to hide `school` or `email` on the public profile.

---

## 7. Build Plan (Execute in 3 Slices)
Do not build everything in one giant pass. Complete and verify each slice before moving to the next:

- **Slice 1 (Foundation):** Next.js + Tailwind brand colors + Inter font + Prisma schema + Neon/Supabase connection + Auth + `prisma/seed.ts` (8–10 students).
- **Slice 2 (Student Flow):** `/dashboard` with consent toggle, privacy toggles, resume PDF upload + project inputs, `/api/generate-profile` LLM route, and editable review/save form.
- **Slice 3 (Public Directory & LLM Indexing):** Public directory with search, filters, and featured-first sorting; SSR `/students/[slug]` with JSON-LD & OG metadata; `sitemap.ts`, `robots.ts`, `llms.txt`; mobile responsiveness polish.

---

## 8. Agent Guardrails
- Never expose `isPublic: false` profiles in any public API, SSR page, sitemap, or `llms.txt`.
- Never expose hidden fields (`hideEmail`, `hideSchool`) in public HTML, JSON-LD, or `llms.txt`.
- Keep API keys in `.env.local` and provide a `.env.example` in the repo.
- Before finishing, run `npm run build` to ensure zero TypeScript or Next.js build errors.