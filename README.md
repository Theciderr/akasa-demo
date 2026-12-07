# Studio Akása

A complete, responsive architecture-studio website demo with an original Three.js courtyard-house maquette, material/clay/drawing modes, drag/button/keyboard rotation, scroll reveals, concept-study filters and dialogs, an illustrated design process, and a local project-brief download.

Website design and development by [Tanish Yadav (@Theciderr)](https://github.com/Theciderr).

## Run

```powershell
npm install
npm run dev
```

Open http://127.0.0.1:5173. The server binds to localhost.

```powershell
npm run build
npm run preview
npm test
```

The browser checks use the installed Microsoft Edge executable on Windows. Set `BROWSER_PATH` to another Chromium executable and `BASE_URL` to another preview URL if needed. The production output is `dist/`; it can be served by any static hosting service.

## Files

- `index.html`: semantic sections and native dialogs.
- `src/style.css`: canonical responsive styles and reduced-motion behavior.
- `src/main.js`: navigation, filters, dialogs, process panels and brief download.
- `src/model.js`: original architectural geometry, lighting and model controls. Rendering occurs on interaction/resize and pauses offscreen.
- `public/assets/`: locally hosted brand imagery, prepared concept images and fonts.
- `scripts/prepare-assets.mjs`: optional preparation of original image sheets (excluded from this repository) and free Google Fonts (network required only when rerunning this script).
- `tests/browser.mjs`: real Chromium interaction, responsive, font/image and fallback checks.
- `artifacts/`: locally generated screenshots and browser-test report.
- `DESIGN.md`: workflow choice, tokens, reference decisions and content constraints.

## Demo and production boundaries

All project imagery comes from the user's supplied image sheets. The work is explicitly presented as concept studies, without claims about completed commissions. Source resolution limits the detail of large image crops. The interactive architectural model is authored entirely in code. No paid generation was used.

The enquiry form validates input and downloads a text brief on the user's device. It does not send, store or transmit personal data. Approved studio contact information, an enquiry delivery endpoint, real project content, high-resolution imagery and a production privacy policy are needed before launch. No analytics, cookies or external requests are made at runtime.

## References and fonts

Visual workflow: MotionSites Web Builder, adapting [Solar Fog](https://motionsites.ai/?prompt=lumen-roof-hero) to the supplied brand and a real interactive model, with the user's supplied architecture references. UI UX Pro Max supplied targeted non-drag interaction guidance. Typography: [Manrope](https://fonts.google.com/specimen/Manrope) and [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond), locally hosted open-source fonts. The logo and source sheets were supplied by the user.
