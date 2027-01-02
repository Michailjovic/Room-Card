# Configuration guide

[← Back to README](../README.md) · See also: [Generated reference](REFERENCE.md) · [Room Card Studio](STUDIO.md) · [Overview page](OVERVIEW.md) · [Panels](PANELS.md) · [Heating](HEATING.md) · [Floor plan](FLOORPLAN.md) · [Layout engine](../LAYOUT.md) · [Presets](../PRESETS.md)

What every part of `custom:room-overlay-card` does, with YAML examples. Everything here can also
be set in [Room Card Studio](STUDIO.md) without writing YAML. The complete list of keys — types,
defaults, since which version — is the [generated reference](REFERENCE.md); this guide explains
them.

---

## Top-level

| Key | Type | Default | Description |
|---|---|---|---|
| `base_image` | string | **required**¹ | Path to the room photo |
| `base_camera` | string | — | Camera entity used as live background (¹makes `base_image` optional) |
| `camera_refresh` | number | `10` | Camera snapshot refresh interval in seconds |
| `base_image_conditions` | list | — | Swap the base image by entity state |
| `weather_overlay` | object/string | — | Animated rain/snow layer (`entity`, `effect`, `opacity`, `z_index`) |
| `aspect_ratio` | string / object | `16/9` | Design aspect of the image — single `width/height` or `{portrait, landscape}` |
| `border_radius` | string / object | `12px` | Card corner radius — single value or `{portrait, landscape}` |
| `layout` | object | generated | Layout engine — height source, orientation, threshold and the two profile grids (see [Layout](#layout--two-profiles-on-a--grid)) |
| `image_fit` | string / object | `cover` | `cover` (crop) or `contain` (letterbox) — single value or `{portrait, landscape}` |
| `image_align` | string / object | `center` | `top`/`center`/`bottom` — where the photo sits when the image box is taller than it needs (v6.14.0) — single value or `{portrait, landscape}` |
| `filter_transition` | string | `2s ease` | CSS transition for the base image filter |
| `filter_conditions` | list | `[]` | Discrete CSS filter states |
| `brightness_model` | object | — | Multi-stop filter interpolation |
| `overlays` | list | `[]` | Overlay image layers |
| `gauges` | list | `[]` | Progress gauge bars (linear or radial) |
| `blinds` | list | `[]` | Window blind visualizations |
| `zones` | list | `[]` | Clickable hit areas / sliders |
| `badges` | list | `[]` | Corner status chips |
| `icons` | list | `[]` | Icon overlays with actions |
| `labels` | list | `[]` | Value/template text labels |
| `elements` | list | `[]` | Embedded HA cards |
| `cards_above` / `cards_below` | list | `[]` | Companion HA cards stacked above/below the image |
| `light_controls` | object | — | The strip of lights: on / off, brightness, warmth, colours and moods |
| `glows` | list | `[]` | Light-spill layers blended onto the photo, driven by a light's colour and brightness |
| `groups` | list | `[]` | Client-side element groups (toggle/show/hide) |
| `rooms` | list | — | Multi-room definitions (see [Multi-room](#multi-room-one-card--whole-home)) |
| `rooms[].overview` | bool/object | — | Makes that room an overview page — every room as a tile (see [Overview page](#overview-page-v6300)) |
| `rooms[].floorplan` | object | — | Makes that room a [floor plan page](#floor-plan-page-v6470) |
| `rooms[].hide` | `portrait` \| `landscape` \| `always` | — | Leaves the room or page out there *(8.7.0)*, see [Overview page](OVERVIEW.md#your-room-first-and-pages-a-phone-does-not-need) |
| `nav` | object | — | Multi-room navigation strip; `nav.status` puts [the state of the home](#the-state-of-the-home-in-the-strip) in it |
| `room_entity` / `follow_mode` | string, object / `always`, `overview`, `initial`, `manual` | — / `always` | Where you are and what the card does with it (see [Multi-room](#multi-room-one-card--whole-home)) |
| `idle_return` | number / object | — | [Back to the overview](#back-to-the-overview-after-a-while-v850) after so many seconds *(8.5.0)* |
| `sections` | list | `[]` | [Panels](PANELS.md) and side panels of tiles (see [Sections & panels](#sections--panels-cockpit-tiles)) |
| `actions` | list | `[]` | [Shared actions](#shared-actions), written once and used in many places *(8.5.0)* |
| `heating` | object | — | The [heating](HEATING.md): rooms, tariff, the controller, administration |
| `language` | `en` \| `cs` | Home Assistant's | The language of the card's own words |
| `test_mode` | bool | `false` | **Legacy** Edit mode — outlines, click-to-select, resize handles on the dashboard card itself, editor's live preview. Since v6.42.0 the [Studio](STUDIO.md) does all of it without saving a flag into the card; the editor only shows the toggle while it is on, so it can be switched off |
| `tap_action` | action | — | Action on card background click |
| `hold_feedback` | bool | `true` | Show the hold-gesture progress ring |
| `hold_color` | string | — | Color of the in-progress hold ring |
| `zoom` | bool | `false` | Pinch-zoom + pan (floorplan mode) |
| `parallax` | bool/object | — | Subtle tilt on pointer/device orientation |
| `haptic` | bool | `true` | Haptic feedback on actions (companion app), and the moment a hold action registers |

---

## Layout — two profiles on a % grid

Two **layout profiles** — **`portrait`** and **`landscape`** — chosen by the **shape of the
available viewport** (width/height ratio), not by device type. Rotate a tablet and the card
switches profile automatically; pin a specific device if you never want it to switch.

Each profile is a **CSS grid in % of the available screen**. Every block of the card is a
**region** you place on that grid: `nav`, `cards_above`, `image`, `lights`, `cards_below`,
`cover` (the blind controller in dock mode). You own the percentages — rows should sum to ≤ 100.

```yaml
layout:
  height: viewport      # viewport (default) | fill | container | 90vh / 800px
  threshold: 1.0        # w/h ratio below which the card is portrait
  # orientation: landscape          # optional: force one profile
  # orientation:                    # …or pin per device (browser_mod ID)
  #   by_browser: { kitchen_tablet: landscape }
  #   default: auto

  landscape:
    columns: [88, 12]
    rows: [10, 10, 70, 5, 5]
    place:
      nav:         { row: 1 }
      cards_above: { row: 2 }
      image:       { row: 3 }
      lights:      { row: 4 }
      cards_below: { row: 5 }
      cover:       { row: 1/6, col: 2 }   # blind controller docked in the right column

  portrait:
    columns: [100]
    rows: [8, 8, 55, 6, 6, 17]
    place:
      nav:         { row: 1 }
      cards_above: { row: 2 }
      image:       { row: 3 }
      lights:      { row: 4 }
      cards_below: { row: 5 }
      cover:       { row: 6 }             # …and at the bottom on portrait
```

Rules and notes:

- A region **not listed** in a profile's `place:` is **hidden** in that profile.
- `row`/`col` take a grid line number (`3`) or a span (`"1/6"` = rows 1–5). Per-region options:
  `overflow: hidden|auto` (default hidden), `align`.
- Tracks accept `%`, `auto` (size to content), `1fr` (take the remainder) and any CSS length —
  mix freely, e.g. `rows: [75px, auto, 1fr, auto]`. Rows always **pack from the top**; leftover
  height stays at the bottom.
- Put the **image on an `auto` row** and its box sizes itself from the image's aspect — exact
  fit with no crop and no letterbox (ideal when you have controls at the image edges). Use a
  fixed `%` row + `image_fit` when you want to dictate the height instead.
- The card is designed for **panel-view / full-screen** dashboards. `height: viewport` measures
  the real available height (HA header, view padding and safe-areas accounted for) — **on
  landscape** (tablets, kiosks). **On portrait (phones)**, `viewport` deliberately does *not* pin
  that height: the card sizes itself to its own content instead (width is the real limiting factor
  on a phone, and stretching every region to fill leftover vertical space just makes them
  disproportionately tall). This is fine for a plain photo-and-overlays room card, but a **cockpit
  with `sections:`** — panels that slide/sheet in from an edge — needs the phone screen genuinely
  full-height so a bottom sheet has real space to open into. Set `height: fill` for that case: it
  behaves exactly like `viewport`, except portrait is pinned to the full available height too,
  the same way landscape always is. Use `container` or a fixed value when embedding either way.
- The **image region** gets a fixed box from the grid; the image renders inside it at its design
  aspect with `image_fit: cover` (crop, default) or `contain` (letterbox). **Element `%`
  positions stay glued to the image.** When that box is taller than the image needs at its design
  aspect — e.g. an `image` row on `1fr` under `layout.height: fill` — the leftover space is, by
  default, split evenly above and below (`image_align: center`). Set `image_align: top` to pin the
  photo to the top of its box instead (the leftover collects at the bottom, out of the way — the
  usual choice for a cockpit, so the room photo stays right under the nav strip) or `bottom` for
  the opposite. Purely cosmetic — it doesn't change which region owns the space, only where the
  photo sits inside it (v6.14.0).
- The **[Studio](STUDIO.md)** shows region outlines with names (Arrange) and
  previews either profile in its Tablet / Tablet portrait / Phone frames.
- Everything is editable in the studio, **Whole card → Layout**: height source,
  orientation/threshold, per-device pin, both profile grids and all region placements.

### Per-element profile overrides

Every element accepts `portrait:` / `landscape:` blocks merging over the base:

```yaml
labels:
  - id: temp
    top: 10%
    left: 80%
    font_size: 2%
    portrait: { top: 6%, left: 70%, font_size: 4% }
```

`aspect_ratio`, `border_radius` and `image_fit` accept a single value or `{portrait, landscape}`.

### Migrating from v3

Old configs (tiers, `breakpoints`, `max_height`, `media: mobile|desktop`, per-element
`mobile:`/`tablet:`/`desktop:`/`ultrawide:` blocks) are **auto-migrated in memory** when loaded:
`mobile` → `portrait`, `desktop` → `landscape`, `tablet`/`ultrawide` dropped, and a starter
`layout:` block is generated mirroring the old stacked look. Open the studio and **Save** to
persist it, then tune the percentages in Whole card → Layout. Full spec, terminology and
implementation notes: [`LAYOUT.md`](../LAYOUT.md).

---

## Conditions

Used throughout the config to drive visual state.

```yaml
# Simple state match
entity: binary_sensor.window
state: "on"

# Any of several states (v6.16.0 — same list form as state_not)
entity: climate.living_room
state: [heat, heat_cool]

# Negation
entity: light.bedroom
state_not: "unavailable"

# Numeric comparison  (operators: < > <= >= == !=)
entity: sensor.temperature
operator: ">"
value: 25

# …or Home Assistant's numeric_state form (7.0): above, below or both (a range)
entity: sensor.temperature
above: 20
below: 25

# AND / OR chaining
entity: sensor.temperature
operator: ">"
value: 22
and:
  entity: binary_sensor.night_mode
  state: "off"
```

---

## CSS filter engine

Apply conditional CSS filters to the base image.

```yaml
filter_conditions:
  - condition:
      entity: binary_sensor.night_mode
      state: "on"
    filter: brightness(0.3) saturate(0.2) sepia(0.4)
  - filter: brightness(1.0)    # default — no condition
```

### Daylight (v8.1.0)

An entry with `daylight` blends two filters by the light outside, instead of jumping from one to the
other at sunrise. The light is the sun's height (`sun.sun`), less what the clouds take, less what a
lowered blind keeps out:

```yaml
filter_conditions:
  - condition: { entity: light.bedroom, state: "on" }   # a lamp still wins
    filter: brightness(2.6) sepia(0.35) saturate(0.9)
  - daylight: weather.home                    # a weather entity
    cover: cover.bedroom_blind                # optional — its position dims the room
    night: brightness(0.6) sepia(0.3)
    day: brightness(1.7) sepia(0.12) saturate(1.05)
```

It pairs with the [weather window](#weather-window-v810): the room is as bright as the sky in it.
In the studio: *Weather & filters → The photo follows the daylight* (8.2.0), with sliders for both
looks; *What if* above the canvas shows them at any time of the day.

---

## Brightness model

Define named filter stops and let the card interpolate smoothly between them based on a sensor
value — continuous ambient-light simulation.

```yaml
brightness_model:
  source:
    - entity: sensor.living_room_lux
      min_input: 0
      max_input: 1000
  filter_gradient:
    - { value: 0,   filter: "brightness(0.3) saturate(0.5) sepia(0.3)" }
    - { value: 50,  filter: "brightness(1.0)" }
    - { value: 100, filter: "brightness(1.2) saturate(1.1)" }
```

The source value is normalized to 0–100 % and the matching `filter:` CSS string is interpolated
across the stops. When set, the brightness model replaces `filter_conditions`. Use any CSS
filter functions (`brightness`, `contrast`, `saturate`, `sepia`, `hue-rotate`, `blur`, `opacity`,
`grayscale`, `invert`).

---

## Overlays

Transparent PNG layers stacked over the base image.

```yaml
overlays:
  # Conditional opacity
  - id: ceiling_light
    image: /local/images/bedroom_light_on.png
    transition: "1.5s ease"
    conditions:
      opacity:
        - condition: { entity: light.bedroom_ceiling, state: "on" }
          value: 1
        - value: 0      # default

  # State-driven image switching
  - id: fan_visual
    state_images:
      - { entity: fan.bedroom, state: "on", image: /local/images/fan_on.png }
      - { image: /local/images/fan_off.png }    # default
    conditions:
      opacity:
        - value: 1

  # State-driven, matched against an ATTRIBUTE instead of the entity's own
  # state (v6.11.4) — for a media_player whose current app lives in app_id,
  # not a state of its own. Entries are checked in order, first match wins.
  - id: tv_content
    state_images:
      - { entity: media_player.tv, attribute: app_id, state: com.stremio.one, image: /local/stremio.webp }
      - { entity: media_player.tv, attribute: app_id, state: org.smarttube.beta, image: /local/smarttube.webp }
      - { image: /local/tv_default.webp }    # default — nothing else matched

  # Tint a glow PNG from a light's live color
  - id: rgb_strip
    image: /local/strip_glow.png
    color_from: light.tv_strip   # follows rgb_color / color_temp
```

### Moving an overlay — `transform`

An overlay can also **move** with its entity instead of only fading: a door swinging on its hinge,
a garage door sliding up, a drawer pulling out, a fan spinning. Add a `transform:` block and the
layer's CSS transform follows the entity.

This needs a PNG of **just the moving part** (the door leaf without its frame), with the rest of the
scene in the base image or another overlay.

| Key | Type | Default | Description |
|---|---|---|---|
| `entity` | string | — | Entity that drives the movement |
| `attribute` | string | — | Numeric attribute to read; omitted = the entity's state |
| `origin` | string | `50% 50%` | The hinge / axle, **in % of the photo** (the layer covers the whole stage) |
| `transition` | string | `0.8s ease` | How the movement eases |
| `perspective` | string | — | e.g. `900px` — makes `rotateX`/`rotateY` read as depth instead of a squash |
| `map` | object | — | **states mode**: `state: transform` pairs; `*` catches anything unlisted |
| `from` / `to` | object | — | **range mode**: `{value, transform}` at each end, interpolated in between |
| `spin` | object | — | **spin mode**: `{min_duration, max_duration, axis, reverse, min_value, max_value}` |

**States** — one transform per state:

```yaml
overlays:
  - id: door_leaf
    image: /local/door_leaf.png
    conditions: { opacity: [{ value: 1 }] }
    transform:
      entity: binary_sensor.front_door
      origin: 22% 55%          # where the hinge sits on the photo
      perspective: 1100px
      transition: 0.9s ease
      map:
        "off": rotateY(0deg)
        "on": rotateY(-68deg)
```

**Range** — a numeric attribute interpolated between two transforms:

```yaml
    transform:
      entity: cover.garage
      attribute: current_position
      from: { value: 0, transform: "translateY(0%)" }
      to:   { value: 100, transform: "translateY(-92%)" }
```

Both sides must list the **same transform functions in the same order** (`translateY` → `translateY`);
only the numbers are interpolated, and each keeps its own unit. Mismatched sides snap at the
midpoint rather than producing a nonsense transform.

**Spin** — the value drives the *speed*, not a position:

```yaml
    transform:
      entity: fan.living_room
      attribute: percentage
      origin: 76% 43%
      spin:
        min_duration: 0.4s     # at 100 %
        max_duration: 2.5s     # just barely on
        axis: z                # z (flat) | x | y
        reverse: false
```

A spin stops when the entity is `off`, `unavailable` or at 0 %. An entity with no numeric attribute
(a plain switch) spins at `min_duration`. Spin mode takes over the overlay's `animation:` slot, so
it cannot be combined with `pulse`/`blink`; `map` and `range` modes leave that animation alone.

In the GUI this is the **Transform — make this layer move** panel inside each overlay.

---

## Gauges

Animated progress bars positioned anywhere on the card.

```yaml
gauges:
  - id: temperature_bar
    entity: sensor.bedroom_temperature
    top: "5%"
    left: "2%"
    width: "6%"
    height: "40%"
    min: 15
    max: 35
    orientation: vertical      # see table below
    background: "rgba(0,0,0,0.4)"
    border_radius: "4px"
    color_gradient:
      - { value: 15, color: "#2196F3" }   # blue — cold
      - { value: 22, color: "#4CAF50" }   # green — comfortable
      - { value: 30, color: "#FF5722" }   # red — hot
    visible_conditions: { entity: binary_sensor.show_gauges, state: "on" }
```

### `orientation` values

| Value | Fill direction |
|---|---|
| `vertical` | bottom → top (default) |
| `top` | top → bottom |
| `horizontal` / `left` | left → right |
| `right` | right → left |
| `radial` | circular SVG arc gauge |

### Radial gauges

```yaml
gauges:
  - id: humidity_ring
    entity: sensor.bedroom_humidity
    orientation: radial
    top: "8%"
    left: "80%"
    width: "14%"
    height: "24%"
    min: 0
    max: 100
    arc: 270          # arc length in degrees (default 270)
    thickness: 10     # stroke width in viewBox units
    target: 55        # optional target tick mark
    color_gradient:
      - { value: 30, color: "#FF9800" }
      - { value: 50, color: "#4CAF50" }
      - { value: 70, color: "#2196F3" }
```

Discrete color based on state (instead of a smooth gradient):

```yaml
color:
  - condition: { entity: sensor.co2, operator: ">", value: 1000 }
    value: "rgba(255,50,50,0.9)"
  - value: "rgba(100,200,100,0.8)"
```

---

## Blinds

Visualize window covers directly on the room image.

```yaml
blinds:
  - id: bedroom_blind
    entity: cover.bedroom_blind
    attribute: current_position   # omit on a cover: current_position, 100 = open (see below)
    min: 100    # entity value = fully open   (Home Assistant covers: 100)
    max: 0      # entity value = fully closed (Home Assistant covers: 0)
    top_offset: 3.4  # real/visual coverage % at fully OPEN — see note below
    top: "10%"
    left: "30%"
    width: "25%"
    height: "50%"
    z_index: 6
    blind_type: day_night         # roller | venetian | day_night | screen
    slat_color: "rgba(0,0,0,0.85)"
    slat_count: 8
    # day_night phase calibration — see "Calibrating a day_night blind" below
    shift_turns: 4      # optional, default slat_count/2
    shift_start: 0      # optional, phase in periods at fully open
    shift_snap: true    # optional, default true
```

- **`roller`** — solid fill that grows from the top as the blind closes.
- **`venetian`** — horizontal slats with gaps (`slat_width`, `slat_gap`, `gap_color`).
- **`day_night`** — zebra / dual-layer blind. Two identical striped layers are composited; how
  far they sit apart decides whether you see through the sheer bands or get a blackout, and that
  offset sweeps as the blind travels. Calibrate it with `shift_turns` / `shift_start` — see below.

- **`screen`** *(8.17.0)* — a projection screen: cloth (`slat_color`) with dark edges and a weight bar (`gap_color`); nothing of it is
  drawn while it is up. See [A projection screen](#a-projection-screen).

> **Direction** — `min` is the value at fully **open**, `max` at fully **closed**. Home Assistant
> covers report `current_position` 100 = open, 0 = closed, so they need `min: 100`, `max: 0` (what
> the studio and the editor write). The card's own default is the other way round (`min: 0`,
> `max: 100`, for motors and sensors that count closing) — a config that leaves both out on a
> numeric entity keeps that.
>
> **Without `attribute`** (7.0) a `cover.*` blind reads `current_position` in Home Assistant's
> direction (when `min`/`max` are left out or at 0 / 100), and a cover that reports no position is
> drawn fully closed when it is `closed` and open when it is `open`.

> **`top_offset`** — many motors keep a deliberate safety margin at their own fully-**open**
> limit, so the blind never actually retracts all the way — a sliver of material always stays
> visible. Fully **closed** is normally accurate and needs no correction. If you never see this
> in person and just want the on-screen blind to match reality, set `top_offset` to the
> real/visual coverage (%) that remains when the cover reports fully open (e.g. `3.4`); fully
> closed always stays 100% and is never touched. Works regardless of which raw direction your
> motor reports — the correction is applied to open/closed, not to raw `0`/`100`. This only
> corrects the **visual overlay** on the image — the cover-control widget (rail/presets) keeps
> showing and sending the motor's raw position, unchanged. Default `0` = no correction.
>
> `top_offset` only controls the **coverage amount** (fill height/percentage). For
> `blind_type: day_night` the striped pattern's phase is a separate axis with its own settings —
> see below. Since 6.1.0 the two no longer interfere: the reserve moves the fill, not the phase.

### Calibrating a `day_night` blind

A zebra blind is one continuous loop of striped fabric running over the roller tube, so raising
and lowering it also slides the front layer against the back layer. When their sheer bands line
up you see through; half a band period apart and the solids cover the sheers, giving a blackout.
The card reproduces that with two gradient layers and sweeps their offset as the cover moves.

| key | default | what it does |
| --- | --- | --- |
| `shift_turns` | `slat_count / 2` | How many times the overlap sweeps *see-through → blackout → see-through* across the full travel. Not derivable from `slat_count`: it depends on tube diameter, fabric thickness and band pitch, so it has to be measured. |
| `shift_start` | `0` | Phase, in periods (`0`–`1`), at fully **open**. `0` = the layers are aligned, so the leftover reserve shows its sheer bands. |
| `shift_snap` | `true` | Nudge `shift_turns` so fully closed lands exactly on anti-phase, i.e. a real blackout. Set `false` to keep your measured value verbatim. |
| `shift_legacy` | `false` | Restore the pre-6.1.0 formula exactly (phase driven by the `top_offset`-corrected position, plus a hard snap on the last percent). Ignores the three keys above. |

**How to measure it.** Run the blind from fully closed to fully open and count how many times it
goes dark → light → dark; that count is `shift_turns`. Then park it at fully open and adjust
`shift_start` until the leftover reserve on screen matches what you see on the window. Both
fields are in the blind's form in the studio, so you can dial them in against the live canvas.

> **Before 6.1.0** the phase was computed from the position *after* `top_offset` was applied, so
> an un-retracted reserve slid the whole phase curve sideways — with 17 band pairs and
> `top_offset: 7.6` the fully-open residual sat at 71 % overlap instead of 0 %, and no
> `top_offset` value could sync it. The phase now comes from the raw travel. If you had tuned
> around the old behaviour, set `shift_legacy: true`.

### A projection screen

*(8.17.0)* A screen usually has a motor that knows only up and down. Any `cover` works, for example a template cover (Settings → Devices &
services → Helpers → Template → Cover) whose *open* and *close* actions switch the two relays.

```yaml
blinds:
  - id: screen
    entity: cover.projection_screen
    blind_type: screen
    travel: 30              # seconds from one end to the other; measure it once
    top: 15%
    left: 30%
    width: 40%
    height: 66%             # the screen when it is down
    control: { placement: dock }
```

- **`travel`** is for every `blind_type` except `day_night`, on a cover that takes no position. Home Assistant knows such a cover only as open or closed
  from the moment it was told to move. With `travel` the picture moves as long as the real one does, turns round where it is, and
  a room opened half way through shows it half way.
- **Relays that give only a pulse** do not remember where the screen is. Keep the last command in an `input_boolean` (an automation on
  the two relays turning on), and use it as the template cover's state. Then it is right whichever button was pressed.

- **The cloth is lit like the room** *(8.21.0)*: it takes the light of the wall around it on the photo, and the filter the photo has right now
  (`filter_conditions`, the daylight, `brightness_model`). `slat_color` is the colour of the cloth in full light.

#### A film on the screen

*(8.18.0)* While `when` holds and the screen is down, a film runs on it: short shots drawn by the card, whose light falls into the room.

```yaml
    film:
      when: { entity: media_player.projector, state: playing }
      player: media_player.projector   # optional (8.19.0): the picture of what plays, while it plays
      image: /local/my-film.webp      # optional: your own picture instead, may be animated
      light: 50                       # optional (8.20.0): the light around the screen, 0 – 100 %
```

- **`when`** — a [condition](#conditions), or a list where all must hold. With `travel` the film waits until the screen is all the way down.
- **`player`** *(8.19.0)* — a media player, an `image.*` entity or a list of them *(8.23.0, [as on a TV](#a-tv-on-the-photo-v8210))*. While it plays or is paused and has a picture, that picture is on the screen and lights the room;
  a cover or a poster is shown whole. Without a picture the drawn film runs, or `image`. It may be another player than the one in `when`: on
  Android TV the *Android TV Remote* integration knows best whether the projector is on, *Google Cast* knows what plays.
- **`light`** *(8.20.0)* — how strongly the film lights the room, in percent; 50 when it is not set, 0 for none. In the studio it is a
  slider, and the canvas shows the film while it moves.
- **A projector that says only on and off** can still give itself away by its network traffic: a film loads all the time, a menu does not. A
  template binary sensor over the router's data rate for the projector (above 300 kB/s, on after 20 s, off after 5 min) works well; the
  long *off* delay bridges the gaps between two loads.
- **`clip_path`** — a CSS `polygon(…)` in percent of the screen: only that part of it is seen, so what stands in front of it on the
  photo stays in front. Works on every blind. In the studio **Draw it on the photo** *(8.20.0)* lets you drag its corners.

### Cover control (roleta)

Add a `control:` block to a blind to turn its visualization into a slim, **icon-only**
controller — a draggable position rail, up / stop / down buttons, and quick-jump **presets**.
The controller is **hidden until you tap the window** (the blind graphic); only one shows at a
time.

```yaml
blinds:
  - id: bedroom_roller
    entity: cover.roller_motor_bedroom
    top: "6%"
    left: "8%"
    width: "22%"
    height: "30%"
    blind_type: roller
    control:
      placement: float        # float (place freely via top/left) | dock (edge rail)
      top: "12%"              # float position — sized to the window height
      left: "34%"
      slider: true            # draggable position rail (auto-hidden for assumed-state covers)
      presets:
        - {position: 100, icon: mdi:blinds-open,         color: amber,     name: Open}
        - {position: 65,  icon: mdi:blinds,              color: orange,    name: Day}
        - {position: 2,   icon: mdi:roller-shade,        color: blue-grey, name: Peek}
        - {position: 0,   icon: mdi:roller-shade-closed, color: indigo,    name: Closed}
```

- **`placement`** — `float` (place freely with `top` / `left`; the controller is sized to the
  window height) or `dock` (a rail that fills the `cover` layout region — put that region
  wherever you want the rail, per profile, in Whole card → Layout).
- **`float`** (default): tap the blind to reveal / hide the controller next to it (horizontal
  bottom bar on portrait). The tap belongs to the controller, so the blind's own `tap_action` /
  `hold_action` / `double_tap_action` are not used (the config check notes them); with `dock` or
  without `control:` they run like on any element (7.0.5). **`dock`**: the controller is
  permanently visible in the `cover` layout region — its side and size come from where you place
  that region in each profile.
  `placement` accepts `{portrait, landscape}` (e.g. dock on landscape, float on portrait).
- **`slider`** — show the draggable position rail (`cover.set_cover_position`). Auto-hidden when
  the cover reports no `current_position` (assumed-state).
- **Up / Stop / Down** — a tap does a full `open_cover` / `close_cover`; `Stop` (`stop_cover`) highlights while the
  cover is moving. Since 8.17.0 only what the cover supports is shown: no stop, slider or presets that would do nothing.
- **`presets`** — one-tap jumps to a position. Each takes `position` (0–100) and optional `icon`
  (use real MDI names, e.g. `mdi:roller-shade`, `mdi:blinds` — see
  [materialdesignicons.com](https://pictogrammers.com/library/mdi/)), `color` (HA name like
  `indigo` / `amber` / `blue-grey`, or any CSS colour) and `name` (shown as a tooltip). Presets
  render as **icons only**.

![Room Card Studio — a blind's Control beside the image](../screenshots/studio-cover.webp)

*The same `control:` block in Room Card Studio (the blind → *Control beside the image*): placement
`dock`, the slider and four presets (Open / Day / Slit / Closed). The canvas outlines the selected
blind so you can see which window you are editing.*

---

## Clickable zones

Invisible hit areas over any part of the card.

```yaml
zones:
  - id: light_zone
    top: "55%"
    left: "8%"
    width: "20%"
    height: "18%"
    tap_action: { action: toggle, entity: light.bedroom }
```

### Slider zones

Drag across a zone to control an entity. Domains: `light` (brightness), `cover` (position),
`fan` (speed), `media_player` (volume), `climate` (temperature), `number` / `input_number`.

```yaml
zones:
  - id: dimmer
    top: "20%"
    left: "60%"
    width: "12%"
    height: "45%"
    slider:
      entity: light.bedroom_ceiling
      direction: vertical    # vertical | horizontal
      live: false            # true = send while dragging (throttled)
      color: "rgba(255,255,255,0.28)"
    tap_action: { action: toggle, entity: light.bedroom_ceiling }
```

### Action types

| Action | Required params | Description |
|---|---|---|
| `navigate` | `path` / `navigation_path` | Navigate to a dashboard path (`navigation_replace: true` replaces the history entry) |
| `url` | `url_path` | Open a URL (`new_tab: false` for same tab) |
| `more-info` | `entity` (default: the element's own) | Open entity more-info dialog |
| `toggle` | `entity` (default: the element's own) | Toggle entity on/off |
| `call-service` / `perform-action` | `service` / `perform_action` | Call any HA action; supports `data:` and `target:` |
| `popup` | `content` (a card), `title`, `size` | Open the card's [own popup](#popup) *(8.25.0)* |
| `browser-mod-popup` | `title`, `size`, `content` | Open a popup of browser_mod; the card's own one where browser_mod is not installed *(8.25.0)* |
| `toggle-group` / `show-group` / `hide-group` | `group` | Control element groups |
| `switch-room` / `next-room` / `prev-room` / `follow-room` | — / `room` | Multi-room navigation |
| `open-section` / `close-section` | `section`, `item` *(8.12.0)* / — | Open/close a [cockpit panel](#sections--panels-cockpit-tiles); `item` is the `id` of an [appliance](#appliances-appliances) or of a [vacuum](#cleaning-cleaning) whose details open at once |
| `fire-dom-event` | anything | Dispatches the action as a Lovelace `ll-custom` event (v6.16.0) — browser_mod 2 popups and other custom actions |
| `shared` | `id` | One of the card's [shared actions](#shared-actions) (v8.5.0) |
| `none` | — | Do nothing |

Any action may carry `confirmation: true` (or `confirmation: {text: "..."}`) — the card asks in its
own dialog (7.0; it used the browser's `confirm()`, which kiosk browsers block). A `hold_action`
shows a **progress ring** while you press, which turns green the moment the hold registers.

An action may depend on a state: `condition:` with `then:` and `else:`, each an action (or, since 8.5.0,
another condition).

#### Popup

*(8.25.0)* A card in a dialog, without browser_mod:

```yaml
tap_action:
  action: popup
  title: TV
  size: normal                    # normal | wide | fullscreen
  content:
    type: vertical-stack
    cards:
      - { type: media-control, entity: media_player.tv }
```

`content` is any Lovelace card, a list of cards (one under another) or a text (Markdown). On a screen up to 600 px wide the popup comes from
the bottom edge, elsewhere it opens in the middle. It closes with ×, a tap beside it, Escape and the back button, on a phone also by pulling
its header down. It stays open when the card is drawn anew, the dashboard is saved or the room changes, and closes when you leave for another
page. The theme decides its look as with Home Assistant's dialogs (`--ha-dialog-surface-background`, `--ha-dialog-border-radius`);
`--roc-popup-backdrop` sets the shade behind it.

Without browser_mod, `browser-mod-popup`, `perform-action: browser_mod.popup` and `fire-dom-event` with a popup of browser_mod open this popup
too (`classic` is `normal`), and `browser_mod.close_popup` closes it. The card's popup opens on the device you tap; opening one on another
device from an automation stays with browser_mod.

#### Shared actions

*(8.5.0)* A popup used in several places is written once on the card and referred to by its `id`:

```yaml
actions:
  - id: tv
    name: TV remote               # shown in the studio
    do:
      action: popup
      title: TV
      content: { type: media-control, entity: media_player.tv }
rooms:
  - id: living_room
    zones:
      - { id: tv, top: 40%, left: 30%, width: 20%, height: 25%, tap_action: { action: shared, id: tv } }
```

`do` takes anything an action can be, a condition or another shared action included. `toggle` and `more-info`
without an `entity` act on the entity of the place that uses them. `confirmation` at the place wins over the one
in `do`. Shared actions work in the card's own actions, not in those of embedded cards. In the studio:
*Share this action* under a popup, and *Shared actions* under *Whole card*.

**The element's entity (7.0).** Like Home Assistant's own cards, `toggle` and `more-info` without an
`entity` act on the element's own `entity` (zone, icon, badge, label, gauge, tile, overview pill or
chip): `tap_action: {action: toggle}` on an icon with `entity: light.desk` toggles the desk light.
`entity_id` is accepted as another spelling. Keyboard: Enter / Space run the tap action, or — on an
element that has only a hold or double-tap action — that one.

**Scroll vs. tap (v6.12.2).** On touch, starting a page scroll with your finger on top of a
tappable zone/icon/label/gauge/vacuum_widget/tile no longer fires its `tap_action` — the card now
tracks how far the touch actually travelled and only treats it as a tap below a small (~10px)
jitter threshold, the same disambiguation a native button uses. No configuration needed; this was
a bug fix, not a new option.

```yaml
tap_action:
  action: perform-action
  perform_action: climate.set_temperature
  target: { entity_id: climate.bedroom }
  data: { temperature: 21.5 }
  confirmation: { text: "Set bedroom to 21.5 °C?" }
```

---

## Status badges

Floating chips anchored to card corners.

```yaml
badges:
  - id: temp_chip
    position: bottom-right    # top-left | top-right | bottom-left | bottom-right
    icon: mdi:thermometer
    icon_color:
      - condition: { entity: sensor.temperature, operator: ">", value: 26 }
        value: "orange"
      - value: "white"
    # label: is a plain conditional value list — it does NOT evaluate {{ }} templates
    # (only label_template does, below); a bare "{{ ... }}" string under label: renders
    # literally instead of being computed.
    label_template: "{{ states('sensor.temperature') | round(1) }} °C"
    # with both, label: shows until the template's first answer, then the template wins (7.0.5)
    visible: { entity: binary_sensor.someone_home, state: "on" }
    tap_action: { action: more-info, entity: sensor.temperature }
```

---

## Icons & labels

State-aware MDI icons and text values placed anywhere on the image.

```yaml
icons:
  - id: lamp
    icon: mdi:lamp
    top: "30%"
    left: "62%"
    size: "22px"            # % of card width also works (responsive)
    color:
      - condition: { entity: light.lamp, state: "on" }
        value: "#FFD54F"
      - value: "#888"
    tap_action: { action: toggle, entity: light.lamp }
```

`animation: blink` or `pulse` (7.0.5) works as on labels and badges; with `animation_color` the pulse
is a glow in that colour.

An icon renders as a bare glyph by default. `background` gives it a plain flat-color circle behind it
(`background: rgba(0,0,0,0.55)`). **`chip: true`** (v6.12.1) is a nicer alternative: the same
frosted-glass circular badge the built-in [vacuum widget](#vacuum-status-widget) uses — a soft outer ring,
a blurred dark glass panel, a subtle border and drop shadow — with no color/tuning needed:

```yaml
icons:
  - id: open_media
    icon: mdi:cast
    chip: true               # frosted-glass circular badge instead of a bare glyph
    top: "8%"
    left: "26%"
    tap_action: { action: open-section, section: media }
```

Handy for a row of "open this section" launcher icons that should read as a consistent set of
tappable buttons rather than plain floating glyphs — see
[Sections & panels](#sections--panels-cockpit-tiles) below, and the
[vacuum widget](#vacuum-status-widget)'s own badge for the same look with live status.
`chip` and `background` are mutually exclusive — when both are set, `chip` wins.

```yaml
labels:
  # Entity value with automatic unit
  - id: temp_label
    entity: sensor.bedroom_temperature
    top: "12%"
    left: "10%"
    decimals: 1
    suffix: auto           # appends the entity's unit_of_measurement
    font_size: "2.2%"      # % of card width — responsive
    color_gradient:
      - { value: 18, color: "#2196F3" }
      - { value: 26, color: "#FF5722" }

  # Jinja template (rendered live via WebSocket)
  - id: summary
    template: >-
      {{ states('sensor.bedroom_temperature') | round(1) }} °C ·
      {{ states('sensor.bedroom_humidity') | round(0) }} %
    top: "5%"
    left: "10%"

  # Relative time
  - id: last_motion
    entity: binary_sensor.bedroom_motion
    attribute: last_changed_ts
    format: relative         # "5 minutes ago", localized, refreshes every 30 s
    prefix: "Motion: "
```

### How values are formatted (v6.16.0)

Labels, [nav thumbnail chips](#multi-room-one-card--whole-home) and
[cockpit tiles](#sections--panels-cockpit-tiles) share one formatter:

| Value | Shown as |
|---|---|
| `unavailable` / `unknown` | `—` (no prefix or unit) — change with `unavailable_text: "n/a"` |
| A number **with** `decimals:` or `suffix:`/`unit:` | the number (rounded to an integer when `decimals:` is not set), then the suffix — with the decimal separator of your HA profile's number format |
| Anything else | exactly what Home Assistant itself shows: translated, device-class aware (a door `on` → *Open*), with its unit and its own display precision |

Before v6.16.0 every value went through `parseFloat`, so a timestamp state printed as `2026`,
`12:30` as `12`, a sensor that dropped out as `unavailable°`, and text states raw (`off`,
`inactive`). `format: raw` restores that old output byte for byte if you depended on it.

A label or chip **without** `decimals:`/`suffix:` now shows the entity's own precision and unit
(`21.6 °C`) instead of a bare rounded `22`.

### Section launchers (v6.16.0)

An icon whose `tap_action` is `open-section` shows what is happening inside that section — no
extra configuration:

- a **progress ring** around the icon while a tile with a `progress:` sensor is running,
- a **count badge** when more than one tile runs (or one runs without a progress sensor),
- the icon in the **active colour** (`--roc-active`, amber by default) while anything runs.

"Running" is each tile's own `active_state`. Opt out per icon with `section_status: false`.
Pairs naturally with `chip: true`.

---

## Vacuum status widget

A compact, cross-room informational badge for a multi-vacuum home — **not** a controller. Tap
fires a normal `tap_action` (typically `navigate` to wherever your real vacuum dashboard lives);
there's no start/stop/dock built in on purpose. Like `badges`/`icons`/`gauges`, `vacuum_widgets` is
a `ROOM_KEYS` entry: define it once at the top level to apply it to every room, or inside a specific
room to override/replace it just there.

```yaml
vacuum_widgets:
  - id: vac_status
    top: "90%"
    left: "4%"
    size: 44px                      # optional, default 44px; accepts % of card width too
    icon: mdi:robot-vacuum          # optional — omit it to use the built-in vacuum icon below
    tap_action:
      action: navigate
      navigation_path: /dashboard-various/vacuum
    vacuums:
      - entity: sensor.s6_kitchen_status
      - entity: sensor.s7_maxv_status
      - entity: sensor.s8_maxv_ultra_status
    # Per-profile overrides (same mechanism as icons/labels/zones) — handy for
    # bumping the widget up on the phone layout without touching the desktop one:
    portrait:
      size: 56px
      top: "92%"
      left: "6%"
```

The widget renders as a frosted-glass disc (blurred glass centre, thin coloured accent ring, drop
shadow for depth against the room photo) rather than a flat filled circle, with a tap-press
scale-down for tactile feedback — matching the look already used for badges/hold-indicators
elsewhere in this card. Unless you set `icon:` to a specific `mdi:...` name, it shows a small
built-in top-down vacuum pictogram (body, camera/lidar bump, cliff-sensor slot, cleaning-line
marks), traced from real robot-vacuum icon art rather than a generic mdi icon, sized to stay
legible at this widget's small on-screen size. Set `icon:` to any `mdi:...` name to use that
icon instead. `size` supports the same per-profile overrides (`portrait`/`landscape`, or
legacy `mobile`/`desktop`) as `icons`/`labels`, so a phone-specific size (and position) no longer
requires a second, separately-configured widget.

Each entry under `vacuums` needs a **status sensor** (`device_class: enum` — the `sensor.*_status`
kind some Roborock/Xiaomi integrations expose, with values like `cleaning`, `segment_mopping`,
`clean_mop_mopping`, `error`…), not the `vacuum.*` domain entity itself. The real-time status string
is classified per vacuum, then combined across the whole list into one result:

| Result | When | Look |
|---|---|---|
| rest | every vacuum idle/charging/docked | dim icon, no animation |
| error | any vacuum reports `error`/`charging_problem` | red, blinking — overrides everything else |
| dry | vacuum(s) actively vacuuming, none mopping | amber, spinning icon |
| wet | vacuum(s) actively mopping, none vacuuming | blue, expanding ripple |
| both | a combined vac+mop job, *or* different vacuums doing dry and wet at once | split amber/blue accent ring |
| active | something's happening with no confident dry/wet claim (docking, mapping, manual driving, the mop's own dock-side wash/dry cycle, …) | neutral glow |

When 2+ configured vacuums are active at once, a small numeral badge appears in the icon's corner.
An unrecognised future status string is treated as `active`, never silently as `rest`.

This widget is intentionally left out of `nav.live: full`/`custom` mini thumbnails — it summarises
*multiple* vacuums at once, which doesn't reduce to thumbnail scale the way a single-entity badge
does.

**In the studio.** A vacuum widget is an element like an icon: drag it on the room image, or set
id / icon / size / z-index / top / left / group in its form; `vacuums` is a list of entity rows,
and the actions, `visible`, `fade` / `slide` and the profile overrides are in the form too
(*Advanced (YAML)* for the rest).

**Global vs. per-room.** The "global default" behaviour described above (define once, every room
uses it unless it overrides) only exists when this *one card* manages multiple rooms via its own
`rooms:` list (see the multi-room section). Then the studio's outline has **All rooms (defaults)**
under *Whole card* (the room picker has it too) — there the outline, the forms and dragging edit
the top-level, shared lists instead of one room's override; an element a room only inherits is
opened in All rooms when you select it.

If a room already has its *own* `vacuum_widgets` (or any other ROOM_KEYS) entry, that entry wins for
that room regardless of what the global default says — the two don't merge item-by-item, a room's own
array fully replaces the shared one for that room. If you added a widget through the panel while a
specific room was selected in an older version of the editor (before the Global / All rooms option existed),
check that room for a stray override that's now shadowing the real global one, and delete it there if
you meant it to use the shared default instead.

If you instead run a **separate `room-overlay-card` per room** (one YAML block per room's own card —
e.g. one card for the bedroom, one for the kitchen, each with no `rooms:` of its own), there is no
single editor session spanning all of them, the Room picker (and All rooms) never appears,
and no field can be "the global one": each card's panel edits only that card's own config. Getting the
same vacuum widget on every room's card then means building it once in any one card's panel and
copying that entry's YAML into the other cards' `vacuum_widgets:` list — this card has no mechanism
(and Home Assistant has none either) to share config live across separate card instances.

---

## Embedded HA cards

Place any Lovelace card at absolute coordinates over the room image.

```yaml
elements:
  - id: temp_graph
    top: "3%"
    left: "65%"
    width: "32%"
    height: "22%"
    z_index: 4
    border_radius: "8px"
    overflow: hidden
    visible: { entity: binary_sensor.show_graph, state: "on" }
    card:
      type: custom:mini-graph-card
      entities: [sensor.bedroom_temperature]
      hours_to_show: 6
```

**`clip_path`** *(8.34.0)* — a CSS `polygon(…)` in percent of the element: only that part of it is seen, for the panes of a window or for what stands in front
of it on the photo. In the studio it is drawn with the button next to the field.

### Weather window (v8.1.0)

The sky outside, drawn in the window of the photo: the sun and the moon, clouds that move with the
wind, fog, rain, downpour, snow, hail and lightning, from a weather entity and `sun.sun`. It is a
card of its own, `custom:room-weather-window`, in the same file — nothing to install.

```yaml
elements:
  - id: window
    top: "21%"
    left: "40.6%"
    width: "17.3%"
    height: "35.6%"
    z_index: 4                 # under the blind
    visible: { entity: cover.bedroom_blind, state_not: closed }
    card:
      type: custom:room-weather-window
      entity: weather.home     # left out: the first weather entity
```

In the studio: *+ Add → Weather window*, then draw the window — or click a blind, and the window
takes over its box.

It is made for phones and wall tablets. The sky is painted once, when the weather or the light
changes; from then on the graphics chip only moves the finished pictures. While the window is hidden
(a closed blind) or another room is shown, it stops. A tap or a swipe on it belongs to the room.

**A window without a sky** *(8.34.0)*: `light_only: true` in `card` is for a window into a light shaft or with frosted glass. It shows only as much light
as there is outside: dark at night, dimmer under clouds. To leave the bars between the panes as they are on the photo, cut the element to
the panes with [`clip_path`](#embedded-ha-cards).
Devices set to reduced motion get a still picture. The amount of cloud comes from the entity's
`cloud_coverage` when it reports one, the speed of the clouds from `wind_speed`.

### A TV on the photo (v8.21.0)

What the TV plays, on the TV of the photo. The picture is laid into the four corners of its screen, so it is right also when the TV
is seen from the side. A card of its own again, `custom:room-tv-screen`, in the same file.

```yaml
elements:
  - id: tv
    top: "26.2%"
    left: "11.2%"
    width: "10%"
    height: "22.2%"
    card:
      type: custom:room-tv-screen
      player: media_player.tv_youtube                 # the picture of what plays
      when: { entity: media_player.tv, state: "on" }  # the TV is on
      corners: [[13.7, 0], [100, 15.5], [87.4, 92.5], [0, 100]]
      light: 50
```

- **`player`** — while it plays or is paused and has a picture, the picture is on the TV. It may also be an `image.*` entity *(8.23.0)*: its
  picture is shown unless its state is `unknown`. A list takes several, one for each app; the one with a picture is shown. When more than one has it, an
  `image.*` entity goes before a media player *(8.23.1)*, then the one that changed last: `player: [media_player.tv_youtube, image.tv_streaming_app_picture]`.
- **`when`** — a [condition](#conditions), or a list where all must hold: the TV is on. Without a picture a drawn film runs then, or `image`.
  Left out, the player itself says whether the TV is on.
- **`corners`** — top left, top right, bottom right, bottom left, each `[x, y]` in percent of the element's box. Left out: straight.
- **`image`** — your own picture instead of the drawn film. **`light`** — the light around the TV, 0 – 100 %, 50 when it is not set.
- **`off_timer`** *(8.33.0)* — the timer that turns the TV off. While it runs, the picture grows dark and a thin line shows what is left; a timer
  longer than ten minutes darkens it only in its last ten. When an automation waits a little more after the timer, say how long in seconds with
  `after`; that time counts only while nothing plays. Several may be given, the soonest one counts:
  `off_timer: [{ entity: timer.tv_idle, after: 120 }, timer.tv_sleep]`. The card only shows the time, the turning off is up to your automation.

In the studio: *+ Add → TV*, draw a box over the TV, then drag its four corners onto the corners of the screen. The element's box follows
them. A tap on the TV belongs to the room, so a zone over it works as before.

### A lit surface on the photo (v8.24.0)

The shade or the panel of a lamp on the photo, painted in the light's colour while the light is on: the brighter, the whiter, with a very
faint glow around it. It says that the light is on and in which colour, and needs no overlay picture. `custom:room-light`, in the same file.

```yaml
elements:
  - id: ceiling_light
    top: "6.24%"
    left: "45.5%"
    width: "8.44%"
    height: "5.41%"
    card:
      type: custom:room-light
      entity: light.bedroom_group
      corners: [[0, 0], [100, 0], [91.9, 100], [5.2, 100]]
```

- **`entity`** — a light, a group, or a list. A group has the mean brightness of its lit lights and the colour of the brightest one.
- **`corners`** — as with [a TV](#a-tv-on-the-photo-v8210): top left, top right, bottom right, bottom left, in percent of the element's box.
- **`shape: ellipse`** *(8.24.1)* — a round lamp, drawn inside those corners.
- **`radius`** — how round the corners are, 0 – 50 %, 12 when it is not set. **`glow`** — 0 – 100 %, 30 when it is not set, 0 for none.

While a light is being set in the strip, the surface changes with the finger. In the studio: *+ Add → Lit surface*, draw a box over the
lamp, then drag its corners. A tap on it belongs to the room. Thumbnails show it with `live: full`, as other embedded cards.

### A water heater on the photo (v8.28.0)

A glass in the front of the boiler on the photo, and behind it the water. Hot water floats on top and the cold one lies below, so the border
between them says how much hot water is left. `custom:room-water-heater`, in the same file; place its box where the glass should be.

```yaml
elements:
  - id: boiler
    top: "6.8%"
    left: "1.4%"
    width: "8.8%"
    height: "27.8%"
    card:
      type: custom:room-water-heater
      entity: water_heater.boiler
      low: 38
      full: 55
      heating: binary_sensor.boiler_is_heating
      heat_pump: true
      power: sensor.boiler_power
      showers: sensor.boiler_showers
      ready: sensor.boiler_ready_at
      drawing: { entity: sensor.bathroom_humidity, operator: ">", value: 60 }
      dial: [118.7, 16, 12.1]
      fan: [49, 109.3, 8.8]
```

- **`entity`** — a `water_heater`, or a sensor of its temperature.
- **`low`**, **`full`** — the temperatures at which there is no hot water left and at which all of it is hot, 38 and 55 °C when they are not set.
  A water heater knows one temperature, so where hot and cold meet is worked out from it, not measured.
- **`heating`** — a sensor that is on while it heats. Without it the water heater says so itself.
- **`heat_pump: true`** — it is heated by a heat pump: a coil and a fan. **`power`** (W or kW) then tells when the rod heats too, above
  **`element_above`** watts, 800 when it is not set. Without `heat_pump` there is only the rod.
- **`showers`** — for how many showers it is enough, shown as drops. **`showers_max`** — the number of drops, 3 when it is not set.
- **`ready`** — a sensor with the time when it is done, said while it heats.
- **`drawing`** — a [condition](#conditions), or a list: somebody takes hot water. **`hygiene`** — the cleaning against legionella runs.
  **`errors`** — a number of faults, or a sensor that is on with one.
- **`dial`**, **`fan`** — `[x, y, radius]` in percent of the glass (the radius of its width): a thermometer drawn over the one in the
  photo, with the right needle, and the fan of the heat pump. Both may lie outside the glass.
- **`corners`** *(8.29.0)* — four `[x, y]` pairs in percent of the element's box, from the top left clockwise, for a boiler seen at an angle:
  the glass, and what is drawn beside it, is laid into them. In the studio they are dragged on the photo.
- **`glow`** — its light on the wall, 0 – 100 %, 50 when it is not set. **`bow`** — how much the top of the glass is arched, 6 when it is not set (0 on a lying boiler).
- **`round`** *(8.30.0)* — how round the corners of the glass are, 0 – 100 %, 50 when it is not set. With a low value the glass can cover the whole front.
  **`temperature: false`** — without the number.

A tap on it belongs to the room, so a zone over it works as before. In the studio: *+ Add → Water heater*, draw a box over the front of the
boiler. What the [water panel](#hot-water-and-the-boiler-water) already knows is filled in.

### The boiler of the heating on the photo (v8.29.0)

A glass door in the front of the boiler, and behind it the heating rods in the water. As many glow as the boiler takes power; the water turns
from blue to orange and moves while the pump runs; below are the rooms the heat goes to. `custom:room-boiler`, in the same file.

```yaml
elements:
  - id: heating_boiler
    top: "50.3%"
    left: "7.3%"
    width: "5.8%"
    height: "20.8%"
    card:
      type: custom:room-boiler
      power: sensor.boiler_power
      max: 6
      rooms:
        - { entity: climate.bedroom, icon: mdi:bed }
        - { entity: climate.living_room, icon: mdi:sofa }
        - { entity: climate.kitchen, icon: mdi:pot-steam }
      blocked: { entity: binary_sensor.high_tariff, state: "on" }
      blocked_until: sensor.next_low_tariff
      corners: [[0, 4.3], [100, 0], [100, 81.8], [0, 100]]
      display: [[19.6, 110.9], [90.9, 98.4], [90.9, 124.1], [19.6, 138]]
```

- **`power`** — what the boiler takes, in W or kW. **`max`** — its full power in kW, 6 when it is not set. **`steps`** — the number of rods, 6
  when it is not set: a boiler of 6 kW that adds 1 kW at a time has six, one of 9 kW with three stages has `steps: 3`. They show its power,
  not how many rods are really inside.
- **`heat_above`** — from how many watts it heats, 300 when it is not set. **`pump_above`** — from how many the pump runs, 20 when it is not set;
  or **`pump`**, a sensor of its own.
- **`heating`** — a sensor that is on while it heats, for a boiler without a power meter. Then all the rods glow and there is no number.
- **`rooms`** — up to six entries `{entity, icon}`: a thermostat (it takes heat while its `hvac_action` is `heating`), a valve, a switch or a
  sensor that is on. `when` with a [condition](#conditions) says it in another way. Without `icon` the room has the icon of its entity.
- **`blocked`** — a [condition](#conditions), or a list: something does not let it heat, for example the high tariff. When a room wants heat
  then (or there are no `rooms`), the boiler waits. **`blocked_until`** — a sensor with the time from when it may heat again, said on the door.
- **`temperature`** — a sensor of the temperature of its water, said while it does not heat; the water then has the colour of its temperature.
- **`errors`** — a number of faults, or a sensor that is on with one.
- **`corners`** — the door seen at an angle: four `[x, y]` pairs in percent of the element's box, from the top left clockwise.
- **`display`** — the boiler's own display on the photo, also four corners in percent of the box (it may lie outside): a sign of what it does.
  Without it, a fault and waiting have their sign on the door.
- **`glow`** — its light on the wall, 0 – 100 %, 50 when it is not set.

A tap on it belongs to the room. In the studio: *+ Add → Heating boiler*, draw a box over the front of the boiler, then drag its corners.

### A washing machine on the photo (v8.31.0)

The laundry tumbles behind the glass of its door: in foam, in clear water, in the spin, in warm air. The edge of the door fills as it goes on.
`custom:room-washer`, in the same file; its box is the round door. While the machine is off, the photo stays as it is.

```yaml
elements:
  - id: washer
    top: "58%"
    left: "18.3%"
    width: "9.4%"
    height: "18.1%"
    card:
      type: custom:room-washer
      state: sensor.washer_operation_state
      phase: sensor.washer_process_phase
      remaining: sensor.washer_remaining_time
      progress: sensor.washer_progress
      drum: [43, 46, 35]
      display: [[37, -26], [87, -26], [87, -11], [37, -11]]
      done: { entity: input_boolean.laundry_waits, state: "on" }
```

- **`state`**, **`remaining`**, **`progress`**, **`finish`**, **`planned`**, **`waiting`**, **`power`**, **`active_state`** — the same as for an
  [appliance](#appliances-appliances). Only `state` is needed.
- **`phase`** — a sensor of what it does right now. Words of Home Connect, SmartThings, Miele and LG are understood. Without it the laundry just washes.
- **`dryer: true`** — it is a dryer.
- **`done`** — a [condition](#conditions): the laundry still waits in it. For a machine that turns itself off soon after it finishes; it goes on
  showing that it is done.
- **`drum`** — `[x, y, radius]` of the glass in percent of the door (the radius of its width), `[46, 46, 36]` when it is not set.
- **`display`** — four `[x, y]` pairs in percent of the box, where the time is written; usually the machine's own display, outside the box.
  `false` for none.
- **`corners`** — the same as for a boiler, for a machine seen at an angle. **`glow`** — its light, 0 – 100 %, 50 when it is not set.

### Doors, the network, the switchboard and the lock on the photo (v8.31.0)

Four small cards, in the same file. All of them take `corners` and `glow` like the ones above.

```yaml
elements:
  - id: door_kitchen            # shines while the kitchen is lit; a tap goes there
    top: "17.8%"
    left: "3.2%"
    width: "7.1%"
    height: "58.4%"
    card:
      type: custom:room-glass-door
      room: kitchen
      columns: [54, 46]
      rows: [36, 32, 32]
  - id: network
    top: "28.6%"
    left: "24.6%"
    width: "6.5%"
    height: "5.6%"
    card:
      type: custom:room-network
      online: binary_sensor.internet
      traffic: [sensor.wan_download, sensor.wan_upload]
  - id: switchboard
    top: "44%"
    left: "59.7%"
    width: "4.3%"
    height: "4.4%"
    card:
      type: custom:room-power
      power: sensor.home_power
      high: { entity: binary_sensor.low_tariff, state: "off" }
  - id: lock
    top: "44.9%"
    left: "52.7%"
    width: "1.3%"
    height: "7.3%"
    card:
      type: custom:room-lock
      unlocked: [event.front_door_card, event.front_door_fingerprint]
      doorbell: event.front_door_bell
      lock: lock.front_door
```

**`custom:room-glass-door`**

- **`room`** — the `id` of the room behind the door. The glass shines while one of its lights (`light_controls`) is on, in their colour and as
  strong as they are. A tap switches to the room; **`tap: false`** leaves it to the photo.
- **`lights`** — other lights than those of the room, or for a door without a `room`. **`when`** — a [condition](#conditions) instead of lights.
- **`columns`**, **`rows`** — how many panes, 2 and 3 when they are not set, or a list of how wide and how high they are. **`bar`** — the bar
  between them in percent of the width, 8 when it is not set.
- **`style: blocks`** *(8.32.0)* — a wall of glass blocks instead of panes; up to 24 `columns` and `rows`.

**`custom:room-network`**

- **`online`** — a sensor that is off without the internet, or a [condition](#conditions) that holds with it. Then all lights are red.
- **`traffic`** — one or more sensors of the speed (bit/s to GB/s): the more goes through, the livelier the lights. **`traffic_max`** — full speed
  in Mbit/s, 100 when it is not set.
- **`problem`** — a [condition](#conditions): one of the lights is orange. **`columns`**, **`rows`** — the number of lights, 12 and 2.

**`custom:room-power`**

- **`power`** — a sensor in W or kW. **`high`** — a [condition](#conditions): the expensive tariff; red while it holds, green while it does not.
  **`overload`** — a condition: the number turns red and pulses.

**`custom:room-lock`**

- **`unlocked`** — what the lock reports when it is unlocked: event entities, a sensor, or the `lock` itself. **`doorbell`** — the same for a ring.
  The keypad is lit for **`hold`** seconds after it, 60 when it is not set.
- **`lock`** — a `lock` entity, only if it really knows: a small green light while it is locked, an orange keypad while it is not.
- **`battery`** *(8.32.0)* — a percentage, or a word such as `low`: the keypad is red while it runs low. **`battery_below`** — from how many
  percent, 20 when it is not set.
- **`alarm`** *(8.32.0)* — event entities, or a sensor: red for ten minutes after it. **`problem`** — a [condition](#conditions): red while it holds.

Who came is in the panel of [arrivals](#arrivals-arrivals): a tap zone over the door can open it.

### The kitchen on the photo (v8.32.0)

Four more small cards, in the same file. All of them take `corners` and `glow` like the ones above.

```yaml
elements:
  - id: oven                    # the glass of its door
    top: "46.4%"
    left: "66.1%"
    width: "7.1%"
    height: "8.5%"
    card:
      type: custom:room-oven
      state: sensor.oven_operation_state
      temperature: sensor.oven_current_temperature
      target: number.oven_setpoint_temperature
      remaining: sensor.oven_remaining_time
      progress: sensor.oven_progress
      display: [[32, -65], [72, -65], [72, -38], [32, -38]]
  - id: dishwasher              # the front of its door
    top: "58%"
    left: "40.8%"
    width: "11.4%"
    height: "19%"
    card:
      type: custom:room-dishwasher
      state: sensor.dishwasher_operation_state
      phase: sensor.dishwasher_program_phase
      remaining: sensor.dishwasher_remaining_time
      door: binary_sensor.dishwasher_door
      floor: [[2, 121], [98, 121], [100, 141], [0, 141]]
  - id: cooking                 # from the cooker hood down to the hob
    top: "34.4%"
    left: "52.2%"
    width: "12%"
    height: "21.6%"
    card:
      type: custom:room-cooking
      when: { entity: sensor.hob_power, operator: ">", value: 200 }
      steam: [56, 52, 14]
  - id: robot                   # the place where it parks
    top: "77.2%"
    left: "30.1%"
    width: "10.5%"
    height: "2.4%"
    card:
      type: custom:room-robot-dock
      vacuum: vacuum.kitchen
      battery: sensor.kitchen_vacuum_battery
      dot: [50, 25, 1.3]
```

**`custom:room-oven`**

- **`state`**, **`remaining`**, **`progress`**, **`power`**, **`active_state`** — as for an [appliance](#appliances-appliances). Only `state` is needed.
- **`temperature`**, **`target`** — how hot it is inside and how hot it should be. While it is colder than that, the heating glows at its
  brightest. **`hot_above`** — switched off, it shows that it is still hot above this temperature, 60 °C when it is not set.
- **`light`** — its lamp. **`food: false`** — without the loaf. **`display`** — four `[x, y]` pairs in percent of the box, where the temperature
  is written; `false` for none.

**`custom:room-dishwasher`**

- **`state`**, **`remaining`**, **`progress`**, **`planned`**, **`waiting`**, **`power`**, **`active_state`** — as for an appliance. **`phase`** — a sensor of
  what it does: washing, rinsing or drying. **`door`** — open while it dries, steam comes out above it. **`done`** — a [condition](#conditions): the
  dishes still wait in it.
- **`window`** — `[x, y, width, height]` of the window in percent of the box, `[11, 15, 78, 78]` when it is not set.
- **`image`** — a picture for the window instead of the drawn inside; it may move. **`image_dry`** — another one while it dries. **`crop`** —
  `[x, y, width, height]` of the part of the picture to show, in percent of it.
- **`floor`** — four `[x, y]` pairs in percent of the box, where the time lies on the floor; `false` for none.

**`custom:room-cooking`**

- **`when`** — a [condition](#conditions), or a list: somebody cooks. **`hold`** — for how many seconds it goes on after it, 120 when it is not set.
- **`steam`** — `[x, y, width]` in percent of the box, where the steam rises from; `false` for none. **`light: false`** — without the light of the
  hood. **`color`** — the colour of that light.

**`custom:room-robot-dock`**

- **`vacuum`** — the vacuum. **`battery`** — a sensor, when the vacuum does not say it itself. **`status`** — a sensor of what it does in its dock
  (emptying, washing the mop): a blue light. **`error`** — a sensor of its faults: a red light.
- **`dot`** — `[x, y, radius]` of its light in percent of the box. **`gap`** — the colour of its place while it is away, or `false` to leave the photo.

### The bedroom on the photo (v8.33.0)

Two more small cards, in the same file, for any room. Both take `glow` and `corners` like the ones above.

```yaml
elements:
  - id: charger                 # the charger, with room for the flash above it and the power beside it
    top: "69.4%"
    left: "5.6%"
    width: "8.2%"
    height: "9.4%"
    card:
      type: custom:room-charger
      switch: switch.bedroom_charger
      power: sensor.bedroom_charger_power
      ring: [24, 62, 12]
  - id: dehumidifier            # its front
    top: "62.1%"
    left: "51.4%"
    width: "3.7%"
    height: "10%"
    card:
      type: custom:room-dehumidifier
      entity: humidifier.bedroom
      humidity: sensor.bedroom_humidity
      tank: binary_sensor.bedroom_dehumidifier_tank
      display: [[14, 26], [86, 26], [86, 50], [14, 50]]
```

**`custom:room-charger`**

- **`power`** — what the plug takes. **`above`** — something charges above this many watts, 8 when it is not set.
- **`switch`** — the plug: amber while it is off. **`waiting: false`** — nothing then.
- **`ring`** — `[x, y, radius]` of the ring in percent of the box. **`tilt`** — its height to its width in percent, 25 when it is not set: 100 is seen
  from above. **`display`** — four `[x, y]` pairs in percent of the box, where the power is written; `false` for none.

A tap zone over it can open the [panel of the charger](#a-charger-charger).

**`custom:room-dehumidifier`**

- **`entity`** — the dehumidifier: a `humidifier`, a `switch` or a `fan`. **`humidity`** — a sensor in the room; its own one when it is not set.
- **`tank`** — full: it turns red. **`defrost`** — while it defrosts, no air comes out. **`fault`** — red too.
- **`display`** — four `[x, y]` pairs in percent of the box, where the humidity is written; `false` for none. **`idle: false`** — nothing while it
  is off; otherwise the humidity stays there, dim. **`screen: true`** *(8.34.0)* — a small dark display behind it, for a light body.
- **`air`** — `[x, y, width]` in percent of the box, where the air comes out; `false` for none.

### The living room on the photo (v8.34.0)

Four more small cards, in the same file, for any room. All but the mirror take `glow`, and all take `corners` like the ones above.

```yaml
elements:
  - id: mirror                  # the glass of a wardrobe
    top: "9.7%"
    left: "0%"
    width: "3.6%"
    height: "89.3%"
    card:
      type: custom:room-mirror
      window: [[-14.5, 7.2], [100, 8.2], [100, 41], [-14.5, 42]]
  - id: computer
    top: "36.4%"
    left: "88.6%"
    width: "2.8%"
    height: "28.5%"
    card:
      type: custom:room-rings
      rings: [sensor.pc_cpu, sensor.pc_gpu, { entity: sensor.pc_memory, name: RAM }]
  - id: chair
    top: "51%"
    left: "12.6%"
    width: "22.2%"
    height: "31.3%"
    card:
      type: custom:room-chair
      switch: switch.massage_chair
      power: sensor.massage_chair_power
      above: 50
  - id: sound
    top: "63.5%"
    left: "39.4%"
    width: "20.7%"
    height: "3.6%"
    card:
      type: custom:room-caption
      entity: sensor.receiver_sound_mode
      names: { Dolby Audio - DD + Neural:X: Dolby Neural:X }
```

**`custom:room-mirror`** — needs a [weather window](#weather-window-v810) or a blind in the same room, and shows all that hangs in front of it.

- **`window`** — four `[x, y]` pairs in percent of the box: the corners of the window as the mirror shows it. They may lie outside the glass.
- **`of`** — ids of the window and the blinds to show, when not all of them. **`dim`** — how much darker than the window it is, in percent, 25 when it is not set.

**`custom:room-rings`**

- **`rings`** — up to four sensors, or `{ entity, name, color, max }`; `max` is 100 when it is not set. Above 75 % a ring turns red. A ring without a value is empty,
  and with no value at all nothing is drawn.
- **`layout`** — `column` or `row`; by the shape when it is not set. **`names: false`** — no names. **`when`** — a [condition](#conditions): only while it holds.

**`custom:room-chair`**

- **`switch`** — its plug: a ring of light while it is on. **`power`**, **`above`** — it works above this many watts, 50 when it is not set.
- **`knob`**, **`head`**, **`seat`**, **`legs`** — `[x, y, width]` in percent of the box: where the ring is, and the way the waves take. `knob: false` for no ring.
- **`color`** — of the light.

**`custom:room-caption`**

- **`entity`**, **`attribute`** — what it says. `off`, `idle`, `standby` and the like say nothing.
- **`names`** — other words for some of them, an empty one to say nothing. **`hold`** — how many seconds it stays after a change, 12 when it is not set, 0 for always.
- **`when`** — a [condition](#conditions): only while it holds. **`color`** — of the light.
- A long text shrinks to fit the surface. When it is larger in two lines, it takes two: at a dash with spaces around it, otherwise at the space nearest to its middle.

### The bathroom on the photo (v8.34.0)

```yaml
elements:
  - id: mirror
    top: "8.9%"
    left: "39.6%"
    width: "19.3%"
    height: "27.5%"
    card:
      type: custom:room-fog
      humidity: sensor.bathroom_humidity
      light: switch.bathroom_mirror
      number: [40, 62, 27]
  - id: shower                  # the glass of the cabin
    top: "0%"
    left: "66%"
    width: "31.6%"
    height: "98.7%"
    clip_path: polygon(0% 12.6%, 22% 1%, 100% 0%, 100% 100%, 24% 100%, 0% 88%)
    card:
      type: custom:room-shower
      humidity: sensor.bathroom_humidity
      head: [45.6, 8.5, 25]
      display: [[33.6, 14.5], [43.3, 14.5], [43.3, 23.2], [33.6, 23.2]]
  - id: toothbrush
    top: "12.1%"
    left: "51.2%"
    width: "6.8%"
    height: "12.7%"
    card:
      type: custom:room-toothbrush
      brushes:
        - { entity: sensor.toothbrush_eva, name: Eva, pressure: sensor.toothbrush_eva_pressure }
        - { entity: sensor.toothbrush_adam, name: Adam }
```

**`custom:room-fog`**

- **`humidity`** — a sensor in the room. **`from`**, **`to`** — the fog begins at this humidity and is complete at this one, 60 and 82 when they are not set.
- **`light`** — the light of the mirror, or several: lit, the fog is white. **`number`** — `[x, y, height]` in percent of the box, where the humidity is written;
  `false` for none.

**`custom:room-shower`**

- **`humidity`** — a sensor that answers within a minute. A shower begins when the humidity rises by **`rise`** percent (8) within ten minutes, and is over when it
  falls by **`fall`** percent (4) from its peak; the card looks back two hours, so it knows after a reload too. The minutes are approximate.
- **`when`** — a [condition](#conditions) instead, for example a flow meter. The humidity is then used only for the steam.
- **`from`**, **`to`** — the steam, as for the fog. **`head`** — `[x, y, width]` in percent of the box, where the water comes out.
- **`display`** — four `[x, y]` pairs in percent of the box, where the minutes are written. **`glow`** — the light where the water lands.

**`custom:room-toothbrush`**

- **`brushes`** — up to four: the state sensor of each, or `{ entity, name, color, pressure, active }`. The countdown runs from when a brush leaves its charger, since many
  report that better than the brushing itself; `active` is a list of states that count as brushing, when yours has other ones. With two in the hand, the last one counts.
- **`seconds`** — how long, 120 when it is not set. **`sectors`** — parts of the ring, 4 when it is not set. A brush left out of its charger disappears by itself.
- **`pressure`** of a brush — red while it is `high` or `on`. **`cup`** — `[x, y, radius]` in percent of the box: the cup that shines with it, also outside the box.

### Companion cards (above / below the image)

Stack full HA cards above or below the room image — handy on mobile where positioned overlays
get cramped. Per room. Each entry is a card config, or `{card, height, media}`.

```yaml
cards_below:
  - type: entities
    entities: [light.bedroom_ceiling, fan.bedroom]
  - card: { type: thermostat, entity: climate.bedroom }
    height: 180px
    media: portrait        # all | portrait | landscape (legacy mobile/desktop still map)
```

In the studio they are in the room's form (*Cards above / below the image*) — paste a card config
you built elsewhere.

---

## Light controls (sliders with lux ring)

A GUI-configurable strip of [`material-slider-card`](https://github.com/PRProd/lovelace-slider-button-card)
sliders rendered above the image, one per light or switch. Each slider's **border colour tracks
a lux sensor**: a smooth gradient interpolated in HSL between two colours you pick — dark for
low lux, bright for high lux. This replaces hand-written `card_mod` + Jinja templates; the ring
colour is computed in JS and pushed through the card's own CSS variables (no `card_mod`
dependency for the ring). Per room.

```yaml
light_controls:
  entities:
    - light.panel_bedroom_1
    - entity: light.panel_bedroom_2
      name: Middle            # optional per-slider name
    - light.panel_bedroom_3
  columns: 3                  # grid columns (default: number of lights)
  height: 20                  # px number, or "4vh" / "5%" of screen height, or {portrait, landscape}
  lux_sensor: sensor.kitchen_illuminance
  lux_max: 50                 # lux value that maps to the "bright" colour
  color_low: "#261a66"        # border colour at 0 lux (dark)
  color_high: "#f4c025"       # border colour at/above lux_max (bright)
  bg_off: "#000000"           # slider background while the light is off
```

`color_low` / `color_high` accept any CSS colour (`#hex`, `rgb(...)`, `hsl(...)`); the gradient
is interpolated in HSL so a blue→amber ramp travels through vivid hues rather than a muddy RGB
midpoint.

`height` accepts a plain number (px), a **viewport unit** (`4vh`, or `5%` of the screen height)
or a **per-profile** object (e.g. `{portrait: 20, landscape: 60}`) — a fixed px looks tiny on
desktop, so a `vh` value scales across screens (resolved to px at render). When a light is
**on**, `material-slider-card`'s `colorize` takes over the fill with the light's real colour and
brightness, so `bg_off` is only visible when the light is off. Non-light entities (switches) get
a toggle pill sharing the same lux ring instead of a brightness slider.

Requires the `material-slider-card` resource to be installed — unless you use the built-in pills
below. In the studio: the *Light controls* row in the outline, or the room's form.

### Built-in pills (`style: native`, v6.17.0)

```yaml
light_controls:
  style: native               # built-in pills instead of material-slider-card
  height: 2.5%                # same height key — the strip takes exactly the same space
  entities:
    - entity: light.panel_bedroom_1
      name: Levá
    - entity: light.ceiling
      icon: mdi:ceiling-light # optional; default bulb (lights) / power (switches)
```

A lit pill is filled in **the light's own colour**, as far as it is bright, with its name and brightness (`45 %`, or *Off* / *On* as Home
Assistant words it) and a border in the same colour. The border of an unlit pill keeps the **lux ring**, and `bg_off` is its background.

**Everything about a light is on its pill** *(8.24.0)*:

| Gesture | What it does |
|---|---|
| **Tap** | on / off |
| **Drag left / right** | brightness, from where it is now; all the way down turns the light off |
| **Drag up / down** | the warmth of the white: **up is colder, down is warmer**. A scale with the kelvins appears beside the finger. Both directions work in one drag. Only for a light that is on and can change its white |
| **Hold** | the light's own panel: white, colour, presets, effects, *Same for the others* |

The lamp follows while the finger moves, at most twice a second. Over an unlit pill a vertical swipe still scrolls the page. Switches have
the tap only, and hold opens more-info. Keyboard: Enter / Space on and off, ← → brightness, ↑ ↓ warmth, Shift + Enter the panel.

- **`hold: more-info`** opens Home Assistant's dialog instead, as before 8.24.0. **`warmth: false`** turns the up / down drag off, so that
  a swipe that starts on a lit pill scrolls the page.
- **`presets`** — the colours in the panel, kelvins or colours: `presets: [2700, 4000, "#ff8a5c"]`. Left out: nine ready ones. **+** in the panel
  adds the light's present colour.

When a pill with an icon gets narrower than ~120 px the name is hidden and only the icon and value remain. No external card needed — the
`material-slider-card` dependency disappears with this style.

### The whole room and moods (v8.24.0)

```yaml
light_controls:
  style: native
  all: { entity: light.living_room_group }   # or just `all: true`
  adaptive: switch.adaptive_lighting_home    # optional
  entities: [light.panel_1, light.panel_2, light.panel_3]
```

`all` puts a **bulb** at the start of the strip, with the same gestures for the whole room: tap switches everything, a drag dims all the lit
lights and keeps their ratio, up / down changes their warmth. With `entity` the tap switches that group in one command; without it the
strip's own lights. `name` and `icon` are optional.

![The panel of one light, and the moods of the room](../screenshots/light-control.webp)

**Hold on the bulb opens the moods.** Five are built in: *Full* (everything at 100 % and cold), *Cosy*, *Film*, *Night* and *Colours*. **Save** keeps
the present light as a mood of your own, **Undo** takes back the last changes one by one, **Automatic** hands the room back (below).
Moods and colours of your own are saved into this card on the dashboard, so every tablet and phone has them; saving needs an administrator
and a dashboard edited in the interface. Written by hand:

```yaml
  moods:
    - bright                       # bright | cozy | film | night | colors
    - name: Soldering
      lights:
        light.panel_1: { brightness: 100, kelvin: 6500 }
        light.panel_2: { brightness: 40, color: "#ff8a5c" }
        light.panel_3: "off"
```

The list replaces the built-in ones, so list those you want to keep. A light that is not in a mood stays as it is.

**Adaptive Lighting.** `adaptive` is the main switch of the [Adaptive Lighting](https://github.com/basnijholt/adaptive-lighting) integration. The card
does not change its settings. A tap only says *on*, so Adaptive Lighting chooses the brightness and the warmth, and the pill has a small
**A**. Whatever you set by a drag, a colour or a mood is yours until you switch the light off; when you switch it on again, it is automatic
again. *Automatic* in the panels gives it back at once. (This needs *Take over control* on in Adaptive Lighting, its default.)

![Room Card Studio — the room's light pills](../screenshots/studio-lights.webp)

*The light pills in Room Card Studio (*Around the image → Light pills*): three lights with their
names; *Look* holds the colours, *By the light in the room* the lux sensor that drives the border.*

---

## Light glow (light spill on the photo)

A **glow** is a soft pool of light blended onto the room photo. Its **colour comes from the light
itself** (`rgb_color`, or its colour temperature) and its **strength from the light's brightness**,
so a warm dimmed lamp paints a small warm pool and the same lamp at full cold white floods the
corner. Unlike an overlay, a glow needs no PNG — it is a CSS gradient, so you can place one on
every lamp in the room without preparing a single image.

Where a `brightness_model` dims or lifts the *whole* photo, glows are the local counterpart: the
picture stays dark, but the lamps in it light up.

```yaml
glows:
  - id: reading_lamp
    entity: light.bedroom_lamp
    top: 42%              # the CENTRE of the glow, not its corner
    left: 18%
    size: 26%             # diameter, % of card width (or px)
    intensity: 0.75       # opacity at full brightness
    falloff: soft         # soft | tight | wide
    color: auto           # auto = follow the light; or "#ffb46e" / "255,180,110" / "2700K"
    blend: screen         # screen | plus-lighter | soft-light | normal
    z_index: 2            # under the overlay PNGs; raise to spill light over them
```

| Key | Type | Default | Description |
|---|---|---|---|
| `id` | string | **required** | Unique id within the room |
| `entity` | string | — | Light or switch that drives the glow (any non-`off` state lights it) |
| `top` / `left` | string | `50%` | **Centre** of the glow — drag it straight onto the lamp in Edit mode |
| `size` | string | `25%` | Diameter (`%` of card width, or px) — used for both axes on a circle |
| `width` / `height` | string | `size` | Explicit box, for `ellipse` and `wash` |
| `shape` | string | `circle` | `circle` (lamp), `ellipse` (LED strip, window), `wash` (directional spill) |
| `angle` | number/string | `180deg` | `wash` only — the direction the light travels (`180deg` = downward) |
| `intensity` | number | `0.7` | Opacity at full brightness; scaled by `brightness / 255` |
| `falloff` | string | `soft` | `soft` (natural lamp), `tight` (small bright core), `wide` (faint room fill) |
| `color` | string | `auto` | `auto` follows the light; or `#rrggbb`, `#rgb`, `rgb(...)`, `r,g,b`, `2700K` |
| `fallback_color` | string | warm bulb | Used when `color: auto` and the light reports no colour at all |
| `blend` | string | `screen` | How the light mixes with the photo |
| `animation` | string | — | `flicker` (candle / fireplace) or `pulse` (slow breathing) |
| `animation_speed` | string | `3.1s`/`4s` | Cycle length for the animation |
| `min_brightness` | number | `0` | Below this raw brightness (0–255) the glow stays dark |
| `anchor` | string | `center` | `corner` makes `top`/`left` the top-left corner instead |
| `transition` | string | `0.6s ease` | Fade when the light turns on or off |
| `z_index` | number | `2` | Default sits under overlay PNGs (curtains, foreground furniture) |
| `group` / `visible` / `visible_template` / `fade` / `slide` | | | As on every other element |
| `portrait:` / `landscape:` | object | — | Per-profile overrides (position, size, intensity…) |

**Brightness and colour.** With `color: auto` the glow reads `rgb_color` first, then
`color_temp_kelvin` (or legacy mired `color_temp`), and falls back to a warm bulb when the light
reports neither — a plain `switch` therefore glows warm at full `intensity`. Opacity is
`intensity × brightness / 255`, so dimming the light dims the pool of light on the photo.

**Shapes.**

- `circle` — a lamp, a ceiling light, a candle. `size` sets the diameter.
- `ellipse` — an LED strip, a window, a TV. Set `width` and `height`.
- `wash` — a directional spill anchored on the edge the light comes *from*, fading on every side:
  under-cabinet LEDs, a wall washer, bias light behind a screen. `angle: 180deg` (default) comes
  from the top downward, `90deg` from the left, `0deg` from the bottom up.

**Layering.** `z_index: 2` puts the glow above the base photo but below overlay layers (which
start at 1 and are usually 1…n), so a foreground curtain PNG still covers the light. Raise
`z_index` above your overlays if you want the light to spill over them.

#### A room in the colour of its light

One large glow with `blend: color` gives the whole photo the colour of its light and leaves its brightness to `filter_conditions`:

```yaml
glows:
  - id: room_colour
    entity: light.living_room_group
    top: 6.5%              # the lamp on the photo
    left: 50.6%
    width: 500%
    height: 500%
    shape: ellipse
    blend: color
    intensity: 1.6         # above 1 a dimmed light still colours the room
    transition: 2s ease
```

With `intensity: 1` the colour fades as the light is dimmed, with 2.5 it is full from about 40 % of brightness. Overlay pictures with a higher
`z_index` than the glow keep their own colours (an oven that is lit inside, for example). The TV and the view from the window keep theirs.
Blinds and an empty projection screen are coloured with the room *(8.24.2)*, the film on the screen is not.

**Why no blur.** The soft edge comes entirely from gradient stops — the card never puts a CSS
`filter` on a blended layer, because stacking `filter` over `backdrop-filter`/`mix-blend-mode` is
the compositing combination that caused the v6.5.1 repaint bug on tablet WebViews.

In `nav.live` mini-rooms a glow always renders, like overlays and the filter engine — it is part
of how the room looks, not page furniture, so it is not one of the per-element `nav_mini` opt-ins.

In the [Studio](STUDIO.md) (Arrange) each glow gets a dashed box labelled with its id: drag it onto the lamp,
click it once and pull a round handle to resize (a circle stays round; an ellipse or wash gets
width, height and corner handles). Because `top`/`left` is the centre, resizing grows the glow
symmetrically. A glow stays visible even when its light is off, so you can place it at any time of
day.

---

## Camera background & weather effects

```yaml
type: custom:room-overlay-card
base_camera: camera.living_room      # base_image becomes optional
camera_refresh: 5                    # seconds (paused off-screen)
weather_overlay:
  entity: weather.home               # auto: rainy→rain, pouring→heavy rain,
                                     # snowy→snow, fog→fog, lightning-rainy→rain+flashes
  # effect: rain                     # manual: rain | rain-heavy | snow | snow-heavy | fog | lightning
  angle: 115deg                      # optional — tilt rain (wind)
  opacity: 0.45
```

---

## Conditional visibility

Every element (zone, icon, badge, label, gauge, blind, glow, overlay, embedded card, vacuum widget)
takes `visible:` — one [condition](#conditions), or a list of conditions that must all hold.
`visible_conditions:` is the same key under its older name.

```yaml
icons:
  - id: washer_done
    icon: mdi:washing-machine
    visible:
      - { entity: sensor.washer_state, state: done }
      - { entity: binary_sensor.someone_home, state: "on" }
```

## Template visibility

Any of them can instead be driven by a Jinja2 template (rendered live over WebSocket).
`visible_template` takes precedence over `visible` / `visible_conditions`:

```yaml
zones:
  - id: tv_zone
    visible_template: "{{ is_state('media_player.tv', 'on') and now().hour >= 18 }}"

badges:
  - id: power_chip
    icon: mdi:flash
    label_template: "{{ states('sensor.power') | round(0) }} W"
```

---

## Groups (pop-up control panels)

Bundle several elements under a named group and show/hide them together — e.g. a control panel
that appears when you tap an icon. Each element gets `group: <name>`; the `groups:` section
defines the panel's background/position and default visibility; actions (`toggle-group` /
`show-group` / `hide-group`) flip it.

```yaml
icons:
  - id: open_panel
    icon: mdi:tune
    top: 80%
    left: 90%
    tap_action: { action: toggle-group, group: controls }

groups:
  - id: controls
    visible: false
    style: { top: 60%, left: 60%, width: 38%, height: 35%, background: "rgba(0,0,0,0.6)", border_radius: 12px }

elements:
  - id: light_tile
    group: controls
    top: 62%
    left: 62%
    width: 34%
    height: 14%
    card: { type: tile, entity: light.bedroom }
```

---

## Sections & panels (cockpit tiles)

A section is a pop-up panel. It has one of three forms:

| Form | What it is | Keys |
|---|---|---|
| **A panel for one part of the home** | a wide panel made for it; the pictured guide is [PANELS.md](PANELS.md) | [`appliances`](#appliances-appliances), [`water`](#hot-water-and-the-boiler-water), [`air`](#dehumidifiers-air), [`cleaning`](#cleaning-cleaning), [`weather`](#weather-weather), [`computer`](#a-computer-computer), [`arrivals`](#arrivals-arrivals), [`charger`](#a-charger-charger) |
| **Tiles** | a side panel of status and control tiles, below | `tiles`, `source: auto`, or elements tagged with `section:` |
| **A card** | one Lovelace card, in the side panel or across the whole width | `card`, with [`wide: true`](#any-card-in-the-wide-panel-wide) |

![A side panel of tiles: the TVs, each showing what plays](../screenshots/sections.webp)

A panel of tiles is opened by tapping an icon (or any element with
`tap_action: { action: open-section, section: <id> }`). Unlike [groups](#groups-pop-up-control-panels),
which show/hide a fixed layout you position by hand, a section's panel body is a scrollable grid
of tiles built automatically from whichever elements across the whole card declare `section: <id>`
— or, for a fully custom body, from a single embedded card. Only one panel is open at a time, and
it closes on Escape, on tapping the backdrop, or when you switch rooms.

Declare the panel at the top level in `sections:`, then tag the elements that should appear in it
(on `zones`, `icons`, `elements` or `blinds` — not `badges`) with `section: <id>` and an optional
`tile:` block describing how that element's tile should look. Content with no natural room hotspot
can skip tagging an element entirely and be [declared straight on the section](#declared-tiles-tiles).

```yaml
sections:
  - id: appliances
    title: Appliances
    icon: mdi:washing-machine
    placement: sheet-right
    columns: 2

icons:
  - id: open_appliances
    icon: mdi:washing-machine
    top: 80%
    left: 90%
    tap_action: { action: open-section, section: appliances }

zones:
  - id: washer
    section: appliances
    tile:
      name: Washer
      entity: sensor.washer_program
      icon: mdi:washing-machine
      icon_animation: spin
      active_state: run
      tap_action: { action: navigate, navigation_path: /dashboard-home/utility }

icons:
  - id: dryer
    section: appliances
    tile:
      name: Dryer
      entity: switch.dryer
      icon: mdi:tumble-dryer
      active_state: "on"
```

### `sections:` (top level)

| Key | Type | Default | Example |
|---|---|---|---|
| `id` | string, required | — | `appliances` |
| `title` | string | `id` | `Appliances` |
| `icon` | string | — (no icon shown) | `mdi:washing-machine` |
| `placement` | `sheet-right` \| `sheet-bottom` \| `full` \| `dialog` | `sheet-right` | `dialog` |
| `placement_portrait` | `screen` \| `inline` | `screen` | `inline` — in the portrait profile (phones) a panel covers the whole screen; `inline` keeps it inside the card's image area (v6.24.1) |
| `size` | CSS length | `420px` (sheet-right) / `80%` (sheet-bottom) / `620px` (dialog); ignored by `full` | `340px` |
| `columns` | number | `2` (on screens under 640 px: `1` unless set explicitly) | `3` |
| `subtitle` | string | — (hidden) | `2 running` |
| `badge` | `auto` \| `none` | `auto` | `none` |
| `backdrop` | boolean | `true` | `false` |
| `visible_template` | Jinja template | — (always visible) | `"{{ is_state('alarm_control_panel.home','armed_away') }}"` |
| `source` | `auto` | — (collected tiles only) | `auto` |
| `domain` | `climate` \| `cover` \| `media_player` \| `vacuum` \| `fan` \| `light` \| `switch` | — | `climate` |
| `card` | Lovelace card config | — (use collected tiles instead) | `{ type: custom:electricity-panel-card }` |
| `wide` | boolean | `false` | `true` — the `card` across the whole width *(8.14.0)* |
| `appliances` / `water` / `air` / `cleaning` / `weather` / `computer` | object | — | the section is that [panel](PANELS.md); `columns`, `placement`, `size` and tiles do not apply to it |

`badge` shows, in the panel header, a count of tiles whose `state` currently equals their own
`active_state` (`auto`), or nothing at all (`none`) — it is never set to a fixed number.
`visible_template` hides the whole panel (and its launcher's effect) when the template is falsy;
it re-evaluates live, the same as any other `visible_template` in this card.

`card` switches the section from *collected* tiles to a single **embedded card** filling the whole
panel body — for a bespoke or third-party dashboard fragment (D12: the card is embedded, never
rendered through — this card does not read or reshape its internals). If the card's custom element
never registers, the panel shows a legible notice instead of staying blank.

A section can combine all three content sources at once. Resolution order in the panel body:
collected tiles first, then `source: auto` tiles for entities not already collected into this
section, then the embedded `card:` at the bottom.

### Auto tiles (`source: auto`)

For a domain-shaped bucket ("everything that's a `climate.*`") you don't want to tag entity by
entity, set `source: auto` and a `domain:`. Every entity in that domain gets its own tile, sorted
by friendly name, minus whatever is already collected into this section by a `section:` tag:

```yaml
sections:
  - id: heating
    title: Heating
    icon: mdi:radiator
    source: auto
    domain: climate
```

An auto tile always shows in icon mode — `tile.image`/`overlays` only exist for a tagged element,
since there is no element to hang a hand-authored photo off. Its icon defaults per domain
(`climate` → `mdi:thermostat`, `cover` → `mdi:window-shutter`, `media_player` → `mdi:cast`,
`vacuum` → `mdi:robot-vacuum`, `fan` → `mdi:fan`, `light` → `mdi:lightbulb`, `switch` →
`mdi:toggle-switch`) and its name from the entity's own `friendly_name`. The list is rebuilt
whenever the card re-renders (a room switch, a resize that flips the layout profile, …) — not on
every state tick, same performance rule as tile collection itself — so an entity Home Assistant
adds while the dashboard is already open appears at the next such render, not instantly.

### Declared tiles (`tiles:`)

Some section content has no natural home on a room's photo at all — a TV's status summary, a
projector-screen remote. Tagging an existing zone/icon just to carry a tile works, but inventing a
throwaway icon purely to hang the tag on is backwards. A section can own tiles directly instead,
with the exact same fields a tagged element's own `tile:` block takes (`name`, `entity`, `icon`,
`value`, `quick`, `tap_action`, `image`/`overlays`, …) — no room, no zone, no icon required:

```yaml
sections:
  - id: media
    title: Media
    icon: mdi:cast
    source: auto
    domain: media_player
    tiles:
      - id: tv_living_room        # optional — falls back to "<section id>_tile_<index>"
        name: Living room
        entity: media_player.tv_living_room
        icon: mdi:television
        value: "{{ state_attr('remote.tv_living_room','current_activity') }}"
        tap_action: { action: navigate, navigation_path: /dashboard/remote }
      - name: Screen
        icon: mdi:projector-screen
        quick:
          - name: Up
            icon: mdi:arrow-up-bold
            service: switch.turn_on
            target: { entity_id: switch.screen_up }
          - name: Down
            icon: mdi:arrow-down-bold
            service: switch.turn_on
            target: { entity_id: switch.screen_down }
```

Declared tiles combine with everything else a section can pull in ([COCKPIT_PLAN.md](archive/COCKPIT_PLAN.md) §4): the
resolution order is **declared → room-tagged collected → auto → embedded `card:`**. Declared comes
first because it is the most deliberate authoring — content the section owns outright, not
something happened to be tagged elsewhere.

**In the studio.** Select the section in the outline: its form holds the *Declared tiles* list
— add, reorder, duplicate and remove tiles, each with its fields, image, [aspect ratio](#image-tiles)
and overlays.

### Dehumidifiers (`air:`)

*(8.10.0)* A section with `air:` opens a wide panel instead of tiles: a card per room with its picture, the humidity, one sentence that
says what the dehumidifier does and why, and one button. Beside them is the quiet time.

```yaml
sections:
  - id: air
    title: Air
    icon: mdi:air-humidifier
    air:
      start_above: 60                 # what your automation uses — the card only shows it
      stop_below: 49
      window: binary_sensor.window_open
      quiet_from: input_datetime.quiet_from
      quiet_to: input_datetime.quiet_to
      hours: [1, 2, 4]
      rooms:
        - entity: humidifier.bedroom
          name: Bedroom
          humidity: sensor.bedroom_humidity
          power: sensor.bedroom_dehumidifier_power   # (8.27.0) what it draws, shown beside its state
          image: /local/dehumidifier.webp
          image_active: /local/dehumidifier-on.webp
          timer: timer.dry_bedroom
          quiet: switch.bedroom_quiet
          tank: binary_sensor.bedroom_tank_full
          filter: binary_sensor.bedroom_clean_filter
          filter_note: Hold Swing for 15 seconds, the light goes out.
          defrost: binary_sensor.bedroom_defrost
          fault: binary_sensor.bedroom_problem
```

Only `entity` is required. The low tariff comes from the overview's `tariff` row and `heating.tariff`.

**The card does not decide when to dry.** That is your automation's job; the panel explains it. There are two ways to start by hand:

- **Turn on** *(8.16.4)* — only switches the dehumidifier on. Your automation stops it when the air is dry, or when the high tariff or the
  quiet time comes. While the air is dry already, or in the high tariff or the quiet time, the automation would switch it off again at once,
  so the button is grey.
- **For a time** — starts the room's `timer` for the chosen hours and switches the dehumidifier on. For it to run in the high tariff, the
  automation has to leave a dehumidifier alone while its timer is `active`, and switch it off when the timer ends. Without `timer` there is
  only *Turn on*, always available.

**On the overview:** the row type [`dehumidifiers`](OVERVIEW.md#weather-and-status) and a [dock item](OVERVIEW.md#dock-items).

**Settings of a dehumidifier** *(8.11.0)*. The button beside them opens everything the device can do: its programs and the target
humidity come from the `humidifier` entity, the rest from `controls`:

```yaml
        - entity: humidifier.living_room
          dry_mode: continuous            # chosen for a time, or when the current program only cleans the air
          controls:
            - { entity: fan.living_room_dehumidifier, name: Speed }
            - { entity: switch.living_room_dehumidifier_sleep, name: Sleep }
            - lock.living_room_dehumidifier_child_lock
```

A `fan` becomes a button per speed, a `select` a button per option, a `number` a − and a +, a `switch` or a `lock` a switch. The panel
warns about a program that only cleans the air: the dehumidifier runs then, but does not dry.

### Hot water and the boiler (`water:`)

*(8.11.0)* A section with `water:` opens a wide panel instead of tiles: the water heater with its temperature over 24 hours and when it
was heating, and the boiler of the heating with what it used hour by hour. Either of them can be left out.

```yaml
sections:
  - id: water
    title: Water
    icon: mdi:water-boiler
    water:
      heater:
        entity: water_heater.boiler
        name: Water heater
        heating: binary_sensor.boiler_is_heating
        ready: sensor.boiler_ready_at          # a time; said only while it heats
        energy_today: sensor.boiler_energy_today
        errors: sensor.boiler_errors
        image: /local/boiler.webp
        image_active: /local/boiler-hot.webp
        boost: 53                              # the button "Heat to 53° now"
        rest: 40                               # what "Stop heating" sets
        until: tariff                          # an automation sets the target again when the tariff changes
        info:
          - name: This month
            value: "{{ states('sensor.boiler_energy_month') }} kWh"
        more: { action: navigate, navigation_path: /lovelace/boiler }
      boiler:
        name: Heating boiler
        power: sensor.heating_power
        energy_today: sensor.heating_energy_today
        energy: sensor.heating_energy_total     # a counter with long-term statistics
        image: /local/heating.webp
        image_active: /local/heating-on.webp
```

*Details* shows the water heater alone: its target, *Heat to 53° now* and *Stop heating*, what it used, and the rows of `info` — a row
whose template returns nothing is not shown. The boiler takes its state from [`heating`](FLOORPLAN.md) unless `active` names another
sensor, and says what the rooms are doing. `until: tariff` only changes what the panel says; the automation is yours.

In the dock the item runs while the water is heating and gets a dot when the heater reports an error.

### Appliances (`appliances:`)

*(8.12.0)* A section with `appliances:` opens a wide panel instead of tiles: a card per appliance with its state, and a time line while
one runs or waits. *Details* has its programs, the time line of the chosen one over the low and high tariff, and when to start it.

```yaml
sections:
  - id: appliances
    title: Appliances
    icon: mdi:washing-machine
    appliances:
      items:
        - id: washer                               # open-section can open it by this id
          name: Washer
          state: sensor.washer_operation_state     # the only key that is required
          power: switch.washer_power
          door: sensor.washer_door
          remote: binary_sensor.washer_remote_start
          image: /local/washer.webp
          image_active: /local/washer-on.webp
          image_open: /local/washer-open.webp      # while the door is open
          phase: sensor.washer_process_phase       # (8.32.0) with image_dry: another picture while it dries
          image_dry: /local/washer-dry.webp
          remaining: sensor.washer_time_left       # hours, minutes or a finish time
          progress: sensor.washer_progress         # %
          program: select.washer_program
          programs:
            - { name: Cotton 40°, option: cotton40, length: 181, heat: 60 }
            - name: Quick
              option: quick
              length: 30
              action: { action: perform-action, perform_action: script.washer_quick }
          modes: [now, cheap, all, time]
          start: script.washer_start
          cancel: script.washer_cancel
          planned: input_datetime.washer_planned_start
          info:
            - { name: Washes since cleaning, value: "{{ states('sensor.washer_cycles') }}" }
          controls:
            - { entity: select.washer_spin_speed, name: Spin }
          more: { action: navigate, navigation_path: /lovelace/washer }
        - { name: Oven, state: sensor.oven_state, remaining: sensor.oven_time_left }
```

**The programs.** `length` is how long a program takes and `heat` how many minutes from its start it still heats, both in minutes. Many
appliances tell neither before the start, so measure one wash. `option` is the value of `program`; a tap selects it, or runs `action`.
A program that differs only by another setting (a temperature, soaking) needs `active`, a condition for when it is the chosen one.
`note` replaces the word *measured*. While the appliance is off the programs can be looked at; the chosen one is set once it is on.

**When to start:**

- **now** — at once.
- **cheap** — as soon as the heating fits into the low tariff; the rest of the program may run in the high one.
- **all** — as soon as the whole program fits. When it does not fit within twelve hours, or is longer than any low tariff, it is not offered and *cheap* applies:
  the end of a program is mostly drying, which takes next to nothing.
- **time** — at a time you choose, by quarters of an hour.

The tariff comes from the overview's `tariff` row (`schedule`) and `heating.tariff`. Only today's schedule is known, so the panel says
when it takes tomorrow's from it.

**The card works out the time, your script starts the appliance.** `start` is a script and gets `minutes` (0 = at once),
`at` (`2026-12-25 15:20:00`) and `mode`. It can set the appliance's own delayed start, or switch it off and let an automation start it
at that time. `cancel` undoes it. For the panel to show what waits, `state` says `delayedstart` or `waiting` is a helper that is on,
and `planned` holds the time.

**An appliance that starts when its door closes:** set `autostart: true` and give `mode` an `input_select` with the modes (*Now*,
*Good value*, *All cheap*, or your own language). The panel writes the choice there, your automation reads it, and instead of a button the panel
says when it starts after you close the door.

In the dock the item runs while an appliance does, and gets a dot when one has finished or needs you.

### Cleaning (`cleaning:`)

*(8.13.0)* A section with `cleaning:` opens a wide panel instead of tiles: the rooms with when each was cleaned, what every vacuum will do
or is doing on one time line, and the vacuums. Once a section has it, the vacuums' row on the overview, the cleaning lens and the action
`cleaning` open this panel too.

```yaml
sections:
  - id: cleaning
    title: Cleaning
    icon: mdi:robot-vacuum
    cleaning:
      vacuums:
        - id: upstairs                             # open-section can open it by this id
          entity: sensor.robot_anyvac_map          # an AnyVac map sensor, or a vacuum entity
          name: Robot
          image: /local/robot.webp
          controls:
            - { entity: number.robot_volume, name: Volume }
      more: { action: navigate, navigation_path: /lovelace/vacuums }
```

`cleaning: {}` is enough: the rooms, the vacuums and the pass that is chosen first come from the [floor plan](FLOORPLAN.md)
(`floorplan.rooms`, `vacuums`, `clean_mode`, `clean_dashboard`), which this panel needs.

**With AnyVac** the panel shows its plan for the chosen rooms before the start: which vacuum takes which room, from when to when. While a job
runs, the same line shows what is done and what is left, and more rooms can join it. **With plain vacuum entities** the rooms are cleaned by their
Home Assistant area, without a plan.

*Details* of a vacuum has pause, the way to the dock and *Find it*; with AnyVac also the dock (emptying, washing, drying), the presets and
whether it vacuums or mops.

**The parts that wear** are found on the vacuum's device (Roborock's *time left* sensors) and the panel says when one is due. `parts` lists
your own instead:

```yaml
          parts:
            - { name: Main brush, entity: sensor.robot_brush_left, life: 300, reset: button.robot_reset_brush }
```

In the dock the item runs while a vacuum cleans, and gets a dot when one has an error or a part is due.

### Weather (`weather:`)

*(8.14.0)* A section with `weather:` opens a wide panel with the sky and the values now, the next 24 hours as a line with the rain under it,
and the coming days. The forecasts come from the weather entity and are read only while the panel is open.

```yaml
sections:
  - id: weather
    title: Weather
    weather:
      entity: weather.home
      days: 8
      text: "{{ states('sensor.written_forecast') }}"
      warning: "{{ states('sensor.weather_warning') if is_state('binary_sensor.weather_warning', 'on') }}"
      more: { action: navigate, navigation_path: /lovelace/weather }
```

`warning` stands on top while the template returns something. `info` adds rows under the values, as in the
[water panel](#hot-water-and-the-boiler-water). A day shows its rain from 0.2 mm and its gusts from 60 km/h.

To open it from the overview's weather, give that `tap_action: { action: open-section, section: weather }`.

### A computer (`computer:`)

*(8.16.0)* A section with `computer:` opens a wide panel for a computer: whether it runs and the button that starts it or shuts it down,
its load, what it used on each of the last 14 days, its screens and its disks. Every key can be left out.

```yaml
sections:
  - id: pc
    title: Computer
    computer:
      power: sensor.pc_plug_power        # a measuring plug…
      on_above: 50                       # …the computer runs above this many watts
      energy: sensor.pc_plug_energy      # a counter with long-term statistics
      turn_on: button.wake_on_lan_pc
      turn_off: button.pc_shutdown
      since: sensor.pc_lastboot
      load:
        - { entity: sensor.pc_cpuload, name: CPU }
        - { entity: sensor.pc_memoryusage, name: RAM }
      info:
        - { name: Clock, value: "{{ (states('sensor.pc_clock') | float(0) / 1000) | round(1) }} GHz" }
      screens_title: Plugs            # (8.27.0) the heading of the switches below (default: Screens)
      screens:
        - { entity: switch.monitor, name: Monitor, power: sensor.monitor_power }
      disks:
        - { entity: sensor.pc_storage_c, name: C }
      buttons:
        - { entity: button.pc_monitorsleep, name: Turn the screens off }
```

- `turn_on` and `turn_off` take a button, a script or a switch. Shutting down asks once more. After a press the panel says that the computer
  is starting or shutting down, and says so when nothing has happened for three minutes.
- Without `power` the computer runs while the sensors of `load` or the button of `turn_off` are available.
- `load`, `info`, `disks` and `buttons` show only while the computer runs and an agent in it (HASS.Agent, System Bridge…) reports them.
- `disks` reads the attributes of HASS.Agent, or a sensor of free space in % or in a size. A disk is marked at 10 % and at 5 % free.

### A charger (`charger:`)

*(8.33.0)* A section with `charger:` opens a wide panel for a plug with a meter that things are charged from: whether something charges, since
when and how much it took so far, the power over the last 24 hours with the hours the plug was off, and the energy of each of the last 14 days.

```yaml
sections:
  - id: charger
    title: Charger
    icon: mdi:power-plug
    charger:
      switch: switch.bedroom_charger
      power: sensor.bedroom_charger_power
      energy: sensor.bedroom_charger_energy
      until: tariff
```

- `power` — what the plug takes now; the day comes from its long-term statistics, so the sensor needs a `state_class`. `energy` — a counter in kWh.
- `switch` — the plug, with a button that turns it on or off. `above` — something charges above this many watts, 8 when it is not set.
- `until: tariff` — an automation of yours turns the plug on and off by the tariff. The panel then says when it does so next, from the
  `tariff` row of the [status](OVERVIEW.md#weather-and-status), and offers to charge now in the high tariff. The card itself switches nothing by the tariff.
- `name`, `icon`, `image`, `image_active` — how it is called and what is shown instead of the ring. `info` — more rows, like in the
  [water panel](#hot-water-and-the-boiler-water). `more` — an [action](#action-types) for a button.

### Arrivals (`arrivals:`)

*(8.31.0)* A section with `arrivals:` opens a wide panel for a door lock: who came last, when each of them was last seen, and the last unlocks
day by day, with how they were made.

```yaml
sections:
  - id: arrivals
    title: Arrivals
    icon: mdi:door
    arrivals:
      log:
        - { entity: event.front_door_card, how: card, who: { "10": Anna, "11": Peter } }
        - { entity: event.front_door_fingerprint, how: fingerprint, who: { "2": Anna } }
        - { entity: event.front_door_password, how: code }
        - { entity: event.front_door_bell, how: bell }
      lock: lock.front_door
      battery: sensor.front_door_battery
```

- `log` — the entities that report it, an entity alone or with more: event entities (Tuya, Aqara, Nuki, ZHA…), a `lock`, or a sensor that turns on.
  `how`: `card`, `fingerprint`, `code`, `temporary`, `app`, `key`, `face`, `unlock`, `bell` or `alarm`; worked out from the name when it is not set.
- `who` — names for the numbers the lock reports (the attribute `value`, `code_slot`, `user_id`, `user`, `card_id` or `changed_by`), or one name
  for the whole entity. Without it the list says *Card 10*, so this is also how to find out the numbers. *(8.32.0)*
  An administrator sets them in the panel itself, with the button *Names*.
- `count` — how many unlocks are listed, 10 when it is not set. `days` — how far back it looks, 14; never further than the recorder keeps
  (10 days unless you changed it).
- `lock` — only for a lock that reports whether it is locked. `battery` — a percentage, or a word such as `low`. `info` — more rows, like in the
  [water panel](#hot-water-and-the-boiler-water). `more` — an [action](#action-types) for a button.

### Any card in the wide panel (`wide:`)

*(8.14.0)* `wide: true` shows the `card` of a section across the whole width instead of in the narrow side panel:

```yaml
sections:
  - id: electricity
    title: Electricity
    wide: true
    card:
      type: custom:electricity-panel-card
```

The card is created when the panel opens and is gone when it closes.

### Per-element `section:` and `tile:`

Add these two keys to any `zones`, `icons`, `elements` or `blinds` entry (badges cannot be tagged).
`section: <id>` adds that element's tile to the named panel, in room-then-element declaration
order. `tile:` customises how the tile looks and behaves — every field is optional and falls back
to the tagged element itself:

| Key | Type | Default | Example |
|---|---|---|---|
| `name` | string | the element's `id` | `Washer` |
| `entity` | entity id | the element's own `entity` | `sensor.washer_program` |
| `icon` | string | the element's own `icon`, else `mdi:help-box` | `mdi:washing-machine` |
| `icon_animation` | `none` \| `spin` \| `pulse` \| `blink` | `none` | `spin` |
| `state` | string or Jinja template | the entity's live state | `"{{ states('sensor.washer_program') }}"` |
| `state_class` | `auto` \| `run` \| `done` \| `""` | `auto` | `done` |
| `active_state` | string or list (v6.16.0) | — (tile is never "active") | `run` · `[washing, drying]` |
| `value` | string or Jinja template | — (hidden) | `"{{ state_attr('sensor.washer_program','time_remaining') }}"` |
| `progress` | entity id (0–100) | — (no progress bar) | `sensor.washer_progress` |
| `progress_always` | bool | `false` — with `active_state` set, the bar shows only while the tile runs (v6.16.0) | `true` |
| `quick` | list of `{name, icon, service, data, target}` | — (no quick buttons) | see below |
| `tap_action` | action object | — (tile is not tappable) | `{ action: more-info }` |
| `hold_action` | action object | — (long-press is inert) | `{ action: more-info }` |
| `double_tap_action` | action object | — (double-tap is inert) | `{ action: toggle, entity: ... }` |
| `hold_delay` | ms | `500` | `800` |
| `image` | image URL | — (tile stays in icon mode) | `/local/pracka.webp` |
| `overlays` | list of tile overlays | — | see [Image tiles](#image-tiles) below |

**`hold_action`/`double_tap_action`/`hold_delay` (v6.12.0).** A tile now supports a long-press and
a double-tap action exactly like a room `zone`/`icon`/`label`/`gauge`/`vacuum_widget` does — same
hold-progress ring feedback, same `hold_delay` override, same `hold_feedback`/`hold_color` opt-outs
at the room level. Handy for a tile whose short tap navigates somewhere (e.g. a full vacuum
dashboard) while a long-press opens that entity's own more-info dialog instead of adding a second
tile just for that:

```yaml
tiles:
  - name: Kitchen
    entity: vacuum.s6_kitchen
    icon: mdi:robot-vacuum
    tap_action: { action: navigate, navigation_path: /dashboard-various/vacuum }
    hold_action: { action: more-info, entity: vacuum.s6_kitchen }
```

A tile gets the tappable cursor/keyboard-focus treatment as soon as it has *any* of
`tap_action`/`hold_action`/`double_tap_action`, not only `tap_action`.

A tile with no matching entity (or an entity missing from `hass.states`) renders dimmed with `—`
rather than going blank. The state line is the entity's state **as Home Assistant formats it**
(v6.16.0: *Washing*, *Docked*, *Open* — not `washing`, `docked`, `on`). `state_class: auto` colours
it in the active colour, and outlines the tile, only while it matches `active_state` ("running");
every other state stays neutral — before v6.16.0 any other known state turned green ("done"), which
made idle machines look like good news. Set `run`/`done`/`""` directly to override that
logic, or set `state`/`active_state` to a `{{ }}` template for full Jinja control (templates are
evaluated the same way as elsewhere in this card, and only refresh while the panel is open).

`quick` renders small round buttons on the tile that call a service directly, without opening the
entity's more-info dialog or navigating anywhere:

```yaml
tile:
  quick:
    - name: Pause
      icon: mdi:pause
      service: washer.pause
      target: { entity_id: sensor.washer_program }
```

On a plain icon tile, `quick` buttons stack in a vertical side-rail next to the icon/body. On an
[image tile](#image-tiles) (`tile.image` set) they lay out in a row below the body instead (v6.11.1)
— a vertical stack read wrong once the tile itself is a tall photo rather than a small icon circle.

### Image tiles

Setting `tile.image` switches a tile from the icon+state scheme to a device photo with its own
moving parts — D3's scheme (b), "the wow" of the cockpit feature. The tile becomes a tiny,
self-contained stage: its own base image plus absolutely-positioned `overlays`, reusing exactly
the same [overlay](#overlays) and [`transform:`](#moving-an-overlay--transform) engine a room's
own `overlays:` use — never a nested `room-overlay-card` (a tile is not a room).

```yaml
tile:
  name: Washer
  image: /local/pracka.webp          # the tile's own base photo
  overlays:
    - id: buben                      # just the drum, transparent elsewhere
      image: /local/pracka_buben.png
      transform:
        entity: sensor.pracka_stav
        origin: 50% 58%               # the drum's own centre, in % of the TILE image
        spin: { min_duration: 1.2s, max_duration: 3s }
```

Each entry in `overlays` accepts the same fields a room overlay does — `id`, `image`, `transition`,
`animation`, `conditions` (`opacity` / `filter`, including the `{condition, value}` list form),
`state_images`, and `transform` (`map` / `from`–`to` / `spin`, with `origin`, `perspective`,
`transition`) — with `origin` measured against the *tile's own* image, not the room photo. The one
room-overlay field that does not apply here is `group` (`groups` are a room-level pop-up concept —
D13 — and a tile has no room-level groups of its own to join).

Per D4, a tile image is never cropped out of the room photo — it is its own asset, drawn or
photographed separately, exactly like any other overlay PNG in this card.

The stage the image sits in defaults to a `4/3` box (`background-size: cover`, so a photo that
doesn't match gets cropped to fill it, not stretched). A widescreen device photo — a TV, a
monitor — needs a wider box or it loses its edges. Set `tile.image_ratio` to override it, as any
valid CSS `aspect-ratio` value:

```yaml
tile:
  name: Bedroom
  image: /local/tv-off.webp
  image_ratio: '16/9'   # v6.11.2 — overrides the 4/3 default stage for this tile only
```

Leave it unset for anything that already looks right at `4/3` (a washer's front panel, for
example) — this only changes tiles that opt in.

### Onboarding (studio)

- **Recipes.** **+ Add section** in the studio offers whole sections — Appliances, Cleaning
  (`source: auto` / `vacuum`), Media (`source: auto` / `media_player`), Heating (`climate`), Covers
  (`cover`), Electricity (`card: { type: custom:electricity-panel-card }`, offered only when that
  card is installed), or Weather (id/title/icon only).
- **Rooms from HA areas.** The studio's **Wizard** builds a card — or adds rooms to one — from Home
  Assistant's areas, with each area's devices and the sections that fit them. See
  [STUDIO.md → The wizard](STUDIO.md#the-wizard).

### Degradation rules

A section with nothing tagged into it (and no `card:`) shows an explanatory empty state instead of
a blank panel. An embedded `card:` whose custom element never registers shows a notice instead of
a blank panel. A tile whose entity is missing from `hass` shows as `unavailable` instead of going
blank. These match the same "never render a blank surface" rule the rest of this card follows for
missing entities elsewhere.

An image tile with no `image:` on a given overlay simply shows nothing for that layer (same as a
room overlay with no matching `state_images` entry) — it never throws or blanks the whole tile.

---

## Multi-room (one card = whole home)

Define your rooms and the card **builds the navigation menu for you automatically** — you don't
lay out a single button. From the `rooms:` list it generates a switcher in the style you pick
(`thumbnails`, `tabs`, `dots`, or `none`): the thumbnails are live, filtered copies of each room
(so a dimmed room looks dimmed in the menu too), and you can drop `{room}` chips on them to show
each room's temperature, humidity, etc. Position it top, bottom, a side rail on ultrawide, or let
it choose with `position: auto`.

```yaml
type: custom:room-overlay-card
aspect_ratio: "16/9"            # card-level keys are shared by all rooms
card_id: flat_main              # pairing key (editor/save matching)
room_entity:                    # string, or per-device mapping:
  default: sensor.phone_alice_area       # Bermuda area sensor / input_select
  by_user:                      # signed-in HA user (case-insensitive), on every device they use
    Alice: sensor.phone_alice_area
    Wall tablet: sensor.tablet_living_area   # a wall tablet with an account of its own
  by_browser:                   # one device, wins over by_user; the browser_mod ID changes when the app's data is cleared
    browser_mod_1a2b3c4d_5e6f7a8b: sensor.tablet_hall_area
follow_hold: 60                 # s — manual navigation outranks presence; with follow_mode: overview a pause after a touch,
                                # by default 5 on a phone and 10 in landscape. Also { portrait: …, landscape: … } (8.9.0)
follow_wait: { portrait: 5, landscape: 10 }   # 8.9.0, follow_mode: overview: s a new room has to last (these are the defaults)
follow_mode: always             # always | initial (only on load) | manual (button only) | overview (8.7.0: your room
                                # first on a phone's overview, the card never switches by itself)
room_state_entity: input_text.active_room   # card mirrors the active room here
url_sync: true                  # opt-in: keep the active room in the URL → #room=<id>
nav:
  style: thumbnails             # thumbnails | tabs | dots | none
  position: auto                # top | bottom | left | right | auto
  auto_breakpoint: 1100         # auto: side rail above this card width (ultrawide)
  height: 64px
  live: composite               # thumbnails become MINI-ROOMS: base + active overlays + filters
  chips:                        # {room} → room id; per-room `chips:` overrides
    - { entity: sensor.{room}_temperature, decimals: 1, suffix: "°" }
  dim_inactive: true            # v6.16.0 default: the other rooms' thumbnails are slightly dimmed
  rows: { portrait: 2 }         # v6.25.0: thumbnails in a grid of N rows (6 rooms → 3 + 3)
  cards_position: side          # v6.25.0: nav.cards beside the grid (all rows tall) | below
rooms:
  - id: livingroom
    name: Living room
    icon: mdi:sofa              # only shown when nav style = tabs
    base_image: /local/livingroom.webp
    area_match: [Living room]   # states of room_entity mapping here
    zones:
      - id: door_bedroom        # a door as a portal to another room
        top: "30%"
        left: "70%"
        width: "10%"
        height: "40%"
        tap_action: { action: switch-room, room: bedroom }
  - id: bedroom
    name: Bedroom
    base_image: /local/bedroom.webp
    area_match: [Bedroom, Ložnice]
```

With **`nav.live: composite`** every thumbnail becomes a **live mini-room**: it stacks the
room's currently *active* overlay images (lit lamps, open windows, …) over its base image,
applies the room's conditional base image and its `filter_conditions` / `brightness_model`
filter — so the menu really is a scaled-down copy of each room's current look, updating live.
It's pure CSS background compositing (no extra card instances or subscriptions), with two
approximations: an overlay shows whenever its opacity resolves above 0, and grouped (pop-up
panel) or `visible_template`-driven overlays are skipped.

With **`nav.live: full`** every thumbnail becomes a real, independent, non-interactive copy of
the room — gauges, labels, icons, badges, blinds, embedded cards, everything, not just image
layers. Each mini renders at a fixed reference width (`nav.mini.width_ref`) and is scaled down as
a whole, so fonts/icons/gauge strokes keep the exact same proportions as the full-size card, just
smaller. It shows everything unconditionally — there's no per-element filtering (that's what
`custom` is for, below). Configurable in the studio (the **Navigation** row under *Card* in the
outline → *live*, *mini*) or directly in YAML:

```yaml
nav:
  style: thumbnails
  live: full
  mini:
    templates: false     # opt-in — label/colour templates cost a WS subscription per mini
    camera_refresh: 30    # seconds, clamped >= 30 regardless of the room's own setting
    width_ref: 480         # px — reference width each mini renders at before scaling down
```

Templates and camera streams are extra per-instance subscriptions, so they default off. This is
heavier than `composite` (real DOM trees + scaled compositing layers, one per room) — test on
your actual tablet before enabling on more than a couple of rooms.

"Everything unconditionally" can still be too much for one specific element — a room's own
launcher icons for its section panels, say, cramped and unreadable at thumbnail scale even though
everything else in the mini looks fine. Since v6.15.0, `nav_mini: false` on any gauge, label,
icon, badge, blind, or embedded card hides just that one element from its own room's `full` mini,
without giving up `full` for the room or the card as a whole:

```yaml
icons:
  - id: open_media
    tap_action: { action: open-section, section: media }
    nav_mini: false   # keep this launcher icon out of the (already-full) mini thumbnail
```

Each element's form has `nav_mini`; with `live: full` setting it to false hides that element from
the mini — leaving it unset keeps `full`'s normal everything-shows behaviour. This is the mirror image of `custom`'s checkbox below: `full` starts
from everything and opts individual elements *out*, `custom` starts from nothing and opts them
*in* — same field, same checkbox, opposite default and opposite meaning depending on the active
tier.

With **`nav.live: custom`** every mini uses that exact same real-instance mechanism, but instead
of showing everything, it starts **empty** — only elements you opt in appear. Add
`nav_mini: true` to any gauge, label, icon, badge, blind, or embedded card to include it, and
`weather_nav_mini: true` (top-level or per room) for the weather overlay:

```yaml
nav:
  style: thumbnails
  live: custom
gauges:
  - id: temp_gauge
    entity: sensor.bedroom_temp
    nav_mini: true   # shows in the mini; omit (or, under custom, set false) to hide it there
weather_nav_mini: true
```

Each element's form has `nav_mini` (and the room's form `weather_nav_mini`) for `live: custom`. Useful when a room is too busy to look good
shrunk down in full, or one specific embedded card doesn't belong at thumbnail scale. Note that
the same `nav_mini` field means the opposite thing depending on the active tier (see `full` above,
v6.15.0): opt-in under `custom`, opt-out under `full`.

### Back to the overview after a while (v8.5.0)

```yaml
idle_return: { landscape: 300 }   # seconds without a touch, the pointer or a key; or one number for both
idle_room: living_room            # optional; without it the overview page, else the first room
```

For a wall tablet: the card goes back and closes the panels left open. A profile that is not named stays
where it is. When the screen was off for longer, the overview is there as soon as it wakes. At least 10
seconds. It rests while the dashboard is edited, while the studio is open, and when the card follows presence
(`follow_mode: always`). Dialogs of Home Assistant and popups stay open.

### Thumbnail rows and the strip cards (v6.25.0)

With many rooms the strip runs out of width — on a phone six thumbnails in one row are tiny, and
a card in the strip (an alert ticker, say) gets squeezed. `nav.rows` splits the thumbnails into a
grid, and `nav.cards_position` decides where the `nav.cards` go:

```yaml
nav:
  style: thumbnails
  mobile_height: 48px           # height of ONE row on portrait (nav.height on landscape)
  rows: { portrait: 2 }         # 6 rooms → 3 + 3 on the phone; landscape keeps one row
  cards_position: side          # side | below
  cards:
    - card: { type: custom:alert-ticker-card, ... }
      width: 45%                # optional — fixes the card's share of the strip
```

| Key | Values | Default | Meaning |
|---|---|---|---|
| `rows` | `1`–`6`, or `{portrait, landscape}` | `1` | Rows of thumbnails; columns = rooms ÷ rows, rounded up |
| `cards_position` | `side` \| `below`, or `{portrait, landscape}` | below on portrait, beside on landscape (as before) | `side`: the cards sit next to the grid and are as tall as all its rows. `below`: the cards get their own row under the grid, `nav.height` tall |

- Each row is `mobile_height` tall on portrait (default `48px`) and `height` tall on landscape —
  two rows on a phone take `2 × 48px + 6px`.
- On portrait (and with `width: auto`) the columns share the width evenly; on landscape each
  column keeps the usual item width (`width`, or `height` × the image aspect) and the strip
  scrolls if it runs out of room.
- A profile left out of the `{portrait, landscape}` form gets the default — `rows: {portrait: 2}`
  leaves the landscape strip exactly as it was.
- Only `style: thumbnails` in a horizontal strip; a `left`/`right` side rail ignores both keys.
- In the studio: the **Navigation** row under *Card* in the outline → *rows*, *cards position*.

### The state of the home in the strip

![A room with the strip above it: the pages as live thumbnails and the state of the home](../screenshots/room.webp)

`nav.status` (8.6.0) puts one tile at the end of the strip. It shows the main row of the overview's
[status rows](OVERVIEW.md) and how many others have something to say (`+3`; red when one of them needs
attention). Where the strip leaves more room it shows some of those rows as well, and the number for the rest. A tap opens a side panel with all of them, each with its own tap and hold; on a phone the panel covers
the screen. A hold on the tile runs the main row's `hold_action`.

```yaml
nav:
  status: true                  # or { main: heating }
```

| Key | Default | Meaning |
|---|---|---|
| `main` | `tariff` | The row the tile shows: a row `type`, or the `entity` of a row. When the overview has no such row, its first one |

- The rows are the overview's own (`overview.status.rows`), written once. Without them there is no tile.
- A heater that is called and does not heat takes the main row's place.
- In a grid with a free cell (seven rooms in two rows on a phone) the tile takes that cell, otherwise the rest of
  the strip or a row under it.

**Pages as pictures (8.6.0).** The overview's thumbnail shows its own weather (`overview.weather`): the sky now
and the temperature outside. `overview.background` still wins, and without weather it is the icon. A floor plan
page that has a `base_image` (and `overlays`, `glows`…) shows that picture in the strip as a room does, and
can be a tile of the overview when `overview.grid.rooms` names it. The page itself still draws the plan.

**Live minis fill narrow thumbnails (v6.25.0).** A `full`/`custom` mini is scaled to the
thumbnail's width; when the thumbnail is taller than that (narrow columns of a `rows` grid, the
phone strip) it is now scaled to the height instead and centred, rather than leaving an empty band
under the room.

**Sharper thumbnails (v6.25.0).** A thumbnail draws the room photo and its overlays ~10× smaller
than the files. The browser's fast scaler turns fine regular detail — underfloor-heating pipes,
blind slats, tiles — into false diagonal patterns (moiré). Live minis (`full`/`custom`) and
`composite` thumbnails now draw each image from a copy resampled once with a high-quality filter
to the size it is really shown at (cached per image and size, two at a time in the background; the
original shows until the copy is ready). The full-size room always uses the original file. No
configuration; if the browser can't do it (or the image can't be fetched), the original is used.

Switching works several ways: nav thumbnails/tabs, the **follow button** (crosshair that lights
up when you're away from your presence room; `{action: follow-room}`), **finger-attached swipe**
(the room follows your finger; release past 25 % or fling to commit), **mouse-wheel** on desktop
(`nav.wheel: horizontal | vertical | both`; a touchpad swipe moves exactly one room and never
turns into the browser's Back swipe), the `switch-room` / `next-room` / `prev-room`
actions, and automatic **presence follow** via `room_entity`. With **`url_sync: true`** the
active room is written to the page URL as `#room=<id>` (set `url_sync: <key>` for a custom hash
key), so rooms become **bookmarkable and shareable** — opening a `#room=bedroom` link jumps
straight there, and browser back/forward navigates rooms. Updates, templates and camera refresh
run only for the active room. Top-level room-scoped keys act as defaults for every room. Without
`rooms:` the card behaves as a single room; **+ Room** in the studio's outline turns it into a
card with rooms, and ↑ ↓ on a room's row **reorder rooms**.

---

## Overview page (v6.30.0)

One room in `rooms:` can be an **overview page**: every other room as a live tile with the one you are in on top, the
weather, the rows that say what the home is doing, and launchers with the pictures of your devices. Tap a tile and
that room opens. Its guide is **[docs/OVERVIEW.md](OVERVIEW.md)**; every key is in the [reference](REFERENCE.md#t-overview).

![The overview page on a wall tablet](../screenshots/overview.webp)

```yaml
rooms:
  - id: overview
    name: Overview
    icon: mdi:view-dashboard
    overview:
      weather: { entity: weather.home }
      status: { rows: [heating, hot_water, vacuums] }
      grid: { photo: whole, live: full }
  - id: living
    name: Living room
    base_image: /local/living.webp
```

---

## Floor plan page (v6.47.0)

A room with a `floorplan:` block is a page that draws the home as a vector plan — rooms, walls,
doors and (v6.49.0) windows with their sensors and blinds, each room's lights, floor heating,
temperature and humidity, and (v6.48.0) who is where, what plays, the vacuum, running appliances
and any entity as a marker — in one of seven themes. Tap a
room to open it (zoom), hold it to toggle its lights. The plan is imported from a vacuum map with
**AnyVac** or drawn / traced in Room Card Studio. Every key, the themes and the import:
**[docs/FLOORPLAN.md](FLOORPLAN.md)**.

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
          lights: light.bedroom
          climate: climate.bedroom
          media: media_player.bedroom_tv
      openings:
        - {type: door, at: [11.9, 2.1]}
      presence: [sensor.alice_area]
      items:
        - {entity: light.desk_lamp, at: [13.1, 1.2]}
```

## Theming (design tokens, v6.16.0)

Every floating element — chips, launcher icons, tile states, the panel badge — reads its colours
from a small set of CSS custom properties. Set them in your HA theme (or with card-mod) to restyle
the card without touching its config:

| Variable | Default | Used for |
|---|---|---|
| `--roc-active` | `#ffb35c` | "running / on / heating": launcher ring + badge, running tile state and outline, panel count badge |
| `--roc-cold` | `#6cb8ff` | reserved for below-range values |
| `--roc-alert` | `#ff7a6e` | reserved for above-range values and errors |
| `--roc-text` | `#f2f3f5` | text over the photo (chips) |
| `--roc-text-2` | `#9aa3ad` | muted text — a chip whose sensor is unavailable |
| `--roc-chip-bg` | `rgba(10,12,15,.55)` | default background of nav thumbnail chips |
| `--roc-surface` / `--roc-border` | `rgba(20,22,26,.85)` / `rgba(255,255,255,.08)` | reserved for floating panels |

A chip's own `background`, `border_radius`, `padding` and `color_gradient` keys still win over the
defaults. Tip: give the normal range of a `color_gradient` a neutral colour (e.g. `#f2f3f5`) and
only the out-of-range ends a real colour — the eye then goes straight to what's unusual.

---

## Complete example

```yaml
type: custom:room-overlay-card
base_image: /local/images/bedroom.webp
aspect_ratio: { portrait: 4/3, landscape: 16/9 }
border_radius: "12px"

filter_conditions:
  - condition: { entity: binary_sensor.night_mode, state: "on" }
    filter: brightness(0.25) saturate(0.1) sepia(0.3)
  - filter: brightness(1.0)

overlays:
  - id: ceiling_light
    image: /local/images/bedroom_ceiling_on.png
    transition: "1.5s ease"
    conditions:
      opacity:
        - condition: { entity: light.bedroom_ceiling, state: "on" }
          value: 1
        - value: 0

gauges:
  - id: temp_gauge
    entity: sensor.bedroom_temperature
    top: "5%"
    left: "2%"
    width: "5%"
    height: "35%"
    min: 16
    max: 30
    color_gradient:
      - { value: 16, color: "#2196F3" }
      - { value: 22, color: "#4CAF50" }
      - { value: 30, color: "#FF5722" }

zones:
  - id: ceiling_switch
    top: "55%"
    left: "8%"
    width: "18%"
    height: "20%"
    tap_action: { action: toggle, entity: light.bedroom_ceiling }
    hold_action: { action: more-info, entity: light.bedroom_ceiling }

badges:
  - id: humidity
    position: bottom-left
    icon: mdi:water-percent
    label_template: "{{ states('sensor.bedroom_humidity') | round(0) }} %"
    tap_action: { action: more-info, entity: sensor.bedroom_humidity }
```

See **[PRESETS.md](../PRESETS.md)** for a gallery of copy-paste recipes (day/night filters,
weather moods, dimmer zones, door portals, Bermuda presence multiroom…).

---

## Positioning tips

All `top`, `left`, `width`, `height` values are percentage strings relative to the card. Open the
**[Studio](STUDIO.md)** to position by eye: click an element to select it, drag to
move (snaps to a 0.5 % grid and to the edges and centres of other elements, Alt = free), drag
handles to resize, arrow keys to nudge, or *Add* a new element by clicking or drawing on the image.
The canvas bar shows which layout profile the frame produces.
