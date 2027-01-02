# Room Overlay Card — spec for AI assistants

[← Back to README](../README.md) · [Reference](REFERENCE.md) · [Configuration](CONFIGURATION.md) · [`llms.txt`](../llms.txt)

This page is written for language models (and people) who write `custom:room-overlay-card`
configs for someone else's Home Assistant. It has the model of the card, the rules that keep a
config valid, task recipes, and — at the end — the complete key grammar generated from the
card's schema. If a key is not in the grammar, the card does not know it.

---

## 1. The model

- **The card** (`type: custom:room-overlay-card`) shows one **room photo** (`base_image`, or a
  camera with `base_camera`) and **elements** placed on it. Positions are in **% of the image**
  (`top: "40%"`, `left: "22%"`); sizes in % or px.
- **Element lists** (each item has a unique `id` within its list): `zones` (invisible tap / slider
  areas), `icons`, `labels`, `badges` (corner chips), `gauges`, `blinds`, `glows` (light spill),
  `overlays` (PNG layers), `elements` (embedded Lovelace cards), `vacuum_widgets`, `groups`.
- **Rooms:** with `rooms:`, one card holds the whole home. Each room has its own image and
  element lists. Keys marked *room-scoped* in the grammar can also sit at the top level as the
  default for every room. A room can instead be a **page**: `overview:` (every room as a tile) or
  `floorplan:` (a vector plan of the home).
