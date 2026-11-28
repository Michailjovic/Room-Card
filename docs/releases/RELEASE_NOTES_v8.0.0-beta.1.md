# v8.0.0-beta.1 — heating, the plan as the hub, the studio in order

**A beta of 8.0.0:** everything since 7.0.0 in one release, plus the fixes below. Install it as a
pre-release (*⋮ → Install another version*). Your configuration does not change — every card made
with 7.x works as it is.

## What 8.0 brings (7.1 – 7.9)

### Floor heating
- **Loops on the floor plan**, drawn by the card from the rooms — feeds through the wall passages
  you click into the walls, the manifold, warm and cool water, heating power.
- **The heating controller** for any `climate` (`{action: heating}`): the temperature in degrees,
  − / +, quick temperatures, a ruler; *how long* (keep, 2 h, until the evening, until the morning)
  through Versatile Thermostat's timed preset; why it does not heat (central mode, window, safety
  mode); when it reaches the target; the last 24 hours.
- **The quick mode** for phones and for everyone at home: one question per room — how warm — and
  *We are leaving / We are home*.
- **The house panel:** house mode (VTherm's central mode), heater, hot water, tariff, main supply,
  every room → its controller. **Administration** for admins: a settings check and an event log of
  every heating pause with the phase currents.

### The floor plan as the hub
- **Lenses** in a dock under the plan — *Overview*, *Lights*, *Heating*, *Cleaning*: the same plan
  with one topic in front, a badge on every lens button, a panel behind each.
- **The light controller** for a room's lights; every room's lights with *All off*.
- **Cleaning through AnyVac's planner:** queue rooms on the plan, AnyVac's plan before the start
  (who vacuums, who mops, how long), the running job (stop it, add rooms to it); or **without
  AnyVac** with any vacuum that cleans by Home Assistant area.
- **The plan's panels in the overview dock** (`overview.dock.lenses`) and from any tap action:
  `{action: heating, view: house}`, `{action: cleaning}`, `{action: lights, view: house}`.

### Room Card Studio
- **The tabbed editor is gone** — the studio does all of it; the main file is ~0.65 MB instead of
  ~1.0 MB.
- **One place per thing:** the outline in four places (pages, on the image, around it, the whole
  card), colours by what a thing does, the inspector says where you are and how far a change
  reaches, the same groups for every element; **in English and Czech**.
- **A map of the studio** in the README.

### Smaller things
- The TV-remote chips on the overview tiles no longer pick up phantom media players; the dock's
  badges stay live; on a phone the panels are pinned to the screen instead of cut off.

## Fixed in this beta
- **The studio:** after an edit on the canvas the photo flashed bright for the length of its filter
  transition — after any re-render the photo and its layers now take their state at once.
- **Times in the panels** follow Home Assistant's profile (12 / 24 hours) instead of the language
  ("11:15 PM" with English and a 24-hour profile).
- **The cleaning panel** no longer shows a disabled "Clean 0 rooms" while nothing is queued.
- **The studio's outline:** the selected room's actions sit on a line under its name — beside it
  they wrapped the name into two lines.

Details: [`CHANGELOG.md`](../../CHANGELOG.md) (7.1.0 – 8.0.0-beta.1).
