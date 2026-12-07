# English Teaching App

A custom web app for teaching English: a lesson library with interactive exercises (multiple choice quiz, flashcards, fill in the blank). Built with Astro + TinaCMS, hosted free on GitHub Pages.

## Run locally

```bash
npm install
npm run dev
```

- The site runs at http://localhost:4321
- The visual editor (TinaCMS admin) runs at http://localhost:4321/admin/index.html

## Build

```bash
npm run build:local
```

Output goes to `dist/`.

## How content works

- Lessons live as markdown files in `src/content/lessons/`
- Edit them visually in the TinaCMS admin (see above), or directly as files
- Each lesson has: title, description, topic, body text, and a list of exercises
- Exercise types: `quiz` (multiple choice), `flashcards`, `fillblank` (fill in the blank)
- New exercise types are added as code components in `src/components/exercises/`

## Deploy

Push the repo to GitHub and enable Pages (branch `main`, folder `/root`), or use any static host (Netlify, Cloudflare Pages, Vercel).
