# americanwinningness.com — US2W landing page

Plain static site (no build step) styled after winsym.digital, plus the playable web demo.

| Path | What it is |
| --- | --- |
| `/` (`index.html`) | Landing page |
| `/demo.html` | Desktop: the demo in a phone frame. Phones are forwarded to `/play/` |
| `/play/` | The US2W web demo (generated — not in git) |
| `/privacy.html` | Privacy policy (draft — review before launch) |
| `config.js` | **All store / APK / WhatsApp / waitlist links.** Empty = hidden |

## Build the demo into `landing/play`

```bash
npm run landing:build
```

Run this again whenever the quiz content changes.

## Deploy

Upload the whole `landing/` folder (after `landing:build`) as the site root.
Routing rules for `/play/...` deep links are included for each host type:

- **Vercel**: `vercel.json` (project root directory = `landing`, no build command, or `npx vercel landing`)
- **Netlify**: `_redirects` (drag-and-drop the folder at app.netlify.com/drop)
- **cPanel / Apache**: `.htaccess` (upload to `public_html`)

Then point the americanwinningness.com DNS at the host.

## When the Android build exists

Fill in `androidTest` (Play closed-test link) or `apk` in `config.js`. The main button
switches to "Play free on Android" and the browser demo becomes a secondary link.

## Placeholders to replace

- `assets/us2w-logo.png`: low-res cut from the mockup. Swap for the hi-res logo, or an illustration like the hero on winsym.digital.
- `assets/phone-screen.webp`: screenshot of the demo home. Re-shoot after the recolour.
- `assets/og-image.png`: link-preview image (1200×630).