- **The photo reacts:** `filter_conditions` (CSS filter per condition) and `brightness_model`
  (filter stops blended by a sensor) dim and tint it; `glows` light up lamps in it. An entry
  `{daylight: weather.x, cover: cover.y, night: …, day: …}` in `filter_conditions` follows the sun,
  the clouds and the blind. The sky in a window of the photo is an element with
  `card: {type: custom:room-weather-window, entity: weather.x}` (part of this card, 8.1.0; `light_only: true` = no sky, a light shaft or frosted glass, 8.34.0).
  What a TV on the photo plays is an element with `card: {type: custom:room-tv-screen, player: media_player.x | image.y | [several], when: <cond>,
  corners: [[x,y] ×4 from the top left clockwise, % of the box], image, light, off_timer: timer.x | {entity, after: <s>} | [several]}` (8.21.0; `off_timer`, the picture goes dark as it runs out, 8.33.0).
  The shade of a lamp that shines while its light is on: `card: {type: custom:room-light, entity: light.x | group | [several], corners, shape: ellipse, radius, glow}`
  (8.24.0), instead of an overlay image of a lit lamp.
  A boiler seen through: `card: {type: custom:room-water-heater, entity: water_heater.x, low, full, heating, heat_pump, power, element_above, showers,
  showers_max, ready, drawing: <cond>, hygiene, errors, dial: [x,y,r], fan: [x,y,r], glow, bow, round, temperature, corners}` (8.28.0), instead of a gauge and a label.
  A washing machine: `card: {type: custom:room-washer, state: sensor.x, phase, remaining, progress, finish, planned, waiting, power, active_state, dryer, done: <cond>, drum: [x,y,r],
  display: [4 corners]|false, glow, corners}`. A glass door: `card: {type: custom:room-glass-door, room: <room id>, lights, when: <cond>, columns: n|[widths], rows: n|[heights], bar, tap: false, glow, corners}`
  (a tap switches to the room by itself, no zone needed). Small lights: `custom:room-network {online, problem: <cond>, traffic, traffic_max, columns, rows}`, `custom:room-power {power, high: <cond>, overload: <cond>}`,
  `custom:room-lock {unlocked: [event.x…], doorbell, lock, hold, battery, battery_below, alarm, problem: <cond>}` (all 8.31.0; the battery and the alarm, and `style: blocks` of the door, 8.32.0).
  The kitchen (8.32.0): `custom:room-oven {state, temperature, target, remaining, progress, light, food, hot_above, display}`, `custom:room-dishwasher {state, phase, remaining, progress, door, planned, waiting,
  done: <cond>, window: [x,y,w,h], image, image_dry, crop: [x,y,w,h], floor: [4 corners]|false}`, `custom:room-cooking {when: <cond>, hold, steam: [x,y,w]|false, light, color}`,
  `custom:room-robot-dock {vacuum, battery, status, error, dot: [x,y,r], gap}`.
  Also (8.33.0): `custom:room-charger {switch, power, above, waiting: false, ring: [x,y,r], tilt, display: [4 corners]|false}`, `custom:room-dehumidifier {entity, humidity, tank, defrost, fault, idle: false, air: [x,y,w]|false,
  display: [4 corners]|false, screen: true}`.
  Also (8.34.0): `custom:room-mirror {window: [4 corners], of: [ids], dim}` (the room's weather window and blinds, mirrored), `custom:room-rings {rings: [sensor | {entity, name, color, max}], layout: column|row, names: false, when}`,
  `custom:room-chair {switch, power, above, knob|head|seat|legs: [x,y,w], color}`, `custom:room-caption {entity, attribute, names: {text: shorter}, hold: <s, 0 = always>, when, color}`,
  `custom:room-fog {humidity, from, to, light, number: [x,y,h]|false}`, `custom:room-shower {humidity, rise, fall, when, from, to, head: [x,y,w], display: [4 corners]}` (finds a shower in a fast humidity sensor),
  `custom:room-toothbrush {brushes: [sensor | {entity, name, color, pressure, active: [states]}], seconds, sectors, cup: [x,y,r]}`.
  The boiler of the heating seen through: `card: {type: custom:room-boiler, power: sensor.x, max: <kW>, steps, rooms: [{entity: climate.x | valve.x, icon, when}],
  blocked: <cond>, blocked_until: <time sensor>, heating, pump, heat_above, pump_above, temperature, errors, corners, display: [[x,y] ×4], glow}` (8.29.0).
- **Layout:** two profiles, `portrait` and `landscape`, chosen by the shape of the space the card
  gets. Any element can override its keys per profile (`portrait: {top: "60%"}`). The `layout:`
  block places the image, nav strip, light controls and companion cards on a % grid.
- **Overview page:** `overview: {weather, status: {rows}, grid, dock: {items}}` (8.4.0+). Rows are types (`heating`, `hot_water`, `tariff`,
  `appliances`, `vacuums`, `dehumidifiers`, `battery`, `updates`) or any entity; `task: true` puts one in a card of its own, `chart: true`
  adds a small chart. `dock.items` are launchers: `{section|lens, image, image_active, active, visible}`.
- **Panels:** a section with one of `appliances`, `water`, `air`, `cleaning`, `weather`, `computer`, `arrivals`, `charger` is a wide panel made for that part
  of the home (docs/PANELS.md); `wide: true` with `card` shows any card across the width. They do not automate anything: the start
  script, the drying rules or the usual water target are the user's automations.
- **Sections** without those keys are pop-up panels of tiles. Elements join one with
  `section: <id>` and a `tile:`; a section can also fill itself (`source: auto`, `domain:`) or
  declare `tiles:`. `tap_action: {action: open-section, section: <id>}` opens it.
- **Actions** follow Home Assistant's (`toggle`, `more-info`, `navigate`, `perform-action`, `url`,
  `none`, `fire-dom-event`) plus the card's own: `switch-room`, `next-room`, `prev-room`,
  `follow-room`, `open-section`, `close-section`, `toggle-group`, `show-group`, `hide-group`,
  `popup` (`title`, `size`: normal | wide | fullscreen, `content`: a card; the card's own popup, 8.25.0, prefer it to `browser-mod-popup`),
  `browser-mod-popup`, `heating`, `cleaning`, `lights` (their panels), `shared` (one of the card's `actions:`, by `id`). `open-section`
  takes `item` to open one appliance or vacuum. An action can be `{condition, then, else}`.

## 2. Rules

1. **Never invent entity ids.** Use the ids the user gave you, or say which ones they need to fill
   in. The same for image paths: `/local/<file>` is `/config/www/<file>`.
2. Every element needs an **`id`**, unique in its list (`[A-Za-z0-9_-]`, no spaces). Section and
   group ids are referenced elsewhere — keep them consistent.
3. Lengths are strings with a unit (`"40%"`, `"24px"`) or plain numbers (px). Quote `%` values.
4. Conditions are objects: `{entity: sun.sun, state: below_horizon}`, `{entity: x, state_not: off}`,
   `{entity: x, operator: ">", value: 25}` or Home Assistant's `{entity: x, above: 20, below: 25}`,
   combined with `and:` / `or:`. `toggle` / `more-info` without `entity` act on the element's own.
5. Templates are Home Assistant Jinja strings (`"{{ states('sensor.x') }}"`) and only work in the
   keys typed *tmpl* in the grammar (`label.template`, `visible_template`, `tile.value`, …).
6. Use the newest form: `layout:` (not `max_height` / `breakpoints`, which are v3 keys);
   `perform-action` with `perform_action:` (not `call-service`); leave out `test_mode`.
7. An `overview` room takes no `base_image` and no elements. A `floorplan` room may have a `base_image` with `overlays`: its picture in
   the strip and in the overview's row (`picture: <room id>`), not on the plan itself.
8. A floor plan from a vacuum map needs the **AnyVac** integration
   (`sensor.<vacuum>_anyvac_map`); geometry is in metres and is best made by the studio's import,
   not by hand. Without AnyVac, rooms are drawn as polygons.
   Cleaning (7.8.0): with AnyVac, send only rooms and mode — AnyVac picks the vacuums by their roles
   (set in AnyVac), so never add a `vacuums` restriction to clean calls. Without AnyVac, list
   `vacuum.*` entities in `floorplan.vacuums`; a plan room cleans by its Home Assistant `area`
   (`vacuum.clean_area`). `floorplan.clean_dashboard` links the cleaning panel to the vacuums' dashboard.
9. Prefer telling the user to build or adjust it in **Room Card Studio** (Edit card → Open
   Studio) when the task is about positions on the photo: they can drag elements there.
10. Check the result against the grammar below; the studio's status bar runs the same check.

## 3. Recipes

**A room with a lamp you can toggle by tapping it on the photo.**

```yaml
type: custom:room-overlay-card
base_image: /local/living.webp
aspect_ratio: "16/9"
icons:
  - id: floor_lamp
    entity: light.floor_lamp
    icon: mdi:floor-lamp
    top: "58%"
    left: "22%"
    tap_action: { action: toggle }
glows:
  - id: floor_lamp_glow
    entity: light.floor_lamp
    top: "52%"
    left: "22%"
    size: "26%"
```

**Darken the photo at night.**

```yaml
filter_conditions:
  - condition: { entity: sun.sun, state: below_horizon }
    filter: brightness(0.35) saturate(0.5)
  - filter: brightness(1)
```

**A temperature on the furniture, red above 25 °C.**

```yaml
labels:
  - id: temp
    entity: sensor.living_temperature
    suffix: " °C"
    decimals: 1
    top: "30%"
    left: "70%"
    color:
      - condition: { entity: sensor.living_temperature, operator: ">", value: 25 }
        value: "#ef4444"
      - value: "#ffffff"
```

**Drag up and down on a lamp to dim it.**

```yaml
zones:
  - id: dimmer
    top: "20%"
    left: "60%"
    width: "12%"
    height: "45%"
    slider: { entity: light.ceiling, direction: vertical }
    tap_action: { action: toggle, entity: light.ceiling }
```

**A blind that comes down with the cover.**

```yaml
blinds:
  - id: window_blind
    entity: cover.living_blind
    attribute: current_position
    blind_type: roller
    top: "12%"
    left: "40%"
    width: "20%"
    height: "45%"
    control: true
```

**The whole home, following the person around.**

```yaml
type: custom:room-overlay-card
room_entity: sensor.anna_area
nav: { style: thumbnails, position: bottom }
rooms:
  - id: living
    name: Living room
    area_match: [living_room]
    base_image: /local/living.webp
  - id: bedroom
    name: Bedroom
    area_match: [bedroom]
    base_image: /local/bedroom.webp
```

**Move an element on phones only.**

```yaml
icons:
  - id: tv
    entity: media_player.tv
    icon: mdi:television
    top: "40%"
    left: "50%"
    portrait: { top: "55%", left: "45%" }
```

**Show an element only when something is on.**

```yaml
badges:
  - id: washer_running
    position: top-right
    icon: mdi:washing-machine
    label: Washing
    visible: { entity: sensor.washer_state, state: run }
```

**A panel of all thermostats, opened from an icon.**

```yaml
sections:
  - id: heating
    title: Heating
    icon: mdi:radiator
    source: auto
    domain: climate
icons:
  - id: open_heating
    icon: mdi:radiator
    chip: true
    top: "8%"
    left: "90%"
    tap_action: { action: open-section, section: heating }
```

**An overview page first.**

```yaml
rooms:
  - id: overview
    name: Home
    icon: mdi:home
    overview:
      grid: { columns: { landscape: 3, portrait: 2 } }
      dock: {}
  - id: living
    name: Living room
    base_image: /local/living.webp
```

**A floor plan page** (geometry from the studio's AnyVac import, or drawn there):

```yaml
rooms:
  - id: plan
    name: Floor plan
    icon: mdi:floor-plan
    floorplan:
      theme: night
      rooms:
        - room: living
          polygon: [[0,0],[5.2,0],[5.2,4.4],[0,4.4]]
          lights: light.living_ceiling
          temperature: sensor.living_temperature
      openings:
        - { type: door, at: [5.2, 2.0], width: 0.8 }
  - id: living
    name: Living room
    base_image: /local/living.webp
```

**Any Lovelace card on the photo.**

```yaml
elements:
  - id: thermostat_card
    top: "60%"
    left: "5%"
    width: "30%"
    card: { type: thermostat, entity: climate.living }
```

## 4. Grammar (generated)

<!-- BEGIN GENERATED: schema -->
```text
// Generated from src/schema/roc-schema.js by tools/gen-docs.js — do not edit by hand.
// key!  = required · key = default · @x.y.z = since · room-scoped keys (R) also work at the top level
// str num bool len(number or CSS length) url entity tmpl(may hold a Jinja template) color any
// card(Lovelace card config) map(free object) prof<T>(T or {portrait: T, landscape: T}) T[] = list
// Every element type also takes portrait: / landscape: with its own keys (per-profile overrides).

// ---- Card and rooms
card {
  type!: str;
  card_id: str;
  layout: layout;
  aspect_ratio: prof<str>;
  lock_aspect: str | bool;
  border_radius: prof<len>;
  image_fit: prof<"cover"|"contain">;
  image_align: prof<"top"|"center"|"bottom">;
  filter_transition: str = "2s ease";
  rooms: room[];
  nav: nav;
  sections: section[];
  heating: heating @7.2.0;
  room_entity: entity | roomEntity;
  room_state_entity: entity | roomEntity;
  follow_mode: "always"|"overview"|"initial"|"manual" = "always";
  follow_wait: prof<num> @8.9.0;
  follow_hold: prof<num>;
  url_sync: bool | str;
  language: str @8.4.0;
  idle_return: prof<num> @8.5.0;
  idle_room: str | num @8.5.0;
  actions: sharedAction[] @8.5.0;
  test_mode: bool = false;
  zoom: bool = false;
  parallax: bool | parallax;
  haptic: bool = true;
  hold_feedback: bool = true;
  hold_color: color;
  weather_nav_mini: bool;
  grid_options: map;
  view_layout: map;
  card_mod: map;
}
room {
  id: str;
  name: str;
  icon: str;
  area_match: str[] | str;
  chips: navChip[];
  nav_hidden: bool;
  nav_mini: bool;
  hide: "portrait"|"landscape"|"always" @8.7.0;
  overview: bool | overview @6.30.0;
  overview_tile: overviewTile @6.30.0;
  floorplan: bool | floorplan @6.47.0;
  weather_nav_mini: bool;
  base_image: url (R);
  base_camera: entity (R);
  camera_refresh: num = 10 (R);
  base_image_conditions: baseImageCond[] (R);
  weather_overlay: entity | weather (R);
  filter_conditions: filterCond[] (R);
  brightness_model: brightnessModel (R);
  overlays: overlay[] (R);
  zones: zone[] (R);
  badges: badge[] (R);
  elements: element[] (R);
  icons: icon[] (R);
  labels: label[] (R);
  gauges: gauge[] (R);
  vacuum_widgets: vacuumWidget[] (R);
  glows: glow[] (R);
  blinds: blind[] (R);
  groups: group[] (R);
  tap_action: action (R);
  cards_above: companion[] (R);
  cards_below: companion[] (R);
  light_controls: lightControls (R);
}
roomEntity {
  default: entity;
  by_browser: map;
  by_user: map;
}
parallax {
  source: "auto"|"orientation"|"pointer" = "auto";
  strength: num = 6;
  scale: num = 1.04;
}

// ---- Layout
layout {
  height: len | "viewport"|"fill"|"container" = "viewport";
  orientation: "auto"|"portrait"|"landscape" | orientation = "auto";
  threshold: num = 1;
  gap: len;
  portrait: layoutProfile;
  landscape: layoutProfile;
}
orientation {
  default: "auto"|"portrait"|"landscape";
  by_browser: map;
}
layoutProfile {
  rows: len[];
  columns: len[];
  gap: len;
  place: place;
}
place {
  nav: region;
  cards_above: region;
  image: region;
  lights: region;
  cards_below: region;
  cover: region;
}
region {
  row: num | str;
  col: num | str;
  align: "stretch"|"start"|"center"|"end";
  overflow: "hidden"|"auto";
}

// ---- Shared values
cond {
  entity: entity;
  attribute: str;
  state: any;
  state_not: any;
  operator: "<"|">"|"<="|">="|"=="|"!=";
  value: any;
  above: num @7.0.0;
  below: num @7.0.0;
  and: cond;
  or: cond;
}
condVal {
  condition: cond;
  value: any;
}
action {
  action: "none"|"navigate"|"url"|"more-info"|"toggle"|"call-service"|"perform-action"|"popup"|"browser-mod-popup"|"toggle-group"|"show-group"|"hide-group"|"switch-room"|"next-room"|"prev-room"|"follow-room"|"open-section"|"close-section"|"fire-dom-event"|"heating"|"lights"|"cleaning"|"shared";
  id: str @8.5.0;
  entity: entity;
  entity_id: entity;
  navigation_path: str;
  navigation_replace: bool @7.0.0;
  path: str;
  url: str;
  url_path: str;
  new_tab: bool;
  service: str;
  perform_action: str;
  data: map;
  service_data: map;
  target: map;
  title: str;
  size: str;
  content: card;
  room: str | num;
  entities: str[] @7.4.0;
  name: str @7.4.0;
  view: "controller"|"simple"|"check"|"log"|"house"|"strategy"|"analysis" @7.5.0;
  section: str;
  item: str @8.12.0;
  group: str;
  confirmation: bool | map;
  haptic: str;
  condition: cond;
  then: action;
  else: action;
}
transform {
  entity: entity;
  attribute: str;
  origin: str;
  transition: str;
  perspective: len;
  map: map;
  from: map;
  to: map;
  spin: spin;
}
spin {
  min_duration: num | str;
  max_duration: num | str;
  axis: "x"|"y"|"z";
  reverse: bool;
  min_value: num;
  max_value: num;
}
gradStop {
  value: num;
  color: color;
}
baseImageCond {
  condition: cond;
  image: url;
}
filterCond {
  condition: cond;
  filter: str;
  daylight: entity @8.1.0;
  night: str @8.1.0;
  day: str @8.1.0;
  cover: entity @8.1.0;
}
weather {
  entity: entity;
  effect: "auto"|"rain"|"snow"|"fog"|"lightning";
  opacity: num;
  z_index: num;
  angle: num | str;
}
brightnessModel {
  source: bmSource[];
  filter_gradient: bmStop[];
}
bmSource {
  entity: entity;
  attribute: str;
  min_input: num = 0;
  max_input: num = 100;
  condition: cond;
}
bmStop {
  value: num;
  filter: str;
}
companion {
  card: card;
  media: str;
  height: len;
  type: str;
}

// ---- Elements on the image
overlay {
  id!: str;
  image: url;
  state_images: stateImage[];
  conditions: overlayConds;
  transition: str;
  z_index: num;
  animation: "none"|"pulse"|"blink";
  color_from: entity;
  transform: transform @6.7.0;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  nav_mini: bool;
  section: str;
  tile: tile;
}
stateImage {
  entity: entity;
  attribute: str;
  state: any;
  image: url;
}
overlayConds {
  opacity: condVal[];
  filter: condVal[];
}
zone {
  id!: str;
  top: len;
  left: len;
  width: len;
  height: len;
  z_index: num;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
  slider: slider;
}
slider {
  entity: entity;
  direction: "horizontal"|"vertical";
  min: num;
  max: num;
  live: bool;
  invert: bool;
  color: color;
}
badge {
  id!: str;
  position: "top-left"|"top-right"|"bottom-left"|"bottom-right";
  icon: str;
  icon_color: color | condVal[];
  label: str | condVal[];
  label_template: tmpl;
  animation: "none"|"pulse"|"blink";
  animation_color: color;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
icon {
  id!: str;
  top: len;
  left: len;
  z_index: num;
  icon: str | condVal[];
  entity: entity;
  size: len;
  color: color | condVal[];
  background: color;
  chip: bool;
  section_status: bool @6.16.0;
  animation: "none"|"pulse"|"blink";
  animation_color: color;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
label {
  id!: str;
  top: len;
  left: len;
  z_index: num;
  entity: entity;
  attribute: str;
  template: tmpl;
  text: str;
  prefix: str;
  suffix: str;
  unit: str;
  decimals: num;
  format: "raw"|"relative";
  unavailable_text: str;
  color: color | condVal[];
  color_gradient: gradStop[];
  background: color;
  padding: str;
  border_radius: len;
  font_size: len;
  font_weight: str | num;
  font_family: str;
  text_shadow: str;
  animation: "none"|"pulse"|"blink";
  animation_color: color;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
gauge {
  id!: str;
  top: len;
  left: len;
  width: len;
  height: len;
  z_index: num;
  entity: entity;
  attribute: str;
  min: num;
  max: num;
  orientation: "vertical"|"top"|"horizontal"|"left"|"right"|"radial";
  color: color;
  color_gradient: gradStop[];
  background: color;
  border_radius: len;
  arc: num;
  thickness: num | len;
  target: num;
  target_color: color;
  animation: "none"|"pulse"|"blink";
  animation_color: color;
  alert_conditions: cond;
  transition: str;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
blind {
  id!: str;
  top: len;
  left: len;
  width: len;
  height: len;
  z_index: num;
  entity: entity;
  attribute: str;
  min: num;
  max: num;
  blind_type: "roller"|"venetian"|"day_night"|"screen";
  travel: num @8.17.0;
  film: blindFilm @8.18.0;
  clip_path: str @8.18.0;
  slat_color: color;
  slat_count: num;
  slat_gap: len;
  slat_width: len;
  gap_color: color;
  top_offset: num @5.1.0;
  shift_turns: num;
  shift_start: num;
  shift_snap: bool;
  shift_legacy: bool;
  icon: str;
  control: bool | coverControl;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
coverControl {
  placement: prof<bool | "off"|"float"|"dock">;
  slider: bool;
  presets: coverPreset[];
  buttons: any;
  name: str;
  top: len;
  left: len;
  width: len;
  height: len;
}
blindFilm {
  when!: cond | cond[];
  player: entity | str[] @8.19.0;
  image: url;
  light: num = 50 @8.20.0;
}
coverPreset {
  position: num;
  icon: str;
  color: color;
  name: str;
}
element {
  id!: str;
  top: len;
  left: len;
  width: len;
  height: len;
  z_index: num;
  bottom: len;
  card: card;
  overflow: str;
  border_radius: len;
  background: color;
  clip_path: str @8.34.0;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
glow {
  id!: str;
  top: len;
  left: len;
  width: len;
  height: len;
  z_index: num;
  entity: entity;
  size: len;
  shape: "circle"|"ellipse"|"wash";
  angle: num | str;
  intensity: num;
  falloff: "soft"|"tight"|"wide";
  color: color;
  fallback_color: color;
  blend: str;
  animation: "none"|"flicker"|"pulse";
  animation_speed: str;
  min_brightness: num;
  anchor: "center"|"corner";
  transition: str;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
sharedAction {
  id!: str;
  name: str;
  do!: action;
}
group {
  id!: str;
  grouping_code: str | num;
  style: map;
  visible: bool;
}
vacuumWidget {
  id!: str;
  top: len;
  left: len;
  z_index: num;
  size: len;
  icon: str;
  vacuums: vacuumRef[];
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  group: str;
  visible: cond | cond[];
  visible_conditions: cond | cond[];
  visible_template: tmpl;
  fade: bool | str;
  slide: bool | str;
  nav_mini: bool;
  section: str;
  tile: tile;
}
vacuumRef {
  entity: entity;
  name: str;
}
lightControls {
  entities: lightEntity[];
  style: "native";
  columns: num;
  height: prof<len>;
  lux_sensor: entity;
  lux_max: num;
  color_low: color;
  color_high: color;
  bg_off: color;
  all: bool | lightAll @8.24.0;
  adaptive: entity @8.24.0;
  hold: "controls"|"more-info" = "controls" @8.24.0;
  warmth: bool = true @8.24.0;
  presets: str[] @8.24.0;
  moods: lightMood[] @8.24.0;
}
lightAll {
  entity: entity;
  name: str;
  icon: str;
}
lightMood (or a bare base string) {
  base: "bright"|"cozy"|"film"|"night"|"colors";
  name: str;
  lights: map;
}
lightEntity (or a bare entity string) {
  entity: entity;
  name: str;
  icon: str;
}

// ---- Navigation
nav {
  style: "thumbnails"|"tabs"|"dots"|"none";
  position: "top"|"bottom"|"left"|"right";
  live: "off"|"composite"|"full"|"custom";
  height: len;
  width: len;
  mobile_height: len;
  rows: prof<num>;
  cards_position: prof<"side"|"below">;
  wheel: bool | "horizontal"|"vertical"|"both";
  follow_button: bool;
  dim_inactive: bool;
  chips: navChip[];
  cards: companion[];
  status: bool | navStatus @8.6.0;
  mini: navMini;
}
navMini {
  width_ref: num;
  templates: bool;
  camera_refresh: num;
}
navStatus {
  main: str = "tariff" @8.6.0;
}
navChip (or a bare entity string) {
  entity: entity;
  attribute: str;
  template: tmpl;
  icon: str;
  prefix: str;
  suffix: str;
  decimals: num;
  format: str;
  color: color;
  color_gradient: gradStop[];
  background: color;
  border_radius: len;
  padding: str;
  active_state: any;
  tap_action: action;
  hold_action: action;
}

// ---- Sections (cockpit tiles)
section {
  id!: str;
  title: str;
  icon: str;
  subtitle: str;
  placement: "sheet-right"|"sheet-bottom"|"full"|"dialog";
  placement_portrait: "screen"|"inline";
  size: len;
  columns: num;
  badge: "auto"|"none";
  backdrop: bool;
  visible_template: tmpl;
  source: "auto";
  domain: str;
  card: card;
  tiles: tile[];
  air: airPanel @8.10.0;
  water: waterPanel @8.11.0;
  appliances: applPanel @8.12.0;
  cleaning: cleanPanel @8.13.0;
  weather: weatherPanel @8.14.0;
  wide: bool = false @8.14.0;
  computer: pcPanel @8.16.0;
  arrivals: arrPanel @8.31.0;
  charger: cgPanel @8.33.0;
}
tile {
  id: str;
  name: str;
  entity: entity;
  icon: str;
  icon_animation: "none"|"spin"|"pulse"|"blink";
  state: tmpl;
  state_class: "auto"|"run"|"done"|"";
  active_state: any;
  value: tmpl;
  progress: entity;
  progress_always: bool;
  quick: quick[];
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
  image: url;
  image_ratio: str;
  overlays: tileOverlay[];
}
quick {
  name: str;
  icon: str;
  service: str;
  data: map;
  target: map;
}
airPanel {
  rooms!: airRoom[];
  start_above: num = 60;
  stop_below: num = 49;
  window: entity | str[];
  quiet_from: entity;
  quiet_to: entity;
  hours: num[];
}
airRoom (or a bare entity string) {
  entity!: entity;
  name: str;
  humidity: entity;
  power: entity @8.27.0;
  image: url;
  image_active: url;
  timer: entity;
  quiet: entity;
  tank: entity;
  filter: entity;
  filter_note: str;
  defrost: entity;
  fault: entity;
  dry_mode: str @8.11.0;
  controls: devControl[] @8.11.0;
}
devControl (or a bare entity string) {
  entity!: entity;
  name: str;
}
waterPanel {
  heater: waterHeater;
  boiler: waterBoiler;
}
waterHeater {
  entity!: entity;
  name: str;
  heating: entity;
  ready: entity;
  energy_today: entity;
  errors: entity;
  image: url;
  image_active: url;
  boost: num;
  rest: num;
  until: "tariff";
  info: waterInfo[];
  more: action;
}
waterInfo {
  name!: tmpl;
  value!: tmpl;
}
waterBoiler {
  name: str;
  active: entity;
  power: entity;
  energy_today: entity;
  energy: entity;
  image: url;
  image_active: url;
}
applPanel {
  items!: appliance[];
}
appliance {
  id: str;
  name: str;
  icon: str;
  state!: entity;
  active_state: str | str[];
  power: entity;
  door: entity;
  remote: entity;
  image: url;
  image_active: url;
  image_open: url;
  phase: entity @8.32.0;
  image_dry: url @8.32.0;
  text: tmpl;
  remaining: entity;
  progress: entity;
  duration: entity;
  finish: entity;
  program: entity;
  programs: applProgram[];
  modes: str[];
  mode: entity;
  start: entity;
  cancel: entity;
  waiting: entity;
  planned: entity;
  autostart: bool = false;
  info: waterInfo[];
  controls: devControl[];
  more: action;
}
applProgram {
  name!: str;
  option: str;
  length: num;
  heat: num;
  note: str;
  action: action;
  active: cond | cond[];
}
cleanPanel {
  vacuums: cleanVacuum[];
  more: action;
}
cleanVacuum (or a bare entity string) {
  entity!: entity;
  id: str;
  name: str;
  image: url;
  image_active: url;
  parts: cleanPart[];
  info: waterInfo[];
  controls: devControl[];
  more: action;
}
cleanPart {
  entity!: entity;
  name: str;
  life: num;
  reset: entity;
}
weatherPanel {
  entity: entity;
  days: num = 8;
  text: tmpl;
  warning: tmpl;
  info: waterInfo[];
  more: action;
}
arrPanel {
  log!: arrLog[];
  count: num = 10;
  days: num = 14;
  lock: entity;
  battery: entity;
  info: waterInfo[];
  more: action;
}
arrLog (or a bare entity string) {
  entity!: entity;
  how: "card"|"fingerprint"|"code"|"temporary"|"app"|"key"|"face"|"unlock"|"bell"|"alarm";
  who: map | str;
}
cgPanel {
  switch: entity;
  power!: entity;
  energy: entity;
  above: num = 8;
  until: "tariff";
  name: str;
  icon: str;
  image: url;
  image_active: url;
  info: waterInfo[];
  more: action;
}
pcPanel {
  name: str;
  icon: str;
  image: url;
  image_active: url;
  power: entity;
  on_above: num = 50;
  energy: entity;
  turn_on: entity;
  turn_off: entity;
  since: entity;
  load: devControl[];
  screens: pcScreen[];
  screens_title: str @8.27.0;
  disks: devControl[];
  buttons: devControl[];
  info: waterInfo[];
  more: action;
}
pcScreen (or a bare entity string) {
  entity!: entity;
  name: str;
  power: entity;
}
tileOverlay {
  id: str;
  image: url;
  state_images: stateImage[];
  conditions: overlayConds;
  transition: str;
  transform: transform;
}

// ---- Overview page
overview {
  background: url;
  transition: "zoom"|"fade"|"none";
  transition_duration: num | str;
  gap: len;
  padding: len;
  header: ovHeader;
  left: ovSide;
  right: ovSide;
  grid: ovGrid;
  dock: ovPageDock;
  signals: bool | ovSignals @6.48.0;
  weather: bool | ovWeather @8.4.0;
  status: ovStatus @8.4.0;
}
ovSignals {
  presence: bool | entity | fpEntity[];
  attention: bool = true;
  vacuum: bool = true;
}
ovHeader {
  height: len;
  items: ovHeaderItem[];
}
ovHeaderItem {
  pill: ovPill;
  nav_cards: bool;
  card: card;
  width: len;
  media: "landscape"|"portrait"|"all";
  type: str;
}
ovPill {
  entity: entity;
  attribute: str;
  template: tmpl;
  icon: str;
  prefix: str;
  suffix: str;
  decimals: num;
  format: str;
  color: color;
  text: str;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
}
ovSide {
  width: len;
  portrait: "top"|"bottom"|"hidden";
  cards: ovSideCard[];
}
ovSideCard {
  card: card;
  height: len;
  media: "landscape"|"portrait"|"all";
  type: str;
}
ovGrid {
  rooms: str[];
  photo: "crop"|"whole" = "crop" @8.4.0;
  labels: prof<"under"|"over"> = "under" @8.4.0;
  columns: prof<num>;
  style: prof<"card"|"row">;
  live: "inherit"|"full"|"custom"|"composite"|"off";
  width_ref: num | "auto";
  chips_max: prof<num>;
  info: bool;
  names: bool @6.31.0;
  gap: len;
  fill: bool;
  min_height: len;
  aspect_ratio: str;
}
ovWeather {
  entity: entity;
  forecast: num = 4;
  sky: bool = true;
  humidity: bool | entity = true @8.8.0;
  tap_action: action;
  hold_action: action;
}
ovStatus {
  rows: ovRow[];
}
ovRow (or a bare type string) {
  type: "entity"|"heating"|"hot_water"|"tariff"|"appliances"|"vacuums"|"dehumidifiers"|"battery"|"updates" = "entity";
  entity: entity;
  name: tmpl;
  text: tmpl;
  icon: str;
  color: color;
  picture: str @8.7.0;
  chart: bool = false @8.8.0;
  schedule: entity @8.8.0;
  overdue_days: num = 7 @8.8.0;
  active_state: any;
  show: "always"|"active" = "always";
  visible: cond | cond[];
  entities: ovAppl[];
  ready: entity;
  active_entity: entity;
  low_ends: entity;
  high_ends: entity;
  high_state: str;
  below: num = 20;
  exclude: str[];
  task: bool = false @8.10.0;
  section: str @8.10.0;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
}
ovAppl (or a bare entity string) {
  entity: entity;
  name: str;
  active_state: any;
  remaining: entity;
  progress: entity @8.8.0;
  tap_action: action;
}
ovPageDock {
  lenses: str[] @7.9.0;
  sections: str[];
  size: len;
  place: "bottom"|"side" = "bottom" @8.4.0;
  labels: bool = false @8.4.0;
  items: ovDockItem[] @8.10.0;
}
ovDockItem {
  section: str;
  lens: "heating"|"cleaning"|"lights";
  name: str;
  image: url;
  image_active: url;
  icon: str;
  media: "all"|"phone"|"large"|"portrait"|"landscape" = "all" @8.17.0;
  visible: cond | cond[];
  active: cond | cond[];
  attention: cond | cond[];
}
ovDock {
  lenses: str[] @7.9.0;
  sections: str[];
  size: len;
}
overviewTile {
  name: str;
  hidden: bool;
  focus: str;
  chips: "auto"|"none" | ovChip[];
  show_name: bool @6.31.0;
  tap_action: action;
  hold_action: action;
  double_tap_action: action;
  hold_delay: num;
}
ovChip (or a bare entity string) {
  entity: entity;
  icon: str;
  active_state: any;
  tap_action: action;
  hold_action: action;
}

// ---- Heating controller
heating {
  quick: num[];
  step: num = 0.5;
  range: num[];
  durations: str[];
  evening: str = "22:00";
  morning: str = "06:00";
  rooms: hcRoom[];
  central_mode: entity | bool @7.3.0;
  water_heater: entity | bool @7.4.0;
  boiler: entity | bool @7.3.0;
  tariff: hcTariff @7.3.0;
  supply: hcSupply[] @7.3.0;
  simple: "never"|"phone"|"always" = "never" @7.5.0;
  normal: num = 21.5 @7.5.0;
  guard: num = 16 @7.5.0;
  away: bool = true @7.5.0;
  admin: bool = true @7.5.0;
  log: hcLog @7.5.0;
  failure_detection: bool = true @8.0.0;
  heater_alert: bool = true @8.3.0;
  strategy: hcStrategy @8.0.0;
}
hcRoom (or a bare climate string) {
  climate: entity;
  name: str;
  quick: num[];
  step: num;
  range: num[];
  evening: str;
  morning: str;
  normal: num @7.5.0;
}
hcTariff (or a bare entity string) {
  entity: entity;
  high_state: str = "on";
  blocks_heating: bool = false @8.26.0;
}
hcSupply (or a bare entity string) {
  entity: entity;
  name: str;
}
hcLog {
  days: num = 7;
  cooking: hcEnt[];
  overload: hcEnt[];
  phases: hcEnt[];
  boiler_phases: hcEnt[] @7.5.1;
  breaker: num;
  boiler_amps: num;
  entities: hcEnt[];
}
hcEnt (or a bare entity string) {
  entity: entity;
}
hcStrategy {
  flow: entity;
  journal: entity;
  outdoor: entity;
  blocked: entity | bool | hcBlocked;
  rooms: hcStratRoom[];
  lower_below: num = 60;
  ideal_to: num = 90;
  raise_above: num = 95;
  tolerance: num = 0.3;
  settle_days: num = 3;
  step_lower: num = 1;
  step_raise: num = 2;
  energy: entity;
  forecast: entity;
  frost_delta: num = 2;
  signature_days: num = 21;
}
hcBlocked (or a bare entity string) {
  entity: entity;
  state: str = "Stopped";
}
hcStratRoom (or a bare climate string) {
  climate: entity;
  role: "evaluated"|"passive"|"excluded" = "evaluated";
  flowmeter: entity @8.0.0;
}

// ---- Floor plan page
floorplan {
  strip: bool = true @8.6.1;
  theme: "night"|"clay"|"neon"|"blueprint"|"thermal"|"tiles"|"sketch" = "night";
  theme_by: fpThemeBy;
  projection: "auto"|"top"|"oblique"|"iso" = "auto";
  rotate: prof<num | "auto"> = "auto";
  mirror: "none"|"horizontal"|"vertical"|"both" = "none" @6.49.0;
  quality: "auto"|"high"|"low" = "auto";
  wall: fpWall;
  temperature_range: num[];
  overrides: map;
  transition: "zoom"|"fade"|"none";
  transition_duration: num | str;
  source: fpSource;
  trace: fpTrace;
  rooms: fpRoom[];
  openings: fpOpening[];
  presence: bool | entity | fpEntity[] @6.48.0;
  layers: fpLayers @6.48.0;
  items: fpItem[] @6.48.0;
  vacuums: fpVacuum[] @6.50.0;
  attention_sections: str[] @6.50.0;
  clean_mode: "dry"|"wet"|"both" = "dry" @6.50.0;
  clean_dashboard: str @7.8.0;
  trail_mode: "always"|"cleaning" = "always" @6.50.0;
  background: fpBackground @6.50.0;
  heating: fpHeating @7.1.0;
  lenses: str[] @7.3.0;
  lens: "overview"|"lights"|"heating"|"cleaning" = "overview" @7.3.0;
  dock: bool | ovDock @7.3.0;
  pause_banner: bool = true @7.3.0;
}
fpRoom {
  room: str;
  name: str;
  polygon: any[];
  floor: "wood"|"vinyl"|"tile"|"carpet"|"concrete"|"none" = "wood";
  floor_color: color @6.49.0;
  label_at: num[] @6.50.0;
  anyvac_room: str;
  area: str @7.8.0;
  lights: entity | fpLight[];
  climate: entity;
  temperature: entity;
  humidity: entity;
  media: entity | fpEntity[] @6.48.0;
  loop: bool = true @7.1.0;
  tap_action: action;
  hold_action: action;
}
fpLight (or a bare entity string) {
  entity: entity;
}
fpOpening {
  type: "door"|"window" = "door";
  at: num[];
  width: num = 0.8;
  entity: entity @6.49.0;
  cover: entity @6.49.0;
  blind_type: "roller"|"venetian"|"day_night" = "roller" @6.49.0;
  invert: bool @6.49.0;
  mirror: bool @6.49.0;
  outward: bool @6.49.0;
  tap_action: action @6.49.0;
  hold_action: action @6.49.0;
}
fpItem {
  type: "marker"|"label" = "marker";
  at: num[];
  entity: entity;
  attribute: str;
  icon: str;
  name: str;
  show_state: bool;
  prefix: str;
  suffix: str;
  decimals: num;
  active_state: any;
  color: color;
  size: len;
  text: str;
  tap_action: action;
  hold_action: action;
}
fpVacuum (or a bare entity string) {
  entity: entity;
  transform: fpTransform;
  color: color @6.51.0;
  mop_color: color @6.51.0;
  mop_opacity: num @6.51.0;
}
fpTransform {
  rotation: num;
  x: num;
  y: num;
  rooms: num;
  rms: num;
  frame: str @7.4.0;
}
fpHeating {
  pitch: num = 0.2;
  margin: num = 0.25;
  flow: bool = true;
  manifold: num[];
  passes: fpPass[];
}
fpPass {
  at: num[];
}
fpLayers {
  lights: bool = true;
  heating: bool = true;
  labels: bool = true;
  presence: bool = true;
  media: bool = true;
  attention: bool = true;
  vacuum: bool = true;
  items: bool = true;
  openings: bool = true @6.49.0;
  cleaning: bool = false @6.50.0;
  trail: bool = true @6.50.0;
}
fpEntity (or a bare entity string) {
  entity: entity;
}
fpBackground {
  image: url;
  x: num;
  y: num;
  scale: num;
  width_px: num;
  height_px: num;
  rotation: num;
  opacity: num;
  floors: bool;
  fiducials: any[];
  frame: str;
}
fpThemeBy {
  portrait: "night"|"clay"|"neon"|"blueprint"|"thermal"|"tiles"|"sketch";
  landscape: "night"|"clay"|"neon"|"blueprint"|"thermal"|"tiles"|"sketch";
  dark: "night"|"clay"|"neon"|"blueprint"|"thermal"|"tiles"|"sketch";
  light: "night"|"clay"|"neon"|"blueprint"|"thermal"|"tiles"|"sketch";
}
fpWall {
  height: num;
}
fpSource {
  anyvac: entity;
  frame: str;
  imported: str;
  origin_px: num[];
  mm_per_px: num;
}
fpTrace {
  image: url;
  x: num;
  y: num;
  scale: num;
  width_px: num;
  height_px: num;
  opacity: num;
}

```
<!-- END GENERATED: schema -->
