# Troubleshooting

[← Back to README](../README.md) · [Getting started](GETTING_STARTED.md) · [Room Card Studio](STUDIO.md) · [Floor plan](FLOORPLAN.md) · [Reference](REFERENCE.md)

**First, the version.** Home Assistant's card editor shows the installed version next to the
card's name (`Room Overlay Card v7.0.0`). If it is not the version you installed, the browser still
runs the old file — see the first section.

---

## An update does not show

- **Hard-refresh** the browser (`Ctrl+Shift+R`, on a Mac `Cmd+Shift+R`). On a wall tablet or in
  the companion app, reload the dashboard or restart the app; a kiosk browser may need its cache
  cleared.
- **"Configuration error" on the whole card right after an update to 8.1.0 or older?** Those
  releases were public a minute or two before their files (the card, the studio and the floor plan
  renderer) were attached, and an update in that window installed a source file instead. Open the
  card in the Marketplace → **⋮ → Install another version** and install the same
  version again (in HACS: **⋮ → Redownload**), then clear the browser cache. Newer releases appear
  with their files.
- **A manual install:** all three files must be replaced together. A new card with an old studio
  file (or the other way round) can fail in odd ways.

## "Custom element doesn't exist: room-overlay-card"

The dashboard resource is missing or wrong. **Settings → Dashboards → ⋮ → Manage resources** must
list `/local/room-overlay-card.js` (manual install) or the Marketplace's `/local/community/…` path
(HACS: `/hacsfiles/…`, which keeps working), type **JavaScript module**. The Marketplace and HACS
add it by themselves — except when your resources are kept in YAML; after adding it by hand,
hard-refresh.

## "Studio file … not found" / "Floor plan file … not found"

The studio (`room-overlay-card-studio.js`) and the floor plan renderer
(`room-overlay-card-floorplan.js`) are separate files, loaded from the same folder as
`room-overlay-card.js` the first time they are needed. The Marketplace and HACS install them with every release
(see [an update does not show](#an-update-does-not-show) if one is missing). A manual install
needs all three files in the same folder; only `room-overlay-card.js` needs a resource entry.

## The studio cannot save

The studio saves where it was opened from ([Saving](STUDIO.md#saving)):

- **Opened from Home Assistant's card editor:** *Apply & close* hands the config back to the
  dialog — you still press **Save** there.
- **Opened from the dashboard (✎ Studio):** it saves straight to the dashboard, unless it cannot.
  Then the primary button is **Copy YAML** and the status bar says why:
  - *not an administrator* — only administrators can change dashboards in Home Assistant;
  - a **YAML-mode** or generated dashboard — Home Assistant cannot write it; copy the YAML into
    your dashboard file;
  - the card is not part of a dashboard (a preview, another card's popup).
- **"Changed elsewhere":** the card was saved from another tab or device since you opened the
  studio. The studio refuses to overwrite it silently; overwrite on purpose, or copy the YAML and
  reopen.

## No ✎ Studio button on the dashboard

The button appears only in the dashboard's edit mode, only for administrators. In a *sections*
view Home Assistant covers each card with its own click-to-edit layer: click the card, then **Open
Studio** in its editor.

## Where is the old tabbed editor?

Since 7.0 Home Assistant's card editor shows a launcher. The tabbed editor of 6.x (Classic editor,
the studio's *All settings* tab) was removed in 7.6.0 — the studio covers all of it. Where each of
its parts is now: [STUDIO.md → The launcher](STUDIO.md#the-launcher).

## The config check reports a problem

The studio's status bar checks the config against the schema:

- **unknown key** — a typo, or a key from another card. Every valid key is in the
  [reference](REFERENCE.md).
- **expected …, got …** — a value of the wrong type or outside the allowed list.
- **v3 key — migrated on load** — an old layout key; the card converts it in memory. Open the
  editor and save to keep the converted form.
- **no room has this id** / **no section has this id** (7.0.2) — a `switch-room` or `open-section`
  action, a `section:` tag, the overview's `grid.rooms` / `dock.sections` or the floor plan's room
  binding names something that is not in the card (often after a rename done by hand).
- **… has no "nav" / "lights" / "cards_above" / "cards_below" region in any layout profile**
  (7.0.2) — a layout profile shows only the regions its `place:` holds. The navigation, light
  controls or companion cards are configured, but no profile gives them a place, so they are never
  drawn. (One profile without them is a design and is not reported.)
- An element **id with spaces or other characters** outside `A-Z a-z 0-9 _ -` (the browser console
  warns about it) can break selection; rename it with the **ID** field of its form.

## A phone shows the wrong layout

The card picks the **portrait** or **landscape** profile from the shape of the space it gets, not
from the device. A tall card on a wide screen is portrait. To pin a device, see `layout.orientation`
in [LAYOUT.md](../LAYOUT.md).

## Floor plan and AnyVac

- **"No AnyVac map sensor found"** — the import reads the map from
  [AnyVac](https://github.com/Michailjovic/anyvac), which publishes it as
  `sensor.<vacuum>_anyvac_map`. Install it, or draw the plan / trace a picture instead.
- **No vacuum on the plan:**
  - the `vacuum` layer is off (`layers: {vacuum: false}`);
  - `vacuums:` lists other vacuums — without the list, only the vacuums in the frame the plan was
    imported from are shown;
  - a vacuum mapped in **another home frame** must be aligned first: the studio's **Vacuums**
    panel aligns it by the rooms both maps share (same room names in the Roborock app).
- **The vacuum is mirrored or rotated against the plan** — the plan was mirrored (`mirror`) or
  turned (`rotate`) after the alignment, or the vacuum's map is mirrored against the one the plan
  came from. Re-align it in the **Vacuums** panel.
- **The position jumps every 30 seconds instead of moving smoothly** — the card follows AnyVac's
  `live` attribute (every 3 s) when the vacuum publishes it; without it, only the map refresh
  moves the robot. Check the vacuum's AnyVac sensor for a `live` attribute while it cleans.
- **The trail stays after cleaning** — by design, as in AnyVac's own card: the last run stays until
  the next one. `trail_mode: cleaning` shows it only while a vacuum is cleaning; layer `trail: false`
  hides it.
- **A dry and wet clean went to one vacuum, which did both** *(7.8.0)* — Room Card sends AnyVac only
  the rooms and the mode; AnyVac picks the vacuums by their roles. Set the roles in AnyVac (1.66:
  the integration's options → *Vacuum roles*, or `anyvac.set_vacuum_role`); with every vacuum on
  `auto` a vacuum that can mop may get both passes. The cleaning panel shows each vacuum's role and
  AnyVac's plan before you start.
- **Starting a room during a clean cancelled the running one** — not since 7.8.0: while AnyVac runs
  a job, the panel and a hold on a room add the room to it (`anyvac.edit_job`).
- **Without AnyVac nothing can be queued** *(7.8.0)* — the plan rooms need a Home Assistant area
  (the room on the plan → *Cleaning* → *Home Assistant area*, or an area of the same name), the
  vacuum must support `vacuum.clean_area`, and its segments must be mapped to areas in Home
  Assistant (the vacuum's settings → *Map vacuum segments to areas*).

## Still stuck

Open an [issue](https://github.com/Michailjovic/Room-Card/issues/new/choose) with the version, the
card's YAML (Copy YAML in the studio) and what the browser console says.
