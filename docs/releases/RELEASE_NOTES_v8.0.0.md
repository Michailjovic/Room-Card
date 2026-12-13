# Room Overlay Card 8.0.0

The stable release of 8.0: floor heating on the plan, the plan as the hub of the home, a heating
strategy that tells you whether the heater's water is right, Room Card Studio put in order — and
every card you embed in Room Card editable in **its own visual editor**.

**▶ [Live demo](https://michailjovic.github.io/Room-Card/)** — the real card and studio in your browser, against a mock Home Assistant.

If you install only stable releases, the last one you got was **7.9.3**: the 8.0.0 betas were
pre-releases. Your configuration does not change — every card made with 7.x works as it is.

## New in 8.0.0: embedded cards in their own editors

The ticker in your room strip, the weather card in a window, the cards above or below a photo, the
overview's side cards, a section's content, **the cards in a browser_mod popup** — in the Studio
each one is listed under its field with its type and name. A click opens **the card's own visual
editor**, the one Home Assistant shows for it on a dashboard, with a live preview.

- **Popups** are found in any action, also inside *if / then / else* — and **Popup (browser_mod)**
  is now an action type of its own, with title, size and content.
- **A stack** opens in Home Assistant's stack editor (a tab per card, reorder, add); the cards inside
  it are listed too.
- **New cards without YAML:** *Choose a card…* / *Add a card…* opens Home Assistant's card picker
  with its search and your community cards.
- **Apply** changes only that card, as one undo step; **Cancel** drops it. A card without a visual
  editor of its own (e.g. `button-card`) opens as YAML, and **YAML / Visual editor** switches any
  card between the two.
- **Fixed:** Home Assistant's newer cards (button, tile…) no longer show up empty on the Studio's
  canvas.

## What 8.0 brings since 7.0

### Floor heating
- **Loops on the floor plan**, drawn by the card from the rooms — feeds through wall passages, the
  manifold, warm and cool water, heating power.
- **The heating controller** for any `climate` (`{action: heating}`): the temperature, − / +, quick
  temperatures, *how long*, why it does not heat, when it reaches the target, the last 24 hours.
- **The quick mode** for phones and everyone at home; **the house panel** — house mode, heater, hot
  water, tariff, main supply, every room.
- **Administration** for admins: a settings check (now also SmartPI's learning stage, a heater that
  draws no current, links to each thermostat) and an event log of every heating pause.

### The heating strategy
- **Is the heater's flow temperature right?** One sentence — *raise it by 2 °C*, *you can lower
  it*, *right* — worked out from the room that needs the most of the time the heating may run.
- **A journal** of every change (heater, manifold, notes, room temperatures) in a Home Assistant
  Local Calendar, set up from the Studio in one dialog.
- **Analysis:** the flat's energy signature, your heating curve from proven settings, the frost
  outlook, the daily consumption, and **experiments** — try one change for a few days and see
  whether it helped.

### The floor plan as the hub
- **Lenses** under the plan — *Overview*, *Lights*, *Heating*, *Cleaning* — each with a panel.
- **Cleaning through AnyVac's planner**, or with any vacuum by Home Assistant area.
- **The plan's panels in the overview dock** and from any tap action.

### Room Card Studio
- **The tabbed editor is gone** — the Studio does all of it; the main file is ~0.65 MB instead of
  ~1.0 MB.
- **One place per thing:** the outline in four places, colours by what a thing does, the same groups
  for every element, **English and Czech**, and a map of the Studio in the README.

Every version in detail: [CHANGELOG](https://github.com/Michailjovic/Room-Card/blob/master/CHANGELOG.md)
(7.1.0 – 8.0.0).

## Upgrading

- Existing configs render as before.
- **Three files**: `room-overlay-card.js`, `room-overlay-card-studio.js` and
  `room-overlay-card-floorplan.js`, in one folder. The Marketplace and HACS install all three; a
  manual install needs all three, and only the first as a dashboard resource.
- After updating, reload the browser (`Ctrl+Shift+R`); on a tablet, reload the dashboard.

## Installing

- **Home Assistant 2026.11 and newer:** Settings → Marketplace → search for **Room Overlay Card**
  → **Install**.
- **Older Home Assistant:** in HACS, search for **Room Overlay Card** → **Download**.
- **Manual:** the three files from this release into `/config/www/` — see the
  [README](https://github.com/Michailjovic/Room-Card/blob/master/README.md#installation).

Give a new release a few minutes before you update: until its GitHub action has attached the built
files, the Marketplace / HACS can install a file that is not the card. If that happened, redownload
the version and clear the browser's cache.
