# Material Gallery

A live Material 3 design-token studio. Shape one seed color into a complete 98-role system (49 roles × light and dark), edit any role, and watch the same UI previews re-theme instantly.

## Run

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # type-check + production build
npm test         # unit tests for generation, color science and import/export

npm run desktop:dev    # run as a Tauri 2 desktop app (dev)
npm run desktop:build  # build desktop installers into src-tauri/target/release/bundle
```

## What it does

- **One-color generation** — creates light and dark schemes with the official `@material/material-color-utilities` HCT engine. Nine scheme styles (Tonal Spot, Vibrant, Expressive, Content, Fidelity, Neutral, Monochrome, Rainbow, Fruit Salad), three contrast levels, curated seed presets and a random seed.
- **Token editing** — pick any of the 49 roles in the active scheme, edit by swatch, hex or palette tone, and reset the scheme to its seed. Edits, the active scheme, preview tab and selection persist in `localStorage`.
- **Live previews** — Showcase (finance dashboard), Components (Material controls plus all surface, inverse, overlay and fixed-tone roles) and Mobile (phone mockup). Everything is painted only with `--md-sys-color-*` tokens.
- **Inspector** — HCT/RGB/HSL values, WCAG contrast verdicts for each intended pairing, a one-click tone-axis Fix for failing pairs, the seed tonal palette (click a tone to apply it), and **Trace in preview**, which highlights exactly where the selected role is used.
- **Import / export** — JSON and CSS custom properties. Export includes both schemes, seed, style and contrast, so re-importing restores the whole system.

## Accepted import formats

- Material Gallery JSON export (`schemes.light` / `schemes.dark`, `seed`, `style`, `contrast`).
- Material Theme Builder–style JSON with `schemes` and `palettes`.
- Flat role maps (`{ "primary": "#…", "onPrimary": "#…" }`), nested token objects with `value` / `$value`, and `{ "seed": "#…" }` for seed-only generation.
- CSS custom properties such as `--md-sys-color-primary`, optionally split across light and `.dark` / `[data-theme="dark"]` / `prefers-color-scheme` blocks, with `var()` resolution.

Missing roles are filled from the current seed. Roles use the Material 3 baseline names from the 2021 spec (including `surfaceContainer*` and `*Fixed` roles).
