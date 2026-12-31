# Overview page

[← Back to README](../README.md) · [Panels](PANELS.md) · [Configuration](CONFIGURATION.md) · [Reference](REFERENCE.md#t-overview) · [Floor plan](FLOORPLAN.md) · [Room Card Studio](STUDIO.md)

One room in `rooms:` can be an **overview page**: every other room as a live tile, with the weather and the state of
the home beside them. Tap a tile and that room opens in its normal view.

![The overview on a wall tablet: weather, a task, the rows of the home and the launchers on the left, the rooms on the right](../screenshots/overview.webp)

| | |
|---|---|
| ![The overview on a tablet held upright](../screenshots/overview-tablet.webp) | ![The overview on a phone](../screenshots/phone.webp) |

```
landscape                                    portrait
┌ weather ────┐ ┌──────────────────────────┐  ┌ weather ───┐┌ state +2 ┐
├ a task ─────┤ │ the room you are in      │  ├ heating, with a picture ┤
├ rows of     │ │                          │  │ the room you are in     │
│ the home    │ └──────────────────────────┘  ├───────────┬┴────────────┤
│             │ ┌───────┐┌───────┐┌────────┐  │ room      │ room        │
├ launchers ──┤ │ room  ││ room  ││ room   │  ├───────────┴─────────────┤
└─────────────┘ └───────┘└───────┘└────────┘  └ launchers ──────────────┘
```

- It is **a page, not a mode**: an ordinary entry in `rooms:` with an `overview:` block. Put it first if you want the
  card to open on it. Swipe, wheel, `next-room` / `prev-room`, `url_sync` (`#room=overview`) and the editor's room picker
  treat it like any room.
- **Every part is optional.** Leave one out and the others take its place.
- The page shows **no room strip**; the tiles are the navigation. The other rooms show it in their strip, unless it has
  `nav_hidden: true`. With [`idle_return`](CONFIGURATION.md#back-to-the-overview-after-a-while-v850) the card goes back to it by itself.
- **An overview from before 8.4.0** (cards in the side columns, a header, cropped photos) works as it did. *Use the new
  overview* in the studio turns it into the page in the picture; its cards stay where they are until you remove them.
- A card without an overview is not affected by any of this.

Every key of `overview:`, `overview_tile:` and their parts is in the [generated reference](REFERENCE.md#t-overview).

- [The page in the picture](#the-page-in-the-picture) · [Room tiles](#room-tiles) · [Whole photos](#whole-photos) · [Weather and status](#weather-and-status) · [Dock items](#dock-items) · [Charts](#charts-in-the-rows)
- [Your room first](#your-room-first-and-pages-a-phone-does-not-need) · [Cross-room signals](#cross-room-signals-v6480) · [Phones](#phones) · [The zoom](#the-zoom)
- [A header, side cards and every key](#everything)

## Minimal

```yaml
rooms:
  - id: overview
    name: Overview
    icon: mdi:view-dashboard
    overview: true          # just the room grid
  - id: bedroom
    …
```

## The page in the picture

```yaml
rooms:
  - id: overview
    name: Overview
    icon: mdi:view-dashboard
    overview:
      transition: fade
      weather:
        entity: weather.home
        forecast: 4
        tap_action: { action: open-section, section: weather }
      status:
        rows:
          - { type: dehumidifiers, task: true }          # what needs you, in a card of its own
          - type: tariff
            low_ends: sensor.high_tariff_starts
            high_ends: sensor.low_tariff_starts
            schedule: binary_sensor.low_tariff
            chart: true
          - type: appliances
            show: active
            chart: true
            entities:
              - entity: sensor.dishwasher_state
                name: Dishwasher
                active_state: run
                remaining: sensor.dishwasher_time_left
                progress: sensor.dishwasher_progress
          - { type: heating, picture: floorplan }
          - { type: hot_water, entity: water_heater.boiler, active_entity: binary_sensor.water_is_heating, chart: true }
          - { type: vacuums, chart: true }
      grid: { live: full, photo: whole, labels: under }
      dock:
        place: side
        items:
          - { lens: heating, image: /local/heater.webp, image_active: /local/heater-on.webp }
          - { section: water, image: /local/boiler.webp, image_active: /local/boiler-on.webp }
          - { section: air, image: /local/dehumidifier.webp, image_active: /local/dehumidifier-on.webp }
          - { section: appliances, image: /local/washer.webp, image_active: /local/washer-on.webp }
follow_mode: overview                                    # the room you are in is the large one
room_entity: sensor.phone_area
```

The panels it opens are [sections](PANELS.md#how-a-panel-is-made). The complete card behind the picture is the demo's
[`config.json`](../demo/config.json).

## Everything

The other parts a page can have: a header, columns of your own cards, a plain dock. They can stand beside the parts above.

```yaml
rooms:
  - id: overview
    name: Overview
    icon: mdi:view-dashboard          # its thumbnail in the other rooms' strip
    # nav_hidden: true                # keep it out of that strip
    overview:
      background: /local/overview_bg.webp
      transition: zoom                # zoom (default) | fade | none
      transition_duration: 450        # ms (or "0.45s")
      gap: 12px                       # between regions (and the default for the grid)
      padding: 12px                   # around the whole page

      header:                         # the top bar
        height: auto                  # or a length — cards then fill it
        items:                        # left → right
          - pill:
              entity: sensor.dhw_temperature
              icon: mdi:water-boiler
              prefix: "DHW "
          - pill:
              template: "{{ states('sensor.name_day') }}"
              icon: mdi:cake-variant
          - nav_cards: true           # the same cards as nav.cards (e.g. your alert ticker)
            width: 45%
          - card: { type: custom:mushroom-chips-card, chips: [ … ] }
            media: landscape          # landscape | portrait — show on one profile only

      left:                           # a column of cards (clock, weather, calendar…)
        width: 28%                    # landscape width
        portrait: top                 # top (default) | bottom | hidden — where it goes on phones
        cards:                        # card | {card, height, media}
          - card: { type: custom:atmo-weather-card, entity: weather.home }
            media: landscape
          - card: { type: custom:atmo-weather-card, entity: weather.home, compact: true }
            media: portrait
          - card: { type: calendar, entities: [calendar.family] }
            media: landscape
      right: { … }                    # same keys as left

      grid:
        rooms: [bedroom, kitchen, living]   # default: every room in config order
        columns: { landscape: 3, portrait: 2 }
        style:   { landscape: card, portrait: row }   # card = photo tile, row = list row
        live: inherit                 # inherit | full | custom | composite | off
        width_ref: auto               # live tiles: render at the tile's own width (default)
        chips_max: { landscape: 4, portrait: 3 }
        info: true                    # the rooms' thumbnail chips (temperature, humidity…)
        names: true                   # v6.31.0: false hides the room names on the tiles
        gap: 12px
        # fill: false                 # landscape photo tiles stop stretching to the height
        # min_height: 110px           # smallest row before the grid scrolls (landscape)
        # aspect_ratio: 4/3           # photo tile shape where tiles don't fill (portrait)

      dock:                           # section launchers
        lenses: [heating, cleaning]   # 7.9.0: the floor plan's panels, before the sections
        sections: [heating, media]    # default: every section, in order
        size: 24px                    # icon size
```

| Key | Default | Meaning |
|---|---|---|
| `overview` | — | `true` or an object — this room is an overview page |
| `nav_hidden` | `false` | (room key) keep the overview page out of the other rooms' strip |
| `hide` | — | *(8.7.0)* (room key) `portrait`, `landscape` or `always`: leave the page out, see [below](#your-room-first-and-pages-a-phone-does-not-need) |
| `background` | — | image behind the page |
| `transition` | `zoom` | tile ↔ room: `zoom`, `fade` or `none`; reduced-motion users get a short fade |
| `transition_duration` | `450` | ms |
| `gap` / `padding` | `12px` | spacing between / around the regions |
| `header.items[]` | — | `pill:`, `nav_cards: true` or `card:` (or a plain card config); each with optional `width` and `media` |
| `header.height` | `auto` | a fixed height makes the cards fill it |
| `left` / `right` | — | `width` (landscape), `portrait: top \| bottom \| hidden`, `cards:` |
| `grid.rooms` | all | room ids, in display order — independent of the nav strip, which follows `rooms:` |
| `grid.columns` | 3 / 2 | per profile; `row` style is always one column |
| `grid.style` | `card` | `card` (photo tile) or `row` (list row), per profile |
| `grid.live` | `inherit` | tile picture tier — `inherit` follows `nav.live`; `row` tiles default to `composite` |
| `grid.width_ref` | `auto` | reference width of a live tile mini (px), `auto` = the tile's own width |
| `grid.chips_max` | 4 / 3 | state chips per tile, per profile (3 keeps a 44 px touch target on a phone). Where your room has the big place of its own ([follow me](#your-room-first-and-pages-a-phone-does-not-need)) it is 3 on both, and that room shows all of its chips, up to 8 *(8.9.0)* |
| `grid.info` | `true` | show `nav.chips` / the room's `chips:` on its tile |
| `grid.names` | `true` | `false` hides the room names on the tiles (v6.31.0) |
| `dock.lenses` | — | *(7.9.0)* the floor plan's panels as dock buttons, before the sections: `heating` (the [house panel](HEATING.md#the-house-panel)), `cleaning`, `lights` |
| `dock.sections` | all | section ids, in order |
| `dock.size` | `24px` | launcher icon size |
| `dock.labels` | `false` | *(8.4.0)* the name under every launcher |
| `dock.place` | `bottom` | *(8.4.0)* `side`: on a wide screen at the end of the left column |
| `grid.photo` | `crop` | *(8.4.0)* `whole`: no photo is cropped, see [Whole photos](#whole-photos) |
| `grid.labels` | `under` | *(8.4.0)* with whole photos: `under` the photo or `over` it, also `{portrait, landscape}` |
| `weather` / `status` | — | *(8.4.0)* see [Weather and status](#weather-and-status) |

**The floor plan's panels in the dock** *(7.9.0)*. `dock.lenses` puts the panels that the floor
plan's lens buttons open into the overview's dock, so they are one tap away without going to the
plan: **heating** opens the [house panel](HEATING.md#the-house-panel) (house mode, heater, hot water,
tariff, every room → its controller), **cleaning** the [cleaning panel](FLOORPLAN.md#lenses)
(vacuums, mode, the rooms to queue, AnyVac's plan, the running job), **lights** every room's lights.
*(8.3.0)* When the heater is called but does not heat, a red strip with a button appears above
everything on the page — with or without the heating button in the dock ([the heater
guard](HEATING.md#the-heater-guard)); it goes when the heater heats again.
The buttons carry the same badges as on the plan (heating rooms, `!`, `II`, `VT`; vacuums cleaning or
rooms queued; rooms lit). A button shows only when its panel has something: heating a thermostat (a
plan room's `climate` or `heating.rooms`), cleaning and lights a floor plan page with vacuums /
lights. The panels work with the card's first floor plan page. The floor plan's own dock ignores
`lenses` — it has its lens buttons. The same panels open from any tap action:
`{action: heating, view: house}`, `{action: cleaning}`, `{action: lights, view: house}`.

**Pill keys.** `entity` (+ `attribute`), or `template:` (Jinja, live); `icon`, `prefix`, `suffix`,
`decimals`, `format` — the same value formatter as labels and nav chips, so `47.4` with a `°C`
unit shows as HA shows it. `color`, `text` (static), `tap_action` (default: more-info of the
entity), `hold_action`, `double_tap_action`.

## Room tiles

Each other room becomes a tile: its picture, its name, its info chips and up to `chips_max`
**state chips**. Tap the tile → the room opens. Chips act on their own and never open the room.

```yaml
rooms:
  - id: bedroom
    overview_tile:
      name: Bedroom                # default: the room's name
      show_name: false             # v6.31.0: hide (or with true: show) the name on this tile, whatever grid.names says
      hidden: false                # leave the room out of the grid
      focus: 50% 40%               # which part of the photo the tile shows (like object-position)
      chips: auto                  # auto (default) | none | a list:
      # chips:
      #   - light.bedroom_ceiling            # tap toggles (light, switch, fan, a window cover…)
      #   - entity: media_player.bedroom_tv  # tap = more-info for anything else
      #     icon: mdi:television
      #   - entity: climate.bedroom
      #     active_state: [heat, cool]       # when the chip lights up
      #     tap_action: { action: navigate, navigation_path: /lovelace/heating }
      # hold_action: …             # long-press on the tile body (optional)
```

**Automatic chips** — what the room already has:

1. **Lights** — one chip for all `light_controls` lights and switches: lit while any is on; tap
   turns them all off (any on) or all on.
2. **Blinds** — one chip per blind with a cover `control:`; lit while not closed; tap toggles.
3. **Media** — one chip per `media_player` mentioned anywhere in the room; lit while playing;
   tap opens more-info (never switches a TV off by accident).

A chip lights up for any state except `off`, `closed`, `idle`, `standby`, `paused`, `docked`,
`unavailable`, `unknown` — or exactly the states in its `active_state`. Hold = more-info.

**The tile picture** follows `nav.live` (or `grid.live`): with `full`/`custom` it is the same live
mini as the nav thumbnail — lit lamps, glows, blind positions, labels — just bigger, and the
nav's *Show in mini* choices apply. `width_ref: auto` renders each mini at the width its tile
really needs (in 40 px steps), so a large tile is never an upscaled 480 px render. `composite`
stacks the active overlay images on the photo; `off` is the photo with the room's filter. Row
tiles default to `composite` — at ~90 px a full live room shows nothing more.

## Whole photos

*(8.4.0)* `grid.photo: whole` shows every photo in full. The tiles of a row share one height and each is as
wide as its photo needs (its own proportions with `image_fit: contain`, else the room's `aspect_ratio`), so
nothing is cut and there are no bars. On a wide screen the page fits the height: the photos are as big as that
allows, and the left column takes the width they leave (286 to 700 px; set `left.width` to fix it).

- **Tiles a row:** without `grid.columns` the number that shows the photos biggest; two on a phone.
- **Labels:** `grid.labels: under` (default) puts the name, the info chips and the state chips under the
  photo, so nothing covers the room; `over` puts them on it. `{portrait: under, landscape: over}` works too.
- **Target:** a room of the [floor plan](FLOORPLAN.md) with a `climate` shows its target beside the
  temperature.
- `overview_tile.focus`, `grid.fill`, `min_height` and `aspect_ratio` have no effect here.

## Weather and status

*(8.4.0)* Two parts of the left column drawn by the card itself. On a phone they are at the top.

```yaml
overview:
  weather:
    entity: weather.home
    forecast: 4                    # days; 0 = none
  status:
    rows:
      - heating                    # what heats; a tap opens the house panel
      - type: hot_water            # the water heater of `heating:`, or entity:
        active_entity: binary_sensor.water_is_heating
        ready: sensor.water_ready_time
      - type: tariff               # heating.tariff, or entity: + high_state:
        low_ends: sensor.high_tariff_starts
        high_ends: sensor.low_tariff_starts
      - type: appliances
        entities:
          - { entity: sensor.washer_state, name: Washer, active_state: run, remaining: sensor.washer_time_left }
      - vacuums                    # a tap opens the cleaning panel
      - { type: battery, below: 20, exclude: [sensor.robot_battery] }
      - updates
      - entity: sensor.bathroom_humidity          # any entity, here only when it matters
        name: Damp in the bathroom
        icon: mdi:water-percent-alert
        visible: { entity: sensor.bathroom_humidity, operator: '>=', value: 60 }
  grid: { photo: whole }
  dock: { place: side, labels: true }
```

- **weather** — the sky of the [weather window](CONFIGURATION.md#weather-window-v810), the temperature, the wind, the humidity and the
  daily forecast. `humidity:` takes a sensor of your own, or `false` *(8.8.0)*. `sky: false` leaves a plain panel. A tap opens the entity, or with `tap_action` a [weather panel](CONFIGURATION.md#weather-weather) *(8.14.0)*.
- **A row** has a title, a second line and an icon that is coloured while the row is *active* (it heats, it
  runs, the tariff is high). `name`, `text`, `icon` and `color` replace the built-in ones; `name` and `text`
  take templates, and an empty title hides the row.
- **When it shows:** `show: active` only while it is active; `visible` while a condition holds. `battery` and
  `updates` show only when there is something to report.
- **appliances** — when nothing runs, but an appliance of a [section with `appliances`](CONFIGURATION.md#appliances-appliances) waits for
  its time, the row says when it starts *(8.12.0)*, and that one has finished or needs you *(8.13.0)*. `show: active` hides it at rest.
- **remaining** — a number with its unit (h, min, s), `h:mm:ss`, or a finish time.
- **On a phone** the rows are in two columns. When the rooms would not fit, the rows at rest give way first;
  at least two stay.
- **A picture beside a row** *(8.7.0)* — `picture: <room id>` shows that room's picture, live, in the row: in landscape,
  in the panel with all rows, and on a phone's page. There the row takes the whole width, and one small tile beside the weather stands for the other rows: what needs
  somebody first, then what is going on, and how many more there are. A tap opens all of them.
- **A chart beside a row** *(8.8.0)* — see [below](#charts-in-the-rows).
- **Something to do** *(8.10.0)* — `task: true` gives a row a card of its own above the others in the left column. Together with
  `visible` it is a reminder that is there only while it matters.
- **`dehumidifiers`** *(8.10.0)* — what dries, or where it is humid and what the dehumidifier waits for; with `task: true` what it
  needs from you: the filter, the tank, a fault. It reads the [dehumidifiers' panel](CONFIGURATION.md#dehumidifiers-air) and a tap opens it.
- **Language** — the words follow Home Assistant; `language: cs` at the top of the card changes them for the
  card.
- **A heater fault** takes the weather's place and the weather shrinks; the rooms do not move.

## Dock items

*(8.10.0)* `dock.items` is the dock as a list, in your order, with a picture for each item. It replaces `lenses` and `sections`.

```yaml
overview:
  dock:
    place: side
    items:
      - lens: heating
        image: /local/heater.webp
        image_active: /local/heater-on.webp      # may be animated; loaded when it is first needed
        visible: { entity: sensor.outside_temperature, operator: '<', value: 13 }
      - section: water
        image: /local/boiler.webp
        image_active: /local/boiler-on.webp
        active: { entity: binary_sensor.water_is_heating, state: 'on' }
      - section: air
        image: /local/dehumidifier.webp
      - section: weather
        icon: mdi:weather-partly-cloudy
        media: large                             # not on a phone
```

- **section** or **lens** — what a tap opens: a section's panel, or `heating`, `cleaning`, `lights`.
- **active** — when it runs: the item is coloured and shows `image_active`. Without it the card looks itself: a dehumidifier or a
  tile of the section is on, a room is heating.
- **A section with more devices** *(8.25.1)* — appliances, dehumidifiers, vacuums, tiles with an `image` — shows the one that runs, with
  its own pictures from the section (`image`, `image_active`); of several the first in the section's list, and when none runs, the one
  that needs somebody or has finished. The item's own pictures are for when all of them rest. An item with only an icon keeps it.
- **attention** — when it gets a dot. Without it, a section with dehumidifiers has one while a task waits.
- **visible** — the item is there only while the condition holds; the others take its place.
- **media** *(8.17.0)* — the screens it is for: `phone` (under 600 px on the shorter side), `large` (tablets and computers, held either
  way), `portrait`, `landscape`, or `all`. A phone has room for three or four items, a tablet for more. For another order or
  another picture on a phone, list the item twice, once for `phone` and once for `large`.
- **Its size** follows the screen: a picture with the name under it on a tablet, bigger on a tablet held upright, and on a phone one low
  line with the picture beside the name *(8.16.1, 8.16.2)*.

## Charts in the rows

*(8.8.0)* `chart: true` fills the right half of a row with what its words leave out. It shows in the left column in
landscape and in the panel with all rows (a tap on the tile on a phone, or [`nav.status`](CONFIGURATION.md)).

```yaml
rows:
  - { type: heating, picture: floorplan }
  - type: hot_water
    entity: water_heater.boiler
    active_entity: binary_sensor.water_is_heating
    chart: true
  - type: tariff
    low_ends: sensor.high_tariff_starts
    high_ends: sensor.low_tariff_starts
    schedule: binary_sensor.low_tariff      # has today's switching times in an attribute
    chart: true
  - type: appliances
    chart: true
    entities:
      - { entity: sensor.washer_state, name: Washer, active_state: run, remaining: sensor.washer_time_left, progress: sensor.washer_progress }
  - { type: vacuums, chart: true, overdue_days: 7 }
```

| Row | Its chart |
|---|---|
| `hot_water` | The temperature over the last 24 hours; behind it, when `active_entity` was on |
| `tariff` | Today from 0 to 24: low green, high red, and now. The times come from `schedule`, an entity with a list of `{tariff, start, end}` in an attribute (`periods_today` of the PRE Distribuce integration). Without it: what the recorder saw today, and until the next change |
| `appliances` | How far the programme is (`progress`, in %) and when it ends. Two running at once are two lines |
| `vacuums` | With [AnyVac](https://github.com/Michailjovic/AnyVac). Docked: the two rooms that wait longest, by the older of vacuuming and mopping; orange after `overdue_days` (7). At work: the minutes left for each vacuum |
| an entity | A number over the last 24 hours |

- A row that is too narrow for its words says them shorter. When the column is too low for the forecast, the picture's
  row gets smaller first.
- The history is read once for all rows and again after five minutes, only while the rows are on the page.
- **A season** — a heating row that is of no use in summer can hide: by a mode, `visible: { entity: select.central_mode, state_not: [Stopped] }`,
  or while every target is low, `visible: { entity: climate.a, attribute: temperature, operator: '>', value: 12, or: { … climate.b … } }`.

## Your room first, and pages a phone does not need

*(8.7.0)* On a phone the room you are in can be one wide tile above the others:

```yaml
room_entity:
  by_user:                              # the names of Home Assistant users
    Alice: sensor.alice_phone_area      # e.g. a Bermuda area; the states match the rooms' area_match, name or id
    Wall tablet: sensor.wall_tablet_area
follow_mode: overview
rooms:
  - id: overview
    overview:
      weather: { entity: weather.home }
      status:
        rows:
          - { type: heating, picture: floorplan }   # the plan's picture with the heated rooms
          - hot_water
          - tariff
      grid: { photo: whole }
  - id: floorplan
    base_image: /local/plan.webp        # its picture and overlays; see the floor plan page
    overlays: [ … ]
    floorplan: { … }
    hide: portrait                      # no page of its own on a phone
```

- **`follow_mode: overview`** never switches the card by itself. The wide tile is for a device with a position of its
  own — a plain `room_entity`, its user in `by_user` or the device in `by_browser`, as for the follow button. With `grid.style: row` the page
  stays as it is.
- **In landscape** *(8.7.1)*, with `photo: whole` and no set number of `columns`, your room is the big picture on top and
  the others are below it. While the position is not known, all rooms are equal.
- **By user, not by device.** `by_user` holds on every device the person is signed in on: a laptop shows the room their
  phone is in. Give each wall tablet a Home Assistant user of its own. `by_browser` is for an exception and wins over
  `by_user`; a browser_mod ID changes when the app's or browser's data is cleared.
- **A tablet on the wall** can name its room instead of a sensor: `by_user: { Wall tablet: living_room }`.
- **It does not jump.** Opening the page (or waking the phone) shows the room you are in at once. After that a new
  room has to last 5 seconds on a phone and 10 seconds in landscape, and nothing moves for as long after a touch.
  Both can be set, for each profile *(8.9.0)*: `follow_wait: { portrait: 5, landscape: 10 }` and `follow_hold: { portrait: 5,
  landscape: 10 }`, or one number for both; `0` = at once. In the Studio: Card → Behaviour. While the position is not known, the
  tile keeps the last room; a phone's page opened without it starts with the first one.
- **More buttons where you are** *(8.9.0)*. Your room shows all the buttons of its `overview_tile.chips`, up to 8; every other
  tile shows the first `chips_max`, here 3 by default. So the order in the list decides: the ones you use from anywhere first,
  the rest (a projector, an armchair) after them. On a phone more than three get a line of their own.
- The other rooms keep their order: the order of `rooms:`, or of `grid.rooms` when it is set.
- **`hide: portrait | landscape | always`** on any room or page leaves it out of the strip, the overview and the swipe
  there. A `switch-room` action or a link still opens it, its picture still works in a status row, and the rooms drawn on
  a hidden floor plan still tell the heating and the cleaning what is where.

## Cross-room signals (v6.48.0)

Opt-in: `signals: true` in the `overview:` block shows what happens across the home on the tiles.

```yaml
overview:
  signals: true                    # or pick:
  # signals:
  #   presence: [sensor.alice_area, sensor.bob_area]   # default: the card's room_entity
  #   attention: true
  #   vacuum: false
```

- **presence** — the tile of the room someone is in gets a ring. The entities are presence
  sensors whose state names a room (Bermuda area sensors, the card's `room_entity`), matched like
  presence follow; `false` turns it off.
- **attention** — a badge with the count on a room whose collected section tiles are in their
  `active_state` (the washing machine runs → a badge on the hall). The badge shows the first
  tile's icon.
- **vacuum** — a robot badge on the room an **[AnyVac](https://github.com/Michailjovic/anyvac)**
  vacuum is cleaning (`in_cleaning`, `vacuum_room_name`).

Without `signals` the overview is exactly as before. The floor plan page shows the same signals
([FLOORPLAN.md](FLOORPLAN.md#across-rooms)).

## Phones

On the portrait profile the page fills the screen height (like `layout.height: fill`; a `container` or fixed
`layout.height` is respected). From top to bottom:

1. the **weather**, with one tile beside it that stands for all the rows: what needs you first, then what goes on, and how
   many more there are. A tap opens all of them;
2. a row with a **picture** (`picture:`), across the whole width;
3. the **room you are in**, then the others in two columns ([your room first](#your-room-first-and-pages-a-phone-does-not-need));
4. the **launchers**, in one low line at the bottom. On a tablet held upright there is room for big pictures.

The weather and the launchers stay put and only the rooms scroll. Side columns of your own cards move above or below the rooms
(`left.portrait`), a card's `media: portrait` gives the phone a smaller card than the tablet, and `grid.style.portrait: row` makes a list
of the rooms. Panels open over the whole screen.

## The zoom

With `transition: zoom` the room grows out of its tile: the real full-size room is scaled down to
the tile and animated up (transform + clip-path only, GPU-composited), so it is sharp in every
frame and its first frame is exactly the tile. The room's own nav strip, light pills and cover
control then slide in from their edges. Going back to the overview (its thumbnail,
`switch-room`, next/prev) shrinks the room back into its tile. A swipe keeps its own drag preview;
a switch you didn't make (presence follow) fades instead of zooming. A second tap mid-animation jumps to the end.

Coming back from the overview costs no re-mount: the strip of live minis is parked while the
overview is shown and put back as it was.
