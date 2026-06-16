# 🦊 Fuchs — Learn German

A premium, production-grade desktop app for learning German, inspired by Duolingo. Built as a real full‑stack application: an **Electron + React + TypeScript** client talking to a **Node + Express + Prisma** backend, with a complete **A1 + A2 curriculum**, gamification (XP, streaks, hearts, gems, leagues, achievements), and an **SM‑2 spaced‑repetition** review system.

> Single‑language focus: **German for English speakers.** Meet *Felix the Fox*, your guide.

---

## ✨ Highlights

- **A complete course** — 14 units, 28 skills, 56 lessons, **448 hand‑written exercises**, 349 vocabulary words across **CEFR A1 & A2**.
- **Six exercise types** — multiple‑choice translation, word‑bank sentence building, free typing, tap‑the‑pairs matching, listening (type what you hear), and fill‑in‑the‑blank.
- **Native German audio** on every prompt via the built‑in Web Speech API (no audio files, no API keys).
- **Full gamification** — XP & levels, daily streaks with freezes, a 5‑heart life system with timed regeneration, gems, 10 promotion/demotion **leagues** (Bronze → Diamond) with a live leaderboard, daily goals, and 16 achievements.
- **Smart review** — every word you learn enters an **SM‑2 spaced‑repetition** queue surfaced in the Practice screen.
- **Premium UX** — custom design system, light/dark themes, fox mascot with moods, synthesized sound effects, confetti celebrations, and smooth Framer Motion animations.
- **Real accounts & sync** — JWT auth; all progress is persisted server‑side, so it follows the account.

---

## 🧱 Tech stack

| Layer | Technology |
| --- | --- |
| Desktop shell | Electron 33 |
| UI | React 18 + TypeScript + Vite 5 |
| Styling | Tailwind CSS 3 (custom theme, light/dark) + Framer Motion |
| State / data | Zustand, typed `fetch` client |
| Backend | Node + Express 4 + TypeScript |
| ORM / DB | Prisma 5 + SQLite |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| Validation | Zod |

---

## 🚀 Getting started

