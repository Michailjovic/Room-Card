# Room Overlay Card — Roadmap

Current release: **8.34.1** (2027-01-02). Verified against Home Assistant 2026.11.3, installed from
its Marketplace.

The full record of every release is [`CHANGELOG.md`](CHANGELOG.md). Finished plans live in
[`docs/archive/`](docs/archive). This file only says where the card is going.

Legend: 🎯 agreed · 💡 candidate, not decided · 🔭 idea · 🅿️ parked · ⛔ not planned · ✅ done

---

## ✅ 7.0.0 — Studio, floor plan, AnyVac (2026-11-04)

Plan: [`V7_PLAN.md`](docs/archive/V7_PLAN.md). The card's own full-screen editor (**Room Card
Studio**), a **floor plan page** drawn from the vacuum map via [AnyVac](https://github.com/Michailjovic/anyvac)
or by hand, live vacuums on it, and the overview's cross-room signals. Phases 1–8 shipped as
v6.40.0–v6.51.0, Phase 9 in the 7.0.0 betas; 7.0.0 is 7.0.0-beta.4 with the documentation of
Phase 10. It is the first full release on GitHub since 6.25.1 — 6.30.0 to 7.0.0-beta.4 were
pre-releases. Release notes: [`RELEASE_NOTES_v7.0.0.md`](docs/releases/RELEASE_NOTES_v7.0.0.md).

Left over from Phase 10:

- [x] Studio GIFs in [`docs/STUDIO.md`](docs/STUDIO.md): device frames, select / move / undo, add by drawing, turning the floor plan
- [x] The install text checked against a real Home Assistant 2026.11 Marketplace (2026.11.3: found
  by name in the default catalog, all three files installed, the dashboard resource added by
  itself, *⋮ → Install another version* lists every release)

## ✅ 8.0.0 — heating, the plan as the hub, the studio in order (2026-12-13)
Everything since 7.0.0 in one release (7.1.0–7.9.3 and 8.0.0-beta.1–beta.8 were the steps; release
notes: [`RELEASE_NOTES_v8.0.0.md`](docs/releases/RELEASE_NOTES_v8.0.0.md)). Tested live by the
author through the betas; 8.0.0 adds the embedded cards' own editors.

- ✅ **Floor heating and the plan as the hub** (7.1–7.5, plan:
  [`HEATING_PLAN.md`](docs/archive/HEATING_PLAN.md)) — loops and feeds on the plan, the heating
  controller, lenses (overview, lights, heating, cleaning), the house panel, the quick mode, the
  settings check and the event log.
- ✅ **The Classic editor goes** (7.6.0) — the studio covers all of it; the main file ~0.65 MB.
- ✅ **The studio, put in order** (7.7.0) — one place per thing, colours by what a thing does, Czech.
- ✅ **Cleaning through AnyVac's planner**, or with any vacuum by Home Assistant area (7.8.0).
- ✅ **The floor plan's panels in the overview dock** and from any tap action (7.9.0).
- ✅ **Heating strategy** (8.0.0-beta.2 – beta.5, plan: [`HEATING_STRATEGY_PLAN.md`](HEATING_STRATEGY_PLAN.md)) —
  is the heater's flow temperature right: the bottleneck room, a plain-sentence verdict, a
  journal of interventions, the flat's energy signature, the heating curve, experiments.
- ✅ **Embedded cards in their own editors** (8.0.0) — every card Room Card holds, popups in
  actions and stacks included, opens in its own visual editor from the studio; new cards from Home
  Assistant's card picker; popups as an action type.
- ✅ **Documentation and the live demo** for 8.0: new screenshots and animations, the studio's map in
  the README.
- ✅ **8.0.1–8.0.5** — the strip's position in the layout, a click on an embedded card on the
  canvas, and the fixes from two architecture reviews: embedded cards kept across re-renders and
  room visits, the house panel's checks no longer run on every update.
- ✅ **8.1.0** — the weather window (`custom:room-weather-window`) and filters that follow the
  daylight.
- ✅ **8.2.0** — the studio: the weather window and the daylight as forms, *What if* on the canvas.
- ✅ **8.3.0** — the heater guard (called but not heating) and the strategy's and the analysis's verdicts
  corrected against a month of the author's data.
- ✅ **8.4.0** — the new overview (every room whole, the card's own weather, the home in rows) and the house
  heating panel with the last 24 hours.
- ✅ **8.5.0** — shared actions, the content check in the studio, the return to the overview. 8.5.1: its launchers stay in one row. 8.5.2: the
  back arrow returns to the page a subview was opened from.
- ✅ **8.6.0** — the state of the home in the room strip, the overview and the floor plan as pictures in it.
  8.6.1: the floor plan page keeps the strip.
- ✅ **8.7.0** — the overview on a phone: your room first, the heating with its picture, pages a phone does not need.
  8.7.1: the same in landscape, and rows that fill the width. 8.7.2: the position goes with the user.
- ✅ **8.8.0** — charts in the status rows, the heating's picture in landscape and in the panel.
- ✅ **8.9.0** — all the buttons of the room you are in, a sooner follow.
- ✅ **8.10.0** — the dock with pictures, the dehumidifiers' panel, rows with something to do.
- ✅ **8.11.0** — the panel for hot water and the boiler, the settings of a dehumidifier.
- ✅ **8.12.0** — the appliances' panel: programs, a time line over the tariff, a start moved into the low one.
- ✅ **8.13.0** — the cleaning panel: the plan on a time line, the vacuums with their docks and parts.
- ✅ **8.14.0** — the weather panel, and any card in the wide panel.
- ✅ **8.15.0** — the heating's relays by hand in the administration.
- ✅ **8.16.0** — the panel for a computer.
- ✅ **8.17.0** — a sooner first switch, pictures made smaller on upload, the dock by screen, a projection screen.
- ✅ **8.18.0** — a film on the projection screen.
- ✅ **8.19.0** — the picture of what plays on the projection screen.
- ✅ **8.20.0** — conditions, the projection screen and the deeper parts of the panels as forms in the studio.
- ✅ **8.21.0** — a TV on the photo, in its perspective; the cloth of the projection screen in the light of the room.
- ✅ **8.22.0** — going closer to an element on the studio's canvas.
- ✅ **8.23.0** — a TV and a projection screen take the picture from several sources, image entities too.
- ✅ **8.24.0** — the light strip as the room's light controller (warmth, colours, moods, Adaptive Lighting) and lit surfaces on the photo.
- ✅ **8.24.1** — round lit surfaces.
- ✅ **8.24.2** — blinds and the projection screen in the colour of the room's light.
- ✅ **8.25.0** — a popup of the card's own; browser_mod is no longer needed.
- ✅ **8.25.1** — the dock shows the device that runs.
- ✅ **8.26.0** — a tariff that cuts the heater off, SmartPI's own summary, the heater's runs.
- ✅ **8.27.0** — the power of each dehumidifier, a heading of one's own for the computer's switches.
- ✅ **8.28.0** — a water heater seen through on the photo: `custom:room-water-heater`.
- ✅ **8.29.0** — the boiler of the heating seen through: `custom:room-boiler`; both fit a device of any shape, seen from any angle.
- ✅ **8.30.0** — pictures fitted on the photo with the mouse or a finger: moved, resized and turned in one place, and found under their tap zone.
- ✅ **8.31.0** — the hall comes alive: a washing machine with its laundry, glass doors that say where there is light and lead there, the network, the switchboard, the door lock, and a panel of arrivals.
- ✅ **8.32.0** — the kitchen comes alive: the oven, the dishwasher, cooking, the parked robot and a wall of glass blocks; the lock warns of its battery, and names of cards are set in the panel.
- ✅ **8.33.0** — the bedroom: a TV that grows dark before it turns itself off, a charger with a panel of its own, and a dehumidifier that shows the humidity.
- ✅ **8.33.1** — the panel of a charger says when it last charged, also when its plug was turned on since.
- ✅ **8.34.0** — the living room and the bathroom: a mirror with the room's window in it, a computer's load, a massage chair, a caption on a surface; a mirror that fogs up, a shower found in the humidity, a toothbrush timer, a window into a light shaft.
- ✅ **8.34.1** — an appliance does not wait a day for a few minutes of drying, a start tomorrow says so, and only letters on the floor.

## 🎯 Next — 8.x
- **A walk through the studio together** — is everything where one looks for it; the map in the
  README follows what comes out of it.
- **A card moved to another dashboard** from the studio, with the differences shown first.

## 💡 Candidates for 8.x (not decided)

- **Devices from one source**, steps 1–2: the floor plan resolves a room's lights / climate /
  sensors live from the room instead of copying them at import; a blind tagged into a section
  renders its own cover control there. Proposed 2026-10-26, waiting for the author.
- **Multi-floor homes** — one floor plan page per floor (V7_PLAN §11.4).
- **Openings in the `thermal` and `tiles` themes** ([FLOORPLAN.md](docs/FLOORPLAN.md#coming-next)).
- **Inline save-failure hint** (old E6) wherever a save can still fail silently.
- **Keys the schema offers that the card does not read yet** — implement or remove, the author
  decides; `tests/keys.test.js` lists them as *PENDING DECISION*: an embedded card's
  `tap_action` / `hold_action` / `double_tap_action` (the inner card has its own taps), a
  navigation chip's `template` / `icon` / `active_state` / `tap_action` / `hold_action`, a vacuum
  widget vacuum's `name`.
- **The heating administration in its own file** (review item A1) — the settings check, the
  strategy, the analysis and the experiments (~185 kB of the main file, ~40 kB gzipped) load only
  when an admin opens them, like the studio and the floor plan. Costs a fourth release asset and
  splitting the house panel's two badges off the admin code; the gain is one-off download and
  parse time, not CPU while the dashboard runs. Not decided.

## 🔭 v9 idea — furniture on the floor plan

[`V9_PLAN.md`](V9_PLAN.md). Stylised furniture drawn by each theme, with control through the
objects. Undecided; a Phase 0 prototype on the author's plan exists (V9_PLAN §2a). Moved from v8 to v9 on
2026-11-29.

## 🅿️ Parked · ⛔ not planned

- 🅿️ **Device packs / a `devices:` registry** — shareable device visuals bound to your own
  entities ([COCKPIT_PLAN D14](docs/archive/COCKPIT_PLAN.md)); needs a way to distribute them.
- 🅿️ **`day_night` blind: a fully transparent residual sliver.** The phase is calibrated since
  v6.1.0 (`shift_turns` / `shift_start` / `shift_snap`); with the two-layer renderer the topmost
  visible row of a fill is always opaque. Not without side-by-side photos of a real blind.
- ⛔ **AI inside the card** (e.g. drafting zones through HA's `ai_task`) — models change too fast
  for a finished product. The card is documented for AIs instead: [`docs/AI_SPEC.md`](docs/AI_SPEC.md),
  [`llms.txt`](llms.txt).
- ⛔ **Vacuum control and energy panels inside the card** — AnyVac / anyvac-card and
  electricity-panel-card own those; the card shows, links and embeds (V7_PLAN non-goals,
  COCKPIT_PLAN D12).
- ⛔ **Merging `groups` into sections** (COCKPIT_PLAN D13) — two different layouts, a migration
  for every existing config, no gain.

---

## ✅ In the default catalog (HACS / Marketplace)

The card is in HACS's default list (`hacs/default` → `plugin`), so it installs from Home Assistant
2026.11's Marketplace and from HACS by searching for *Room Overlay Card*. What keeps it there:

1. The HACS validation Action in CI (`hacs/action`, `category: plugin`) passes with no ignores.
2. Full GitHub releases (not just tags), made by the *Release* workflow when a new version is pushed: the files are
   attached and verified on a draft, which is published last (`tools/release.js`, 8.1.1).
3. `hacs.json` with `name` and `filename`; the MIT licence recognised by GitHub.
4. A README with images; the repo's description, topics and issues.

## Maintenance (ongoing)

- **Internal APIs on the watch-list** (re-verify every HA major):
  - `lovelace/config` (+ `/save`) WebSocket — the studio's save straight to the dashboard;
    undocumented but stable.
  - `window.browser_mod` (`browser-mod-popup` where it is installed, the device's id) — third-party.
  - History state of the dialogs (`dialogs/make-dialog-manager`: `opensDialog`, `dialog`) — the card's popup (8.25.0) keeps an entry
    beside them, so that *back* closes the topmost one.
  - Lit context (8.0.0): newer HA components (entity picker, `hui-button-card`, the card picker)
    ask for `hass` with a `context-request` event that `<home-assistant>` answers. The studio's
    dialog lives in `document.body`, so it re-dispatches those events to `<home-assistant>`
    (`rsCtxBridge`); the embedded-card dialog is mounted in `home-assistant`'s shadow root.
  - `hui-card-picker` is not loaded on its own: the studio loads the vertical stack's editor
    first, which pulls it in. Its `lovelace` property is the dashboard's *config*
    (`hui-root.lovelace.config`), not the Lovelace object — the wrong one crashes in `forEach`.
  - card-mod registers a `cm_update` document listener per card instance and never removes it;
    Room Card keeps its embedded cards across re-renders (8.0.3) and parks those of the rooms not on
    screen (8.0.4, the last 12), so the count no longer grows with every room switch.
  - Embedded cards are built and re-attached the way Home Assistant does it: `ll-rebuild` on a card
    registered late, `hass` before attaching a parked card (hui-root's `_viewCache`).
- **Optional migration:** `set hass` → a `context-request` states subscription (the `hass`
  property stays fully supported).
- Minimum HA in `hacs.json` stays at 2023.9.0; newer-only features (grid options, entity
  suggestions) degrade gracefully.
- **Two slow tiers outside `npm test`** (7.0.5): `npm run test:keys` (every schema key has an
  effect, ~1 min) and `npm run test:stale` (an incremental update draws what a fresh render
  draws, for every page and entity of the demo, ~5–10 min). A new key either works or gets a
  reason in the ALLOW list of `tests/keys.test.js`.

---

## History (condensed)

| Line | Highlights | Plan |
|---|---|---|
| **7.0.0** (2026-11-04) | studio as the default editor, docs set (getting started, studio, overview, floor plan, reference, AI spec), live demo, floor plan walls and free rotation, field-test fixes (betas 1–4) | [V7_PLAN](docs/archive/V7_PLAN.md) |
| **v6.40–v6.51** | v7 phases 1–8: `src/` + schema, studio shell → canvas → forms → wizard, floor plan page, presence / media / markers, doors and windows, AnyVac live vacuums | [V7_PLAN](docs/archive/V7_PLAN.md) |
| **v6.30–v6.31** | overview page: every room as a live tile, header, side columns, section dock, zoom transition | [OVERVIEW_PLAN](docs/archive/OVERVIEW_PLAN.md) |
| **v6.16–v6.25** | design refresh, native light pills, action builder, entity fields, preview + undo, js-yaml, persistent nav strip | — |
| **v6.8–v6.15** | cockpit sections and panels, image / auto / declared tiles, editor audit fixes | [COCKPIT_PLAN](docs/archive/COCKPIT_PLAN.md) |
| **v6.0–v6.7** | documentation overhaul, `day_night` calibration, vacuum widget, light glows, overlay `transform:` | — |
| **v5.x** | layout engine cleanup + geometry harness, `top_offset`, live mini nav (`full` / `custom`), haptics, editor revalidation | [V5_PLAN](docs/archive/V5_PLAN.md), [NAV_LIVE_FULL_PLAN](docs/archive/NAV_LIVE_FULL_PLAN.md), [EDITOR_UX_REVALIDATION](docs/archive/EDITOR_UX_REVALIDATION.md) |
| **v4.x** | layout engine rebuild: portrait / landscape profiles, % grid regions, cover dock / float | [LAYOUT](LAYOUT.md) |
| **v3.x** | live nav (`composite`), `light_controls`, cover control | — |
| **v1–v2** | overlays, zones, icons, labels, gauges, blinds, multi-room, presence follow, responsive tiers, the editor | — |

Unused version numbers: v5.2.0, v5.3.0, v6.26–v6.29, v6.32–v6.39.
