# US2W Olympic Quiz (demo)

A short playable demo built on the 3L2W app's format and mechanics: Team USA at
the London 2012 Olympic Games, 10 questions.

## Run

```bash
npm install
npm run web          # dev server in the browser
npm run web:export   # static web build in dist/ for the landing page
```

## Where things live

| What | File |
|---|---|
| Featured Games (Level 1), titles, demo ad-free switch | `constants/game.ts` |
| The 10 questions | `constants/quiz2012.ts` (sample content until the real clues arrive) |
| Games on the level map | `constants/wcdata.ts` |
| Logo, icon, splash | `assets/images/` (temporary, cut from the mockup) |

## Before an Android build

- Run `eas init` to create a US2W EAS project (the 3L2W project link was removed).
- `app.json` uses the placeholder ID `com.winsym.us2w`; confirm it before the first store upload.
- Feedback needs its own Google Form: copy `.env.example` to `.env` and fill it in.
