# Kid Thief — notes for Claude

Mark plays and tests on an iPad (Safari). He can't install anything. He plays the claude.ai artifact (see Workflow step 5); GitHub Pages (https://markshevchenko1.github.io/kid-thief-thing/) is a backup copy.

## Workflow
1. Edit files in `src/` (never edit `index.html` directly).
2. Run `./build.sh` to rebuild `index.html`.
3. Test: `cd tests && npm install && npx playwright install chromium` (once), then `node t3.js` (soak test of all 12 maps — must print `errors []`) and `node t4.js` (tutorial). Other `t*.js` files test specific features.
4. Commit and push `src/` and `index.html` together.
5. ALSO update the claude.ai artifact — this is where Mark actually plays (github.io is blocked on his school iPad). Use the artifacts publish_files tool with slug `13c231bb-a2c0-447c-8d44-c09ddf0f4a80`, the built `index.html` served as `index.html`, `shared_live: "public"`, `artifact_title: "Kid Thief"`, and the current version as `base_version` (get it from get_artifact). Play link: https://claude.ai/artifact/3SWjRq4beA3okongkZUsEo

## Code structure
- All source files are concatenated into one `<script>{ ... }</script>` block, in order: maps.js art.js people.js floors.js scenery.js game.js story.js modes.js sneak.js folk.js vault.js loot.js security.js radio.js pranks.js perf.js fx.js music.js sets.js mugs.js ui.js. They share one block scope.
- `head.html`: HTML, CSS, HUD and screens.
- `maps.js`: 12 tile maps. Legend: `#` wall, `.`/`,` floor, `W` water, `T` tall/`t` low obstacle, `H` hiding spot, `K` kid, `P` player, `V` van, `C` police door, `G` guard, `X` side exit, `O` vent.
- `art.js`: `drawPerson` (everyone: thief, kids, police, bystanders; runs every frame, so keep it cheap), `THEMES`, walls, obstacles (`drawTall`, `drawLow`), hiding spots (`drawHide`), floor litter (`decal`). Obstacles and floors are painted once per level, so gradients are fine there.
- `floors.js`: floor textures per place (`drawFloor`), the seams between two floors (`floorEdges`), and the park's tall grass and flowers (`groundCover`; most tufts are baked into the floor, the rest sway via `G.plants`).
- `folk.js`: bystanders who fit each place (`FOLK`: park visitors, teachers and a principal, swimmers, pilots...). They are harmless: they never see you, tattle or block. Four per level, none in the tutorial. They gasp, jump back and sometimes drop things when a chase runs past (`folkGasp`). Test: `node t41.js`.
- `scenery.js`: visual only, except `G.shade`. One sun: `sunShadows` makes every cast shadow (walls, trees, lockers, shelves) from the real objects; `paintSunShadows` paints them into the level floor once and `shadeGrid` turns the same picture into `G.shade`, the map of where you are hidden. Never add shadows that no object casts (Mark disliked that). Also swaying plants and their shadows (`drawPlants`, `G.plants`), character shadows (`drawCastShadows`), and the van (`drawVanTop`, `drawVanSide`). Test: `node t39.js`.
- `game.js`: engine, police AI, vents, outfit swap, tattling kids.
- `story.js`: Story Mode (12 chapters, cutscenes, objectives, Detective Gumdrop).
- `modes.js`: Game Modes screen (8 modes, blue "i" how-to cards, first-play explanation), Daily Jobs (3 per day, unlocked maps only, the only mode that pays candy), mode hooks called from game.js (`modeSetup`, `modeUpdate`, `modeSteal`, `modeEnd`, `modeDark`). Modes never pay candy. Test: `node t37.js`.
- `sneak.js`: standing in a cast shadow hides you (`inShade`, all maps, lighting on or off, taught in the tutorial) and the police dog (`dogUpdate`, map 8 onwards; follows `G.scent`, fooled by vents and outfit swaps). Test: `node t38.js`.
- `vault.js`: secret vault (3 clue notes, wall safe, golden candy paid once per map via `SAVE.vault`; not in modes or the tutorial) and `drawFloaters` (fireflies outdoors, dust indoors). Test: `node t40.js`.
- `loot.js`: optional cash in every heist and story chapter (4 to 6 pick-ups, bagged by standing next to them for half a second) and one floor safe (`G.loot.safe`: shut, drill, jam, drill, open, empty; its tile becomes solid). It is worth about 40% + 40% of `rewardFor().win`, times the thief's reward modifiers, and pays only on escape (`lootPay` in `Scenes.van`, `G.lootPaid`). Not in modes or the tutorial. `G.ch.look` is a copy per level, so the duffel (`look.sack`) can fill up. Every piece is drawn once into a small picture (`LOOT_ART`, `lootPic`). Test: `node t45.js`.
- `security.js`: wall cameras (maps 5 to 12, placed the same way every time) and the alarm level (3 steps, HUD meter `#hAlarm`; time, cameras, and every extra candy taken while SPOTTED is up fill it, see `greedyGrab`). Neither runs in modes or the tutorial. Test: `node t43.js`.
- `pranks.js`: one map prank per map (`PRANKS`: noise, spill or dark; once per heist, orange `#bPrank` button, not in the tutorial) and the trophy shelf tab in the hideout (`trophyShelf`, golden candies from `SAVE.vault`). Test: `node t44.js`.
- `perf.js`: keeps the iPad smooth (Mark reported stutter on 2026-12-24). `drawActor` keeps each person's picture and repaints it only when the pose changes: use it, not `drawPerson`, for anyone in a level except the thief, and put anything that changes the look of `extra` in its key. `setTxt/setHtm/setCls/setSty` write to the page only on change: use them in anything that runs every frame. `PERF` lowers the resolution if a device still can't keep up. Avoid 'multiply' blending per frame.
- `music.js`: all music is live Web Audio, no sound files. Moods menu/sneak/sus/chase chosen by `MUSIC.want()`. `SAVE.music` + `SAVE.musicVol` are separate from `SAVE.snd` (sound effects).
- `fx.js`: 2D-canvas lighting (no WebGL — it lagged on iPad). Shadow quality setting is `SAVE.shadows`.
- `mugs.js`: painted close-ups of the ten masks (`mugShot(ch, k, box)`, cached; used on the menu, thief cards, saves and the calling card) and the textures behind the screens (`bakeTextures` hands `--paper`, `--cork`, `--plate` and `--grain` to the CSS once at start-up).
- `ui.js`: menus, settings, shop, HUD, scenes. `window.KT` exposes test hooks. The main menu picture is painted once per screen size (`menuScene`); `drawMenuArt` only moves the police lights, the rain and the slab each frame.
- Look of the screens: near-black navy, bone white, one red accent, amber only for money. Colours are the variables at the top of `head.html`. Fonts: Anton (headings), Oswald (labels), Special Elite (typed), Rubik (text). Every price goes through `money()`.

- Popups (Mark finds clutter annoying): the SPOTTED sign (`#spot`, `HUD.spot`) must stay visible for the whole `G.alertT`, whatever else happens; other `HUD.banner` messages become its small line meanwhile. Floating words go through `popTxt` (one at a time, small talk is dropped when busy), never `G.floats.push`. Test: `node t42.js`.

## Preferences
- Mobile/touch-friendly is required for every feature.
- Keep performance smooth on iPad; Mark loves the lighting look.
