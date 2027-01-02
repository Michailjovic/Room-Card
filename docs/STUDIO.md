# Room Card Studio

[← Back to README](../README.md) · [Getting started](GETTING_STARTED.md) · [Configuration](CONFIGURATION.md) · [Reference](REFERENCE.md) · [Floor plan](FLOORPLAN.md) · [Troubleshooting](TROUBLESHOOTING.md)

Room Card Studio is the card's editor (since 7.0; built from v6.41.0 on). It takes the whole
screen, above Home Assistant's own dialog, and shows the real card large on a live canvas next to
a form for whatever is selected. Everything can be built here without writing YAML: rooms from
Home Assistant's areas, elements placed and sized on the image, sections, the overview page and
floor plan pages.

![Room Card Studio: the outline on the left, the live card on the canvas, the form on the right](../screenshots/studio.webp)

You can try it without installing anything in the [live demo](https://michailjovic.github.io/Room-Card/) (*✎ Open Studio*).

---

## Opening the studio

- **From Home Assistant's card editor** (*Edit* on the card): the editor shows a short
  [launcher](#the-launcher) with **Open Studio**.
- **From the dashboard:** switch the dashboard to edit mode (the pencil) and press **✎ Studio** on
  the card. It saves straight to the dashboard — handy on a wall tablet. (In a *sections* view HA
  covers each card with its own click-to-edit layer: click the card, then **Open Studio** in the
  editor.) The button appears for administrators only.

### The launcher

Home Assistant's card editor (the dialog opened by *Edit* on the card) no longer holds the whole
editor. It shows:

- **Open Studio** — the primary button; on a card with nothing configured yet, **Start with the
  wizard** comes first instead. A one-line summary says what the card holds (rooms, the overview
  page, floor plan pages, sections).
- **Basics:** *Haptic feedback* (`haptic`), and *Edit mode (legacy)* only on a card that still has
  `test_mode: true`, so it can be switched off.
- **YAML:** Home Assistant's own *Show code editor* at the bottom of the dialog, or **YAML** in the
  studio's toolbar.

The tabbed editor of 6.x ("Classic editor", the studio's *All settings* tab) was removed in
**7.6.0**: everything it offered is in the studio. Where the things it had are now:

| In the tabbed editor | In the studio |
|---|---|
| The element tabs | Select the element (canvas or outline) → its Properties form |
| Layout tab (rows, regions per orientation, aspect, height) | **Whole card → Layout** |
| Rooms & menu: rooms, ▲▼, **+ Overview** | The outline: **+ Room**, **+ Overview page**, ↑ ↓ on the room row; **Wizard** for rooms from HA areas; **+ Floor plan page** |
| Convert to multi-room | **+ Room** on a single-room card |
| Navigation menu | The **Room strip** row under *Whole card* in the outline |
| "Map this device" (browser_mod) | **Whole card → Behaviour**, under the presence sensor — shown where browser_mod runs |
| Sections tab, recipes | The *Sections* rows in the outline, **+ Add section** |
| `card_id`, `grid_options`, `view_layout`, `card_mod` | **Whole card → Dashboard & advanced** |
| Haptics | The launcher's *Haptic feedback*, or Whole card → Behaviour |
| YAML of one element | Its form → *Advanced (YAML)*, or *Edit as YAML* on a field |
| An embedded card's own editor | The *Cards here* box under its field — also popups in actions (8.0.0) |
| Untagged devices scan | Not carried over — the wizard's contents step offers the devices of each area |

## The wizard

The wizard (v6.46.0) builds a card from Home Assistant's areas. **Start with the wizard** in the
launcher opens it, so does opening the studio on the placeholder card the card picker adds, and
**Wizard** in the studio's toolbar works at any time. It takes five steps:

1. **Rooms:** one per Home Assistant area (by floor), with the area's name, icon, picture and
   aliases (as `area_match`). Rooms without an area can be added by name, or the card can be **one
   room** for one area.
2. **Pictures:** the area's picture is filled in; otherwise a URL (`/local/…`), an **upload**
   (stored in Home Assistant like area pictures, made smaller first — see [Pictures](#pictures)) or a camera. A room without one shows a
   placeholder sketch until you set it.
3. **Contents:** each area's lights as light controls, optionally its devices as icons to drag
   into place, and sections from recipes (offered when Home Assistant has the devices they need).
4. **Navigation** (a new multi-room card): the room strip's style and position, an overview page
   first, a presence sensor to follow.
5. **Review:** the result as YAML.

On a new card the wizard replaces the placeholder. On an existing card it adds rooms for the
areas the card does not have yet and leaves everything else alone; a single-room card becomes
room 1 first. One Undo takes it back.

## The workspace

| | |
|---|---|
| ![Switching the canvas between tablet, tablet portrait and phone](../screenshots/studio-frames.webp) | ![Live: the canvas works like the card — tapping the light pills](../screenshots/studio-live.webp) |
| *Device frames: Tablet, Tablet portrait, Phone* | *Live: the canvas works like the card on the dashboard* |

```
┌ toolbar: room · frame (Fit / Tablet / Tablet portrait / Phone) · Arrange / Live · Add · undo / redo · YAML · History · Save ┐
│ outline: pages · on the image · around it · whole card │ canvas — the real card, live states │ inspector: the Properties form │
└ status bar: config check · unsaved changes · where Save goes ┘
```

**Selecting.** Click an element on the canvas or its row in the outline (or drag it) — the
canvas, the outline and the inspector follow; the inspector shows the element's form. *(7.7.0)*
In *Arrange* a click on what is around the image opens its settings too: the room strip (not a
room's thumbnail — that switches the room), the light pills, the cards above / below, a blind's
control (that blind, on its *Control beside the image*).
The canvas bar shows the selection with **Duplicate**, **Copy** and **Delete** (and **Paste**
once something is copied), so all of it works on a touch screen too. An element the room only
*inherits* from the shared defaults is opened in **All rooms**, where it lives.

## Where is what

![A map of Room Card Studio, its parts numbered](../screenshots/studio-map.webp)

![The overview page in the studio: its parts in the outline, the live page on the canvas](../screenshots/studio-overview.webp)

*The numbers of the map: 1 page · 2 device frames · 3 Arrange / Live · 4 Add, Wizard, Undo / Redo ·
5 YAML, History, Save · 6–9 the outline: pages, ‹room› on the image, around the image, whole card ·
10 canvas · 11 the selection · 12 where you are · 13 its form · 14 status. The same map with a line
per part is in the [README](../README.md#room-card-studio).*

*(7.7.0)* The outline is the table of contents, in four places from top to bottom as on the
screen. Each row opens a small form about one thing. **The colour of a row says what the thing
does** — the same colour marks its form in the inspector:

| Colour | What it does | Rows |
|---|---|---|
| blue | navigation | the pages, the room strip, the room in the strip, its tile on the overview |
| amber | control — you tap it | zones, icons, blinds, vacuums, the light pills |
| teal | information — you read it | labels, gauges, badges, embedded cards, cards above / below, section panels |
| violet | atmosphere | weather & filters, light glows, overlay images |
| coral | heating | the heating controller |
| grey | the card's technical settings | layout, behaviour, All rooms, dashboard & advanced |

| Place | Row | Its form |
|---|---|---|
| **Pages** | each room | name, id, icon, Home Assistant area, the photo or camera |
| | the overview page | name, id, icon (its parts are listed under it, below) |
| | a floor plan page | its settings; rooms, doors and markers are drawn on the canvas ([below](#floor-plan-pages)) |
| | **+ Room · + Overview page · + Floor plan** | add a page; ↑ ↓, duplicate, copy, delete on the room's row |
| **‹Room› · on the image** | Weather & filters | the photo by state, the weather on the photo, filters by state and by brightness, a tap on the photo |
| | ↳ *The photo follows the daylight* | *(8.2.0)* a switch, the weather entity, the blind, and sliders for the night and the day look |
| | each kind of element | its elements; a long list folds by kind; search by id, entity, icon |
| **‹Overview› · on the page** | Room tiles (with *Use the new overview*, 8.4.0) · Weather and the home · Header · Side cards · Dock and signals · Look | the parts of `overview:` |
| **Around the image** | Light pills | the lights, their look, the bulb of the whole room, Adaptive Lighting, presets and moods (`light_controls`) |
| | Cards above / below | `cards_above`, `cards_below` |
| | In the room strip | hidden, the room's mini, its chips |
| | Tile on the overview | `overview_tile`: name, chips, focus, what a tap does |
| **Whole card** | Room strip | `nav:` — style, position, live minis, chips, cards |
| | Section panels | each section; **+** adds one, blank or from a recipe. Under *Content*: a [panel](PANELS.md) for appliances, water, dehumidifiers, cleaning, the weather, a computer *(8.10.0 – 8.16.0)* arrivals *(8.31.0)* or a charger *(8.33.0)*, tiles, or one card |
| | Heating | `heating:` — rooms, quick setting, quick mode, house panel, administration |
| | Shared actions *(8.5.0)* | `actions:` — popups and actions used in many places; each is a row of its own under it *(8.20.0)*, so a remote is one click away |
| | Layout | rows, columns and regions per orientation; the image frame |
| | Behaviour | following presence (and this device's sensor with browser_mod), the room in the address, the return to the overview *(8.5.0)*, haptics, the hold ring, zoom, parallax |
| | All rooms (defaults) | what every room gets unless it has its own — the outline then shows *All rooms · on the image* |
| | Dashboard & advanced | `card_id`, `grid_options`, `view_layout`, `card_mod` |

**The inspector** says where you are and how far a change reaches:

- the path at the top (*Bedroom › On the image › Control*), in the row's colour;
- the icon and the name, one sentence about what the thing is;
- *this room only*, *all rooms* (All rooms, or something a room inherits) or *whole card*.

A room without light pills of its own shows the ones every room gets, with **Own for this room**
(a copy for this room) and **Open in All rooms**.

**Every element has the same groups, in the same order:** *What drives it* (entity, attribute,
template, value range…), *Look* (icon, colours, font, shape, animation…), *Control beside the
image* (blinds), *Position & size*, *Actions*, *Visibility*, *Links* (section, tile, the mini),
*Calibration* (a blind's day / night slats — dashed, rarely needed) and *Advanced (YAML)*. A form
opens with its first group unfolded.

**Language.** The studio follows Home Assistant's language: English, or Czech — the outline, the
forms, the field names and their one-line hints.

## Properties

*Properties* (v6.44.0, sub-forms and card-level forms since v6.45.0, one form per thing since
7.7.0) is the inspector: a form for what the outline or the canvas selected — see
[Where is what](#where-is-what).

The fields come from the card's schema, in the groups above. A field's name is written in words,
with a short hint under it where the name alone does not say what it does:

- **Entity:** type to search by id, name or area; the element's usual domains come first; the
  live state is shown under the field and an unknown entity is flagged.
- **Icon:** searches Home Assistant's own icon list (name and keywords), with a preview.
- **Colours** (swatch or any CSS colour), **lengths** (`10%`, `24px`), numbers, choices (a list),
  templates, image paths (with a thumbnail).
- **Actions:** pick the type (more info, toggle, navigate, URL, perform action, open section,
  switch room, groups…), then its own fields. Changing the type keeps `confirmation` / `haptic`.
- **Sub-forms and lists:**
  - an option that holds an object opens as a sub-form (a blind's cover control, an element's
    tile, the overview page…);
  - a list has one row per item with **add, move up / down, remove** (section tiles, light-control
    entities, nav chips, cover presets…);
  - **Edit as YAML** switches any of them to YAML and back.

  An on/off or entity setting that can take more options (`control: true`, `overview: true`,
  `weather_overlay: weather.home`) has **More options…**.
- **Suggestions:** *Section* and *Group* fields list the ids in the card; `area_match` lists Home
  Assistant's areas. Any other value can still be typed.
- **Conditions** *(8.20.0)* — when something shows, when a film runs, when a program counts as chosen: an entity, a test (*is*, *is not*,
  a comparison, a range), a value, and with more of them whether all or at least one must hold. States are offered from the entity, more
  of them are separated by commas, and an attribute can be tested instead of the state. *Holds now / Does not hold now* follows Home
  Assistant live. A condition that mixes *and* with *or* stays YAML.
- **A value that depends on a condition** (`color`, `icon`, `label`, an overlay's opacity and filter…) has a link to switch from one value
  to *When … value, otherwise … value*.
- **YAML** for embedded card configs and data of services. Invalid YAML is shown and not saved.
- **Embedded cards in their own editors** (8.0.0). Under every field that holds a Lovelace card —
  an embedded card's `card`, a section's `content`, the room strip's cards, cards above / below the
  image, the overview's side and header cards, and **the content of a popup in any
  action** (also inside *if / then / else*, marked *if true* / *otherwise*) — the box *Cards here*
  lists each card with its type, name and place; the cards inside a stack are indented under it.
  A click opens the card's **own** visual editor, the one Home Assistant shows for it on a
  dashboard, in a dialog with a live preview; a stack opens in Home Assistant's stack editor (a tab
  per card, reorder, add).
  - **Apply** writes only that card back where it was (a strip item keeps its `media` / `height`, a
    popup its condition and title) as one undo step; **Cancel** drops the changes, and so does Esc
    while nothing has changed.
  - **Choose a card…** (an empty card field, a popup without content) and **Add a card…** (card
    lists) open Home Assistant's card picker, then the chosen card's editor. *Manual* in the picker
    writes the card as YAML.
  - **YAML / Visual editor** in the dialog switches between the two. A card without a visual editor
    of its own (e.g. `button-card`, marked *no visual editor* in the list) opens as YAML.
- **On the canvas** (*Arrange*, 8.0.2) a click on an embedded card — the room strip's cards, the
  overview page's header and side cards, the cards above / below the image — opens it in its own
  editor straight away, with its form beside it. Hovering outlines it.
- **Popup** *(8.25.0, the card's own; Popup (browser_mod) is beside it)* is an action type of its own: *Title*, *Size* and *Content (a card)*. Its cards come first, the YAML of the content is folded under them.
- **Depending on a condition** *(8.20.0)* is one too: *When*, *Then* and *Otherwise*, each with an action of its own.
- **Share this action** *(8.5.0)*, under a popup, a service call or a conditional action, moves it among the
  [shared actions](CONFIGURATION.md#shared-actions) and uses it here and everywhere the same one is written.
  The type *Shared action* then has links to edit it and to put a copy back.
- **Inherited settings:** a room field left empty shows the shared value from All rooms as its
  placeholder.
- **Advanced (YAML)** shows profile overrides (`portrait:` / `landscape:`) and any key the form
  does not know. They are kept exactly as they are.

A field changes only its own key when you leave it (Tab / Enter / click elsewhere). Problems the
config check finds are shown under the field they are about, as a dot in the outline and as a red
ring on the canvas; a collapsed part of the form with a problem inside gets a dot. The **ID** field
renames the element (the selection follows); renaming a section or a group also updates what
refers to it.

### A projection screen

*(8.20.0)* Select the screen under *Blinds*, then *Look*:

- **Film on the screen** — when it runs, whose picture it shows, and **Light around the screen**, a slider. **Show it on the canvas** lowers
  the screen and runs the film there, whatever the projector does; *What if* above the canvas names it and puts it back.
- **Visible part › Draw it on the photo** — the canvas goes closer and shows the corners of the part that is seen. Drag a corner; the point in
  the middle of an edge adds one, Delete or a double click removes one; **Whole area** starts over, **Done** or Esc ends it. Works on every
  blind.

The form of a blind offers only what its kind reads (no slats on a screen).

### A water heater

*(8.28.0)* **+ Add → Water heater**, draw a box over the front of the boiler on the photo: that is the glass. What the water panel already knows
is filled in, the rest is in the form. **Show it heating** tries it on the canvas. *Thermometer on the photo* and *Fan* are set by three sliders each.
*(8.30.0)* **Fit it on the photo** puts the glass where it belongs: drag inside to move it, the middle of an edge to resize it, a corner to turn
it the way the boiler stands. The thermometer and the fan (dashed circles) are dragged there too. *Arch of the top* and *Roundness of the corners*
are sliders in the form. The button is also in the bar above the canvas; a TV, a lit surface and a boiler of the heating are fitted the same way.

A tap zone usually lies over the picture. Click once more on the same place, or press *Under it: …* in the bar, to select the picture.

### The kitchen

*(8.32.0)* **+ Add → Oven, Dishwasher, Cooking** or **Parked robot vacuum**. The box of an oven is the glass of its door, the one of a dishwasher
its whole front, the one of cooking reaches from the cooker hood down to the hob. The dashed circle is where the steam rises from, or the
light of the robot. *Set the time on the floor* lays the time of the dishwasher in front of it. A glass door becomes a wall of glass blocks
under **It is**.

### A mirror, a computer, a massage chair and a caption; a fogged mirror, a shower and a toothbrush

*(8.34.0)* All under **+ Add**. Draw the box, then **Fit it on the photo**; dashed circles are the parts to drag onto their place: the head of the shower, the knob of
the chair, the number in the fog. For a **Mirror** also set **Where the window is in it**: its corners may lie outside the glass. A **Caption** has *Shorter names*:
*Add a name* takes what the sensor says now.

**The visible part** of any element is drawn with the button next to its *Clip path*, as for a blind: the panes of a window, a cabin of glass.

### A charger, a dehumidifier and a TV that turns itself off

*(8.33.0)* **+ Add → Charger**: draw the box around the charger with room above it and beside it, drag the dashed circle onto its top, and set how flat the
ring is. **Dehumidifier**: the box is its front, the dashed circle is where the air comes out. For a TV fill in **Turns itself off by**;
*Show how it goes dark* plays it on the canvas.

### A washing machine, doors, the network, the switchboard and the lock

*(8.31.0)* **+ Add → Washing machine, Glass door, Network cabinet, Power of the home** or **Door lock**, draw a box over it on the photo, then
fit it: inside moves it, an edge resizes it, a corner turns it. The box of a washing machine is its round door; the dashed circle is the glass
with the laundry, and *Set its display on the photo* says where the time is written. For a glass door choose the room under **Leads to**.
What a panel of the card already knows (the appliance, the lock) is filled in. **Show it at work** tries it on the canvas.

### A boiler of the heating

*(8.29.0)* **+ Add → Heating boiler**, draw a box over the front of the boiler on the photo and drag the four corners onto the corners of its
door. Its power comes from the water panel, the rooms are the thermostats this card knows. **Set its display on the photo** does the same with
the boiler's own display, where a sign of its state is then shown; *Without a display* takes it away. **Show it heating** tries it on the canvas.

### A lit surface

*(8.24.0)* **+ Add → Lit surface**, draw a box over the lamp on the photo and drag the four corners onto the corners of its shade or panel. It
shines on the canvas while you set it. In the form choose the light or the group, the shape (with corners, or round), how round the corners are and how strong the glow is.

### A TV

*(8.21.0)* **+ Add → TV**, draw a box over the TV on the photo. The canvas goes closer: drag the four corners onto the corners of the screen and
press **Done**. In the form choose the player whose picture it shows and when the TV is on; **Set the corners on the photo** opens the corners
again. The film runs on the canvas while you set them, whatever the TV does.

## Several at once

Since v6.43.0:

- **Shift / Ctrl / ⌘ click** on the canvas or in the outline adds an element to the selection,
  or takes it out; **Ctrl+A** selects every visible, unlocked element of the room. The others get
  a dashed outline; the last one clicked keeps the handles.
- Dragging any selected element moves them all.
- The selection bar then offers **align** (left / centre / right / top / middle / bottom) and,
  from three elements, **distribute** with equal gaps. Both measure what you see on the canvas
  and change `top` / `left`; positions not written in `%` are left alone (the bar says how many).
- Duplicate, copy / paste and delete apply to the whole selection.

**Layers.** Each type in the outline has an eye (hide it on the canvas) and a lock (it cannot be
selected or dragged). Handy for reaching a small icon under a large zone. This only changes the
studio's view — the card on the dashboard is not affected.

**Rooms.** The current room in the outline has **duplicate**, **copy** (paste it into this or
another card — a *Paste room* line appears) and **delete**. A copy gets a unique id and a
"(copy)" name; its `area_match` is left out so presence keeps following the original.

## Moving, resizing, adding

**Zoom** *(8.22.0)*, in the bar above the canvas while one element is selected, brings the canvas closer until the element takes up 60 % of its
width or height (at most five times closer), with the element in the middle. There it snaps to 0.1 % instead of 0.5 %, and only the element
itself takes the pointer, so a window under a rolled up screen can be moved too. A weather window is shown with the blinds open meanwhile.
**Whole picture**, Esc or selecting something else goes back.

| | |
|---|---|
| ![Select an element in the outline, drag it on the canvas, undo](../screenshots/studio-move.webp) | ![Add → Zone, then drag a box on the picture](../screenshots/studio-add.webp) |
| *Select in the outline, drag on the canvas, Undo* | *Add → Zone, then drag a box on the picture* |

**Moving and resizing** (canvas in *Arrange*):

- drag to move; it snaps to a 0.5 % grid and, with a blue guide line, to the left / centre /
  right and top / centre / bottom of every other element and of the image — hold **Alt** for free
  movement;
- drag a handle to resize (zones, gauges, blinds, embedded cards, light glows); gauges and blinds
  move by dragging their body;
- an embedded card moves by the small grip above it (the card itself stays usable);
- arrow keys nudge the selection (Shift = 0.1 %); keys typed into a field never move anything.

**Adding.** **Add** lists every element type. Zones, icons, labels, gauges, light glows, blinds,
embedded cards and vacuum widgets are then placed on the image: click where it goes, or drag a
box for the sized ones. Badges, overlay images and groups are added straight to the inspector. A
new element gets the same defaults as the editor's own "+ Add" buttons and a unique id, and it
opens selected. It goes to the room shown, or to the shared defaults in **All rooms**. If the room so
far inherited that list, the room gets its own copy first, so nothing on screen disappears.

**Keyboard** (outside text fields): **Ctrl+A** selects all, **Del** deletes, **Ctrl+D** duplicates, **Ctrl+C / Ctrl+V**
copy and paste (also into another room or another card — the copy is kept in this browser),
**Ctrl+Z / Ctrl+Y** undo / redo, **Ctrl+S** saves, **Esc** cancels placing, then clears the
selection, then closes. In a Properties field: **Esc** closes an open list, then leaves the field;
**Ctrl+Z** is the studio's undo until you type into the field.

## Other parts of the screen

- **Inspector.** The Properties form (above) — the only one since 7.6.0.
- **Canvas frames.**
  - *Tablet* (1280 × 800), *Tablet portrait* (800 × 1280) and *Phone* (390 × 844) are scaled to
    fit; *Fit* is the real size of the canvas.
  - The card chooses its layout profile from the frame as it would from a screen, so you can check
    the portrait layout on a PC.
- **Canvas modes.**
  - *Arrange*: select, drag, resize, add. Taps do nothing.
  - *Live*: the card exactly as on the dashboard, with real actions.
- **What if** *(8.2.0)*, above the canvas: the card at night, at dusk or by day, in any weather, with
  the blinds open, half way or closed, with the lights off or on — whatever the time and the weather
  really are. Only the canvas gets these states. Nothing is switched in the house, nothing is saved, and
  the button names what is assumed until *Back to reality*. Templates are computed by Home Assistant,
  so they keep the real values; so do actions you run in *Live*.
- **Outline.** [Where is what](#where-is-what). Rooms stay in sync everywhere: toolbar, outline,
  inspector and the card's own nav strip.
- **Undo / redo.** Covers everything done in the studio; a burst of typing in one field is one
  step, and so is a quick series of changes to one Properties field.
- **Status bar.**
  - The *check*; a click opens it. **How it is written:** wrong types, values outside the allowed list,
    unknown keys, missing ids. **What is in it** *(8.5.0)*: entities that do not exist (popups, embedded
    cards and templates included), devices silent for more than a day (after a restart of Home
    Assistant counted from the restart), pictures that are missing or over 700 kB, the same action
    written more than once (with *Share it*), zones that do nothing, touch targets under 32 px on a
    phone. A click on a place opens it. Next to it the bar shows the number of tips.
  - Whether there are unsaved changes.
  - Where *Save* goes.
- **YAML.** The whole card config, with Copy.
- **History.** The last 10 versions saved or applied from the studio in this browser. Restoring
  one is an ordinary undoable change.

## Pictures

*(8.17.0)* Every field for a picture takes an address (`/local/…` for files in `config/www`) or a file: **Upload** beside it puts the file into
Home Assistant's picture store, where the pictures of areas are.

- **It is made smaller first**, to 2048 points on the longer side, 4096 for a floor plan. A phone photo has 4000 and more, which a wall
  tablet cannot show and still has to unpack. The field then says what was saved. A picture that is small enough goes as it is.
- **The store takes JPEG, PNG and GIF, no WebP.** A photo goes in as a JPEG, a picture with transparent places as a PNG. For the
  smallest files, above all for overlays, put a WebP into `config/www` yourself.
- **A picture that moves** (GIF, animated PNG) goes as it is. A moving WebP belongs into `config/www`.
- **The check** (the button with the findings) lists pictures over 700 kB. *Make it smaller* offers a WebP to download, for your own folder,
  or a smaller copy straight in the picture store. Either then replaces the old address everywhere in the card; the old file stays.

## Saving

Saving depends on where you opened it:

| Opened from | Primary button | What happens |
|---|---|---|
| HA's card editor | **Apply & close** (Ctrl+S) | The config goes back into HA's editor; press **Save** there as usual. HA's editor undo can revert the whole studio session. |
| The card on the dashboard | **Save** (Ctrl+S) | Saved straight to the dashboard. The studio finds *this* card even if another one has the same `card_id`, and refuses to overwrite it if it was changed elsewhere (another tab or device) since you opened it. You can still overwrite on purpose or copy the YAML. |
| Read-only cases | **Copy YAML** | You are not an administrator, the dashboard is in YAML mode or generated, or the card is not part of a dashboard. |

**Closing.** Escape or ✕ with unsaved changes asks first: save, discard or keep editing.

**Installing.** The studio is a second file, `room-overlay-card-studio.js`. It is downloaded only
the first time you open the studio, never by a dashboard that just shows the card. The Marketplace
(HACS before Home Assistant 2026.11) installs it automatically. A manual install needs both files in the same folder; the Studio button tells
you if the second one is missing.

## Floor plan pages

![Turning the floor plan with the Turn slider](../screenshots/studio-floorplan.webp)

Since v6.47.0, *Add a floor plan page* at the bottom of the Rooms list adds a
page that draws the home as a plan ([docs/FLOORPLAN.md](FLOORPLAN.md)). On that page the canvas
edits the plan instead of elements, with a toolbar above it:

- **Select** — click a room to select it, drag it to move it; drag a room's **label** to move
  just the label (v6.50.0, `label_at`); drag a corner; the dot in the middle
  of a wall adds a corner; click a door to select it, drag it along its wall. Corners snap to
  5 cm and to the x / y of other corners (walls line up); hold **Alt** for no snapping.
- **Rectangle** / **Polygon** — draw a room (a polygon closes on its first corner, a double-click
  or Enter; Esc cancels).
- **Door** — click a wall to place a door (0.8 m wide).
- **Turn** / **Mirror** (v6.50.0) — **Turn** opens a row with a slider (7.0: any angle, snapping to
  multiples of 15°), an angle box, ±90° and **Auto** — it sets `rotate` for the layout profile the
  canvas shows (switch the device frame to set the other); dragging previews, letting go is one
  undo step. **Mirror** flips the drawing (`mirror`: none → horizontal → vertical → both).
- **Vacuums** (v6.50.0) — which AnyVac vacuums the plan shows; a vacuum mapped in another home
  frame is aligned by the rooms both maps share (the panel says how well it fits). Since v6.51.0
  each row has two colour pickers: the vacuum's colour and its mop trail's.
- **Background** (v6.50.0) — a photo background: AnyVac snapshot (placed exactly), your edited
  copy of it, *Fit by markers*, or by hand in Properties.
- **Window** (v6.49.0) — click a wall to place a window (1 m wide). It gets the room's unused window
  sensor and blind from the Home Assistant area; check them in Properties (type, width, sensor,
  blind, blind type, invert; doors also mirror / outward).
- **Manifold** (7.1.0) — click inside the room where the floor heating manifold is; every loop
  gets its feed from there. Click it again with the tool to remove it.
- **Passes** (7.1.0) — click a wall where the heating pipes pass under it; click a pass to remove
  it. The tool stays on for the next wall (Esc ends it). Feeds cross walls only at passes; the
  hint names a room no feed reaches.
- **Lenses** (7.3.0) — in the page's Properties: *Lenses* (pick overview / lights / heating / cleaning, in order),
  *Lens* (the one the page opens in), *Dock* (section launchers next to them) and *Pause banner*.
  The house panel's entities are in Whole card → *Heating* → *House panel*; the central mode and
  boiler fields show what the card found by itself. See [Lenses](FLOORPLAN.md#lenses).
  Since 7.5.0 the same place has *Simple* (when the quick mode opens), *Normal*, *Guard*, *Away*,
  *Admin* and *Log* (cooking / overload / phase entities, breaker, the boiler's amps); a heating
  action's form has *Opens* (controller, quick mode, settings check, event log). See
  [HEATING.md](HEATING.md#the-quick-mode-b).
- **Marker** (v6.48.0) — click where a marker goes, then pick its entity in Properties. Select
  a marker to drag it (snapping like corners; Alt = free); Delete removes it. Set *type* to
  `label` for a text with a live value.
- **AnyVac** — import the rooms from an AnyVac vacuum map: pick the map sensor, check which card
  room each map room is (guessed from names and areas), choose clean-up, doors and entities, see
  the result before importing. Importing again keeps each room's own settings and replaces only
  its outline. **Requires the [AnyVac](https://github.com/Michailjovic/anyvac) integration**; without it, draw or trace the plan.
- **Image** — trace over a floor plan picture (URL or upload): click two points whose distance you
  know to set its scale. The picture is shown in the studio only.
- **Doors** — propose doors where two rooms touch (where the robot crossed, if the plan came from
  AnyVac).
- **Delete** (or the Delete key) removes the selected corner, marker, door, window or room. Undo works for every
  step.

The outline lists the plan's rooms, doors and windows, and markers. Properties shows the selected room (name,
the card room it opens, floor material and colour, lights, thermostat, temperature and humidity sensors,
media players, *7.8.0* its Home Assistant area for cleaning without AnyVac and its AnyVac room, tap / hold, the polygon as YAML), the selected door or marker, or with nothing
selected the page's settings (theme, `theme_by`, projection, rotation, mirror, quality, wall height,
overrides, the traced image, presence entities, layers, *7.8.0* the vacuums' dashboard link `clean_dashboard`). The **Vacuums** panel *(7.8.0)* also lists
plain `vacuum.*` entities without an AnyVac map — they clean a room by its Home Assistant area. The AnyVac import also fills in each
room's media players (the ones the room already uses, else the area's).