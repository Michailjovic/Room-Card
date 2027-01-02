# Room Overlay Card

[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/integration)
[![GitHub release](https://img.shields.io/github/release/Michailjovic/Room-Card.svg)](https://github.com/Michailjovic/Room-Card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Your home in one Home Assistant card.** Take a photo of each room and bring it to life: it dims
with the lights, the blinds come down, live values and controls sit on the furniture. An **overview
page** shows every room, the weather and what the home is doing; **panels** run the appliances, the
heating, the water, the air and the vacuums; a **floor plan page** draws the whole home from your robot
vacuum's map. Everything is built in **Room Card Studio**, a full-screen editor with the live card on a
canvas, no YAML needed.

![The overview: a room's lights go off and on, the appliances panel opens, then the room's page with its blind](screenshots/hero.webp)

**▶ [Try the live demo](https://michailjovic.github.io/Room-Card/)** — the real card and studio in your browser, against a mock Home Assistant.

- **Install:** [Marketplace, HACS or manual](#installation) · **First room in two minutes:** [Getting started](docs/GETTING_STARTED.md)
- **Guides:** [Studio](docs/STUDIO.md) · [Configuration](docs/CONFIGURATION.md) · [Overview page](docs/OVERVIEW.md) · [Panels](docs/PANELS.md) · [Heating](docs/HEATING.md) · [Floor plan](docs/FLOORPLAN.md) · [Presets](PRESETS.md) · [Troubleshooting](docs/TROUBLESHOOTING.md)
- **Every key:** [generated reference](docs/REFERENCE.md) · for AI assistants: [AI spec](docs/AI_SPEC.md) and [`llms.txt`](llms.txt)

---

## Installation

### Home Assistant 2026.11 and newer — the Marketplace (recommended)

Since 2026.11 HACS is built into Home Assistant as the **Marketplace**; the card is in its default
catalog.

1. **Settings → Marketplace** → search for **Room Overlay Card** → open it → **Install**. The
   Marketplace puts the files in `www/community/` and adds the dashboard resource for you (if you
   keep resources in YAML, the install dialog shows the line to add).
2. Reload the browser (`Ctrl+Shift+R`); on a tablet or phone, reload the dashboard.

To install another version — a beta, or to roll back — open the card → **⋮ → Install another
version**.

### Home Assistant 2026.10 and older — HACS

1. In **HACS**, search for **Room Overlay Card** and **Download**.
2. Hard-refresh the browser.

To pick a version, open the card → **⋮ → Redownload**, tick *Show beta versions* for a beta.

The Marketplace and HACS install all three files (the card, the studio and the floor plan
renderer).

### Manual

1. Download `room-overlay-card.js`, `room-overlay-card-studio.js` **and**
   `room-overlay-card-floorplan.js` from the [latest release](https://github.com/Michailjovic/Room-Card/releases/latest).
2. Copy all three to `/config/www/` — the same folder. The studio file is loaded only when someone
   opens the studio, the floor plan file only when a floor plan page is shown.
3. **Settings → Dashboards → ⋮ → Manage resources** → add `/local/room-overlay-card.js` (type
   *JavaScript module*). The other two files need no resource of their own.
4. Hard-refresh.

---

## Getting started

1. **Add the card** to a dashboard — *Add card → Custom: Room Overlay Card*.
2. Home Assistant's card editor shows the **launcher**. Press **Start with the wizard**: it builds
   the card from your Home Assistant areas — one room each, with the area's name, icon and
   picture, its lights as light controls, sections from recipes and the room strip.
3. **Open Studio**: the card fills the screen on a live canvas. **Add** an icon, label, zone,
   gauge, light glow, blind or embedded card and click where it belongs on the image; select
   anything to get its form — entity and icon pickers, the tap action — or drag it into place.
4. **Apply & close**, then **Save**. You never had to touch YAML.

On the dashboard itself, Home Assistant's edit mode (the pencil) puts a **✎ Studio** button on the
card, which saves straight to the dashboard — handy on a wall tablet. The whole walkthrough:
**[docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)**.

The smallest card in YAML:

```yaml
type: custom:room-overlay-card
base_image: /local/images/bedroom.webp
aspect_ratio: "16/9"
```

---

## What it does

| Feature | What it does |
|---|---|
| **Room Card Studio** | The editor: the card full-screen on a live canvas — select, drag, resize, draw, a form for every thing (the outline is the table of contents, coloured by what a thing does), multi-select and align, copy rooms, undo, a wizard from your HA areas; in English and Czech ([guide](docs/STUDIO.md)) |
| **Layout profiles** | Two % grid layouts (portrait / landscape) picked by the viewport's shape — one card for the wall tablet, the PC and the phone; per-device pinning via browser_mod |
| **Base image** | Any room photo or a live camera, per-profile aspect, cover / contain fit, weather overlay |
| **CSS filter engine** | Brightness, saturation, sepia, blur… driven by entity states, with smooth transitions; a brightness model blends filter stops (day / night / cinema) |
| **Overlay layers** | Transparent PNG layers with conditional opacity and filters, state-driven image switching, and a transform engine — a door swinging on its hinge, a fan spinning with its speed |
| **Weather window** | The sky outside in the window of the photo — sun, clouds, rain, snow, storms — and a photo as bright as the daylight behind it, set up in the studio with a preview for any hour; light enough for a phone ([guide](docs/CONFIGURATION.md#weather-window-v810)) |
| **Light glow** | Soft pools of light on the photo — colour from the light, strength from its brightness |
| **Actions** | Tap, hold and double tap on everything; an action can depend on a state, and one popup can be written once and used in many places |
| **Controls on the image** | Clickable and slider zones, state-aware icons and labels, status badges, gauges, roller / venetian / day-night blinds with a cover control, embedded HA cards, groups |
| **Light controls** | A pill per light in its real colour: tap, drag for brightness and warmth, hold for colours; a bulb for the whole room with moods; works with Adaptive Lighting ([guide](docs/CONFIGURATION.md#the-whole-room-and-moods-v8240)) |
| **Lit surface** | The shade of a lamp on the photo shines in the light's colour while the light is on |
| **Water heater** | Look inside the boiler on the photo: how much hot water is left, for how many showers, and what heats it |
| **Heating boiler** | Look inside the boiler on the photo: how much it takes, which rooms the heat goes to, and what it waits for |
| **Washing machine, doors, lock…** | The laundry tumbles behind the glass, a glass door shines when the room behind it is lit and leads there, the network flickers, the switchboard says what the home takes ([guide](docs/CONFIGURATION.md#a-washing-machine-on-the-photo-v8310)) |
| **The kitchen** | The oven glows and the loaf browns, the dishwasher washes behind its glass with the time on the floor, steam rises while you cook, the robot leaves its place ([guide](docs/CONFIGURATION.md#the-kitchen-on-the-photo-v8320)) |
| **The bedroom** | The TV grows dark before it turns itself off, the charger shines and says what it takes, the dehumidifier shows the humidity ([guide](docs/CONFIGURATION.md#the-bedroom-on-the-photo-v8330)) |
| **The living room** | The window in a mirror, how busy the computer is, a massage chair at work, the sound mode on the table ([guide](docs/CONFIGURATION.md#the-living-room-on-the-photo-v8340)) |
| **The bathroom** | A shower with its minutes from a humidity sensor alone, a mirror that fogs up, a toothbrush timer ([guide](docs/CONFIGURATION.md#the-bathroom-on-the-photo-v8340)) |
| **Panels** | Wide panels that run one part of the home: [appliances](docs/PANELS.md#appliances), [hot water and the boiler](docs/PANELS.md#hot-water-and-the-boiler), [dehumidifiers](docs/PANELS.md#dehumidifiers), [cleaning](docs/PANELS.md#cleaning), [weather](docs/PANELS.md#weather), a [computer](docs/PANELS.md#a-computer), [arrivals](docs/PANELS.md#arrivals), a [charger](docs/PANELS.md#a-charger), or [any card](docs/PANELS.md#any-card) across the whole width ([guide](docs/PANELS.md)) |
| **Sections of tiles** | Pop-up side panels of status and control tiles (device photos with moving parts, quick buttons), opened from launchers that show what is running inside |
| **Heating** | Versatile Thermostat rooms with a controller each, the house panel, a warning when the heater was called and does not heat, a settings check, an event log and a strategy with its own heating curve ([guide](docs/HEATING.md)) |
| **Multi-room** | One card for the whole home: rooms, swipe, an automatic room strip with live thumbnails and the state of the home beside them, a page that shows only in one orientation, a return to the overview after a while |
| **Overview page** | The room you are in large, the others as live tiles with whole photos; the weather, tasks and rows of the home with small charts; launchers with the pictures of your devices ([guide](docs/OVERVIEW.md)) |
| **Floor plan page** | Your home as a live vector plan, imported from the vacuum's map (AnyVac) or drawn in the studio: lit rooms glow, floor heating flows, windows, blinds and doors, who is where, what plays, the vacuums live with their trails, any entity as a marker; lenses — lights, heating and cleaning, with a controller per room and a panel per lens; seven themes ([guide](docs/FLOORPLAN.md)) |

---

## Screenshots

![The overview on a wall tablet](screenshots/overview.webp)
*The overview on a wall tablet: the weather, what needs you, what the home is doing, and the rooms. The room you are in is the large one.*

| | |
|---|---|
| ![The appliances panel](screenshots/appliances.webp) | ![The hot water panel](screenshots/water.webp) |
| *Appliances: the programs, how long they take and when to start for the low tariff* | *Hot water and the boiler over the last 24 hours* |
| ![The air panel](screenshots/air.webp) | ![The cleaning panel](screenshots/cleaning.webp) |
| *Dehumidifiers: what each does and why, and the quiet time* | *Cleaning: the rooms and what every vacuum does, on one time line* |
| ![The weather panel](screenshots/weather.webp) | ![The computer panel](screenshots/computer.webp) |
| *Weather: now, the next 24 hours and the coming days* | *A computer: its load, energy, screens and disks* |
| ![The floor plan page](screenshots/floorplan.webp) | ![The heating controller beside the floor plan](screenshots/heating.webp) |
| *The floor plan: lights, floor heating, vacuums and what plays* | *A room's heating controller: the target, how long, the last 24 hours* |

| | |
|---|---|
| ![The overview on a tablet held upright](screenshots/overview-tablet.webp) | ![The overview on a phone](screenshots/phone.webp) |
| *The same card on a tablet held upright…* | *…and on a phone* |

![The living room with its lights off and on](screenshots/lights.webp)
*A room's page: the photo follows the lights.*

All of these come from the [live demo](https://michailjovic.github.io/Room-Card/), which is the author's own flat.

---

## Room Card Studio

The card's full-screen editor (*Edit card → Open Studio*): the outline is the table of contents,
the canvas is the live card, the inspector is a form about the one thing selected. The guide is
[docs/STUDIO.md](docs/STUDIO.md); try it in the [live demo](https://michailjovic.github.io/Room-Card/).

![A map of Room Card Studio, its parts numbered](screenshots/studio-map.webp)

1. **Page** — the room or page on the canvas.
2. **Device frames** — *Fit*, *Tablet*, *Tablet portrait*, *Phone*: the card in that size and layout profile.
3. **Arrange / Live** — *Arrange* selects and drags on the canvas; *Live* works like the dashboard (taps run their actions).
4. **Add** an element, the **Wizard** (rooms from your Home Assistant areas), **Undo / Redo**.
5. **YAML**, **History** (every saved version), **Save** to the dashboard, **Close**.
6. **Outline · Pages** — the rooms, the overview and floor plan pages; *+ Room*, *+ Floor plan*; the selected room's ↑ ↓, duplicate, copy, delete.
7. **Outline · ‹Room› on the image** — *Weather & filters*, then every element on the photo by kind (search, hide, lock).
8. **Outline · Around the image** — the light pills, cards above / below, the room in the strip, its tile on the overview.
9. **Outline · Whole card** — the room strip, section panels, heating, shared actions, layout, behaviour, all rooms (defaults), dashboard & advanced.
10. **Canvas** — the live card: select, drag, resize, draw a new element. *What if* above it shows the card at another hour, in other weather or with other states.
11. **Selection** — the selected element with *Duplicate*, *Copy*, *Delete* (and *Paste*).
12. **Where you are** — the path (*Living room › On the image › Control*), what the thing is, how far a change reaches (*this room only*, *all rooms*, *whole card*).
13. **Its form** — the same groups for every element: *What drives it*, *Look*, *Control beside the image*, *Position & size*, *Actions*, *Visibility*, *Links*, *Calibration*, *Advanced*.
14. **Status** — problems and tips the check found (entities that do not exist, actions written twice, touch targets too small), unsaved changes, where it saves.

**Embedded cards** — a ticker, a weather window, the cards in a popup, a section's
content — open from their field in **their own visual editor**, the one Home Assistant shows for
them on a dashboard; new ones come from Home Assistant's card picker (8.0.0).

The colour of a row says what the thing does: **blue** navigation, **amber** control (you tap it),
**teal** information (you read it), **violet** atmosphere, **coral** heating, **grey** the card's
technical settings. Where each setting lives: [Studio → Where is what](docs/STUDIO.md#where-is-what).

---

## The overview page

One more "room" that is an **overview**. On a wide screen the left column has the weather, the tasks, the
rows of the home and the launchers; the rest belongs to the rooms, with the one you are in on top. On a phone
the same parts stack, and rows with nothing to say stay away.

```yaml
rooms:
  - id: overview
    name: Overview
    icon: mdi:view-dashboard
    overview:
      weather: { entity: weather.home, tap_action: { action: open-section, section: weather } }
      status:
        rows:
          - { type: battery, below: 15, task: true }
          - { type: appliances, show: active, chart: true, entities: [ { entity: sensor.washer_state, remaining: sensor.washer_time_left } ] }
          - { type: heating }
          - { type: vacuums, chart: true }
      grid: { live: full, photo: whole, labels: under }
      dock:
        place: side
        items:
          - { lens: heating, image: /local/boiler.webp, image_active: /local/boiler-on.webp }
          - { section: appliances, image: /local/washer.webp, image_active: /local/washer-on.webp }
  - id: bedroom
    name: Bedroom
    base_image: /local/bedroom.webp
```

An overview from an older version keeps its look until you press *Use the new overview* in the studio.
Guide: [docs/OVERVIEW.md](docs/OVERVIEW.md).

---

## Panels

A section can be a panel made for one part of the home. It opens from the overview, from the strip or from the
thing itself: tap the washer on the photo and the washer's page is there.

```yaml
sections:
  - id: appliances
    title: Appliances
    appliances:
      items:
        - name: Washer
          state: sensor.washer_state
          remaining: sensor.washer_time_left
          program: select.washer_program
          programs: [ { name: Cotton 40°, option: cotton40, length: 181, heat: 60 } ]
          modes: [now, cheap, all, time]
          start: script.washer_start
```

The panels explain and offer; what runs by itself stays in your automations. Guide: [docs/PANELS.md](docs/PANELS.md).

---

## The floor plan page

![The floor plan in the night, clay, blueprint and neon themes](screenshots/floorplan-themes.webp)

A page that draws your home as a **plan**: floors, walls, doors and windows, each room's lights
as a glow in their colour, floor heating, temperature and humidity; who is where, what plays,
running appliances, any entity as a marker; open windows and blinds by their position. Tap a room
and it zooms open; hold it to switch its lights.
A dock under the plan switches **lenses**: the lights lens opens a room's [light controller](docs/LIGHTS.md),
the heating lens its [heating controller](docs/HEATING.md) and the house panel, the cleaning lens the
[cleaning panel](docs/PANELS.md#cleaning), with AnyVac's plan before the start or with any vacuum that cleans by
Home Assistant area. The page can have a photo of the plan behind it, or stay away from the phone (`hide: portrait`).

- **From your robot vacuum:** in the studio, *Add a floor plan page* → **AnyVac** reads the room
  outlines from the vacuum's map, straightens the walls, links each room to your card's rooms,
  fills in their lights, thermostats and sensors and proposes the doors.
  **This needs [AnyVac](https://github.com/Michailjovic/anyvac)**, a Home Assistant integration
  for Roborock vacuums (its own map card is [anyvac-card](https://github.com/Michailjovic/anyvac-card)).
  AnyVac also puts the vacuums on the plan live, with their trails and when each room was last
  cleaned.
- **Without a vacuum:** draw the rooms (rectangles, polygons, doors, windows) or trace over a
  picture of your floor plan. Everything except the vacuums on the plan works the same; rooms
  still clean by their Home Assistant area.
- **Seven themes:** `night`, `clay`, `neon`, `blueprint`, `thermal`, `tiles`, `sketch` — per layout
  profile and dark / light mode if you like.

```yaml
rooms:
  - id: home
    name: Floor plan
    icon: mdi:floor-plan
    floorplan:
      theme: night
      rooms:
        - room: bedroom
          polygon: [[11.95,0.25],[15.85,0.25],[15.85,4.45],[11.95,4.45]]
          floor: carpet
          lights: light.bedroom
          climate: climate.bedroom
      openings:
        - { type: door, at: [11.9, 2.1], width: 0.8 }
```

Guide: [docs/FLOORPLAN.md](docs/FLOORPLAN.md).

---

## Documentation

| Doc | What's in it |
|---|---|
| **[docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)** | Install, the wizard, your first room, first light, a floor plan — step by step |
| **[docs/STUDIO.md](docs/STUDIO.md)** | Room Card Studio: the launcher, the wizard, the workspace, Properties, the canvas, saving, floor plan tools |
| **[docs/CONFIGURATION.md](docs/CONFIGURATION.md)** | The YAML guide with examples: layout, filters, overlays, gauges, blinds and cover control, zones, badges, icons and labels, embedded cards, light controls, sections, multi-room, theming |
| **[docs/REFERENCE.md](docs/REFERENCE.md)** | Every key, its type, default and since which version — generated from the config schema |
| **[docs/OVERVIEW.md](docs/OVERVIEW.md)** | The overview page: rooms, weather, status rows and charts, tasks, the dock, the phone |
| **[docs/PANELS.md](docs/PANELS.md)** | The panels: appliances, hot water and the boiler, dehumidifiers, cleaning, weather, a computer, arrivals, a charger, any card |
| **[docs/FLOORPLAN.md](docs/FLOORPLAN.md)** | The floor plan page: AnyVac import, drawing and tracing, themes, lenses, bindings, vacuums and cleaning, the photo background |
| **[docs/HEATING.md](docs/HEATING.md)** | The heating controller, the quick mode, the house panel, the strategy (verdict, journal, analysis, experiments), the settings check with the relays by hand, the event log, and the warning when the heater does not heat |
| **[docs/LIGHTS.md](docs/LIGHTS.md)** | The light controller and the lights lens |
| **[PRESETS.md](PRESETS.md)** | Copy-paste recipes — day / night filters, dimmer zones, door portals, presence multi-room, a cockpit, an overview page, a floor plan |
| **[docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)** | Updates that don't show, the studio or floor plan file missing, saving, AnyVac |
| **[docs/AI_SPEC.md](docs/AI_SPEC.md)** | A compact spec and recipes for AI assistants writing configs |
| **[LAYOUT.md](LAYOUT.md)** | The layout engine's design, for the curious or contributing |
| **[CHANGELOG.md](CHANGELOG.md)** | Every release |

---

## Development

The source lives in `src/` as plain-JavaScript parts (no framework, no transpiling) that
`npm run assemble` concatenates, in the order listed in `src/manifest.json`, into
`room-overlay-card.js` and the lazy-loaded `room-overlay-card-studio.js` and
`room-overlay-card-floorplan.js`. The assembled files stay committed — they are what a manual or
local install loads and what every test tier runs against — and CI fails when they are out of
date with `src/`. `npm run build` then produces the minified release assets (terser, property
mangling off) that the Marketplace and HACS install.

```
src/core/      shared helpers: layout, glow, transform, migration, rooms, sections, overview, signals, formatting…
src/card/      the card element (room-overlay-card)
src/editor/    HA's card editor element (the launcher), YAML helpers, the studio loader
src/studio/    Room Card Studio → room-overlay-card-studio.js (loaded on demand)
src/floorplan/ the floor plan renderer → room-overlay-card-floorplan.js (loaded on demand)
src/schema/    the config schema registry — every key, its type and scope
tools/         assemble.js, gen-docs.js (docs/REFERENCE.md and the AI spec from the schema), shots.js (the pictures)
demo/          the live demo: a mock Home Assistant, the author's card and pictures (GitHub Pages)
```

```bash
npm run assemble        # src/ → the three bundles (run after every edit in src/)
npm run docs            # regenerate docs/REFERENCE.md and the AI spec's schema block
npm test                # assemble + docs check, then every jsdom tier: the card, the overview, each panel, heating, floor plan, studio
npm run test:e2e        # Playwright: geometry regression, studio and floor plan tests, real Chromium
npm run test:compat     # render every reference config with the last release and this build, compare
npm run test:keys       # every key of the schema has an effect, or a reason why a render cannot show it (~1 min)
npm run test:stale      # an in-place update draws what a fresh render draws, every demo page and entity (~5–10 min)
npm run shots           # take the pictures in screenshots/ from the demo again (Playwright's Chromium, ~3 min)
npm run test:ha         # real Home Assistant in Docker: editor dialog, studio, dashboard save paths
npm run build           # build the minified dist/ bundles
npm run build:verify    # build, then run the test tiers against the minified bundles
```

---

## License

MIT © 2025–2026 Michailjovic

The card embeds [js-yaml](https://github.com/nodeca/js-yaml) 4.3.2 (MIT, © Vitaly Puzrin) for the
editor's YAML fields; its license text is reproduced in `room-overlay-card.js`.
