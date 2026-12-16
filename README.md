# Project page: Do World Models Help Vision–Language Models Anticipate Driving Risks?

A static site: `index.html`, `styles.css`, `app.js`, and `assets/`. There is no build step and no
dependency. Double-click `index.html` to view it, or upload the whole folder to any static host
(GitHub Pages, Netlify, a university web space).

## Editing

- **Authors, code link, venue:** the `SITE` block at the top of `app.js`.
- **Numbers:** the data block below it, transcribed from the paper (Tables 1–3 and 5–8, Figure 6).
- **Guessing game and scene wall:** `CLIPS` in `app.js`; each entry needs `<slug>.mp4`,
  `<slug>-history.mp4` and `<slug>.jpg` in `assets/media/`.
- **Forecast player:** `FORECASTS` in `app.js`; each entry needs `<slug>-recorded.mp4`,
  `<slug>-predicted.mp4` (both: 9 observed frames + 36 future frames at 11.25 fps, H.264) and `<slug>.jpg`.
- **Paper:** replace `assets/paper.pdf`.

## Notes

- The recorded clips carry a label strip under the picture; the page crops it so the guessing
  game does not give the answer away.
- The typeface is Overpass (SIL Open Font License, `assets/fonts/OVERPASS-LICENSE.txt`), served locally.
