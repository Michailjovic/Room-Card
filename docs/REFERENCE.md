# Configuration reference (generated)

[← Back to README](../README.md) · Guides: [Getting started](GETTING_STARTED.md) · [Configuration](CONFIGURATION.md) · [Studio](STUDIO.md) · [Overview](OVERVIEW.md) · [Floor plan](FLOORPLAN.md)

> **Generated from the config schema** (`src/schema/roc-schema.js`) by `tools/gen-docs.js` — do not edit by hand.
> It lists every key the card understands, its type, default and since which version. The
> linked guides explain what the keys do, with examples. The studio's config check uses the same
> schema: a key that is not here is reported as unknown.

**Notation.** *length* = a number (px) or a CSS length (`12%`, `24px`, `2.5vw`, `calc(…)`);
*template* = a string that may contain a Home Assistant (Jinja) template; *colour* = any CSS colour
or `var(--…)`; *prof* = one value, or `{portrait: …, landscape: …}` with one per layout profile.
**Room-scoped** keys can be set on a room or at the top level, where they are the default for
every room. Every element type also accepts its own keys under `portrait:` / `landscape:`
(per-profile overrides). Keys marked *v3* are migrated in memory when the card loads.

## Contents

- **Card and rooms:** [`card`](#t-card) · [`room`](#t-room) · [`roomEntity`](#t-roomentity) · [`parallax`](#t-parallax)
- **Layout:** [`layout`](#t-layout) · [`orientation`](#t-orientation) · [`layoutProfile`](#t-layoutprofile) · [`place`](#t-place) · [`region`](#t-region)
- **Shared values:** [`cond`](#t-cond) · [`condVal`](#t-condval) · [`action`](#t-action) · [`transform`](#t-transform) · [`spin`](#t-spin) · [`gradStop`](#t-gradstop) · [`baseImageCond`](#t-baseimagecond) · [`filterCond`](#t-filtercond) · [`weather`](#t-weather) · [`brightnessModel`](#t-brightnessmodel) · [`bmSource`](#t-bmsource) · [`bmStop`](#t-bmstop) · [`companion`](#t-companion)
- **Elements on the image:** [`overlay`](#t-overlay) · [`stateImage`](#t-stateimage) · [`overlayConds`](#t-overlayconds) · [`zone`](#t-zone) · [`slider`](#t-slider) · [`badge`](#t-badge) · [`icon`](#t-icon) · [`label`](#t-label) · [`gauge`](#t-gauge) · [`blind`](#t-blind) · [`coverControl`](#t-covercontrol) · [`blindFilm`](#t-blindfilm) · [`coverPreset`](#t-coverpreset) · [`element`](#t-element) · [`glow`](#t-glow) · [`sharedAction`](#t-sharedaction) · [`group`](#t-group) · [`vacuumWidget`](#t-vacuumwidget) · [`vacuumRef`](#t-vacuumref) · [`lightControls`](#t-lightcontrols) · [`lightAll`](#t-lightall) · [`lightMood`](#t-lightmood) · [`lightEntity`](#t-lightentity)
- **Navigation:** [`nav`](#t-nav) · [`navMini`](#t-navmini) · [`navStatus`](#t-navstatus) · [`navChip`](#t-navchip)
- **Sections (cockpit tiles):** [`section`](#t-section) · [`tile`](#t-tile) · [`quick`](#t-quick) · [`airPanel`](#t-airpanel) · [`airRoom`](#t-airroom) · [`devControl`](#t-devcontrol) · [`waterPanel`](#t-waterpanel) · [`waterHeater`](#t-waterheater) · [`waterInfo`](#t-waterinfo) · [`waterBoiler`](#t-waterboiler) · [`applPanel`](#t-applpanel) · [`appliance`](#t-appliance) · [`applProgram`](#t-applprogram) · [`cleanPanel`](#t-cleanpanel) · [`cleanVacuum`](#t-cleanvacuum) · [`cleanPart`](#t-cleanpart) · [`weatherPanel`](#t-weatherpanel) · [`arrPanel`](#t-arrpanel) · [`arrLog`](#t-arrlog) · [`cgPanel`](#t-cgpanel) · [`pcPanel`](#t-pcpanel) · [`pcScreen`](#t-pcscreen) · [`tileOverlay`](#t-tileoverlay)
- **Overview page:** [`overview`](#t-overview) · [`ovSignals`](#t-ovsignals) · [`ovHeader`](#t-ovheader) · [`ovHeaderItem`](#t-ovheaderitem) · [`ovPill`](#t-ovpill) · [`ovSide`](#t-ovside) · [`ovSideCard`](#t-ovsidecard) · [`ovGrid`](#t-ovgrid) · [`ovWeather`](#t-ovweather) · [`ovStatus`](#t-ovstatus) · [`ovRow`](#t-ovrow) · [`ovAppl`](#t-ovappl) · [`ovPageDock`](#t-ovpagedock) · [`ovDockItem`](#t-ovdockitem) · [`ovDock`](#t-ovdock) · [`overviewTile`](#t-overviewtile) · [`ovChip`](#t-ovchip)
- **Heating controller:** [`heating`](#t-heating) · [`hcRoom`](#t-hcroom) · [`hcTariff`](#t-hctariff) · [`hcSupply`](#t-hcsupply) · [`hcLog`](#t-hclog) · [`hcEnt`](#t-hcent) · [`hcStrategy`](#t-hcstrategy) · [`hcBlocked`](#t-hcblocked) · [`hcStratRoom`](#t-hcstratroom)
- **Floor plan page:** [`floorplan`](#t-floorplan) · [`fpRoom`](#t-fproom) · [`fpLight`](#t-fplight) · [`fpOpening`](#t-fpopening) · [`fpItem`](#t-fpitem) · [`fpVacuum`](#t-fpvacuum) · [`fpTransform`](#t-fptransform) · [`fpHeating`](#t-fpheating) · [`fpPass`](#t-fppass) · [`fpLayers`](#t-fplayers) · [`fpEntity`](#t-fpentity) · [`fpBackground`](#t-fpbackground) · [`fpThemeBy`](#t-fpthemeby) · [`fpWall`](#t-fpwall) · [`fpSource`](#t-fpsource) · [`fpTrace`](#t-fptrace)

## Card and rooms

<a id="t-card"></a>

### The card (top level) — `card`

Every **room-scoped** key of [`room`](#t-room) is also valid here, as the default for every room. Guide: [CONFIGURATION.md](CONFIGURATION.md#top-level).

| Key | Type | Default | Notes |
|---|---|---|---|
| `type` | string |  | required |
| `card_id` | string |  |  |
| `layout` | [`layout`](#t-layout) |  |  |
| `aspect_ratio` | string, or `{portrait, landscape}` of it |  |  |
| `lock_aspect` | string **or** boolean |  |  |
| `border_radius` | length, or `{portrait, landscape}` of it |  |  |
| `image_fit` | `cover` · `contain`, or `{portrait, landscape}` of it |  |  |
| `image_align` | `top` · `center` · `bottom`, or `{portrait, landscape}` of it |  |  |
| `filter_transition` | string | `"2s ease"` |  |
| `rooms` | list of [`room`](#t-room) |  |  |
| `nav` | [`nav`](#t-nav) |  |  |
| `sections` | list of [`section`](#t-section) |  |  |
| `heating` | [`heating`](#t-heating) |  | since 7.2.0 |
| `room_entity` | entity id **or** [`roomEntity`](#t-roomentity) |  |  |
| `room_state_entity` | entity id **or** [`roomEntity`](#t-roomentity) |  |  |
| `follow_mode` | `always` · `overview` · `initial` · `manual` | `"always"` |  |
| `follow_wait` | number, or `{portrait, landscape}` of it |  | since 8.9.0 |
| `follow_hold` | number, or `{portrait, landscape}` of it |  |  |
| `url_sync` | boolean **or** string |  |  |
| `language` | string |  | since 8.4.0 |
| `idle_return` | number, or `{portrait, landscape}` of it |  | since 8.5.0 |
| `idle_room` | string **or** number |  | since 8.5.0 |
| `actions` | list of [`sharedAction`](#t-sharedaction) |  | since 8.5.0 |
| `test_mode` | boolean | `false` |  |
| `zoom` | boolean | `false` |  |
| `parallax` | boolean **or** [`parallax`](#t-parallax) |  |  |
| `haptic` | boolean | `true` |  |
| `hold_feedback` | boolean | `true` |  |
| `hold_color` | colour |  |  |
| `weather_nav_mini` | boolean |  |  |
| `grid_options` | object |  |  |
| `view_layout` | object |  |  |
| `card_mod` | object |  |  |
| `max_height` | any |  | v3 — migrated on load |
| `breakpoints` | any |  | v3 — migrated on load |
| `mobile_breakpoint` | any |  | v3 — migrated on load |

<a id="t-room"></a>

### A room (`rooms:` item) — `room`

Guide: [CONFIGURATION.md](CONFIGURATION.md#multi-room-one-card--whole-home).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  |  |
| `name` | string |  |  |
| `icon` | string |  |  |
| `area_match` | list of string **or** string |  |  |
| `chips` | list of [`navChip`](#t-navchip) |  |  |
| `nav_hidden` | boolean |  |  |
| `nav_mini` | boolean |  |  |
| `hide` | `portrait` · `landscape` · `always` |  | since 8.7.0 |
| `overview` | boolean **or** [`overview`](#t-overview) |  | since 6.30.0 |
| `overview_tile` | [`overviewTile`](#t-overviewtile) |  | since 6.30.0 |
| `floorplan` | boolean **or** [`floorplan`](#t-floorplan) |  | since 6.47.0 |
| `weather_nav_mini` | boolean |  |  |
| `base_image` | image URL |  | room-scoped |
| `base_camera` | entity id |  | room-scoped |
| `camera_refresh` | number | `10` | room-scoped |
| `base_image_conditions` | list of [`baseImageCond`](#t-baseimagecond) |  | room-scoped |
| `weather_overlay` | entity id **or** [`weather`](#t-weather) |  | room-scoped |
| `filter_conditions` | list of [`filterCond`](#t-filtercond) |  | room-scoped |
| `brightness_model` | [`brightnessModel`](#t-brightnessmodel) |  | room-scoped |
| `overlays` | list of [`overlay`](#t-overlay) |  | room-scoped |
| `zones` | list of [`zone`](#t-zone) |  | room-scoped |
| `badges` | list of [`badge`](#t-badge) |  | room-scoped |
| `elements` | list of [`element`](#t-element) |  | room-scoped |
| `icons` | list of [`icon`](#t-icon) |  | room-scoped |
| `labels` | list of [`label`](#t-label) |  | room-scoped |
| `gauges` | list of [`gauge`](#t-gauge) |  | room-scoped |
| `vacuum_widgets` | list of [`vacuumWidget`](#t-vacuumwidget) |  | room-scoped |
| `glows` | list of [`glow`](#t-glow) |  | room-scoped |
| `blinds` | list of [`blind`](#t-blind) |  | room-scoped |
| `groups` | list of [`group`](#t-group) |  | room-scoped |
| `tap_action` | [action](#t-action) |  | room-scoped |
| `cards_above` | list of [`companion`](#t-companion) |  | room-scoped |
| `cards_below` | list of [`companion`](#t-companion) |  | room-scoped |
| `light_controls` | [`lightControls`](#t-lightcontrols) |  | room-scoped |

<a id="t-roomentity"></a>

### Presence entity per browser / user — `roomEntity`

Guide: [CONFIGURATION.md](CONFIGURATION.md#multi-room-one-card--whole-home).

| Key | Type | Default | Notes |
|---|---|---|---|
| `default` | entity id |  |  |
| `by_browser` | object |  |  |
| `by_user` | object |  |  |

<a id="t-parallax"></a>

### Parallax — `parallax`

Guide: [CONFIGURATION.md](CONFIGURATION.md#top-level).

| Key | Type | Default | Notes |
|---|---|---|---|
| `source` | `auto` · `orientation` · `pointer` | `"auto"` |  |
| `strength` | number | `6` |  |
| `scale` | number | `1.04` |  |

## Layout

<a id="t-layout"></a>

### `layout:` — `layout`

Guide: [LAYOUT.md](../LAYOUT.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `height` | length **or** `viewport` · `fill` · `container` | `"viewport"` |  |
| `orientation` | `auto` · `portrait` · `landscape` **or** [`orientation`](#t-orientation) | `"auto"` |  |
| `threshold` | number | `1` |  |
| `gap` | length |  |  |
| `portrait` | [`layoutProfile`](#t-layoutprofile) |  |  |
| `landscape` | [`layoutProfile`](#t-layoutprofile) |  |  |

<a id="t-orientation"></a>

### `layout.orientation` (object form) — `orientation`

Guide: [LAYOUT.md](../LAYOUT.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `default` | `auto` · `portrait` · `landscape` |  |  |
| `by_browser` | object |  |  |

<a id="t-layoutprofile"></a>

### A layout profile (`layout.portrait` / `layout.landscape`) — `layoutProfile`

Guide: [LAYOUT.md](../LAYOUT.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `rows` | list of length |  |  |
| `columns` | list of length |  |  |
| `gap` | length |  |  |
| `place` | [`place`](#t-place) |  |  |

<a id="t-place"></a>

### `place:` — where each region goes — `place`

Guide: [LAYOUT.md](../LAYOUT.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `nav` | [`region`](#t-region) |  |  |
| `cards_above` | [`region`](#t-region) |  |  |
| `image` | [`region`](#t-region) |  |  |
| `lights` | [`region`](#t-region) |  |  |
| `cards_below` | [`region`](#t-region) |  |  |
| `cover` | [`region`](#t-region) |  |  |

<a id="t-region"></a>

### A placed region — `region`

Guide: [LAYOUT.md](../LAYOUT.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `row` | number **or** string |  |  |
| `col` | number **or** string |  |  |
| `align` | `stretch` · `start` · `center` · `end` |  |  |
| `overflow` | `hidden` · `auto` |  |  |

## Shared values

<a id="t-cond"></a>

### A condition — `cond`

Guide: [CONFIGURATION.md](CONFIGURATION.md#conditions).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `state` | any |  |  |
| `state_not` | any |  |  |
| `operator` | `<` · `>` · `<=` · `>=` · `==` · `!=` |  |  |
| `value` | any |  |  |
| `above` | number |  | since 7.0.0 |
| `below` | number |  | since 7.0.0 |
| `and` | [condition](#t-cond) |  |  |
| `or` | [condition](#t-cond) |  |  |

<a id="t-condval"></a>

### A conditional value (`condition` + `value`) — `condVal`

Guide: [CONFIGURATION.md](CONFIGURATION.md#conditions).

| Key | Type | Default | Notes |
|---|---|---|---|
| `condition` | [condition](#t-cond) |  |  |
| `value` | any |  |  |

<a id="t-action"></a>

### An action (`tap_action`, `hold_action`, `double_tap_action`) — `action`

With `action: fire-dom-event` the other keys are passed through unchecked. Guide: [CONFIGURATION.md](CONFIGURATION.md#action-types).

| Key | Type | Default | Notes |
|---|---|---|---|
| `action` | `none` · `navigate` · `url` · `more-info` · `toggle` · `call-service` · `perform-action` · `popup` · `browser-mod-popup` · `toggle-group` · `show-group` · `hide-group` · `switch-room` · `next-room` · `prev-room` · `follow-room` · `open-section` · `close-section` · `fire-dom-event` · `heating` · `lights` · `cleaning` · `shared` |  |  |
| `id` | string |  | since 8.5.0 |
| `entity` | entity id |  |  |
| `entity_id` | entity id |  |  |
| `navigation_path` | string |  |  |
| `navigation_replace` | boolean |  | since 7.0.0 |
| `path` | string |  |  |
| `url` | string |  |  |
| `url_path` | string |  |  |
| `new_tab` | boolean |  |  |
| `service` | string |  |  |
| `perform_action` | string |  |  |
| `data` | object |  |  |
| `service_data` | object |  |  |
| `target` | object |  |  |
| `title` | string |  |  |
| `size` | string |  |  |
| `content` | Lovelace card config |  |  |
| `room` | string **or** number |  |  |
| `entities` | list of string |  | since 7.4.0 |
| `name` | string |  | since 7.4.0 |
| `view` | `controller` · `simple` · `check` · `log` · `house` · `strategy` · `analysis` |  | since 7.5.0 |
| `section` | string |  |  |
| `item` | string |  | since 8.12.0 |
| `group` | string |  |  |
| `confirmation` | boolean **or** object |  |  |
| `haptic` | string |  |  |
| `condition` | [condition](#t-cond) |  |  |
| `then` | [action](#t-action) |  |  |
| `else` | [action](#t-action) |  |  |

<a id="t-transform"></a>

### `transform:` — an overlay that moves with its entity — `transform`

Guide: [CONFIGURATION.md](CONFIGURATION.md#moving-an-overlay--transform).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `origin` | string |  |  |
| `transition` | string |  |  |
| `perspective` | length |  |  |
| `map` | object |  |  |
| `from` | object |  |  |
| `to` | object |  |  |
| `spin` | [`spin`](#t-spin) |  |  |

<a id="t-spin"></a>

### `transform.spin` — `spin`

Guide: [CONFIGURATION.md](CONFIGURATION.md#moving-an-overlay--transform).

| Key | Type | Default | Notes |
|---|---|---|---|
| `min_duration` | number **or** string |  |  |
| `max_duration` | number **or** string |  |  |
| `axis` | `x` · `y` · `z` |  |  |
| `reverse` | boolean |  |  |
| `min_value` | number |  |  |
| `max_value` | number |  |  |

<a id="t-gradstop"></a>

### A gradient stop (`color_gradient` item) — `gradStop`

Guide: [CONFIGURATION.md](CONFIGURATION.md#icons--labels).

| Key | Type | Default | Notes |
|---|---|---|---|
| `value` | number |  |  |
| `color` | colour |  |  |

<a id="t-baseimagecond"></a>

### A background image condition (`base_image_conditions` item) — `baseImageCond`

Guide: [CONFIGURATION.md](CONFIGURATION.md#conditions).

| Key | Type | Default | Notes |
|---|---|---|---|
| `condition` | [condition](#t-cond) |  |  |
| `image` | image URL |  |  |

<a id="t-filtercond"></a>

### A filter condition (`filter_conditions` item) — `filterCond`

Guide: [CONFIGURATION.md](CONFIGURATION.md#css-filter-engine).

| Key | Type | Default | Notes |
|---|---|---|---|
| `condition` | [condition](#t-cond) |  |  |
| `filter` | string |  |  |
| `daylight` | entity id |  | since 8.1.0 |
| `night` | string |  | since 8.1.0 |
| `day` | string |  | since 8.1.0 |
| `cover` | entity id |  | since 8.1.0 |

<a id="t-weather"></a>

### `weather_overlay:` (object form) — `weather`

Guide: [CONFIGURATION.md](CONFIGURATION.md#camera-background--weather-effects).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `effect` | `auto` · `rain` · `snow` · `fog` · `lightning` |  |  |
| `opacity` | number |  |  |
| `z_index` | number |  |  |
| `angle` | number **or** string |  |  |

<a id="t-brightnessmodel"></a>

### `brightness_model:` — `brightnessModel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#brightness-model).

| Key | Type | Default | Notes |
|---|---|---|---|
| `source` | list of [`bmSource`](#t-bmsource) |  |  |
| `filter_gradient` | list of [`bmStop`](#t-bmstop) |  |  |

<a id="t-bmsource"></a>

### `brightness_model.source` (object form) — `bmSource`

Guide: [CONFIGURATION.md](CONFIGURATION.md#brightness-model).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `min_input` | number | `0` |  |
| `max_input` | number | `100` |  |
| `condition` | [condition](#t-cond) |  |  |

<a id="t-bmstop"></a>

### A `brightness_model.filter_gradient` stop — `bmStop`

Guide: [CONFIGURATION.md](CONFIGURATION.md#brightness-model).

| Key | Type | Default | Notes |
|---|---|---|---|
| `value` | number |  |  |
| `filter` | string |  |  |

<a id="t-companion"></a>

### A companion card (`cards_above` / `cards_below` / `nav.cards` item) — `companion`

Open-ended: other keys are passed through unchecked. Guide: [CONFIGURATION.md](CONFIGURATION.md#companion-cards-above--below-the-image).

| Key | Type | Default | Notes |
|---|---|---|---|
| `card` | Lovelace card config |  |  |
| `media` | string |  |  |
| `height` | length |  |  |
| `type` | string |  |  |

## Elements on the image

<a id="t-overlay"></a>

### Overlay image (`overlays:` item) — `overlay`

Guide: [CONFIGURATION.md](CONFIGURATION.md#overlays).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `image` | image URL |  |  |
| `state_images` | list of [`stateImage`](#t-stateimage) |  |  |
| `conditions` | [`overlayConds`](#t-overlayconds) |  |  |
| `transition` | string |  |  |
| `z_index` | number |  |  |
| `animation` | `none` · `pulse` · `blink` |  |  |
| `color_from` | entity id |  |  |
| `transform` | [`transform`](#t-transform) |  | since 6.7.0 |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-stateimage"></a>

### `state_images` item — `stateImage`

Guide: [CONFIGURATION.md](CONFIGURATION.md#overlays).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `state` | any |  |  |
| `image` | image URL |  |  |

<a id="t-overlayconds"></a>

### `conditions:` of an overlay — `overlayConds`

Guide: [CONFIGURATION.md](CONFIGURATION.md#overlays).

| Key | Type | Default | Notes |
|---|---|---|---|
| `opacity` | list of [`condVal`](#t-condval) |  |  |
| `filter` | list of [`condVal`](#t-condval) |  |  |

<a id="t-zone"></a>

### Clickable zone (`zones:` item) — `zone`

Guide: [CONFIGURATION.md](CONFIGURATION.md#clickable-zones).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `width` | length |  |  |
| `height` | length |  |  |
| `z_index` | number |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |
| `slider` | [`slider`](#t-slider) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-slider"></a>

### `slider:` of a zone — `slider`

Guide: [CONFIGURATION.md](CONFIGURATION.md#slider-zones).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `direction` | `horizontal` · `vertical` |  |  |
| `min` | number |  |  |
| `max` | number |  |  |
| `live` | boolean |  |  |
| `invert` | boolean |  |  |
| `color` | colour |  |  |

<a id="t-badge"></a>

### Status badge (`badges:` item) — `badge`

Guide: [CONFIGURATION.md](CONFIGURATION.md#status-badges).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `position` | `top-left` · `top-right` · `bottom-left` · `bottom-right` |  |  |
| `icon` | string |  |  |
| `icon_color` | colour **or** list of [`condVal`](#t-condval) |  |  |
| `label` | string **or** list of [`condVal`](#t-condval) |  |  |
| `label_template` | template |  |  |
| `animation` | `none` · `pulse` · `blink` |  |  |
| `animation_color` | colour |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-icon"></a>

### Icon (`icons:` item) — `icon`

Guide: [CONFIGURATION.md](CONFIGURATION.md#icons--labels).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `z_index` | number |  |  |
| `icon` | string **or** list of [`condVal`](#t-condval) |  |  |
| `entity` | entity id |  |  |
| `size` | length |  |  |
| `color` | colour **or** list of [`condVal`](#t-condval) |  |  |
| `background` | colour |  |  |
| `chip` | boolean |  |  |
| `section_status` | boolean |  | since 6.16.0 |
| `animation` | `none` · `pulse` · `blink` |  |  |
| `animation_color` | colour |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-label"></a>

### Label (`labels:` item) — `label`

Guide: [CONFIGURATION.md](CONFIGURATION.md#icons--labels).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `z_index` | number |  |  |
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `template` | template |  |  |
| `text` | string |  |  |
| `prefix` | string |  |  |
| `suffix` | string |  |  |
| `unit` | string |  |  |
| `decimals` | number |  |  |
| `format` | `raw` · `relative` |  |  |
| `unavailable_text` | string |  |  |
| `color` | colour **or** list of [`condVal`](#t-condval) |  |  |
| `color_gradient` | list of [`gradStop`](#t-gradstop) |  |  |
| `background` | colour |  |  |
| `padding` | string |  |  |
| `border_radius` | length |  |  |
| `font_size` | length |  |  |
| `font_weight` | string **or** number |  |  |
| `font_family` | string |  |  |
| `text_shadow` | string |  |  |
| `animation` | `none` · `pulse` · `blink` |  |  |
| `animation_color` | colour |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-gauge"></a>

### Gauge (`gauges:` item) — `gauge`

Guide: [CONFIGURATION.md](CONFIGURATION.md#gauges).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `width` | length |  |  |
| `height` | length |  |  |
| `z_index` | number |  |  |
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `min` | number |  |  |
| `max` | number |  |  |
| `orientation` | `vertical` · `top` · `horizontal` · `left` · `right` · `radial` |  |  |
| `color` | colour |  |  |
| `color_gradient` | list of [`gradStop`](#t-gradstop) |  |  |
| `background` | colour |  |  |
| `border_radius` | length |  |  |
| `arc` | number |  |  |
| `thickness` | number **or** length |  |  |
| `target` | number |  |  |
| `target_color` | colour |  |  |
| `animation` | `none` · `pulse` · `blink` |  |  |
| `animation_color` | colour |  |  |
| `alert_conditions` | [condition](#t-cond) |  |  |
| `transition` | string |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-blind"></a>

### Blind (`blinds:` item) — `blind`

Guide: [CONFIGURATION.md](CONFIGURATION.md#blinds).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `width` | length |  |  |
| `height` | length |  |  |
| `z_index` | number |  |  |
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `min` | number |  |  |
| `max` | number |  |  |
| `blind_type` | `roller` · `venetian` · `day_night` · `screen` |  |  |
| `travel` | number |  | since 8.17.0 |
| `film` | [`blindFilm`](#t-blindfilm) |  | since 8.18.0 |
| `clip_path` | string |  | since 8.18.0 |
| `slat_color` | colour |  |  |
| `slat_count` | number |  |  |
| `slat_gap` | length |  |  |
| `slat_width` | length |  |  |
| `gap_color` | colour |  |  |
| `top_offset` | number |  | since 5.1.0 |
| `shift_turns` | number |  |  |
| `shift_start` | number |  |  |
| `shift_snap` | boolean |  |  |
| `shift_legacy` | boolean |  |  |
| `icon` | string |  |  |
| `control` | boolean **or** [`coverControl`](#t-covercontrol) |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-covercontrol"></a>

### `control:` of a blind (cover control) — `coverControl`

Guide: [CONFIGURATION.md](CONFIGURATION.md#cover-control-roleta).

| Key | Type | Default | Notes |
|---|---|---|---|
| `placement` | boolean **or** `off` · `float` · `dock`, or `{portrait, landscape}` of it |  |  |
| `display` | boolean **or** `off` · `popover` · `float` · `dock`, or `{portrait, landscape}` of it |  | v3 — migrated on load |
| `slider` | boolean |  |  |
| `presets` | list of [`coverPreset`](#t-coverpreset) |  |  |
| `buttons` | any |  |  |
| `name` | string |  |  |
| `top` | length |  |  |
| `left` | length |  |  |
| `width` | length |  |  |
| `height` | length |  |  |

<a id="t-blindfilm"></a>

### `film:` of a blind (a film on the projection screen) — `blindFilm`

Guide: [CONFIGURATION.md](CONFIGURATION.md#a-film-on-the-screen).

| Key | Type | Default | Notes |
|---|---|---|---|
| `when` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  | required |
| `player` | entity id **or** list of string |  | since 8.19.0 |
| `image` | image URL |  |  |
| `light` | number | `50` | since 8.20.0 |

<a id="t-coverpreset"></a>

### A cover control preset — `coverPreset`

Guide: [CONFIGURATION.md](CONFIGURATION.md#cover-control-roleta).

| Key | Type | Default | Notes |
|---|---|---|---|
| `position` | number |  |  |
| `icon` | string |  |  |
| `color` | colour |  |  |
| `name` | string |  |  |

<a id="t-element"></a>

### Embedded card (`elements:` item) — `element`

Guide: [CONFIGURATION.md](CONFIGURATION.md#embedded-ha-cards).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `width` | length |  |  |
| `height` | length |  |  |
| `z_index` | number |  |  |
| `bottom` | length |  |  |
| `card` | Lovelace card config |  |  |
| `overflow` | string |  |  |
| `border_radius` | length |  |  |
| `background` | colour |  |  |
| `clip_path` | string |  | since 8.34.0 |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-glow"></a>

### Light glow (`glows:` item) — `glow`

Guide: [CONFIGURATION.md](CONFIGURATION.md#light-glow-light-spill-on-the-photo).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `width` | length |  |  |
| `height` | length |  |  |
| `z_index` | number |  |  |
| `entity` | entity id |  |  |
| `size` | length |  |  |
| `shape` | `circle` · `ellipse` · `wash` |  |  |
| `angle` | number **or** string |  |  |
| `intensity` | number |  |  |
| `falloff` | `soft` · `tight` · `wide` |  |  |
| `color` | colour |  |  |
| `fallback_color` | colour |  |  |
| `blend` | string |  |  |
| `animation` | `none` · `flicker` · `pulse` |  |  |
| `animation_speed` | string |  |  |
| `min_brightness` | number |  |  |
| `anchor` | `center` · `corner` |  |  |
| `transition` | string |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-sharedaction"></a>

### A shared action (`actions:` item, 8.5.0) — `sharedAction`

Guide: [CONFIGURATION.md](CONFIGURATION.md#shared-actions).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `name` | string |  |  |
| `do` | [action](#t-action) |  | required |

<a id="t-group"></a>

### Group (`groups:` item) — `group`

Guide: [CONFIGURATION.md](CONFIGURATION.md#groups-pop-up-control-panels).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `grouping_code` | string **or** number |  |  |
| `style` | object |  |  |
| `visible` | boolean |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-vacuumwidget"></a>

### Vacuum status widget (`vacuum_widgets:` item) — `vacuumWidget`

Guide: [CONFIGURATION.md](CONFIGURATION.md#vacuum-status-widget).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `top` | length |  |  |
| `left` | length |  |  |
| `z_index` | number |  |  |
| `size` | length |  |  |
| `icon` | string |  |  |
| `vacuums` | list of [`vacuumRef`](#t-vacuumref) |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `group` | string |  |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_conditions` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `visible_template` | template |  |  |
| `fade` | boolean **or** string |  |  |
| `slide` | boolean **or** string |  |  |
| `nav_mini` | boolean |  |  |
| `section` | string |  |  |
| `tile` | [`tile`](#t-tile) |  |  |

Per-profile overrides: `portrait`, `landscape`, `mobile`, `tablet`, `desktop`, `ultrawide` (the legacy tiers are migrated on load).

<a id="t-vacuumref"></a>

### A vacuum of the widget — `vacuumRef`

Guide: [CONFIGURATION.md](CONFIGURATION.md#vacuum-status-widget).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `name` | string |  |  |

<a id="t-lightcontrols"></a>

### `light_controls:` — `lightControls`

Guide: [CONFIGURATION.md](CONFIGURATION.md#light-controls-sliders-with-lux-ring).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entities` | list of [`lightEntity`](#t-lightentity) |  |  |
| `style` | `native` |  |  |
| `columns` | number |  |  |
| `height` | length, or `{portrait, landscape}` of it |  |  |
| `lux_sensor` | entity id |  |  |
| `lux_max` | number |  |  |
| `color_low` | colour |  |  |
| `color_high` | colour |  |  |
| `bg_off` | colour |  |  |
| `all` | boolean **or** [`lightAll`](#t-lightall) |  | since 8.24.0 |
| `adaptive` | entity id |  | since 8.24.0 |
| `hold` | `controls` · `more-info` | `"controls"` | since 8.24.0 |
| `warmth` | boolean | `true` | since 8.24.0 |
| `presets` | list of string |  | since 8.24.0 |
| `moods` | list of [`lightMood`](#t-lightmood) |  | since 8.24.0 |

<a id="t-lightall"></a>

### `light_controls.all:` — `lightAll`

Guide: [CONFIGURATION.md](CONFIGURATION.md#the-whole-room-and-moods-v8240).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `name` | string |  |  |
| `icon` | string |  |  |

<a id="t-lightmood"></a>

### `light_controls.moods[]` — `lightMood`

A bare `base` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#the-whole-room-and-moods-v8240).

| Key | Type | Default | Notes |
|---|---|---|---|
| `base` | `bright` · `cozy` · `film` · `night` · `colors` |  |  |
| `name` | string |  |  |
| `lights` | object |  |  |

<a id="t-lightentity"></a>

### A light control entity — `lightEntity`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#light-controls-sliders-with-lux-ring).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `name` | string |  |  |
| `icon` | string |  |  |

## Navigation

<a id="t-nav"></a>

### `nav:` — the room strip — `nav`

Guide: [CONFIGURATION.md](CONFIGURATION.md#multi-room-one-card--whole-home).

| Key | Type | Default | Notes |
|---|---|---|---|
| `style` | `thumbnails` · `tabs` · `dots` · `none` |  |  |
| `position` | `top` · `bottom` · `left` · `right` |  |  |
| `live` | `off` · `composite` · `full` · `custom` |  |  |
| `height` | length |  |  |
| `width` | length |  |  |
| `mobile_height` | length |  |  |
| `rows` | number, or `{portrait, landscape}` of it |  |  |
| `cards_position` | `side` · `below`, or `{portrait, landscape}` of it |  |  |
| `wheel` | boolean **or** `horizontal` · `vertical` · `both` |  |  |
| `follow_button` | boolean |  |  |
| `dim_inactive` | boolean |  |  |
| `chips` | list of [`navChip`](#t-navchip) |  |  |
| `cards` | list of [`companion`](#t-companion) |  |  |
| `status` | boolean **or** [`navStatus`](#t-navstatus) |  | since 8.6.0 |
| `mini` | [`navMini`](#t-navmini) |  |  |
| `auto_breakpoint` | any |  | v3 — migrated on load |

<a id="t-navmini"></a>

### `nav.mini` — `navMini`

Guide: [CONFIGURATION.md](CONFIGURATION.md#thumbnail-rows-and-the-strip-cards-v6250).

| Key | Type | Default | Notes |
|---|---|---|---|
| `width_ref` | number |  |  |
| `templates` | boolean |  |  |
| `camera_refresh` | number |  |  |

<a id="t-navstatus"></a>

### `nav.status` — the state of the home in the strip (8.6.0) — `navStatus`

Guide: [CONFIGURATION.md](CONFIGURATION.md#the-state-of-the-home-in-the-strip).

| Key | Type | Default | Notes |
|---|---|---|---|
| `main` | string | `"tariff"` | since 8.6.0 |

<a id="t-navchip"></a>

### A nav chip (`chips:` item) — `navChip`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#multi-room-one-card--whole-home).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `template` | template |  |  |
| `icon` | string |  |  |
| `prefix` | string |  |  |
| `suffix` | string |  |  |
| `decimals` | number |  |  |
| `format` | string |  |  |
| `color` | colour |  |  |
| `color_gradient` | list of [`gradStop`](#t-gradstop) |  |  |
| `background` | colour |  |  |
| `border_radius` | length |  |  |
| `padding` | string |  |  |
| `active_state` | any |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |

## Sections (cockpit tiles)

<a id="t-section"></a>

### A section (`sections:` item) — `section`

Guide: [CONFIGURATION.md](CONFIGURATION.md#sections--panels-cockpit-tiles).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  | required |
| `title` | string |  |  |
| `icon` | string |  |  |
| `subtitle` | string |  |  |
| `placement` | `sheet-right` · `sheet-bottom` · `full` · `dialog` |  |  |
| `placement_portrait` | `screen` · `inline` |  |  |
| `size` | length |  |  |
| `columns` | number |  |  |
| `badge` | `auto` · `none` |  |  |
| `backdrop` | boolean |  |  |
| `visible_template` | template |  |  |
| `source` | `auto` |  |  |
| `domain` | string |  |  |
| `card` | Lovelace card config |  |  |
| `tiles` | list of [`tile`](#t-tile) |  |  |
| `air` | [`airPanel`](#t-airpanel) |  | since 8.10.0 |
| `water` | [`waterPanel`](#t-waterpanel) |  | since 8.11.0 |
| `appliances` | [`applPanel`](#t-applpanel) |  | since 8.12.0 |
| `cleaning` | [`cleanPanel`](#t-cleanpanel) |  | since 8.13.0 |
| `weather` | [`weatherPanel`](#t-weatherpanel) |  | since 8.14.0 |
| `wide` | boolean | `false` | since 8.14.0 |
| `computer` | [`pcPanel`](#t-pcpanel) |  | since 8.16.0 |
| `arrivals` | [`arrPanel`](#t-arrpanel) |  | since 8.31.0 |
| `charger` | [`cgPanel`](#t-cgpanel) |  | since 8.33.0 |

<a id="t-tile"></a>

### A tile (`tiles:` item, or an element's `tile:`) — `tile`

Guide: [CONFIGURATION.md](CONFIGURATION.md#declared-tiles-tiles).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  |  |
| `name` | string |  |  |
| `entity` | entity id |  |  |
| `icon` | string |  |  |
| `icon_animation` | `none` · `spin` · `pulse` · `blink` |  |  |
| `state` | template |  |  |
| `state_class` | `auto` · `run` · `done` · `""` |  |  |
| `active_state` | any |  |  |
| `value` | template |  |  |
| `progress` | entity id |  |  |
| `progress_always` | boolean |  |  |
| `quick` | list of [`quick`](#t-quick) |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |
| `image` | image URL |  |  |
| `image_ratio` | string |  |  |
| `overlays` | list of [`tileOverlay`](#t-tileoverlay) |  |  |

<a id="t-quick"></a>

### A quick action of a tile — `quick`

Guide: [CONFIGURATION.md](CONFIGURATION.md#declared-tiles-tiles).

| Key | Type | Default | Notes |
|---|---|---|---|
| `name` | string |  |  |
| `icon` | string |  |  |
| `service` | string |  |  |
| `data` | object |  |  |
| `target` | object |  |  |

<a id="t-airpanel"></a>

### Dehumidifiers (`sections[].air`) — `airPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#dehumidifiers-air).

| Key | Type | Default | Notes |
|---|---|---|---|
| `rooms` | list of [`airRoom`](#t-airroom) |  | required |
| `start_above` | number | `60` |  |
| `stop_below` | number | `49` |  |
| `window` | entity id **or** list of string |  |  |
| `quiet_from` | entity id |  |  |
| `quiet_to` | entity id |  |  |
| `hours` | list of number |  |  |

<a id="t-airroom"></a>

### A room of `air.rooms` — `airRoom`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#dehumidifiers-air).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  | required |
| `name` | string |  |  |
| `humidity` | entity id |  |  |
| `power` | entity id |  | since 8.27.0 |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |
| `timer` | entity id |  |  |
| `quiet` | entity id |  |  |
| `tank` | entity id |  |  |
| `filter` | entity id |  |  |
| `filter_note` | string |  |  |
| `defrost` | entity id |  |  |
| `fault` | entity id |  |  |
| `dry_mode` | string |  | since 8.11.0 |
| `controls` | list of [`devControl`](#t-devcontrol) |  | since 8.11.0 |

<a id="t-devcontrol"></a>

### A control of `air.rooms[].controls` — `devControl`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#dehumidifiers-air).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  | required |
| `name` | string |  |  |

<a id="t-waterpanel"></a>

### Hot water and the boiler (`sections[].water`) — `waterPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#hot-water-and-the-boiler-water).

| Key | Type | Default | Notes |
|---|---|---|---|
| `heater` | [`waterHeater`](#t-waterheater) |  |  |
| `boiler` | [`waterBoiler`](#t-waterboiler) |  |  |

<a id="t-waterheater"></a>

### `water.heater` — `waterHeater`

Guide: [CONFIGURATION.md](CONFIGURATION.md#hot-water-and-the-boiler-water).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  | required |
| `name` | string |  |  |
| `heating` | entity id |  |  |
| `ready` | entity id |  |  |
| `energy_today` | entity id |  |  |
| `errors` | entity id |  |  |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |
| `boost` | number |  |  |
| `rest` | number |  |  |
| `until` | `tariff` |  |  |
| `info` | list of [`waterInfo`](#t-waterinfo) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-waterinfo"></a>

### A row of `water.heater.info` — `waterInfo`

Guide: [CONFIGURATION.md](CONFIGURATION.md#hot-water-and-the-boiler-water).

| Key | Type | Default | Notes |
|---|---|---|---|
| `name` | template |  | required |
| `value` | template |  | required |

<a id="t-waterboiler"></a>

### `water.boiler` — `waterBoiler`

Guide: [CONFIGURATION.md](CONFIGURATION.md#hot-water-and-the-boiler-water).

| Key | Type | Default | Notes |
|---|---|---|---|
| `name` | string |  |  |
| `active` | entity id |  |  |
| `power` | entity id |  |  |
| `energy_today` | entity id |  |  |
| `energy` | entity id |  |  |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |

<a id="t-applpanel"></a>

### Appliances (`sections[].appliances`) — `applPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#appliances-appliances).

| Key | Type | Default | Notes |
|---|---|---|---|
| `items` | list of [`appliance`](#t-appliance) |  | required |

<a id="t-appliance"></a>

### An appliance of `appliances.items` — `appliance`

Guide: [CONFIGURATION.md](CONFIGURATION.md#appliances-appliances).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  |  |
| `name` | string |  |  |
| `icon` | string |  |  |
| `state` | entity id |  | required |
| `active_state` | string **or** list of string |  |  |
| `power` | entity id |  |  |
| `door` | entity id |  |  |
| `remote` | entity id |  |  |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |
| `image_open` | image URL |  |  |
| `phase` | entity id |  | since 8.32.0 |
| `image_dry` | image URL |  | since 8.32.0 |
| `text` | template |  |  |
| `remaining` | entity id |  |  |
| `progress` | entity id |  |  |
| `duration` | entity id |  |  |
| `finish` | entity id |  |  |
| `program` | entity id |  |  |
| `programs` | list of [`applProgram`](#t-applprogram) |  |  |
| `modes` | list of string |  |  |
| `mode` | entity id |  |  |
| `start` | entity id |  |  |
| `cancel` | entity id |  |  |
| `waiting` | entity id |  |  |
| `planned` | entity id |  |  |
| `autostart` | boolean | `false` |  |
| `info` | list of [`waterInfo`](#t-waterinfo) |  |  |
| `controls` | list of [`devControl`](#t-devcontrol) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-applprogram"></a>

### A program of an appliance — `applProgram`

Guide: [CONFIGURATION.md](CONFIGURATION.md#appliances-appliances).

| Key | Type | Default | Notes |
|---|---|---|---|
| `name` | string |  | required |
| `option` | string |  |  |
| `length` | number |  |  |
| `heat` | number |  |  |
| `note` | string |  |  |
| `action` | [action](#t-action) |  |  |
| `active` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |

<a id="t-cleanpanel"></a>

### Cleaning (`sections[].cleaning`) — `cleanPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#cleaning-cleaning).

| Key | Type | Default | Notes |
|---|---|---|---|
| `vacuums` | list of [`cleanVacuum`](#t-cleanvacuum) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-cleanvacuum"></a>

### A vacuum of `cleaning.vacuums` — `cleanVacuum`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#cleaning-cleaning).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  | required |
| `id` | string |  |  |
| `name` | string |  |  |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |
| `parts` | list of [`cleanPart`](#t-cleanpart) |  |  |
| `info` | list of [`waterInfo`](#t-waterinfo) |  |  |
| `controls` | list of [`devControl`](#t-devcontrol) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-cleanpart"></a>

### A part of a vacuum — `cleanPart`

Guide: [CONFIGURATION.md](CONFIGURATION.md#cleaning-cleaning).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  | required |
| `name` | string |  |  |
| `life` | number |  |  |
| `reset` | entity id |  |  |

<a id="t-weatherpanel"></a>

### Weather (`sections[].weather`) — `weatherPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#weather-weather).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `days` | number | `8` |  |
| `text` | template |  |  |
| `warning` | template |  |  |
| `info` | list of [`waterInfo`](#t-waterinfo) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-arrpanel"></a>

### Arrivals (`sections[].arrivals`) — `arrPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#arrivals-arrivals).

| Key | Type | Default | Notes |
|---|---|---|---|
| `log` | list of [`arrLog`](#t-arrlog) |  | required |
| `count` | number | `10` |  |
| `days` | number | `14` |  |
| `lock` | entity id |  |  |
| `battery` | entity id |  |  |
| `info` | list of [`waterInfo`](#t-waterinfo) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-arrlog"></a>

### `arrivals.log[]` — `arrLog`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#arrivals-arrivals).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  | required |
| `how` | `card` · `fingerprint` · `code` · `temporary` · `app` · `key` · `face` · `unlock` · `bell` · `alarm` |  |  |
| `who` | object **or** string |  |  |

<a id="t-cgpanel"></a>

### A charger (`sections[].charger`) — `cgPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#a-charger-charger).

| Key | Type | Default | Notes |
|---|---|---|---|
| `switch` | entity id |  |  |
| `power` | entity id |  | required |
| `energy` | entity id |  |  |
| `above` | number | `8` |  |
| `until` | `tariff` |  |  |
| `name` | string |  |  |
| `icon` | string |  |  |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |
| `info` | list of [`waterInfo`](#t-waterinfo) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-pcpanel"></a>

### A computer (`sections[].computer`) — `pcPanel`

Guide: [CONFIGURATION.md](CONFIGURATION.md#a-computer-computer).

| Key | Type | Default | Notes |
|---|---|---|---|
| `name` | string |  |  |
| `icon` | string |  |  |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |
| `power` | entity id |  |  |
| `on_above` | number | `50` |  |
| `energy` | entity id |  |  |
| `turn_on` | entity id |  |  |
| `turn_off` | entity id |  |  |
| `since` | entity id |  |  |
| `load` | list of [`devControl`](#t-devcontrol) |  |  |
| `screens` | list of [`pcScreen`](#t-pcscreen) |  |  |
| `screens_title` | string |  | since 8.27.0 |
| `disks` | list of [`devControl`](#t-devcontrol) |  |  |
| `buttons` | list of [`devControl`](#t-devcontrol) |  |  |
| `info` | list of [`waterInfo`](#t-waterinfo) |  |  |
| `more` | [action](#t-action) |  |  |

<a id="t-pcscreen"></a>

### A screen of `computer.screens` — `pcScreen`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [CONFIGURATION.md](CONFIGURATION.md#a-computer-computer).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  | required |
| `name` | string |  |  |
| `power` | entity id |  |  |

<a id="t-tileoverlay"></a>

### An image tile overlay — `tileOverlay`

Guide: [CONFIGURATION.md](CONFIGURATION.md#image-tiles).

| Key | Type | Default | Notes |
|---|---|---|---|
| `id` | string |  |  |
| `image` | image URL |  |  |
| `state_images` | list of [`stateImage`](#t-stateimage) |  |  |
| `conditions` | [`overlayConds`](#t-overlayconds) |  |  |
| `transition` | string |  |  |
| `transform` | [`transform`](#t-transform) |  |  |

## Overview page

<a id="t-overview"></a>

### `overview:` of a room — `overview`

Guide: [OVERVIEW.md](OVERVIEW.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `background` | image URL |  |  |
| `transition` | `zoom` · `fade` · `none` |  |  |
| `transition_duration` | number **or** string |  |  |
| `gap` | length |  |  |
| `padding` | length |  |  |
| `header` | [`ovHeader`](#t-ovheader) |  |  |
| `left` | [`ovSide`](#t-ovside) |  |  |
| `right` | [`ovSide`](#t-ovside) |  |  |
| `grid` | [`ovGrid`](#t-ovgrid) |  |  |
| `dock` | [`ovPageDock`](#t-ovpagedock) |  |  |
| `signals` | boolean **or** [`ovSignals`](#t-ovsignals) |  | since 6.48.0 |
| `weather` | boolean **or** [`ovWeather`](#t-ovweather) |  | since 8.4.0 |
| `status` | [`ovStatus`](#t-ovstatus) |  | since 8.4.0 |

<a id="t-ovsignals"></a>

### `overview.signals` — `ovSignals`

Guide: [OVERVIEW.md](OVERVIEW.md#cross-room-signals-v6480).

| Key | Type | Default | Notes |
|---|---|---|---|
| `presence` | boolean **or** entity id **or** list of [`fpEntity`](#t-fpentity) |  |  |
| `attention` | boolean | `true` |  |
| `vacuum` | boolean | `true` |  |

<a id="t-ovheader"></a>

### `overview.header` — `ovHeader`

Guide: [OVERVIEW.md](OVERVIEW.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `height` | length |  |  |
| `items` | list of [`ovHeaderItem`](#t-ovheaderitem) |  |  |

<a id="t-ovheaderitem"></a>

### A header item — `ovHeaderItem`

With `type:` it is a Lovelace card config (not checked). Guide: [OVERVIEW.md](OVERVIEW.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `pill` | [`ovPill`](#t-ovpill) |  |  |
| `nav_cards` | boolean |  |  |
| `card` | Lovelace card config |  |  |
| `width` | length |  |  |
| `media` | `landscape` · `portrait` · `all` |  |  |
| `type` | string |  |  |

<a id="t-ovpill"></a>

### A header pill — `ovPill`

Guide: [OVERVIEW.md](OVERVIEW.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `template` | template |  |  |
| `icon` | string |  |  |
| `prefix` | string |  |  |
| `suffix` | string |  |  |
| `decimals` | number |  |  |
| `format` | string |  |  |
| `color` | colour |  |  |
| `text` | string |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |

<a id="t-ovside"></a>

### `overview.left` / `overview.right` — `ovSide`

Guide: [OVERVIEW.md](OVERVIEW.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `width` | length |  |  |
| `portrait` | `top` · `bottom` · `hidden` |  |  |
| `cards` | list of [`ovSideCard`](#t-ovsidecard) |  |  |

<a id="t-ovsidecard"></a>

### A side column card — `ovSideCard`

With `type:` it is a Lovelace card config (not checked). Guide: [OVERVIEW.md](OVERVIEW.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `card` | Lovelace card config |  |  |
| `height` | length |  |  |
| `media` | `landscape` · `portrait` · `all` |  |  |
| `type` | string |  |  |

<a id="t-ovgrid"></a>

### `overview.grid` — `ovGrid`

Guide: [OVERVIEW.md](OVERVIEW.md#room-tiles).

| Key | Type | Default | Notes |
|---|---|---|---|
| `rooms` | list of string |  |  |
| `photo` | `crop` · `whole` | `"crop"` | since 8.4.0 |
| `labels` | `under` · `over`, or `{portrait, landscape}` of it | `"under"` | since 8.4.0 |
| `columns` | number, or `{portrait, landscape}` of it |  |  |
| `style` | `card` · `row`, or `{portrait, landscape}` of it |  |  |
| `live` | `inherit` · `full` · `custom` · `composite` · `off` |  |  |
| `width_ref` | number **or** `auto` |  |  |
| `chips_max` | number, or `{portrait, landscape}` of it |  |  |
| `info` | boolean |  |  |
| `names` | boolean |  | since 6.31.0 |
| `gap` | length |  |  |
| `fill` | boolean |  |  |
| `min_height` | length |  |  |
| `aspect_ratio` | string |  |  |

<a id="t-ovweather"></a>

### `overview.weather` (8.4.0) — `ovWeather`

Guide: [OVERVIEW.md](OVERVIEW.md#weather-and-status).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `forecast` | number | `4` |  |
| `sky` | boolean | `true` |  |
| `humidity` | boolean **or** entity id | `true` | since 8.8.0 |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |

<a id="t-ovstatus"></a>

### `overview.status` (8.4.0) — `ovStatus`

Guide: [OVERVIEW.md](OVERVIEW.md#weather-and-status).

| Key | Type | Default | Notes |
|---|---|---|---|
| `rows` | list of [`ovRow`](#t-ovrow) |  |  |

<a id="t-ovrow"></a>

### A status row (`overview.status.rows` item) — `ovRow`

A bare `type` string is accepted as the short form (`- light.kitchen`). Guide: [OVERVIEW.md](OVERVIEW.md#weather-and-status).

| Key | Type | Default | Notes |
|---|---|---|---|
| `type` | `entity` · `heating` · `hot_water` · `tariff` · `appliances` · `vacuums` · `dehumidifiers` · `battery` · `updates` | `"entity"` |  |
| `entity` | entity id |  |  |
| `name` | template |  |  |
| `text` | template |  |  |
| `icon` | string |  |  |
| `color` | colour |  |  |
| `picture` | string |  | since 8.7.0 |
| `chart` | boolean | `false` | since 8.8.0 |
| `schedule` | entity id |  | since 8.8.0 |
| `overdue_days` | number | `7` | since 8.8.0 |
| `active_state` | any |  |  |
| `show` | `always` · `active` | `"always"` |  |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `entities` | list of [`ovAppl`](#t-ovappl) |  |  |
| `ready` | entity id |  |  |
| `active_entity` | entity id |  |  |
| `low_ends` | entity id |  |  |
| `high_ends` | entity id |  |  |
| `high_state` | string |  |  |
| `below` | number | `20` |  |
| `exclude` | list of string |  |  |
| `task` | boolean | `false` | since 8.10.0 |
| `section` | string |  | since 8.10.0 |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |

<a id="t-ovappl"></a>

### An appliance of a status row (`entities:` item) — `ovAppl`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [OVERVIEW.md](OVERVIEW.md#weather-and-status).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `name` | string |  |  |
| `active_state` | any |  |  |
| `remaining` | entity id |  |  |
| `progress` | entity id |  | since 8.8.0 |
| `tap_action` | [action](#t-action) |  |  |

<a id="t-ovpagedock"></a>

### `overview.dock` — `ovPageDock`

Guide: [OVERVIEW.md](OVERVIEW.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `lenses` | list of string |  | since 7.9.0 |
| `sections` | list of string |  |  |
| `size` | length |  |  |
| `place` | `bottom` · `side` | `"bottom"` | since 8.4.0 |
| `labels` | boolean | `false` | since 8.4.0 |
| `items` | list of [`ovDockItem`](#t-ovdockitem) |  | since 8.10.0 |

<a id="t-ovdockitem"></a>

### An item of the dock (`overview.dock.items`) — `ovDockItem`

Guide: [OVERVIEW.md](OVERVIEW.md#dock-items).

| Key | Type | Default | Notes |
|---|---|---|---|
| `section` | string |  |  |
| `lens` | `heating` · `cleaning` · `lights` |  |  |
| `name` | string |  |  |
| `image` | image URL |  |  |
| `image_active` | image URL |  |  |
| `icon` | string |  |  |
| `media` | `all` · `phone` · `large` · `portrait` · `landscape` | `"all"` | since 8.17.0 |
| `visible` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `active` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |
| `attention` | [condition](#t-cond) **or** list of [`cond`](#t-cond) |  |  |

<a id="t-ovdock"></a>

### `floorplan.dock` — `ovDock`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `lenses` | list of string |  | since 7.9.0 |
| `sections` | list of string |  |  |
| `size` | length |  |  |

<a id="t-overviewtile"></a>

### `overview_tile:` of a room — `overviewTile`

Guide: [OVERVIEW.md](OVERVIEW.md#room-tiles).

| Key | Type | Default | Notes |
|---|---|---|---|
| `name` | string |  |  |
| `hidden` | boolean |  |  |
| `focus` | string |  |  |
| `chips` | `auto` · `none` **or** list of [`ovChip`](#t-ovchip) |  |  |
| `show_name` | boolean |  | since 6.31.0 |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |
| `double_tap_action` | [action](#t-action) |  |  |
| `hold_delay` | number |  |  |

<a id="t-ovchip"></a>

### An overview tile chip — `ovChip`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [OVERVIEW.md](OVERVIEW.md#room-tiles).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `icon` | string |  |  |
| `active_state` | any |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |

## Heating controller

<a id="t-heating"></a>

### `heating:` — the heating controller — `heating`

Guide: [HEATING.md](HEATING.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `quick` | list of number |  |  |
| `step` | number | `0.5` |  |
| `range` | list of number |  |  |
| `durations` | list of string |  |  |
| `evening` | string | `"22:00"` |  |
| `morning` | string | `"06:00"` |  |
| `rooms` | list of [`hcRoom`](#t-hcroom) |  |  |
| `central_mode` | entity id **or** boolean |  | since 7.3.0 |
| `water_heater` | entity id **or** boolean |  | since 7.4.0 |
| `boiler` | entity id **or** boolean |  | since 7.3.0 |
| `tariff` | [`hcTariff`](#t-hctariff) |  | since 7.3.0 |
| `supply` | list of [`hcSupply`](#t-hcsupply) |  | since 7.3.0 |
| `simple` | `never` · `phone` · `always` | `"never"` | since 7.5.0 |
| `normal` | number | `21.5` | since 7.5.0 |
| `guard` | number | `16` | since 7.5.0 |
| `away` | boolean | `true` | since 7.5.0 |
| `admin` | boolean | `true` | since 7.5.0 |
| `log` | [`hcLog`](#t-hclog) |  | since 7.5.0 |
| `failure_detection` | boolean | `true` | since 8.0.0 |
| `heater_alert` | boolean | `true` | since 8.3.0 |
| `strategy` | [`hcStrategy`](#t-hcstrategy) |  | since 8.0.0 |

<a id="t-hcroom"></a>

### A thermostat (`heating.rooms` item) — `hcRoom`

A bare `climate` string is accepted as the short form (`- light.kitchen`). Guide: [HEATING.md](HEATING.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `climate` | entity id |  |  |
| `name` | string |  |  |
| `quick` | list of number |  |  |
| `step` | number |  |  |
| `range` | list of number |  |  |
| `evening` | string |  |  |
| `morning` | string |  |  |
| `normal` | number |  | since 7.5.0 |

<a id="t-hctariff"></a>

### `heating.tariff` — the high / low tariff (house panel) — `hcTariff`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [HEATING.md](HEATING.md#the-house-panel).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `high_state` | string | `"on"` |  |
| `blocks_heating` | boolean | `false` | since 8.26.0 |

<a id="t-hcsupply"></a>

### A main supply row (`heating.supply` item) — `hcSupply`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [HEATING.md](HEATING.md#the-house-panel).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `name` | string |  |  |

<a id="t-hclog"></a>

### `heating.log` — the event log (7.5.0, admins) — `hcLog`

Guide: [HEATING.md](HEATING.md#event-log).

| Key | Type | Default | Notes |
|---|---|---|---|
| `days` | number | `7` |  |
| `cooking` | list of [`hcEnt`](#t-hcent) |  |  |
| `overload` | list of [`hcEnt`](#t-hcent) |  |  |
| `phases` | list of [`hcEnt`](#t-hcent) |  |  |
| `boiler_phases` | list of [`hcEnt`](#t-hcent) |  | since 7.5.1 |
| `breaker` | number |  |  |
| `boiler_amps` | number |  |  |
| `entities` | list of [`hcEnt`](#t-hcent) |  |  |

<a id="t-hcent"></a>

### An entity of `heating.log` (a plain entity id, or `{entity}`) — `hcEnt`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [HEATING.md](HEATING.md#event-log).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |

<a id="t-hcstrategy"></a>

### `heating.strategy` — is the heater's flow temperature right (8.0.0, admins) — `hcStrategy`

Guide: [HEATING.md](HEATING.md#strategy).

| Key | Type | Default | Notes |
|---|---|---|---|
| `flow` | entity id |  |  |
| `journal` | entity id |  |  |
| `outdoor` | entity id |  |  |
| `blocked` | entity id **or** boolean **or** [`hcBlocked`](#t-hcblocked) |  |  |
| `rooms` | list of [`hcStratRoom`](#t-hcstratroom) |  |  |
| `lower_below` | number | `60` |  |
| `ideal_to` | number | `90` |  |
| `raise_above` | number | `95` |  |
| `tolerance` | number | `0.3` |  |
| `settle_days` | number | `3` |  |
| `step_lower` | number | `1` |  |
| `step_raise` | number | `2` |  |
| `energy` | entity id |  |  |
| `forecast` | entity id |  |  |
| `frost_delta` | number | `2` |  |
| `signature_days` | number | `21` |  |

<a id="t-hcblocked"></a>

### `heating.strategy.blocked` — when the heating may not run — `hcBlocked`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [HEATING.md](HEATING.md#strategy).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `state` | string | `"Stopped"` |  |

<a id="t-hcstratroom"></a>

### A room's role in the strategy (`heating.strategy.rooms` item) — `hcStratRoom`

A bare `climate` string is accepted as the short form (`- light.kitchen`). Guide: [HEATING.md](HEATING.md#strategy).

| Key | Type | Default | Notes |
|---|---|---|---|
| `climate` | entity id |  |  |
| `role` | `evaluated` · `passive` · `excluded` | `"evaluated"` |  |
| `flowmeter` | entity id |  | since 8.0.0 |

## Floor plan page

<a id="t-floorplan"></a>

### `floorplan:` of a room — `floorplan`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `strip` | boolean | `true` | since 8.6.1 |
| `theme` | `night` · `clay` · `neon` · `blueprint` · `thermal` · `tiles` · `sketch` | `"night"` |  |
| `theme_by` | [`fpThemeBy`](#t-fpthemeby) |  |  |
| `projection` | `auto` · `top` · `oblique` · `iso` | `"auto"` |  |
| `rotate` | number **or** `auto`, or `{portrait, landscape}` of it | `"auto"` |  |
| `mirror` | `none` · `horizontal` · `vertical` · `both` | `"none"` | since 6.49.0 |
| `quality` | `auto` · `high` · `low` | `"auto"` |  |
| `wall` | [`fpWall`](#t-fpwall) |  |  |
| `temperature_range` | list of number |  |  |
| `overrides` | object |  |  |
| `transition` | `zoom` · `fade` · `none` |  |  |
| `transition_duration` | number **or** string |  |  |
| `source` | [`fpSource`](#t-fpsource) |  |  |
| `trace` | [`fpTrace`](#t-fptrace) |  |  |
| `rooms` | list of [`fpRoom`](#t-fproom) |  |  |
| `openings` | list of [`fpOpening`](#t-fpopening) |  |  |
| `presence` | boolean **or** entity id **or** list of [`fpEntity`](#t-fpentity) |  | since 6.48.0 |
| `layers` | [`fpLayers`](#t-fplayers) |  | since 6.48.0 |
| `items` | list of [`fpItem`](#t-fpitem) |  | since 6.48.0 |
| `vacuums` | list of [`fpVacuum`](#t-fpvacuum) |  | since 6.50.0 |
| `attention_sections` | list of string |  | since 6.50.0 |
| `clean_mode` | `dry` · `wet` · `both` | `"dry"` | since 6.50.0 |
| `clean_dashboard` | string |  | since 7.8.0 |
| `trail_mode` | `always` · `cleaning` | `"always"` | since 6.50.0 |
| `background` | [`fpBackground`](#t-fpbackground) |  | since 6.50.0 |
| `heating` | [`fpHeating`](#t-fpheating) |  | since 7.1.0 |
| `lenses` | list of string |  | since 7.3.0 |
| `lens` | `overview` · `lights` · `heating` · `cleaning` | `"overview"` | since 7.3.0 |
| `dock` | boolean **or** [`ovDock`](#t-ovdock) |  | since 7.3.0 |
| `pause_banner` | boolean | `true` | since 7.3.0 |

<a id="t-fproom"></a>

### A plan room (`floorplan.rooms` item) — `fpRoom`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `room` | string |  |  |
| `name` | string |  |  |
| `polygon` | list of values |  |  |
| `floor` | `wood` · `vinyl` · `tile` · `carpet` · `concrete` · `none` | `"wood"` |  |
| `floor_color` | colour |  | since 6.49.0 |
| `label_at` | list of number |  | since 6.50.0 |
| `anyvac_room` | string |  |  |
| `area` | string |  | since 7.8.0 |
| `lights` | entity id **or** list of [`fpLight`](#t-fplight) |  |  |
| `climate` | entity id |  |  |
| `temperature` | entity id |  |  |
| `humidity` | entity id |  |  |
| `media` | entity id **or** list of [`fpEntity`](#t-fpentity) |  | since 6.48.0 |
| `loop` | boolean | `true` | since 7.1.0 |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |

<a id="t-fplight"></a>

### A plan room light — `fpLight`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |

<a id="t-fpopening"></a>

### A door or window (`floorplan.openings` item) — `fpOpening`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `type` | `door` · `window` | `"door"` |  |
| `at` | list of number |  |  |
| `width` | number | `0.8` |  |
| `entity` | entity id |  | since 6.49.0 |
| `cover` | entity id |  | since 6.49.0 |
| `blind_type` | `roller` · `venetian` · `day_night` | `"roller"` | since 6.49.0 |
| `invert` | boolean |  | since 6.49.0 |
| `mirror` | boolean |  | since 6.49.0 |
| `outward` | boolean |  | since 6.49.0 |
| `tap_action` | [action](#t-action) |  | since 6.49.0 |
| `hold_action` | [action](#t-action) |  | since 6.49.0 |

<a id="t-fpitem"></a>

### A marker or label (`floorplan.items` item) — `fpItem`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `type` | `marker` · `label` | `"marker"` |  |
| `at` | list of number |  |  |
| `entity` | entity id |  |  |
| `attribute` | string |  |  |
| `icon` | string |  |  |
| `name` | string |  |  |
| `show_state` | boolean |  |  |
| `prefix` | string |  |  |
| `suffix` | string |  |  |
| `decimals` | number |  |  |
| `active_state` | any |  |  |
| `color` | colour |  |  |
| `size` | length |  |  |
| `text` | string |  |  |
| `tap_action` | [action](#t-action) |  |  |
| `hold_action` | [action](#t-action) |  |  |

<a id="t-fpvacuum"></a>

### A vacuum (`floorplan.vacuums` item) — `fpVacuum`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |
| `transform` | [`fpTransform`](#t-fptransform) |  |  |
| `color` | colour |  | since 6.51.0 |
| `mop_color` | colour |  | since 6.51.0 |
| `mop_opacity` | number |  | since 6.51.0 |

<a id="t-fptransform"></a>

### `transform:` of a vacuum — `fpTransform`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `rotation` | number |  |  |
| `x` | number |  |  |
| `y` | number |  |  |
| `rooms` | number |  |  |
| `rms` | number |  |  |
| `frame` | string |  | since 7.4.0 |

<a id="t-fpheating"></a>

### `floorplan.heating` — floor heating loops and feeds — `fpHeating`

Guide: [FLOORPLAN.md](FLOORPLAN.md#floor-heating).

| Key | Type | Default | Notes |
|---|---|---|---|
| `pitch` | number | `0.2` |  |
| `margin` | number | `0.25` |  |
| `flow` | boolean | `true` |  |
| `manifold` | list of number |  |  |
| `passes` | list of [`fpPass`](#t-fppass) |  |  |

<a id="t-fppass"></a>

### A pass through a wall (`floorplan.heating.passes` item) — `fpPass`

Guide: [FLOORPLAN.md](FLOORPLAN.md#floor-heating).

| Key | Type | Default | Notes |
|---|---|---|---|
| `at` | list of number |  |  |

<a id="t-fplayers"></a>

### `floorplan.layers` — `fpLayers`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `lights` | boolean | `true` |  |
| `heating` | boolean | `true` |  |
| `labels` | boolean | `true` |  |
| `presence` | boolean | `true` |  |
| `media` | boolean | `true` |  |
| `attention` | boolean | `true` |  |
| `vacuum` | boolean | `true` |  |
| `items` | boolean | `true` |  |
| `openings` | boolean | `true` | since 6.49.0 |
| `cleaning` | boolean | `false` | since 6.50.0 |
| `trail` | boolean | `true` | since 6.50.0 |

<a id="t-fpentity"></a>

### A presence / media entity — `fpEntity`

A bare `entity` string is accepted as the short form (`- light.kitchen`). Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `entity` | entity id |  |  |

<a id="t-fpbackground"></a>

### `floorplan.background` — the photo background — `fpBackground`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `image` | image URL |  |  |
| `x` | number |  |  |
| `y` | number |  |  |
| `scale` | number |  |  |
| `width_px` | number |  |  |
| `height_px` | number |  |  |
| `rotation` | number |  |  |
| `opacity` | number |  |  |
| `floors` | boolean |  |  |
| `fiducials` | list of values |  |  |
| `frame` | string |  |  |

<a id="t-fpthemeby"></a>

### `floorplan.theme_by` — `fpThemeBy`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `portrait` | `night` · `clay` · `neon` · `blueprint` · `thermal` · `tiles` · `sketch` |  |  |
| `landscape` | `night` · `clay` · `neon` · `blueprint` · `thermal` · `tiles` · `sketch` |  |  |
| `dark` | `night` · `clay` · `neon` · `blueprint` · `thermal` · `tiles` · `sketch` |  |  |
| `light` | `night` · `clay` · `neon` · `blueprint` · `thermal` · `tiles` · `sketch` |  |  |

<a id="t-fpwall"></a>

### `floorplan.wall` — `fpWall`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `height` | number |  |  |

<a id="t-fpsource"></a>

### `floorplan.source` — where the plan came from — `fpSource`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `anyvac` | entity id |  |  |
| `frame` | string |  |  |
| `imported` | string |  |  |
| `origin_px` | list of number |  |  |
| `mm_per_px` | number |  |  |

<a id="t-fptrace"></a>

### `floorplan.trace` — the image traced in the studio — `fpTrace`

Guide: [FLOORPLAN.md](FLOORPLAN.md).

| Key | Type | Default | Notes |
|---|---|---|---|
| `image` | image URL |  |  |
| `x` | number |  |  |
| `y` | number |  |  |
| `scale` | number |  |  |
| `width_px` | number |  |  |
| `height_px` | number |  |  |
| `opacity` | number |  |  |

