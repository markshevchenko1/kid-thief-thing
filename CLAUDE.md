# Kid Thief — notes for Claude

Mark plays and tests on an iPad (Safari) via GitHub Pages. He can't install anything, so every change must be pushed to `main` to show up at https://markshevchenko1.github.io/kid-thief-thing/.

## Workflow
1. Edit files in `src/` (never edit `index.html` directly).
2. Run `./build.sh` to rebuild `index.html`.
3. Test: `cd tests && npm install && npx playwright install chromium` (once), then `node t3.js` (soak test of all 12 maps — must print `errors []`) and `node t4.js` (tutorial). Other `t*.js` files test specific features.
4. Commit and push `src/` and `index.html` together.

## Code structure
- All source files are concatenated into one `<script>{ ... }</script>` block, in order: maps.js art.js game.js story.js fx.js ui.js. They share one block scope.
- `head.html`: HTML, CSS, HUD and screens.
- `maps.js`: 12 tile maps. Legend: `#` wall, `.`/`,` floor, `W` water, `T` tall/`t` low obstacle, `H` hiding spot, `K` kid, `P` player, `V` van, `C` police door, `G` guard, `X` side exit, `O` vent.
- `game.js`: engine, police AI, vents, outfit swap, tattling kids.
- `story.js`: Story Mode (12 chapters, cutscenes, objectives, Detective Gumdrop).
- `fx.js`: 2D-canvas lighting (no WebGL — it lagged on iPad). Shadow quality setting is `SAVE.shadows`.
- `ui.js`: menus, settings, shop, HUD, scenes. `window.KT` exposes test hooks.

## Preferences
- Mobile/touch-friendly is required for every feature.
- Keep performance smooth on iPad; Mark loves the lighting look.
