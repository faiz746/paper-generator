# Paper Generator

Instructor web app to create print-ready exam papers as **Legal-size PDFs**. Layout matches the Stars Academy template screenshots in `template-page-images/`.

## Features

- Instructor sign-in (single role)
- Branding profile: logo, academy name, 1–2 phones, multiple sessions
- Profile gate before creating papers
- Dynamic MCQs (4 options + answer bubbles)
- Subjective questions with flexible sub-parts (`a`, `b`, …)
- Shared blank answer lines per subjective question (default 3)
- Multi-page PDF when content overflows
- Rich text editor (bold/italic/underline/sub/sup)
- **Visual Equation** button (MathLive keyboard): fraction, integral, root, Greek, and more — no LaTeX required for normal use
- Legacy `$...$` / `$$...$$` math in plain text still works; advanced “Show LaTeX” toggle available in the equation panel

## Setup

```bash
npm install
npm run db:local
npx prisma db push
npm run db:seed
npx playwright install chromium
npm run dev
```

Local development uses a Prisma-ready MongoDB replica set on `127.0.0.1:27018`. Open `mongodb://127.0.0.1:27018` in Compass. Live/Vercel uses a MongoDB Atlas connection string in `DATABASE_URL`.

Open [http://localhost:3000](http://localhost:3000).

### Default login

Set in `.env` (see `.env.example`):

- Email: `instructor@local`
- Password: `instructor123`

## Workflow

1. Sign in
2. Complete **Profile** (name, phone, at least one session; logo optional)
3. **New paper** → enter class, subject, session, test time, questions
4. Preview or **Download PDF** → print for students

Student fields (Name, Father Name, Obtain Marks) stay blank on the PDF.

## Stack

- Next.js (App Router) + TypeScript
- Auth.js credentials
- Prisma + MongoDB (local Compass / live Atlas)
- Playwright HTML → PDF

## Notes

- Keep `Templet.docx` and `template-page-images/` as visual references.
- Logo uploads are stored in MongoDB.
- On Vercel set `DATABASE_URL` to the Atlas URI and use a strong `AUTH_SECRET`.
- Prisma needs a MongoDB replica set. `npm run db:local` starts one on port `27018`. Atlas already provides a replica set.
