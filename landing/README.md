# americanwinningness.com — American Winningness / US2W site

Plain static site (no build step) following Ieti's Base44 draft: layout, fonts
(Source Serif 4, Inter, JetBrains Mono) and colours from Base44, wording from
Ieti's Grok revisions. Plus the playable web demo.

| Path | What it is |
| --- | --- |
| `/` (`index.html`) | Home: hero, photos, Products, Demo, About, footer (Contact) |
| `/privacy` (`privacy.html`) | Privacy Policy — text from Ieti's PDF |
| `/terms` (`terms.html`) | Terms of Use — text from Ieti's PDF |
| `/demo.html` | Desktop: the demo in a phone frame. Phones are forwarded to `/play/` |
| `/play/` | The US2W web demo (generated — not in git) |
| `site.css` | Styles for the home and legal pages |
| `styles.css` | Styles for `demo.html` only |
| `config.js` | Where "Play the 2012 Demo" goes: `androidTest` / `playStore` / `apk` if set, else `webDemo` |

Copy changes: edit the text straight in the HTML files. Header and footer are
repeated in `index.html`, `privacy.html` and `terms.html` — change all three.

## Build the demo into `landing/play`

```bash
npm run landing:build
```

Run this again whenever the quiz content changes.

## Deploy (Vercel)

```bash
npm run landing:build        # only if the quiz changed
cd landing && npx vercel --prod
```

Deploy from the machine, not via Git import: `landing/play` is not in git.
`vercel.json` holds the routing; `_redirects` / `.htaccess` are for Netlify / Apache.

## Placeholders to replace

- `assets/photo-track.jpg`, `assets/photo-stopwatch.jpg`, `assets/photo-medal.jpg`:
  cut from a screenshot of the Base44 page (low-res, stopwatch cropped short).
  Replace with the original image files from Base44, same names.
- `assets/og-image.png`: link-preview image (1200×630), still the old red US2W design.