### Prerequisites
- **Node.js 18+** (developed on Node 22) and npm.
- Internet access for the first install (npm packages + Prisma's query engine download).

### 1. Install & set up (one time)
From the project root:

```bash
npm run setup
```

This installs root, server, and desktop dependencies, creates the SQLite database, and seeds the full curriculum + leaderboard. (Equivalent to `npm install` → install sub‑packages → `prisma db push` → seed.)

### 2. Run the app (development)

```bash
npm run dev
```

This launches **both** processes together:
- the **backend API** on `http://localhost:4000` (with hot reload), and
- the **Electron desktop app** (Vite dev server + auto‑launched Electron window).

On first launch, click **Get started** and create an account — then start learning.

---

## 📜 npm scripts (root)

| Script | What it does |
| --- | --- |
| `npm run setup` | Install everything + create & seed the database |
| `npm run dev` | Run backend + desktop app together (hot reload) |
| `npm run build` | Type‑check & build the server and the desktop renderer/main |
| `npm run seed` | Re‑seed the database from `content/curriculum` |
| `npm run db:reset` | Drop, recreate, and re‑seed the database |

Useful sub‑package scripts:

```bash
npm --prefix server test     # run the gamification + SM-2 logic test suite
npm --prefix server run studio   # open Prisma Studio to inspect the DB
npm --prefix server run tts:cache  # pre-generate neural audio for the whole course
npm --prefix desktop run build   # type-check + production build of the client
npm --prefix desktop run pack    # build a distributable installer (electron-builder)
```

---

## 🗂️ Project structure

```
langlearn/
├── package.json            # root orchestrator (concurrently)
├── content/
│   └── curriculum/         # 14 JSON unit files — the entire A1 + A2 course
├── server/                 # Backend API
│   ├── prisma/
│   │   ├── schema.prisma   # data model
│   │   └── seed.ts         # loads curriculum + achievements + leaderboard bots
│   ├── test/logic.test.ts  # pure-logic unit tests (no DB needed)
│   └── src/
│       ├── index.ts        # express app + route mounting
│       ├── auth.ts, middleware.ts
│       ├── routes/         # auth, user, course, lesson, review, leaderboard, profile
│       ├── services/       # gamification, srs (SM-2), achievements
│       └── lib/            # time, leagues, serialize
└── desktop/                # Electron + React client
    ├── electron/           # main.ts + preload.ts
    └── src/
        ├── App.tsx, main.tsx
        ├── store/app.ts    # Zustand auth/user store
        ├── lib/            # api client, types, sound, tts, theme, text
        ├── components/     # design system (ui/), Mascot, layout
        └── screens/        # Auth, Learn, Lesson, Review, Leaderboard,
                            #   Profile, Achievements, Shop, Settings
            └── exercises/  # one component per exercise type + grading
```

---

## 🎓 The curriculum

The entire course lives as plain JSON in `content/curriculum/` — one file per unit (`a1-u01.json` … `a2-u07.json`). The seed script reads these into the database, so **adding or editing content requires no code changes** — edit/add a JSON file and run `npm run seed`.

Each unit → skills → lessons → exercises, plus a vocabulary list and a grammar tip per skill. A1 covers greetings, pronouns & *sein*, numbers & *haben*, family, food, daily routine, and shopping/accusative. A2 covers the perfect tense, dative case, travel & imperative, health & reflexives, work & subordinate clauses, comparatives, and the future/Präteritum.

---

## 🎮 How the gamification works

- **XP & levels** — lessons award XP (plus a perfect‑lesson bonus); levels follow a widening curve.
- **Streak** — increments the first time you hit your daily XP goal each day; **streak freezes** (buyable with gems) cover a single missed day.
- **Hearts** — you start with 5; a wrong answer costs one; they regenerate one every 30 minutes, or refill instantly with gems.
- **Gems** — earned from lessons/achievements; spent on heart refills and streak freezes (Shop).
- **Leagues** — your weekly XP ranks you against a cohort; finish high to **promote**, low to get **demoted**, across 10 tiers.
- **Spaced repetition** — learned words become SM‑2 cards scheduled by recall difficulty; due cards appear in **Practice**.

The trickiest logic (hearts regen, streak rules, league rollover, level curve, and the SM‑2 scheduler) is covered by a unit test suite: `npm --prefix server test`.

---

## 🔊 Natural German pronunciation

By default, German audio uses your operating system's built-in voice, which can sound robotic. For native-sounding, neural pronunciation:

1. Get an [OpenAI API key](https://platform.openai.com/api-keys) and paste it into `server/.env` as `OPENAI_API_KEY="sk-..."`.
2. Restart the app (`npm run dev`).
3. (Optional) Pick a different voice in **Settings → Pronunciation**, and/or pre-generate the whole course's audio so it's instant and works offline:

   ```bash
   npm --prefix server run tts:cache
   ```

How it works: the backend calls OpenAI's `gpt-4o-mini-tts` model and **caches every phrase to disk** (`server/.cache/tts/`), so each one is synthesized at most once — subsequent plays are instant and free, even offline. If no key is set, the app silently falls back to the OS voice, so it always works. You can change the voice/model with `TTS_VOICE` and `TTS_MODEL` in `.env`.

## 🔌 API overview

All endpoints are under `http://localhost:4000/api`. Authenticated routes expect `Authorization: Bearer <token>`.

```
POST /auth/register · POST /auth/login
GET  /me · PATCH /me/settings · PATCH /me/goal
POST /me/hearts/refill · POST /me/freeze/buy
GET  /course · GET /skills/:id
GET  /lessons/:id · POST /lessons/:id/complete
GET  /review · POST /review/submit
GET  /leaderboard · GET /achievements · GET /stats
```

---

## 🔧 Configuration

`server/.env` (created for you):

```
DATABASE_URL="file:./fuchs.db"
JWT_SECRET="dev-secret-change-me-in-production"
PORT=4000

# Optional: neural German audio (falls back to the OS voice if unset)
TTS_PROVIDER="openai"
OPENAI_API_KEY=""
TTS_VOICE="alloy"
TTS_MODEL="gpt-4o-mini-tts"
```

Change `JWT_SECRET` to a long random value before any real deployment. To target Postgres/MySQL instead of SQLite, change the `provider` and `url` in `server/prisma/schema.prisma` and re‑run `prisma db push`.

---

## 🩺 Troubleshooting

- **“Cannot reach the Fuchs server”** in the app → make sure the backend is running (`npm run dev` starts both; or `npm --prefix server run dev`).
- **Prisma engine download fails behind a corporate proxy/firewall** → Prisma needs to fetch its query engine from `binaries.prisma.sh` on first install. Ensure that host is reachable, or configure `PRISMA_ENGINES_MIRROR`.
- **Robotic / no German audio** → by default the app uses your OS voice. For natural pronunciation, add an `OPENAI_API_KEY` to `server/.env` (see *Natural German pronunciation* above). Otherwise, installing a German (`de‑DE`) voice in your system settings improves the fallback quality.
- **Reset everything** → `npm run db:reset`.

---

## 📦 Packaging a desktop installer

```bash
npm --prefix desktop run pack
```

This runs `electron-builder` to produce a native installer for your platform in `desktop/release/`. (For production you'd typically bundle/start the backend alongside the app or point the client at a hosted API.)

---

## 📝 License

MIT — built as a demonstration project. Duolingo is a trademark of Duolingo, Inc.; Fuchs is an independent, original app and is not affiliated with or endorsed by Duolingo.
