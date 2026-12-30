# PsyNet website draft

A static page with no build step. GitHub Pages can serve it from the root of `main`.

To run it locally, start `python3 -m http.server` in this folder and open <http://localhost:8000>. Opening `index.html` directly does not work, because browsers block JavaScript modules on `file://`.

## Files

- `index.html`, `css/site.css`: structure and design
- `js/data.js`: papers, chord data, translations, demos and learning links
- `js/site.js`: timeline, languages, recruiters, audits, paper filters
- `js/play.js`: the demos to try (recordings, screening tests, piano roll, drawing, colour chain)
- `js/lib.js`: shared 3D code
- `js/people.js`: the opening scene
- `js/scenes.js`: chains, globe, devices
- `js/land.js`: generated map data for the globe
- `js/world.js`, `js/island.js`: the island game, a browser-only concept and not yet a PsyNet demo
- `img/`: photos of the two example audits
- `games/`: four playable games and a page that lists them; `games/shared/` holds their common code. The other players are simulated, the harmony landscape comes from a model, and the lake follows the rules of PsyNet's `microsociety_live` demo
- `feedback/`: a page where collaborators comment on PsyNet's new website; `feedback/README.md` explains it

To add a paper, add a line to `PAPERS` in `js/data.js`. The filters update themselves; the number in the text above them is in `index.html`.

## Sources

- Chord study and audits: <https://gitlab.com/PsyNetDev/example-audits> (all ratings are simulated)
- Translations, demos and recruiters: <https://gitlab.com/PsyNetDev/PsyNet>
- People per country: [Cint panel book](https://www.cint.com/products/cint-exchange/panelbook/), 2025
- Borders: Natural Earth. City positions: GeoNames, CC BY 4.0
- three.js 0.180.0, MIT (`vendor/LICENSE`)

## To check before launch

- Colours of the journals and universities; some are guesses
- Whether the list of papers is complete, and the discipline of each paper
- The wording on Lab Recruiter's availability
