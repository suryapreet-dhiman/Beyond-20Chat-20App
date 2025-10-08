# NCERT Revision Hub

AI-powered web app to help students revise NCERT content with interactive PDFs, quizzes, progress tracking, and an optional AI tutor.

## Tech Stack

- React 18 + TypeScript + Vite + Tailwind CSS
- Shadcn/Radix UI primitives
- Express backend (Vite-integrated)
- Recharts for progress visualization

## Features

- Source Material Selection: Upload PDFs or add public PDF URLs (e.g., NCERT chapters). Stored locally in IndexedDB.
- Interactive PDF Viewer: Side-by-side with Quiz/Chat on large screens; tabbed/stacked on mobile.
- AI-Driven Quiz Generation: MCQ/SAQ/LAQ with instant scoring and explanations (requires OpenAI API key). Fallback local quiz when key absent.
- Progress Dashboard: Accuracy metrics and score-over-time chart. Attempts persisted in localStorage.
- Virtual AI Tutor (optional): Chat UI that answers based on provided context (requires OpenAI key).
- Dark Mode: Toggle in navbar (system-aware).

## Getting Started

- Dev: `pnpm dev`
- Build: `pnpm build`
- Test: `pnpm test`

## Environment

Set the following (via platform env vars):

- `OPENAI_API_KEY` – required for real quiz/chat generation
- Optional: `OPENAI_MODEL` (default `gpt-4o-mini`)

## API Endpoints

- `POST /api/quiz` – body: `{ pdfId?, contextText?, numMcq?, numSaq?, numLaq? }` → `{ questions: [...] }`
- `POST /api/chat` – body: `{ pdfId?, contextText?, messages }` → `{ message }`

## Data Storage

- PDFs: IndexedDB (metadata + blobs). Remote URLs stored as metadata only.
- Progress: localStorage key `ncert-attempts`.

## Notes & Limitations

- PDF text extraction is not performed server-side; LLM context should be supplied via user-provided summaries or future PDF parsing integration.
- For production deployment, connect Netlify or Vercel via MCP.

## Inquiries

1. PDF Content Seeding: Please share the exact Class XI Physics chapters (names/URLs) to pre-seed.
2. LLM Choice: Preferred model (GPT-3.5, GPT-4, etc.) and budget constraints?
3. Data Storage: Local only or integrate Firebase for sync/auth?
4. Authentication: Should we add login/sign-up?
5. Question Style: Provide examples of desired difficulty/format.
