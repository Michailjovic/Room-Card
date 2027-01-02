# Changelog

## [8.34.1] - 2027-01-02

Release notes: [`RELEASE_NOTES_v8.34.1.md`](docs/releases/RELEASE_NOTES_v8.34.1.md).

### Changed
- **Appliances, *All cheap*:** waits twelve hours at most for a low tariff that holds the whole program. Before, a program a few minutes too long for
  today's low tariff could wait until the next afternoon.

### Fixed
- **A start tomorrow says so:** in the appliances panel, in the overview and on the floor in front of `custom:room-dishwasher`. It gave only the time.
- **`custom:room-dishwasher`:** only the letters are on the floor. On some computers there was a pattern of waves around them. The same cause is gone from
  `custom:room-caption`.

## [8.34.0] - 2027-01-02

Release notes: [`RELEASE_NOTES_v8.34.0.md`](docs/releases/RELEASE_NOTES_v8.34.0.md).

### Added
- **A mirror on the photo:** `custom:room-mirror` shows the window of the room turned round, with the same sky, blinds and projection screen.
- **How busy a computer is:** `custom:room-rings`, up to four rings of light on a cabinet or a wall.
- **A massage chair:** `custom:room-chair`, a ring while its plug is on, waves along the back while it works.
- **A caption on a surface:** `custom:room-caption`, a word on a table or a wall for a while after it changes. Long texts shrink to fit or take two
  lines; `names` gives them shorter ones.
- **A mirror that fogs up:** `custom:room-fog`, by the humidity of the room, which is written in it with a finger.
- **A shower:** `custom:room-shower`, water, steam and how long it has been running. A humidity sensor is enough: a shower begins where the humidity
  climbs fast and ends at its peak. `when` takes a sensor of its own instead.
- **A toothbrush timer:** `custom:room-toothbrush`, two minutes from when a toothbrush leaves its charger, each person in their own color.
- **Weather window:** `light_only` for a window into a light shaft or with frosted glass: no sky, only as much light as there is outside.
- **`clip_path` for `elements`:** the panes of a window, or what stands in front of a card. Drawn on the photo in the studio, as for blinds.
- **`custom:room-dehumidifier`:** `screen: true` puts a dark display behind the humidity, for a dehumidifier with a light body.
- **Studio:** all of them under *+ Add* with their forms.

## [8.33.1] - 2027-01-02

Release notes: [`RELEASE_NOTES_v8.33.1.md`](docs/releases/RELEASE_NOTES_v8.33.1.md).

### Fixed
- **Panel for a charger:** *Last charged* took the moment a plug is turned on for charging, and gave the start of the hour instead of the end of the
  charge. Now it is the end of the last charge; when that was more than a day ago, only the day.

## [8.33.0] - 2027-01-02

Release notes: [`RELEASE_NOTES_v8.33.0.md`](docs/releases/RELEASE_NOTES_v8.33.0.md).

### Added
- **A TV that is about to turn itself off:** `off_timer` of `custom:room-tv-screen`, one timer or several. While it runs, the picture and the
  light around the TV grow dark, and a thin line shows what is left. `after` adds the seconds the TV still waits once the timer is over.
  A timer longer than ten minutes darkens the picture only in its last ten. A pause shorter than 15 seconds does not show the line.
- **A charger on the photo:** `custom:room-charger`, a ring of light with a flash and the power while something charges, an amber ring while
  its plug is off.
- **A panel for a charger:** `sections[].charger` for a plug with a meter: whether something charges, since when and how much it took, the power over the
  last 24 hours with the hours the plug was off, and the energy of each of the last 14 days. With `until: tariff` it says when an automation switches
  the plug again.
- **A dehumidifier on the photo:** `custom:room-dehumidifier`, the humidity on its front, air above it while it dries, red with a full tank.
- **Studio:** all of them under *+ Add* and in *Section panels* with their forms; *Show how it goes dark* plays the end of the timer on the canvas.

## [8.32.0] - 2027-01-02

Release notes: [`RELEASE_NOTES_v8.32.0.md`](docs/releases/RELEASE_NOTES_v8.32.0.md).

### Added
- **The oven on the photo:** `custom:room-oven`. Inside it the heating glows while it heats, and a loaf rises and browns as far as the
  programme is. Its display says the temperature and the end in turns. Off, it goes on warning while it is still hot (`hot_above`).
- **The dishwasher on the photo:** `custom:room-dishwasher`, a window into it while it washes, rinses and dries, drawn or with a picture of
  your own (`image`, `image_dry`, `crop`). On the floor in front of it lies the time when it ends (`floor`). With its door ajar at the end of
  the programme steam comes out.
- **Cooking on the photo:** `custom:room-cooking`, the light of the cooker hood and steam from the pot while a condition holds, and `hold`
  seconds after it, as a hob switches itself on and off.
- **The parked robot on the photo:** `custom:room-robot-dock`, a light for charging, full, busy and a fault; while it works its place is empty.
- **Glass blocks:** `style: blocks` of `custom:room-glass-door`, up to 24 columns.
- **Door lock:** `battery`, `alarm` and `problem` of `custom:room-lock`: the keypad turns red.
- **Arrivals:** a button *Names* in the panel (for administrators): every card, fingerprint and code with the time it was last used and a
  field for its name. A new one appears there by itself. Saved into the dashboard.
- **Appliances panel:** `phase` and `image_dry`, another picture while an appliance dries.
- **Studio:** all of them under *+ Add* with their forms, filled in from the appliances panel.

### Fixed
- **Room strip and overview:** a glass door was dark in the small pictures of the rooms, also with light behind it.
- **Studio:** *Without a display* on a washing machine brought its default display back.

## [8.31.0] - 2027-01-01

Release notes: [`RELEASE_NOTES_v8.31.0.md`](docs/releases/RELEASE_NOTES_v8.31.0.md).

### Added
- **The washing machine on the photo:** `custom:room-washer`, a small card for `elements:` in the same file. Behind the glass of its door the
  laundry tumbles: in foam while it washes, in clear water while it rinses, pressed to the drum while it spins, in warm air while it dries.
  The edge of the door shows how far it is, `display` when it ends. Off, it leaves the photo as it is. `done` keeps it at *done* for a machine
  that turns itself off while the laundry is still in it. `dryer: true` for a dryer.
- **A glass door on the photo:** `custom:room-glass-door` shines while there is light in the `room` behind it, in the colour and strength of
  its lights. A tap goes to that room.
- **The network on the photo:** `custom:room-network`, rows of small lights that flicker with the real traffic, and turn red without the internet.
- **The switchboard on the photo:** `custom:room-power`, what the home takes right now, in the colour of the tariff; it pulses on an overload.
- **The door lock on the photo:** `custom:room-lock`, the keypad lights up for a while when somebody unlocks the door or rings. With `lock` also
  whether it is locked, for locks that report it.
- **Arrivals:** `sections[].arrivals`, a wide panel with the last ten unlocks – when, who and how – read from the history of the lock's
  entities. `who` gives names to the numbers of cards, fingerprints and codes. Rings and alarms stand in the list too.
- **Studio:** all of them under *+ Add*, with a form, filled in from the panels of the card where they know the device, and fitted on the photo;
  the drum of the washing machine is dragged there. *What if → Devices on the photo* shows them at work.

### Fixed
- An open wide panel (appliances, water, the computer…) no longer disappears when a phone or a tablet is turned to its side.

## [8.30.0] - 2027-01-01

Release notes: [`RELEASE_NOTES_v8.30.0.md`](docs/releases/RELEASE_NOTES_v8.30.0.md).

### Added
- **Studio: *Fit it on the photo*** for the water heater and the boiler, in the bar above the canvas and in their form. One place for the
  position, the size and the angle: inside the picture moves, the middle of an edge resizes it, a corner turns it. The same holds for the
  corners of a TV and of a lit surface. The thermometer and the fan of a water heater are dragged there too, and stay where they are on the
  photo while the glass around them changes. A new water heater starts with it.
- **Studio:** another click on the same place selects what lies under it, and a selected tap zone has a button *Under it: …* – a boiler, a TV or a
  blind under its tap zone was to be found only in the list.
- **Water heater:** `round`, the roundness of the corners of its glass, and `bow` have sliders in the studio.

### Fixed
- **Studio:** the handles of an element under a tap zone could not be held: the zone moved instead.

## [8.29.0] - 2027-01-01

Release notes: [`RELEASE_NOTES_v8.29.0.md`](docs/releases/RELEASE_NOTES_v8.29.0.md).

### Added
- **The boiler of the heating on the photo:** `custom:room-boiler`, a small card for `elements:` in the same file. A glass door, and behind
  it the heating rods in the water: as many glow as the boiler takes power (`power`, `max`, `steps`), with the number above them. The water
  turns from blue to orange and moves while the pump runs. Below are the rooms (`rooms`): those the heat goes to shine. While the boiler is
  blocked (`blocked`) and a room wants heat, the door says from when it heats (`blocked_until`). `display` draws a sign of its state over
  the boiler's own display on the photo: heating, only the pump, waiting, a fault.
- **`corners`** for the water heater too: a device photographed at an angle gets its glass in the right perspective.
- **Studio:** *+ Add → Heating boiler*, filled in from the water panel and the thermostats of the card, with its corners and its display
  dragged on the photo; *Set the corners on the photo* for the water heater.

### Fixed
- **Water heater:** in a wide or a square box (a lying boiler) the number, the drops and the time no longer grow over each other and out of the glass.
- **Water heater:** a long time (`8:09 PM`) no longer touches the edges of the glass.
- **Water heater:** on a photo of a light wall its glow no longer ends in a faint straight edge.

## [8.28.0] - 2027-01-01

Release notes: [`RELEASE_NOTES_v8.28.0.md`](docs/releases/RELEASE_NOTES_v8.28.0.md).

### Added
- **A water heater on the photo:** `custom:room-water-heater`, a small card for `elements:` in the same file. A glass in the front of the
  boiler, and behind it the water: hot above, cold below, the border where the temperature puts it. The number of showers as drops, the
  temperature, and while it heats what heats it and until when: the coil and the turning fan of a heat pump, or the rod with a bolt. Cold
  water swirls in while somebody takes hot water (`drawing`), and the cleaning against legionella has its own colour (`hygiene`).
  `dial` and `fan` draw over the thermometer of the photo, with the right needle, and add the fan.
- **Studio:** *+ Add → Water heater*, filled in from the water panel, with a form for everything and a button that shows it heating.

### Performance
- It is drawn on one small canvas: 24 pictures a second while something goes on, 10 while the water only stands, none while nobody looks
  (another room, a hidden tab, scrolled away). Devices set to reduced motion, and the thumbnails, get a still picture.

## [8.27.0] - 2027-01-01

Release notes: [`RELEASE_NOTES_v8.27.0.md`](docs/releases/RELEASE_NOTES_v8.27.0.md).

### Added
- **`air.rooms[].power`:** what each dehumidifier draws right now, beside its state in the panel and in the corner of its settings. Any
  sensor in W or kW, for example a measuring plug.
- **`computer.screens_title`:** the heading of the switches in the computer's panel, for a list with more than screens in it (a printer,
  a lamp).

### Fixed
- The settings check of the heating no longer says that the central mode stops the rooms at the high tariff when
  `heating.tariff.blocks_heating` is on.

## [8.26.0] - 2026-12-31

Release notes: [`RELEASE_NOTES_v8.26.0.md`](docs/releases/RELEASE_NOTES_v8.26.0.md).

### Added
- **`heating.tariff.blocks_heating`:** for a heater without power in the high tariff. The pause is then read from the tariff and not only from
  the central mode, so the thermostats can stay on: rooms, overview, floor plan, log, the last 24 hours and the strategy all know it, and the
  heater guard does not report the missing current. Studio: *Heating → Tariff*.
- **The heater's runs:** the house panel says how many times the heater ran in the last 24 hours and how long the usual run was.
- **Settings check:** how far SmartPI's learning is in percent, what it waits for in a sentence, and whose valve asks for the heater
  (Versatile Thermostat 14).

### Changed
- The settings check no longer says *no failure detection* where Versatile Thermostat 13 and newer does not have it (it is a plugin now).
- SmartPI's *heating unavailable* is no longer called a pause of its learning: the learning goes on and counts no heat.

## [8.25.1] - 2026-12-31

Release notes: [`RELEASE_NOTES_v8.25.1.md`](docs/releases/RELEASE_NOTES_v8.25.1.md).

### Changed
- **The dock shows the device that runs:** the item of a section with several appliances, dehumidifiers, vacuums or tiles with pictures takes
  the picture of the running one from the section, so a running dishwasher is a dishwasher there and not the washing machine. Of several
  running it is the first in the section's list; when none runs, the one that needs somebody or has finished. The item's own pictures are
  for when all of them rest.

## [8.25.0] - 2026-12-31

Release notes: [`RELEASE_NOTES_v8.25.0.md`](docs/releases/RELEASE_NOTES_v8.25.0.md).

### Added
- **A popup of the card's own:** `action: popup` with `title`, `size` (`normal`, `wide`, `fullscreen`) and a card as `content`. From the bottom
  edge on a phone, in the middle on a tablet or PC. It closes with ×, a tap beside it, Escape, the back button and, on a phone, a pull on its
  header. It stays open when the card is drawn anew, the dashboard is saved or the room changes.
- **Studio:** *Popup* among the action types. Switching between *Popup* and *Popup (browser_mod)* keeps the title, the size and the content.

### Changed
- **browser_mod is no longer needed.** Where it is not installed, `browser-mod-popup`, `perform-action: browser_mod.popup` and `fire-dom-event`
  with a browser_mod popup open the card's own popup. Where it is installed, they work as before.

## [8.24.2] - 2026-12-28

Release notes: [`RELEASE_NOTES_v8.24.2.md`](docs/releases/RELEASE_NOTES_v8.24.2.md).

### Added
- **A room in the colour of its light:** when a glow with `blend: color` colours the photo, blinds and the empty projection screen take the
  same colour. The film on the screen, the TV and the view from the window keep theirs. The guide has a recipe for it.

### Changed
- The button *As it was* in the panel of the whole room is now called *Undo*.

## [8.24.1] - 2026-12-28

Release notes: [`RELEASE_NOTES_v8.24.1.md`](docs/releases/RELEASE_NOTES_v8.24.1.md).

### Added
- **A lit surface can be round:** `shape: ellipse` on `custom:room-light`, for a round ceiling lamp. In the studio: *Shape*.

## [8.24.0] - 2026-12-27

Release notes: [`RELEASE_NOTES_v8.24.0.md`](docs/releases/RELEASE_NOTES_v8.24.0.md).

### Added
- **The built-in light strip as a light controller.** A drag up or down on a pill sets the warmth of the white (`warmth: false` turns it off),
  with a scale at the finger; the lamp follows during the drag, at most twice a second. Holding a pill opens the light's own panel with white,
  colour, presets (`presets`), effects and *Same for the others*.
- **`light_controls.all`:** a bulb for the whole room with the same gestures. Holding it opens moods, five built in and the user's own
  (`moods`), which are saved into the card on the dashboard, and *As it was*.
- **`light_controls.adaptive`:** the switch of Adaptive Lighting. Automatic lights are marked, and *Automatic* gives a light back.
- **`custom:room-light`:** a lit surface on the photo, the shade of a lamp marked by four corners, in the colour and brightness of its light.
- **Studio:** *+ Add → Lit surface* with its corners and form; the bulb, Adaptive Lighting, presets and moods in the form of the light pills.

### Changed
- **A pill is filled in the real colour of its light** and has a border in it; the lux ring stays on the unlit ones. Lights have no icon
  unless one is set.
- **Holding a pill** opens the new panel instead of more-info (`hold: more-info` for the old way).
- **A drag on a pill** changes the brightness from where it is instead of jumping to the finger.

### Fixed
- The strip of lights jumped out of its place while the light controller of the `lights` action was open on the same page.

## [8.23.1] - 2026-12-27

Release notes: [`RELEASE_NOTES_v8.23.1.md`](docs/releases/RELEASE_NOTES_v8.23.1.md).

### Fixed
- **A TV or a projection screen with both a media player and an image entity of the same film** changed to the player's poster after every
  pause, because the player had changed last. An image entity with a picture now goes before a media player.

## [8.23.0] - 2026-12-27

Release notes: [`RELEASE_NOTES_v8.23.0.md`](docs/releases/RELEASE_NOTES_v8.23.0.md).

### Added
- **A TV and a projection screen can have several sources of the picture.** `player` takes a list; the source that has a picture is shown, and
  when more than one has it, the one that changed last.
- **`player` may be an image entity** (`image.*`), for apps that report what they play as an image. Without a picture its state is `unknown`.
- **Studio:** the picture of what plays is a list of entities, media players and images.

### Changed
- **Studio:** *Closer* is now called *Zoom*.

## [8.22.0] - 2026-12-27

Release notes: [`RELEASE_NOTES_v8.22.0.md`](docs/releases/RELEASE_NOTES_v8.22.0.md).

### Added
- **Studio: Closer.** The canvas goes closer to the selected element, so that it can be placed exactly. It moves and resizes in steps of 0.1 %
  from there, what lies over it is out of the way, and a weather window is shown with the blinds open. A new weather window opens this way.

## [8.21.0] - 2026-12-27

Release notes: [`RELEASE_NOTES_v8.21.0.md`](docs/releases/RELEASE_NOTES_v8.21.0.md).

### Added
- **A TV on the photo**: `custom:room-tv-screen`, an element like the weather window. It shows the picture of what a media player plays, laid
  into the four corners of the TV in its perspective; without a picture the drawn film runs while the TV is on. Its light falls on the wall.
- **Studio: + Add → TV.** Draw a box, then drag four corners onto the TV on the photo. The player, when the TV is on and the light are in its form.

### Changed
- **The cloth of a projection screen is lit like the room.** It was one light grey and shone at night. It now takes the light of the wall
  around it on the photo and follows the photo's filter: dark at night, lighter with a lamp or by day. The film keeps its own light.
- A YouTube thumbnail with black bars above and below is cut to the picture, on the projection screen too.

### Fixed
- **Studio:** after *Whole area* or *Done* while drawing corners, Esc could reach the page and ask to close the studio.

## [8.20.0] - 2026-12-27

Release notes: [`RELEASE_NOTES_v8.20.0.md`](docs/releases/RELEASE_NOTES_v8.20.0.md).

### Added
- **`film.light`** — how strongly the film on a projection screen lights the room, 0 – 100 %.
- **Studio: the projection screen.** The light is a slider with the film running on the canvas, whatever the projector does; the visible part
  (`clip_path`) of any blind is drawn on the photo by dragging its corners.
- **Studio: conditions are forms.** An entity, a test, a value; all or at least one of them; whether it holds right now. The same for values
  that depend on a condition (an overlay's opacity, a colour) and for actions with *when / then / otherwise*. A condition that mixes *and*
  with *or* stays YAML.
- **Studio: each shared action has a row in the outline**, so a remote's popup is one click away.

### Changed
- **The light of the projection screen** is half as strong unless `film.light` says otherwise.
- **Studio:** what lies deeper in a panel (an appliance's programs, a room's controls, the rows' appliances) is a form instead of a box of
  YAML. A popup's cards come before its YAML, which is folded. A blind offers only the fields its kind reads.

## [8.19.0] - 2026-12-26

Release notes: [`RELEASE_NOTES_v8.19.0.md`](docs/releases/RELEASE_NOTES_v8.19.0.md).

### Added
- **The picture of what plays on the projection screen**: `film.player` takes a media player, and its picture (a still of the film, the
  video's thumbnail) is on the screen while it plays or is paused. The room is lit in its colours. A cover or a poster is shown whole.
  When the player has no picture, the drawn film runs as before.

### Fixed
- **The film did not start** when the card was loaded with the screen already down and the projector already on: the screen stayed black.
  It also stopped for good when the dashboard was left and opened again.

## [8.18.0] - 2026-12-26

Release notes: [`RELEASE_NOTES_v8.18.0.md`](docs/releases/RELEASE_NOTES_v8.18.0.md).

### Added
- **A film on the projection screen**: `film: {when: …}` on a blind. While the condition holds and the screen is down, short drawn shots run
  on it and light up the room around it; `image` shows a picture of your own instead. With `travel` it waits until the screen is down.
- **`clip_path` on a blind**: the part of it that is seen, so that a sofa or a speaker on the photo stays in front of it.

## [8.17.0] - 2026-12-26

Release notes: [`RELEASE_NOTES_v8.17.0.md`](docs/releases/RELEASE_NOTES_v8.17.0.md).

### Added
- **A projection screen**: `blind_type: screen` draws cloth with dark edges and a weight bar, and nothing while it is up. `travel` (seconds)
  is for any cover that reports no real position: the picture moves as long as the real one, also when the room is opened half way through.
- **Studio: pictures are made smaller on upload**, to 2048 points on the longer side (4096 for a floor plan). Every picture field has an
  *Upload* button and says what was saved.
- **Studio, the check**: a picture over 700 kB has *Make it smaller*, as a WebP to download for your own folder or straight into Home
  Assistant. The new address then replaces the old one everywhere. Uploaded pictures are checked too.
- **The overview's dock by screen**: `media: phone | large | portrait | landscape` on an item of `dock.items`.

### Changed
- **The first switch to a room**: once the page has settled, the pictures of the rooms one step away (of every room on the overview) are
  unpacked beforehand, and the room strip makes its small copies only after the switch.
- **The control of a cover** shows only what the cover can do: no stop button, slider or presets that would do nothing. A cover with just up
  and down gets larger buttons and its icon.

### Fixed
- **Uploading a WebP picture failed**, because Home Assistant's picture store takes JPEG, PNG and GIF only. It is converted now.
- **A blind with `attribute: current_position` on a cover without a position** (what the studio writes) was greyed out instead of being
  drawn open or closed; so was any such cover while it was opening or closing.

## [8.16.4] - 2026-12-26

Release notes: [`RELEASE_NOTES_v8.16.4.md`](docs/releases/RELEASE_NOTES_v8.16.4.md).

### Added
- **Dehumidifiers: *Turn on*** beside *For a time* (until now one button, *Dry now*, that always asked for the hours). It only switches the
  dehumidifier on, so the automation stops it when the air is dry or the high tariff or the quiet time comes. It is grey while the automation
  would switch it off again at once. When the chosen program only cleans the air, `dry_mode` is chosen with it.

## [8.16.3] - 2026-12-26

Release notes: [`RELEASE_NOTES_v8.16.3.md`](docs/releases/RELEASE_NOTES_v8.16.3.md).

### Added
- **[docs/PANELS.md](docs/PANELS.md)** — a pictured guide to the panels: appliances, hot water and the boiler, dehumidifiers, cleaning, weather,
  a computer and any card.
- `npm run shots` takes every picture of the README and the guides from the demo, the animated ones included.

### Changed
- **The README and the guides** describe the card as it is today: the new overview, the panels, the heating. Every picture is new.
- **The live demo** has the new overview, all the panels, their charts, forecasts and time lines, and a mock home that answers what one taps.

### Fixed
- **Studio: the panels were missing in a section's form.** *Content* now has appliances, water, dehumidifiers, cleaning, weather and a
  computer, with their hints; a section that already is a panel, tiles or a card shows only that.
- **The overview's appliances row** said the time left as the sensor gave it, although the sensor had been silent for a while, and the chart
  beside it already counted on. Both count from the moment it was said.
- **The weather panel** in English: a date with the month before the day no longer runs into the icon.
- **The dehumidifiers' row** in English goes on in small letters after the comma.

## [8.16.2] - 2026-12-26

Release notes: [`RELEASE_NOTES_v8.16.2.md`](docs/releases/RELEASE_NOTES_v8.16.2.md).

### Fixed
- **The overview on a tablet held upright**: the dock's pictures are big again, with the names under them, and grow into the height that is left.
  A phone keeps the low dock of 8.16.1.
- **A status row could be hidden although there was room for it.** The height was counted with the current room's picture as large as it was
  before; now the picture gives way first, so the page looks the same however it got to its size.

## [8.16.1] - 2026-12-26

Release notes: [`RELEASE_NOTES_v8.16.1.md`](docs/releases/RELEASE_NOTES_v8.16.1.md).

### Fixed
- **The overview's dock with pictures took too much height on a phone.** The picture is now beside its name, in one line 54 px high instead of 94 px;
  the room you are in gets the rest. Where the names do not fit beside the pictures, they stay under smaller ones.
- **A phone on its side**: the dock lay over the status rows. The column scrolls now.

## [8.16.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.16.0.md`](docs/releases/RELEASE_NOTES_v8.16.0.md).

### Added
- **`sections[].computer`** — a wide panel for a computer: on or off with a button, its load, the energy of the last 14 days, its screens
  and its disks. For a measuring plug, Wake-on-LAN and an agent in the computer such as HASS.Agent.

## [8.15.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.15.0.md`](docs/releases/RELEASE_NOTES_v8.15.0.md).

### Added
- **The heating's relays by hand** — in the administration's settings check, the heater and every room's valve, found on Versatile
  Thermostat. The heater does not start with every valve closed, and the last open valve stays open while the heater is on.

### Fixed
- **`wide: true`** — a card that takes its width from the space around it (`container-type: inline-size`, such as the electricity panel
  card) was not visible in the wide panel.

## [8.14.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.14.0.md`](docs/releases/RELEASE_NOTES_v8.14.0.md).

### Added
- **`sections[].weather`** — a wide panel for the weather: the sky and the values now, the next 24 hours with the rain and the night, the
  coming days, a `warning` and a `text` from templates. The forecasts are read only while it is open.
- **`sections[].wide`** — the `card` of a section in the wide panel.

## [8.13.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.13.0.md`](docs/releases/RELEASE_NOTES_v8.13.0.md).

### Added
- **`sections[].cleaning`** — a wide panel for cleaning: the rooms with when each was cleaned, AnyVac's plan and the running job on a time line per
  vacuum, and the vacuums. *Details* of a vacuum has its buttons, its dock, its presets, its role and its parts that wear, found on its
  device. Plain vacuum entities clean by Home Assistant area.
- The action `cleaning`, the vacuums' row and the cleaning lens open this panel when a section has it.
- `open-section` with `item` opens one vacuum.
- The overview's `appliances` row also says when an appliance has finished or needs you. With `show: active` it is there only when there is
  something to say.

## [8.12.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.12.0.md`](docs/releases/RELEASE_NOTES_v8.12.0.md).

### Added
- **`sections[].appliances`** — a wide panel for appliances: a card per appliance, and in *Details* its programs, the time line of the chosen
  one over the low and high tariff, and when to start it: now, when the heating fits into the low tariff, when the whole program does, or at a
  chosen time. A script (`start`) gets the minutes, the time and the mode. While it runs, the line shows how far it is.
- **`open-section` takes `item`** — the `id` of an appliance whose details open at once.
- The overview's `appliances` row says what waits for its time when nothing runs.

### Changed
- Spin speeds and temperatures of Home Connect appliances are shown as "1200 rpm" and "40 °C" in the panels' controls.

## [8.11.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.11.0.md`](docs/releases/RELEASE_NOTES_v8.11.0.md).

### Added
- **`sections[].water`** — a wide panel for the water heater and the boiler of the heating: the water's last 24 hours and when it was
  heating, the boiler's energy hour by hour, and what the rooms are doing. *Details* has the target, *Heat to … now*, *Stop heating*,
  what was used today, and rows of your own (`info`).
- **The settings of a dehumidifier** in its panel: programs, target humidity, and anything in `air.rooms[].controls` — speed, swing,
  sleep, a lock — as big buttons. Before that only *Dry now* and *Turn off* were there.
- **`air.rooms[].dry_mode`** — *Dry now* also chooses the program that dries.
- The dehumidifiers' panel warns when the chosen program does not dry (it only cleans the air).

### Fixed
- The task "Clean the dehumidifier's filter" said that it dries on even when it stood.
- A dehumidifier that only cleans the air was listed as drying.

## [8.10.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.10.0.md`](docs/releases/RELEASE_NOTES_v8.10.0.md).

### Added
- **`overview.dock.items`** — the dock as a list, with a picture per item (`image`), another one while it runs (`image_active`,
  may be animated), and conditions for when it shows (`visible`), runs (`active`) and wants something (`attention`).
- **`sections[].air`** — a wide panel for dehumidifiers: a card per room that says what it does and why, *Dry now* for a chosen
  time, the quiet time, and what to do about the filter, the tank or a fault.
- **Status rows:** the type `dehumidifiers`, and `task: true` for any row — a card of its own above the others.

### Changed
- In Czech the tariff row says "Levný proud" and "Drahý proud".

## [8.9.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.9.0.md`](docs/releases/RELEASE_NOTES_v8.9.0.md).

### Added
- **More buttons in the room you are in** (`follow_mode: overview`): it shows all the buttons of its `overview_tile.chips`, up
  to 8, on a phone on a line of their own when there are more than three. The other tiles show the first `grid.chips_max`.
- **`follow_wait`** — how many seconds a new room has to last before it becomes the big one — and **`follow_hold`** — how long a
  touch stops that — each for `portrait` and `landscape` or one number for both. In the Studio: Card → Behaviour, under Follow.

### Changed
- **`follow_mode: overview` follows sooner:** the wait is 5 seconds on a phone and 10 in landscape instead of 30, and as long
  after a touch instead of 60. A phone's display used to go off before that; whoever wants to stay with a room opens it.
- In landscape a tile beside the room you are in has 3 buttons when `grid.chips_max` is not set (it was 4), the same as on a phone.

## [8.8.4] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.8.4.md`](docs/releases/RELEASE_NOTES_v8.8.4.md).

### Fixed
- **The overview trembled** on a computer with Windows at 125 %, for some rooms as the big picture: the border of a tile was
  measured from two rounded numbers and came out as 1 or 2 px in turn, so the left column and every tile moved by a pixel in
  every frame. The border is now read as it is.
- A layout that answers its own change can no longer go on for ever, whatever the reason.

## [8.8.3] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.8.3.md`](docs/releases/RELEASE_NOTES_v8.8.3.md).

### Fixed
- **The heating administration was almost empty in a browser with an ad blocker:** its tabs, cards, rows and messages had
  class names that begin with `ad-`, and EasyList hides `.ad-tabs`, `.ad-card`, `.ad-row` and `.ad-msg` on every page, also
  inside a card. They have other names now, and a test keeps such names out of the card, the Studio and the floor plan.

## [8.8.2] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.8.2.md`](docs/releases/RELEASE_NOTES_v8.8.2.md).

### Fixed
- **Animated pictures stood still in live miniatures** (overview tiles, the room strip, a status row's picture): the sharp
  small copy the card makes of each picture is one frame. Animated WebP, GIF, APNG and AVIF are now shown as they are.

## [8.8.1] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.8.1.md`](docs/releases/RELEASE_NOTES_v8.8.1.md).

### Fixed
- A status row with a chart or a picture that hid (`visible`) and came back had no words until they changed.
- **Studio:** a list of conditions in a status row's `visible` is no longer reported as an error; the card always took it.

## [8.8.0] - 2026-12-25

Release notes: [`RELEASE_NOTES_v8.8.0.md`](docs/releases/RELEASE_NOTES_v8.8.0.md).

### Added
- **Charts in the status rows:** `overview.status.rows[].chart: true`. Hot water over the last 24 hours with the times
  it was heated, today's tariff (`schedule`), the progress of a programme (`entities[].progress`) and its end, the two
  rooms that wait longest for cleaning (`overdue_days`) or the minutes left for each vacuum (AnyVac), and any number over
  a day. In the left column in landscape and in the panel with all rows.
- **Humidity outside** in the overview's weather: the weather entity's own, or a sensor (`weather.humidity`); `false` hides it.
- A narrow column says a row's words shorter instead of cutting them.
- **Studio:** *Chart* and its settings in a status row.

### Changed
- `overview.status.rows[].picture` shows in landscape and in the panel too, not only on a phone's page. When the column is
  too low for the forecast, that row gets smaller first.

### Fixed
- Czech times: "ve 2:30" and "ve 14:37" instead of "v 2:30".

## [8.7.2] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.7.2.md`](docs/releases/RELEASE_NOTES_v8.7.2.md). The card itself behaves as in 8.7.1.

### Changed
- **Studio sets the position by user.** *Whole card → Behaviour → Presence* lists the Home Assistant users, each with
  their sensor, and writes `room_entity.by_user`. All of them can be set from one computer. The browser_mod ID of the
  device you are on is still there, folded away as an exception (`by_browser`, which wins over `by_user`).
- Docs recommend `by_user`: a browser_mod ID changes when the app's or browser's data is cleared.

## [8.7.1] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.7.1.md`](docs/releases/RELEASE_NOTES_v8.7.1.md).

### Added
- **Your room first in landscape too:** with `follow_mode: overview` and whole photos the room you are in is the big
  picture on top, the others are below it. While the position is not known all rooms stay equal.
- `room_entity.by_browser` / `by_user` can name a room instead of a sensor for that tile, for a tablet that never moves.

### Changed
- **Whole photos in landscape fill the width.** Every row is as wide as the page: five rooms are two big ones and three
  below, not three and a gap. Photos are still never cropped. Pages with a set number of `columns`, and phones, are as
  they were.

## [8.7.0] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.7.0.md`](docs/releases/RELEASE_NOTES_v8.7.0.md). Nothing changes without the new keys,
except the room names' slightly tighter labels on a phone.

### Added
- **Your room first on a phone:** `follow_mode: overview`. The room you are in is one wide tile above the others on the
  overview; the card itself never switches rooms. It takes the current room when the page opens or the phone wakes up;
  after that a new room has to last 30 s, and nothing moves for `follow_hold` seconds after a touch. For devices with
  a position of their own (the follow button's rule), in portrait.
- **A picture in a status row:** `overview.status.rows[].picture: <room id>` — that room's photo with its live overlays,
  e.g. the floor plan with the heated rooms beside the heating. On a phone the row is wide, and one tile beside the
  weather stands for the other rows, with the number of the rest; a tap opens all of them.
- **Pages left out of a profile:** `hide: portrait | landscape | always` on a room — not in the strip, on the overview or
  in the swipe. Actions and links still open it, and its picture and plan are still used.
- **Studio:** *Leave out* in a room's strip settings and on the floor plan page, *Picture of a room* in a status row,
  the new *Follow* mode; the settings check names a `picture` that has nothing to show.

### Changed
- In the phone's strip with two free cells the state-of-the-home tile shows its title too.
- Names on the overview's phone tiles have a little more room.

### Fixed
- **Studio:** a floor plan room and a dock panel picked from the suggestions were written as the shown name ("Kitchen
  (kitchen)", "Heating") instead of the id, so they did nothing.
- The closed state-of-the-home panel wrote its hidden rows again with every state change.

## [8.6.1] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.6.1.md`](docs/releases/RELEASE_NOTES_v8.6.1.md).

### Changed
- **The floor plan page keeps the room strip**, in the same place and size as in the rooms. It used to take the whole
  card, and a swipe was the only way out. `floorplan: { strip: false }` gives the whole card back.
- A tap on the state-of-the-home tile closes its panel when it is open.
- The strip stands still while a room and the floor plan change places.

### Fixed
- The words on the floor plan ("vacuumed", "mopped", "heating"…) follow the card's `language`, not only Home
  Assistant's.

## [8.6.0] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.6.0.md`](docs/releases/RELEASE_NOTES_v8.6.0.md). Without the new keys two things
look different: the overview's thumbnail when the overview has `weather`, and a floor plan page that has a `base_image`.

### Added
- **The state of the home in the room strip:** `nav.status`. One tile at the end of the strip with the main row
  of the overview's status (the tariff by default, `main` picks another) and the number of other rows that have
  something to say. A wide strip shows some of them as well. A tap opens a side panel with all of them, each with
  its own tap and hold. A heater that is called and does not heat comes first.
- **The overview's thumbnail is a sky** with the temperature outside, from `overview.weather`.
- **A floor plan page can have a picture:** `base_image`, `overlays`, `glows`… on its room are its thumbnail in the
  strip, and its tile on the overview when `overview.grid.rooms` names it. The page still draws the plan.
- **Studio:** *State of the home* in the navigation's form, the picture in the floor plan page's form.

## [8.5.2] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.5.2.md`](docs/releases/RELEASE_NOTES_v8.5.2.md). No configuration change.

### Fixed
- **Home Assistant's back arrow after a `navigate` action.** A subview opened from the card led back to the first
  view of its own dashboard instead of the page it was opened from. The card now leaves the note Home Assistant looks
  for in the browser history, so the arrow returns to the same dashboard and, with `url_sync`, the same room.

## [8.5.1] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.5.1.md`](docs/releases/RELEASE_NOTES_v8.5.1.md). No configuration change.

### Fixed
- **Overview launchers with their names** (`overview.dock.labels`): on a window where the column beside the rooms
  is narrow, the last of five launchers fell onto a line of its own. They now share one row as long as
  every name fits, a longer name takes a little more of it, and when they do not fit they split into even rows.

## [8.5.0] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.5.0.md`](docs/releases/RELEASE_NOTES_v8.5.0.md). Nothing changes in a
config that does not use the new keys.

### Added

- **Shared actions:** `actions:` on the card holds an action or a popup once; `{action: shared, id: …}` uses
  it from any tap, hold, section tile or overview chip. A `confirmation` at the place wins over the shared one.
- **Back to the overview:** `idle_return` — after so many seconds without a touch the card goes back to the
  overview page (or to `idle_room`) and closes open panels. It can be on for the wall tablet only
  (`{landscape: 300}`). A tablet that wakes up after that time shows the overview straight away.
- **Studio — the check looks at the content too:** entities that do not exist (popups, embedded cards and
  templates included), devices silent for more than a day, zones that do nothing, touch targets under 32 px on
  a phone, pictures that are missing or over 700 kB, and the same action written more than once. Every line
  leads to its place. The status bar counts the tips.
- **Studio:** *Share this action* under a popup or a service call puts it among the shared ones and uses it in
  every place where it was written the same. A renamed shared action keeps its uses.

### Changed

- A condition inside a condition (`then:` / `else:` with its own `condition`) now works in an action.

## [8.4.0] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.4.0.md`](docs/releases/RELEASE_NOTES_v8.4.0.md). An existing overview
does not change until you set the new keys (Studio: *Overview page → Use the new overview*).

### Added

- **Whole photos on the overview:** `overview.grid.photo: whole`. No room is cropped: the tiles of a row
  share a height, each is as wide as its photo needs, and the column beside them takes the rest. The number
  of tiles a row is the one that shows the photos biggest, unless `columns` says otherwise.
- **Labels under the photo or on it:** `overview.grid.labels: under | over`, also per profile. Under the
  photo nothing covers the room. The room's target temperature stands beside its temperature and humidity.
- **The card's own weather on the overview:** `overview.weather` — the moving sky of the weather window with
  the temperature, the wind and the next days. No other weather card is needed on the page.
- **The state of the home in rows:** `overview.status.rows` — heating, hot water, tariff, appliances with the
  time left, vacuums, low batteries, updates, or any entity. A row can show only while it has something to
  say. On a phone the rows at rest give way so that every room fits.
- **Launchers with names,** `overview.dock.labels`, and in the left column, `overview.dock.place: side`.
- **The house heating panel shows the last 24 hours:** one sentence that says how the heating did, the rooms'
  temperatures, when heating was not allowed, and when the heater ran or did not heat.
- **`language:`** — the language of the card's own words, when it should differ from Home Assistant's.
- **Studio:** *Use the new overview* converts the page in one step; the new parts are forms.

### Changed

- **The house heating panel:** the house mode and the administration are behind two buttons, *House mode* and
  *Details*; the rooms are bigger and say how much of the day they heated.
- **A heater fault on an overview with the weather** takes the weather's place, so the rooms do not move.

## [8.3.0] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.3.0.md`](docs/releases/RELEASE_NOTES_v8.3.0.md). No configuration
change; one new optional key, `heating.heater_alert`.

### Added

- **The heater guard.** Versatile Thermostat says the heater is *called*, not that it heats: its command
  goes out once, and when the relay is unavailable at that moment it is lost. The card now compares the
  call with the relay (read from VTherm, nothing to set up) and with the heater's current
  (`heating.log.boiler_phases`). A fault shows after 3 minutes as a red strip on the overview, on the floor
  plan and in the house panel, with the room it matters to and a button that sends the command again. A
  heater that runs although nothing calls it shows in amber. `heating.heater_alert: false` hides it.
- **Settings check:** a warning while the central boiler's keep-alive delay is 0 — the setting that makes
  VTherm repeat a lost command.

### Changed

- **The house panel shows what the heater does,** not what it is told: running, on but drawing nothing,
  not heating, off. While it does not heat, the rooms say *Waiting for heat* instead of *Heating*.
- **Strategy: a room is judged by how it heated while it was below its target,** not by the average of the
  window. One mild day hid two days at full power, and the verdict was "the water is not what limits it".
- **Strategy and experiments leave outages out** — the time the heater was called but did not heat, and as
  long after it — and the Strategy tab lists them.
- **Analysis: days in a row off the line are one period,** asked about once.

### Fixed

- **Analysis claimed "the heating runs at its ceiling" from the slope alone,** which is always so in a flat
  that loses heat into a cellar. It now names the part of the energy that does not follow the frost, and
  says *all the time it may heat* only when the strategy measured it.
- **House panel on a phone:** *Automatically* no longer runs out of its button.

## [8.2.0] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.2.0.md`](docs/releases/RELEASE_NOTES_v8.2.0.md). No configuration
change.

### Added

- **Studio: What if.** A row above the canvas shows the card at night, at dusk or by day, in any
  weather, with the blinds open, half way or closed and with the lights on or off. Only the canvas gets
  these states; nothing is switched and nothing is saved, and the button names what is assumed.
- **Studio: the photo follows the daylight.** *Weather & filters* has a switch and sliders for the night
  and the day look, instead of YAML. Switching it on takes over an existing *sun is up* filter and the
  default one; switching it off writes them back. The canvas shows the look being set.
- **Studio: the weather window has a form of its own** — one weather entity — and is listed by its name.

### Fixed

- **Studio:** the field *Weather on the photo* suggests weather entities first, not lights.

## [8.1.1] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.1.1.md`](docs/releases/RELEASE_NOTES_v8.1.1.md). No configuration
change.

### Fixed

- **Studio: a selected embedded card disappeared under its own handles.** The rule that stretches the
  card over its box stretched the resize handles and the grip too, so selecting one covered it with
  blue. They keep their size now.
- **An update in the first minutes of a release could install a source file instead of the card**
  (*Configuration error*). The release was public before its files were attached; the Marketplace then
  takes every file of the repository with the card's name, and the last one won. A release is now made
  as a draft, gets its files, and is published last.

### Internal

- `tools/release.js` (`publish`, `attach`, `check`) with `tests/release.test.js`; `release.yml` runs it
  from *Actions → Release → Run workflow*, after the build and the browser tests.
- `src/card/room-overlay-card.js` is `src/card/00-card.js`; `tools/assemble.js` refuses a source part
  with the name of a shipped file.

## [8.1.0] - 2026-12-24

Release notes: [`RELEASE_NOTES_v8.1.0.md`](docs/releases/RELEASE_NOTES_v8.1.0.md). Existing
configurations do not change.

### Added

- **Weather window** — `custom:room-weather-window`, a card that draws the sky in the window of the
  room's photo from a weather entity and `sun.sun`: sun, moon and stars, clouds that move with the
  wind, fog, rain, downpour, snow, hail and lightning. It goes into `elements:` like any embedded
  card, or onto a dashboard by itself. Every picture is painted once, when the weather or the light
  changes, and only `transform` and `opacity` are animated; on an emulated phone (CPU slowed 4×) the
  main thread stays at 0 % where an animated weather card in the same place takes 20–30 %.
  A window that is hidden or in another room stops its motion.
- **Studio: + Add → Weather window.** A click on a blind takes over the blind's box.
- **`daylight` in `filter_conditions`** blends a `night` and a `day` filter by the light outside: the
  sun's height, the clouds and, with `cover`, the position of the blind.

### Internal

- `src/core/35-weather-window.js`; `tests/window.spec.js` checks every weather condition, that nothing
  but transform and opacity moves, and that a window nobody sees is at rest.

## [8.0.5] - 2026-12-23

Release notes: [`RELEASE_NOTES_v8.0.5.md`](docs/releases/RELEASE_NOTES_v8.0.5.md). No configuration
change.

### Fixed

- **Touchpad: a second swipe was swallowed.** The lock after a switch held for as long as the
  momentum of the first swipe kept sending events, so three swipes 450 ms apart moved one room. A new
  swipe is now recognised inside the momentum: speed that rises again, or a change of direction. One
  long swipe is still one room, and so is a fast run of equal wheel steps.
- **Finger: quick swipes were lost.** The drag listened on the room's own wrapper, which a switch
  replaces, and a swipe that began while the last one was settling was ignored. It now listens on the
  card, and a new swipe finishes the settling one at once.
- **`image_fit: contain`: the old room jumped to the left edge** as its slide began.
- **A card height that is not in pixels was read as pixels** (`100%` as 100, `90vh` as 90), so an
  image in an `auto` row shrank to a strip: `layout.height: container` / `vh`, and the phone preview
  in Studio.

### Changed

- **The neighbour shown while a finger drags has no embedded cards.** Its photo, overlays and states
  are there as before. The embedded cards used to be created for the swipe and thrown away after it:
  a swipe into a room with one weather card built two.
- **The old room leaves sooner.** The overview's fade-out starts fast and ends slowly, where it used
  to stay almost opaque for the first third.

### Internal

- `tests/gestures.spec.js`: touchpad momentum, wheel steps and real touch swipes. Five of its six
  tests fail on 8.0.4.

## [8.0.4] - 2026-12-23

Release notes: [`RELEASE_NOTES_v8.0.4.md`](docs/releases/RELEASE_NOTES_v8.0.4.md). No configuration
change.

### Fixed

- **The room strip lost its card after the overview** (regression of 8.0.3). The overview's header
  (`nav_cards`) mounts the strip's card configurations; the pool of 8.0.3 handed it the element out
  of the strip that was parked for the way back, and the strip returned empty. A room with a card
  configured like one in the strip took it as well. The strip now owns its cards.
- **Cards registered after Room Card.** Home Assistant answers a card type that is not registered
  yet with an error card that fires `ll-rebuild` once it is; Room Card never listened, so the error
  stayed until the next render — and since 8.0.3 even after it, because the error card was reused.
  It is now built again, in place, and an error card is never reused. A section panel's *not
  registered* notice is replaced the same way.
- **A strip card that finished loading after a room switch never got `hass`:** the strip had been
  kept, but the card was dropped as belonging to an older render.
- **Empty list items** (a lone `-` in YAML) are left out with one console warning that names the
  place. One of them used to end the page with *Cannot read properties of null*. The configs of
  embedded cards and the order of `rooms` are not touched.

### Changed

- **A room's own embedded cards are parked, not dropped, when the room is left.** 8.0.3 reused only
  the cards that the next page had too, so a card of a single room was still created on every
  visit. A parked card is out of the document — its `disconnectedCallback` has run, it gets no
  `hass` — and gets the current `hass` before it is attached again, the order in which Home Assistant
  re-attaches a cached view. The 12 most recently shown are kept (`ROC_HA_PARK`); a configuration
  change drops them. Checked with atmo-weather-card, button-card and AlertTicker Card: no frame
  drawn while parked, and weather, clock and alerts that changed meanwhile are right on return.

### Internal

- `tests/switch.spec.js`: every path between an overview and three rooms must end in the same
  embedded cards as a fresh render.
- `release.yml` runs the browser tests before it attaches the files: 8.0.3 was published while its
  *Tests* run was red (`tests/harness/switch-shell.html` expected every card to be built again).
- CI installs the versions of `package-lock.json` (`npm ci`); the lock file is refreshed
  (`npm audit`: 0). The Home Assistant tier runs on 2026.12.3. `.gitattributes` fixes line endings.

## [8.0.3] - 2026-12-21

Release notes: [`RELEASE_NOTES_v8.0.3.md`](docs/releases/RELEASE_NOTES_v8.0.3.md). No configuration
change. Fixes from an architecture review of 8.0.2.

### Changed

- **Embedded cards survive a re-render.** A room switch, the overview and every configuration
  change rebuild the card's DOM, and every embedded card — the strip's cards, the cards above /
  below the image, `elements`, section cards, the overview's header and side cards, the light
  controls' sliders — was created again from scratch each time. Measured on the author's
  dashboard: about 11 new card instances per room switch, and with card-mod installed one more
  `cm_update` document listener each, which card-mod never removes (104 after 9 switches). The
  previous render's card elements are now kept, keyed by their configuration, and moved into the
  new DOM when the same configuration is mounted again; a changed configuration still gets a new
  card. A reused light slider gets its colours restyled in place.
- **The house panel** (heating) runs the settings check for its *Check* badge at most every 15 s
  instead of on every state update while the panel is open, and writes its fragments (modes,
  facts, rooms, badges, banner) only when their HTML changed. It used to compare against
  `innerHTML`, which reads the DOM back each time and never matched markup the browser
  re-serialises differently (an escaped apostrophe in a room name), so such a fragment was rebuilt
  on every update. The administration's *Check* tab title does the same.

### Internal

- Duplicate keys removed from the Studio's strings (ten older English entries that a later
  definition already overrode, and a second Czech `placement`); four unused constants and an
  unused variable removed. No visible text changes.
- ROADMAP: the Lit context bridge, how the card picker is loaded and what `lovelace` it needs, and
  card-mod's listeners are on the maintenance watch-list; splitting the heating administration
  into its own file is a candidate.

## [8.0.2] - 2026-12-13

Release notes: [`RELEASE_NOTES_v8.0.2.md`](docs/releases/RELEASE_NOTES_v8.0.2.md). No configuration
change.

### Changed

- **Studio · a click on an embedded card on the canvas** (*Arrange*) opens it in its own editor at
  once, with its form beside it: the room strip's cards (also where the overview page's header
  shows them), the overview page's header cards and side cards (`overview.left` / `right`), and
  the cards above / below a room's image. Before, a click on the overview page opened only the
  page's form, and around the image only the strip's or the cards' form. On hover the card is
  outlined and says *Card — opens in its own editor*. Apply writes only that card back where it is
  (`width`, `height`, `media` kept). In *Arrange* a click no longer reaches the card itself (the
  author's ticker navigated to its tap target under the Studio); *Live* still passes clicks to it.

## [8.0.1] - 2026-12-13

Release notes: [`RELEASE_NOTES_v8.0.1.md`](docs/releases/RELEASE_NOTES_v8.0.1.md). No configuration
change — the Studio rewrites the layout when you change the strip's position.

### Fixed

- **Studio · Room strip › Position:** since v4 the layout grid places the strip and `nav.position`
  alone only turns it, so *bottom* changed nothing and *left* / *right* stood a tall column of
  thumbnails in the top row, pushing the photo down. Changing Position now also moves the strip in
  every layout profile that has it: its own row or column is taken out and a new one is added at
  that edge — a row across every column (*top* / *bottom*) or an `auto` column down every row
  (*left* / *right*); the other regions keep their places, renumbered (spans included). Percent
  rows still add up to 100 % (the strip's share goes to / comes from the largest row) and percent
  columns become `fr` when a column is added or removed. One undo step; *top* again puts it back.
  A card without a `layout` is unchanged (the card still generates one from the position).
- The field says so: *Where the strip sits — the Studio moves it in the layout*.

## [8.0.0] - 2026-12-13

**The stable release of 8.0: heating, the plan as the hub, the studio in order — and every
embedded card in its own editor.** Everything since 7.0.0 in one release: 7.1.0 – 7.9.3 and
8.0.0-beta.1 – beta.8 below, plus the change described here (it was prepared as 8.0.0-beta.9,
which was never published). The [release notes](docs/releases/RELEASE_NOTES_v8.0.0.md) sum it up.
No configuration change — every card made with 7.x works as it is.

### Added

- **Studio · embedded cards in their own editors.** Every Lovelace card Room Card holds is listed
  under its field — *Cards here — click to open in their own editor* — with its type, its name and
  its place: an embedded card's `card`, a section's `content` / `card`, `nav.cards`,
  `cards_above` / `cards_below`, the overview's side cards (`overview.left` / `right`) and header
  cards, the cards a stack holds (indented, any depth), and **the content of a browser_mod popup
  in any action** — `browser-mod-popup`, inside `condition` / `then` / `else` (marked *if true* /
  *otherwise*), `perform-action: browser_mod.popup` (`data.content`) and `fire-dom-event` with
  `browser_mod`. A click opens the card's **own** visual editor — the one Home Assistant shows for
  it on a dashboard (`getConfigElement()`, or `getConfigForm()` through `<ha-form>`) — in a
  dialog above the studio with a live preview. A stack opens in Home Assistant's stack editor:
  tabs per card, reorder, add from the card picker.
- **New cards without YAML:** *Choose a card…* on an empty card field and a popup without content,
  *Add a card…* under `nav.cards`, `cards_above` / `cards_below` and the overview's side cards —
  Home Assistant's **card picker** (search, community cards), then the chosen card's editor.
  *Manual* in the picker, and any card without a visual editor of its own (e.g. `button-card`, said
  beside the field), open as **YAML in the dialog**; *YAML* / *Visual editor* switches any card
  between the two.
- **Popup as an action type** in the action builder: *Popup (browser_mod)* with *Title*, *Size*
  (`normal`, `classic`, `wide`, `fullscreen`) and *Content (a card)*. The card has always run
  `browser-mod-popup`; the studio showed it as custom YAML.
- **Apply** writes only that card, back where it was found — a strip item keeps its `media` /
  `height`, a popup its condition, title, size and other cards; `type` goes first — as one undo
  step. **Cancel** drops it; Esc closes the dialog only while nothing has changed (Esc also closes
  a picker inside an editor). A card type that is not loaded says so in the dialog.

### Fixed

- **The studio's canvas showed Home Assistant's newer cards empty** (in the author's cockpit eight
  button cards; `Cannot read properties of undefined (reading 'formatEntityName')` in the console):
  they take states, translations and formatters from Lit context that `<home-assistant>` provides,
  and the studio — a `<dialog>` on `document.body` — is outside it. The studio now passes their
  context requests on to `<home-assistant>` (same callback and consumer, so updates keep coming).

### Notes

- The card editor dialog is mounted in `<home-assistant>`'s shadow root for the same reason; it is
  modal, so it stacks above the studio, and the studio's shortcuts never see its keys. Editors get
  `lovelace` = the dashboard's config (`LovelaceConfig`), as Home Assistant's own element editor
  passes it — the card picker inside a stack editor needs it.
- An editor may add its own defaults to a card (e.g. `clear_message: ""`), as it does in Home
  Assistant.

## [8.0.0-beta.8] - 2026-12-13

Release notes: [`RELEASE_NOTES_v8.0.0-beta.8.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.8.md).
No configuration change.

### Fixed

- **Analysis · Consumption:** the charts showed a day's values only as the browser's native tooltip,
  which appears late and only on the exact bar or dot. Now the pointer anywhere in a day's column
  (a tap on a touch screen) marks the day with a guide line and shows a tip at once: the day, its
  kWh and the outdoor temperature; on the degree-day chart also the 7-day mean.

## [8.0.0-beta.7] - 2026-12-13

Release notes: [`RELEASE_NOTES_v8.0.0-beta.7.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.7.md).
No configuration change; the room-changes automation is set up from the card.

### Added

- **Analysis · Consumption** (the first card): the heater's energy yesterday, over 7 and 30 days
  and per degree-day; *kWh a day* and *kWh per degree-day* (the day's energy ÷ (18 °C − the day's
  mean outdoor temperature)) over the 30 days, with its 7-day mean, the mean outdoor temperature on
  a right scale, and the journal's heater / manifold / experiment entries marked. Uses
  `strategy.energy` and `strategy.outdoor`.
- **Room changes in the journal** (Strategy tab): a button sets up a Home Assistant automation
  (`roc_heating_journal_rooms`, saved by the config API) that writes a `room` entry for every change
  of a strategy room's target temperature and every turning off / on by hand — from the card, the
  app or another automation (`by: system`, *(an automation)*). It follows VTherm's
  `requested_state`, so central-mode pauses, windows and the safety mode are not written; the
  time-limited target (boost preset) and restarts are left out. The card offers *Update it* when
  the rooms or the journal change (a signature in the automation's description). The settings check
  notes a journal without it; the consumption charts mark the entries.
- Journal entry type **`room`** {room, from, to} / {room, on}, `by`.

### Fixed

- **Settings check · the heater draws no current** (8.0.0-beta.6) never fired on a meter that
  reports noise (a few hundredths of an ampere): it read the phases' `last_changed`, which the noise
  keeps resetting. It now reads the phases' last hour of history (at most every 5 min, only while
  the heater is called): no phase at 0.3 A or more for 45 min.

## [8.0.0-beta.6] - 2026-12-10

Release notes: [`RELEASE_NOTES_v8.0.0-beta.6.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.6.md).
The settings check grows; one new optional key.

### Added

- **`heating.failure_detection`** (bool, default `true`; Studio: *Heating → Administration*):
  `false` says Versatile Thermostat's heating failure detection is off on purpose. The settings
  check then lists it as a note (*heating failure detection off on purpose*) instead of a warning,
  and the room's row in the safety card is no longer marked. Nothing changes in VTherm.
- **Settings check · SmartPI:** with VTherm's SmartPI regulation the regulation card shows each
  room's stage (*learning 40 %*, *waiting for a first response*, *measurement pulses*, *calibration*,
  *learning the room*, *learned*, *model unreliable*), *learning off*, and the measured dead time of
  the heating once SmartPI trusts it — from the diagnostics sensor the thermostat names
  (`regulation_diagnostics`). Findings: learning off, model unreliable (warnings); still learning,
  learning paused with its reason (notes). Before, a SmartPI room showed nothing there.
- **Settings check · the heater draws no current:** VTherm's central boiler `on` for 45 min while
  every phase of `heating.log.boiler_phases` has stayed under 0.3 A for 45 min is a warning
  (*check its breaker*). Needs `log.boiler_phases`; no new key.
- **Settings check · links:** a finding about rooms has a button per room that opens the
  thermostat's device page in Home Assistant.

### Changed

- **The house panel's facts** (heater · hot water · tariff · main supply) each sit in a pill of
  their own: in one row separated only by space, *Heater running* ran into *Hot water 50 °C* and
  read as the heater's temperature.

## [8.0.0-beta.5] - 2026-11-29

The heating strategy, fourth part: experiments (plan:
[`HEATING_STRATEGY_PLAN.md`](HEATING_STRATEGY_PLAN.md)). Release notes:
[`RELEASE_NOTES_v8.0.0-beta.5.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.5.md). No configuration
change.

### Added

- **Heating administration › Analysis › Experiments:** declare one change (*heat the kitchen to
  21 °C*), the room it concerns and its days (1–10, default 5). The card snapshots as many days
  before it at the start (the recorder forgets after ~10 days), shows *day 2 of 5* with the
  comparison so far, and once the days are over writes the result and judges it — *it helped*, *it
  made things worse*, *no clear effect* — from the bottleneck's share of the allowed time, every
  room against its target and, with an energy sensor, the heater's energy against the signature
  (weather-corrected). Then *Keep it* / *Revert it*; past experiments stay listed. A heater or
  manifold change cuts an experiment short (less than a day in: start again). Journal entries
  `experiment` (`start` / `done` / `keep` / `revert` / `stop`).
- **The Strategy tab** says when an experiment runs; no curve point is saved meanwhile.
- **The frost outlook after the cold:** with a curve, when the heater runs at least `step_lower`
  above what the curve needs for the coming days, it says so (*the cold is over: about 33.5 °C is
  enough now*).
- **README** and **docs/HEATING.md**: the strategy, the analysis and the experiments described.

### Changed

- The energy signature's days are also read for an experiment's comparison when it reaches back
  further than the 30 days shown.

## [8.0.0-beta.4] - 2026-11-29

The heating strategy, third part: the analysis (plan:
[`HEATING_STRATEGY_PLAN.md`](HEATING_STRATEGY_PLAN.md)). Release notes:
[`RELEASE_NOTES_v8.0.0-beta.4.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.4.md). No configuration
change; the analysis needs two new optional keys.

### Added

- **Heating administration › Analysis** (admins; `{action: heating, view: analysis}`):
  - **The flat's energy signature** — the heater's daily energy against the day's mean outdoor
    temperature (long-term statistics, the last 30 days; days with the heating off are greyed out
    and not counted), as a chart with a robust line (Theil–Sen), the kWh
    each degree of frost costs and the outdoor temperature the heating would stop at. When the
    consumption barely grows with the frost (balance point above 25 °C) it says the heating runs at
    its ceiling — limited by the time it may run and the water temperature, not by the flat.
  - **Days that stand out** (more than 15 % off the line) ask *what changed that day?* — *Add a
    note* or *Leave it out* (journal entries `note` / `exclude` with the `day`; a day left out is
    not fitted).
  - **Your heating curve** — when a setting held every evaluated room with the bottleneck at
    `lower_below`–`ideal_to` %, the card writes a `point` (the window's mean outdoor temperature →
    the flow temperature) into the journal, one per setting and per 2 °C. From 3 points spanning
    4 °C it estimates the flow temperature for any outdoor temperature; points from before a
    manifold change are kept but not used.
- **The frost outlook** in the Strategy tab: the forecast's lows for the next days against the
  outdoor temperature the setting proved itself at — warns when it gets `frost_delta` (2) °C
  colder, with the flow temperature to set the evening before once the curve exists.
- **Config:** `heating.strategy.energy` (an energy sensor, kWh, with long-term statistics),
  `heating.strategy.forecast` (a weather entity), `frost_delta` (2 °C), `signature_days` (21: when
  the signature counts as reliable). **Studio › Heating › Strategy:** the setup dialog asks for the
  energy sensor and the forecast.
- The Journal tab shows curve points, days left out and day notes among the changes.

## [8.0.0-beta.3] - 2026-11-29

The heating strategy, second part: the journal (plan:
[`HEATING_STRATEGY_PLAN.md`](HEATING_STRATEGY_PLAN.md)). Release notes:
[`RELEASE_NOTES_v8.0.0-beta.3.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.3.md). No configuration
change.

### Added

- **"I changed the manifold"** in the Strategy tab: pick a loop, enter its flowmeter's reading
  (l/min); the loop's flowmeter helper is set and a `manifold` entry goes into the journal — it
  starts the same 3-day wait as a heater change. **Note** writes a free `note` entry.
- **Changes made outside the card** (the flow helper or a flowmeter changed in Home Assistant) are
  found in the helper's history and written into the journal once, marked *changed outside the
  card*, when an admin opens the strategy.
- **Studio › Heating › Strategy:** the setup dialog lists the heating rooms — tick the loops with
  a flowmeter and enter their readings; each gets an `input_number` helper (l/min, created and
  named by the card) and a baseline entry. Once set up, *Flowmeters and repair…* opens it again.
  Config: `heating.strategy.rooms[].flowmeter`.
- **The house panel's Strategy button** shows the verdict in a few words (*raise 2 °C*, *right*,
  *evaluating*…), read at most every 30 minutes, admins only.
- **The Studio's number fields** show the value they fall back to when empty (*60 · default*).

### Changed

- **Event log → Journal** (*Deník*): the tab lists the strategy journal's entries among the
  heating pauses, with a *Changes* filter.

## [8.0.0-beta.2] - 2026-11-29

The heating strategy, first part (plan: [`HEATING_STRATEGY_PLAN.md`](HEATING_STRATEGY_PLAN.md)).
Release notes: [`RELEASE_NOTES_v8.0.0-beta.2.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.2.md).
No configuration change — the strategy is new and off until you set it up.

### Added

- **Heating administration › Strategy** (admins; `{action: heating, view: strategy}`, a button in
  the house panel): is the heater's flow temperature right? One sentence — *raise it by 2 °C, from
  35 to 37 °C* / *you can lower it* / *right* / *right, but on the edge* / *wait — evaluating* —
  worked out from the **bottleneck**, the evaluated room that heats the largest **share of the
  time the heating could run** (VTherm's power-percent sensor; time the central mode is `Stopped`
  and time in safety mode do not count). A room below its target that did not use all the allowed
  time gets *the water is not what limits it* — its thermostat still has reserve. Per-room bars with the 60 / 90 % marks, room vs target, the outdoor average,
  the last change and the settle days.
- **"I changed the heater"** — the new flow temperature goes into its helper and one event into
  the **journal**, a Home Assistant Local Calendar shared by every copy of the card (the card's
  data after `roc-heating:` in the description).
- **Studio › Heating › Strategy › Use the heating strategy** — one dialog asks for the flow
  temperature now (or a smart heater's own entity) and creates the journal calendar (Local
  Calendar config flow) and the flow helper (`input_number`, 20–60 °C) itself, named in the user's
  language, then writes the baseline. What already exists is found and used again.
- Config: `heating.strategy` — `flow`, `journal`, `outdoor`, `blocked`, `rooms` (roles: evaluated /
  passive / excluded), `lower_below`, `ideal_to`, `raise_above`, `tolerance`, `settle_days`,
  `step_lower`, `step_raise`; the `heating` action's `view: strategy`.
- Strings in English and Czech; plural forms through `Intl.PluralRules`.

### Tests

- `tests/heat.test.js`: the verdict on the author's real data (the bedroom heats 100 % of the
  allowed time, 0.4 °C short → *raise*; its last three days, polluted by safety mode → *the water
  is not what limits it*), every verdict branch, safety-mode time left out, the allowed-time arithmetic, the
  journal format, the tab end to end (history + calendar read, saving writes the helper and the
  event).
- `tests/studio.test.js`: the one-click setup creates the calendar and the helper, writes the
  baseline and fills `heating.strategy`; a second run creates nothing twice.

## [8.0.0-beta.1] - 2026-11-29

The first beta of **8.0.0** — everything since 7.0.0 (7.1.0 – 7.9.3 below) as one release: floor
heating on the plan and its controllers, the floor plan as the hub with lenses, cleaning through
AnyVac's planner, the overview dock's panels, the studio without the tabbed editor and put in
order. Release notes: [`RELEASE_NOTES_v8.0.0-beta.1.md`](docs/releases/RELEASE_NOTES_v8.0.0-beta.1.md).
No configuration change.

### Fixed

- **A flash of the photo after a re-render** — a studio edit, a rotation: the photo's filter and
  the overlays' opacity ran their transition (2 s by default) from the unfiltered, transparent
  start, so the room lit up and dimmed again. After a render they now take their state at once;
  the transitions are on again for the next change.
- **Times in the panels** (when the target is reached, the cleaning's end, a pause's start, the
  event log) follow Home Assistant's profile — 12 or 24 hours — instead of the language's default.
- **The cleaning panel** shows no start button while nothing is queued (it read *Clean 0 rooms*,
  disabled); the hint says to tap rooms.
- **The studio's outline:** the selected room's ↑ ↓, duplicate, copy, delete moved to a line under
  its name; beside it they wrapped the name into two lines.

### Changed

- The finished heating plan moved to `docs/archive/HEATING_PLAN.md`; the furniture idea is now
  `V9_PLAN.md` (v9). The one-off probe scripts of the internal analyses (`tests/probes/`) stay out
  of the repository, like the analyses themselves.
- The live demo's cockpit: on a phone its vacuum widget and the five chips are smaller and placed
  by percent (`portrait:` overrides), so all six fit on the photo — before, the last ones fell off
  its right edge.

## [7.9.3] - 2026-11-28

### Changed

- **The cleaning lens button is the robot of the vacuum widget** (the floor plan's dock and the
  overview dock), not `mdi:broom` — the same picture as the vacuum widget and the cleaning section.

### Fixed

- **On a phone the panels were cut off on a room page:** the house panel, the cleaning and lights
  panels, the heating controller and its quick mode, the light controller and the administration
  open in the image area, which in the portrait profile is only the photo of a room. In portrait
  they are now pinned to the screen, like the section panels.

## [7.9.2] - 2026-11-28

### Fixed

- **The overview dock's heating, cleaning and lights buttons (7.9.0) kept an old badge** when only a
  thermostat, a vacuum or a light of the plan changed (the house panel itself was right): the card
  did not watch what the badges read on the overview page. It does now, as on the floor plan.

### Documentation and demo

- **Screenshots and animations from 7.9**, a **map of Room Card Studio** in the README (and in the
  Studio guide), the heating controller and the cleaning panel among the screenshots; the old
  tabbed-editor pictures are gone.
- **The live demo** follows the author's card: the overview dock opens the house heating and the
  cleaning panel, a TV chip on the room tiles opens its remote (the demo draws browser_mod's popup
  with a small remote), the heating controller's 24 hours and AnyVac's plan have data.

## [7.9.1] - 2026-11-28

### Fixed

- **A room tile's automatic chips took action names for media players.** A popup with a remote in
  a room (`perform_action: media_player.volume_up`, `service: media_player.select_source`…) gave the
  tile an extra, always-unavailable media chip; `service`, `perform_action` and `action` values are
  no longer read as entities.

## [7.9.0] - 2026-11-28

### Added

- **The floor plan's panels in the overview dock.** `overview.dock.lenses: [heating, cleaning,
  lights]` puts a button per panel before the section launchers: *heating* opens the house panel
  (house mode, heater, hot water, tariff, the rooms → their controllers), *cleaning* the cleaning
  panel (vacuums, mode, queue, AnyVac's plan and the running job), *lights* every room's lights.
  They carry the same badges and ring as the plan's lens buttons. A button shows only when its
  panel has something to list; the panels work with the card's first floor plan page.
- **The same panels from any tap action:** `{action: heating, view: house}`, `{action: cleaning}`,
  `{action: lights, view: house}` — from a tile, an icon, a zone, a vacuum widget.
- **Studio:** the overview's *Dock and signals* offers the three panels for `lenses`.

### Changed

- The cleaning and lights panels, and the house panel's rooms, use the card's first floor plan page
  when they open off the plan (before, the cleaning and lights panels needed the plan page).

## [7.8.0] - 2026-11-28

### Added

- **Cleaning goes through AnyVac's planner, and the panel shows its plan.** The floor plan's
  cleaning lens and panel send AnyVac only the rooms and the mode; AnyVac picks the vacuums by their
  roles (AnyVac 1.66). With rooms queued, the panel asks AnyVac for its plan (`anyvac.plan`, a
  response only, nothing starts) and shows who vacuums and who mops which room, about how long it
  takes and when it is done; a room no vacuum can take for a pass is named. Each vacuum shows its
  role (*vacuums*, *mops*, *vacuums and mops*, from AnyVac's `role_effective`).
- **The running job in the panel.** While AnyVac runs a job: passes done of all, when it ends, each
  vacuum's room (vacuum / mop, %), what is next or whom it waits for, blocked rooms and AnyVac's
  warnings. **Stop the cleaning** cancels it (`anyvac.cancel`, after a question).
- **New rooms join a running job.** The start button becomes *Add n rooms* and a hold on a room on
  the plan adds it to the job (`anyvac.edit_job`); before, a second `anyvac.clean` replaced the
  job that was running.
- **A link to the vacuums' dashboard:** `floorplan.clean_dashboard` (a dashboard path or an
  `https://` address) puts *Open AnyVac* (or *Open the vacuums*) in the cleaning panel's header.
- **Cleaning without AnyVac.** `floorplan.vacuums` may list plain `vacuum.*` entities: the plan
  cleans a room by its Home Assistant area with Home Assistant's `vacuum.clean_area`. A room's area
  is its new `area` key, else the area of its name or of its card room (`area_match`, name, id;
  diacritics and case do not matter). The cleaning lens queues rooms in the card, a hold cleans one
  now; the panel lists each vacuum with its state, battery (its own or its device's battery sensor)
  and *Start* / *Pause*, *Dock*, and with more vacuums that clean by area, which one cleans the
  queue. The cleaning button counts the plain vacuums that clean.
- **Studio:** a room on the plan has a *Cleaning* group (*Home Assistant area*, with the areas to
  pick from, and *AnyVac room*); the page has *Vacuums dashboard*; the **Vacuums** panel also lists
  the `vacuum.*` entities without an AnyVac map and says whether each can clean by area.

### Changed

- The plan's "clean this room" (hold in the cleaning lens, the cleaning layer's button) is run by
  the card (`clean-now`), so it can join a running job; a plan view without the card still calls
  `anyvac.clean` as before.
- `vacuum.*` entries in `floorplan.vacuums` are no longer taken for AnyVac maps.

## [7.7.0] - 2026-11-28

### Changed

- **The studio, put in order: one place per thing.** The outline is the table of contents, in four
  places from top to bottom as on the screen — **Pages**, **‹Room› · on the image**, **Around the
  image**, **Whole card** — and each row opens a small form about one thing:
  - *Card settings* (and *Global*, which opened the same form) are split into **Layout**,
    **Behaviour** (following presence, this device's sensor, the room in the address, haptics,
    zoom, parallax), **Heating**, **All rooms (defaults)** and **Dashboard & advanced**;
  - the room's form is its name, area and photo; **Weather & filters** (on the image), **Light
    pills**, **Cards above / below**, **In the room strip** and **Tile on the overview** (around
    the image) are rows of their own;
  - **Heating** is a form of its own: rooms, quick setting, quick mode, house panel,
    administration;
  - the overview page lists its parts: room tiles, header, side cards, dock and signals, look.
- **Colours by what a thing does,** on the outline's rows and on the inspector: navigation blue,
  control amber (zones, icons, blinds, vacuums, the light pills), information teal (labels,
  gauges, badges, cards, section panels), atmosphere violet (weather, glows, overlay images),
  heating coral, the card's technical settings grey. Every row and every group has its icon.
- **The inspector says where you are:** the path (*Bedroom › On the image › Control*), one
  sentence what the thing is, and how far a change reaches — *this room only*, *all rooms*,
  *whole card*.
- **Every element has the same groups, in the same order:** what drives it, look, control beside
  the image, position & size, actions, visibility, links (section, tile, the mini), calibration
  (a blind's day / night slats — dashed, rarely needed), advanced. *General* is gone; *Visibility*
  no longer holds the section and the tile.
- **A long element list folds** by kind (more than 10 elements); searching or selecting unfolds.
- **Global is "All rooms (defaults)",** a row under *Whole card*.

### Added

- **A click around the image opens its settings** (Arrange): the room strip (a room's thumbnail
  still switches the room), the light pills, the cards above / below, a blind's control. Hovering
  shows what it is.
- **The studio in Czech** — the outline, the forms, the field names and a one-line hint under the
  fields whose name alone does not say what they do (in English too). It follows Home Assistant's
  language.
- **A room without its own light pills** shows the ones every room gets, with *Own for this room*
  and *Open in All rooms*.

### Fixed

- **Escape after a click in the outline** closed the whole studio (the outline was rebuilt and the
  focus lost); it now leaves the selection first, as everywhere else.

## [7.6.0] - 2026-11-28

### Removed

- **The tabbed editor of 6.x** — the *Classic editor* behind the launcher and the studio's
  *All settings* tab. The studio covers everything it did (where each part is now:
  [STUDIO.md → The launcher](docs/STUDIO.md#the-launcher)). The main file drops from about
  1.0 MB to 0.65 MB, which every wall tablet downloads and parses. Nothing changes in the
  configuration: a card set up with the tabbed editor opens in the studio as it is.
- **The untagged-devices scan** of the Sections tab; the wizard offers each area's devices.

### Added

- **+ Room** and **+ Overview page** in the studio's outline, next to *+ Floor plan page*. On a
  single-room card *+ Room* turns it into a card with rooms (the room's settings move into
  *Room 1*).
- **Room order:** ↑ ↓ on a room's row in the outline.
- **Card settings → Layout** (rows, regions per orientation, aspect, height, image fit) and
  **Card settings → Dashboard & advanced** (`card_id`, `grid_options`, `view_layout`,
  `card_mod`; `test_mode` while a card still has it).
- **This device's presence sensor:** where browser_mod runs, Card settings shows, under *Room
  entity*, which sensor this browser follows (`room_entity.by_browser`).

### Changed

- **The inspector is the Properties form only** — no tabs; the ↗ button that opened an element
  in *All settings* is gone. Clicking a kind's header in the outline selects its first element.
- Home Assistant's card editor is the launcher alone: *Open Studio* (or *Start with the wizard*
  on an empty card), the summary, *Haptic feedback*, and *Edit mode (legacy)* while a card still
  has `test_mode: true`.

## [7.5.1] - 2026-11-28

### Added

- **Meters on top of the event log:** the main supply per phase — the boiler's share in orange,
  everything else in blue, the main breaker as a dashed line, the highest phase against it — and
  beside it the heating boiler's own meter (`heating.log.boiler_phases`, its three phase
  currents), live.

### Changed

- **English: the heating boiler is the *heater*.** "Boiler" read as the hot-water tank; the house
  panel, the administration and the quick mode now say *heater* (*kotel* in Czech, unchanged).
  The config keys stay `boiler`, `log.boiler_phases`, `log.boiler_amps`.
- **The heating controller's second button** opens the event log (and the settings check) for
  admins — *Log & check*; everyone else keeps *Details* (Home Assistant's more-info).
- **No duration is lit while a time-limited target runs** (*Keep* read as if it were kept for
  good) until one is picked.
- **The event log leaves out short outages:** a thermostat counts as unavailable from 5 minutes
  on. A restart of Home Assistant or a reload of Versatile Thermostat made every room
  unavailable for a second and filled the log with *unavailable* / *back*; an outage is now one
  event with how long it lasted.

### Fixed

- **The 24 h chart during a time-limited temperature** drew the target VTherm goes back to (its
  requested target stays the old one while a timed preset runs), not the one it held. The chart
  now takes the requested target only in a pause and in the safety mode.

## [7.5.0] - 2026-11-28

### Added

- **Quick heating mode (B)** — one question per room, how warm: *warmer for 3 hours* (usual
  + 1 °C through VTherm's timed preset), *usual* (`heating.normal` / `rooms[].normal`, 21.5 °C),
  *saving* (− 1.5 °C), *no heating, only guarding* (`heating.guard`, 16 °C). A sentence says what the
  floor does now (warm as it should be, heating up, saving, waiting for the central mode, on an
  estimate while the thermometer is silent — with when it last reported) and a line what the loop
  does (open *n* of every *cycle* minutes). *We are leaving* puts the central mode on Frost
  protection (a second tap confirms) and back; *More* opens the full controller. `heating.simple:
  never | phone | always` decides when the `heating` action opens B; `view: simple | controller`
  on an action wins.
- **Heating administration** for admins (`hass.user.is_admin`, `heating.admin: false` hides it):
  from the house panel (*Settings check* with its warning count, *Event log*) or `view: check |
  log`.
  - *Settings check*: Versatile Thermostat's regulation (auto-TPI), sensors, safety / heating
    failure detection / window and the house per room, then findings — alerts, warnings (silent
    thermometer, presets all at one temperature, learning standing still, no failure detection,
    no safety mode, not following the central mode, an unavailable switch), what is fine, notes.
  - *Event log*: the logbook of the last `log.days` (7): each stop of the central mode is one event
    with its cause (tariff, `log.cooking`, `log.overload`, by hand — from the logbook's context),
    duration, reaction time, steps and the message an automation wrote (kW and phase currents read
    out of it); the detail draws the highest current of each phase in the pause from the history
    of `log.phases`, with the boiler's share (`log.boiler_amps`) and the breaker (`log.breaker`).
    A thermostat unavailable / back and changes by hand are events too. KPIs and filters.
- Schema: `heating.simple / normal / guard / away / admin / log` (`hcLog`, `hcEnt`),
  `rooms[].normal`, the action's `view`. Studio: the keys in Card settings → Heating controller,
  *Opens* in the heating action's form. Demo: VTherm's settings, a week of logbook, phase currents.

## [7.4.2] - 2026-11-28

### Fixed

- **The light controller showed a stale level.** After a slider was let go it kept the focus, and
  a focused slider blocked every update of the panel — the row kept saying 100 % until the panel
  was opened again. Now the row's % follows the slider while dragging, shows the sent level until
  the light reports one (5 s at most), then whatever the light says, also when it changes
  elsewhere; only a slider under the finger is left alone.
- **Heating loops started in the wrong corner.** A loop started in the corner of its field nearest
  the manifold, so a feed coming into the room elsewhere ran along the wall to that corner — a
  doubled pipe beside the first turn. Each loop now starts where its feed comes in: every corner
  and both directions of the first run are routed and the cheapest wins, and the feed pair arrives
  square to the field's edge, so the supply runs straight on into the outer turn and the return
  straight out of it.

## [7.4.1] - 2026-11-28

### Fixed

- **A tap on a floor plan room that opens a controller left the room swipe armed.** The card
  stopped the tap's pointer event before the card's own swipe handler saw the release, so with a
  mouse the next move dragged the card towards another room. The plan's taps no longer pass the
  event on; a mouse moving with no button down never drags; and the heating and light
  controllers, the lens panels and the plan's dock no longer start a room swipe (their sliders and
  the dock's sideways scroll are theirs).
- **The heating controller's 24 h chart** drew Versatile Thermostat's own target, which drops to
  10 °C in its safety mode and while the central mode stops the heating — a dashed line jumping up
  and down and a range squeezed down to 10 °C. It now draws the wanted target (VTherm's
  `requested_state`), the heating power per quarter hour as bars, pauses and the safety mode as
  strips under them (with a legend), and the °C range on the side.
- The e2e test of the studio's vacuum alignment still expected the 7.3.0 numbers (fitted to the
  source map); since 7.4.0 the fit is to the plan's rooms, a few centimetres different.

## [7.4.0] - 2026-11-28

Two more lenses on the floor plan — lights and cleaning — with a light controller, and the AnyVac
vacuums back on the plan after AnyVac's shared home frame. Step 4 of HEATING_PLAN.md.

### Added

- **Lights lens** — light pools, windows and blinds in front; every label says on (how bright) /
  off, outlined in the light's colour; rooms without lights step back. A tap on a room opens its
  light controller beside the plan with the room outlined (hold still toggles the lights). The
  dock button shows how many rooms are lit; tapped again it opens a panel with every room's lights
  and *All off* (confirmed first).
- **The light controller** — `action: lights` with `room` (a card room's `light_controls`, with
  their names), `entities` or `entity`, optional `name`: the room on / off, the whole room's
  brightness, and per light a switch, a brightness slider, *Warm* / *Neutral* / *Cold* within the
  light's range and six colours — by what each light supports. docs/LIGHTS.md. Studio: the action
  form offers it (a light or a room).
- **Cleaning lens** — vacuums, trails and when each room was cleaned in front. A tap queues /
  unqueues the room in AnyVac's shared selection (the one AnyVac's own card's dock uses); hold
  cleans it now (confirmed first); queued rooms are outlined. The dock button shows `!` (a vacuum
  or dock error), how many vacuums clean (ring: the room's progress) or how many rooms are queued;
  tapped again it opens the cleaning panel: every vacuum with its state, battery and errors, the
  mode (vacuum / mop / both), the queue, *Clean n rooms*, *Clear*.
- Lenses come by themselves when the plan has something for them: lights (a room with `lights`),
  heating (a `climate`), cleaning (AnyVac on the plan). `floorplan.lenses` / `lens` accept
  `lights` and `cleaning`.
- **Hot water** in the house panel — the water heater's temperature and target
  (`heating.water_heater`, else the only `water_heater` there is). The VTherm central boiler row
  is the *heating boiler* (in Czech still *Kotel*).

### Fixed

- **AnyVac vacuums off the plan or in the wrong place.** AnyVac moved every vacuum of a home into
  one shared home frame; the plan's source mapping (the old frame) dropped the source vacuum, and
  the stored transforms (fitted in the old per-vacuum frames) put the others somewhere else. The
  plan now fits a map whose frame is not the one its mapping was made in to its own rooms
  (`anyvac_room` keys, else the same names) by itself; a transform remembers its `frame`, and one
  from before 7.4.0 is used only when the rooms cannot be paired. The studio's Vacuums panel fits
  to the plan's rooms too (it used the source map, whose frame can change as well).
- The floor plan's dock scrolls sideways when the lenses and section launchers do not fit (phones).



Lenses on the floor plan: the plan becomes the hub, with a heating lens, a house panel and a pause
banner. Step 3 of HEATING_PLAN.md (decision 10).

### Added

- **Lenses** on the floor plan page — the same plan with one topic in front, switched from a dock
  under the plan. *Overview* is the plan as before. *Heating* puts the loops and thermostats in
  front: every label reads *now → target*, outlined in the state's colour; rooms without a
  thermostat step back; lights, media, people, vacuums and cleaning are hidden; a tap on a room
  opens its heating controller beside the plan with the room outlined (hold = more-info).
  `floorplan.lenses` (which, in order; default overview + heating when a plan room has a
  `climate`), `floorplan.lens` (the starting one). One lens = no dock, the plan as in 7.2.0.
- **The dock under the plan:** lens buttons with a badge in every lens — `!` (a thermostat
  unavailable, in safety mode or with a heating failure), `II` (paused by the central mode), `VT`
  (high tariff) or how many rooms heat — and a ring with the strongest heating power; the active
  lens's button, tapped again, opens its panel. `floorplan.dock: {sections, size}` adds section
  launchers, as on the overview.
- **The house panel** (the heating lens's panel): the house mode (Versatile Thermostat's central
  mode, a tap sets it), the boiler, the tariff, the main supply, and every thermostat with now →
  target and status (a tap opens its controller). Card `heating:` gains `central_mode` and `boiler`
  (found by themselves from VTherm's central configuration; `false` leaves one out), `tariff:
  {entity, high_state}` and `supply: [{entity, name}]`.
- **The pause banner:** when the central mode stops the heating, the plan says so — the mode and
  since when; a tap opens the house panel. `floorplan.pause_banner: false` hides it.
- **Studio:** the floor plan page's form has *Lenses* (with the lens names to pick), *Lens*,
  *Dock* and *Pause banner*; Card settings → *Heating controller* has the house entities, and the
  central mode and boiler fields show what the card found.
- The demo's floor plan has the loops, the lenses, the house panel and a working central mode.

### Changed

- The heating controller closes the house panel when it opens; on the floor plan page its backdrop
  is lighter, so the plan stays visible beside it.
- The floor plan page updates on a thermostat's target and power, not only on its action and
  temperature.

## [7.2.0] - 2026-11-28

The heating controller: one room's thermostat in degrees. Step 2 of HEATING_PLAN.md.

### Added

- **`heating` action** (`tap_action: {action: heating, entity: climate.x}`) opens the heating
  controller over the card — from a temperature label on the room photo, an icon, a zone, a room of
  the floor plan. It closes with ×, Escape, a tap beside it or a room switch.
- **The controller** works with any `climate`: the room's temperature and humidity, the status
  (heating with power and the time to the target, holding, not heating, paused by Versatile
  Thermostat's central mode or an open window, off, sensor silent), the target with − / + by
  `step`, quick temperatures, a ruler over `range`, turn off / on, Details (more-info), and a 24 h
  chart (temperature, target, when it heated) from Home Assistant's history. A run of taps is sent
  as one change.
- **How long** (Versatile Thermostat): keep, for 2 h, until the evening or until the morning. A
  time-limited target goes into the thermostat's boost preset number and runs as VTherm's timed
  preset, which brings back the previous target when it ends; a running one shows until when, with
  Cancel. Shown only for thermostats with a boost preset number.
- **`heating:`** at the card's top level — `quick`, `step`, `range`, `durations`, `evening`,
  `morning`, and `rooms: [{climate, name, quick, step, range, evening, morning}]`. Studio: Card
  settings → *Heating controller*; the action form offers the thermostat for `heating`.
- docs/HEATING.md.

## [7.1.0] - 2026-11-27

The floor plan draws the floor heating itself: loops, feeds from the manifold, the passes the
feeds take through walls. Step 1 of HEATING_PLAN.md.

### Added

- **Floor heating loops** on the floor plan page: every room with a `climate` gets a counter-flow
  spiral in the biggest rectangle that fits it, coloured from supply red to return blue along the
  pipe. Heating: glowing and flowing, both by `power_percent` (Versatile Thermostat; else
  `on_percent`); on and not heating: faint; off with a standing heating request
  (`requested_state`, e.g. VTherm's central mode stopped it): paused, muted and still; off: grey.
- **Manifold and feeds** (`floorplan.heating.manifold`): every loop gets its feed, routed through
  the rooms with few bends and side by side where feeds share the way. A feed crosses a wall only
  at a **pass** (`floorplan.heating.passes`), so the user decides where the pipes run under the
  walls; a loop no feed reaches is still drawn.
- **Studio:** *Manifold* and *Passes* tools on the floor plan canvas (click a wall to add a pass,
  click a pass to remove it); the hint names rooms no feed reaches. Pitch, margin and flow in the
  floor plan page's Properties.
- `floorplan.heating: {pitch, margin, flow, manifold, passes}`, a plan room's `loop: false`, theme
  tokens `pipe.*` (tube / line, `c0` `cm` `c1` `off` `outline`).

### Changed

- The plan themes no longer draw the old per-theme heating patterns (spiral rectangles,
  serpentines, edges); `thermal` keeps its faint lines. Tests that read `data-rfp-heat` on a plan
  theme read the loop (`data-rfp-hx`) now.

## [7.0.5] - 2026-11-25

Two new test tiers, the fixes they found, and a lighter room switch. No new config keys.

### Fixes

- **A blind in a group** showed and hid with nothing: `group` (and `fade` / `slide`) were dropped
  on the way from the blind to its drawing. A blind's **`tap_action` / `hold_action` /
  `double_tap_action`** were dropped the same way and never ran. They run now — except on a blind
  with a `float` cover control, whose tap reveals the controller as documented; the config check
  notes such an action (`placement: dock` or no `control:` lets it run).
- **An icon's `animation` / `animation_color`** were in the schema and the studio's form and drew
  nothing. An icon blinks or pulses now like a label or a badge (`pulse` with a colour glows).
- **A badge with both `label` and `label_template`** showed the template's answer only until the
  next state change put `label` back. `label` is the placeholder until the template answers.
- **A gauge with `animation: none`** pulsed (any value but `blink` meant pulse).

### Performance

- **A room switch** lays out the card twice instead of four or five times and runs its state
  pass once: the kept navigation strip got its scroll position back in the middle of the render
  (a full layout of the new room, done again a moment later), every render's visibility observer
  ran a second state pass for a card that never left the screen, every cached nearby picture
  laid the card out again, and the dashboard's scroll container was searched for anew with a
  style read up the whole page. In the demo (Chromium, desktop) the switch itself went from
  about 16 to 13.5 ms (median of 18 switches); forced layouts from 4.5 to 2.3 per switch.

### Schema

- **The forms offer only what the card reads (continued):** removed an overlay's `className`,
  `fade` and `slide` (an overlay shows and hides at once; its opacity follows `conditions` /
  `transition`), an icon's `attribute`, a label's `width` / `height` (a label is placed at a
  point), a blind's `label` / `label_template` / `value` / `animation` / `animation_color`, a base
  image condition's `value` (the image is `image`) and the light controls' `top` / `left` (the
  strip sits in its layout region). A config that still has them is drawn exactly as before; the
  config check notes the key.
- `animation` is `none` / `pulse` / `blink` on badges, labels, icons and gauges, and a label's
  `format` is `raw` / `relative` — the forms offer a choice instead of a free text field.

### Tests

- **`tests/keys.test.js`** (`npm run test:keys`, ~1 min): for every key of every element type in
  the schema, a card is drawn without it and with sample values, updated, and tapped. A key that
  changes nothing either has a reason in its ALLOW list (it acts on a gesture, over time, in a
  real layout…) or fails. Three groups of keys are listed there as *pending decision* — offered,
  not read yet (see ROADMAP).
- **`tests/stale.test.js`** (`npm run test:stale`, ~5–10 min): for every page of the demo, each
  section panel open, and every entity of its scenario (state and attributes), the card updated
  in place must draw exactly what a fresh render draws — the kind of bug 7.0.1 fixed by hand (the
  light pills kept an old brightness). Reverting that fix makes it fail.
- New checks for every fix above in the lifecycle and schema tiers.

## [7.0.4] - 2026-11-25

Lighter floor plan by default, two small fixes and a tidier schema. No new config keys.

### Changes

- **Floor plan: the animations run in steps by default** (about ten a second) — the heating flow,
  the pulses and the markers. They animate SVG paint, which the browser cannot hand to the
  compositor: smooth, they repainted the whole plan 60 times a second for as long as it was on
  screen. Until now only `quality: low` stepped them; **`quality: high`** now keeps them smooth.
  `quality: low` still also drops the SVG filters.

### Fixes

- **A navigate action ran the card's navigation handler twice** (it fires `location-changed` and
  `popstate` back to back, like Home Assistant's own helpers). One navigation is now one run, for
  every card on the page; the events themselves are unchanged.
- **A vacuum widget's `icon`** was missing from the schema: it is documented, the card reads it and
  the studio writes it into every new widget — and the config check then reported it as an
  unknown key.

### Schema

- **Icons and vacuum widgets no longer offer `width` / `height`** — they are placed at a point and
  sized by `size`, and never read either. A cover control no longer offers `position`, which
  nothing read. (The forms, REFERENCE.md and AI_SPEC.md follow; a config that still has them is
  drawn exactly as before, the config check only notes the key.)

### Repository

- The demo workflow uses the Pages actions on Node 24 (`configure-pages` v6,
  `upload-pages-artifact` v5, `deploy-pages` v5) — the Node 20 deprecation warning is gone.
- ROADMAP: the Marketplace install text is checked on Home Assistant 2026.11.3.

## [7.0.3] - 2026-11-16

No change to the card. A release now refuses to ship files that are not the version on its tag.

### Repository

- **`release.yml`: the tag must be the version in the code.** The GitHub release v7.0.1 was
  published a minute before its commit was pushed, so GitHub put the tag on the commit before it:
  the files attached to "7.0.1" were built from the 7.0.0 code, with every job green. A new step
  compares the tag with `ROC_VERSION` (a beta tag `v7.0.0b4` is version `7.0.0-beta.4`) and stops
  a new release that does not match — it stays without files, which is visible, instead of
  shipping the wrong ones. Re-attaching the files of an old tag only warns.

## [7.0.2] - 2026-11-16

The rest of the review of 7.0.0: forms the reference documents that the card did not read, stale
values, three studio fixes and a config check that sees dangling references. No new config keys.

### Fixes

- **`area_match` as one string** (`area_match: Kitchen`) matches. The reference allows a string or
  a list; only the list was read, so presence follow never found that room.
- **An unquoted `on` / `off` in a YAML-mode dashboard** (which reads it as a boolean) matches the
  state in conditions and `state_images`; `state_images` also match a number (`state: 3`).
- **A label with `text:`** shows it (with `prefix` / `suffix`). The key was in the reference and in
  the studio's form and did nothing.
- **A radial gauge** no longer draws `NaN` for `thickness: "12px"` or a `target` that is not a
  number. A zone takes `z_index` (it was fixed at 50); an embedded card takes `background`.
- **Stale values:** a navigation chip and a cover control whose entity disappeared (renamed,
  removed) show `—` instead of the last value, like labels since 7.0.
- **A malformed `%` in the URL hash** (another card's, a hand-typed link) with `url_sync` on turned
  the whole card into "configuration error: URI malformed". It is read as written now.
- **`toggle` and `browser-mod-popup`** catch a rejected call (a lock has no `toggle`) instead of
  leaving an unhandled rejection in the console.
- **Thumbnail cache:** it kept two sizes per image and freed the oldest. With three card instances
  of different sizes on one page (or a dashboard, the studio's canvas and an overview) each new
  size freed a picture another instance was still showing, which then made its own again — at the
  cost of someone else's. It keeps four, and frees the one asked for longest ago.
- The studio and floor plan files are located from the card's own URL **when the card loads**, not
  only when they are first needed (the browser stops recording resource URLs after 250 entries).

### Studio

- **Ctrl+S while typing** saved without the field being typed in and reported *Saved*. The field
  is committed first.
- **Renaming a group** moved the references of every room's group of that name; groups belong to a
  room, and only that room's follow now. **Renaming a section** also follows into the floor plan's
  `attention_sections`.
- **The config check sees more.** It reported types only; it now also reports a `switch-room` /
  `open-section` action, a `section:` tag, the overview's `grid.rooms` / `dock.sections` or a floor
  plan room binding that points at nothing, and navigation, light controls or companion cards
  that have no region in any layout profile (they are then never drawn). New function
  `rocLint()` next to `rocValidate()`.
- **The forms offer only what the card reads.** Removed from the schema (and so from the forms,
  REFERENCE.md and AI_SPEC.md): `bottom` / `right` on elements that never read them (`bottom` stays
  on embedded cards), `step` / `action` / `attribute` / `service` / `data` on a zone's `slider`,
  `orientation` / `alert_conditions` on labels; a gauge's `target` is a number. Added:
  `navigation_replace` (documented and read since 7.0, reported as an unknown key).

### Repository

- `release.yml`: the tag reaches the script through the environment instead of being written
  into it.
- New checks for every fix in the lifecycle, studio and schema tiers;
  `tests/probes/probe_v7_0_0.js` now passes in full.

## [7.0.1] - 2026-11-11

> **The files attached to the GitHub release v7.0.1 were built from the 7.0.0 code** (the release
> was published before this commit was pushed). These fixes first shipped in 7.0.2.

Fixes from a full review of 7.0.0, and two things that make the card lighter on a wall tablet.
No new config keys.

### Fixes

- **A confirmation could run without being confirmed.** The card's own confirmation dialog (7.0)
  listened for keys on the whole page and kept listening after the dialog was gone — when the card
  re-rendered under it (presence follow switched the room, a `switch-room`, a config change) or
  left the page. The next **Enter** pressed anywhere then ran the action, with no dialog on
  screen. The dialog now closes as *Cancel* in those cases, Enter confirms only inside the dialog
  (and cancels on *Cancel*), and a second question replaces the first.
- **Native light pills did not follow a light changed elsewhere.** Dimmed or recoloured from a wall
  switch, an automation or another device, the light stays `on` — and the pill kept its old
  percentage and colour until something else in the room changed. `light_controls` entities are
  now watched for brightness and colour.
- **`visible:` as a list hid the element for good.** The reference has always allowed one
  condition or a list; a list was read as one condition, matched nothing and the element never
  showed. A list now means *all of them hold* — in `visible`, `visible_conditions`,
  `alert_conditions` and anywhere else a condition is read.
- **Visibility works the same on every element.** `visible_conditions` was read on labels, gauges
  and blinds only and ignored everywhere else; `visible` was ignored on overlays;
  `visible_template` did nothing on labels and vacuum widgets. All three now work on zones, icons,
  badges, labels, gauges, blinds, glows, overlays, embedded cards and vacuum widgets.
  *If an overlay of yours carries a `visible:` that is false, it is hidden from now on.*
- **Studio: changing a room's ID broke what pointed at the room.** The overview's `grid.rooms`
  list, the floor plan's room bindings and `switch-room` actions kept the old id: the room dropped
  out of the overview and the plan no longer opened it, and the config check stayed green. They
  now follow the new id (one undo step); an id that is already taken is made unique.
- **A CSS value with a double quote broke its element.** `font_family: '"Roboto Mono", monospace'`
  or `background: url("/local/x.png")` cut the element's style short at the quote — the font, and
  everything written after it, was lost. Every value the card writes into a `style` is now
  escaped, which also means a pasted config can no longer add markup (or a script) to the page
  through a size, a colour or a font.

### Performance

- **State updates are about half the work.** Every formatted number built its own
  `Intl.NumberFormat`, and every navigation chip is formatted on every update — that alone was a
  third of the card's update. Formatters are now made once per locale and precision (measured on
  the demo config, CPU slowed 4×: 1.68 → 0.64 ms in the bedroom, 0.72 → 0.24 ms on the overview).
- **Floor plan, `quality: low`: animations in steps.** The heating flow, the pulses and the
  bobbing markers animate SVG paint, which the browser cannot hand to the compositor: at 60 frames
  a second it restyled, repainted and rastered the whole plan for every frame, for as long as the
  page was on screen. At `quality: low` they now run in steps, about ten a second (measured: 69 %
  less main-thread rendering, 80 % less raster). The default look is unchanged.

### Tests

- New checks for every fix in the lifecycle, studio and floor plan tiers; `tests/probes/probe_v7_0_0.js`
  reproduces every finding of the review (the ones not fixed here still fail there).

## [7.0.0] - 2026-11-04

**The first stable release of v7: Room Card Studio, the floor plan page and AnyVac.** The code is
7.0.0-beta.4's — the version number is the only change in the three files; this release adds the
documentation and the live demo. On GitHub the last full release before it was 6.25.1 (6.30.0 to
7.0.0-beta.4 were pre-releases), so for anyone who installs only stable releases everything below
down to 6.30.0 is new. The [release notes](docs/releases/RELEASE_NOTES_v7.0.0.md) sum it up.

### Documentation

- **Live demo** on GitHub Pages: the card, the studio and the floor plan against a mock Home
  Assistant, with the author's own rooms (`demo/`, published by `.github/workflows/pages.yml`).
- **New screenshots**, taken from the demo — the README's hero: the floor plan zooms into a room,
  its lights come on and the blind comes down.
- **Installing on Home Assistant 2026.11**, where HACS is built in as the *Marketplace*: README,
  Getting started, Studio and Troubleshooting describe the Marketplace and HACS on older versions.
- ROADMAP rewritten for after v7; the finished plans (v5, live nav, editor revalidation, cockpit,
  overview, v7) moved to `docs/archive/`; `V8_PLAN.md` added (an idea, undecided).
- Working files (session scratch, internal reviews, personal configs) are no longer in the
  repository.

## [7.0.0-beta.4] - unreleased (pre-release)

The last beta before 7.0.0: the floor plan's walls and free rotation (the author's field test),
and every finding of the full review of 7.0.0-beta.3.

### Floor plan

- **Walls are drawn as one network.** Every room is its own polygon, so where two rooms meet the
  wall was drawn twice — on top of each other, or as two walls a few cm apart where the vacuum map
  left a gap or an overlap. Edges of two rooms that face each other within 20 cm and run side by
  side for 30 cm or more are now one wall on the middle line, drawn full height.
- **Corners no longer stick out.** The top edge of a wall had square line caps, so where a full
  wall met a cut-away (front) wall its top poked out past the corner. Walls now end flush; a full
  wall that meets a lower one shows its cut end as a short post, and two walls of the same height
  close their corner.
- A door near a corner no longer cuts a gap into the perpendicular wall, and a sliver under 12 cm
  next to a door or window is not drawn as a lone post.
- **Free rotation per layout profile.** `rotate` takes any angle (it did; the studio offered only
  quarter turns). The studio's **Turn** button opens a slider (0–359°, snaps to multiples of 15°),
  an angle box, ±90° and **Auto**, for the profile the canvas shows — switch the device frame to
  set the other one. Dragging previews; letting go is one undo step.
- Wall tones follow the screen, not the plan's axes, so the light no longer swaps sides when the
  plan is turned. The blueprint's overall dimensions are drawn only on a quarter turn (on any other
  angle they measured the screen box).
- A marker on a `cover` toggles it only when it is a window covering (device class blind, shade,
  curtain, shutter or awning); a garage door or gate opens more-info.

### Fixes

- **Studio: "Overwrite anyway" could replace another card.** The studio writes the card back where
  it found it. When a card was added or removed above it in another tab, that place held a
  different card — and *Overwrite* replaced it. Now a card that only moved is found by its content
  and saved where it is, without asking; *Overwrite* writes only over this card (same key at the
  old place with nothing added next to it, or the one room card with that key) and otherwise says
  it cannot tell which card is meant.
- **Actions without an entity did nothing.** Like Home Assistant's own cards, `toggle` and
  `more-info` without `entity` now act on the element's own entity (zones, icons, badges, labels,
  gauges, tiles, overview pills and chips) — the documented tile example `{action: more-info}`
  works. `entity_id` is accepted as another spelling.
- **Home Assistant's `above:` / `below:` conditions** (numeric_state) are understood. Written that
  way a condition used to match no test at all and was always true.
- **A list written as a single object** (`gauges: {…}`, `brightness_model: {source: {…}}`, …) is
  read as a list of one, with one console warning. It used to stop the render and leave an empty
  card. Anything else the renderer cannot handle now shows a configuration-error card instead of
  nothing.
- **Blinds on a cover without `attribute`** read `current_position` in Home Assistant's direction
  (100 = open) and fall back to open / closed for covers without a position; before, they never
  filled (the docs promised open / closed). New blinds from the studio and the editor are written
  with `attribute: current_position, min: 100, max: 0`. Existing configs that set `attribute` are
  unchanged.
- **Cover controls follow the position** while the state stays `open` (many covers never report
  `opening` / `closing`): `current_position` is now watched for every blind on a cover.
- **A card made only of overview or floor plan pages** is accepted (it asked for a `base_image`).
- **Overview chips:** the default tap no longer toggles a siren; a cover chip toggles only a window
  covering (same rule as the floor plan).
- A label whose entity disappeared shows `—` instead of its last value; an unavailable gauge is
  greyed instead of looking live.
- **Confirmations** (`confirmation:` and the floor plan's clean button) ask in the card's own
  dialog; `window.confirm` is blocked in kiosk browsers, where the action never ran.
- `navigation_replace` is honoured; a failed `perform-action` is logged instead of an unhandled
  rejection.
- Keyboard: Enter / Space on an element with only a hold or double-tap action runs that action.
- `next-room` / `prev-room` from the last room to the first slides instead of cross-fading.
- `base_camera`: no refresh while the tab is hidden, one frame (no timer) in nav minis, and a frame
  that arrives after a room switch is dropped.
- Legacy Edit-mode **Save** refuses to overwrite a card changed elsewhere since the page loaded.

### Performance and housekeeping

- Nav thumbnails' high-quality copies: each image is downloaded and decoded once (it was twice),
  stored as WebP instead of PNG, at most two sizes per image (older blobs are released).
- Two flaky frame-timing e2e checks tolerate one dropped frame on a loaded runner.
- Dead code removed (`ROC_REGIONS`, unused variables, the studio's unused outline table).

## [7.0.0-beta.3] - unreleased (pre-release)

### Floor plan: vacuums (the author's feedback)

- **Every robot keeps its own colour.** The robots were drawn in the order of the vacuums found when
  the plan was drawn. A map sensor that loaded later (after a restart of Home Assistant or AnyVac)
  was never added, and could shift the order, so a robot could take the colour of the one before
  it. The vacuums listed in `floorplan.vacuums` are now watched whether they are loaded yet or
  not, and the robots are redrawn whenever the list of vacuums on the plan changes.
- **The mop band keeps its colour on wood.** At 28 % over a brown floor every colour turned into
  a brown stain. The band now lies on an underlay in the theme's background colour that mutes the
  floor under it, and is stronger (night 45 %). New tokens `vac.under` and `vac.underOpacity`
  (0 turns the underlay off). A band's colour you set yourself (`mop_color`, `mop_opacity`)
  is kept.
- **Small rooms show when they were cleaned too.** Rooms with a one-line label (a hall, a bathroom)
  had no "vacuumed … · mopped …" line and no clean button; now the line sits under the label.
- A trail is redrawn when its vacuum's colour changes.
- The studio's **Vacuums** panel shows each vacuum's current colour in its colour pickers (the
  automatic one from the palette, until you set one) instead of always blue.

## [7.0.0-beta.2] - unreleased (pre-release)

### Documentation for 7.0 (V7_PLAN.md Phase 10, first part)

- **README** is a landing page: what the card is, install, the first room in two minutes, links.
  The HACS badge and install steps no longer claim the default store (the submission is still
  open): add the repository as a custom repository until then.
- **New guides:** [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md) (install → wizard → first
  room → overview → floor plan), [docs/STUDIO.md](docs/STUDIO.md) (Room Card Studio, moved out of
  EDITOR.md, which now describes only the tabbed form), [docs/OVERVIEW.md](docs/OVERVIEW.md)
  (moved out of CONFIGURATION.md) and [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md).
- **[docs/REFERENCE.md](docs/REFERENCE.md):** every key the card understands — type, default,
  since which version — generated from the config schema by `tools/gen-docs.js`
  (`npm run docs`). Tests and CI fail when it is out of date.
- **[docs/AI_SPEC.md](docs/AI_SPEC.md) and [`llms.txt`](llms.txt):** a spec for AI assistants
  writing configs — the model, rules, recipes and the full key grammar (generated).
- **PRESETS.md:** a whole-house cockpit, two floor plan pages (from the vacuum's map, and one for
  a single purpose); the responsive presets use the portrait / landscape profiles instead of the
  v3 tiers.
- **GitHub issue forms** for bugs and ideas.

### Fixes

- **The studio's config check flagged two valid shapes as errors:** `brightness_model.source` as a
  list of sources (what the editor itself writes; a source may also have a `condition`), and
  `visible_conditions` as a single condition. The schema now matches what the card reads, so the
  studio's Properties form edits `source` as a list.
- Every YAML example in the docs is now validated by the schema tests (whole cards and
  fragments); that found the two gaps above.

## [7.0.0-beta.1] - unreleased (pre-release)

### The studio is the editor (V7_PLAN.md Phase 9)

- **Home Assistant's card editor is now a launcher.** It shows **Open Studio**, a one-line summary
  of the card (rooms, overview page, floor plan pages, sections), the basics (*Haptic feedback*,
  and the legacy *Edit mode* switch while a card still has `test_mode: true`) and where the YAML
  is (HA's *Show code editor*, or **YAML** in the studio). On a card with nothing configured yet,
  **Start with the wizard** comes first.
- **Classic editor:** the tabbed editor of 6.x is one click away, unchanged, for this release
  line. The choice is remembered in the browser; a banner (**Back to the Studio launcher**) switches
  back. **It will be removed in 7.1** — everything it does is in the studio, whose *All settings*
  tab hosts the same form.
- Inside the studio nothing changes: the hosted form is the same as before.

### Migration

- **Nothing to change in your configuration.** Every 6.x config works as it is; no key was
  renamed or removed.
- Where things moved in the UI: the five tabs → the studio (Properties forms, or the same tabs
  under *All settings*); the editor's **Studio** button → **Open Studio** in the launcher; the
  first-screen wizard → **Start with the wizard**; haptics → the launcher, or the card form in
  the studio. The full table is in [docs/STUDIO.md](docs/STUDIO.md#the-launcher).
- This is a **pre-release**: in HACS, open the repository's ⋮ menu → *Redownload*, tick *Show beta
  versions* and pick `7.0.0-beta.1`.
  Please report anything that worked in 6.51 and does not now.

## [6.51.0] - unreleased

### Telling the vacuums apart

- **A colour per vacuum** (`floorplan.vacuums[].color`). It colours the robot's ring and arrow,
  its dry line and the room badge while it cleans. Set it in the studio's **Vacuums** panel (a
  colour picker next to each vacuum) or in YAML.
- **Several vacuums tell themselves apart by default.** With more than one vacuum on a plan, each
  gets its own colour from a palette (blue, amber, purple, green, …) in the list's order. A single
  vacuum keeps the theme's colour.
- **The mop's band:** `mop_color` and `mop_opacity` per vacuum. The default band no longer takes
  on the floor's colour: it was a teal that turned muddy on wood, and is now light blue in `night`.
  Each theme has its own. The theme's defaults are tokens too:
  `overrides: {'vac.wet': '#…', 'vac.wetOpacity': 0.3, 'vac.dry': '#…', 'vac.robot': '#…'}`.
- Without a `color` the band follows the vacuum's colour when there are several, so each mop
  trail shows whose it is.

## [6.50.0] - unreleased

### AnyVac live, and what the plan shows (V7_PLAN.md Phase 8)

- **Choose the vacuums** (`floorplan.vacuums`). Without it the plan shows every vacuum in the
  home frame it was imported from, as before. With it, only the listed ones: robot, trail, the
  room badge and what the card watches.
- **Vacuums mapped in other home frames.** AnyVac gives each vacuum its own frame unless it
  registers one into another, so before only the import's vacuum showed. The studio's **Vacuums**
  panel lists every AnyVac map. It aligns a vacuum from another frame by the rooms both maps share
  (same names in the Roborock app) and shows how well they fit (e.g. "aligned by 5 rooms, ± 0.08 m").
  The result is stored as `transform: {rotation, x, y}` and can be tuned by hand.
- **The trail stays**, as in AnyVac's own card: the last run's path (dry line, wet mop band)
  stays on the plan after the vacuum docks, until the next run replaces it. AnyVac's shared
  dry / wet toggles (`view_layers`) apply; layer `trail` turns it off, and `trail_mode: cleaning`
  shows it only while a vacuum is cleaning.
- **Live position every 3 s.** While a vacuum cleans, its position and trail come from AnyVac's
  `live` update (when it belongs to the map snapshot shown), not only the 30-second map.
- **When was each room cleaned** (layer `cleaning`, off by default): each AnyVac room's label
  says "vacuumed 5 h · mopped 2 d", and "cleaning 45 %" while it is being cleaned.
- **Clean this room:** with the `cleaning` layer on, a vacuum button next to each AnyVac room's
  label starts `anyvac.clean` for that room after a confirmation. AnyVac's planner picks the
  vacuums. `clean_mode`: `dry` (default), `wet`, `both`.
- **Attention from chosen sections** (`attention_sections`): only those sections' running tiles
  mark a room.
- **Photo background** (`background`): your own image under the plan, in plan metres
  (`x`, `y`, `scale`, `rotation`, `opacity`). The vector floors make way for it
  (`floors: true` keeps them). Studio **Background** panel:
  - **AnyVac snapshot** places a picture of the vacuum map exactly under the plan, with
    invisible markers;
  - edit it outside: an image of the same canvas keeps its place;
  - **Fit by markers** places an edited, cropped or resized copy by AnyVac's markers;
  - or set `x`, `y`, `scale`, `rotation` by hand.
- **Room labels can be moved:** drag a label in the studio (Alt = no 5 cm snapping); it is stored
  as the room's `label_at` (plan metres), and the badges, people and the clean button follow it.
  Delete `label_at` in Properties → Geometry to put it back.
- **`rotate` per layout profile:** `rotate: {landscape: 0, portrait: 90}` (each degrees or
  `auto`; a plain number still applies to both).
- **`mirror: both`** (left ↔ right and top ↔ bottom), and two toolbar buttons in the studio:
  - **turn by 90°** for the profile the canvas shows (Tablet = landscape, Tablet portrait / Phone
    = portrait), starting from what is shown (`auto` included);
  - **mirror** (none → horizontal → vertical → both).
- The studio's AnyVac import button now has an import icon; the vacuum icon is the Vacuums panel.

## [6.49.0] - unreleased

### Doors and windows on the floor plan (V7_PLAN.md Phase 7)

- **Windows.** `openings` takes `type: window`: a frame with glass in the wall (from above), or a
  window with a sill on the wall face in the 3D themes. Default width 1 m.
- **Open or closed, live:**
  - `entity`: a contact sensor. An open window's glass turns the theme's "open" colour, and from
    above its casement swings in;
  - a door with a contact sensor gets a leaf that swings open and shut (in blueprint / sketch its
    arc shows only while it is open). A door without a sensor stays a gap, as before.
- **Blinds** (`cover`): the blind comes down the glass by the cover's `current_position`
  (from above: a band on the room side, stronger the further it is down). `blind_type`:
  `roller`, `venetian` (slats), `day_night` (bands); `invert` for a motor that counts the other way.
- **Doors:** `mirror` puts the hinge at the other end, `outward` opens the door to the other side.
- **Tap a window** → more-info of its blind (else its sensor); **hold** → more-info of the sensor;
  `tap_action` / `hold_action` override. Only openings with a sensor, a blind or an action take
  taps; the rest of the wall still opens the room.
- **Layer** `openings` (on by default): off draws plain windows and watches nothing.
- **Theme tokens** `win.glass`, `win.open`, `win.blind`, `win.door` per theme, overridable.
- **Studio:**
  - a **Window** tool next to Door. A new window gets the room's unused window sensor
    (device class `window`) and blind from its Home Assistant area. Doors get no guess, because
    appliance doors (dishwasher, oven, fridge) have the same device class;
  - Properties for a door / window: type, width, sensor, blind, blind type, invert, mirror,
    outward, actions; the outline lists *Doors and windows*;
  - **Propose doors** and the AnyVac re-import keep the windows, and keep an existing door (with
    its sensor and flips) where a proposed one lands within 0.6 m.
- The `thermal` and `tiles` themes draw no openings.

### Floor coverings per room

- New material **`vinyl`** (long low-contrast planks), next to wood, tile, carpet and concrete.
- **`floor_color`** gives one plan room its own floor colour on top of the material's texture
  (e.g. brown vinyl in the kitchen); in `neon` it is the room's flat colour. Studio: Properties →
  Floor color next to Floor.

### The vacuum on the plan, mirror (pulled forward from Phase 8)

- **The robot where it is.** On a plan imported from AnyVac each vacuum in the same home frame is
  drawn at its live position (`vacuum_position_home_px`), turned the way it faces and gliding as
  it moves. While it cleans it gets a pulsing ring and the trail of this run (dry line, wet mop
  band). Docked, it waits at the dock, slightly dimmed. Part of the `vacuum` layer.
- **`mirror: horizontal | vertical`** flips the drawing of a plan whose vacuum map shows the home
  mirrored. Only the drawing flips: the stored coordinates stay the vacuum's, so the robot, a
  re-import and the studio keep working. Combines with `rotate`.

## [6.48.0] - unreleased

### Relationships across rooms (V7_PLAN.md Phase 6, OVERVIEW_PLAN.md §9)

- **The floor plan shows what happens across the home:**
  - **presence:** a token for each person, in the room their presence sensor names (Bermuda area
    sensors, `person` / `device_tracker` zones named like a room). `floorplan.presence` lists
    them; by default it is the card's own `room_entity`. A person who moves glides to the new
    room;
  - **attention:** a room whose collected section tiles are running (the washing machine in the
    hall) gets an orange badge with the count;
  - **the vacuum:** while an AnyVac vacuum is cleaning, a blue robot badge sits on the room it is
    in (`vacuum_room_name`, matched through the room's `anyvac_room`, else by name);
  - **media:** a room's `media` players show what plays on its label (app or source) and the
    room glows softly.
- **Markers and labels on the plan** (`floorplan.items`): any entity as an icon chip (lit while
  it is on, optional value), or a text label with a live value. Tap toggles a light, switch,
  fan, input_boolean, cover or humidifier and opens more-info for the rest (never a lock); hold opens more-info; both can be
  set with `tap_action` / `hold_action`.
- **Layers:** `floorplan.layers` switches parts off (`lights`, `heating`, `labels`, `presence`,
  `media`, `attention`, `vacuum`, `items`). A layer that is off is not drawn and not watched.
- **The overview page can show the same signals** (opt-in, `overview.signals: true` or
  `{presence, attention, vacuum}`): the tile of the room someone is in gets a ring, and
  attention / vacuum badges sit in the tile's corner. Without `signals` the overview is
  unchanged.
- **Studio:**
  - a **marker** tool places a marker where you click; markers are selected, dragged and deleted
    on the canvas like doors, listed in the outline, and edited in Properties (entity, attribute,
    icon, name, value format, actions, or the type `label`);
  - the AnyVac import also fills in each room's `media` players (the ones the room's own config
    uses, else the area's);
  - the floor plan page's form has `presence` and `layers`.
- The cross-room signals need nothing new from Home Assistant; the vacuum signal needs
  **[AnyVac](https://github.com/Michailjovic/anyvac)** (schema 3, `in_cleaning`,
  `vacuum_room_name`).

## [6.47.0] - unreleased

### The floor plan page (V7_PLAN.md Phase 5, with the first bindings of Phase 6)

- **A new kind of page: the floor plan.** A room with a `floorplan:` block draws the home as a
  vector plan: floors, walls with door openings, room labels. It behaves like the overview page:
  - it hides the photo stage and the room strip, and shows as an icon in the strip of the other
    rooms;
  - tapping a room on the plan opens it with the **zoom transition**, and the room shrinks back
    into its place on the plan on the way back;
  - holding a room toggles its lights.
- **Live state on the plan:**
  - **lights**: a lit room glows (colour from `rgb_color` or the colour temperature, strength
    from the brightness);
  - **floor heating**: the loop in the floor glows and flows while the thermostat's
    `hvac_action` is `heating`, and shows faintly while it is idle;
  - **temperature and humidity** on the room's label, from its sensors or from the thermostat.
- **Seven themes:** `night` (oblique cut-away, dark), `clay` (isometric model, light), `neon`
  (isometric, glowing edges), `blueprint` (technical drawing with dimensions and m²), `thermal`
  (rooms coloured by temperature), `tiles` (rooms as tiles with light and heating controls) and
  `sketch` (hand-drawn).
  - A theme is a set of tokens: `overrides` changes single ones (`'floor.wood': '#6b4a33'`).
  - `theme_by` picks the theme per layout profile (`portrait` / `landscape`) and per Home
    Assistant dark / light mode.
  - `projection` (`top`, `oblique`, `iso`) overrides the theme's own. `rotate` turns the plan; by
    default (`auto`) it turns a long flat upright on a phone.
  - `quality: low` drops the SVG filters on a weak tablet.
- **Where the plan comes from** (Room Card Studio, on the floor plan page):
  - **Import from AnyVac:** reads the room outlines of an AnyVac map sensor (`sensor.<vacuum>
    _anyvac_map`, schema 3). It cleans them up (furniture notches, 5 cm steps) into straight walls
    and links each map room to a card room by name or area. It fills in the room's lights (its
    light controls), its heating thermostat and its temperature / humidity sensors, and proposes
    doors where the robot drove between rooms. A re-import keeps each room's settings and replaces
    only its outline.
  - **Draw:** rectangles, rooms corner by corner, drag rooms and corners (snapping to 5 cm and to
    other corners), add a corner from the middle of a wall, place doors and slide them along the
    wall, Delete, Undo.
  - **Trace:** an uploaded floor plan image under the canvas, scaled by clicking two points of a
    known distance. It is never shown on the dashboard.
  - The Properties form edits the selected room (name, linked room, floor, entities, tap / hold)
    or door, and the page's theme settings.
- **Loaded only when used.** The renderer is a third file, `room-overlay-card-floorplan.js`
  (~15 KB gzipped). The card imports it from its own URL the first time a floor plan page is
  shown. HACS installs it with the release; a manual install must copy it next to the card.
  Dashboards without a floor plan never download it, and configs without `floorplan:` render as
  before.
- The classic editor says when a room is a floor plan page and keeps the block as it is.
- **The map import needs AnyVac** (a Home Assistant integration for Roborock vacuums, by the same
  author). Without it the plan can still be drawn or traced by hand.

## [6.46.0] - unreleased

### Studio: the new-card wizard (V7_PLAN.md Phase 4c)

- **A new card starts in a wizard.** The card picker's placeholder card opens the studio straight
  into it. The editor's first screen has a **Start with the wizard** button, and the studio's
  toolbar has **Wizard** at any time.
- **Rooms from Home Assistant's areas,** grouped by floor:
  - name, icon and picture come from the area;
  - the area's aliases become `area_match`;
  - rooms without an area can be added by name;
  - or the whole card is **one room** for one area.
- **Pictures** for each room:
  - the area's own picture is already filled in;
  - or a URL (`/local/…`);
  - or an **upload** into Home Assistant's image store (the same one area pictures use);
  - or a live camera.

  A room without one shows the placeholder sketch until it gets one.
- **Contents:**
  - each area's lights as **light controls**, found through the entity's area or its device's;
  - optionally each area's devices as **icons** in a grid, to drag into place (the card's own
    domain icons);
  - **sections** from the editor's recipes. One that fills itself from a kind of device is offered
    only when Home Assistant has such devices.

  Hidden and diagnostic / configuration entities are left out.
- **Navigation:** the room strip's style and position, an **overview page** first, and **follow
  presence** (a sensor whose state is the current room).
- **Review** shows the result as YAML before anything changes.
  - On a fresh card it replaces the placeholder. The card keeps its `type`, `card_id`, size and
    layout settings.
  - On an existing card it **adds rooms** for the areas the card does not have yet; everything
    else stays. A single-room card becomes room 1 first.

  One Undo takes it all back.

## [6.45.0] - 2026-10-21

### Studio: forms for everything the schema describes (V7_PLAN.md Phase 4b)

- **Sub-forms and lists.** Every option that holds an object or a list now has its own form:
  - an object → a collapsible sub-form (e.g. an element's `tile`, a blind's cover `control`, the
    overview page, `brightness_model`);
  - a list → one row per item with **add, move up / down, remove** (section tiles and their quick
    actions, light-control entities, nav chips, cover presets, overview header items…);
  - a list of plain values (an overview's `rooms`, the dock's `sections`, `area_match`) → one
    field per value.

  Any sub-form can be switched to **YAML** and back. Condition lists and embedded card configs
  stay YAML.
- **Values that grow.** A setting that is on/off or an entity can take more options:
  - `control: true` → its options (placement, presets…);
  - `overview: true` → the overview page layout;
  - `weather_overlay: weather.home` → `{entity: …}` with effect, opacity…

  *More options…* opens them; *Use a single value* goes back.
- **The room form** now covers navigation (chips, mini preview), the overview page and the room's
  overview tile, image & weather (weather overlay, brightness model, image / filter conditions),
  light controls, the cards above / below and the tap on the image.
- **Settings a room inherits** from Global:
  - a simple field shows the shared value as its placeholder;
  - light controls (or another structured setting) set only in Global say so, with *Edit it in
    Global* and *Give this room its own copy*.
- **Card in the outline** — new card-level forms:
  - **Card settings:** aspect ratio, image fit, follow mode, URL sync, zoom, parallax, haptics,
    hold feedback… plus the room defaults.
  - **Navigation:** style, position, live previews, wheel, chips, cards, mini previews.
  - **Sections:**
    - add one blank or from the editor's recipes (appliances, cleaning, media, heating, covers,
      electricity, weather);
    - reorder or delete;
    - each section's form lists the elements tagged into it, across rooms (a click selects one).
- **Rename with references.** Renaming a section updates the elements tagged into it, its
  `open-section` actions and the overview dock. Renaming a group updates the elements in it.
- **Suggestions from the config and from Home Assistant:**
  - *Section* and *Group* fields suggest the ids the card has;
  - an overview's `rooms` suggests the room ids;
  - `area_match` suggests Home Assistant's areas.

  Any other value can still be typed.
- **Validation inside sub-forms:** the message sits under the field deep inside. Collapsed
  sections, sub-forms and list rows get a dot when something inside has a problem.

## [6.44.0] - 2026-10-21

### Studio: the Properties form (V7_PLAN.md Phase 4a)

- **New inspector tab: Properties.** The inspector has two tabs:
  - **Properties** (the default) — a form for whatever is selected;
  - **All settings** — the classic editor, unchanged, with every option. The studio remembers the
    tab in this browser.
- **What the form edits:**
  - the selected element (all 11 types, on the image or not);
  - with nothing selected, the room shown (name, id, icon, background image / camera,
    `area_match`);
  - in Global or a single-room card, the card's shared defaults (background image / camera).
- **Generated from the schema.** Every key the schema lists for the type gets a field of the
  right kind. Sections: General, Position & size, Actions, Visibility, Advanced (YAML).
- **Field types (the studio's own components, no HA form elements inside the studio):**
  - **Entity picker:** search by entity id, friendly name or area; the element's usual domains
    first (lights for a glow, covers for a blind…); the live state under the field; an unknown
    entity is flagged.
  - **Icon picker:** searches Home Assistant's own icon list by name and keyword, with a preview.
  - **Colour:** swatch plus text, so `rgba(…)` and `var(--…)` stay possible.
  - **Lengths, numbers, enums** (enums as selects), templates, image paths with a thumbnail.
  - **Action builder** for `tap_action` / `hold_action` / `double_tap_action`: the same action
    types as the editor, with their own fields (entity, path, URL, action name with Home
    Assistant's services offered, target, data as YAML, section, room, group). Changing the type
    keeps `confirmation` / `haptic`.
  - **YAML** for structured values (conditions, embedded cards, sliders, tiles…). Invalid YAML is
    reported and not written.
  - Keys that take one value *or* a condition list (`color`, `icon`, `label`…) can switch between
    the two.
- **Nothing is lost (KEEP).** A field writes only its own key; key order stays. Profile overrides
  (`portrait:` / `landscape:`) and keys the schema does not know are shown as YAML in Advanced
  and kept exactly as they are.
- **Validation is pinned:**
  - the schema's message under the field it is about (red outline on errors);
  - a red / orange dot on the element's row and on the room in the outline;
  - a red ring around elements with errors on the canvas (Arrange only, never saved).
- **Rename** an element from its ID field: the selection follows (a taken id gets a suffix).
- **Undo:** one step per committed field; repeated changes of the same field within 0.8 s merge.
  Ctrl+Z in a field you have not typed into is the studio's undo.
- **Keyboard:** Escape closes an open picker list first, then leaves the field, then clears the
  selection.
- **Dragging an element that was not selected now selects it**, so its form follows the drag.
- **All settings** is rebuilt only while it is shown, so a large card stays quick in the
  Properties tab.

### Fixes

- **Studio: after a Shift-click, dragging a selected element did nothing** (found by CI on a newer
  Chromium). Shift-click extended a text selection over the canvas labels; the next drag then
  started the browser's own drag of that text, and the element never moved. The edit canvas
  now has no text selection and no native drag-and-drop.
- **Studio: on a wide screen, one Escape press was spent on a hidden panel** after selecting an
  element. The slide-over outline / inspector state is now used on narrow screens only.

### Tests

- Playwright is pinned (1.64.1) in `package.json` and CI, so local runs and CI use the same
  Chromium.
- New checks for the Properties form in every tier: jsdom (fields, KEEP, undo, rename, pickers,
  validation; the form built for every element of every reference config without writing),
  Playwright (typing, pickers, keyboard, validation on the canvas) and the Home Assistant tier
  (real entities and HA's own icon list).

## [6.43.0] - 2026-10-21

### Studio: canvas editing, part 2 (V7_PLAN.md Phase 3b)

- **Multi-selection.**
  - **Shift / Ctrl / ⌘ click** on the canvas or in the outline adds an element to the selection,
    or takes it out. **Ctrl+A** selects every visible, unlocked element of the room.
  - The extra elements get a dashed outline; the last one clicked keeps the handles and is the
    one open in the inspector.
  - The selection bar shows "*n* selected".
- **Group move.** Dragging any selected element moves the whole selection by the same amount, as
  one undo step.
- **Align and distribute.** With 2+ elements selected:
  - align left / centre / right / top / middle / bottom;
  - with 3+, distribute horizontally or vertically with equal gaps.

  Measured on the canvas (what you see, so a centred icon aligns by its centre), applied to `top`
  / `left`. Positions not in `%` are left alone and counted.
- **Duplicate, copy / paste, delete work on the whole selection.** The clipboard now holds several
  elements; one copied by v6.42.0 still pastes.
- **Layers: hide and lock per element type** (eye / lock in the outline). A hidden type disappears
  from the canvas; a locked one cannot be selected or dragged. This is a view setting of the
  studio only — nothing is written into the card config.
- **Rooms in the outline:** duplicate, copy (paste into any card) and delete the current room.
  - A copy gets a unique id and a "(copy)" name.
  - Its `area_match` is dropped, so a presence sensor keeps following the original room.
  - Deleting asks first; undo brings the room back.

### Fixes

- **Room switch: the old room lingered for ~1/3 s and the slide was cut short** (reported with
  the mouse wheel; it also applied to nav taps). Three causes:
  - the ghost of the old room was a deep copy, so every embedded HA card in it was built a second
    time just to slide out;
  - the slide ran on the main thread and froze while the new room mounted its cards;
  - the ghost was removed 380 ms after the switch instead of when its slide ended, so a slide
    that started late lost its old half and showed a black strip.

  Now:
  - the ghost copies embedded cards as plain boxes;
  - both layers slide on the compositor;
  - the new room's embedded cards mount once the slide has started;
  - the ghost goes when its own transition ends.

  On a room with a slow embedded card, the slide now starts at once instead of after the card is
  built.
- **Gauges and blinds could not be clicked, dragged or resized on the canvas.** They ignore the
  pointer outside Edit mode, and Edit mode never switched that back on (v6.42.0 added their
  handles, which therefore could not be grabbed).

### Tests

- `tests/studio.test.js`: 113 checks (+20). Covers:
  - multi-select (canvas Shift-click, outline Ctrl-click, toggling out);
  - group move as one undo step;
  - multi duplicate / delete / copy / paste, and the v6.42.0 clipboard format;
  - Ctrl+A skipping hidden and locked layers;
  - layer CSS on and off, with the config untouched;
  - room duplicate / copy / paste / delete;
  - the room-switch ghost not constructing embedded cards.
- `tests/studio.spec.js` (real Chromium): 16 tests (+5):
  - Shift-click selection, group drag, align top and distribute with on-screen measurement, and
    undo;
  - hide / lock and Ctrl+A;
  - room duplicate / copy / paste / delete;
  - a blind clicked and resized on the canvas;
  - **wheel room switch with a slow embedded card**: the card is built once, the slide is under
    way at the first frame after it, and the ghost never leaves before the new room has arrived.
    This test fails on v6.42.0.
- Compat vs v6.42.0: 18 configs, 176 snapshots (room switches included), **identical**.
- HA tier 11/11 on the minified files.

## [6.42.0] - 2026-10-21

### Studio: canvas editing, part 1 (V7_PLAN.md Phase 3a) — and Edit mode retires

- **Selection everywhere.**
  - Click an element on the canvas, its row in the outline, or its header in the inspector — all
    three follow.
  - The inspector opens exactly that element's panel, scrolls to it and flashes it.
  - A selection bar on the canvas offers **Duplicate / Copy / Delete** (and **Paste**), so it all
    works on a touch screen.
  - An element the room only inherits from the shared defaults opens in **Global**, where it
    lives.
- **Outline lists every element** of the room (or Global) by type, with id and entity, and a
  **search box** (id, entity, icon, type) — backlog E5.
- **Add any element on the image (E3).**
  - *Add* lists every type: zones, icons, labels, gauges, light glows, blinds, embedded cards and
    vacuum widgets are placed with a click, or a dragged box for the sized ones.
  - Badges, overlay images and groups go straight to the inspector.
  - New elements get the editor's own defaults and a unique id, and open selected.
  - Adding to a room that inherited the shared list gives the room its own copy first, so nothing
    on screen disappears.
- **Keyboard** (outside text fields):
  - **Del** deletes;
  - **Ctrl+D** duplicates;
  - **Ctrl+C / Ctrl+V** copy and paste, also into another room or another card (the copy is kept
    in this browser);
  - **Esc** cancels placing, then clears the selection, then closes.
- **Snap guides (E4).**
  - A dragged element snaps its left / centre / right and top / centre / bottom to the same lines
    of every other element and of the image, with a guide line. Both are measured from what is on
    screen, so centred icons and glows align by their centres.
  - The 0.5 % grid and **Alt** = free stay.
- **More of the card can be arranged on the canvas:**
  - **blinds** can be selected, dragged and resized;
  - **gauges** move by dragging their body;
  - **embedded cards** move by a grip above them (the card itself stays usable).
- **Dashboard edit mode → Studio.** Home Assistant sets `editMode` on every card while a dashboard
  is in edit mode (verified on HA 2026.10.2). The card now shows a **✎ Studio** button then, in
  masonry and panel views:
  - for administrators only;
  - only on the dashboard itself, not in the preview inside HA's editor dialog.

  It saves straight to the dashboard. Sections views cover each card with HA's own click-to-edit
  layer, so there the way in is the card editor's Studio button.
- **Edit mode (`test_mode`) is retired as a setting.**
  - Everything it did is in the studio, and it worked by saving a flag into the card that left the
    dashboard card editable for everyone.
  - The editor shows the toggle only on a card that still has it on, so it can be switched off.
  - Such cards keep working exactly as before, including their ✎ Studio button.
  - The editor's onboarding and Layout-tab hints now point to the Studio.

### Fixes

- **Dragging an element a room inherits hid all of them.** In Edit mode, dragging, resizing or
  nudging an element the room inherits from the top level gave the room an empty list of its own,
  which hid every shared element of that type. Such edits now change the shared element.
- **Arrow keys typed into an editor field** moved the element selected on the card. They no longer
  do.

### Tests

- `tests/studio.test.js`: 93 checks (+31). Covers:
  - selection canvas ↔ outline ↔ inspector (inherited elements included);
  - search;
  - duplicate, delete, undo, and copy/paste across rooms;
  - keyboard shortcuts;
  - add with defaults and position, non-canvas types, placing and cancelling;
  - copy-on-write for inherited lists, and `_roomArr` on inherited elements;
  - the edit-mode Studio button (dashboard only, admin only);
  - the retired Edit-mode toggle.
- `tests/studio.spec.js` (real Chromium): 11 tests (+4):
  - a real click opens the inspector panel, and an inspector header selects on the canvas;
  - Add → click and Add zone → drag;
  - a dragged icon snaps its centre to a zone edge, with a guide;
  - arrow keys in a field do not move anything;
  - an embedded card moves by its grip.
- HA tier: 11 tests (+1).
  - The new test covers masonry, panel and sections views in HA's dashboard edit mode (Studio
    button shown and clickable → studio saving to the right card; none under the sections
    layer).
  - The card-editor test now also checks that HA's editor preview gets no Studio button.
- Compat vs v6.41.0: 18 configs, 176 snapshots, the card DOM **identical**. The only editor
  differences are the expected ones (Edit-mode toggle, two hint texts).

## [6.41.0] - 2026-10-21

### Room Card Studio — the full-screen editor, first version (V7_PLAN.md Phase 2)

Opt-in: the editor in HA's panel works exactly as before and gains one **Studio** button. A card
that only shows on a dashboard does not download any of this.

- **Where to open it:**
  - the **Studio** button in the card editor's header;
  - the **✎ Studio** button on the card itself while it is in *Edit mode*. This lets you edit the
    card on the wall tablet without opening HA's editor.
- **Layout.** The studio takes the whole screen, above HA's own dialog. It has a toolbar, an
  outline (rooms and element counts per type), a canvas with the real card and live states, the
  inspector, and a status bar. On a phone the outline and the inspector become sheets you open
  from the toolbar.
- **Inspector.** It is today's editor, hosted unchanged. Every tab and field works as in HA's
  panel, only with room to breathe. Later phases replace its sections one at a time.
- **Canvas device frames:**
  - *Tablet* (1280 × 800), *Tablet portrait* (800 × 1280) and *Phone* (390 × 844) are each scaled
    to fit;
  - *Fit* uses the real size of the canvas.
  The card picks its layout profile from the frame as it would from a screen. You can check the
  portrait layout on a landscape PC.
- **Canvas modes:**
  - *Arrange* (Edit mode): drag and draw elements; taps do nothing.
  - *Live*: the card exactly as on the dashboard.
- **Room sync.** Switching rooms in the toolbar, the outline, the inspector or the card's own nav
  strip keeps all of them on the same room. *Global* edits the shared defaults, as in the editor.
- **Undo / redo** (toolbar, Ctrl+Z / Ctrl+Y). Covers field edits, canvas drags and restores. A
  burst of typing in one field is one step.
- **Unsaved-changes guard.**
  - Escape or ✕ with changes asks first: save, discard or keep editing.
  - Escape closes an open panel or section first.
  - Leaving the page while dirty asks the browser to confirm.
- **Saving** depends on where the studio was opened (V7_PLAN D3):
  - **From HA's card editor:** *Apply & close* hands the config back through the editor's own
    `config-changed`. HA's *Save* then stores it as always, and HA's own editor undo can revert the
    whole studio session.
  - **From the dashboard:** *Save* writes straight to the dashboard (`lovelace/config/save`). The
    card is found **by object identity**, so two cards with the same `card_id` are no longer a
    problem. Before writing, the studio re-reads the dashboard and refuses if that card was changed
    elsewhere since the studio opened it (another tab or device). You can still overwrite on
    purpose or copy the YAML.
  - **Read-only (copy YAML):** non-admin users, YAML-mode or generated dashboards, and a card that
    cannot be found in the dashboard.
- **YAML view** of the whole card, with Copy.
- **History.** The last 10 versions saved or applied from the studio are kept in this browser
  (a convenience, not a backup). Restoring one is a normal, undoable change.
- **Config check in the status bar.** It uses the schema registry from v6.40.0 and lists wrong
  types, values outside the allowed list, unknown keys and missing ids, with their full path.
- **Strings** go through a translation table (English now; Czech follows before 7.0.0).

### How it ships

- **Second file: `room-overlay-card-studio.js`** (~51 KB minified, ~16 KB gzipped), a second
  release asset. HACS installs every release asset of a plugin, so HACS users get it
  automatically.
  - **Manual installs:** copy both files into the same folder.
  - The card loads the studio with `import()` from its own URL, the first time someone opens it.
    The original query (HACS' `?hacstag=`) is kept and `?v=<version>` is added, so a cached older
    studio is never paired with a newer card.
  - If the file is missing, the Studio button says so instead of failing silently.
- **The card itself grew ~4 KB** (minified):
  - the loader;
  - the two buttons;
  - an internal handle the studio uses (the studio never reaches into the card's scope);
  - a viewport override for the canvas;
  - a hook that sends canvas drags to the studio instead of the window event.
- **No change for dashboards.** The compat harness renders all 18 reference configs with v6.40.0
  and with this build at two viewports (176 snapshots): the card DOM is **identical**. The only
  editor difference is the new Studio button.
- While the studio is open, editors elsewhere on the page ignore Edit-mode position relays, so a
  drag on the canvas can never leak into HA's dialog underneath.

### Tests

- `tests/studio.test.js` (jsdom, in `npm test` and against the minified files in `build:verify`),
  62 checks:
  - the loader URL;
  - both save paths, including duplicate `card_id`, conflict, overwrite, non-admin, YAML mode and
    a card outside a dashboard;
  - undo/redo;
  - canvas drags coming back without any render-only override;
  - the Escape guard, room sync, frames and Live mode;
  - the history list;
  - an unrenderable config showing a message;
  - a round-trip on every reference config: open → Apply without edits changes nothing, and the
    hosted editor reads the config exactly like the editor on its own.
- `tests/studio.spec.js` (Playwright, real Chromium, served over HTTP so the real `import()` path
  runs):
  - the lazy load from the card's URL;
  - the modal top layer;
  - frame geometry and scaling;
  - a real mouse drag on a scaled canvas;
  - Escape → guard → Discard;
  - the editor path with Ctrl+S;
  - the phone layout;
  - a missing studio file.
- `tests/ha/` against a real Home Assistant 2026.10.2:
  - the studio loads from the dashboard resource URL;
  - it sits above HA's card-editor dialog;
  - *Apply* → HA's *Save* persists the edit;
  - from an Edit-mode card on the dashboard it saves exactly that card (duplicate `card_id`), the
    open dashboard updates, and a concurrent edit is refused.

  The tier now blocks HA's service worker: in a fresh browser it finishes installing ~10 s after
  the first load and reloads the page (`controllerchange` → `location.reload()`), which broke
  longer tests at random.
- `tests/compat.test.js --strip <regex>` removes an expected, documented change (here the Studio
  button) from both sides before comparing. Everything else must still be identical.
- `build.js` minifies both files, checks that both carry the `package.json` version, and checks
  each for its registrations.

## [6.40.0] - 2026-10-21

### v7 foundation (V7_PLAN.md Phase 1) — no change for dashboards

First release of the v7 line (studio, floorplan, AnyVac — see [`V7_PLAN.md`](docs/archive/V7_PLAN.md)).
Everything here is groundwork; **a dashboard renders exactly as on v6.31.0** (verified below).

- **Source split into `src/`.** The 10.7k-line `room-overlay-card.js` is now assembled from 15
  ordered parts (`src/core/…`, `src/card/…`, `src/editor/…`) by `tools/assemble.js`
  (`npm run assemble`). The parts are plain script that share one scope once concatenated —
  exactly the scope the single file always had — so the assembled file is the same JavaScript
  as before, byte for byte apart from a "generated file" note in its header and the version.
  The root file stays committed (manual installs, every test tier); `assemble --check` runs
  first in `npm test`, `build` and `build:verify`, so CI fails when it is out of date with `src/`.
- **Config schema registry** (`src/schema/roc-schema.js`): every key the card understands,
  with its type, allowed values, defaults where they are fixed, room scope and legacy (v3) keys,
  plus `rocValidate(config)` → errors (wrong type / value outside the allowed list), warnings
  (unknown key) and infos (v3 keys migrated on load). Not loaded by dashboards; used by the tests
  now, by the studio, the generated configuration reference and `docs/AI_SPEC.md` later. Enum
  values were taken from the code, not from the docs.
- **New test tiers:**
  - `tests/schema.test.js` (in `npm test` and `build:verify`): validator behaviour; every reference
    config validates clean; every key in the documented YAML examples is in the schema; the
    card's own key lists (`ROOM_KEYS`, `EL_DEDICATED_KEYS`, `TILE_DEDICATED_KEYS`, action types)
    match it; and every snake_case key the card reads is in the schema — a new config key cannot
    ship without a schema entry.
  - `tests/compat.test.js` (`npm run test:compat`): renders every reference config with the last
    release (git tag, or `--ref` / `--base`) and with this build at a desktop and a phone viewport,
    switches rooms, opens the editor, and compares the card DOM, the editor HTML and the collected
    config. Moved into the repo from a local harness.
  - `tests/ha/` (`npm run test:ha`): a real Home Assistant 2026.10.2 in Docker, onboarded by script,
    the card installed as a resource, Playwright on the real frontend — the card renders inside HA's
    Lit `ha-card`, the editor opens in HA's dialog, a card is located in the dashboard config by
    object identity (duplicate `card_id`s included), a dashboard save replaces exactly one card and
    detects a concurrent edit, a non-admin cannot save, and a modal `<dialog>` on `<body>` stacks above
    HA's editor dialog and hosts the card + editor. These are the Home Assistant behaviours the studio
    will rely on (V7_PLAN §13).

### Fixes found by the new tests

- `example-bedroom.yaml` did not parse (wrong indentation in a nested `or:` condition of the
  vacuum badge).
- `flat-multiroom-v4.yaml`: removed `invert: true` from a blind — `invert` is a slider-zone key;
  blinds never read it (the inversion comes from `min: 100` / `max: 0`).
- `LAYOUT.md` documented `layout.header_offset`, which the card never implemented; replaced by the
  real behaviour (HA's `--header-height`) and the missing `height: fill` option.

Verified: all jsdom tiers + schema tier green, also against the minified bundle (`build:verify`);
Playwright e2e 37/37 (the 4× CPU-throttled zoom frame-time test stays timing-sensitive in a
2-core container, unchanged code); compat harness — 17 configs (the repo's reference files and the
author's two cockpit configs + 12 synthetic nav variants), 166 snapshots, **0 differences** against
v6.31.0; HA-in-the-loop tier 8/8 against Home Assistant 2026.10.2.

## [6.31.0] - 2026-10-20

### Overview page: grid order in the GUI, optional room names, working fade, touchpad fixes

- **Grid order in the editor.** *Rooms & menu → Overview page → Room grid*, with *All rooms*
  unticked, is now an ordered list: the rooms shown on the overview come first, in grid order,
  each with ▲▼; the others follow unticked. The order is the overview's own (`grid.rooms`) — the
  nav strip keeps following `rooms:`. (The YAML key already existed in v6.30.0; only the GUI
  could not reorder it.)
- **Room names can be hidden.** `grid.names: false` hides the name on every tile;
  `overview_tile.show_name: true | false` overrides it per room. The info chips stay, and the
  tile keeps the room name as its accessible label. GUI: *Show room names on the tiles* in Room
  grid, *Name on the tile* (as the overview page sets it / always show / hide) in each room's
  Overview tile.

### Fix: overview transitions in Home Assistant (`fade` did nothing)

- **`transition: fade` now fades**, and every zoom (tile → room, room → overview) starts from
  its real first frame. In Home Assistant `<ha-card>` is a Lit element: right after the card
  renders, its shadow `<slot>` does not exist yet for a moment, so the new view has no layout box.
  The transition was started in that moment — with no "from" state the browser jumped straight
  to the end. The frozen layer is still attached at once (no flash of the new view), but the
  animation now starts only once the card is laid out (`updateComplete`, then a layout check,
  ~0.5 s fallback). A safety timer always removes the frozen layer.
- The test harness used a plain `<ha-card>`, which is why the tests passed. New e2e group with a
  Lit-like `ha-card` (slot created one task later): fade shows intermediate opacities, tile →
  room scales from the tile, room → overview fades the overview in. All three fail on v6.30.x.

### Fix: touchpad swipe (`nav.wheel`) left the dashboard view, and skipped rooms

- **A sideways touchpad swipe could end on a different dashboard view** (browser Back). Chrome
  only lets a page cancel a touchpad swipe if it cancels the swipe's *first* wheel event; the
  card ignored events below 6 px (exactly how a swipe starts), and while a room switch was
  rendering — or the overview zoom had the picture hidden — events fell past the `.wrap`
  listener entirely. Now one listener on the card element (it survives every re-render) cancels
  every horizontal wheel event over the room picture, and over the other regions whenever
  nothing there can scroll further sideways.
- **One swipe = one room.** A touchpad keeps sending momentum events for a second or two; the
  320 ms throttle let one swipe walk 2–3 rooms (room → overview → last room). After a
  switch the rest of the gesture is now swallowed until the stream pauses for 150 ms — measured
  from the end of the switch's own render, so events queued during it are not a "pause".
  Separate mouse-wheel notches still switch one room each.

No change for configs without these keys, or without an overview page.

Verified: 12 new assertions in `tests/overview.test.js` (names off/on per grid and per tile, grid
order independent of `rooms:`, editor list order, ▲▼ disabled at the ends, ▼ reorders and leaves
`rooms:` alone, names checkbox and tile select round-trip); 3 new e2e tests (Lit-like
`ha-card`) and a touchpad-swipe e2e test (every event cancelable and cancelled, one room per
swipe across the overview, mouse notches, nav strip) — fails on v6.30.x; all tiers,
`build:verify` and e2e (37) green; rendering of 15 reference configs
byte-identical to v6.30.1.

## [6.30.1] - 2026-10-20

### Re-release of v6.30.0 (stale browser cache)

No code change — only the version number. HACS installed v6.30.0 a few minutes before the
release workflow had attached `room-overlay-card.js`, so it kept the old v6.25.1 file under the
new v6.30.0 resource URL (`?hacstag=…6300`). Browsers that loaded the card in that window cached
the old file under that URL for 31 days (`cache-control: max-age=2678400`), so even a correct
Redownload of v6.30.0 kept showing v6.25.1. A new version gives the resource a new URL, which
every browser and companion app fetches fresh.

Tip for every release: wait until the GitHub release shows the `room-overlay-card.js` asset
(the *Release* workflow takes ~5 minutes) before updating in HACS.

## [6.30.0] - 2026-10-19

### Overview page — every room on one screen

A room in `rooms:` can now be an **overview page** (`overview:`): every other room as a tile,
plus an optional header, left/right card columns and a dock of section launchers. Tap a tile and
the room opens in its usual view, growing out of its tile. Spec and closed decisions:
[`OVERVIEW_PLAN.md`](docs/archive/OVERVIEW_PLAN.md); reference:
[Configuration → Overview page](docs/CONFIGURATION.md#overview-page-v6300).

- **A page, not a mode.** An ordinary room entry — put it first to open on it. Swipe, wheel,
  next/prev, `url_sync` and the editor treat it like any room; presence follow never targets it.
  It shows no nav strip; the other rooms show it in theirs as an icon thumbnail (`nav_hidden: true`
  hides it).
- **Five regions, all but the grid optional.** `header` (pills with the shared value formatter
  or a live `template:`, `nav_cards: true` to reuse your nav strip cards such as the alert ticker,
  any card), `left` / `right` (a column of cards with `media: portrait|landscape` per card and
  `portrait: top|bottom|hidden`), the room `grid`, and a `dock` generated from `sections:` with
  the launchers' running status. A region left out collapses and the grid takes its space.
- **Room tiles.** The picture follows `nav.live`: under `full`/`custom` it is the same live mini as
  the thumbnail, rendered at the tile's own width (`grid.width_ref: auto`, 40 px steps) so it is
  never an upscaled 480 px render; `composite` and `off` paint the photo like the nav does. The
  tile also shows the room's nav chips (temperature, humidity…) and up to `chips_max` **state
  chips** — automatic (one chip for all `light_controls` lights: any on → all off; one per
  cover-controlled blind; one per media player in the room) or your own list
  (`overview_tile.chips`). Chips act without opening the room; hold = more-info.
  `overview_tile` also sets the name, `focus` (which part of the photo) and `hidden`.
- **Phones.** The page fills the screen; header and dock stay, only the grid scrolls. Photo tiles
  or list rows per profile (`grid.style: {portrait: row}`), 44 px chips, side columns above/below
  the grid or hidden.
- **Zoom transition** (`transition: zoom | fade | none`, `transition_duration`). The real
  full-size room is scaled down onto the tile and animated up with transform + clip-path, so its
  first frame is the tile and every frame is sharp; the room's strip, light pills and cover
  control slide in from their edges. Back to the overview, the room shrinks into its tile.
  Presence follow fades, a swipe keeps its drag preview, reduced motion gets a short fade, a
  second tap mid-animation jumps to the end.
- **The live strip survives the overview.** Entering the overview parks the nav strip with its
  live minis; leaving it puts the same elements back — no re-mount of every mini (they get fresh
  states once the zoom is over).
- **GUI.** *Rooms & menu → + Overview* creates the page; its **Overview page** accordion covers
  every key (header item list with the action builder, side columns, room checklist, per-profile
  columns / tile style / chip count, tile picture tier, dock checklist); every other room gets an
  **Overview tile** accordion (name, hide, focus sliders with a live crop preview, automatic /
  custom / no chips). Keys without a field survive a save.
- **No change without an overview room.** Rendering, room switches and the editor's saved config
  are byte-identical to v6.25.1 (the editor gains the *+ Overview* button). Shared code, not
  copies: the nav's mini mount, chip builder and thumbnail painter were factored out and are used
  by both; dock launchers go through the icon pipeline.

Verified: new `tests/overview.test.js` (61 jsdom assertions: regions, tiles, chips, pills,
templates, dock, strip parking, ghost placeholder, composite tier, portrait rows, editor
round-trip) and 31 new smoke assertions for the pure helpers; 8 new Playwright tests — regions
inside the card at 1920×1080, a dropped region's space going to the grid, phone header + dock
fixed while the grid scrolls (photo tiles and rows) with ≥ 44 px chips, a dock sheet on a phone,
the zoom ending in exactly the plain-switch DOM and geometry and back, a mid-animation switch,
and frame timing under 4× CPU throttle (≈30 fps during the zoom, worst frame 50 ms in the dev
container). A compat run rendered 15 configs × 2 viewports (+ room switches + editor) with v6.25.1
and v6.30.0: no difference. All tiers green on source and on the minified `dist/`; e2e 33/33.

## [6.25.1] - 2026-10-05

### Fix: Save for the new nav fields; e2e suite in line with v6.24.1

- **Editor:** changing only *Thumbnail rows — portrait / landscape* or *Strip cards* did not
  enable Home Assistant's Save button — the three fields were never wired to the editor's change
  handler, so the new value only went out together with some other edit. They now fire
  `config-changed` on their own.
- **e2e (CI):** the four "narrow viewport" panel tests still expected the pre-v6.24.1 contract
  (panel inside the room image). At 375×700 the card is in the portrait profile, where v6.24.1
  deliberately opens every panel over the whole screen — so the GitHub Actions e2e job has failed
  since v6.24.1. The narrow tests now check the full-screen panel, and four new ones check that
  `placement_portrait: inline` still keeps the panel inside the image. The card code is unchanged.

Verified: 3 new assertions in `tests/design.test.js` (each field alone fires `config-changed`
with its value); e2e 25/25 in headless Chromium (was 21/25); unit tiers green on source and `dist/`.

## [6.25.0] - 2026-10-05

### Multi-row navigation, sharper thumbnails

- **`nav.rows` — thumbnails in a grid of N rows.** Six rooms on a phone no longer have to share
  one row: `rows: {portrait: 2}` gives 3 + 3. Plain number or `{portrait, landscape}`; a profile
  left out keeps one row (no fallback to the other profile). Each row is `mobile_height` tall on
  portrait, `height` on landscape.
- **`nav.cards_position: side | below`.** Where the strip cards (`nav.cards`, e.g. an alert
  ticker) go: beside the grid and as tall as all its rows, or on their own row underneath. Unset
  keeps the old placement (below on portrait, beside on landscape). Per-profile form accepted.
- **GUI:** *Rooms & menu → Navigation menu* — *Thumbnail rows — portrait / landscape* and *Strip
  cards*. The navigation form also stops dropping nav keys it has no field for (`dim_inactive`,
  `auto_breakpoint`, …) when it saves.
- **Live minis fill narrow thumbnails.** A `full`/`custom` mini was always scaled to the
  thumbnail's width; a thumbnail taller than that (a phone strip, a 3-column grid) showed an empty
  band under the room. It now covers the thumbnail (height-fit, centred) in that case; wide
  thumbnails are unchanged.
- **Sharper thumbnails — no moiré.** Fine regular detail (underfloor-heating pipes, slats, tiles)
  shrunk ~10× by the browser's fast scaler turned into false diagonal patterns. Live minis and
  `composite` thumbnails now draw every image from a copy resampled once with a high-quality
  filter to its on-screen size (`createImageBitmap` `resizeQuality: 'high'`, step-down canvas
  fallback; cached per image + 16-px size bucket; two at a time; original shown until ready, and
  kept if the browser can't resample). The full-size room always uses the original files.
- **No breaking configuration changes.** Without `rows`/`cards_position` the strip markup is
  byte-identical to v6.24.1.

Verified: 18 new assertions in `tests/design.test.js` (grid columns/rows, side/below sizing,
portrait-only keys leave landscape byte-identical, editor round-trip incl. a preserved
`dim_inactive`, HQ target sizing); all four tiers green. Headless Chromium (412×860 @2x, 6 rooms,
`live: full`): `rows: 2` + `side` → 3 + 3 thumbnails 62×48 with the card 197×102 beside them,
`below` → 129×48 thumbnails and the card under them, minis fill their thumbnails and draw from
`blob:` HQ copies. The moiré itself was reproduced in the user's Chrome on the real
`podlahovka-*.webp` overlays and gone with the same `createImageBitmap` resampling.

## [6.24.1] - 2026-10-02

### Fix: section panels on phones; switch sections without closing first

- **Phones (portrait profile): panels cover the whole screen.** A panel was positioned inside the
  card's image region, which in a portrait cockpit is often a strip a few hundred px tall under the
  nav and companion cards — the panel was cut off there with the rest of the screen empty. In the
  portrait profile every panel is now a full-screen overlay (`position: fixed`, safe-area aware,
  announced as a modal dialog); Home Assistant's more-info dialog still opens on top of it.
  `placement_portrait: inline` on a section keeps the old in-card panel.
- **Switching sections with a panel open.** The backdrop sat over the section launchers, so a
  click on another launcher only closed the open panel. A backdrop click that lands on a launcher
  (an icon or zone whose `tap_action` is `open-section`) now opens that section directly; on the
  open section's own launcher it closes it; anywhere else it closes as before. Other actions
  under the backdrop are never fired.
- **Phone panel columns.** Below 640 px panels used one column regardless of the section's
  `columns:`; an explicit `columns:` is now respected (e.g. `columns: 2` for tall photo tiles),
  sections without it keep one column.
- **No breaking configuration changes.** New optional section key `placement_portrait`.

Verified: 10 new assertions in `tests/design.test.js`; all four tiers green on source and `dist/`;
live: phone viewport (390×844) — panel 390×844 over the HA header, more-info on top; desktop — a
real click on another launcher behind the backdrop switched the open section directly.

## [6.24.0] - 2026-10-01

### Accessibility + small fixes

The small items left from `ANALYSIS_v6.15.9.md`.

- **`prefers-reduced-motion`.** With the OS/browser setting on: decorative animations stop
  (blink, pulse, glow, spin, weather rain/snow/fog/flash, vacuum motion, light-glow flicker —
  elements show their static state; the long-press ring still fills, it is feedback), section
  panels and their backdrop appear without sliding, a room switch crossfades instead of sliding,
  and the parallax tilt is not attached.
- **Section panels: `aria-modal` + focus return.** A panel that has a backdrop (the default) or is
  full-screen is announced as a modal dialog (`aria-modal="true"`); a sheet with `backdrop: false`
  stays non-modal. Closing a panel returns keyboard focus to the launcher / tile that opened it
  (opening already moved it to the close button).
- **"Find untagged devices"** ignored entities that a section shows through its own embedded
  `card:` (e.g. a covers section built from a `vertical-stack`), so they were offered as untagged.
  Entity ids anywhere inside a section's card now count as reachable. Live: the two covers of the
  user's *Covers* section are no longer listed.
- The last Czech code comments translated to English.
- **No configuration changes.**

Verified: 7 new assertions in `tests/design.test.js`; all four tiers green on source and `dist/`.

## [6.23.0] - 2026-10-01

### Performance: the nav strip survives a room switch

`ANALYSIS_v6.15.9.md` Part 3: a room switch re-ran the whole `_render()` — including the nav
strip, and with `nav.live: full`/`custom` one complete mini `room-overlay-card` per room, all
thrown away and mounted again on every switch. That was most of the switch's cost.

- On a room switch, when the nav markup is the same apart from which room is active (same rooms,
  style, size, profile, follow button…), the **existing strip is carried over** into the new DOM:
  thumbnails, chips (with their current values), live mini cards, `nav.cards` and the follow
  button stay mounted. Only the active marker moves (`data-act`, border / dot / tab colour, new
  `aria-current`). Horizontal/vertical scroll position of the strip is kept.
- Every other full render (config change, profile flip, editor) still rebuilds the strip from
  scratch, so nothing can go stale.
- Measured live on the 6-room dashboard (`nav.live: full`), synchronous `_switchRoom()` cost:
  **~33 ms → ~9 ms** (median, 2×8 switches per version); the mini cards are the same instances
  before and after.
- The bigger refactor of `_render()` into per-region renders is not needed for this and stays on
  the backlog.
- **No configuration changes.**

Verified: 10 new assertions in `tests/design.test.js` (same nav element and chip elements after a
switch, active marker moved, clicks on the kept strip, rebuild on other renders, live minis kept,
dots style); all four tiers green on source and `dist/`.

## [6.22.0] - 2026-10-01

### Editor: a real YAML parser (vendored js-yaml) for every YAML box

`ANALYSIS_v6.15.9.md` Part 1 #8 (old #9). The editor's YAML fields used a hand-rolled subset
parser that silently got real YAML wrong:

- its own dump of a **multi-line string** (any multi-line Jinja template) parsed back to `null`;
- **block scalars** `|` / `>` became `null`;
- `action: toggle # note` became the action **`toggle # note`** — comments were glued to values;
- anchors stayed as literal text.

All YAML boxes now parse and dump with **js-yaml 4.3.2** — the library Home Assistant's own
frontend uses for its YAML editor — embedded in the card file (MIT licence text included next to
it), wrapped so it adds nothing to `window`.

- **Unquoted Jinja values keep working.** `visible_template: {{ is_state(...) }}` is a flow mapping
  to a real YAML parser, but the old parser accepted it and configs were typed that way — such
  values are quoted before parsing (never inside a `|` / `>` block).
- **Plain text in a mapping box is now an error** (*Expected "key: value" lines or a "- " list*),
  previous value kept — with a real parser a stray line of text is a valid *string* and must not
  land in the config. `visible_template` of a section accepts a bare template, including a raw
  multi-line one.
- **Error messages** come from the parser and name the line and column.
- Dumped YAML follows js-yaml's style (YAML 1.1 booleans such as `on`/`yes` quoted, multi-line
  strings as `|-` blocks, long strings never folded).
- The `window.YAML` hook is gone — it was never present in Home Assistant.
- Bundle: +16.6 KB gzip (`dist/` 120 KB gzip).
- **No configuration changes.**

Verified: 13 new assertions in `tests/design.test.js` (the four old failure modes, Jinja quoting
in and outside block scalars, error line numbers, editor boxes); the existing YAML smoke tests
pass unchanged against the new parser; all four tiers green on source and `dist/`; live: the real
6-room config loaded into the new editor and collected back from every tab of every room
(5 205 YAML boxes rendered) is byte-identical, no box shows an error.

## [6.21.0] - 2026-10-01

### Editor polish: one-click ID fix, Electricity recipe guard, a real card-picker preview

The last small editor items from `ANALYSIS_v6.15.9.md` (Part 4 #2, #5, #6).

- **One-click ID fix.** An invalid or duplicate element ID now offers *Use "roleta_bedroom"* next
  to the message: accents dropped, anything outside `A-Za-z0-9_-` becomes `_`, lower-case, and a
  free `_2`, `_3`… suffix if the result is taken. Offered for zones, icons, labels, badges, blinds,
  embedded cards, gauges, glows, overlays and vacuum widgets — not for sections and groups, whose
  ids other keys (`section:`, `group:`, actions) point at; those keep just the message.
- **Electricity recipe** embeds `custom:electricity-panel-card`. Without that card installed the new
  section was a *not registered* error; the recipe is now shown disabled as *Electricity (needs
  electricity-panel-card)* and can't be added.
- **Card picker / new card.** `getStubConfig()` pointed at `/local/room.webp`, which exists on no
  one's install — the picker showed an empty card. It now uses a small inline SVG room sketch
  (`ROC_STUB_IMG`), sized 16:9 by its width instead of filling the viewport, and starts with
  `layout: {}` (no "auto-migrated v3 config" notice for a brand-new card). The sketch never counts
  as a real background — the editor still opens on its *set a background* step, and once a real
  image is set the normal layout rules apply.
- **No configuration changes.**

Verified: 15 new assertions in `tests/design.test.js`; all four tiers green on source and `dist/`;
live: the sketch renders 16:9 (480 px → 271 px, 300 px → 170 px), Electricity stays enabled where
the card is installed, the fix button proposes `roleta_bedroom` for the existing blind id.

## [6.20.0] - 2026-10-01

### Editor: the header preview follows every edit; Remove → Undo bar

Old bugs #7 and #15 (`BUG_UX_ANALYSIS_v6.15.1.md`, `ANALYSIS_v6.15.9.md` Part 1 #9/#10).

- **Preview gets every edit (#7).** The Edit-mode preview in the editor header only received
  Layout-tab edits and drags; any other change (a zone's position typed in, an action, a colour…)
  showed only after something forced a full editor re-render. Every fired change now reaches it
  (`_fire()` → `_pushPreview()`); identical configs are skipped.
- **Preview is not remounted (#15).** Every full editor render (after a drag, add/remove, undo…)
  threw the preview card away and built a new one — image reload, flicker, lost selection. The
  mounted preview is now moved into the new editor DOM and reconfigured in place; a drag made in
  the preview itself doesn't even reconfigure it (it already shows the result). It is rebuilt only
  when the editor switches to another room or between a room and *Global*.
- **Remove → Undo bar.** Removing an item shows *“Removed Zone: zone_tv · UNDO”* at the bottom of
  the editor (sticky, stays in view while scrolling) for 10 s; UNDO is the existing undo step.
  Row-level × buttons (a quick action, a filter row) get a plain *Removed* bar.
- Preview config building moved into one place (`_previewCfg`), shared by mount, update and the
  drag relay.
- **No configuration changes.**

Verified: 14 new assertions in `tests/design.test.js`; all four tiers green on source and `dist/`;
live in the dashboard: a typed zone position moves the zone in the preview, Remove/UNDO by real
clicks, the preview instance stays the same throughout.

## [6.19.0] - 2026-10-01

### Editor: entity suggestions with names, entity / ID checks, phone-width layout

Editor point 1 of `ANALYSIS_v6.15.9.md`, continued — plain native fields, no dependency on Home
Assistant's internal picker components.

- **Entity suggestions show friendly names.** The suggestion list is
  `<option value="light.x" label="Lamp">`, so the dropdown shows and matches the name, not just
  the id.
- **Suggestions filtered by domain** where the field only makes sense for one: light-control and
  light-glow entities → `light`/`switch`, blind → `cover`, base camera → `camera`, weather overlay →
  `weather`, lux sensor → `sensor`, tile progress → `sensor`/`number`/`input_number`. Only the
  suggestions are filtered — anything typed is still accepted.
- **Entity hint:** under an entity field, the entity's friendly name; an entity Home Assistant
  doesn't know (typo, renamed) gets an orange border and *Not found in Home Assistant*. Templates
  are not checked; comma-separated lists are checked one by one.
- **ID check:** empty IDs, characters outside `A-Za-z0-9_-` and duplicates within the same list
  get a red border and a one-line message, re-checked while typing (the card has only warned in
  the browser console so far).
- **Narrow editor:** the editor root is an inline-size container — 3- and 4-column field rows fold
  to two columns below 500 px and everything to one column below 300 px (phone, narrow dialog).
- **Faster render:** the suggestion lists are filled on the first focus of a field that uses them
  instead of on every editor render (~4 000 entities measured: about 60–100 ms less per render).
- **No configuration changes.**

Verified: 17 new assertions in `tests/design.test.js`; all four tiers green on source and `dist/`;
live in the dashboard with the real config (6 rooms × 2 tabs): no false *Not found* hints, and the
ID check found two existing blind IDs with spaces.

## [6.18.0] - 2026-10-01

### Editor: action builder for tap / double tap / hold

Zones, icons, cockpit tiles (tagged and declared) and the room's own tap action are now set with a
builder — one row per gesture with a type select and only the fields that type needs — instead of
three raw YAML boxes per item. Point 1 of the editor part of `ANALYSIS_v6.15.9.md`.

- **Types:** More info, Toggle, Navigate, Open URL, Perform action (action, target entity/entities,
  optional data YAML), Open/Close section (section select), Switch/Next/Previous/Follow room (room
  select), Toggle/Show/Hide group (group select), Do nothing, and **Custom (YAML)** for anything
  else.
- **Non-destructive:** unmodelled actions (`fire-dom-event`, `browser-mod-popup`, conditional
  actions, unknown types) open as Custom (YAML); extra keys (`confirmation`, `data`, a richer
  `target`) survive a field edit; a row that wasn't touched is saved byte-for-byte (the rendered
  action is kept per row), so a legacy `call-service` is only modernised to `perform-action`
  (`service_data` → `data`) when it is actually edited.
- **Tiles:** `tap_action` / `double_tap_action` / `hold_action` joined `TILE_DEDICATED_KEYS`, so the
  tile's leftover YAML box now holds only keys without a field (`hold_delay`, …). More info /
  Toggle default to the tile's own entity.
- The builder's YAML boxes (Custom, Data) stay visible when *advanced* fields are hidden.
- Labels, gauges, badges and vacuum widgets keep their combined YAML boxes for now.
- **No configuration changes.**

Verified: 24 new assertions in `tests/design.test.js` (prefill per type, byte-for-byte untouched
save, KEEP of `confirmation`/`data`/`target`, call-service modernisation on edit, type switch,
not-set removal, return to the rendered state, custom YAML, group/room/section selects, tile
defaults); render tests updated for the removed YAML boxes.

## [6.17.1] - 2026-10-01

### Fix: a horizontal docked cover control collapsed to its padding

On a phone (portrait profile, cover control `placement: dock` in an `auto` grid row, i.e. a bar
under the photo) the control was laid out with `flex: 1 1 0` — right for the vertical dock in a
side column, wrong for a bar in an `auto` row: the bar collapsed to ~10 px of padding while its
30–34 px buttons overflowed it. The region clipped the buttons' top and bottom (the active preset's
outline looked like a pair of brackets) and, since v6.17.0 gave the bar a hairline border, that
border ran straight through the middle of the buttons. It was there before v6.17.0 too, just
invisible on a black background.

- **What changed:** a horizontal dock now uses `flex: 0 0 auto` and sizes to its buttons; the
  vertical dock keeps `flex: 1 1 0` and still fills its column.
- **No configuration changes.**

Verified: 3 new assertions in `tests/design.test.js` (horizontal bar sizes to content, vertical
dock unchanged); all four tiers green on source and `dist/`.

## [6.17.0] - 2026-10-01

### Design refresh, part 2: built-in light pills + cover control in the shared look

The second half of the design review (`ANALYSIS_v6.15.9.md`) — the two parts that live in their own
layout regions. Both keep their existing size, so a dashboard doesn't reflow.

#### Light controls — `style: native` (opt-in)
A built-in pill per light/switch instead of mounting the external `material-slider-card`:
- **icon, name and brightness** (`45 %`; *Off* / *On* in Home Assistant's own wording);
- the fill grows with the brightness **in the light's own colour** (`rgb_color`, else colour
  temperature) — near-white light is drawn more transparent so the white text stays readable
  (the old strip could end up with yellow text on a white fill);
- the **lux ring** on the border and `bg_off` work exactly as before;
- **tap** toggles, **horizontal drag** dims (left edge = off; only lights that support brightness;
  on/off-only lights ignore a drag instead of toggling by accident), **long press** opens
  more-info, a **vertical swipe** scrolls the page; Enter/Space and ←/→ (±10 %) from the keyboard;
- same `height:` as before, so the strip takes the same space; below ~120 px per pill the name is
  hidden (container query) and icon + value remain;
- optional per-entity `icon:`; default bulb / bulb-outline for lights, power / power-off for
  switches;
- no `material-slider-card` dependency with this style.
The default stays `material-slider-card` until the pills have been tried on a wall tablet.

#### Cover control (roleta)
Restyled with the v6.16.0 design tokens — `--roc-surface` background with a hairline border,
token text colour, tabular percentage, softer buttons and presets, a neutral fill instead of the
brown one. **Every dimension is unchanged** (buttons, rail, presets, padding), so a docked control
keeps its width.

#### Editor
- *Light controls* gets a **Style** select (material-slider-card / built-in pills).
- **Fix:** saving the Light controls panel rebuilt the block from its fields only, silently
  dropping any key without a field (e.g. an entity's `icon:`). It now starts from the previous
  block (the same KEEP pattern as every other panel).

### Tests
`tests/design.test.js` grows to 68 assertions: pill rendering (height, fill %, light colour,
on/off/unavailable, switches, friendly-name fallback, lux ring), gestures (tap → toggle, drag →
`brightness_pct`, drag to the edge → off, no-op on on/off-only lights and on a vertical swipe),
the editor Style select + `icon:` round-trip, and the cover control tokens. All four tiers green
on the source and the minified `dist/`. Checked live on the dev dashboard by mounting the new
build next to the installed one with `style: native` set in memory: 21 px pills (the configured
`2.5%`), lux ring, fill/colour with simulated states — no real light was switched.

## [6.16.0] - 2026-10-01

### Design refresh, part 1: values read like Home Assistant, colour only means "something is happening"

First batch of the design review in `ANALYSIS_v6.15.9.md` — everything that does **not** change
the card's layout. Lights and the cover control (which do take space) come in a later release,
after testing on a wall tablet.

#### One value formatter for labels, nav chips and cockpit tiles
Each of the three used to do its own `parseFloat()` + suffix, so an ISO timestamp state printed
as `2026`, `12:30` as `12`, a sensor that dropped out as `unavailable°`, and text states raw
(`off`, `inactive`, `ready`). They now share `rocFmtState()`:
- `unavailable` / `unknown` → `—` (no prefix/unit); `unavailable_text:` changes it.
- A number with explicit `decimals:` or `suffix:`/`unit:` keeps its old output (rounded to an
  integer when `decimals:` is not set), but with the decimal separator of the user's HA number
  format (`21,6` in Czech).
- Everything else → `hass.formatEntityState()`: translated, device-class aware (a door `on` →
  *Open*), with the entity's own unit and display precision.
- `format: raw` restores the pre-v6.16.0 output byte for byte.
- **Behaviour change:** a label/chip *without* `decimals:`/`suffix:` now shows `21.6 °C` (HA's own
  formatting) instead of a bare rounded `22`.

#### Cockpit tiles
- The state line is HA-formatted (*Washing*, *Docked*) instead of the raw machine string.
- `state_class: auto` only colours a **running** tile (state text + a thin outline, in the new
  active colour). Every other state stays neutral — previously any non-active state was painted
  green ("done"), so idle machines looked like good news. `state_class: done` still exists.
- `active_state` accepts a list: `active_state: [washing, drying]` (editor: comma-separated).
- With `active_state` set, the progress bar shows **only while the tile runs** (an idle oven no
  longer shows a full bar). `progress_always: true` keeps the old always-on bar.

#### Section launchers
An icon whose `tap_action` is `open-section` now shows the section's live status, with no extra
config: a progress ring while a tile with a `progress:` sensor runs, a count badge when more
than one tile runs (or one runs without progress), and the icon in the active colour. Opt out
with `section_status: false`.

#### Nav thumbnails
- Chips use the card's font (no more forced monospace), tabular numbers, and a default rounded
  pill (`--roc-chip-bg`) — any `background`/`border_radius`/`padding` set on a chip still wins.
- The other rooms' thumbnails are slightly dimmed so the active room reads at a glance;
  `nav.dim_inactive: false` turns it off.

#### Design tokens
New CSS custom properties, overridable from an HA theme or card-mod: `--roc-active` (default
`#ffb35c`), `--roc-cold`, `--roc-alert`, `--roc-text`, `--roc-text-2`, `--roc-chip-bg`,
`--roc-surface`, `--roc-border`. See *Theming* in `docs/CONFIGURATION.md`.

### Fixes (from ANALYSIS_v6.15.9.md, Part 1)
- **Conditions:** `state: [heat, heat_cool]` (a list) now matches, like `state_not` already did.
- **Groups:** `grouping_code` exclusivity read the top-level `groups:` instead of the active room's
  — with per-room groups, radio-style groups never hid each other.
- **Groups:** the first `toggle-group` on a group that elements use but `groups:` doesn't declare
  did nothing (render treated it as visible, the toggle as hidden).
- **Console:** the invalid/duplicate-id warnings were printed on every `setConfig` of every
  instance (6× per room switch with `nav.live: full`). Now once per page, and never for derived
  instances (nav minis, swipe ghosts, editor previews).
- **Actions:** new `fire-dom-event` — dispatches the action as Lovelace's standard `ll-custom`
  event (browser_mod 2 popups and other custom actions).

### Tests
New tier `tests/design.test.js` (47 assertions: formatter unit tests, labels, chips, tiles,
launchers, the five fixes, editor round-trip of an `active_state` list), wired into `npm test`,
`npm run build:verify` and CI. All four tiers green on the source and the minified `dist/`.
Verified live on the dev dashboard (HA 2026.9.4) by mounting the new build side by side with the
installed one: tile states read *On / Off / Inactive / Ready / Docked*, unavailable media players
show `—`, and the climate launcher shows a count badge while the boiler heats.

## [6.15.9] - 2026-09-23

### Fix: embedded cards (and tap-actionable labels/gauges) were clickable inside the nav mini thumbnails

The nav strip's live mini `<room-overlay-card>` instances (`nav.live: full` / `custom`) were built
to be a "persistent, non-interactive" preview per thumbnail — the whole point of a nav mini is that
tapping it switches rooms, nothing inside it should react on its own. That was never actually
enforced: the `[data-thumb-mini]` host wrapper sets `pointer-events:none`, which every ordinary
element (zone, icon, badge) correctly inherits, but three things override it back to `auto`
explicitly and were never given a mini-mode exception:

- An embedded `elements[].card` (e.g. `custom:atmospheric-weather-card`) — its wrapper (`.elcont`)
  always has `pointer-events:auto` in the stylesheet, because the card is a real, separate custom
  element with its own DOM and its own interactivity that this card doesn't control. Reported by the
  user: a weather card embedded via `elements:` could be tapped straight through the nav thumbnail.
- A `labels[]` item with a `tap_action`/`hold_action`/`double_tap_action`.
- A `gauges[]` item (including blind gauges) with a `tap_action`/`hold_action`/`double_tap_action`.

All three now check the existing `_isMini` flag (already used to strip nav/zoom/cards_above etc. for
minis) and skip the `pointer-events:auto` override — and, for labels/gauges, skip wiring up the tap
handlers at all — whenever they're rendering inside a nav mini. A normal (non-mini) card is
unaffected; the guard only fires when `_isMini` is true.

- **What changed:** `room-overlay-card.js` — the `elements[].card` wrapper (`.elcont`), the label
  tap-handler block, and the gauge tap-handler block each gained a `!_isMini` condition.
- **No configuration changes.**

Verified: added a dedicated regression test (`tests/render.test.js`, "bug #18") that mounts a
`nav.live: full` config with an embedded card, a tap-actionable label and a tap-actionable gauge,
and asserts all three stay `pointer-events: none` inside the mounted mini while the identical config
on a normal card stays fully interactive. Full three-tier test suite (`smoke`, `render`, `lifecycle`)
re-run clean.

## [6.15.8] - 2026-09-13

### Revert: the `<ha-yaml-editor>` upgrade for the zone `tap_action` box (B1 spike)

Live testing after v6.15.7 reported both previously "fixed" symptoms still happening: the box was
still blank on reopening the editor, and it still refreshed on every keystroke. Two independent,
carefully-diagnosed, test-verified fixes (v6.15.6, v6.15.7) both passed every regression test written
for them, yet both failed against the real HA dashboard. Rather than attempt a third blind fix, the
zone `tap_action` box has been **reverted to a plain `<textarea>`** — identical to every other YAML
box in this editor — at the user's explicit request.

- **What changed:** removed the `<ha-yaml-editor>` upgrade mechanism entirely (`_upgradeYamlBoxes()`,
  `_upgradeOneYamlBox()`, the `_pYaml()` branch that read an upgraded box's tracked state, the
  `.hass` forwarding to `ha-yaml-editor` elements, and the `ROC_YAML_EDITOR_BOXES`/
  `ROC_YAML_EDITOR_GETTERS` extension-point constants). The zone `tap_action` box is now a plain
  textarea again, same as it was before v6.15.4.
- **What's unaffected:** C1 (inline YAML error text under an invalid box) still applies to this box
  exactly like every other YAML box in the editor — nothing about that behavior changed.
- **Why this class of bug proved unfixable from here:** both fix attempts were correctly diagnosed
  and passed every jsdom regression test written for them, but the actual cause lives somewhere this
  project's test harness cannot see at all — there is no real HA frontend, no real
  `<ha-yaml-editor>`/CodeMirror component, and no real Lovelace dashboard DOM in this repo's tests.
  The leading (never confirmed) suspect is this card's own aggressive `_wireLayoutObservers()`
  `MutationObserver`, which watches the surrounding Lovelace DOM for any mutation and synchronously
  re-pins the whole layout — quite possibly reacting to the box's own auto-grow-while-typing DOM
  changes, entirely independent of anything either fix touched.
- **No configuration changes.**
- B3/B4 (the two other planned upgrades from the same audit item, which shared this same
  `<ha-yaml-editor>`-in-a-custom-editor risk) are on hold and should not be attempted again without
  first getting real diagnostic data from the user's own browser devtools — two blind, well-reasoned
  attempts on this same box both failed live.

Verified: removed the entire B1-spike test block (the stub `<ha-yaml-editor>` registered in a
dedicated jsdom realm, and every test that exercised it) and replaced it with one sanity check that
the box is back to a plain textarea. Full three-tier test suite, all 4 reproduction probes (same
pre-existing FAILs as always — unrelated to this revert) and `npm run build:verify` against the
rebuilt minified `dist/` all re-run clean.

## [6.15.7] - 2026-09-13

### Fix: the upgraded `tap_action` box refreshed on every keystroke, and could still lose your typing

Found during more live testing right after v6.15.6, on the same zone `tap_action` box
(`<ha-yaml-editor>` spike, v6.15.4). Two symptoms, one root cause: typing into the box caused a
visible refresh with every single letter, and the box could still end up losing whatever you'd typed.

- **Root cause:** `<ha-yaml-editor>` fires its `value-changed` event on every keystroke — unlike
  every other field in this editor, which only reacts on blur (`change`). The box's handler fired
  `config-changed` immediately on each of those events, which fed straight into HA's own live
  preview — a full instance of the card — forcing it through a complete, expensive re-render on
  every letter. Because most single keystrokes are, on their own, incomplete/invalid YAML, this also
  meant the box's own value could be read back and recomputed constantly mid-edit rather than once
  you actually paused, which is what made it possible to lose progress while still typing.
- **The fix:** the box now goes through the same 150ms debounce every other live-typing field in this
  editor already uses (sliders, text inputs, …) — `config-changed` (and the live preview update it
  triggers) now fires once you pause typing, not on every letter.
- No configuration changes.

Verified with a new regression test: a burst of simulated keystrokes fires zero config updates
synchronously and exactly one, carrying the final value, once the debounce settles — confirmed this
test fails against the previous code and passes with the fix. Full test suite, all 4 probes and
`npm run build:verify` all re-run clean.

## [6.15.6] - 2026-09-13

### Fix: the upgraded zone `tap_action` box (B1 spike) went blank on reopening the editor

Found during live testing of v6.15.5's `<ha-yaml-editor>` spike on the zone `tap_action` box
(v6.15.4). The saved value was always correct and the zone worked correctly on the actual card — only
the *editor box itself* showed empty after closing and reopening it.

- **Root cause:** on every re-render, the upgraded box's starting value was produced by taking its own
  displayed YAML text and re-parsing it with this project's own hand-rolled subset YAML parser (the
  same parser bug #9 is about) — not with real `js-yaml`. That parser doesn't round-trip every shape
  correctly (multi-line strings in particular), so anything beyond the simplest `action`/`entity` pair
  could come back empty or wrong on reopen, even though the actual saved config was never affected.
- **The fix:** the box's value is now read directly from the live config object instead of being
  reconstructed by re-parsing text. No more round-trip through the subset parser for this box at all.
- No configuration changes, and nothing to redo — anything you already saved was correct all along;
  only the box's own display on reopen was affected.

Thanks for testing this live and catching it — verified with a new regression test that reproduces
the exact multi-line-string case, plus the full existing test suite.

## [6.15.5] - 2026-09-13

### Editor: structured fields for cockpit tiles (B2)

Fourth release following the bug/UX audit (`BUG_UX_ANALYSIS_v6.15.1.md`), covering the report's Part
2 item B2. See docs/releases/RELEASE_NOTES_v6.15.5.md for full details.

- **Cockpit tiles now get real form fields for their most-used properties** — Name, Entity, Icon,
  Icon animation, Active state, State class, Value text, Progress entity, and the Quick actions list
  — instead of typing all of it into one combined YAML box. This applies everywhere a tile can
  appear: a tagged element's `tile:` (zones/icons/elements/blinds tagged into a section) and a
  section's own declared `tiles:`. The leftover YAML box under each tile now only ever holds
  `tap_action`/`hold_action`/`hold_delay`/`double_tap_action`-style keys.
- Editing a structured field never disturbs the leftover box's own content, and editing the leftover
  box never disturbs the structured fields — the same KEEP-list guarantee bug #2 established for
  element fields, now applied to tiles too. An invalid leftover box still keeps the last-good config,
  same as always.
- Quick actions round-trip through their own icon/label/service/target row, with a `+`/`×` to
  add/remove one — but a `data:` key or a `target:` too complex for that simplified single-entity
  field is preserved untouched unless you actually edit it.
- No configuration changes, and no risk to your existing YAML — everything the new fields show is
  read from (and written back to) the exact same keys as before.

## [6.15.4] - 2026-09-13

### Editor: inline YAML error text, and a first (scoped) `<ha-yaml-editor>` upgrade

Third release following the bug/UX audit (`BUG_UX_ANALYSIS_v6.15.1.md`), covering the report's
Part 2 items B1 + C1. See docs/releases/RELEASE_NOTES_v6.15.4.md for full details.

- **Every YAML box now shows the actual parse error as text under the field**, instead of only a
  red border with a hover-only `title` tooltip (invisible on touch devices). The parser already
  produced a useful message (`bad indent`, `bad line: …`); it's now visible. Invalid input still
  keeps the previous config value — nothing new is lost, same as before.
- **The zone `tap_action` YAML box upgrades to Home Assistant's own `<ha-yaml-editor>`** (real
  `js-yaml` parsing, proper syntax handling) whenever that component is actually available in your
  HA frontend — with a safe fallback to the existing plain-textarea box otherwise (older HA, or any
  environment where it never loads). This is a **deliberately scoped first step**, not a full
  rollout: only this one box is upgraded for now, so it can be verified against a real dashboard
  before extending the same pattern to the ~25 other YAML boxes in the editor (actions on icons,
  badge/element/tile bodies, conditions, …). If it's not causing you any trouble, no action needed
  — you'll only notice a difference if your HA already has `ha-yaml-editor` loaded, in which case
  that one box gets real syntax highlighting and validation instead of the plain textarea.

No configuration changes. If the `<ha-yaml-editor>` upgrade causes any layout or usability issue on
your setup, please flag it before the pattern is extended further.

## [6.15.3] - 2026-09-13

### Fix: eight more bugs found during the same bug/UX audit

Second of the two patch releases following the project-wide bug and editor-UX audit
(`BUG_UX_ANALYSIS_v6.15.1.md`); this one covers the remaining independent, self-contained fixes —
badge gesture wiring, `glows[].visible`, a keyboard-handler leak, id/checkbox/editor-control
cleanups, and some housekeeping. See docs/releases/RELEASE_NOTES_v6.15.3.md for full details of
each. The report's three larger items (replacing the hand-rolled YAML box parser with
`<ha-yaml-editor>`, structured tile forms, the stale editor preview and drag-drop perf) remain
tracked for later stages.

- **Badges bypassed the shared tap/hold/double-tap listener helper.** They wired `click`/`touchend`
  straight to `_exec()`, so a finger-drag that started on a badge still fired `tap_action` on
  release, `hold_action`/`double_tap_action`/`hold_delay` were silently ignored even when
  configured, and badges had no `tabindex`/keyboard support unlike every other tappable element.
  Now routed through `_addZoneListeners()` exactly like zones/icons/labels/gauges/vacuum widgets.
- **`glows[].visible` (the non-template form) was never evaluated.** The docs and the glow YAML box
  label both promise `visible:` support "as on every other element", but `_update()`'s glow loop only
  ever looked at `entity` state/brightness — a glow configured with `visible:{entity:...,state:'on'}`
  stayed visible regardless of that condition. Now mirrors the icon loop's visibility check.
- **Escape/arrow keys stopped working for section panels after HA moved the card in the DOM.**
  `_tmKeyHandler`/`_secKeyHandler` were removed *and nulled* on disconnect, so `connectedCallback`
  never got a chance to re-arm them — unlike every other window/document listener in the file, which
  are removed-but-not-nulled and safely re-added on reconnect. Now these two follow the same pattern.
- **Duplicating an already-duplicated icon/label/gauge/blind/element/zone/glow/vacuum widget could
  produce two elements with the same id.** All eight "Duplicate" handlers did a naive `id+'_2'` with
  no uniqueness check; duplicating an original a second time produced `id_2` twice. Now shared via a
  single `rocDupId()` helper (same approach the section duplicator already used), plus a one-time
  console warning if a duplicate id is ever detected in a loaded config.
- **A badge's "Hide from mini" checkbox had no effect until something else also touched the YAML
  box.** `_collectConfig` applied the checkbox's `nav_mini` write *before* merging the badge's
  freeform YAML box back in, so the merge silently overwrote it. Labels/gauges/blinds already did
  this in the correct order; badges now do too.
- **Dead and stale editor controls.** Nav *Position*'s `auto (rail on wide)` option was a no-op (the
  card always maps `auto` to `top`); the *Auto breakpoint (px)* field wrote a config key
  (`nav.auto_breakpoint`) that the v4 migration deletes and nothing in the render path reads; the
  onboarding and Layout-tab copy still referred to "Interactive preview" / "Test mode" instead of
  the current name, "Edit mode" (unchanged since v5.9.0); the file header comment still said
  `v4.0.0`. All four cleaned up.
- **Docs: a badge `label:` example used a Jinja value that isn't actually rendered as a template.**
  `resolveVal` returns plain `label:` strings verbatim — only `label_template` is subscribed for
  live updates — so the documented example would show the literal `{{ states(...) }} °C` text
  rather than a value. Fixed the two affected examples in `docs/CONFIGURATION.md` to use
  `label_template`.
- **Housekeeping (three small fixes bundled together):**
  the test-mode Save overlay dumped `JSON.stringify` output (since `window.YAML` is never present in
  HA) while telling the user to "paste in YAML editor" — now uses the card's own `_yaml.s()` dumper,
  which always produces real YAML; `_scanUntagged` missed entities that are used only inside a
  declared section tile (it read `t.item.entity`, which is `undefined` for that shape) — now
  resolves the tile the same way rendering does; opening a glow's section panel didn't flash it in
  the live preview like every other element kind — the preview's kind-maps now include `glow`.

No configuration changes in any of these — pure bug fixes, safe to update without touching YAML.

## [6.15.2] - 2026-09-13

### Fix: six independent bugs found during a full bug/UX audit

First of two patch releases following a project-wide bug and editor-UX audit
(`BUG_UX_ANALYSIS_v6.15.1.md`); this one covers the small, self-contained fixes, prioritized so the
two most commonly hit ship first. See docs/releases/RELEASE_NOTES_v6.15.2.md for full details of
each.

- **Cockpit tiles didn't update live unless their entity belonged to the active room.**
  `_render()`'s change-detection set was built from the merged active room only, but sections are
  deliberately cross-room: a tagged element in another room, a `source: auto` tile (no config
  entity at all), and any tile's `progress:` sensor were all invisible to it. A panel left open
  while its content changed elsewhere (or a `progress:` bar, in any room) simply never updated.
  Now every resolved tile's entity/progress/overlay entities are added to the relevant-entity set.
- **The editor silently deleted an element's `portrait:`/`landscape:` per-profile overrides.**
  `_elItem()` built its "everything else" YAML box from an incomplete whitelist that predated the
  v4 `portrait:`/`landscape:` fields, so anything not on that list — including them — was dropped
  the first time the editor re-collected the config for any reason. It now builds that box the
  same way every other item type does: a full clone minus the fields with their own dedicated
  input, so no current or future element key can be silently dropped again.
- **"Save migrated config" threw instead of saving.** The banner's button called a `fire()` that
  only exists inside a different method's closure — clicking it raised a `ReferenceError` and never
  saved anything.
- **Tapping a cockpit panel's own header, body or backdrop could also fire the room's
  `tap_action`.** The `ha-card` click handler's exclusion list didn't know about panel chrome, so
  opening/using/closing a section could double as a tap on the room behind it.
- **An icon with only `hold_action:` (or only `double_tap_action:`) was completely inert.** Both
  the accessibility attributes and the gesture-listener wiring were gated on `tap_action` alone;
  zones already checked all three actions, icons now do too.
- **A hardcoded Czech string leaked into an English-language editor/card.** The empty-section-panel
  placeholder is now in English like the rest of the UI.

No configuration changes in any of these — pure bug fixes, safe to update without touching YAML.

## [6.15.1] - 2026-09-11

### Fix: `glows[]` didn't react to brightness/colour changes on an already-on light

A glow's strength and colour are driven by its light's `brightness` and `rgb_color` /
`color_temp_kelvin` attributes, but the incremental `hass` update only re-ran when an entity's
*state* changed (or when explicitly tracked attributes did) — `glows[]` was never added to that
attribute list. Dimming, re-colouring, or otherwise changing an already-`on` light produced no
visible change until something else forced a full re-render (e.g. moving the glow in edit mode).
Turning the light fully on/off already worked, since that's a state change. Fixed by tracking
`brightness`, `rgb_color`, `color_temp_kelvin` and `color_temp` for every `glows[].entity`. Purely
a bug fix — no configuration change. See docs/releases/RELEASE_NOTES_v6.15.1.md.

## [6.15.0] - 2026-09-10

### `nav_mini: false` — opt a single element out of `nav.live: full`'s mini thumbnail

`nav.live: full` shows a room's whole live state in its own thumbnail — gauges, labels, icons,
badges, blinds, embedded cards, everything, unconditionally. That's the point of `full`, but it
also means one specific element (a cluster of "open section" launcher icons, say) can end up
cramped or cluttered at thumbnail scale with no way to hide just that one thing short of switching
the whole room to `custom` and re-opting everything else back in.

`nav_mini` is now honored in both live tiers, with opposite defaults matching each tier's own
starting point: `custom` stays opt-in (`nav_mini: true` to show an otherwise-hidden element),
while `full` is now opt-out (`nav_mini: false` to hide an otherwise-shown one). The editor's
per-element "Show in mini" checkbox becomes "Hide from mini" once `live: full` is active — same
field, same checkbox, meaning flipped to match the tier. Purely additive: an existing `full` config
with no `nav_mini` fields renders identically to before.

## [6.14.0] - 2026-09-10

### `image_align` — where the photo sits when its box is taller than it needs

`layout.height: fill` (v6.13.0) fixed a cockpit dashboard's card stopping short of the bottom of a
phone screen — but pinning the card taller exposed a second, previously invisible issue: the
`image` region's box is now genuinely tall, and `image_fit: contain`'s letterbox (or `cover`'s
crop) has always centered vertically — a design photo far shorter than its now-tall box ends up
floating in the middle, with the letterbox gap split evenly above AND below it, instead of sitting
right under the nav strip the way it did before the box got taller.

New `image_align: top|center|bottom` (default `center`, unchanged from before). `top` pins the
photo to the top of its box and pushes all the leftover space to the bottom — the natural choice
for a cockpit, since that's the space a bottom-sheet panel opens into anyway. Works the same way
for `cover`'s crop overflow, not just `contain`'s letterbox. Purely additive: `align` is a new
optional 4th argument on the (previously always-centered) stage-positioning helpers, defaulting to
the old centered behaviour. See docs/releases/RELEASE_NOTES_v6.14.0.md.

## [6.13.0] - 2026-09-10

### `layout.height: fill` — pin portrait to full viewport height too

`layout.height: viewport` (the default) has always meant something different per profile:
landscape gets pinned to the real available height (`calc(100svh - header)`), but **portrait
deliberately sizes itself to its own content instead** — by design, since a phone's width is the
real limiting factor and stretching leftover vertical space just makes every region disproportion-
ately tall. That's the right call for a plain photo-and-overlays room card, but it silently fights a
**cockpit dashboard** (`sections:`/panels sliding in from an edge): on a phone, the panel can only
open as tall as the card's own natural content height, leaving unused space below the card and no
real room for a sheet to open into — reported as a section panel stopping short of the bottom of the
screen with a `type: panel` view already in place and the image row already on `1fr`.

New `height: fill` opts portrait *into* the same pin landscape always had — everything else about
it (the `calc(100svh - header)` measurement, `container`/fixed-length override, per-profile grids)
is unchanged. `viewport` keeps its current behaviour on both profiles; this is purely additive. See
docs/releases/RELEASE_NOTES_v6.13.0.md.

## [6.12.2] - 2026-09-09

### Fix: scrolling on touch could accidentally fire a tap_action

On touch, starting a page scroll with a finger resting on a tappable zone/icon/label/gauge/
vacuum_widget/tile still fired that element's `tap_action` on release — `touchmove` only cancelled
the hold timer, it never suppressed the tap itself, so any scroll gesture that began on top of a
tappable element quietly triggered its tap (typically an unwanted `navigate` away from the page).
Fixed by tracking touch travel distance and only counting it as a tap below a small (~10px) jitter
threshold — the same disambiguation a native button uses. No configuration change; this affects
every element type that goes through the shared `_addZoneListeners` handler. See
docs/releases/RELEASE_NOTES_v6.12.2.md.

## [6.12.1] - 2026-09-09

### `icons[].chip` — a frosted-glass circular badge style

A plain `icons:` entry has always rendered as a bare glyph (optionally with a flat-color circle
behind it via `background:`). New `chip: true` renders it instead with the exact same frosted-glass
circular badge look the built-in vacuum status widget already has — a soft outer ring, a blurred
dark glass panel, border and drop shadow — with nothing to tune. Meant for a row of "open this
section" launcher icons that should read as a consistent set of tappable buttons rather than plain
floating glyphs. Purely additive — icons without `chip` are pixel-identical to before. See
docs/releases/RELEASE_NOTES_v6.12.1.md.

## [6.12.0] - 2026-09-09

### Cockpit tiles gain `hold_action` / `double_tap_action`

A cockpit tile only ever wired `tap_action` (a plain click listener) — `hold_action`,
`double_tap_action` and `hold_delay`, long supported on room `zones`/`icons`/`labels`/`gauges`/
`vacuum_widgets` via the shared long-press machinery, were silently ignored on a tile even if
written into its YAML. Tiles now go through the same `_addZoneListeners` handling as everything
else, including the hold-progress ring feedback and the `hold_feedback`/`hold_color` opt-outs. A
tile's quick buttons were hardened at the same time so pressing one never leaks a touch/mouse
event through to the tile's own hold timer. See docs/releases/RELEASE_NOTES_v6.12.0.md.

## [6.11.4] - 2026-09-09

### `state_images` can now match an attribute, not just the entity's own state

An overlay's `state_images` only ever compared against an entity's own `state` — no way to key off
an attribute like a media_player's `app_id`, which is how most cast/Android-TV devices expose their
current app (their own `state` is just playing/paused/idle/off). New optional `attribute:` field on
a `state_images` entry: when set, it's compared against that attribute's value instead of `.state`.
Unset entries keep matching plain state, exactly as before — this is additive, no existing config
changes behavior. See docs/releases/RELEASE_NOTES_v6.11.4.md.

## [6.11.3] - 2026-09-09

### Declared tiles now have a full GUI editor

Section-declared `tiles:` (v6.11.0) could only be authored in YAML — the Sections tab showed them
in a read-only "currently collected" list with no way to add or edit one. Each section now has its
own **Declared tiles** list: *+ Tile*, an ID field, a YAML box for the scalar fields, and the exact
same Image / [Aspect ratio](#) (v6.11.2) / Overlays editor a tagged element's tile gets, plus ▲▼
reorder, Duplicate and Remove — reusing the same composite-keyed image/overlay machinery
(`kind:'dt'`) rather than a parallel implementation. The Aspect ratio field is also now available
on a room-tagged element's tile editor, not just declared tiles. See
docs/releases/RELEASE_NOTES_v6.11.3.md.

## [6.11.2] - 2026-09-09

### Fix: widescreen tile images were cropped by a hardcoded 4:3 stage

An image tile's stage (`.roc-tile-img-stage`) had a hardcoded `aspect-ratio: 4/3`; combined with
`background-size: cover`, a widescreen device photo (a TV, a monitor) got its left/right edges
cropped off to fill the narrower box — not stretched, but visibly missing content. New optional
`tile.image_ratio` overrides the stage's aspect ratio per tile (e.g. `'16/9'`); unset tiles keep
the existing `4/3` default, so nothing already shipped changes. See
docs/releases/RELEASE_NOTES_v6.11.2.md.

## [6.11.1] - 2026-09-09

### Fix: quick buttons on an image tile now lay out in a row

`tile.quick` buttons stack in a vertical side-rail on a plain icon tile, which made sense next to
a small icon circle — but on an image tile (`tile.image` set) that same column read wrong sitting
below a tall photo. Image tiles now lay their `quick` buttons out in a row instead; plain icon
tiles are unchanged. See docs/releases/RELEASE_NOTES_v6.11.1.md.

## [6.11.0] - 2026-09-09

### Declared tiles — a section can own content directly, no room anchor needed

A section can now declare its own `tiles:` inline — the exact same fields a tagged element's
`tile:` block takes (name/entity/icon/value/quick/tap_action/image/overlays), but with no
zones/icons/elements/blinds tag required at all. For content with no natural home on a room's
photo (a TV status summary, a projector-screen remote), inventing a throwaway room icon just to
carry `section:`+`tile:` was backwards. Resolution order is now declared → room-tagged collected →
auto → embedded `card:`. See docs/releases/RELEASE_NOTES_v6.11.0.md.

## [6.10.1] - 2026-09-09

### Fix: section sheet stole the room-swipe gesture

Dragging a slider (e.g. a native HA tile card's cover-position slider, embedded via a section's
`card:`) inside an open cockpit section panel also dragged the room behind it, because the
room-swipe pointerdown listener on `.wrap` didn't know an open `.roc-panel` should own its own
gestures. Fixed — see docs/releases/RELEASE_NOTES_v6.10.1.md.

## [6.10.0] - 2026-09-09

### Cockpit — auto tiles and onboarding

The last cockpit phase (COCKPIT_PLAN.md kap.8): `source: auto` fills a section straight from
`hass.states` by domain, without tagging a single element, and three editor helpers do the typing
for the rest of the setup so a new user doesn't have to invent the YAML from scratch.

```yaml
sections:
  - id: heating
    title: Heating
    icon: mdi:radiator
    source: auto
    domain: climate
```

- A section can now combine all three content sources at once — collected tiles first, then
  `source: auto` tiles for entities not already collected into it, then an embedded `card:` at
  the bottom (the plan's resolution order, kap.4). Previously a `card:` section always ignored any
  collected tiles; it no longer does.
- Auto tiles cover `climate` / `cover` / `media_player` / `vacuum` / `fan` / `light` / `switch`,
  sorted by friendly name, each with a domain default icon. Always icon mode — an auto tile has no
  element to hang a `tile.image` off. Resolved once per render (a room switch, a layout-profile
  flip, …), never on a state tick, same performance rule tile collection already followed.
- Editor — **Content source** gains *Auto* alongside *Collected only* / *Embedded card*, with a
  Domain select.
- Editor onboarding (Sections tab): a **Recipe** select next to *+ Add section* pre-fills a whole
  section for a common case (Appliances, Cleaning, Media, Heating, Covers, Electricity, Weather),
  and a **Find untagged devices** box lists vacuum/climate/cover/media_player entities Home
  Assistant knows about that aren't in any section yet, each with a one-click "add a section for
  these" using the matching recipe.
- Editor onboarding (Rooms & menu tab): while the card is still single-room and the connected Home
  Assistant exposes its area registry (`hass.areas`/`devices`/`entities`), a **Create a room for
  each area** button bootstraps the whole `rooms:` list in one click, with each area's entities
  pre-assigned as icons in a placeholder grid (no photo exists yet to position them against —
  reposition after adding one). Older Home Assistant without the area registry simply never shows
  the button.

No migration — a config with no `source: auto` sections renders exactly as before. See
[`docs/CONFIGURATION.md` → Sections & panels](docs/CONFIGURATION.md#sections--panels-cockpit-tiles)
and [`docs/EDITOR.md`](docs/EDITOR.md#the-five-tabs).

## [6.9.0] - 2026-09-09

### Cockpit — image tiles

The v6.8.0 cockpit panel could only show an animated icon per tile. `tile.image` adds the second
scheme the plan always intended (D3): a tile becomes a tiny, self-contained stage — its own device
photo plus `tile.overlays` that move, using exactly the [`transform:`](docs/CONFIGURATION.md#moving-an-overlay--transform)
engine a room's own `overlays:` already use. Never a nested `room-overlay-card` — a tile is not a
room.

```yaml
zones:
  - id: pracka
    section: appliances
    tile:
      name: Pračka
      image: /local/pracka.webp
      overlays:
        - id: buben
          image: /local/pracka_buben.png
          transform:
            entity: sensor.pracka_stav
            origin: 50% 58%
            spin: { min_duration: 1.2s, max_duration: 3s }
```

- Each tile overlay accepts the same fields a room overlay does (`image`, `transition`,
  `animation`, `conditions.opacity`/`filter`, `state_images`, `transform.map`/`from`–`to`/`spin`),
  with `origin` measured against the tile's own image rather than the room photo — `group` is the
  one field that does not carry over, since a tile has no room-level `groups` of its own to join.
- Per D4, a tile image is never cropped out of the room photo — it is its own asset, exactly like
  any other overlay PNG in this card.
- A tile without `image:` stays in the existing icon+state scheme, unchanged.
- Editor: filling in a tile's new **Image** field reveals an **Overlays** list on that tile, with
  add/remove/reorder — and the exact same per-overlay panel (Image URL,
  Conditions YAML, Transform sub-panel with the states/range/spin mode select) a room's own
  overlay editor already has, just scoped to that one tile.

No migration — a tile without `image:` renders exactly as in v6.8.0. See
[`docs/CONFIGURATION.md` → Image tiles](docs/CONFIGURATION.md#image-tiles) and
[`docs/EDITOR.md`](docs/EDITOR.md#the-five-tabs).

## [6.8.0] - 2026-09-09

### Cockpit — sections & panels

The house view has always been per-room: nothing pulled entities *across* rooms into one place.
`sections:` adds pop-up panels of small status/control tiles — a laundry cockpit, a media panel, a
security overview — opened by tapping any icon and closed by Escape, the backdrop, or a room
switch. Each panel's body is built automatically from whichever elements anywhere in the card
declare `section: <id>`, or, for a fully custom body, from a single embedded card.

```yaml
sections:
  - id: appliances
    title: Appliances
    icon: mdi:washing-machine
    placement: sheet-right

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
      icon_animation: spin
      active_state: run
```

- **Four placements** — `sheet-right`, `sheet-bottom`, `full`, `dialog` — plus `size`, `columns`,
  `subtitle`, an `auto`/`none` badge counting active tiles, a `visible_template`, and an optional
  `backdrop: false` to keep the panel open on an outside tap.
- **Tiles** carry `name`/`entity`/`icon`/`icon_animation`/`state`/`state_class`/`active_state`/
  `value`/`progress`/`quick`/`tap_action`, every field optional and defaulting from the tagged
  element itself. `state`/`value` accept a `{{ }}` template. `quick` puts small service-call
  buttons directly on the tile.
- **`card:`** switches a section to a single embedded card filling the whole panel body (D12:
  embedded, never rendered through).
- **Degrades, never blanks** — an empty section, an unregistered `card:` custom element, and a
  tile whose entity is missing from `hass` each show an explanatory state instead of a blank
  panel.
- New `open-section` / `close-section` tap actions; a new **Sections** tab in the editor
  (add/duplicate/remove/reorder, a live read-only list of what's currently tagged in); a
  **Section** select with a `tile:` YAML box on every zone/icon/element/blind panel.
- `groups` is untouched and unmerged — sections are a separate, additive mechanism for the same
  "tap an icon, see a panel" shape, aimed at cross-room summaries rather than a fixed, hand-placed
  control layout.

No migration — a card without `sections:` renders exactly as before. See
[`docs/CONFIGURATION.md` → Sections & panels](docs/CONFIGURATION.md#sections--panels-cockpit-tiles)
and [`docs/EDITOR.md`](docs/EDITOR.md#the-five-tabs).

## [6.7.1] - 2026-09-08

### Fix: the e2e job was red — the glow geometry test looked for the card in the wrong DOM

No change to the card itself. The Playwright geometry test added in v6.6.0 reached for the card
with `document.querySelector('room-overlay-card')`, but in `tests/harness/ha-shell.html` the card
is mounted **inside `hui-panel-view`'s shadow root** (deliberately — that is what makes the harness
reproduce HA's real edit-mode DOM moves). `querySelector` therefore returned `null` and the test
threw `Cannot read properties of null (reading 'shadowRoot')`, failing the `e2e` job on every push
since v6.6.0 while `smoke` and `hacs` stayed green.

It now uses `window.__harness.card`, the handle the harness exposes and that every other test in
the file already goes through via `geo()`.

## [6.7.0] - 2026-09-08

### Transform engine — an overlay can move, not just fade

Until now an overlay layer could do four things: appear, change opacity, swap its image and take a
CSS filter. Nothing that **moves**. Everything on the card that moves had its own hand-written
renderer — blinds have three, the vacuum icon has its own keyframes, the light glow another set —
so every new moving thing meant new bespoke code.

New `transform:` block on any overlay. It maps an entity onto the layer's CSS transform, in three
modes:

```yaml
overlays:
  - id: door_leaf
    image: /local/door_leaf.png          # just the leaf, no frame
    conditions: { opacity: [{ value: 1 }] }
    transform:
      entity: binary_sensor.front_door
      origin: 22% 55%                    # the hinge, in % of the photo
      perspective: 1100px
      map:
        "off": rotateY(0deg)
        "on": rotateY(-68deg)
```

- **`map`** — one transform per state. `*` catches anything unlisted.
- **`from` / `to`** — a numeric attribute interpolated between two transforms
  (`{value: 0, transform: translateY(0%)}` → `{value: 100, transform: translateY(-92%)}`), which
  covers a garage door, a drawer, an oven flap, a sliding door, a window on a vent latch.
  Interpolation is argument-by-argument and unit-preserving; both sides must list the same
  functions in the same order, and mismatched sides snap at the midpoint rather than emitting a
  nonsense transform.
- **`spin`** — the value drives the *speed*: `min_duration` at full scale, `max_duration` just
  above zero, `axis: z|x|y`, `reverse`. A fan's `percentage` becomes its rotation rate. Stops at
  `off`, `unavailable` or 0 %; a plain switch spins at `min_duration`.

Details worth knowing:

- **`origin` is in % of the photo, not of the PNG's visible pixels.** An overlay layer covers the
  whole stage, so `origin: 22% 55%` means "the hinge is at that point on the room photo".
- **`perspective:`** is prepended to the transform, so `rotateY` reads as a door swinging into the
  room instead of a horizontal squash.
- Only a **`spin`** block claims the overlay's `animation:` slot; `map` and `range` modes leave an
  existing `pulse`/`blink` running.
- The layer's transition list now includes `transform` (default `0.8s ease`), so state changes ease
  instead of jumping.

Editor: a **Transform — make this layer move** panel inside every overlay, with a mode select that
reveals only the relevant fields, repeatable state → transform rows, and fields for entity,
attribute, origin, transition and perspective.

No migration: an overlay without a `transform:` block renders exactly as before.

## [6.6.1] - 2026-09-08

### Light glow: colour picker, intensity slider, and resize handles in Edit mode

Follow-up to v6.6.0 from using it on a real room photo. No new config keys and no migration — this
is the editing surface for what v6.6.0 already renders.

- **Colour picker.** A native `<input type="color">` sits beside the colour field. The text field
  stays the source of truth, so `auto`, `2700K` and `255,180,110` keep working — the picker only
  writes a hex into it. Dragging inside the picker previews live (debounced), releasing commits, and
  an **Auto** button hands the colour back to the light. A non-hex value resolves to its real colour
  in the swatch (`2700K` shows warm, not black).
- **Intensity slider** paired with the number field, the same pattern as the filter-value sliders.
- **`min_brightness`, `animation_speed`, `anchor` and `transition` are real fields now** instead of
  YAML-box keys; only `fallback_color`, `border_radius`, visibility, fade/slide and the per-profile
  overrides are left in the box.
- **Edit mode: a chrome box per glow** — a dashed outline labelled with the glow's id that you drag
  onto the lamp, with round **resize handles** once selected: one for a circle (which keeps it round
  through `aspect-ratio`), width / height / corner for an ellipse or wash. Because `top`/`left` is
  the centre, a handle drag grows the glow symmetrically on both sides.

  The handles deliberately are **not** children of the glow. They would inherit its state-driven
  opacity — 25 % when the light is off, i.e. barely visible — and be `screen`-blended into the photo
  along with it. The chrome is a plain unblended sibling that mirrors the glow's geometry, and the
  drag/resize callbacks sync the real glow layer's style live so the light follows the box without
  waiting for a config round-trip.

- **Geometry is now plain `%` of the stage** rather than percentages pre-resolved to px against the
  card width. A circle sets `width` and derives its height from `aspect-ratio: 1` — a `%` height is
  measured against the stage *height* and would turn every circle into an ellipse on a non-square
  card. This is what lets the resize handles read and write the same units the config stores, and it
  drops the per-resize recalculation the previous approach needed.

## [6.6.0] - 2026-09-08

### Light glow — the lamps in the photo actually light up

Until now a light could only change the *whole* picture: `filter_conditions` and
`brightness_model` dim or lift the entire base image, and anything more local meant preparing a
transparent PNG per lamp and switching it with an overlay condition. Neither shows what a lit lamp
really does to a room photo — a pool of light around itself, in its own colour.

New top-level `glows:` list. Each entry is a soft light-spill layer blended onto the photo with
`mix-blend-mode: screen`:

```yaml
glows:
  - id: reading_lamp
    entity: light.bedroom_lamp
    top: 42%            # the CENTRE of the glow
    left: 18%
    size: 26%
    intensity: 0.75
    falloff: soft
    color: auto         # follows the light's rgb_color / colour temperature
```

- **Colour follows the light**: `rgb_color` first, then `color_temp_kelvin` (or legacy mired
  `color_temp`), falling back to a warm bulb — so a plain `switch` glows warm. A fixed
  `color:` (`#ffb46e`, `255,180,110`, `2700K`) overrides it.
- **Strength follows brightness**: opacity is `intensity × brightness / 255`, with an optional
  `min_brightness` floor. Lights without a brightness attribute use the full `intensity`.
- **Three shapes**: `circle` (lamp), `ellipse` (LED strip, window, TV), and `wash` — a directional
  spill anchored on the edge the light comes *from* (`angle`, default `180deg` = downward), which
  fades on every side rather than ending in the straight seams a plain linear gradient would leave.
- **`animation: flicker | pulse`** for candles, fireplaces and bias lighting. The animation runs on
  an inner element so it multiplies with the state-driven opacity instead of overriding it.
- **`top`/`left` is the centre**, not the corner (`anchor: corner` to opt out) — a lamp is a point,
  so you drag the glow onto it. Dragging, arrow-key nudging and snapping work exactly as on icons
  and labels because the centring is a `transform`, invisible to the position maths.
- **`z_index: 2`** by default: above the photo, below overlay PNGs, so a foreground curtain still
  covers the light. Raise it to let the light spill over them.
- Editor: a new **Light glow** section in the Elements tab with a live falloff preview, entity
  datalist, shape/falloff/blend/animation selects and a colour swatch. In Edit mode every glow
  stays visible (minimum 25 % opacity) and outlined even when its light is off, so it can be placed
  at any time of day.

Deliberately **no `filter: blur()`** anywhere in this feature — the soft edge is made from gradient
stops alone. Stacking a `filter` over a blended layer is the compositing combination behind the
v6.5.1 vacuum-widget repaint bug on tablet WebViews, and there is no reason to invite it back into
a layer that covers the whole photo.

Verified in real Chromium as well as jsdom: a Playwright geometry test asserts the computed
`mix-blend-mode`, the circle's derived height, the centre anchoring in real pixels, that no
`filter` is present on either element, and that the glow shares the photo's stacking context (it
would silently stop blending otherwise).

No migration and no behaviour change for existing configs — a card without `glows:` renders
exactly as before.

## [6.5.5] - 2026-08-30

### Vacuum widget: distinct motion for "wet" and "both", not just colour

Following up on v6.5.4's dry-state fix: "wet" (mopping) had no icon motion at all, just a static
blue disc plus a ripple-ring border, and "both" (vacuuming and mopping at once) had its disc-colour
pulse but a static icon — user asked for the three states (dry / wet / both) to be clearly
distinguishable at a glance, not just by colour.

- **wet**: the icon now does a slow, smooth side-to-side glide (`roc-vac-mop`, 1.8s, no rotation) —
  a deliberately different motion signature from dry's brisker wobble-scoot, reading as *mopping*
  rather than *driving*. The existing ripple-ring cue on the disc is unchanged.
- **both**: the icon now animates too (`roc-vac-duo-icon`, 2.4s), timed to the same amber/blue cycle
  as the disc: it does the dry-style wobble during the amber phase and the wet-style glide during
  the blue phase, so "both" visibly reads as dry-motion-then-wet-motion rather than a static third
  state.
- Verified the same way as v6.5.3/v6.5.4: a real headless-Chromium render of the actual production
  CSS, with each element's Web Animations API paused and sampled across a full cycle to check the
  motion (not just the keyframe CSS) before shipping.

No config changes — animation-only, same as v6.5.4.

## [6.5.4] - 2026-08-30

### Vacuum widget: better motion cues for "dry" and "both" states

Feedback on the v6.5.3 icon: the full 360° spin used for the "actively vacuuming" (dry) state
suited the old, roughly circular mdi glyph, but on the new (non-circular) traced icon a full spin
passes through an odd "coin-edge" look mid-rotation. Separately, the "both" state (vacuuming and
mopping at once) used a static half-amber/half-blue split disc that wasn't easy to read as "both"
at this widget's small size.

- **dry**: replaced the spin with a quick side-to-side scoot — a small `translateX` + slight
  rotation wobble (`roc-vac-drive`, 1.1s) — reading as *driving around* rather than *spinning in
  place*, which fits a robot vacuum's actual motion better.
- **both**: replaced the static conic-gradient split with an alternating amber/blue pulse
  (`roc-vac-duo`, 2.4s: hold amber, quick crossfade, hold blue, quick crossfade back) on the disc
  itself, so "both dry and wet are happening" reads clearly as a color the eye can follow instead of
  a subtle static split. Dropped the separate icon-opacity pulse that no longer added anything once
  the disc itself was animating.
- Verified with the same real-Chromium screenshot approach as v6.5.3 (actual widget CSS, paused
  Web Animations API to sample specific points in each cycle) rather than eyeballing the CSS alone.

No config changes — this is animation-only.

## [6.5.3] - 2026-08-30

### Vacuum widget: a purpose-built default icon instead of `mdi:robot-vacuum`

The stock `mdi:robot-vacuum` glyph reads as an odd, hard-to-parse blob at this widget's small
on-screen size and doesn't look like a vacuum. Unless `icon:` is set, the widget now draws a small
built-in top-down pictogram instead: a round body, a camera/lidar bump, a cliff-sensor slot, and a
couple of short cleaning-line marks either side, traced directly from a real robot-vacuum icon
supplied for this — not a hand-drawn approximation, and not a generic Material Design Icon.

- New `vwIconHtml()` renders this as an inline `<svg class="vw-icon">` (its path data traced with
  `potrace` from the reference artwork, cropped to just the vacuum illustration so it doesn't
  duplicate the widget's own circular badge) when `icon:` is unset; set `icon:` to any `mdi:...`
  name (as before) to keep using a Material Design Icon via `<ha-icon>` instead — both now share a
  `.vw-icon` class so the existing per-state animations (spin while vacuuming, pulse for a combined
  vac+mop job, blink on error) apply the same way regardless of which one is showing.
- No config schema change and no migration needed — this only changes what renders when `icon:` is
  absent. Existing configs with an explicit `icon:` are unaffected.
- Editor: the Icon field is now clearly optional ("leave blank for the built-in vacuum icon"), and
  its preview swatch only appears once you've actually typed a custom icon.

## [6.5.2] - 2026-08-30

### Vacuum widget: "Quick position" — fixed corner/edge/centre buttons as a drag alternative

The v6.5.1 CSS fix for the "widget disappears while dragging in edit mode" report did not
resolve it in practice, so rather than continue chasing the browser-compositing theory, this
adds a way to position the widget that never touches the drag/relay code path at all.

- Each vacuum widget's editor panel now has a 3×3 grid of **Quick position** buttons: the four
  corners, the four edge midpoints, and centre. Clicking one sets Top/Left to a fixed value
  (small pixel margin for edges, `calc()` centring for the middle row/column) based on the
  widget's current Size, and applies it through the same plain collect → render → fire cycle
  used by every other editor field — no `roc-pos-update` relay, no live preview remount, so it
  is unaffected by the drag issue however that turns out to be caused.
- This does not replace dragging (still there, still useful for fine positioning when it works
  on your setup) — it is a reliable fallback for the common case of "just put it in a corner".
- No config schema change: it only ever writes plain `top`/`left` strings, same as typing into
  those fields by hand.

The underlying drag-disappears-until-remount behaviour from the v6.5.1 report is still
unresolved and not otherwise investigated further in this release — if it keeps happening,
Quick position (or typing Top/Left directly) is the recommended way to place this widget for
now.

## [6.5.1] - 2026-08-30

### Fix: vacuum widget could disappear while dragging it in edit mode

Reported symptom: dragging the vacuum status widget while the card editor's Interactive preview
(test mode) was open made the widget vanish; it only came back after toggling test mode off, on,
and off again — i.e. after a full re-mount of the card.

Root cause is almost certainly a browser GPU-compositing issue, not a logic bug: `.vw-bg::before`
uses `backdrop-filter: blur(...)`, and its ancestor `.vw` also had `filter: drop-shadow(...)`.
Stacking `backdrop-filter` under an ancestor `filter` is a known problematic combination for some
browser engines' compositing — a JS-driven position change can leave the backdrop-filtered layer
un-repainted until something forces a new compositing pass (which is exactly what toggling test
mode does, by re-mounting the element). This would be most visible on constrained/embedded browser
engines such as the WebView used by tablet-mounted Home Assistant dashboards.

Applied fix:
- Removed `filter: drop-shadow(...)` from `.vw`; its depth shadow is now `box-shadow` on `.vw-bg`
  instead (`box-shadow` does not interact with `backdrop-filter` compositing the same way).
- Added `transform: translateZ(0)` to `.vw` and to `.vw-bg::before` to force both onto their own,
  stable compositing layer — the same technique this codebase already uses on `.layer.base`.
- No visual change is intended; every per-state glow (`vw-dry`/`vw-wet`/`vw-both`/`vw-active`/
  `vw-error`) keeps its color and glow, just combined with the depth shadow via `box-shadow` instead
  of `filter`.

Verified: reproduced the exact drag → relay → preview-remount code path directly (not just via the
automated test suite) and confirmed no JS/DOM-level bug in the position-update logic itself — the
new preview instance always receives and renders the correct position. I could not reproduce the
disappearing behaviour itself outside a real browser (headless test DOM does not paint or composite
CSS), so this fix is based on a well-known class of browser rendering bug that matches the reported
symptoms, not a directly confirmed root cause. Please test on your actual dashboard/tablet and report
back if the widget still disappears while dragging.

## [6.5.0] - 2026-08-30

### GUI editor: "🌐 Global (all rooms)" — edit the shared top-level defaults directly

For a card using its own multi-room `rooms:` feature, every element type (`icons`, `badges`,
`labels`, `gauges`, `vacuum_widgets`, `zones`, `blinds`, `elements`, `groups`, …) already supported a
top-level default shared across rooms unless a room overrides it — but the editor's Room picker only
ever listed actual rooms, so there was no way to reach that shared default through the GUI at all;
editing while any room was selected always wrote into that room's own override, never the shared one.

- The header's Room selector now has a **🌐 Global (all rooms)** option above the room list. Selecting
  it switches every panel — including "Vacuum status widgets" — to editing the top-level, shared
  arrays instead of one room's override.
- The Interactive preview (`test_mode`) works the same way while Global is selected: it shows the
  currently-selected room's photo but with that room's own ROOM_KEYS overrides hidden, so what you see
  (and can drag-to-position) is genuinely the shared default, not whatever that room happens to
  override it with.
- Fixed a real correctness risk found while building this: naively hiding a room's overrides for the
  preview and then relaying a drag's resulting config straight back would have silently wiped that
  room's real config on every drag. The relay now restores the room's actual data and only takes the
  top-level change from the drag.

No config or behaviour change for single-room cards, or for anyone who doesn't open the Global option.

### `vacuum_widgets` per-room vs. global — a heads-up

If you added a vacuum widget through the 6.4.0 editor panel while a specific room was selected, that
room now has its *own* `vacuum_widgets` entry, which fully replaces (not merges with) the shared
top-level one for that room. Check for a stray, empty-looking override in that room if its widget
looks different from every other room's — see the updated vacuum-widget docs for details.

## [6.4.1] - 2026-08-30

### `vacuums` gets its own entity-row list in the editor panel

Follow-up to 6.4.0's editor panel: `vacuums` was still edited as YAML text inside the panel's YAML
box. It's now a dedicated repeatable list — one entity row (with the usual entity autocomplete) per
vacuum, plus a "+ Entity" button, matching the row-list pattern a label's colour-gradient stops
already use. `tap_action`/`hold_action`/`double_tap_action`/`visible`/`fade`/`slide`/per-profile
overrides remain in the panel's YAML box.

Also documented how "global vs. per-room" actually maps onto the GUI editor: a shared top-level
default is a real, editable thing only when one card manages multiple rooms via its own `rooms:`
list; with separate per-room card instances (one YAML block per room, each its own card) there is no
GUI field that can span across them — each card's panel edits only that card's own config.

## [6.4.0] - 2026-08-30

### `vacuum_widgets` GUI editor panel + drag-to-position

`vacuum_widgets` gets a proper editor panel, closing the last gap between it and the other visual
primitives (`icons`/`badges`/`gauges`/`labels`):

- New "Vacuum status widgets" section in the editor's Elements tab, with fields for id, icon
  (with live preview), size, z-index, top/left, and group.
- With the editor's Interactive preview (`test_mode`) on, the widget can be dragged directly on the
  room image to place it anywhere — including any corner — the same way icons/labels/zones already
  work; the panel's Top/Left fields update to match.
- Add / duplicate / remove / reorder (▲▼) buttons, matching every other element list.
- `vacuums`, `tap_action`, `hold_action`, `double_tap_action`, `visible`, `fade`/`slide` and the
  per-profile `portrait:`/`landscape:` overrides (added in 6.3.0) are edited as one YAML block
  inside the panel — that combination doesn't reduce to a clean form the way a handful of scalar
  fields does, and the project's HA-power-user audience is already comfortable with the YAML side.
- Fixed a latent bug found while wiring this up: the editor's `setConfig()` fast-path (which skips
  a full re-render when nothing "elementful" changed) never counted `vacuum_widgets` — an external
  YAML edit that only added/removed a vacuum widget could leave the open panel showing a stale
  count/list until some other array also changed size.

No behaviour change for existing YAML-only configs — this is purely an additive editor surface.

## [6.3.0] - 2026-08-30

### Redesigned `vacuum_widgets` look, and per-profile sizing

The widget was a flat filled circle, sized with a single fixed pixel value — too small on phones,
and visually flat next to the room photo. Two changes:

- **Per-profile overrides.** `vacuum_widgets` entries now go through the same `tApply()` mechanism
  as `icons`/`labels`/`zones`, so `top`/`left`/`size` (or any other field) can be overridden per
  layout profile (`portrait`/`landscape`, legacy `mobile`/`desktop`). This is the direct fix for the
  widget reading too small on a phone: give it a bigger `size` (and adjusted position) under a
  `portrait:` block without needing a second widget or a global size bump that then oversizes it on
  desktop.
- **New visual treatment.** The widget is now a frosted-glass disc — blurred glass centre, a thin
  coloured accent ring for the active state (instead of a full solid fill), a drop shadow for depth
  against the room photo, and a `:active` press-scale for tap feedback — matching the frosted-glass
  chip look and hold-indicator depth-shadow already used elsewhere in this card (`badges`,
  `roc-hold`). The "both" (simultaneous dry+wet) state is now a split amber/blue ring rather than a
  split-fill background. Default `size` is bumped from `32px` to `44px`.
- `size` now also accepts a `%` value (resolved against card width), same as `icons`/`labels`, and
  responds live to card width changes without a full re-render.

No config keys were renamed or removed — existing `vacuum_widgets` entries keep working unchanged
and simply render with the new look at the new default size.

## [6.2.1] - 2026-08-30

### Fix: `vacuum_widgets` rest state was nearly invisible over a photo

The at-rest look ("nobody's cleaning") only dimmed the icon itself
(`opacity:.6`) and never gave the widget its own background — it fell
through to the shared `.vw-bg` base rule, a barely-there
`rgba(255,255,255,0.14)` tint. A white icon at reduced opacity on a
near-transparent white circle, sitting over an arbitrary room photo,
reads as a faint ghost rather than a dimmed vacuum icon — confirmed live
against a real room background.

Rest now gets its own dark chip (`rgba(0,0,0,0.5)`), matching the
`.badge{background:rgba(0,0,0,0.6)}` convention already used elsewhere in
the card for exactly this reason (legible over any photo), with the icon
backed off to `.75` opacity instead of `.6` so the glyph stays
recognisable while still reading as calmer than an active state.

## [6.2.0] - 2026-08-30

### New `vacuum_widgets` — a compact, cross-room vacuum status badge (informational only, not a controller)

Requested use case: a single glance-level indicator for a multi-vacuum home, reusable across every
room via `ROOM_KEYS`'s existing global-default/per-room-override merge (top-level `vacuum_widgets`
applies to all rooms; a room's own `vacuum_widgets` key replaces it just for that room — same
mechanism `badges`/`icons`/`gauges` already use, nothing new to learn). It deliberately does **not**
control anything — tap only fires a normal `tap_action` (typically `navigate` to wherever the
user's real vacuum dashboard lives); start/stop/dock actions are out of scope on purpose.

**Config:**

```yaml
vacuum_widgets:
  - id: vac_status
    top: '90%'
    left: '4%'
    size: 32px                     # optional, default 32px
    icon: mdi:robot-vacuum          # optional, default mdi:robot-vacuum
    tap_action:
      action: navigate
      navigation_path: /dashboard-various/vacuum
    vacuums:
      - entity: sensor.s6_kitchen_status
      - entity: sensor.s7_maxv_status
      - entity: sensor.s8_maxv_ultra_status
```

Each item under `vacuums` needs a status **sensor** entity (`device_class: enum`, the
`sensor.*_status` kind some Roborock/Xiaomi integrations expose) — not the `vacuum.*` domain entity
and not a `select.*_cleaning_mode` helper. The `select` was tried first and rejected: it reflects a
*configured* mode, not what's happening right now, and its `custom`/`smart_mode` values are
meaningless without knowing the user's own routine. The status sensor's real-time enum is both
simpler (one entity per robot, no per-robot special-casing) and actually correct.

**States.** Each configured vacuum's status string is classified into one of six categories, then
combined across every vacuum in the list into a single result for the icon:

- **rest** — `idle`, `charging`, `charging_complete`, `charger_disconnected`, `device_offline`,
  `locked`, `shutting_down`, `unavailable`, `unknown`. Dim icon, no animation, no count badge.
- **error** — `error`, `charging_problem`. Overrides every other state (red, blinking) — this is the
  one thing worth interrupting the glance for.
- **dry** — actively vacuuming the floor right now (`cleaning`, `segment_cleaning`,
  `zoned_cleaning`, `spot_cleaning`). Amber background, spinning icon.
- **wet** — actively mopping the floor right now (`segment_mopping`, `zoned_mopping`,
  `robot_status_mopping`). Blue background, expanding ripple ring.
- **both** — a combined vacuum+mop job. Covers two situations the same way: one robot running
  `clean_mop_cleaning`/`clean_mop_mopping`/`segment_clean_mop_*`/`zoned_clean_mop_*` (the sub-state
  just says which phase it's in *right now* — the job as a whole does both), or two different
  robots doing dry and wet at the same moment. Both read as "dry and wet cleaning is happening in my
  home right now", which is the useful fact — the icon shows a split amber/blue background rather
  than trying to enumerate which robot is doing what.
- **active** — something's happening with no confident dry/wet claim: starting, returning to dock,
  manual/remote-control driving, paused, mapping, patrolling, and — deliberately — the mop's own
  dock-side maintenance (`washing_the_mop`, `attaching_the_mop`, `air_drying_stopping`,
  `back_to_dock_washing_duster`, …). A robot laundering its own mop pad at the dock is not mopping
  the user's floor, so it does *not* light up as "wet" — that would misreport "still cleaning" well
  after cleaning actually finished.

An unrecognised future status string falls through to **active**, not **rest** — a false "something's
happening" is a far safer failure mode than silently hiding real activity behind "all clear".

When 2 or more configured vacuums are active at once (any category except rest), a small numeral
badge appears in the icon's corner — deliberately just a count, not one icon per robot, to keep the
whole thing compact.

**Excluded from nav thumbnails.** Unlike every other visual primitive (`badges`, `icons`, `gauges`,
…), `vacuum_widgets` never renders inside a `nav.live: full`/`custom` mini thumbnail instance, with
no opt-in to turn it back on. Reasoning: it aggregates *multiple* vacuums into one glance-level icon
by design — that doesn't reduce sensibly to thumbnail scale the way a single-entity badge does, and
duplicating a whole-home indicator into every room's mini-preview would just be noise.

**Not yet in the GUI editor** — this ships as a YAML-only option for now (same posture that other
now-editor-backed features, like `blinds[].control`, originally shipped with). `roomMerge`/the
single-room→multi-room migration already treat it as a normal `ROOM_KEYS` entry, and the editor's
`config-changed` save round-trips the whole config object, so a `vacuum_widgets` block written by
hand survives opening and saving the visual editor untouched — it just has no dedicated panel to
edit it with yet.

## [6.1.0] - 2026-08-19

### `day_night` blind — the striped pattern's phase is now calibratable, and the reserve no longer shifts it

Reported live: with a real zebra blind (17 band pairs) that keeps an un-retracted reserve at its
motor's fully-open limit, the striped overlay had "a shift overall" and could not be synced at any
`top_offset` value.

**Root cause.** The phase of the scrolling gradient layer was computed from `pct` *after*
`rocApplyTopOffset` had floored it, so the reserve slid the entire phase curve sideways. With 17
pairs and `top_offset: 7.6` the fully-open residual already sat at **0.646 of a period — 71 %
overlap — instead of 0 %**, and every position downstream inherited that offset. The reserve
changes how much of the window is *covered*; it says nothing about where the fabric's own printed
pattern sits, so it never belonged in the phase term. On top of that the sweep rate was hard-coded
to `slat_count/2`, a number with no physical meaning: how many times a real zebra sweeps
see-through → blackout → see-through across its travel depends on tube diameter, fabric thickness
and band pitch, not on how many bands happen to be visible when closed.

**Fix.** New pure helper `rocDayNightShift(raw, start, turns, snap)` returns the front layer's
offset in pattern periods, driven by `raw` — the min/max-normalized position *before* `top_offset`.
Three new optional per-blind keys expose it:

- **`shift_turns`** — how many times the overlap sweeps see-through → blackout → see-through across
  the full travel. Defaults to `slat_count/2`, i.e. the pre-6.1.0 rate, so nothing changes for
  blinds that never set `top_offset`.
- **`shift_start`** — phase in periods (0–1) at fully open, for lining the leftover reserve up with
  what the real blind shows at 0 %.
- **`shift_snap`** (default `true`) — nudges `shift_turns` so fully closed lands exactly on
  anti-phase. This replaces the old `pct>=1` special case, which forced the same blackout but as a
  visible jump inside the last percent; the curve is now continuous all the way to closed.

**`shift_legacy: true`** restores the pre-6.1.0 formula bit-for-bit (phase from the corrected `pct`,
including the `pct>=1` snap) for anyone who had tuned around the old behaviour.

All four keys are in the GUI editor's blind panel behind `blind_type: day_night`, so the two
measurements can be dialled in against the live Edit-mode preview instead of by YAML round-trips.
Defaults stay out of the saved config.

**Verification.** 19 new smoke tests for `rocDayNightShift` (endpoints, linearity, clamping, the
snap's blackout guarantee and its composition with a non-zero `shift_start`) plus
`blindToGaugeConfig` passthrough. 14 new render tests, including the editor round-trip and two that
pin the `shift_legacy` numbers to the exact pre-6.1.0 values. Because jsdom has no layout engine,
those render tests mock `offsetHeight` on the gauge element and compare `background-position-y`
numerically. Additionally live-verified in real Chromium against a mounted card: at fully open the
new path reads offset `0.00` / overlap `0.000` where the legacy path reads `12.81px` / `0.708`, and
both reach a full blackout when closed.

This unparks the narrow phase question from `ROADMAP.md` — the broader "does the two-layer look
match real zebra optics" question stays parked.

## [6.0.0] - 2026-08-08

### Documentation overhaul + editor UX rebuild milestone

**README split into a landing page + two focused docs.** The README had grown to ~860 lines,
most of it the configuration reference and the editor walkthrough — useful, but it buried the
pitch, install steps and quick start under a wall of YAML examples. It's now a short landing page
(pitch, feature table, screenshots, install, quick start, links out) plus:

- **[`docs/CONFIGURATION.md`](docs/CONFIGURATION.md)** — the full YAML reference: every top-level
  key, the layout engine, conditions, filters, overlays, gauges, blinds & cover control, zones,
  badges, icons/labels, embedded cards, companion cards, light controls, camera/weather, template
  visibility, groups, multi-room, and the complete example. Moved verbatim from the README, not
  rewritten — no behaviour or documented-key changes.
- **[`docs/EDITOR.md`](docs/EDITOR.md)** — the GUI editor tab by tab (Image / Elements / Layout /
  Rooms & menu), Edit mode in full, and a new summary section rolling up what the editor UX
  rebuild (below) actually changed and why.

`LAYOUT.md` and `PRESETS.md` are unchanged and now cross-linked from both new docs.

**Live screenshots, captured against this release.** The old `editor.png` showed a `v1.15.2`
editor with a "Responsive" tab and mobile/tablet/desktop breakpoint fields — none of which exist
any more (superseded by the v4.0.0 layout engine and the v5.9.x editor rebuild). Seven new
screenshots were captured directly against a live `v6.0.0` install: the Image tab (replaces
`editor.png` in the README), the Elements tab overview, the Layout tab and its live region
preview, the Rooms & menu "Live thumbnails" (`nav.live`) setting, and the Cover control and Light
controls panels — the latter two now sit next to their matching YAML in
`docs/CONFIGURATION.md` instead of only existing as abstract examples.

**Marks the editor GUI/UX revalidation as done.** v5.9.0–v5.10.1 shipped four changes from the
`EDITOR_UX_REVALIDATION.md` review, discussed and decided incrementally rather than implemented
wholesale: the header's *Test mode* + *Drag-edit preview* merged into one **Edit mode** toggle
(v5.9.0); the **Layout tab** gained Portrait/Landscape sub-tabs with a live mini grid preview,
plus a real fix so Layout edits reach the mounted Edit-mode preview card (v5.9.11); the **Rooms &
menu tab** split into four accordions matching the Elements tab's pattern (v5.9.13); and the dead
`dock_side` blind-editor control, found by the code audit, was removed (v5.10.1). Two proposals
from the same review were explicitly rejected after discussion — reordering Elements sections by
intent (alphabetical-with-icons stays) and a per-section text filter (low value at typical room
sizes). Full history in `ROADMAP.md` and `EDITOR_UX_REVALIDATION.md`.

### Roadmap re-scope

`ROADMAP.md` had reserved v6.0.0 for the HACS default-repository submission milestone (decided
2026-08-05), with the version bump meant to land only after a `hacs/default` PR is accepted. That
plan changed today: v6.0.0 now marks this documentation overhaul instead, and the HACS submission
becomes its own later milestone with a version number chosen at that time — so v6.0.0 isn't
reserved-then-reused, it just means something different than originally planned. `ROADMAP.md`
updated to reflect this and to correct its stale "current release" line (it still said v5.4.0).

### Not done

No code, config keys, or behaviour changed in this release — documentation and versioning only.
`ROC_VERSION` and `package.json` bumped to match.

## [5.10.1] - 2026-08-08

### Editor honesty & repo tidy-up (closes the code audit)

**The "Dock side" select did nothing — removed.** The blind editor offered a left/right dropdown that wrote `control.dock_side`; `coverControlNorm()` turned it into a `side` field that **nothing ever read**. It could not have worked: a docked cover control is `flex:1 1 0` and therefore *fills* its `cover` grid region, so there is no free space to align it within — the side comes entirely from where the `cover` region sits in the Layout tab, per profile. (The README already said exactly that, one bullet below the line documenting `dock_side`.) Removed rather than reimplemented: a knob that cannot affect anything is worse than no knob, because it sends you hunting for a layout bug that isn't there. **No visual impact** — it never had an effect. An existing `dock_side:` key is ignored exactly as before and is dropped the next time the blind is saved from the editor. README corrected; historical CHANGELOG entries left as-is.

**Editor escaping unified with the card's.** The editor carried its own escaping helper that differed from `escA()` in two ways, both bugs: it did not escape `'` (harmless today — all 136 call sites were checked and every one lands in a double-quoted attribute or a text node — but a trap for the next single-quoted attribute anyone adds), and it used `String(s)` rather than `String(s ?? '')`, so an unset field rendered the literal text `undefined` (or `null`) into its input box. `_e()` now delegates to `escA()`; verified beforehand that the editor uses no inline `on*` handlers, so escaping apostrophes can't break anything.

**Housekeeping.** 54 `RELEASE_NOTES_v*.md` files moved from the repo root to `docs/releases/` — they were crowding out the documents people actually open (README, LAYOUT, PRESETS, ROADMAP). Moved with `git mv`, so `git log --follow` still works on each; `CHANGELOG.md` stays the canonical history. Stale `test-results/` artifacts deleted — they recorded six "failures" that were only ever a missing Chromium install in a sandbox, and made the suite look broken at a glance.

### Testing

8 new assertions in `tests/lifecycle.test.js` (43 total). Four of them fail against v5.10.0 — they reproduce the bugs rather than just describing the fixes; the other four are regression nets around nullish rendering. Also covered: a legacy `dock_side:` key in an existing config still loads and saves without error. Full suite green against both the source and the minified bundle.

### Not done: the structural refactor

Step 4 of `CODE_ANALYSIS_v5.9.13.md` (splitting the file into `src/`) is **dropped**, and the report's recommendation there was wrong on two counts. It claimed the split would make the pure helpers unit-testable — they already are, via `smoke.test.js` loading the file with `vm.runInContext` and exercising them off the sandbox global (100+ assertions). And `src/` already existed once as TypeScript + rollup, drifted out of sync with the shipped JS, and was deliberately removed in v1.3.0 with the note that `room-overlay-card.js` is now the single source of truth; re-splitting would recreate precisely that failure mode. The editor's real problem — 101 fields described three times across `_render`/`_collectConfig`/`_listen`, 1633 lines — is genuine but currently *correct*: an audit of all 101 ids found no dead or drifted controls. Future maintenance risk, not a present defect; better as a deliberate incremental project than on refactor momentum.

## [5.10.0] - 2026-08-08

### Minified release build (step 3 of the code audit)

The release asset is now minified: **413.8 → 284.8 KB raw, 110.1 → 69.8 KB gzipped (−36.5 %)**, on a file every dashboard load pulls. The repo keeps the readable source — only the published artifact is compressed, so manual installs from the repo and HACS installs from the release differ in size but not behaviour.

`build.js` runs terser with **property mangling explicitly off**, which is the one setting that must never change: mangling properties would rename `setConfig`, `hass`, `getCardSize` and break every HA integration point at once. Class and function names are manglable — custom elements register by string and nothing reads `constructor.name`. `--check` fails the build if the output is truncated, not smaller than the source, or missing the version string / element registrations.

`npm run build:verify` runs all three test tiers **against the minified bundle**. The tiers already accepted a path argument, so this cost nothing to add — and it's the check that matters, since the bundle is what users install. Source and bundle produce byte-for-byte identical pass/fail output across all 213 assertions. Two tests had to change: the version checks in `smoke.test.js` and `render.test.js` matched `const ROC_VERSION='…'` in the source text, which doesn't survive minification; both now read the version at runtime from the `customCards` registration.

The release workflow builds before uploading and then **downloads the asset back and byte-compares it** against the freshly built file, instead of only checking that an asset with the right name exists. v4.6.2 shipped an asset-less release after a transient GitHub 503 and failed in HACS with "unknown error" — an asset with wrong or truncated contents would fail just as opaquely, and name-only verification wouldn't catch it. The sourcemap ships as a second asset. CI builds and verifies on every push, so a terser setting that silently breaks the card fails the PR.

### Hot-path performance (step 2 of the code audit)

Pure optimisation — no new features, no config changes, no visible behaviour change. Measured against v5.9.14 on a 3-room config (6 overlays + 5 zones + 8 icons + 8 labels + 4 gauges per room): **300× `_update()` went from 234 ms / 2 400 `querySelector` / 300 `offsetWidth` to 148 ms / 0 / 0 (−37 % time)**, and a **60-frame resize drag from 32 ms / 480 `querySelector` / 120 `offsetWidth` to 1.3 ms / 0 / 60 (−96 % time)**. jsdom timings aren't browser timings — the percentages are the signal, the DOM-op counts are exact.

**`_update()` no longer touches the DOM to find nodes.** Each icon's inner `<ha-icon>` was re-queried every tick — 20 icons = 20 `querySelector` calls per state change, for a node that cannot change between renders. Now cached at render time in `_icoIconEls`, the same pattern badges already used for `_biconEls`/`_blabelEls`.

**Forced layout is now conditional.** `_update()` read `this.offsetWidth` unconditionally to resolve `%`-based icon sizes and label font sizes, even for configs that use none. A per-render `_needsCardWidth` flag records whether any item actually sizes in `%` — including sizes hidden in per-profile overrides (`portrait: {size: "12%"}`) and legacy tier keys. Detection is deliberately conservative (a non-string value counts as "yes"): a false positive costs one reflow, a false negative would break sizing.

**Geometry events no longer run a state pass.** The ResizeObserver called the full `_update()` — every condition on every overlay, zone, badge, icon, label and gauge re-evaluated — once per frame during a window drag or an opening keyboard. Only three things in `_update()` depend on the box, so resize now runs a narrow `_applyResizeStyles()`. The one entangled case (day/night blind gauges, whose slat gradient derives from both their own height and the state value) still delegates to the full pass, gated on `_hasDayNightGauge`.

**Layout passes coalesce.** Several observers can fire in one frame, each previously running its own fit+stage sequence. All now funnel through `_requestLayout()`, collapsing a burst into one microtask pass — same pattern as the existing `_requestPin()`. Stage-only requests (`.wrap` resized but not the card) upgrade to a full fit if a full request lands in the same microtask, mirroring `_schedule()`'s nav-only/full upgrade.

**Layout element refs cached.** `_layoutFitWrap()`, `_layoutStage()` and `_layoutRootHeight()` each re-queried `.wrap`, `.content` and `ha-card` per call — 11 `querySelector` calls per observer callback. Now behind `_elWrap()`/`_elContent()`/`_elCard()`, which re-resolve only when the cached node has left the current shadow tree (`getRootNode()!==this.shadowRoot` — exactly what `innerHTML` replacement does to it), so no manual invalidation is needed.

New instance fields are declared in the constructor, restoring the "constructor documents the instance shape" contract the audit flagged.

### Testing

`tests/lifecycle.test.js` → 35 assertions. The hot-path budget is now a hard ceiling: `_update()` must do **zero** `querySelector` calls and **zero** `offsetWidth` reads on a 40-item card, so an uncached query or forced read reintroduced in a per-item loop fails CI. The riskiest failure mode of this change — a `%` size silently ceasing to resolve — is covered behaviourally rather than structurally: a `10%` icon on a 400 px card must compute to `40px` and re-compute to `80px` at 800 px. Coalescing (50 requests → 1 pass) and the absence of `_update()` from the resize path are asserted directly. Render (178) and smoke tiers unchanged and passing; render output diffed line-by-line against v5.9.14 and identical.

## [5.9.14] - 2026-08-08

### Lifecycle & config-shape hardening (full code audit)

Six real defects found by a full audit of the card, three of which could leave a card permanently dead until a page reload. No new features, no config migrations — all fixes are backwards compatible.

**Scalar config values crashed the card.** `resolveVal()` assumed its argument was always a `[{condition,value}]` list. A bare scalar — `label: Kitchen`, `icon_color: red`, `color: "#fff"`, `conditions: {opacity: 0.5}`, `conditions: {filter: "blur(2px)"}` — reached `conds.find(...)` and threw a `TypeError` out of `set hass`: the card rendered once, then never updated again, with a console error on every state change. Two call sites (label colour, gauge colour) had been hardened with `Array.isArray` at some point; five had not. The guard now lives in `resolveVal` / `resolveFilter` / `resolveFilterInverted` themselves, so the scalar form is a supported shorthand everywhere and every future call site is covered. Reachable from the GUI editor, not just hand-written YAML — badges are edited through a free-form `label / visible / icon_color / tap_action / group (YAML)` textarea.

**Four hooks died on every dashboard edit-mode toggle.** HA moves the card element when entering/leaving edit mode → `disconnectedCallback` + `connectedCallback`. `_io`, `_hlHandler`, `_relTimer` and `_orientHandler` were nulled on the way out and revived with `if(this._x)…` on the way back in — dead code once null. Result after one toggle: no IntersectionObserver, no `roc-highlight` listener (editor→card flash broken), no 30 s ticker (`format: relative` labels frozen), no device-orientation parallax. Worst case: `_visible` is set *only* by the IntersectionObserver, so a card that was off-screen when HA moved it kept `_visible=false` with nothing alive to flip it back — `set hass` bailed forever and **the card was frozen until a page reload**. Revivable handles are now detached rather than nulled; `_wireVisibility()` and `_wireRelTimer()` (re)build the observer and the ticker from both `_render()` and `connectedCallback()`; and `set hass` now only trusts `_visible` while an observer actually exists to correct it, so no future regression of this class can freeze a card. Same defect class as the v4.6.4 layout-observer fix — four siblings were missed then.

**Per-room templates never subscribed.** `_setupTemplates()` read `this._config` while the rest of `_render()` worked on the merged room view (`this._roomCfg`). `labels`/`badges`/`zones`/`icons`/`overlays`/`elements`/`gauges` are all `ROOM_KEYS`, so `roomMerge()` replaces them with the active room's copies — meaning in any `rooms:` config the element ids never matched and every template lookup silently `continue`d. Affected `label.template`, `badge.label_template` and `visible_template` on every element type. `_startCamera()` already handled this correctly; `_setupTemplates` was the one that was missed.

**`label_template` did nothing on its own.** The badge text span was only emitted when `label` was defined, so a badge using only `label_template` — the exact form documented in the README — had no element to write into. Now emitted for either key.

**Editor leaked a window listener per open.** `disconnectedCallback` removed `roc-pos-update` but not `roc-room-switch`; every open/close left a live listener pinning the dead editor instance and still firing on room switches. The mounted `_prevCard` preview is released too. Also dropped the unused `_lyPvT` field.

**Unhandled promise rejections from invalid templates.** HA rejects the subscription for a bad Jinja template; with no `.catch` this surfaced as a bare console error with no card or template context. Now caught and logged with the offending template string.

### Testing

New `tests/lifecycle.test.js` (27 assertions) covering the blind spot all six bugs lived in: the existing suite only ever asserted on a card rendered once and left alone, never on one that gets **moved**. It polyfills `IntersectionObserver` and `ResizeObserver` — jsdom ships neither, and without them "the observer is gone" is indistinguishable from "the API never existed", which produces a false PASS on the `_io` assertions and a false FAIL on `_ro`. Kept in its own file so those polyfills don't perturb `render.test.js`. Also enforces a hot-path budget (`_update()` must not scale `querySelector` calls with item count) so perf regressions fail CI. Wired into `npm test` and the CI workflow; the 178 existing render assertions and the smoke tier are unchanged and still pass.

Full audit report, including the performance and structural findings deferred to later releases: `CODE_ANALYSIS_v5.9.13.md`.

## [5.9.13] - 2026-08-08

### Editor: Rooms & menu tab — sub-accordions (proposal 4 from the editor GUI/UX revalidation)

The Rooms & menu tab was one unbroken flat block — roughly 15 distinct concerns back to back with no sub-headers, the densest tab in the editor. Split into 4 collapsible `sec()` accordions (the same pattern already used on the Elements tab), decided after comparing a 5-section and a 4-section mockup with the user — 4 won out:

- **Room identity** — Room id, Name, Room icon, Area match, Thumbnail chips override. Open by default the first time the editor ever renders (same one-time nudge the Image tab's "Background & basics" section already gets), since it's the section most people reach for first.
- **Presence & follow** — room_entity, Follow hold, card_id, Follow mode, room_state_entity, and the "This device" browser_mod mapping (kept here rather than split out — it's just another way of resolving the active room).
- **Navigation menu** — style, position, live thumbnails + the conditional Mini-room settings panel, height/width/mobile height, auto breakpoint, wheel switch, follow button, and the Chips/Cards YAML lists. Still the biggest section, but now fenced off from room identity and presence, and collapsible on its own.
- **Deep-linking** — the Sync-room-to-URL checkbox + hash key, now with a one-line explanation of what it actually does (`#room=<id>` in the address bar) that didn't fit anywhere before.

Every field keeps its exact same id — this is a pure DOM regrouping, `_collectConfig()` needed zero changes.

### Testing

7 new render tests: all 4 accordion panels present, Room identity open by default on first render (others closed), and the right fields land inside the right panel (spot-checked room-id / nav-style / url-sync). Full smoke + render suites green (0 FAIL).

## [5.9.12] - 2026-08-08

### Editor: Layout tab — two small follow-ups to v5.9.11, per live user feedback on the rendered result

**Portrait/Landscape sub-tab buttons now carry an icon** (`mdi:crop-portrait` / `mdi:crop-landscape`) alongside the label, so which profile is which is visible at a glance instead of relying on reading the word.

**Image fit is now a dropdown, not a free-text field.** `cover`/`contain` was previously typed as plain text per profile (placeholder `cover|contain`) — easy to typo silently (the render falls back to `cover` for anything that isn't exactly `contain`, so a typo just fails silently rather than erroring). Replaced with a `<select>` per profile: `— same as landscape —` / `— default: cover —`, `cover — crop to fill`, `contain — letterbox`. Same underlying config keys and parsing (`_collProf` already worked generically off `.value`, so no parsing changes were needed) — purely removes the chance of a bad string.

### Testing

3 new render tests: sub-tab buttons contain the right mdi icon each, Image fit renders as `<select>` for both profiles, and the dropdown offers both `cover`/`contain` options. Full smoke + render suites green (0 FAIL).

## [5.9.11] - 2026-08-08

### Editor: Layout tab — Portrait/Landscape sub-tabs, live mini grid preview, and a real live-preview fix

Part of the ongoing editor GUI/UX revalidation ([`EDITOR_UX_REVALIDATION.md`](docs/archive/EDITOR_UX_REVALIDATION.md)) — this pass covers the Layout tab specifically (proposal 7, "Live preview for the Layout tab"), plus two smaller usability wins for the same tab. The Elements tab's alphabetical-with-icons section ordering (proposal 1) was reviewed and kept as-is — it reads fine and is out of scope for this round.

**1. Portrait / Landscape as sub-tabs, not stacked boxes.** The two profile editors used to render one after another, doubling the tab's length and making it easy to edit the wrong profile by mistake. They're now behind a small Portrait/Landscape pill toggle (same pattern as the top-level Image/Elements/Layout/Rooms&menu tabs); both profiles stay mounted underneath so field values and focus survive switching, only visibility toggles.

**2. Illustrative mini grid preview per profile.** Each profile box now shows a small color-coded diagram of its regions (Nav/Cards↑/Image/Lights/Cards↓/Cover), built from the exact same `rocGridCss`/`rocRegionCss` functions the real card render path uses — so it can't drift out of sync with the actual CSS Grid semantics (including the `1/6` grid-line span syntax). It repaints on every keystroke via a direct `innerHTML` swap of just the preview box (the same technique already used for the Light Controls gradient preview), so typing in a field never loses focus or triggers a full editor re-render. Purely a visual aid inside the editor form — it does not touch the real card.

**3. Fix: Layout tab edits didn't actually reach the Edit-mode live preview card.** Investigated whether the existing Edit-mode preview (the real, interactive `<room-overlay-card>` instance mounted in the editor when Edit mode is on) already reflected Layout tab changes, as the roadmap note suggested checking before building anything new. It didn't — not even on blur. Root cause: the editor's own `setConfig()` only re-mounts that preview instance when an item-count diff (`same` check — zones/icons/labels/badges/etc. array lengths) says something changed; `layout` was never part of that comparison, so a Layout-only edit could never trigger a remount, at any point, before this fix. Added a dedicated debounced path (`_lyDebouncedUpdate`, 150ms, mirroring the existing `_fireDebounced` used elsewhere) that pushes the freshly-collected config straight into the mounted preview card's `setConfig()`, bypassing the editor's own DOM re-render entirely — so typing in a Layout field now updates the live preview almost immediately, without any risk to input focus.

### Testing

9 new jsdom render tests: sub-tab buttons present and default to Portrait, clicking Landscape shows/hides the right panel, both mini-preview divs render, the landscape preview is pre-filled from an auto-migrated config, typing a region's row live-repaints its mini preview without losing the field's own value, and — with fake timers advanced past the debounce — a Layout tab edit (input, no blur) reaches the mounted Edit-mode preview card's `_config.layout`. Full smoke + render suites green (0 FAIL). Playwright e2e suite unaffected by this change (none of the 6 geometry specs touch the editor) but could not be executed in this environment — the Chromium binary failed to install offline; unrelated to this diff.

## [5.9.10] - 2026-08-05

### Fix: `nav.live: full`/`custom` thumbnails were overexposed vs. `composite`

`_updateNav()` applied each room's `brightness_model`/`filter_conditions`-derived CSS `filter`
directly to the thumbnail **wrapper** element (`.roc-thumb`), regardless of `nav.live` mode. For
`composite` (and classic static thumbnails) that's correct — the wrapper paints the room's
background/overlay stack itself, so it needs its own filter. But for `full`/`custom`, the wrapper
instead hosts a **real, independently-rendering `<room-overlay-card>` mini instance**, which
already applies its own `brightness_model`/`filter_conditions` internally (the exact same render
code path as the main card). Setting a CSS `filter` on the wrapper composited it on top of the
mini's already-correct rendering — brightness stacking on brightness — producing a visibly
overexposed/washed-out thumbnail. Reported live: composite thumbnails looked normal, full/custom
looked overexposed.

Fixed by skipping the wrapper filter entirely when `nav.live` is `full` or `custom` — the mounted
mini instance is fully self-sufficient for its own lighting/filter state. `composite` and classic
static thumbnails are unaffected.

### Testing

4 new render tests (full/custom stay filter-free; composite and classic-static are confirmed
unaffected, still applying `filter_conditions` to the wrapper as before). Full smoke + render
suites pass.

## [5.9.9] - 2026-08-05

### Revert: v5.9.8's `day_night` phase change broke the fully-closed look

User-caught regression, tested live the same day: after v5.9.8, a `day_night` blind at fully
closed (even with `top_offset: 0`, i.e. no correction at all) rendered visibly "a bit open"
instead of solid. Root cause: the old formula's `pct>=1 → offset = one half-period` special case
wasn't an arbitrary discontinuity as v5.9.8 assumed — it was the **load-bearing anchor** that
keeps the two striped background layers in anti-phase at fully closed, which is what makes the
blind render fully opaque (no see-through gaps) when drawn. v5.9.8's "continuous, no special-case"
replacement reached offset `0` at fully closed instead — aligning the two layers instead of
anti-phasing them, letting the gaps show through everywhere, including at 100% coverage.

**Reverted the render formula to its exact pre-5.9.8 behavior.** Removed the `rocDayNightOffset`
helper and its tests (smoke + render) added in 5.9.8, since they encoded the incorrect model.

### Structural finding (kept for any future attempt — see ROADMAP.md 🅿️ `day_night` blind model)

While reverting, traced the two-layer compositing precisely: one gradient layer is permanently
fixed at background-position `0`, the other scrolls with `pct`. Because the fixed layer's pattern
always starts **solid** at position `0`, and the fill area always starts at row `0` (top-anchored),
**the very first visible row of any `day_night` fill is unconditionally opaque, at any `pct`, at any
phase** — the fixed layer guarantees it whenever the scrolling layer happens to be transparent
there. This means a residual sliver that is *purely* transparent (as opposed to "mostly transparent
with an always-present opaque cap row") is not achievable via phase-tuning alone with the current
two-fixed/one-scrolling rendering approach — it would need a structurally different mechanism. This
is exactly the kind of finding the ROADMAP's parked note asks for before any further `day_night`
redesign is attempted; documented there for whoever (likely the same author) picks this up next.
`top_offset` continues to correctly control **coverage amount** for `day_night` blinds (that part
of v5.9.7 is unaffected and still correct) — it just doesn't (and currently can't cleanly) also
control the striped pattern's exact phase.

### Testing

Full smoke + render suites green (0 FAIL) after the revert.

## [5.9.8] - 2026-08-05

### Fix: `day_night` blind phase drift — now composes correctly with `top_offset`

The `blind_type: day_night` striped background scrolls its pattern as the blind opens/closes
(`backgroundPositionY`), to simulate the two-layer day/night fabric look. The old formula
(`pct * slat_count * period/2`, with a hard-coded special case at fully closed) had no defined
relationship to `top_offset`'s floored range — so once `top_offset` stopped `pct` from ever
reaching exactly 0, the residual sliver still visible at fully open showed an arbitrary, unsyncable
mix of the striped pattern. No value of `top_offset` could reliably line it up with reality.

Replaced with a continuous, physically-derived model: the striped pattern is fixed along the
fabric's own length, measured from the **bottom-rail end** (the end that's always visible last —
the header/roll swallows the opposite end first as the blind retracts). So whatever's currently
hanging below the header is always the *last* `pct × height` pixels of the full pattern. Because
the full height is by construction an exact multiple of the slat period, this makes the residual
sliver's appearance at fully open **fully determined** by `top_offset` and `slat_count` alone — no
separate phase parameter needed, and no more discontinuity at fully closed (the old special case is
gone; the new formula is naturally continuous, reaching exactly 0 offset at `pct = 1`).

Practical result: to get a *specific* residual look (e.g. "exactly one transparent half-slat
remains visible at fully open"), set `top_offset = 50 / slat_count` (as a %) — this lands the
residual exactly on a slat boundary. More generally, `top_offset = (residual slat-pairs / slat_count)
× 100` predicts the residual coverage in slat-pair units.

### Testing

6 new smoke tests for the new `rocDayNightOffset` pure function (continuity at both ends, midpoint,
clamping, and the exact real-world scenario: 17 band pairs, `top_offset = 50/17`, verifying the
residual lands exactly on the transparent side of a slat boundary). 3 new render tests (jsdom has no
real layout engine, so `offsetHeight` is mocked to a concrete value) confirming the DOM-level
`backgroundPositionY`/fill-height output matches. Full smoke + render suites green.

## [5.9.7] - 2026-08-05

### Fix: `top_offset` corrected the wrong end of the blind (broke fully-closed)

`top_offset` was applied to the **raw entity value**, before `min`/`max` normalization — so it
implicitly assumed raw `0` was always the end needing correction and raw `100` always needed
none. That only happens to hold for the card's own default (`min: 0`/`max: 100`) convention. Any
blind using the documented **"Inverted motor direction"** setup (`min: 100`/`max: 0` — i.e. a
cover that reports the standard `current_position: 0 = closed`) got the correction applied to
its **closed** end instead of its open end: fully closed stopped rendering as fully closed, and
the actual problem (a residual, un-retracted sliver at fully open) was never addressed at all.

Fixed by moving `top_offset` to apply **after** `min`/`max` normalization, to the gauge's already
open(0)/closed(1) fill percentage rather than the raw motor value. This is direction-agnostic —
it now works the same regardless of which way your motor's `min`/`max` are configured. Fully
closed is always left untouched (100%); only the open end is floored to the residual coverage.

Editor tooltip and README rewritten to describe `top_offset` in terms of open/closed, not raw
`0`/`100`, to avoid the same confusion going forward.

3 new render tests covering the exact reported scenario (inverted min/max, closed stays 100%,
open shows the residual, midpoint interpolates correctly). Full smoke and render test suites
pass.

## [5.9.6] - 2026-08-05

### Fix: Companion cards YAML intro text stayed visible with Advanced/YAML off

The explanatory paragraph above the Cards above/below YAML boxes ("Companion cards — paste
card YAML...") wasn't wrapped in the same `.roc-adv` visibility class as the two textareas it
describes, so it stayed on screen even with YAML mode off — an orphaned description for fields
that weren't there. Now hidden/shown together with the fields it explains.

1 new render test. Full smoke and render test suites pass.

## [5.9.5] - 2026-08-05

### Background & basics reorganized: Image/Camera mode toggle, moved fields

**Fix (real bug, not just UX):** it was possible to fill in both `base_image` and `base_camera`
at once. At runtime `base_camera` silently won (its snapshot polling overwrites the background
every refresh, `base_image` only ever flashed briefly on first paint) — confusing, and the
editor gave no indication of this precedence. Replaced with a **Background: Image / Camera**
mode toggle. Only the active mode's fields are shown; switching modes (or simply saving a config
that already had both set from before) now clears the inactive one from the saved config, so the
two can never coexist again.

**Camera refresh** relabeled to **Snapshot refresh** with an explicit note: *"a periodic photo,
not a continuous video stream."* This is accurate to how it already works — `base_camera` polls
the camera entity's `entity_picture` and swaps the background image every `camera_refresh`
seconds; it was never a live HLS/WebRTC stream. Chosen deliberately over embedding HA's native
live-stream player: it works with any camera entity regardless of stream support, has near-zero
overhead, and avoids the same native-component-lifecycle fragility that already broke
`ha-entity-picker` once in this editor's innerHTML-rebuild-per-render architecture.

**Reorganized the rest of the panel** per user feedback: **Pan & pinch-zoom** now sits next to
the new Image/Camera toggle at the top; **Filter transition** moved into the **Image filters**
tab (it's a filter-behavior setting, not a background setting); **Weather overlay** moved to the
very bottom of the panel.

9 new render tests (mode defaults from existing config, pane visibility swapping, mutual-exclusion
enforcement on both toggle-switch and stale-config-save paths, relabeled refresh copy, and
regression coverage for zoom/filter_transition after their move). Full smoke and render test
suites pass.

## [5.9.4] - 2026-08-05

### Clarify the Base image URL field

The bare `*` on "Base image URL" had no legend anywhere explaining it — replaced with an inline
note matching the style already used by its sibling fields: **Base image URL (required, unless
using a camera below)**. Also added a `/local/images/room.webp`-style placeholder so the expected
path format is clear at a glance, same as Base camera's `camera.living_room` placeholder.

2 new render tests. Full smoke and render test suites pass.

## [5.9.3] - 2026-08-05

### Title row rebalanced — version by the title, YAML/Undo/Redo grouped and highlighted

The version number moved from the far right of the title row to sit right next to "Room
Overlay Card". Undo/Redo (and the YAML toggle right before them) now anchor the right side of
the row on their own. All three — YAML, Undo, Redo — get a brighter, consistent border so
they read as a clear button group instead of blending into the background; the undo/redo
arrow glyphs already matched YAML's off-state text colour, now made explicit and consistent
across all three.

2 render tests updated/added (button order, version placement next to the title). Full smoke
and render test suites pass.

## [5.9.2] - 2026-08-05

### Move the YAML toggle up next to Undo/Redo

`YAML` (formerly "Advanced (YAML)") moved out of the Room/Edit mode/Haptics row and into the
title row, right next to the Undo/Redo buttons — grouping it with the editor's other
meta/utility controls instead of the config-toggle row below. It's now an icon-only button
(`mdi:code-braces`, no visible text, matching Undo/Redo's compact style) that highlights when
active.

5 render tests updated/added: it's confirmed to sit right after Redo, defaults to off/hidden,
and toggles the advanced-fields visibility class on click (was a checkbox `change` handler,
now a button `click` handler with its own inline active-state styling since this is a lightweight
CSS-class toggle, not a full re-render). Full smoke and render test suites pass.

## [5.9.1] - 2026-08-05

### Fix: blank gap under the editor's live preview + Advanced (YAML) gets an icon and shorter label

**Fix:** the editor's live preview (`_roc_preview`) card had its root height hardcoded to a
guessed `420px`, regardless of how tall its actual content (nav strip, lights row, image, cover
rail) needed to be — leaving a blank gap below shorter content. It now sizes the same way mini
nav thumbnails already do: `height:auto` on the card, with the `.wrap` locked to the room's design
`aspect_ratio` (resolved from its rendered width) instead of a fixed guess.

**Advanced (YAML)** stays in the header (decided against relocating it near each YAML-capable
panel, per further discussion) — it now has an icon (`mdi:code-braces`) and a shortened label,
just **YAML**, matching Room/Edit mode/Haptics.

2 new render tests for the preview height fix, 2 more for the YAML icon/label. Full smoke and
render test suites pass.

## [5.9.0] - 2026-08-05

### Editor GUI/UX revalidation, part 1 — merge Test mode + Drag-edit preview into "Edit mode"

First shipped step of the editor GUI/UX revalidation (see `EDITOR_UX_REVALIDATION.md`), tracked as
its own **v5.9.x** line, separate from v6.0.0.

**Test mode** and **Drag-edit preview** were two separate header checkboxes doing almost the same
thing slightly differently — confusing, and worse, easy to get wrong: Test mode was a persisted
config field that could be left on and silently disable real tap/hold actions on your live
dashboard card, while Drag-edit preview was editor-only and never saved. They're now **one field**:
**Edit mode** (still `test_mode` in YAML, unchanged). Checking it in the editor both persists
`test_mode: true` to the saved config *and* immediately shows the live, draggable preview panel
right there in the header — no separate toggle, no waiting for Home Assistant to echo the config
back before the preview appears.

Also added icons to the header's **Room** picker (`mdi:door`), **Edit mode** (`mdi:cursor-move`)
and **Haptics** (`mdi:vibrate`, shortened from "Haptic feedback") — first step toward fitting the
whole row on one line instead of wrapping awkwardly.

`Advanced (YAML)` stays in the header for now — relocating it to live next to the fields it
actually affects is a separate, still-undecided step in the same revalidation effort.

12 new/updated render tests (checkbox removed, Edit mode toggling mounts/unmounts the preview
synchronously, persists/removes `test_mode` correctly, icons present, room-switch and drag-relay
tests from v5.8.1/v5.8.2 updated for the merged field). Full smoke and render test suites pass.

## [5.8.2] - 2026-08-05

### Fix: dragging/resizing in the editor's live preview wiped `url_sync` and forced `follow_mode`

Any drag or resize made inside the editor's **Drag-edit preview** silently reset `url_sync` (the
"Sync room to URL" checkbox + hash key on the *Rooms & menu* tab) and, on multi-room cards,
overwrote `follow_mode` with `manual` — even if you'd never touched either field yourself. It kept
happening on every subsequent drag, so anything you'd explicitly set there never survived.

Root cause: the preview is a separate `room-overlay-card` instance mounted from a clone of the
real config with `test_mode` forced on, `url_sync` deleted (so the preview can't hijack the
dashboard's own URL) and, for multi-room, `follow_mode` forced to `manual` (so it doesn't jump
rooms on its own). When you drag/resize something in that preview, it relays its *own* config back
to the editor (`roc-pos-update`) so the position sticks — but the relay handler only undid the
`test_mode` override, not the `url_sync` deletion or the `follow_mode` override, so both leaked
into the real config on every drag.

Fixed by restoring `url_sync` and `follow_mode` from the editor's real config whenever a
preview-relayed update comes in, alongside the existing `test_mode`/`_roc_preview` cleanup.

5 new render tests: the mounted preview is confirmed to lack `url_sync` / force `follow_mode` /
force `test_mode` (sanity), and a simulated drag-relay update is confirmed to restore both
`url_sync` and `follow_mode` to the real config's values (and still correctly strip the preview-only
markers). Full smoke and render test suites pass.

## [5.8.1] - 2026-08-05

### Fix: editor's Room select didn't follow room switches made inside its own live preview

With **Drag-edit preview** on, clicking a different room in the preview's own thumbnail nav strip
changed what the preview showed, but left the editor's *Room* dropdown (and every per-room panel)
pointed at whichever room was selected before — so any field edit made right after silently landed
on the wrong room's config.

Root cause: the preview is a real, independent `room-overlay-card` instance; its internal room
switch (`_switchRoom`) had no way to tell the surrounding editor it had moved. Fixed by having the
preview dispatch a `roc-room-switch` window event (only for preview instances, matched by config
identity) whenever it switches room; the editor listens for it while the preview is mounted and
syncs `_editRoomIdx` (and re-renders, so the Room select and every per-room panel follow along) —
same pattern already used for relaying drag/resize edits back from the preview (`roc-pos-update`).

4 new render tests: the preview mounts, the editor starts on room 0, switching room inside the
preview updates the editor's tracked room index and the Room select's value, and a field edit made
afterward lands on the room now shown rather than room 0. Full smoke and render test suites pass.

## [5.8.0] - 2026-08-05

### Haptic feedback the moment a hold action registers (ROADMAP E7)

Zones/icons/labels/gauges with a `hold_action` already showed a visual progress ring confirming
when the hold threshold was reached — but the card only vibrated later, on release, when the hold
action actually executed (the same haptic pulse any tap action fires). Now there's a distinct
tactile tick at the exact moment the hold *registers* (the ring turning green), before you even
lift your finger — similar to how a native long-press haptic feels.

Uses the same `haptic` top-level opt-out as every other haptic pulse in the card
(`haptic: false` to disable all of it). Now also toggleable from the editor: a **Haptic feedback**
checkbox sits in the persistent header next to Test mode / Drag-edit preview / Advanced — no more
YAML-only.

4 new render tests (the tick fires on hold-registered with default settings, `haptic: false`
suppresses it, the editor checkbox reflects and writes the config both directions). Full smoke and
render test suites pass.

## [5.7.1] - 2026-08-05

### Fix: `nav.live` dropdown order

Editor's *Live thumbnails* dropdown now lists options in increasing order of complexity: Off,
Composite, Custom, Full (was Off, Composite, Full, Custom). No config or behaviour change.

## [5.7.0] - 2026-08-05

### `nav.live: custom` — pick exactly which elements show in the mini

The third and final `nav.live` tier (alongside `off` and `composite`) alongside `full`: same
real-instance mount/scale mechanism as `full`, but instead of showing everything unconditionally,
each mini starts **empty** and only shows what you explicitly opt in.

Every gauge, label, icon, badge, blind, and embedded card panel in the editor gets a **"Show in
mini"** checkbox (only visible once `nav.live: custom` is selected) — tick it to include that
element in the live mini-room thumbnails. Weather gets its own toggle in the Basic tab, since it's
a single overlay rather than a list. In YAML, the same thing is a `nav_mini: true` field on any
element, or `weather_nav_mini: true` at the top level or per room:

```yaml
nav:
  style: thumbnails
  live: custom
gauges:
  - id: temp_gauge
    entity: sensor.bedroom_temp
    nav_mini: true   # shows in the mini — omit or set false to hide it there
weather_nav_mini: true
```

Nothing is a breaking change: `full` keeps showing everything as before, `nav_mini` is ignored
entirely outside `custom` mode, and switching `nav.live` back and forth never loses your per-element
choices — they just stop being read until you switch back to `custom`.

Motivating case: a room with a lot of visual detail where you don't want every gauge/label/badge
crammed into a thumbnail-sized mini, or one specific embedded card that looks bad at that scale —
`custom` lets you keep everything in the main view while trimming the mini down to what actually
reads well at a glance.

10 new smoke tests (`rocBuildMiniConfig`'s custom-tier filtering: per-item opt-in across all six
element types, room-level vs top-level default arrays filtered independently, the weather toggle's
room-overrides-top-level resolution, `full` mode staying unaffected) and 12 new render tests (the
`custom` option, checkboxes appearing/disappearing across every element panel, zones correctly
excluded — not visual room content, collect round-tripping, weather toggle, and an end-to-end mount
test confirming a live mini's actual config comes out pre-filtered). Full smoke + render suite
green (202 smoke tests).

## [5.6.0] - 2026-08-05

### `nav.live: full` — editor UI (step 5 of the feature)

`nav.live: full` (real live mini-rooms in the nav thumbnails, shipped v5.4.0, sizing bugs fixed
through v5.5.2) was YAML-only until now. The editor's *Rooms & menu* tab gets:

- A `full` option on the existing *Live thumbnails* dropdown, alongside `off` and `composite`.
- A *Mini-room settings* panel, shown only when `full` is selected: a templates checkbox, a
  camera-refresh number field (min 30s), and a reference-width field — matching `nav.mini.templates`
  / `nav.mini.camera_refresh` / `nav.mini.width_ref` in YAML.

No behaviour change for existing `off`/`composite` configs. New render tests cover the option
being present, the panel showing/hiding on selection, config round-tripping correctly on
`config-changed`, and pre-filling correctly when reopening the editor on a config that already has
`nav.mini` set. 168 smoke + full render suite green.

This closes out the `nav.live: full` feature build-out (mount mechanism, three rounds of live
sizing fixes, now editor UI) — remaining items (instance-reuse performance, the planned `custom`
per-element mode) are non-blocking follow-ups, not required for today's `full` mode to work.

## [5.5.2] - 2026-08-05

### Fix: v5.5.1's `zoom` fix didn't survive a real page load (async re-layout undid it)

v5.5.1 switched mini scaling from `transform: scale()` to CSS `zoom` to fix a content-box
mis-sizing bug. Live-verified correct in the moment — but after actually deploying it and doing a
full page reload, the living room blind was *still* invisible.

Root cause: `zoom`'s effect on `getBoundingClientRect()` isn't consistent over time. Right after
setting `zoom`, a rect read on a descendant can still report the pre-zoom (correct) size — but a
later, asynchronous re-layout pass (triggered by the mini's own `ResizeObserver` on its `.wrap`
box, which runs for legitimate reasons unrelated to this bug) re-measures once the zoom has fully
"settled," and *that* read comes back zoomed/shrunk — silently re-corrupting the content box that
had been correctly sized moments earlier. This is exactly why it looked fixed when checked
immediately but wasn't fixed after a real reload.

Real fix this time: `_layoutStage()` (which sizes the mini's internal content box, and is the root
of this whole bug class) now measures with `wrap.offsetWidth`/`wrap.offsetHeight` instead of
`wrap.getBoundingClientRect()`. Unlike `getBoundingClientRect()`, `offsetWidth`/`offsetHeight` are
specified to always report an element's own CSS layout box, completely unaffected by *any*
ancestor visual transform (`transform` or `zoom`) — regardless of timing. Scaling mechanism
reverted back to plain `transform: scale()` (simpler, more predictable, no longer matters which
one is used since the measurement itself is now immune). Also added a `_roc_mini` bail to
`_layoutFitWrap()` — its viewport-height budget-fitting logic was never meant for minis (they
always render at a fixed reference width with an aspect-derived auto height, never in
viewport-height mode) and was reading rects that had the same theoretical exposure.

Live-verified this time with an approach that specifically covers what broke last time: forced the
mini's layout pass, then waited 2.5s for any async re-layout to settle, and re-checked — content
box and gauge size stayed correct and *stable* across both reads (479.9×255 / 118×87, unchanged
before and after the wait), unlike the `zoom` version which silently regressed during that same
window.

## [5.5.1] - 2026-08-05

### Fix: `nav.live: full` mini content box measured ~3x too small (blinds nearly invisible, everything else subtly mis-sized)

v5.5.0 fixed the *connection-timing* half of the living-room blind bug, but live testing on a real
dashboard showed it wasn't gone — the blind's gauge and fill elements now had real, non-zero
computed styles, yet the blind still didn't visually appear.

Root cause was different and deeper: minis are scaled down to fit their small nav thumbnail with
CSS `transform: scale()`. `transform` is a *paint-only* transform — an element's own CSS layout
(its `%`-based children, `aspect-ratio`, etc.) still resolves at the **pre-transform** size, but
`getBoundingClientRect()` reports the **post-transform** (visually rendered, smaller) size. The
card's cover-stage sizing (`_layoutStage()`) uses `getBoundingClientRect()` to size `.content` in
pixels — so under a mini's ~0.29x scale, `.content` ended up pinned to roughly 0.29x its intended
size, and everything positioned by percentage inside it (gauges, badges, icons, labels) inherited
that wrong, too-small box. Most gauges are simple percentage fills, so this just looked slightly
compressed. `day_night` blinds measure their own real pixel height to draw a repeating slat
pattern — with a `.content` box already ~3.3x too small *and* the whole thing scaled down again by
the outer transform on top, the slat pattern ended up sub-pixel wide and effectively invisible.

Fixed by switching the mini scaling mechanism from `transform: scale()` to CSS `zoom`. Unlike
`transform`, `zoom` scales layout itself — every measurement inside the zoomed subtree
(`offsetHeight`, `getBoundingClientRect()`) stays self-consistent with the CSS percentages sizing
it, so there's no more mismatch between how the box is measured and how it's actually laid out.
This is a general fix, not blind-specific: it corrects sizing for anything measured by pixel
rect inside a mini under `lock_aspect`, not just `day_night` blinds.

Live-verified on the reported living-room `day_night` blind: gauge size went from a wrong 34×25px
to the correct 114×83px (matching its configured `width:23.5%;height:32.0%`), and the slat stripe
width went from an invisible 0.7px to a visible 2.4px.

## [5.5.0] - 2026-08-05

### Fix: `nav.live: full` mini could render a blind (esp. `day_night`) as empty

Live-tested v5.4.0 on a real dashboard: the bedroom mini showed its blind correctly, the living
room mini didn't show its `day_night` blind at all.

Root cause: the mini `<room-overlay-card>` instance had `hass` assigned (which triggers its first
render/update pass) **before** it was attached to the document. A disconnected element always
reports `offsetHeight`/`getBoundingClientRect()` as zero — harmless for plain percentage-fill
gauges (a later visibility check quietly corrects them), but `day_night` blinds specifically
measure their own pixel height via `offsetHeight` to position their slat pattern, and silently
skip drawing any fill at all when that measurement comes back zero. Fixed by connecting the mini
to the DOM before configuring it, so every layout measurement on its first pass is already
accurate — no more relying on a later self-correction that wasn't guaranteed for every blind type.

## [5.4.0] - 2026-08-05

### `nav.live: full` — nav thumbnails become real, live mini-rooms (early/experimental, YAML-only)

*(v5.2.0/v5.3.0 intentionally unused — reserved during development, never released.)*

`nav.live` gains a third value, `full`, alongside the existing `composite`. Where `composite`
(v3.1.0) composites base image + active overlay images + a filter as CSS backgrounds, `full`
mounts a real, independent, non-interactive `room-overlay-card` instance for every room —
gauges, labels, icons, badges, blinds, embedded elements and all — rendered at a fixed reference
width and scaled down with a CSS transform, so fonts/icons/gauge strokes keep exact proportions.
It shows **everything unconditionally** — no per-element configuration in this release.

```yaml
nav:
  style: thumbnails
  live: full
  mini:
    templates: false     # opt-in — label/colour templates cost a WS subscription per mini
    camera_refresh: 30    # seconds, clamped >= 30 regardless of the room's own setting
    width_ref: 480         # px — reference width each mini renders at before scaling down
```

**Status — please read before enabling on more than a couple of rooms:**
- **No editor UI yet.** `nav.live: full` and the `nav.mini.*` options are YAML-only this release —
  set them via the card's Advanced/YAML editor. A GUI dropdown + settings panel is planned next.
- **Not yet performance-tuned.** Every mini instance currently rebuilds on every full card render
  (matches the existing `nav.cards` behaviour) rather than only when a room's identity changes —
  more subscription/DOM churn than the final design targets. Fine for trying it out; revisit
  before leaning on it with many rooms on a permanently-open kiosk display.
- **Real cost, on purpose.** Each mini is a genuine card instance — real DOM, real state
  subscriptions. A soft cap of ~8 rooms is recommended; test on your actual wall tablet before
  going further. `composite` remains the lightweight default for anyone who doesn't need this.
- Camera/template subscriptions stay off by default per mini and must be explicitly opted into via
  `nav.mini.templates` — a real per-instance cost otherwise.
- Always excluded from every mini, regardless of the live mode (this is page furniture around the
  image, not room content): `cards_above`, `cards_below`, `light_controls`, blind `control:`
  blocks, `nav.cards`, `zoom`/`parallax`, `url_sync`.

A future `custom` mode (planned, not in this release) will add per-element GUI checkboxes to
curate exactly what shows in a mini — useful if, say, one specific embedded card is unsuitable at
thumbnail scale while everything else should stay. Full design: `NAV_LIVE_FULL_PLAN.md` in the
repo.

## [5.1.0] - 2026-08-05

### Blind visual overlay calibration (`top_offset`)

Many roller-blind motors keep a deliberate safety margin at their own "fully open" (0%) limit — the motor never actually winds all the way up, so the blind still hangs a few centimetres even at `current_position: 0`. Until now the card drew the visual overlay assuming raw `0` meant truly fully open, so the on-screen blind never quite matched reality at intermediate positions.

- New optional per-blind field **`top_offset`** (%, decimals allowed, e.g. `3.4`) — the real/visual position that corresponds to the motor's raw `0`. Raw `100` is assumed to already match reality (most motors close accurately) and needs no correction. The card linearly remaps every position in between for the **visual overlay only** (`blinds:` gauge rendering on the room image).
- The cover-control widget (drag rail, up/stop/down, presets) is **unaffected on purpose** — it keeps showing and sending the motor's raw position, so dragging the rail or tapping a preset still behaves exactly as before.
- Default `0` = fully backward compatible, no behaviour change for existing configs.
- New editor field "Top offset (%)" next to Min/Max on each blind.

## [5.0.0] - 2026-07-17

### Layout engine cleanup + real-renderer regression harness

Internal restructuring release — **no config changes, no intended behaviour changes**. The 4.6.x series fixed the viewport/edit-mode behaviour through five generations of overlapping trigger mechanisms; 5.0.0 consolidates them and locks the verified behaviour in with a new test tier. Full plan: `V5_PLAN.md`.

- **One pin entry point.** Every trigger (scroller/body ResizeObservers, window resize, edit-transition MutationObservers, `location-changed`, the state-update piggyback, reconnect) now routes through `_requestPin(reason)`, which coalesces any number of requests inside one task into a single recalculation on the next microtask — never rAF. A hook-inventory comment in the code documents why each trigger exists. Two now-redundant timers are gone: the 1.2 s post-render re-pin and the 300 ms "self-heal" (both superseded by the deterministic edit-transition MutationObserver from 4.6.4).
- **rAF audit.** `_schedule` (state-update batching) now falls back to `setTimeout(0)` when the document is hidden — rAF never fires in background tabs, so updates in hidden dashboards (browser_mod popups, secondary windows) queued forever and the card woke up stale. The remaining rAF uses are visual-only (swipe ghosts, parallax) and annotated as background-safe.
- **Diagnostics.** `window.ROC_DEBUG = 1` logs every pin request (reason) and every applied pin (resolved scroller, avail/top/edit-bar reserve, raw vs absorbed height). If the scroll container or panel-view ancestor stops resolving on a dashboard where it previously did — the signature of an HA internal-DOM change — the card says so once in the console instead of degrading silently.
- **Small debts.** Shared grid-row span helpers (`rocRowStart`/`rocRowEnd`) replace three inline parsers; the window-scroller branch measures `visualViewport.height` (mobile dynamic toolbars); a smoke test pins `ROC_VERSION` to `package.json` so the two can never drift.
- **Geometry regression harness (new test tier).** `tests/harness/ha-shell.html` is a static mock of the HA DOM skeleton the card depends on — including a faithful replay of the edit-mode toggle (wrapper + actions bar, atomic move) as observed live. `tests/e2e.spec.js` (Playwright, headless Chromium — a real layout engine, unlike jsdom) asserts pixels: card bottom == viewport bottom with zero page overflow, corner badge fully visible, letterboxing on short windows (aspect kept, centred), actions bar reachable without scrolling in edit mode, full re-expansion on exit, height stability over idle time (anti-breathing), and resize re-pinning. Runs via `npm run test:e2e` and in CI. All 6 pass against this release; the jsdom tiers (159 smoke + 52 render checks) stay as the fast tier.

## [4.6.4] - 2026-07-17

### Edit-mode transitions are now event-driven — enter and exit recalculate instantly

Both remaining edit-mode bugs — the actions bar off-screen after entering edit mode, and the card stuck at its edit-mode height after leaving until a refresh or swipe — had the same root cause, diagnosed live with instrumented observers in the running dashboard:

- **`disconnectedCallback` nulled every ResizeObserver, and `connectedCallback` "re-attached" them with `if(this._ro)this._ro.observe(…)` — dead code after the nulling.** Any DOM move stripped the card of all layout triggers, leaving only the 1-second state-update piggyback, which fires only when a relevant entity happens to change — seconds to minutes later. Fixed: all observer wiring lives in one `_wireLayoutObservers()` method, called from render **and** from `connectedCallback`, recreating everything from scratch.
- **The edit toggle itself is invisible to all conventional hooks.** Verified live: it fires no `location-changed`, doesn't resize the scroller or `body`, and doesn't even dis/connect the card element — HA atomically rebuilds the DOM *around* it (`hui-card-options` wrapper in `hui-panel-view`'s shadow tree, the actions bar in the wrapper's own shadowRoot). The card now watches exactly those two trees with a MutationObserver: they mutate precisely on edit enter/exit and never contain the card's own DOM, so the observer is silent otherwise. On every mutation the height re-pins synchronously and the observer adopts a newly created wrapper's shadowRoot.
- **`requestAnimationFrame` was silently eating deferred recalculations** — rAF never fires in background tabs (wall-mounted kiosk dashboards!) or during HA view transitions. All deferred re-pins now use synchronous calls from MutationObserver callbacks (the DOM is already settled there) or `setTimeout(0)`, never rAF.
- A `location-changed`/`popstate` listener re-pins after HA client-side navigations (view switches, back/forward) as well.

Verified live on the real dashboard: entering edit mode settles in one self-correcting sequence (bar reserve measured the moment the bar mounts), leaving edit mode re-expands to full height in a single synchronous pin — no refresh, no swipe, no timers.

## [4.6.3] - 2026-07-17

### Release pipeline hardened — HACS "unknown error" on v4.6.2 (missing release asset)

No card-code changes — this release exists because **v4.6.2 could not be installed through HACS**. HACS downloads `room-overlay-card.js` from the release assets (per `hacs.json` `filename`), and the v4.6.2 release had none: the upload workflow's single-shot `softprops/action-gh-release` step hit a transient GitHub 503 ("Unicorn" error page, run #150), the run failed quietly, and the release stayed published without its asset.

- **The release workflow now retries the upload** (5 attempts with increasing backoff, via the `gh` CLI — the deprecated-Node third-party action is gone) **and verifies at the end that `room-overlay-card.js` is really attached**, failing the run loudly if not. A published release that HACS can't install is no longer a silent possibility.
- **Backfill trigger:** the workflow can be run manually (Actions → Release → Run workflow → tag) to attach the asset to any existing release.
- Card is identical to 4.6.2 apart from the version number.

## [4.6.2] - 2026-07-16

### Edit mode: actions bar visible without scrolling; "breathing" size loop after a swipe fixed

Diagnosed live in the running dashboard (edit mode entered, oscillation reproduced and logged at ~1 Hz). Two interlocking causes:

- **Fix: the card "breathed" — rhythmically zoomed in and out and never settled.** `ha-card` carries a `transition: 0.3s ease-out` from Home Assistant's own styles, so every height pin animated for 300 ms — and every measurement taken inside that window (the budget-fit, the overflow absorption) read a mid-flight rect and computed the *next* wrong value; the appearing/disappearing page scrollbar then acted as a metronome re-triggering the cycle. The card's `ha-card` now gets `transition: none` (we own its height entirely), and the budget-fit computes from the card's *intended* inline height instead of the animated rect as a second line of defence.
- **Fix: edit-mode actions bar (Edit / Move / …) landed below the fold.** `_editBarHeight` looked for HA's `.card-actions` inside an `HA-CARD` ancestor's shadowRoot — in current HA the bar lives in `hui-card-options`' shadowRoot, so the probe returned 0 and no room was reserved. The reserve now finds the bar there (legacy path kept) and measures the bar block's **own** height + vertical margins — never a position difference against our card, which is circular (it measures a layout our own height just changed and over-reserves).
- **Fix: leaving edit mode left the card at the shorter edit-mode height.** Exiting edit removes the actions bar without resizing the scroller or recreating the card — no observer fires. A throttled (1 s) root-height re-check now piggybacks on regular state updates; it early-outs when nothing changed, so it's effectively free.

## [4.6.1] - 2026-07-16

### Intrinsic image box now respects the height budget (letterbox instead of clipping)

Diagnosed live against the real dashboard: v4.6.0's height pin was already correct (card ended exactly at the viewport), yet a bottom-left badge still vanished — the overflow was **inside** the card. With the image region on an `auto` grid row, CSS `aspect-ratio` sizes the image box from its WIDTH alone (height = width/aspect), blind to the card's pinned height; on short viewports the grid total exceeded the card, `ha-card` clipped the excess, and everything anchored to the image's bottom edge disappeared below the fold. In edit mode the same mismatch showed up inverted, as a black band where the (mis-fitted) image should have been.

- **Budget-fit for the intrinsic image box.** Whenever the width-derived height doesn't fit the remaining budget (card height minus the rows above/below the image, from the layout definition — not from the geometry of an already-overflowing grid), the box now shrinks to fit the HEIGHT, keeps the exact design aspect, and centres itself — the image letterboxes (side bars) instead of being cropped or clipped. Every stage-glued element (zones, icons, labels, gauges) shrinks with it; corner badges stay pinned to the visible box. Fits back up automatically when space returns (window resize, leaving edit mode). Runs on every layout trigger (pin, resize, ResizeObserver, render).
- **Fix: an absorbed height could get stuck short.** 4.6.0's residual-overflow absorption kept the shrunken height as long as the raw measurement was unchanged — even after the overflow it reacted to was gone (e.g. it was a transient of the internal grid overflow above). The change-detection now re-expands whenever the pinned height stopped matching the raw one and nothing overflows anymore.
- **Self-heal for transient rects.** Heights measured while HA shuffles its DOM (edit-mode reparenting into `hui-card-options`, header mount) can be transiently wrong, and an RO event could pin a bogus value with no follow-up trigger. Every pin that CHANGES the value now schedules one delayed re-check (300 ms) from settled rects; a stable pin doesn't reschedule, so there's no steady-state polling.

## [4.6.0] - 2026-07-16

### Viewport height engine rebuilt: scroll-container measurement (header, edit mode, room-switch fixes)

One root cause explained three separate symptoms — a too-tall card after HA's header settled, no recalculation when entering edit mode, and corner badges (e.g. a bottom-left vacuum chip) sliding below the fold on *some* rooms after a swipe. The `viewport` height pin measured the card's top offset **relative to the viewport** and refused to run when the page was scrolled (`r.top < 0`) or the offset looked odd. But a card pinned too tall is exactly what *causes* that scroll — so one bad measurement locked itself in and could never self-heal. Every room switch re-rendered the card, reset its height to the CSS first-paint fallback (`calc(100svh - var(--header-height, 56px))`, which never matches HA's real header + view padding exactly), and rolled the dice again — hence "broken on some rooms".

- **Scroll-independent measurement.** The card now resolves Home Assistant's actual scroll container (nearest scrollable ancestor across shadow boundaries, `documentElement` fallback) and measures its top offset against the scroller's *content* (rect diff + `scrollTop`) instead of the viewport. The math stays valid while scrolled, in edit mode, and while the header settles — all the old bail-out conditions are gone.
- **The right ResizeObserver.** HA keeps `document.body` at a fixed height (the app scrolls *inside* it), so 4.5.1's body observer never fired for header/toolbar changes. The card now observes the scroll container itself — header settling and edit-mode toolbars change its box, triggering an immediate re-pin. The body observer stays as a fallback for embeds where the page itself scrolls. Two delayed re-pins (250 ms / 1.2 s) after each render catch late-settling fonts and HA's per-card edit bar.
- **Pinned height survives re-renders.** A room switch (swipe, nav, presence-follow) now re-renders the card at the previously pinned pixel height instead of falling back to the CSS calc — no flash, no per-room lottery.
- **Residual overflow absorbed.** View wrappers add bottom padding *below* the card inside the scroller — invisible to any top-offset math. After pinning, the card measures what actually overflows and absorbs it into its height (capped at 160 px, so a genuinely tall page keeps its scrollbar instead of crushing the card). This ends the family of 1 px-to-header-sized scroll gaps chased in 4.5.1/4.5.2.
- Portrait natural-height mode (4.5.2) is untouched. New render tests cover scroller resolution, badge pinning to the visible box across room switches, and height persistence.

## [4.5.3] - 2026-07-16

### Fix: cover-control presets read in the wrong direction on the horizontal (portrait) bar

- **The blind-control preset buttons (Open / Day / Gap / Closed, etc.) now always read closed → open in a horizontal bar, regardless of how they're ordered in `control.presets`.** The vertical rail (landscape dock, side column) reads its presets top → bottom exactly as authored in the config — typically open at the top, closed at the bottom, matching the up/close direction of the slider. The same `presets` list, unmodified, previously rendered in that *same* array order on the horizontal bar (portrait dock, or the portrait float bottom bar), which put "closed" on the wrong end and read open → closed left-to-right. One `presets` list can't have two different orders depending on the axis it's authored for, so reordering it in YAML to fix one profile silently broke the other. The horizontal bar now sorts a copy of the list by `position` ascending purely for its own left-to-right rendering; the vertical rail is untouched and still uses the config order as-is. No config change needed — existing `control.presets` lists now render correctly in both profiles at once.

## [4.5.2] - 2026-07-15

### Portrait: natural content height + landscape edit-mode/rounding fixes

Diagnosed live against a real dashboard (Panel view) before writing any code — see the investigation notes below.

- **Portrait no longer force-fills the screen.** `layout: height: viewport` (default) forced portrait to stretch every region to match the full available screen height, even though width is the real constraint there — any extra vertical space just got proportionally distributed across rows instead of being left alone. Portrait now sizes itself from its own content (width-driven, image at its design aspect, everything else its natural size); if that's shorter than the screen, the rest is simply left blank instead of stretched. Landscape (the wall-tablet kiosk use case) is unchanged — it still fills the screen. An explicit `layout: height: container` or a fixed length is still honoured in either profile.
- **Fix: HA's edit-mode "card actions" bar (Edit / Move to view / …) no longer lands below the fold.** In landscape/viewport mode, Home Assistant wraps the edited card in its own `hui-card-options` element and appends a real, in-flow actions bar after it — not an overlay. Since the card was (correctly) sized to the exact screen edge, that bar always ended up needing a scroll to reach. The card now detects HA's own `edit-mode` marker and reserves the actions bar's live-measured height (never a hardcoded number), so it's visible without scrolling. Best-effort: this reaches into HA's internal, non-public DOM structure — if a future HA version changes it, this silently falls back to today's behaviour rather than breaking.
- **Fix: a persistent sub-pixel scrollbar in landscape.** Measured live: the view container can sit a fraction of a pixel taller than the actual viewport even outside edit mode, and rounding the pinned height with `Math.round()` could round the wrong way and trigger a scrollbar. Switched to `Math.floor()` — the card now only ever errs a fraction of a pixel short, never long.

## [4.5.1] - 2026-07-15

### Fix: empty scroll strip under the card in viewport-height layout

- **Portrait `layout: height: viewport` no longer leaves a stray scrollable gap the size of the HA header (or the edit-mode bottom bar).** The card pins its height in JS from `innerHeight − <card top offset>`, but that pin was only ever refreshed on an actual `window` resize event. If the HA header rendered/settled *after* the card's first paint, or the dashboard's edit-mode bar appeared/disappeared, the card's top offset (or the space below it) shifted without the card itself changing size — so the pinned height went stale and the page picked up real, unwanted scroll.
- The card now also watches `document.body` with a `ResizeObserver`. When the page can actually scroll, `body`'s own content box grows or shrinks by that same amount (that's *why* the scrollbar shows up), so this reacts to the real cause — header settling, tabs appearing, the edit-mode bar — the moment it happens, with no polling and no risk of jank during the room-swipe gesture.

## [4.5.0] - 2026-07-11

### Home Assistant's own preview now follows the edited room (`url_sync`)

- **HA's native right-side preview tracks the room you're editing.** When `url_sync` is enabled, the editor now writes the `#room=…` hash (and fires `hashchange`) for the room being edited — on open and whenever you change the room picker. HA's own preview card reads `url_sync`, so it switches to that room instead of showing the first room / live-presence room. This automates the manual "scroll back and forth to restore `#room=…`" workaround, and also restores the hash after HA strips it on save. Requires `url_sync` (there's no other channel into HA's preview); the Drag-edit preview and the editor's room scoping work regardless.

## [4.4.0] - 2026-07-11

### Fix: editor now reliably opens on the room you were viewing

- **The editor-opens-on-viewed-room feature actually works now.** In 4.3.0 the card recorded its current room on *every* render. When Home Assistant enters edit mode it recreates the dashboard card (resetting it to the first room), and that fresh render overwrote the remembered room with room 0 *before* the editor read it — so the editor kept opening on the first room. The card now records the room **only when you actively switch rooms** (nav thumbnails, swipe, wheel, presence-follow), so the value survives HA's edit-mode recreation and save. Still works without `url_sync`, with the URL hash as a fallback.
- The **Drag-edit preview** (header checkbox) already follows the room picker — selecting a different room to edit re-renders the preview for that room, so you can see what you're editing. (Home Assistant's own right-side preview pane follows live presence and can't be steered.)

## [4.3.0] - 2026-07-11

### Light-controls height parity + reliable editor-opens-on-room

- **Toggle pills now match the slider height.** A `switch` pill and a `light` slider given the same height rendered at slightly different heights, because `material-slider-card` renders its own box around the configured pixel value. The toggle pill now measures the actually-rendered slider and matches it, so a mixed row (e.g. `Světlo` slider + `Zrcadlo` switch) lines up. When a row has no sliders, the toggles use the configured height directly.
- **Height field is now clearly general.** The Light-controls editor field is relabeled **"Control height — sliders & switches (px, vh, %, per-tier)"** — one setting drives the height of every control element in the strip (it always did for switches; the label now says so).
- **"Editor opens on the viewed room" no longer depends on the URL hash.** Home Assistant strips the `#room=…` hash when it enters edit mode (it navigates to `?edit=1`) and again on save, which made the v4.2.0 hash-based approach unreliable (you had to scroll to restore the hash). The card now records the room it's showing in an in-memory store (keyed by `card_id` / image), and the editor reads that on open. This survives the edit toggle and save, and works **without** `url_sync`. The URL hash remains a fallback.

## [4.2.0] - 2026-07-11

### Editor opens on the room you were viewing

- **The config editor now opens scoped to the room the card was showing** (requires `url_sync`). The card already writes the active room to the URL hash when you switch rooms; the editor now reads that same hash on open, so clicking *Edit* while looking at e.g. `Hall` opens the editor with Hall selected — the room picker and the drag-edit preview (with Hall's background image) follow. It's a one-time read on open, so manually changing the room picker afterwards still takes over, and a `hashchange` while editing won't move you. Without `url_sync` the editor opens on the first room as before. Card and editor are separate elements, so the URL hash is the shared channel; HA's own right-side preview pane still follows live presence and is not affected.

## [4.1.0] - 2026-07-11

### Light controls — switch support + editor gradient preview

- **On/off entities are now supported in `light_controls`.** Previously every entity was mounted as a `material-slider-card` with `control_type: light`, which only works for `light.*` (brightness). Now the domain is detected per entity: `light.*` still renders the brightness slider, while on/off entities (`switch.*`, `input_boolean.*`, `fan.*`, `script.*`, …) render as an **on/off toggle pill** that shares the same rounded shape, height, `bg_off` background and the lux-driven border ring. Tapping a pill calls `homeassistant.toggle`; when the entity is on it fills with the current lux-ring colour and switches the icon (`mdi:power` / `mdi:power-off`). No config change is needed — just add a `switch.*` (or any on/off entity) to `light_controls.entities`.
- **Editor: live gradient preview under the lux settings.** The Light controls editor section now shows a preview bar of the configured border-colour gradient, sampled from the *same* HSL ramp the sliders use (`lcBorderColor`), with tick marks at **¼, ½, ¾** and end labels `0 lx … <lux_max> lx`. It repaints live as you drag the low/high colour pickers or change `lux max` — no save/re-render round-trip.
- **Editor copy** for the Light controls section updated to reflect that both lights and switches are accepted (`+ Entity` button, `light.bedroom_1 · switch.lamp` placeholder, section title "Light & switch controls — sliders / toggles").

## [4.0.0] - 2026-07-10

### BREAKING — layout engine rebuild (see LAYOUT.md)

- **Two layout profiles — `portrait` / `landscape` — replace the 4-tier width system** (mobile/tablet/desktop/ultrawide). The profile is chosen by the **shape of the available viewport** (w/h ratio vs `layout.threshold`, default 1.0), not by device type; rotating a tablet switches profile automatically. Force with `layout.orientation`, or pin per device via `layout.orientation.by_browser` (browser_mod ID, GUI: "Pin THIS device").
- **% grid layout**: each profile defines `columns` / `rows` in % of the available screen and places regions (`nav`, `cards_above`, `image`, `lights`, `cards_below`, `cover`) into cells (`row`/`col`, spans like `1/6`, `overflow`, `align`). A region not placed in a profile is hidden. The user owns the percentages (Σ ≤ 100).
- **Root height**: `layout.height: viewport` (default — full view minus HA header, real top offset measured), `container`, or a fixed CSS length. Designed for panel-view dashboards.
- **Image region inverted**: the grid gives the image a fixed box; the image renders at its design aspect with `image_fit: cover|contain` (per-profile capable). Element % positions stay glued to the image — the v3 lock_aspect cover-stage now runs always, with its own ResizeObserver on the region.
- **Cover control placement per profile**: `control.placement` accepts `{portrait, landscape}` with `off | float | dock`. `float` = v3.3.0 tap-reveal overlay; `dock` = permanently visible in the `cover` grid region — orientation (vertical rail vs horizontal bar) follows the region's own shape.
- **Removed**: tiers `tablet`/`ultrawide`, `breakpoints`, `mobile_breakpoint`, `nav.auto_breakpoint` (`position: auto` → `top`), `max_height` (use the image region's %), tier lists in strip `media:` (now `all | portrait | landscape`).
- **Auto-migration**: configs without `layout:` are converted in memory on load — `mobile`→`portrait`, `desktop`→`landscape`, `tablet`/`ultrawide` dropped (per-element blocks cleaned), scalars (`aspect_ratio`, `border_radius`, `light_controls.height`) remapped, a starter `layout:` generated mirroring the old stacked look (side nav becomes a landscape column). The editor shows a banner with **Save migrated config**.
- **Editor**: Responsive tab → **Layout tab** (height source, orientation, threshold, per-device pin, gap, both profile grids with per-region row/col/scroll), per-profile inputs for `aspect_ratio` / `border_radius` / `image_fit`.
- **Test mode**: region outlines + name tags, live viewport×profile badge, and a **profile switch button** (⇅) to preview the other profile; FLIP (day/night filters) unchanged.
- Swipe ghosts render the image region only and fill the image box (no layout recursion inside the drag preview).
- **Empty placed regions render nothing** — rooms can share a grid cell (e.g. `cards_above` + `lights` on one row when no room has both) and `auto` rows/columns collapse to 0 in rooms without that content. Test mode still outlines the empty cell (non-interactive).
- **Rows pack from the top** (`align-content: start`) — leftover height stays at the bottom instead of being distributed into `auto` rows as ugly gaps (rows summing to <100 % are fine).
- **Intrinsic image row**: when the image region sits on an `auto` row, the image box sizes itself from the design aspect (CSS `aspect-ratio` on `.wrap`, refined to the image's natural ratio under `lock_aspect`) — exact fit, no crop, no letterbox; strips above/below hug the image.
- **Dock orientation is derived from the grid definition** (`rocCoverHoriz`), not from measuring the box — `auto` tracks size to content, so measuring was circular (a vertical rail kept its row tall → stayed vertical at the bottom). One full-width row → horizontal bar; side column / row span → vertical rail; `place.cover.direction: horizontal|vertical` overrides. Multiple docked bars stack (`.roc-ccdock.ccd-h`).

## [3.3.0] – 2026-07-08

### Added
- **Cover control (roleta) — interactive GUI for `cover` entities, built on the
  existing `blinds` element.** A `blind` can carry a `control:` block that turns
  its visual overlay into a slim, **icon-only** controller: a draggable position
  rail (`cover.set_cover_position`, throttled + live), up / stop / down buttons,
  and quick-jump **presets** (position + icon + colour) — each a single icon; the
  `name` is a tooltip only. Up/Down do a full travel (`open_cover` /
  `close_cover`); `Stop` (`stop_cover`) highlights while the cover is moving. The
  controller is **hidden until you tap the window** (the blind graphic), and only
  one shows at a time. Two placements per blind: `placement: float` — placed
  freely via `top` / `left`, sized to the window height — or `placement: dock` —
  a slim rail pinned to the image edge (`dock_side: left | right`) filling the
  full height. On the `mobile` tier the controller flips to a **horizontal bar at
  the bottom**, and `touch-action: none` keeps drags from leaking to the room
  swipe / page scroll. Covers with no `current_position` (assumed-state) hide the
  rail and keep the buttons + presets. Preset colours accept HA names (`indigo`,
  `amber`, `blue-grey`, …) or any CSS colour. The editor’s *Elements → Blinds*
  section gained a **Control** sub-panel (placement, float top/left/width, dock
  side, slider, preset rows). Backward compatible — a blind with no `control:`
  renders exactly as before — and the control is stripped from room-swipe
  neighbour previews.

```yaml
blinds:
  - id: bedroom_roller
    entity: cover.roller_motor_bedroom
    top: 6%
    left: 8%
    width: 22%
    height: 30%
    blind_type: roller
    control:
      placement: float        # float (place via top/left) | dock (edge rail)
      top: 12%                # float position (sized to the window height)
      left: 34%
      dock_side: right        # left | right   (dock only)
      slider: true
      presets:
        - {position: 100, icon: mdi:blinds-open,         color: amber,     name: Open}
        - {position: 65,  icon: mdi:blinds,              color: orange,    name: Day}
        - {position: 2,   icon: mdi:roller-shade,        color: blue-grey, name: Peek}
        - {position: 0,   icon: mdi:roller-shade-closed, color: indigo,    name: Closed}
```

---

## [3.2.3] – 2026-07-08

### Fixed
- **`light_controls` sliders were dragged with the image during room swipes.**
  The light-controls strip is room-scoped (in `ROOM_KEYS`), so the neighbour-
  preview ghost pulled its own `light_controls` from `rooms[idx]` and rendered
  them over the sliding image — the sliders slid in with the swipe instead of
  staying put (the same class of bug previously fixed for `cards_above` /
  `cards_below`). `_renderNeighbourPreview` now strips `light_controls` from the
  ghost config (top-level and per-room), so during a swipe only the room image
  and its in-image elements move; the sliders are recomputed after the swipe
  commits.

---

## [3.2.2] – 2026-07-08

### Fixed
- **HACS validation failed — repository had no `LICENSE` file.** Added the MIT
  `LICENSE` file in the repo root (the licence was already declared in
  `package.json` and the source header, but HACS validates the actual file).

### Changed
- **Editor *Elements* tab — readability pass.** Section headers are now sorted
  alphabetically, each carries a Material icon, and the title/description are
  split into a bold name + muted subtitle with the item count shown as a pill
  badge (greyed out when the section is empty). The *Image* tab sections got the
  same treatment.

---

## [3.2.1] – 2026-07-08

Follow-ups to the `light_controls` feature shipped in 3.2.0.

### Fixed
- **`bg_off` (off-state slider background) never applied.** It was set as an
  inline CSS variable, which `material-slider-card`'s `colorize` overrode — the
  slider background stayed the card's default instead of the configured colour.
  The pill shape, background and lux-ring border colour are now injected into the
  slider's shadow root as an `!important` stylesheet (the same technique as the
  `card_mod` this feature replaced), so `bg_off` takes effect and the ring colour
  stays authoritative over the card's own inline styles.

### Added
- **`light_controls.height` accepts screen-relative and per-tier values.** Besides
  a plain px number it now takes a viewport unit (`4vh`, or `5%` of the screen
  height) or a per-tier object (`{mobile, tablet, desktop, ultrawide}`,
  nearest-smaller fallback), resolved to px at render via the card's responsive
  tier system — a fixed px looked tiny on desktop, `4vh` scales across screens.
  The editor's *Slider height* field is now a text input that also accepts a
  per-tier flow map, e.g. `{ mobile: 20, desktop: 60 }`.
- Smoke tests for `lcResolveHeight` (units + per-tier) and `lcSliderCss`.

---

## [3.2.0] – 2026-07-07

### Added
- **`light_controls` — GUI light sliders with a lux-driven border ring.** A new
  room-scoped key renders a strip of `material-slider-card` sliders above the
  image, one per light, whose border colour tracks a lux sensor: a smooth HSL
  gradient between two configurable anchor colours (dark = low lux, bright =
  high lux). This replaces the hand-written `card_mod` + Jinja template — the
  ring colour is computed in JS and applied through the card's own CSS variables,
  so it needs no `card_mod` and recomputes cheaply (one HSL calc, applied only
  when the colour actually changes; the lux sensor rides the standard
  change-detection path). Fully configurable from the editor: add/remove lights
  (each with an optional name), columns, slider height, lux sensor, `lux_max`,
  the two anchor colours and the off-state background.
  - New editor section under the **Elements** tab: *Light controls*.
  - Helpers `rgbToHsl`, `toHslParts`, `lcBorderColor`, `lcNormEnts`; the default
    anchors reproduce the previous card_mod gradient (hsl 250→45) almost exactly.
- Smoke tests for the light-controls colour maths and entity normalisation.

---

## [3.1.0] – 2026-07-03

### Added
- **`nav.live: composite` — live mini-room thumbnails** (Phase 1 of the v3.1
  mini-room vision). Nav thumbnails become true miniatures of each room: the
  room's currently **active overlay images** are stacked over its base image
  (top-most z on top), the **conditional base image** is resolved the same way
  as on the main card, and the thumb filter now supports **`brightness_model`**
  (smooth day/night) in addition to `filter_conditions`. Pure CSS background
  compositing — no extra card instances, timers or template subscriptions.
  - Binary approximation: an overlay shows when its opacity resolves > 0.
  - Grouped (pop-up panel) and `visible_template`-driven overlays are skipped.
  - Change detection extended: other rooms' overlay/base/brightness entities
    (incl. attribute sources) feed the cheap nav-only refresh path from v3.0.7.
  - Editor: new **Live thumbnails** select in *Rooms & menu → Navigation menu*.
- Smoke tests for the extracted `bmFilter()` helper (brightness model → filter).

### Changed
- The main card's brightness-model filter computation was extracted into the
  shared `bmFilter()` helper (behaviour unchanged).

Phase 2 (`nav.live: full` — scaled real card instances with gauges/labels/blinds)
stays on the roadmap.

---

## [3.0.7] – 2026-07-02

Full-code-review release — every change traces to a finding in `ANALYSIS_v3.0.6.md`.

### Fixed
- **Per-room `base_camera` never refreshed** (A1). `_startCamera()` read the
  top-level config, but `base_camera` / `camera_refresh` are room-scoped keys —
  a camera defined inside `rooms[i]` never started its refresh timer (and the
  room showed no background at all without a `base_image`). The camera loop now
  uses the merged active-room view.
- **Keyboard focus was invisible on zones** (A2). Zones hard-coded
  `outline:none`; a `:focus-visible` outline (primary color) is now shown on
  zones, icons, labels and gauges when navigating by keyboard. Touch/mouse look
  is unchanged.
- **Test-mode resize was mouse-only** (A5). Resize handles now use Pointer
  Events, so zones/elements/gauges can be resized by touch on tablets.
- **Element ids and image URLs were interpolated unescaped** (A4). Ids are now
  escaped consistently in generated HTML and via `CSS.escape` in selector
  lookups; base/overlay image URLs escape quotes for `url('…')`. `setConfig`
  warns once when an id contains characters outside `A-Za-z0-9_-`.
- **Embedded cards went stale off-screen** (A6). `hass` is now forwarded to
  embedded cards (elements, nav cards, companion strips) even while the card is
  outside the viewport, so they're current the moment it scrolls back.
- **Numeric `aspect_ratio` was silently ignored** (A7). `aspect_ratio: 1.78`
  (number or numeric string, incl. per-tier values) now works everywhere —
  wrap padding, `max_height` cap, nav thumb ratio and `lock_aspect`.
- **Climate sliders could request absurd temperatures** (A8). Slider min/max
  now default from entity attributes (`min_temp`/`max_temp` for climate,
  `min`/`max` for number) before falling back to 0–100.
- **A tap after a cancelled room swipe was swallowed** (A9). The drag
  suppression flag resets on `pointercancel`.
- **Swipe ghost churn** (A10). The neighbour-preview card instance no longer
  opens `render_template` subscriptions or camera timers (it lives < 0.5 s).
- **Stale async card mounts** (A11). Card-helper callbacks from an outdated
  render bail out via a render-generation counter instead of pushing orphaned
  elements that kept receiving `hass` forever.
- **`navigate` action** now also fires HA's canonical `location-changed` event
  (popstate kept for compatibility) (B).
- **Unquoted Jinja in YAML textareas** is kept as a plain string by the
  built-in parser instead of being mangled into an inline map (B).

### Changed
- **Change detection is now scoped to the active room** (D1). Entities that only
  drive other rooms' nav thumbnails/chips trigger a cheap nav-only refresh
  instead of the full update pass — a real win on large multi-room configs with
  busy sensors.
- **Overlays no longer force permanent GPU layers** (D2). Removed the blanket
  `will-change:opacity,transform` + `translateZ(0)` from overlay layers;
  browsers promote layers automatically during the opacity/filter transitions.
- **Image preload is staged** (D3). The active room + swipe neighbours load
  immediately; remaining rooms of large configs load on browser idle time.
- **Editor performance & output** (D4–D6): the entity datalist is cached instead
  of being rebuilt on every editor render; clones use native `structuredClone`;
  the editor no longer writes default values into saved YAML
  (`filter_transition: 2s ease`, `test_mode: false`, gauge/blind `min: 0` /
  `max: 100`, icon `size: 20px`, empty element arrays).
- **Dead code removed** (C1–C2): `mApply()` helper and the unused `_mobActive`
  flag.

### Added
- **Slider value bubble** (E2). Zone sliders show a live readout while dragging
  ("72 %", "21.5 °") — the fill alone was hard to read precisely.
- Smoke tests for the new pure helpers (`rocRatio`, `escSel`, Jinja YAML guard).

### Not done (by decision)
- A3 (keyboard access for badges) — declined as impractical in real use.
- B window.confirm styling and the editor's length-only staleness check stay
  as documented trade-offs.

---

## [3.0.6] – 2026-06-20

### Fixed
- **Quick flash on the left edge after swiping to the next room (mobile).** On
  commit, `_switchRoom` laid a crossfade clone of the old room on top and faded
  it out. With `lock_aspect` the content is a cover-stage wider than the visible
  box, so the clone's translate didn't push it fully off-screen and a sliver
  flashed on the left. The swipe commit now re-renders **without** that crossfade
  clone — the drag preview already covers the transition — so there's no flash.
  Nav / wheel / presence room changes keep the crossfade as before.

---

## [3.0.5] – 2026-06-20

### Fixed
- **Finger-swipe between rooms dragged the incoming room's companion cards.** The
  neighbour preview is a full card instance; it stripped the top-level
  `cards_above` / `cards_below` but not the **per-room** ones (they're room-scoped
  in `rooms[]`). So the incoming room pulled its own strips from `rooms[idx]` and
  rendered them above/below the preview image, and they slid in with it. The
  preview now strips `cards_above` / `cards_below` from **every room** too, so
  during the swipe only the room image moves; companion cards switch at commit.

---

## [3.0.4] – 2026-06-20

### Changed
- **Reverted the day/night blind to the original 3.0.0 model.** The rework in
  3.0.1 was based on a wrong mental model and didn't match real hardware; the
  3.0.0 two-layer rendering was the closest, so it's restored. Accurate day/night
  blind modelling stays an open item to revisit with a real-world reference.
  (Versions 3.0.2 and 3.0.3 were internal blind-model experiments, never
  released.)

### Fixed
- **Release workflow** — `action-gh-release` now passes an explicit `tag_name`,
  fixing the "GitHub Releases requires a tag" failure when publishing a release.

---

## [3.0.1] – 2026-06-20

### Fixed
- **Day/night blind animation drifted as it closed.** The `day_night` blind drew
  its stripes with two gradient layers, the second offset by
  `position × slat_count × (slat_pitch / 2)`. Because that offset is many times
  the tile size, the two layers' alignment wrapped around several times across
  the travel, so the bands visibly oscillated open/closed instead of closing
  once — plus a snap at exactly 100 %. The blind is now a **single, top-anchored
  striped layer** whose covered height tracks the position (Model A — a
  descending striped fabric): stripes stay put, the leading edge descends
  smoothly, and a fully closed blind shows exactly `slat_count` slats.
- New optional **`slat_snap: true`** rounds the covered height to whole slats, so
  the leading edge lands on a slat boundary instead of cutting one mid-band
  (off by default = smooth motion).

---

## [3.0.0] – 2026-06-20

The roadmap-completion release. Everything that used to be YAML-only in the
editor now has a proper GUI, the two image-filter systems are unified behind a
single mode switch, and the active room can be shared and bookmarked through the
URL. Fully backwards compatible with 2.x configs.

### Editor — GUI completeness
- **Navigation menu is fully editable in the GUI.** The old single `nav:` YAML
  textarea in *Rooms & menu* is replaced by structured fields: **style**,
  **position**, **height**, **item width**, **mobile height**, **auto
  breakpoint**, **wheel switch** and a **follow button** toggle. Chips and
  custom strip cards stay as YAML lists (they're arbitrary card/sensor configs),
  and invalid YAML in those two fields is now preserved instead of being wiped.
- **Dedicated per-tier inputs** for `aspect_ratio`, `border_radius` and
  `max_height` in the *Responsive* tab — one cell per tier
  (mobile / tablet / desktop / ultrawide) instead of having to drop to YAML to
  set an object. A single value still applies to all tiers; values follow the
  same nearest-lower-neighbour inheritance as before.
- **Unified image-filter section.** `filter_conditions` (discrete, first-match)
  and `brightness_model` (smooth interpolation from a sensor) used to be two
  separate sections — confusing, because at runtime `brightness_model` always
  wins. They're now one **Image filters** section with a **mode** switch:
  **Conditional** or **Smooth**. The switch is authoritative — saving keeps only
  the active mode and drops the other, so what you pick is what runs.
- **"Advanced" toggle.** Each element's raw per-item YAML textarea (the escape
  hatch for fields without a dedicated control) is now hidden behind a global
  **Advanced** checkbox in the editor header, so the common path stays clean.
- **URL-sync control.** New checkbox + optional key field in *Rooms & menu*
  (see `url_sync` below).

### New features
- **URL deep-linking — `url_sync`.** Opt-in. `url_sync: true` keeps the active
  room in the page URL as `#room=<id>` (set `url_sync: <key>` for a custom hash
  key). Rooms become **bookmarkable and shareable**: opening a URL with
  `#room=bedroom` jumps straight to that room (and holds it against presence for
  `follow_hold`). Every room switch — swipe, wheel, nav, presence — rewrites the
  hash, and the card reacts to back/forward navigation and manual hash edits.
  The room value matches a room `id`, `name` or `area_match`. Off by default; the
  editor and drag previews never touch the dashboard URL.
- **Full-room finger-drag preview.** While you drag between rooms, the incoming
  neighbour is now a **fully rendered room** — background, brightness/darkness
  filters, overlays, icons, gauges and live entity states — instead of just the
  static base image. Falls back to the base image if a preview instance can't be
  built.
- **Conditional follow button.** The nav **follow button** now appears only on
  devices that actually resolve `room_entity` to a real presence sensor via an
  explicit `by_browser` / `by_user` mapping. Devices with no usable presence
  source (e.g. a laptop not in the Bermuda browser list) no longer show a button
  that can't do anything. A plain-string `room_entity` still applies everywhere.

### Compatibility
- Backwards compatible with all 2.x configs. The unified filter editor opens
  existing cards in the correct mode based on whether they have
  `brightness_model` or `filter_conditions`. `url_sync` is opt-in, so nothing
  changes unless you enable it.

---

## [2.2.0] – 2026-06-13

### Added
- **Mouse-wheel room switching** on desktop — `nav.wheel`:
  - `horizontal` (or `true`) — switch rooms with a **horizontal** scroll wheel
    (`deltaX`); recommended, since horizontal wheel doesn't scroll the page.
  - `vertical` — use the normal vertical wheel (`deltaY`) over the card.
  - `both` — whichever axis the wheel reports.

  One notch = one room (320 ms cooldown), wraps around, and counts as a manual
  switch (so `follow_hold` applies). `Ctrl`+wheel stays reserved for `zoom`,
  and the gesture is ignored while zoomed. `preventDefault` blocks the
  browser's horizontal back/forward swipe.

```yaml
nav:
  style: thumbnails
  wheel: horizontal     # horizontal | vertical | both
```

---

## [2.1.3] – 2026-06-13

### Fixed
- **Test-mode Save was intermittent.** It only searched for the card inside the
  view matching the current URL path — but navigating or switching rooms makes
  the URL point at a different view than the one the card sits on, so the save
  failed with “card not found” seemingly at random. Save now searches the
  **entire dashboard** (every view, section and nested stack/grid) and matches
  by `cfgKey` (your `card_id`), so it no longer depends on which view the URL is
  on. Error messages are clearer (`card not found in dashboard` /
  `N matching cards — set a unique card_id`). **Tip:** keep a unique `card_id`
  set for rock-solid matching.

---

## [2.1.2] – 2026-06-13

### Fixed
- **`lock_aspect` did nothing in multi-room cards (vertical drift).** Image
  measurement only looked at the root config's `base_image`, but in multi-room
  every background lives inside `rooms[]` — so no aspect was ever detected,
  `lock_aspect` silently fell back to the default crop, and elements drifted
  vertically across tiers (covers/blinds too tall on mobile, too low on
  ultrawide). The card now measures the background (and overlay) images of
  **every room** up front, so `lock_aspect: true` locks each room to its own
  image. Single-room cards are unaffected.

---

## [2.1.1] – 2026-06-13

### Fixed
- **`lock_aspect: true` now detects each room's own image.** The natural-aspect
  auto-detection cached only a single image, so in a multi-room card where each
  room uses a different background (and the images have different resolutions),
  rooms other than the first kept drifting. The card now caches the natural
  aspect of every image separately (keyed by URL) and measures already-cached
  images synchronously, so each room locks to its own image. **For
  different-resolution images per room, use `lock_aspect: true`** (not a single
  explicit aspect, which can only match one of them).

---

## [2.1.0] – 2026-06-13

### Added
- **`lock_aspect` — keep overlays glued to the image across every tier.** With
  per-tier `aspect_ratio` the single source image is cropped differently on
  each device (`cover`), so percentage-positioned zones/icons/blinds drifted
  off their features. `lock_aspect` builds a fixed-design-aspect stage that
  *covers* the per-tier box and centers it; all elements live on that stage,
  so they stay locked to the image — per-tier `aspect_ratio` now only changes
  **how much** of the image is cropped, not **where** elements sit.
  - `lock_aspect: true` — design shape auto-detected from the base image's
    natural dimensions.
  - `lock_aspect: "1720/968"` — pin an explicit design aspect (your source
    image's real W/H), useful with `base_camera` or when you want a specific
    frame.
  - Off by default; existing cards are unchanged. New field in the editor's
    **Responsive** tab.

```yaml
breakpoints: {mobile: 600, tablet: 1281, desktop: 1925}
aspect_ratio:
  mobile: 1720/914
  tablet: 1720/807
  desktop: 1720/668
  ultrawide: 1720/670
lock_aspect: 1720/968        # ← elements now stay put across all four
```

---

## [2.0.0] – 2026-06-13

The "one card rules them all" release — responsive across phone, tablet, desktop
and ultrawide from a single card, plus a fully reorganised tabbed editor.

### Highlights (since 1.12)
- **Responsive tiers.** A four-tier system (`mobile` / `tablet` / `desktop` /
  `ultrawide`) driven by the card's own width. Per-element `tablet:` / `desktop:` /
  `ultrawide:` override blocks (joining `mobile:`), per-tier `aspect_ratio` /
  `border_radius` / `max_height`, and configurable `breakpoints`. One card adapts
  everywhere — no more maintaining a separate card per device.
- **`max_height` height cap.** Stops the image growing too tall on wide screens —
  caps the height and centres the box (letterbox), keeping element positions valid.
- **Tabbed editor.** The old wall of accordions is now four tabs — **Image**,
  **Elements**, **Responsive**, **Rooms & menu** — with a persistent header holding
  the room picker, Test mode and the Drag-edit preview. First-run onboarding guides
  you to set a background before the rest of the editor appears.
- **Drag-edit preview** follows the selected room and lets you drag/resize elements
  right in the editor.
- **Hold-gesture feedback.** Elements with a `hold_action` show a progress ring that
  fills and turns green when the hold registers.
- **GUI for more things.** Breakpoints, companion cards (`cards_above` /
  `cards_below`), and room reordering are now editable in the GUI instead of YAML.
- **Test-mode size readout.** A live width + active-tier badge to help tune
  breakpoints on each device.

### This release also adds
- **Cleaner test mode** — resize handles now appear only on the element you've
  selected (click to select), instead of on every element at once. Embedded cards,
  zones and gauges are all click-to-select; arrow keys nudge the selection.

### Compatibility
- Backwards compatible with 1.x configs: existing `mobile:` blocks and
  `mobile_breakpoint` keep working.

---

## [1.15.2] – 2026-06-13

### Added
- **Companion cards in the GUI** — the Image tab now has *Cards above image* and
  *Cards below image* YAML fields. Paste a card config you built elsewhere to stack
  full Home Assistant cards above/below the room image (handy on mobile). Per room;
  each list item is a card config, or `{card, height, media}`
  (`media: all|mobile|tablet|desktop|ultrawide`). Previously `cards_above` /
  `cards_below` were YAML-only with no editor field.

### Changed
- **Clearer room-icon label** — the per-room *Room icon* field now states it's
  only shown when the nav style is `tabs` (it doesn't appear with the default
  `thumbnails` navigation, which uses the room image instead).

### Fixed
- **Drag-edit preview now follows the selected room** — the in-editor preview used
  to always show the default/last room (e.g. living room) regardless of which room
  you were editing. It now renders the room picked in the header and stays on it
  (presence-following is disabled inside the preview). Renamed "Interactive
  preview" → "Drag-edit preview" with a tooltip explaining it's a live, draggable
  copy (and that the panel on the right is Home Assistant's own preview, which
  follows live presence and won't track the room selector).

### Added
- **Reorder rooms from the GUI** — move-up / move-down arrows next to + Room /
  Remove in the Rooms &amp; menu tab let you change room order (which is also the
  order of the thumbnail navigation) without editing YAML.

### Changed
- **Room picker, Test mode &amp; Interactive preview moved to a persistent header**
  — the active-room dropdown now lives at the top of the editor (visible on every
  tab), so you can switch which room you're editing without leaving the Image or
  Elements tab. Test mode and Interactive preview sit next to it.
- **Responsive tab now owns the image shape** — `aspect_ratio`, `border_radius`,
  `max_height` and the breakpoint thresholds (incl. legacy `mobile_breakpoint`)
  all live together in the Responsive tab. The Image tab keeps just the
  background, filters, weather, filter-transition and zoom.
- **Removed the Code tab** — it duplicated Home Assistant's built-in "Show code
  editor". Editor is now four tabs: Image / Elements / Responsive / Rooms &amp; menu.

### Notes
- Remaining v1.15.x editor work: a proper GUI block for the menu/nav strip
  (currently still YAML), plus optional per-tier inputs for aspect ratio.

### Changed
- **Editor is now tab-based** — the grouped sections moved into five top tabs:
  **Image** (background, filters, brightness), **Elements** (zones, icons, labels,
  badges, gauges, blinds, embedded cards, overlays, groups), **Responsive**,
  **Rooms &amp; menu** (room list, presence, nav strip), and **Code**. Switching
  tabs no longer scrolls a long wall of accordions, and your active tab is kept
  while you work. The first-run onboarding (set a background first) is unchanged.

### Added
- **Responsive tab** — set the tier breakpoints (mobile / tablet / desktop upper
  bounds in px) directly in the GUI instead of YAML, with a reminder that tiers
  follow the card's own width and that Test mode shows a live width + tier badge.
- **Code tab** — a read-only preview of the full card config as YAML.

### Notes
- This supersedes the 1.14.0 accordion grouping with the tabbed layout agreed for
  the v1.14 editor pass. Per-tier `aspect_ratio` / `max_height` GUI fields and a
  dedicated menu/nav editor are coming in the next iterations.

### Changed
- **Editor restructured into four groups** — the flat wall of ~14 accordions is
  now organized under labelled headings: **Start here** (Background &amp; basics),
  **Lighting &amp; atmosphere** (filters, brightness model), **Elements** (zones,
  icons, labels, badges, gauges, blinds, embedded cards, overlays) and
  **Advanced** (element groups, multi-room). Background is first and open by
  default; multi-room and groups moved to Advanced.
- **Clearer section names** — each element section now says what it is at a
  glance ("Zones — invisible tap areas", "Icons — state-aware mdi icons",
  "Labels — entity values as text", …) instead of bare jargon.

### Added
- **First-run onboarding** — a brand-new card (no background, no elements) now
  opens to a single focused step: set a background image (or camera), with a
  short hint to enable Interactive preview and drag elements on. The full grouped
  editor appears automatically once a background is set.

---

## [1.13.5] – 2026-06-13

### Fixed
- **Per-tier values now apply in test mode** — `test_mode` disables per-element
  tier overrides (so dragging always edits the base), but it was also forcing
  per-tier *scalars* (`aspect_ratio`, `border_radius`, `max_height`) to the
  desktop value. So on an ultrawide screen the test-mode readout correctly said
  `ultrawide` while the card still rendered the desktop aspect ratio. These
  scalars now follow the actual detected tier even in test mode, and crossing a
  tier boundary while resizing in test mode re-renders to pick up the new value.
  Live (non-test) rendering was already correct.

---

## [1.13.4] – 2026-06-13

### Added
- **Test-mode size readout** — enabling `test_mode` now shows a small badge in
  the top-left corner with the card's current width in pixels and, below it, the
  responsive tier that width maps to (mobile/tablet/desktop/ultrawide). It
  updates live as the card resizes, so you can read the exact width on each
  device and set `breakpoints:` to match. Note the tier is detected from the
  card's own width (its dashboard column), not the device screen resolution.

### Docs
- Tier thresholds are configurable via a top-level `breakpoints:` map, e.g.
  `breakpoints: { mobile: 600, tablet: 1024, desktop: 1600 }` (each value is the
  exclusive upper bound; `ultrawide` is the rest). Legacy `mobile_breakpoint`
  still overrides the mobile bound.

---

## [1.13.2] – 2026-06-13

### Added
- **Hold gesture feedback** — elements with a `hold_action` now show a circular
  progress ring while you press. It fills over the hold delay and turns green
  the moment the hold registers, so you know you've held long enough (no more
  guessing). A short grace period keeps quick taps from flashing the ring.
  Opt out globally with `hold_feedback: false`; customize via `hold_color`
  (in-progress ring) — the "registered" colour is green by default.

---

## [1.13.1] – 2026-06-13

### Added
- **Responsive tiers** — the single binary mobile/desktop profile is now a
  four-tier system driven by the card's own width (container width, not the
  viewport — correct for HA dashboard columns): `mobile` (`< 600px`),
  `tablet` (`600–1024px`), `desktop` (`1024–1600px`) and `ultrawide`
  (`≥ 1600px`). One card now adapts to phone, tablet, PC and ultrawide
  without maintaining separate cards.
- **Per-element tier overrides** — every element (zones, badges, icons,
  labels, gauges, blinds, embedded cards) accepts `tablet:`, `desktop:` and
  `ultrawide:` override blocks in addition to the existing `mobile:`. Each
  block merges over the base element, so you only specify the deltas that
  differ on that tier:
  ```yaml
  - id: temp
    top: 10%
    left: 80%
    font_size: 2%
    mobile:    { top: 6%,  left: 70%, font_size: 4% }
    ultrawide: { top: 12%, left: 85%, font_size: 1.5% }
  ```
- **Per-tier `aspect_ratio` and `border_radius`** — these accept either a
  single value (as before) or a per-tier object. A missing tier falls back to
  the nearest defined tier (smaller first, then larger):
  ```yaml
  aspect_ratio: { mobile: 4/3, tablet: 16/10, desktop: 16/9, ultrawide: 21/9 }
  ```
- **Custom breakpoints** — override the tier thresholds with a top-level
  `breakpoints: { mobile, tablet, desktop }` (each value is the exclusive
  upper bound; `ultrawide` is the rest).
- **Strip media tiers** — `cards_above`/`cards_below` `media:` now also accepts
  individual tier names and comma lists (e.g. `media: tablet,ultrawide`)
  alongside the legacy `all` / `mobile` / `desktop` (`desktop` = any non-mobile).
- **`max_height` height cap** — optional per-tier ceiling for the image box. On
  wide screens (FHD/2K) a fixed aspect ratio makes the image grow tall with the
  card width; `max_height` caps the height and centers the box, letterboxing the
  sides instead. Accepts a single value or a per-tier object, e.g.
  `max_height: { desktop: 70vh, ultrawide: 80vh }`. The box keeps its aspect
  ratio, so all `%` element positions stay valid.

### Changed
- Tier changes (resize, rotation, moving the card to a different dashboard
  column) re-render the card automatically, just like the old mobile flip.

### Compatibility
- Fully backward compatible: existing `mobile:` blocks and `mobile_breakpoint`
  keep working unchanged (`mobile_breakpoint` overrides the mobile threshold).
- The GUI editor exposes per-tier `aspect_ratio`/`border_radius` and per-element
  tier blocks via YAML for now; a dedicated centralized "Responsive" panel with
  a tier switcher is planned for the next release.

---

## [1.12.2] – 2026-06-12

### Fixed
- **Mobile nav polish** — thumbnails on the wrapped mobile strip now use a
  fixed height (`nav.mobile_height`, default `48px`) instead of preserving
  the aspect ratio, so both sensor chips fit again (the image crops to cover).
  Embedded nav cards get `flex-basis: 0` on mobile, so the ticker always
  shares its row with the follow button and takes exactly the remaining
  space — no more orphaned third row.

---

## [1.12.1] – 2026-06-12

### Fixed
- **Mobile navigation strip** — on narrow cards the horizontal strip used to
  overflow (only ~3 room thumbnails visible, rest behind a scroll). Below
  `mobile_breakpoint` the strip now wraps: all room thumbnails shrink to fit
  on the first row (aspect ratio preserved via CSS `aspect-ratio`), embedded
  nav cards (e.g. an alert ticker) move to the second row and stretch, and
  the follow button sits at the very end. Desktop keeps the single row.

### Changed
- The follow button now renders after `nav.cards` (far end of the strip) on
  all screen sizes, for consistent ordering.

---

## [1.12.0] – 2026-06-12

### Added
- **Per-room companion strips** — new room keys `cards_above:` and
  `cards_below:` render full-width HA cards in normal document flow above and
  below the room image (inside the card, switching together with the room).
  Built for mobile, where positioned overlays get cramped. Entries are plain
  card configs or `{card, height, media}`; `media: all|mobile|desktop`
  (default `all`) shows an entry only below/above `mobile_breakpoint` — so
  you can keep elegant overlay panels on desktop and get stacked control
  strips on the phone, from one config.

  ```yaml
  rooms:
    - id: bedroom
      cards_above:
        - media: mobile
          card: {type: grid, columns: 3, cards: [...]}   # lights
      cards_below:
        - media: mobile
          card: {type: custom:bubble-card, ...}          # blinds
  ```

---

## [1.11.1] – 2026-06-12

### Fixed
- **Room swipe no longer hijacks gestures inside embedded HA cards** —
  horizontal drags starting on an `elements[]` card (bubble-card sliders,
  cover controls, maps…) are now left to the embedded card, same as slider
  zones. Swiping between rooms still works everywhere else on the image.

---

## [1.11.0] – 2026-06-12

Presence-follow polish: follow modes, a follow button, active-room state
mirroring, an in-editor device mapper, and a swipe-vs-tap fix.
Verified against Home Assistant 2026.6.

### Added
- **`follow_mode`** — `always` (default, continuous follow), `initial` (jump
  to the presence room only once when the card loads — then navigation is
  fully manual) or `manual` (presence never moves the card by itself; only
  the follow button / `follow-room` action do).
- **Follow button** — a crosshair button at the end of the nav strip jumps to
  the presence room and clears the manual-navigation hold. It lights up in
  the accent colour whenever you're viewing a different room than the one
  presence reports. Hide with `nav.follow_button: false`. Also available as
  an action: `{action: follow-room}` on any zone/icon/badge.
- **`room_state_entity`** — the card mirrors the active room into a writable
  helper (`input_text` or `input_select`), so automations and other cards can
  react to where you're looking. Accepts the same per-device mapping object
  as `room_entity` (each device mirrors into its own helper).
- **Editor: "Map this device"** — the Rooms section now shows the
  browser_mod ID of the device the editor is open on, with an entity picker
  and a one-click button that writes `room_entity.by_browser` for you. Open
  the editor on each device, pick its presence sensor, click — done. Plus
  GUI fields for `follow_mode` and `room_state_entity`.
- **`nav.cards` placement** — `placement: start` puts a custom card before
  the room thumbnails (default `end`).

### Fixed
- **Swiping that started on a clickable zone no longer triggers the zone's
  action** — zones fire on `touchend`, which the previous click-only
  suppressor couldn't catch; actions are now suppressed during a room drag
  and for 400 ms after it.

---

## [1.10.1] – 2026-06-12

### Fixed
- **Side-rail nav collapsed to a thin strip with `nav.width: auto`** — a
  vertical rail has no intrinsic width to stretch into, so `width: 100%`
  items made the whole rail collapse. With `position: left/right/auto`,
  `width: auto` now falls back to the aspect-derived thumbnail width
  (explicit CSS widths keep working). Horizontal strips are unaffected.

---

## [1.10.0] – 2026-06-12

Per-device presence follow and nav chip styling.
Verified against Home Assistant 2026.6.

### Added
- **Per-device / per-user `room_entity` mapping** — `room_entity` now also
  accepts an object, so every device follows *its own* Bermuda sensor:

  ```yaml
  room_entity:
    default: sensor.phone_alice_area
    by_user:                      # matched against the logged-in HA user
      Alice: sensor.phone_alice_area
      Bob: sensor.phone_bob_area
    by_browser:                   # matched against browser_mod browser ID
      wall_tablet_living: sensor.phone_alice_area
  ```

  Resolution order: `by_browser` (exact browser_mod ID) → `by_user`
  (case-insensitive HA user name) → `default`. All mapped entities are part
  of change detection; manual-switch write-back targets the resolved entity.
  The editor field shows a hint and defers to YAML when a mapping is active.
- **Nav chip styling** — chips accept optional `background`,
  `border_radius`, `padding`, `border` and `font_size`, e.g. pill style:

  ```yaml
  nav:
    chips:
      - entity: sensor.{room}_temperature
        decimals: 1
        suffix: "°"
        background: "rgba(0,0,0,0.55)"
        border_radius: 8px
        padding: 1px 6px
        color_gradient: [...]
  ```

---

## [1.9.0] – 2026-06-10

Multi-room navigation strip customization. Verified against Home Assistant 2026.6.

### Added
- **`nav.width`** — item width in the navigation strip: any CSS size
  (e.g. `120px`), or **`auto`** to stretch room thumbnails/tabs evenly across
  the full available width. Default stays height × aspect ratio. In a side
  rail, `auto` makes items fill the rail width.
- **`nav.cards`** — embed arbitrary HA cards directly in the navigation strip
  (alert tiles, markdown, mushroom chips…). Entries are either a plain card
  config or `{width: 320px, card: {...}}`; without `width` the card flexes to
  fill the remaining strip space. Cards receive live `hass` updates and work
  in top/bottom strips as well as side rails.

```yaml
nav:
  style: thumbnails
  height: 64px
  width: auto                  # stretch thumbs across the strip
  cards:
    - width: 40%
      card:
        type: markdown
        content: >-
          💧 Zvýšená vlhkost v obýváku — {{ states('sensor.livingroom_humidity') }} %
```

---

## [1.8.0] – 2026-06-10

Final roadmap items: interactive preview inside the GUI editor, 3D parallax
tilt, a copy-paste preset gallery and HACS validation in CI.
Verified against Home Assistant 2026.6.

### Added
- **Interactive editor preview** — a checkbox at the top of the GUI editor
  mounts a live card instance with test mode forced on, directly inside the
  editor dialog: drag, resize, draw-to-create zones and keyboard-nudge there,
  with every change synced back to the form and the dashboard preview —
  **without ever enabling `test_mode` on the saved card**. The preview hides
  the Save button (the editor owns saving) and strips its forced flags from
  outgoing config updates.
- **3D parallax tilt** — `parallax: true` (or
  `{strength: 6, scale: 1.04, source: pointer|orientation|auto}`) tilts the
  scene toward the mouse on desktop and with device orientation where the
  platform allows it without a permission prompt. Pauses automatically during
  room drags; mutually exclusive with `zoom:`.
- **Preset gallery** — new `PRESETS.md` with copy-paste recipes: day/night
  filters, lux-driven dusk, weather moods, gauge palettes, dimmer zones, door
  portals, RGB glow via `color_from`, last-motion labels, Bermuda multiroom.
- **CI: HACS validation** — `hacs/action` job runs next to the smoke tests on
  every push/PR (groundwork for HACS default-repository submission).

---

## [1.7.0] – 2026-06-10

Multi-room phase 2 (adaptive navigation + finger-attached room drag) and a
complete snow rework. Verified against Home Assistant 2026.6.

### Added
- **Adaptive navigation position** — `nav.position` now accepts `left`,
  `right` and `auto` in addition to `top`/`bottom`. With `auto` the strip
  renders as a **vertical side rail** when the card is wider than
  `nav.auto_breakpoint` (default 1100 px) — on ultrawide screens the 16/9
  image doesn't fill the height, so the rail uses that dead space instead of
  eating vertical room; on narrow widths it falls back to the top strip.
  Flips live on resize/rotation.
- **Finger-attached room drag** — swiping between rooms is now a real
  filmstrip gesture: the room follows your finger, the neighbour's image is
  revealed alongside, release past 25 % of the width (or a quick fling)
  commits the switch, otherwise the room snaps back. Direction can be
  reversed mid-drag. Vertical page scrolling stays untouched
  (`touch-action: pan-y`), slider zones and zoomed state still own their
  gestures.

### Changed
- **Snow effect rebuilt** — the old snow was nearly invisible. Now three
  parallax layers of larger, soft-edged flakes (bright core + glow falloff)
  with opposing horizontal drift, seamless loops, and a denser/faster heavy
  tier for `hail`. Default opacity is now per-effect: snow 0.7, heavy snow
  0.8, rain 0.45, heavy rain 0.55, fog 0.5, lightning 0.6 (explicit
  `opacity:` still overrides).

---

## [1.6.0] – 2026-06-10

**Multi-room.** One card, your whole home: per-room configs, an auto-generated
thumbnail navigation strip with live filters and sensor chips, swipe and
door-zone navigation, and presence-driven room switching (Bermuda/BLE ready).
Fully backward compatible — without `rooms:` nothing changes.
Verified against Home Assistant 2026.6.

### Added
- **`rooms:` array** — each entry is a complete room config (`base_image`,
  `overlays`, `zones`, `gauges`, …) plus `id`, `name`, `icon`, `area_match`,
  `chips`. Top-level room-scoped keys act as shared defaults inherited by
  every room; card-level keys (`aspect_ratio`, `border_radius`, `zoom`,
  `mobile_breakpoint`, `haptic`) stay shared.
- **Auto-generated navigation** — `nav.style: thumbnails` (default) renders a
  strip of live room miniatures: each thumb shows the room's base image with
  its *active filter conditions applied* (night dim follows automatically)
  plus up to 3 sensor chips. `nav.chips` defines chips once for all rooms with
  a `{room}` placeholder (e.g. `sensor.{room}_temperature`), per-room `chips:`
  overrides. Styles: `thumbnails | tabs | dots | none`; `position: top|bottom`;
  `height`. Active room is highlighted; thumbnails are keyboard-accessible.
- **Room switching, four ways** — tap a nav thumbnail; **swipe** horizontally
  on the image (intent-detected, ignores slider zones, inactive while zoomed);
  **`switch-room` / `next-room` / `prev-room` actions** on anything clickable
  (doors on the floorplan become portals between rooms); or…
- **`room_entity:` presence follow** — point it at any entity whose state
  names a room (Bermuda trilateration area sensor, `input_select`, template
  sensor). The card follows it automatically; `area_match:` per room maps
  arbitrary state values (e.g. Bermuda area names) to rooms. Manual navigation
  takes priority for `follow_hold:` seconds (default 60). Writable entities
  (`input_select`/`select`) are synced back on manual switches — replaces
  browser_mod dashboard-switching scripts.
- **Animated transitions** — directional slide between adjacent rooms,
  crossfade for jumps; updates, template subscriptions, camera and tickers
  always run only for the active room.
- **`card_id:`** — explicit pairing key for editor/save/highlight matching;
  also lifts the old "two cards with the same base_image" limitation.
- **Editor: Rooms section** — room selector (all sections below edit the
  chosen room), add/remove room, id/name/icon/area_match/chips fields,
  room_entity + follow_hold + card_id + nav YAML, and a one-click
  **Convert to multi-room** migration for existing configs. Test-mode
  drag/resize/draw and Save write into the active room.

### Changed
- Smoke-test suite extended to 54 assertions (room merge, room matching,
  pairing keys, shared defaults).

---

## [1.5.0] – 2026-06-10

Layout & interaction release — the complete v1.5 roadmap: responsive mobile
position profiles, light-colour overlay tinting, draw-to-create zones,
pan & pinch-zoom floorplan mode, per-element fade/slide animations and
actions on gauges & labels. Verified against Home Assistant 2026.6.

### Added
- **Responsive mobile profiles** — every positioned element (zones, icons,
  labels, gauges, blinds, embedded cards, custom-positioned badges) accepts a
  `mobile:` block overriding `top`/`left`/`width`/`height`/`size`/`font_size`
  when the card is narrower than `mobile_breakpoint` (default 600 px). The
  card re-renders automatically when the profile flips on resize/rotation.
  Disabled in test mode, where dragging edits the desktop profile.
- **Light colour visualization** — `color_from: light.x` on an overlay tints
  the overlay image toward the light's current `rgb_color` (or
  `color_temp_kelvin`, converted via a Tanner-Helland approximation) using a
  computed sepia/hue-rotate filter chain. No more one PNG per colour.
- **Draw-to-create zones** — in test mode, click-drag on an empty area of the
  card sketches a rubber-band rectangle and creates a new zone with a unique
  id at that exact position, synced straight into the GUI editor.
- **Pan & pinch-zoom floorplan mode** — `zoom: true` enables two-finger
  pinch (1–4×), one-finger panning while zoomed, double-tap reset and
  Ctrl+wheel zoom on desktop. Taps and sliders keep working while zoomed.
- **Entrance/exit animations** — `fade: true` (or seconds) animates
  visibility changes of zones, icons, badges, labels, gauges and embedded
  cards; `slide: up|down|left|right` adds a 10 px directional slide.
  Works with `visible`, `visible_conditions` and `visible_template`.
- **Actions on gauges and labels** — `tap_action`, `hold_action` and
  `double_tap_action` are now supported on gauges (incl. radial) and labels;
  elements with actions become focusable buttons (Enter/Space work).
- **Editor** — new Basic settings fields for mobile breakpoint and
  pan & zoom; element/gauge/label YAML hints updated; `fade`/`slide`/`mobile`
  keys round-trip safely through the GUI editor.

### Changed
- Group fade now cooperates with per-element fade state (an element hidden by
  its own condition stays hidden when its group reappears).
- Smoke-test suite extended to 41 assertions (mobile merge, Kelvin→RGB,
  tint filter).

---

## [1.4.0] – 2026-06-10

Feature release delivering the complete v1.4 roadmap: templates on every
element type, relative-time labels, weather effects v2, snap-to-grid editing
with alignment guides, editor undo/redo, live icon previews and a CI test
suite. Verified against Home Assistant 2026.6.

### Added
- **`visible_template` on every element type** — zones, icons, badges,
  overlays, embedded cards, gauges and blinds can now be shown/hidden by any
  Jinja2 template, rendered live over the `render_template` WebSocket
  subscription. Takes precedence over `visible` / `visible_conditions` when
  both are set. Truthiness follows HA conventions (`false`, `off`, `no`, `0`,
  empty, `unknown` and `unavailable` hide the element).
- **`label_template` on badges** — badge chip text driven by a Jinja2
  template, same live mechanism as label templates.
- **Relative-time labels** — `format: relative` renders timestamps as
  localized relative time ("5 minutes ago" / "před 5 minutami") using
  `Intl.RelativeTimeFormat` in the dashboard language, refreshed every 30 s
  (paused while the card is off-screen). Works with `prefix`/`suffix`.
- **Weather effects v2** — new effects `fog` (drifting banks) and `lightning`
  (screen flash); `pouring` now renders denser, faster rain and `hail` dense
  snow via a new heavy tier; `lightning-rainy` combines rain + flashes. New
  `angle:` option tilts the rain direction (e.g. `angle: 115deg` for wind).
  Manual `effect:` accepts `rain`, `rain-heavy`, `snow`, `snow-heavy`, `fog`,
  `lightning`.
- **Snap-to-grid + alignment guides** — test-mode dragging snaps to a 0.5 %
  grid and magnetically aligns to the top/left edges of other elements, with
  live guide lines; hold **Alt** for free movement. Resize handles snap to the
  same 0.5 % grid.
- **Editor undo/redo** — 50-step history of every config change with ↶ / ↷
  header buttons and Ctrl+Z / Ctrl+Y (Cmd on macOS) shortcuts. Native
  text-field undo inside inputs is left untouched.
- **Live icon previews** — icon and badge `mdi:` inputs in the editor render
  the actual icon next to the field as you type.
- **CI test suite** — `tests/smoke.test.js` (34 assertions over the pure
  helpers: conditions, gradients, YAML parser round-trip, filters, template
  truthiness, relative time) + a GitHub Actions workflow running syntax check
  and tests on every push/PR. `npm test` runs them locally.

### Fixed
- Weather CSS could not previously express a flash overlay (`content` quoting
  in the embedded stylesheet) — caught by the new verification flow before
  release.

### Changed
- Editor weather effect selector offers the full v2 effect list.
- Embedded-card YAML textarea now round-trips `visible_template` correctly.

---

## [1.3.1] – 2026-06-10

### Fixed
- **Card no longer renders at the wrong height in sections view** — the
  `getGridOptions()` introduced in 1.3.0 declared a fixed `rows` count
  computed from an assumed card width. On wider dashboards the real card
  (whose height is driven by `aspect_ratio`) overflowed its grid cell, so
  following cards were laid out on top of it instead of flowing below.
  `rows` is now intentionally omitted, which per the HA docs makes the grid
  ignore row sizing and the card keep its natural aspect-ratio height
  (the pre-1.3.0 behaviour), while keeping the column defaults.

---

## [1.3.0] – 2026-06-10

Major release: bug-fix sweep from a full code audit, performance pass, editor
overhaul, and six new features. Verified against Home Assistant 2026.6.

### Added
- **Jinja templates on labels** — new `template:` option renders any Jinja2
  template live via the `render_template` WebSocket subscription. Replaces the
  entity value entirely; works with `color_gradient` (numeric results).
- **Slider zones** — new `slider:` option on zones: drag vertically or
  horizontally across a zone to set light brightness, cover position, fan
  speed, media volume, climate temperature or number value. Keys: `entity`,
  `direction`, `min`, `max`, `live`, `invert`, `color`. Shows a translucent
  fill while dragging; tap actions still work (drags are suppressed).
- **Radial gauges** — `orientation: radial` renders a circular SVG arc gauge
  with `arc` (degrees, default 270), `thickness`, optional `target` marker and
  full `color_gradient` support.
- **Camera background** — new `base_camera:` option uses a camera entity
  snapshot as the base layer, refreshed every `camera_refresh:` seconds
  (default 10, paused when the card is off-screen). `base_image` is now
  optional when `base_camera` is set.
- **Weather effects** — new `weather_overlay:` option renders an animated CSS
  rain/snow layer, driven automatically by a `weather.*` entity state or
  forced with `effect: rain|snow`. Configurable `opacity` and `z_index`.
- **Full action support** — actions now accept `target:` and `data:` for
  `call-service`, the HA 2024+ `perform-action` / `perform_action` aliases,
  `url` actions, `confirmation:` dialogs, and emit haptic feedback on the
  companion app (disable with `haptic: false` at card level).
- **Groups on overlays and zones** — `group:` is now supported on every
  element type, and group show/hide animates with a 0.25 s fade instead of an
  instant toggle.
- **Auto units on labels** — `suffix: auto` appends the entity's
  `unit_of_measurement` automatically.
- **`getGridOptions()`** — proper default sizing in sections-view dashboards,
  derived from the configured aspect ratio.
- **Card picker suggestion (HA 2026.6)** — the card suggests itself with a
  `base_camera` preset when a camera entity is selected in the card picker.
- **Editor: reorder buttons** (▲▼) on overlays, zones, badges, elements,
  icons, labels, gauges and blinds — overlay stacking order is finally
  editable without YAML.
- **Editor: live highlight** — opening an item panel in the editor flashes the
  corresponding element in the card preview.
- **Editor: version header** — the GUI editor now shows the installed card
  version; a version banner is also printed to the browser console.
- **Editor: new fields** — base camera + refresh, weather overlay,
  zone slider, zone group, overlay group, label Jinja template.

### Fixed
- **Group re-show left elements hidden** — badges, labels, gauges, blinds and
  embedded cards inside a group stayed invisible after the group was hidden
  and shown again unless they had their own `visible` condition.
- **`double_tap_action` without `tap_action` never fired** — the double-tap
  detector required a pending single-tap timer that only existed when a tap
  action was configured.
- **Dragging in test mode could be reverted by the next editor change** — the
  editor now re-renders its inputs after a position update from the card, so
  stale top/left values no longer overwrite the dragged position.
- **Attribute-based conditions didn't trigger updates** — conditions using
  `attribute:` anywhere (filters, overlays, visibility, badge labels/colors)
  are now part of change detection; previously only a state-string change
  re-rendered the card.
- **Embedded cards could render blank or freeze** — elements are now created
  through HA's official card helpers (`loadCardHelpers`), which resolves
  lazy-loaded `hui-*` cards and shows a proper error card on bad config; and
  `hass` is forwarded to embedded cards on every update so cards listing
  entities as plain strings (e.g. entities card) stay live.
- **Editor silently deleted config on invalid YAML** — YAML fields now keep
  the previous value and turn red when input can't be parsed. The editor also
  ships a built-in YAML parser/serializer, so YAML works even though HA
  provides no global YAML library (previously only JSON was accepted in
  practice).
- **Editor round-trip data loss** — unknown filter functions (`grayscale`,
  `invert`, `drop-shadow`, …) survive slider edits; keys removed from item
  YAML textareas are now actually removed from the config; clearing an
  overlay's conditions removes them; `rgba()` colors are no longer collapsed
  to opaque hex by the color pickers.
- **Cross-talk between two cards in test mode** — position updates and saves
  are matched to the editor by base image/camera; Save aborts with a clear
  message when two identical cards exist in the same view instead of
  overwriting the wrong one.
- **`%`-based label `font_size` now responds to card resizes** and no longer
  freezes at the initial render width.
- **Tapping a badge without `tap_action` no longer triggers the card-level
  `tap_action`.**
- **Stray tap after touch-dragging an element in test mode** is no longer
  swallowed permanently.
- Config values (ids, image URLs, icons) are HTML-escaped in the card markup.

### Changed / Performance
- Skip full re-render when `setConfig` receives an identical configuration
  (stops flicker while typing in the editor).
- Gradient stops are sorted once per render instead of on every state update;
  badge containers are cached; repeated style writes are guarded.
- Slider/gradient/color inputs in the editor are debounced (150 ms), so the
  preview no longer re-collects the whole form on every pixel of movement.
- Zones and icons with actions are keyboard-accessible (`Tab` + `Enter`/`Space`,
  `role="button"`, `aria-label`).
- Label/icon default colors are themeable via `--roc-label-color` /
  `--roc-icon-color` CSS variables.
- Editor inputs share a stylesheet class instead of repeating inline styles.

### Removed
- Stale `src/` TypeScript sources (frozen at ~v0.3), prehistoric `dist/`
  bundle (v0.2.0), `node_modules/`, `tsconfig.json` and `rollup.config.mjs`.
  The single source of truth is `room-overlay-card.js`; the dangerous
  `npm run build` scripts that would have overwritten it are gone.

---

## [1.2.9] – 2026-06-04

### Fix: Save now finds card in sections-layout views (HA 2024+)

HA 2024+ introduced a new `sections` view type (the default for new dashboards).
Unlike the classic `masonry` layout where cards live in `view.cards[]`, the
sections layout stores cards in `view.sections[].cards[]`.

The card search now walks both structures:
- `view.cards[]` — classic masonry/panel layout
- `view.sections[].cards[]` — sections layout (HA 2024 and newer)

This fixes the `card_not_found_in_view` error reported on dashboards using
the sections view type.

## [1.2.8] – 2026-06-04

### Improved: Save button diagnostics + hass.callWS fallback

- Uses `hass.callWS` (standard HA frontend method) with automatic fallback
  to `conn.sendMessagePromise` for compatibility.
- When auto-save fails, the overlay now shows the **exact error** in red below
  the header (e.g. `config_not_supported`, `card_not_found_in_view`, etc.)
  so it's clear whether the issue is YAML mode, permissions, or wrong view.

**Note:** If Lovelace is configured in YAML mode (`lovelace.yaml` /
`ui-lovelace.yaml`), `lovelace/config/save` is not supported by HA — the
overlay copy-paste workflow is the only option in that case.

## [1.2.7] – 2026-06-04

### Fix: Save button uses view-scoped search to handle duplicate cards

Searching the entire Lovelace config by `base_image` matched copies of the
same card in other views/dashboards (production, dev, backup tabs).

Fix: the current view is extracted from `window.location.pathname` and the
card search is scoped to that view only:

- `/lovelace/2` → looks in `views[2]` of the default dashboard
- `/my-dash/living-room` → dashboard `my-dash`, view with `path: living-room`
- Fallback to `views[0]` if no view segment in URL

This correctly distinguishes copies of the same card that live in different
views/tabs, even when they share the same `base_image`.

## [1.2.6] – 2026-06-04

### New: Save button writes directly to HA Lovelace storage

When `test_mode: true` and Lovelace is in storage mode (UI-managed), clicking
**💾 Save** now saves the card's current config directly to HA without any
copy-paste:

1. Fetches the full Lovelace config via `hass.connection.sendMessagePromise`
2. Locates the card by matching `type` + `base_image`
3. Replaces the card config with current positions
4. Saves the updated Lovelace config back to HA

On success the button shows **"✓ Saved!"** for 2.5 s.

**Fallback:** If Lovelace is in YAML mode, the card is not found (multiple
cards with the same `base_image`), or the connection is unavailable, the
config overlay (Ctrl+C copy) is shown instead with a console warning.

## [1.2.5] – 2026-06-04

### Fix: Save button now shows config overlay for reliable copy

`navigator.clipboard` is not available in all HA setups (HTTP, older browsers,
permission denied), so the previous clipboard-only approach silently did nothing.

Clicking **💾 Save** now toggles a dark overlay over the card with the full
config YAML in a read-only textarea — auto-focused and auto-selected so
**Ctrl+C** copies it immediately. The clipboard API is still attempted in the
background as a best-effort bonus. Close the overlay with ✕ or by clicking
outside it. Clicking Save again also closes the overlay.

## [1.2.4] – 2026-06-04

### Fix: Save button and roc-pos-update now work when test_mode is toggled in editor

Root cause: when test_mode is enabled via the checkbox in the GUI editor,
`setConfig()` is called but the `same` check skips `_render()` (no array
length changes). The `_rocPosHandler` window listener was only registered
inside `_render()`, so it was never set up in this case.

Fix: the test_mode checkbox listener in `_listen()` now also manages
`_rocPosHandler` directly — registering it when the checkbox is checked and
removing it when unchecked.

### Fix: Save button feedback messages

- **When editor is open (auto-save):** drag/keyboard already auto-saves via
  window event on every drop; Save button sends an extra event (no visible
  change needed).
- **When on dashboard without editor:** Save copies config YAML to clipboard
  and shows **"📋 Copied!"** (blue) instead of the misleading "✓ Saved!",
  making it clear the user needs to paste it into the YAML editor manually.

## [1.2.3] – 2026-06-04

### New: Save button in test mode

A green **💾 Save** button appears below the FLIP button when `test_mode: true`.

- **When the HA card editor is open:** fires `roc-pos-update` → editor relays
  the config to HA storage automatically. Button shows "✓ Saved!" for 2 s.
- **When on the dashboard without editor:** copies the full config YAML
  (or JSON if YAML unavailable) to the clipboard so you can paste it into the
  YAML editor manually.

The Save button is excluded from the card's `tap_action` so clicking it never
triggers navigation or other card-level actions.

## [1.2.2] – 2026-06-04

### Fix: drag & drop and keyboard nudge positions now actually save

Config changes from the card (drag, resize, keyboard) were dispatched as
`config-changed` from the card element — but HA Lovelace only listens for
`config-changed` from the **editor** element, so positions were not persisted.

Fix: the card now dispatches a `window` custom event `roc-pos-update` instead.
The editor registers a `window` listener when `test_mode: true` and relays
any received config through its own `_fire()` call, which HA correctly treats
as an editor config change and saves to storage. The listener is cleaned up
in the editor's `disconnectedCallback`.

## [1.2.1] – 2026-06-04

### Fix: test mode red border restored after deselect

Selecting an element for keyboard nudge overrides its outline with the dashed
selection indicator. On deselect, zones now get their `3px solid red` test mode
border back; other element types get an empty outline (they have no default
test mode border).

### Changed: keyboard nudge step sizes

- `Arrow` keys: **1%** per press (was 0.5%)
- `Shift` + `Arrow`: **0.1%** per press (was 2%) — for fine pixel-level tuning

## [1.2.0] – 2026-06-04

### New: keyboard nudge in test mode

Click any zone, icon, or label in `test_mode: true` to select it — it gets a
dashed primary-color outline. Then use the keyboard to position it precisely:

| Key | Movement |
|---|---|
| `Arrow` keys | ±0.5% per press |
| `Shift` + `Arrow` | ±2% per press (coarse) |
| `Escape` | Deselect |

Config is saved 200 ms after the last key press (debounced), so holding down
an arrow key moves the element smoothly without flooding config-changed events.

Click anywhere on the card background to deselect. Click a different element to
switch selection. The keyboard handler is registered on `document` while
test_mode is active and cleaned up on re-render and `disconnectedCallback`.

## [1.1.0] – 2026-06-04

### New: visual resize handles in test mode

Zones, elements, and gauges now show 6 resize handles in `test_mode: true` —
four corners and two edge handles (right, bottom). Dragging a corner changes
both axes simultaneously; edge handles change one axis. Position and size save
to config automatically on release, identical to the drag & drop behaviour.

Handles are 10×10 px squares styled with `--primary-color` and a white border
so they're visible against any room image. `overflow: visible` is set on the
element in test mode so handles can extend outside the element boundary.

### New: `base_image_conditions` — conditional base image switching

Swap the room photo based on entity state without needing an overlay:

```yaml
base_image: /local/living_room_day.jpg
base_image_conditions:
  - condition:
      entity: sun.sun
      state: below_horizon
    image: /local/living_room_night.jpg
  - image: /local/living_room_day.jpg   # default (no condition)
```

Evaluated in order — first match wins; entry without `condition` is the
default fallback. Images are preloaded at startup. Available in the GUI
editor as a YAML textarea in the Basic settings section.

### Includes all v1.0.18 changes

- Drag & drop positioning in test mode (zones, icons, labels)
- Duplicate button in all GUI editor panels
- Icon `%` size now tracks live card width via `ResizeObserver`

## [1.0.18] – 2026-06-04

### New: drag & drop positioning in test mode

- Zones, icons, and labels are now draggable when `test_mode: true`.
  Grab any element and drag it to its new position — `top`/`left` update live
  and the config is saved automatically on drop.
- Tap/click actions are suppressed when a drag occurs (capture-phase listener),
  so dragging a tappable zone doesn't accidentally trigger its action.
- Labels temporarily become pointer-interactive in test mode to allow dragging.

### New: Duplicate button in GUI editor

- Every icon, label, gauge, blind, zone, and element panel now has a **Duplicate**
  button alongside Remove. Creates a deep copy of the element, appends `_2` to
  the ID, and offsets `top`/`left` by 3% so the copy is visible immediately.

### Fix: icon `%` size now tracks actual card width

- `size: X%` was calculated from `offsetWidth` at `_render()` time, which is often
  0 before the card is laid out (defaulting to 300 px).
- Icon sizes are now recalculated on every `_update()` using the live `offsetWidth`.
- Added `ResizeObserver` — resizing the browser window or changing the dashboard
  layout triggers an `_update()` so icon sizes adjust to the new card width.
- `vw`, `vh`, `vmin`, `clamp()` and other CSS units continue to work unchanged
  (they pass through `resolveSize` unmodified).

## [1.0.17] – 2026-05-30

### Fix: editor freeze caused by datalist DOM thrashing

- `set hass()` in the editor was regenerating and re-setting the full entity
  `<datalist>` on every hass tick (called dozens of times per second when any
  entity changes), causing severe DOM thrashing and browser freeze.
- Fix: datalist is now populated only when empty — once after each `_render()`.
  Subsequent hass updates skip the datalist entirely. Entity list is stable
  within a session so a single fill is sufficient.

## [1.0.16] – 2026-05-30

### Fix: entity search replaced with native datalist

- `ha-entity-picker` had lifecycle issues in the innerHTML-based editor
  (broken rendering, unresponsive fields, empty values on load).
- All entity fields now use `<input list="roc-entities">` backed by a native HTML5
  `<datalist>` populated from `hass.states`. Typing filters entities immediately;
  the dropdown shows matching IDs without any custom element complexity.
- `set hass()` in the editor updates the datalist in-place on every hass update,
  so the list always reflects the current entity set without requiring a full re-render.

## [1.0.15] – 2026-05-30

### New: client-side element groups

Elements can now be grouped and toggled on/off without any HA entity.

**New config section `groups[]`:**
```yaml
groups:
  - id: tv_controls
    visible: false          # initial state
    grouping_code: 1        # optional: mutual exclusion with same code
    style:                  # optional: background panel div
      top: 65%
      left: 5%
      width: 90%
      height: 28%
      background: rgba(0,0,0,0.75)
      border_radius: 10px
      z_index: 49
```

**New `group` property on `icons[]`, `labels[]`, `gauges[]`, `blinds[]`, `elements[]`, `badges[]`, `zones[]`:**
```yaml
icons:
  - id: tv_power
    group: tv_controls
    ...
```

**New action types `toggle-group`, `show-group`, `hide-group`:**
```yaml
zones:
  - id: zone_tv
    tap_action:
      action: toggle-group
      group: tv_controls
```

- `grouping_code`: when a group becomes visible, all other groups sharing the same code are automatically hidden (radio-button behaviour).
- Group state is client-side only — no `input_boolean` entity needed.
- GUI editor: new *Element groups* section with ID, grouping code, initially-visible checkbox, and optional background panel YAML. All element panels gain a *Group* input field.

## [1.0.14] – 2026-05-30

### New: `ha-entity-picker` in all entity fields

- All entity input fields in the GUI editor now use HA's native `ha-entity-picker`
  component instead of plain text inputs. Typing filters the list; clicking shows all
  entities grouped by domain — identical to the standard Lovelace card editors.
- Fields upgraded: base image filter conditions (main + AND/OR sub-conditions),
  labels, gauges, gauge alert conditions, blinds, and brightness model sources.
- `_bindHassComponents()` extended to copy `data-*` attributes from the placeholder
  span to the created picker, so `_collectConfig()` requires no changes.

## [1.0.13] – 2026-05-30

### Refactor: universal `resolveSize()` helper for percentage-based sizes

- New module-level `resolveSize(raw, cardW)` function: if the value ends in `%`,
  it converts to pixels based on the card's rendered width; otherwise passes the
  value through unchanged. Works for any CSS size field.
- `icons[].size` refactored to use `resolveSize()` — removes the inline `%`
  conversion that was added in v1.0.12; behaviour unchanged.
- `labels[].font_size` now also accepts `%` values via `resolveSize()`.
  Example: `font_size: 1.5%` on a 600 px wide card → `9px`; on a 1200 px card → `18px`.
- GUI icon size field label and placeholder updated to `Size (px or %)` / `20px or 2%`.

## [1.0.12] – 2026-05-29

### New: percentage-based icon size

- `size` on icons now accepts `%` values (e.g. `size: 2%`) meaning 2% of the card's
  rendered width. The icon scales proportionally with the card on all screen sizes.
  Pixel values (e.g. `size: 22px`) continue to work as before.

## [1.0.11] – 2026-05-29

### Fix: `bottom` positioning with auto height

- When `bottom` is set without an explicit `height`, the element now uses `height: auto`
  so it expands to fit its content and anchors correctly to the bottom edge on all
  screen sizes. Fixes bubble-card "floating" inside an oversized container on wide screens.

## [1.0.10] – 2026-05-29

### Fix: `bottom` positioning now reliably places element at bottom

- CSS `bottom` property proved unreliable in the card's absolute-positioned container.
  `bottom: X%` is now converted to an equivalent `top` value in JavaScript:
  `top = 100% - bottom% - height%`. Works correctly on all screen sizes.

## [1.0.9] – 2026-05-29

### Fix: element `bottom` positioning works correctly through GUI editor

- **Fixed: `top` field in GUI editor was overwriting `bottom`** — when an element used
  `bottom` positioning, opening the GUI editor would save an empty `top` value, causing
  conflicts. Now `top` and `bottom` are mutually exclusive: setting one clears the other.
- **New: `Bottom` field in element GUI panel** — elements now have a dedicated
  "Bottom (alternative to Top)" input field. Fill in either `top` or `bottom`, leave
  the other empty.

## [1.0.8] – 2026-05-29

### New: `bottom` positioning for elements

- Elements now support `bottom` as an alternative to `top`. Use `bottom: 0%` to anchor
  an embedded card to the bottom edge of the room image — works correctly across all
  screen sizes regardless of card pixel height.

## [1.0.7] – 2026-05-29

### Fix: browser-mod popup no longer broadcasts to all devices

- `browser-mod-popup` action now automatically reads the current browser's ID from
  `window.browser_mod.browserID` and passes it as `browser_id` to the service call.
  The popup will only open on the device that triggered the action.
  No YAML changes required — existing configs benefit automatically.

## [1.0.6] – 2026-05-29

### New: icon background (circle style)

- **`background` field on icons** — optional CSS background string; when set, the icon
  is rendered inside a circle (`border-radius: 50%`, `padding: 7px`). Useful for making
  tappable icons visually distinct from the room image.
  Example: `background: rgba(0,0,0,0.55)`
- GUI editor updated with a "Background (circle, optional)" input field in the icon panel.

## [1.0.5] – 2026-05-29

### Refactoring — no functional changes

- **Removed dead code**: `_lblItem()`, `_gaugeItem()`, and `_blindItem()` existed as
  identical copies in both `RoomOverlayCard` and `RoomOverlayCardEditor`. The copies
  in `RoomOverlayCard` were never called (the main card builds all HTML inline in
  `_render()`). Removed 98 lines of unreachable code; only the editor copies remain.
- **Removed `orientation: left`**: was functionally identical to `orientation: horizontal`
  in both `_render()` and `_update()`. Removed from rendering logic entirely. No existing
  config used this value.

## [1.0.3.1] – 2026-05-29

### Hotfix

- **Fixed: day/night (zebra) blind invisible** — a typo introduced in v1.0.3 inserted the
  slat color into the transparent band of the `_gradDN` CSS gradient, producing invalid CSS
  and making all `blind_type: day_night` blinds disappear entirely. Rolled back to the
  correct gradient string.

## [1.0.3] – 2026-05-29

### Bug fixes and performance improvements

- **Fixed: `rgba()` colors treated as white** — `parseCssColor` and `_toHex` only matched
  `rgb(...)` syntax; any color specified as `rgba(...)` in `color_gradient`, `animation_color`,
  or similar fields fell back to `#ffffff`. Both functions now accept `rgba?` pattern.
- **Fixed: `alert_conditions` with `attribute` not triggering updates** — `_extractAttrSources`
  tracked the main gauge `attribute` but not `alert_conditions.attribute`; attribute-based
  alert conditions now register for change tracking properly.
- **Fixed: always-on gauge animation skipped when entity unavailable** — animation logic was
  placed after the `if(!ent) continue` guard, so a gauge with `animation: pulse` and no
  `alert_conditions` never animated if the entity had no state. Animation is now evaluated
  before the entity check.
- **Fixed: preloaded images immediately garbage-collected** — `_preloadImages` created
  `Image` objects that were never stored, so browsers GC'd them before caching. Images are
  now retained on the instance.
- **Perf: `.gfill` element cached at render time** — `_update()` no longer calls
  `el.querySelector('.gfill')` on every tick; fill elements are stored in `_gaugeFills`
  during `_render()`.
- **Perf: `color_gradient` stops sorted once at render time** — `lerpColorGradient` was
  calling `.slice().sort()` on every update cycle; sorted arrays are now cached in
  `_sortedGrads` during `_render()`.
- **Perf: `parseFilterStr` regex precompiled** — `FILTER_PROPS` regex patterns are now
  compiled once at startup instead of inside every `parseFilterStr` call.
- **Fixed: day/night blind gradient broken in initial v1.0.3 build** — a typo in the
  `_gradDN` CSS string inserted the slat color into the transparent band, producing invalid
  CSS and making zebra blinds invisible.

## [1.0.2] – 2026-05-28

### Gauge animation editor fixes

- **Fixed: alert condition fields unwritable in GUI** — `data-g-anim`, `data-g-alert-ent`,
  `data-g-alert-attr`, `data-g-alert-op`, `data-g-alert-val` were missing from the
  `_listen()` change-event registration; any re-render triggered by another gauge field
  (entity, min, max, …) would wipe the partially-filled condition row
- **Fixed: `alert_conditions` leaked into YAML textarea** — the field was not stripped
  from `cp` in `_gaugeItem()`, causing `Object.assign` from the YAML textarea to silently
  overwrite the dedicated condition fields on every save cycle
- **New: attribute support in alert condition** — added optional "Attribute" field to the
  GUI condition row (entity / attribute / operator / value); saves as `alert_conditions.attribute`
  and evaluated by the existing `evalCond` attribute path

## [1.0.1] – 2026-05-28

### Gauge border animations

- **Gauge alert animations**: gauge bars can now display a pulsing or blinking
  colored border when a condition is met (e.g. temperature above threshold).
- New CSS keyframes `roc-border-pulse` and `roc-border-blink` use an inset
  `box-shadow` so the effect renders correctly inside the clipped overlay container.
- New YAML fields on each gauge:
  - `animation`: `pulse` | `blink` — animation style (always-on if no condition set)
  - `animation_color`: CSS color string — border/glow color (default `#ff4444`)
  - `alert_conditions`: condition object `{entity, operator, value}` — when present,
    animation is shown only while the condition is true; removed as soon as it clears
- GUI editor updated in the gauge panel: animation dropdown, color picker, and a
  three-field condition row (entity / operator / value) — no YAML required
- The alert entity is tracked automatically by the existing `_extractEntities`
  recursive scanner, so state changes trigger a live update without re-render

## [1.0.0] – 2026-05-28

### Release milestone — first public version

This release marks the project as production-ready for HACS publication.
All core features are stable, the GUI editor is complete, and the codebase
has no known bugs.

#### Feature summary
- Base image with configurable aspect ratio and border-radius
- CSS filter engine with conditional states and smooth transitions
- Brightness model — multi-stop filter interpolation driven by sensor values
- Overlay layers — conditional opacity and state-driven image switching
- Gauges — animated progress bars, 6 fill directions, color gradients
- Blinds — roller, venetian slat, and day/night (zebra) blind animations
- Clickable zones — navigate, more-info, toggle, call-service, browser-mod
- Status badges — corner chips with conditional icon color and label
- Embedded HA cards at absolute coordinates
- Test mode for layout debugging
- Full GUI editor — no YAML required

#### Also in this release
- README rewritten with full documentation for all sections
- Screenshot paths changed to relative (branch-agnostic)
- `package.json` bumped to 1.0.0

## [0.7.15] – 2026-05-27

### Fixed
- **GUI editor – brightness model section collapses while typing entity name**

  Three cooperating bugs caused the section to disappear mid-edit:

  1. `_collectConfig` skipped any source row whose entity field was empty
     (`if(!el.value.trim())return`) — so a row being actively typed was treated
     as non-existent.
  2. `brightness_model` was deleted from the collected config whenever either
     `source` or `filter_gradient` was empty (`&&` condition). A freshly added
     source with no filter stops yet wiped the whole model.
  3. Entity inputs had `input` event listeners that fired `_fire()` on every
     keystroke, causing HA to call `setConfig()` again; the length mismatch
     triggered a full `_render()` that destroyed the in-progress input.

  Fixes: (1) source rows are preserved regardless of entity value, (2) `&&`
  changed to `||` — model is kept as long as any row exists, (3) `input`
  listeners removed from brightness model fields (values are committed on
  `change` / blur, consistent with all other text fields in the editor).

## [0.7.14] – 2026-05-27

### Fixed
- **GUI editor – `min`/`max` fields no longer overwrite zero values**

  `parseFloat("0") || 100` evaluates to `100` in JavaScript because `0` is falsy.
  Setting `max: 0` (inverted motor, e.g. 0 = closed) was silently reset to `100` on
  every editor save.  Fixed for both `blinds[]` and `gauges[]` min/max fields by
  using `isNaN()` guard instead of the `|| fallback` pattern.

## [0.7.13] – 2026-05-27

### Fixed
- **`blind_type: day_night` – fully closed at 100 %**

  For even `slat_count` (e.g. 8) the cycling formula `pct × N × period/2` ended at
  `N × period/2 ≡ 0 (mod period)` — the gradient wrapped back to its open phase.
  Fix: when `pct ≥ 1` the offset is clamped to `period/2` (fully closed) regardless
  of `slat_count` parity.  The CSS transition animates smoothly to this final position.

## [0.7.12] – 2026-05-27

### Changed
- **`blind_type: day_night` – phase shift cycles `slat_count` times across full travel**

  Previous formula `offset = pct × (period/2)` did one open→closed transition over
  0–100 % travel.  New formula:
  ```
  offset = pct × slat_count × (period/2)
  ```
  With `slat_count: 8` the phase completes 8 half-cycles as the blind deploys, matching
  the physical behaviour where each band pair individually cycles through its open/closed
  state.  The CSS `background-position-y` transition animates smoothly between positions.

- **GUI editor – `day_night` fields simplified to `slat_count` only**

  For `blind_type: day_night` the editor now shows a single *Slat count* field instead
  of the old Slat width / Slat gap / Slat pitch inputs.  `venetian` still shows Slat
  width, Slat gap and Gap color.  `slat_pitch` removed from editor entirely.

## [0.7.11] – 2026-05-27

### Changed
- **`blind_type: day_night` – simplified to single `slat_count` parameter**

  `slat_width`, `slat_gap`, `slat_pitch` are no longer used and can be removed from
  config.  All geometry is now derived from the container at render time:

  ```
  period    = containerHeight / slat_count   (px, dynamic)
  slat_width = period / 2                    (symmetric 50/50 opaque/transparent)
  offset     = pct × (period / 2)            (linear, 0 = open, 1 = closed)
  ```

  Minimal YAML:
  ```yaml
  blind_type: day_night
  slat_count: 8          # number of band pairs; default 6
  slat_color: rgba(0,0,0,0.9)   # optional
  ```

  The band pattern is always visible at every position between 0 % and 100 %
  (open = aligned gaps, closed = gaps fully covered).  The previous
  `Math.min` formula that caused the blind to look fully solid beyond the
  first slat has been removed.

## [0.7.10] – 2026-05-27

### Fixed
- **`blind_type: day_night` – phase shift rate corrected**

  Previous formula `offset = pct × (period/2)` spread the full half-period shift over
  the entire 0–100 % travel, so the bands moved imperceptibly slowly.

  New formula:
  ```
  offset = min(pct × containerHeight, period) / 2
  ```
  The full half-period shift now completes within the first single slat's height of
  travel (`pct = period / containerHeight = 1 / slat_count`); from that point onward
  the offset stays at `period/2` (fully closed) and only the covered height continues
  to grow.  The band motion is visible and fast, matching physical zebra-blind behaviour.

## [0.7.9] – 2026-05-27

### Changed
- **`blind_type: day_night` – rewritten as single-element two-CSS-layer model**

  Root cause of the missing motion effect: the previous two-gauge-div approach had the
  overlay gauge container with `background: rgba(0,0,0,0.5)`.  Through the transparent
  bands of the overlay fill, the browser rendered *the overlay's own background*, not the
  gauge behind it — so the base layer was effectively invisible, and the only visible
  change was the `height` growing.

  New model — one gauge div (`background: transparent`), one `.gfill` div with **two
  CSS gradient layers** on `background-image`:

  ```
  background-image: <gradient shifted by −offset>, <gradient at 0>;
  background-position-y: -offset px, 0px;
  ```

  where `offset = pct × (period / 2)`.

  | pct | offset | layer 1 opaque | layer 2 opaque | combined transparent |
  |---|---|---|---|---|
  | 0 | 0 | [0, sw) | [0, sw) | [sw, period) — max gap |
  | 0.5 | sw/2 | [0, sw/2) | [0, sw) | [sw, 3sw/2) — half gap |
  | 1.0 | sw | [sw, 2sw) | [0, sw) | ∅ — fully closed |

  Because the front gradient layer physically shifts, the opaque bands visibly scroll
  upward relative to the container as `pct` increases — the classic rolling zebra-blind
  motion.  Through the transparent window you see the room image behind (no background
  colour blocks it).

  Transition: `height` + `background-position-y` both animated.

- **`slat_pitch`, `_dnBase`, `_dnOverlay` removed** — internal props cleaned up; only
  `_dayNight` remains.  `slat_count` and `slat_width`/`slat_gap` still supported.

## [0.7.8] – 2026-05-27

### Changed
- **`blind_type: day_night` – front layer now carries the motion (visible band sliding)**

  Previous versions moved the *behind* layer (`_dnBase`, z-index 6) while the *front* layer
  (`_dnOverlay`, z-index 7) was fixed.  Because the dominant visible stripes always belong
  to the front layer, those appeared stationary — only the narrow transparent gaps of the
  front layer changed, which looked like the gap was just squeezing shut rather than bands
  physically moving.

  Fix — formulas swapped:

  | layer | role | `background-position-y` |
  |---|---|---|
  | `_dnBase` (z, behind) | static reference | `0` px (fixed) |
  | `_dnOverlay` (z+1, front) | moving fabric | `−(pct × period/2)` px (slides up) |

  The front layer's opaque bands now physically scroll upward as `pct` increases — the
  leading edge of each band exits above the container top while the next band's leading
  edge enters from below.  Through the front layer's transparent windows you see the
  fixed back layer for contrast.  The combined gap closes to zero at `pct = 1`.  The
  sliding is visible in the **static state** at every pct value, not just during animation.

- **New parameter `slat_count`** — number of slat pairs visible when the blind is fully
  extended.  The period is computed dynamically from `el.offsetHeight / slat_count` each
  render tick, so the gradient always scales to the actual container height:
  ```yaml
  blind_type: day_night
  slat_width: 10   # px — width of each opaque band
  slat_count: 8    # total opaque+transparent pairs in full height
  ```
  `slat_gap` is still accepted (overrides auto-derived gap).  If both `slat_count` and
  `slat_gap` are absent, `slat_gap` defaults to `slat_width` (symmetric bands).

- **`slat_pitch` removed** — parameter no longer has any effect and is silently ignored.
  Remove it from existing configs.

- **`slat_gap` default changed** from the old hardcoded `6` px to `slat_width` (symmetric
  bands by default: equal opaque and transparent stripe widths).

---

## [0.7.7] – 2026-05-27

### Fixed
- **`blind_type: day_night` – band sliding effect now visible in static state**

  v0.7.6 tied layer 1's `background-position-y` to `el.offsetHeight` (the container's
  rendered pixel height).  For any container whose height happens to be a multiple of the
  gradient period (e.g. a 180 px container with a 20 px period), the scroll offset at
  every integer-pct value was a multiple of the period → net phase = 0 → visually
  identical to the unshifted state.  The bands only appeared to move during the 0.5 s CSS
  transition after each entity update, not at rest.

  New formula — container-height-independent:

  | layer | `background-position-y` |
  |---|---|
  | layer 1 `_dnBase` | `pct × period/2` px |
  | layer 2 `_dnOverlay` | `0` px (fixed) |

  Layer 2 acts as a fixed grid/mask.  Layer 1 slides through it by exactly half a period
  (`slat_gap` pixels) as `pct` goes from 0 → 1.  At every intermediate `pct` value the
  opaque band of layer 1 is at a different position relative to layer 2's transparent
  window, so the sliding effect is **visible in the static (resting) state**, not just
  during animation.  Full closure at `pct = 1` is guaranteed: layer 1 phase = `period/2`,
  which means its opaque bands align exactly with layer 2's transparent windows → no gap.

---

## [0.7.6] – 2026-05-27

### Changed
- **`blind_type: day_night` – both fabric layers now scroll together (physical unroll effect)**

  Previously only layer 2 shifted its `background-position-y` while layer 1 stayed fixed
  at offset 0.  The result was a gap that simply squeezed shut — the bands themselves never
  appeared to move.

  New model — two independent but coordinated offsets:

  | layer | `background-position-y` |
  |---|---|
  | layer 1 (base, `_dnBase`) | `pct × container_height` px |
  | layer 2 (overlay, `_dnOverlay`) | `pct × container_height − pct × period/2` px |

  Both layers scroll downward at the same rate (by the full container height as the blind
  goes from 0 → 100 %).  Layer 2 carries the additional `−pct × period/2` tilt that
  progressively shifts the two layers out of phase, closing the gaps.  The result is:
  - The striped fabric **physically slides** as the blind extends — every visible band
    moves downward, like a striped carpet being pulled across the floor.
  - Simultaneously the bands tilt from fully open (phase 0) to fully closed (phase
    `period/2`) at 100 %, exactly as in v0.7.5.

  Implementation: layer 1 is now marked `_dnBase: true` so `_update()` handles it
  independently from the generic gauge path (which would reset `backgroundPositionY` via
  the `background` shorthand).  Both `_dnBase` and `_dnOverlay` share the same initial
  CSS in `_render()` (`transition: height Xs ease, background-position-y Xs ease`).

---

## [0.7.5] – 2026-05-27

### Fixed
- **`blind_type: day_night` – CSS transition for `background-position-y` was broken** –
  the transition string was built as `transition: height Xs ease, background-position-y
  height Xs ease` (the property name `height` leaked into the timing definition for the
  second property).  Browsers silently discarded the invalid `background-position-y`
  transition, so the slat phase jumped instantly on every hass update while only `height`
  animated smoothly.  Fixed by stripping the property-name prefix from `_dtr` before
  appending it to the `background-position-y` entry, e.g.:
  ```
  height 0.5s ease  →  background-position-y 0.5s ease   ✓
  ```

### Changed
- **`blind_type: day_night` – single-pass linear band tilt model** – replaced both the
  oscillating formula (v0.7.4) and the two-phase "lower then tilt" model (v0.7.5 initial)
  with a simple single-pass progressive shift:

  ```
  background-position-y (layer 2) = −(pct × period / 2)  px
  ```

  At `pct = 0`: both layers are in phase → transparent gaps visible (day / open bands).
  At `pct = 1`: layer 2 is offset by exactly `period/2` → opaque bands cover every gap
  of layer 1 → fully solid (night / closed bands). ✓

  The tilt is distributed **across the entire blind travel** — as the blind extends, the
  bands visibly rotate throughout (like pulling striped fabric across a surface), rather
  than staying static during the lowering phase and only moving in the final segment.
  No oscillations, no two-phase split. Guaranteed closure at exactly 100 %.

- **`slat_pitch` default changed from `2` to `30`** – the parameter is kept in the config
  schema but is not used in the current tilt formula; it may serve future extensions.
  Default updated to `30` as a more descriptive placeholder value.

---

## [0.7.4] – 2026-05-27

### Changed
- **`blind_type: day_night` – physical two-layer CSS model** – replaced the opacity-toggle
  approach with a correct simulation of the actual day/night blind mechanism:

  A day/night blind has two identical striped fabric layers.  As the blind extends, the
  front layer shifts relative to the back layer, cyclically aligning and misaligning the
  transparent gaps:

  | relative offset | visual result |
  |---|---|
  | 0 (aligned) | transparent — gaps of both layers line up |
  | ½ period | solid — slats of layer 2 cover gaps of layer 1 |
  | 1 period | transparent again |

  **Implementation**: both layers carry the same `repeating-linear-gradient`.  Layer 1
  has `background-position-y: 0` (fixed).  Layer 2's position is updated every hass tick:
  ```
  backgroundPositionY = -(pct × 100 × (slat_width + slat_gap) / slat_pitch) px
  ```
  Both `height` and `background-position-y` are included in the CSS transition
  (`height Xs ease, background-position-y Xs ease`), so both animate smoothly and in sync.
  No opacity switches, no background re-paints, no binary jumps — pure CSS geometry.

  The formula includes a fixed `−period/2` offset so that `pct = 0` starts at phase 0.5
  (SOLID, but invisible because height is 0) and every whole-cycle boundary (`pct = n ×
  slat_pitch / 100`) also lands on SOLID.  With `slat_pitch: 4` and range 0–100 the
  sequence is: 0 % → invisible · 4 % → SOLID · 8 % → transparent · … · 100 % → SOLID ✓

---

## [0.7.3] – 2026-05-27

### Fixed
- **`blind_type: day_night` – correct cyclic solid/stripe model** – the v0.7.2 solid
  overlay used `min = midpoint` which produced "solid on top, stripes on bottom" and did
  not use `slat_pitch` at all.  Replaced with:
  - Both layers always have **identical height** (= current position %)
  - The solid overlay's **opacity** cycles between `0` and `1` based on `slat_pitch`:
    ```
    cycle_pos = (pct × 100 % slat_pitch) / slat_pitch   // 0→1 per cycle
    opacity   = cycle_pos ≥ 0.5 ? 1 : 0
    ```
  - With `slat_pitch: 2` this produces one full stripes↔solid cycle every 2 % of travel,
    so at e.g. 25 % closed the entire covered area is solid, at 26 % it shows stripes again.
  - The solid layer config is marked with `_dnOverlay: true` and carries `_sp` (slat_pitch);
    the `_update()` loop detects this and applies opacity instead of the standard height
    formula.

---

## [0.7.2] – 2026-05-27

### Changed
- **`blind_type: day_night` now renders as two stacked gauge layers** – this correctly
  models the physical mechanism of a day/night blind, which has two fabric layers (striped +
  solid) that shift relative to each other as the blind closes:

  | position | stripe layer | solid overlay | visual result |
  |---|---|---|---|
  | 0 % (open) | 0 % height | 0 % height | fully transparent |
  | 50 % | 50 % stripes | 0 % solid | half-height stripes visible |
  | 75 % | 75 % stripes | 50 % solid on top | solid upper half + stripes lower quarter |
  | 100 % (closed) | 100 % | 100 % | fully opaque |

  The solid overlay layer uses `z_index + 1` and `min = midpoint` of the configured
  min/max range so it only starts filling from the halfway point.  Both layers are
  generated automatically from a single `blinds[]` config entry — no duplicate YAML needed.

- `blindToGaugeConfig()` now returns an **array** of gauge configs (`flatMap` used at all
  call sites).  `_blindGaugeCfgs` cache is flat and covers all generated layers.

---

## [0.7.1] – 2026-05-27

### Fixed
- **Choppy / unnatural blind animation** – four root causes identified and resolved:
  1. **`background` CSS transition removed from default** – the browser cannot interpolate
     between `repeating-linear-gradient()` values, so `background 1s ease` produced
     jarring flashes on every update. Default transition is now `height 0.5s ease` /
     `width 0.5s ease` (position-only). Background changes are now instant, which is
     correct: only the fill size should animate.
  2. **Sub-percent height precision** – `Math.round(pct*100)` truncated to whole integer
     percentages, causing visible 1 % step-jumps in the fill height. Now uses
     `Math.round(pct*1000)/10` (one decimal place, 0.1 % resolution).
  3. **`slat_pitch` cyclic background switch removed** – the binary solid↔gradient
     alternation every 1 % created a strobe effect when combined with the CSS transition.
     Removed from the update loop; the `repeating-linear-gradient` itself already renders
     the slat pattern correctly as the height grows.
  4. **`blindToGaugeConfig` now cached** – result stored as `this._blindGaugeCfgs` in
     `_render()` and reused in `_update()` instead of rebuilding gradient strings on every
     hass state update.

---

## [0.7.0] – 2026-05-27

### Added
- **`blinds[]` section** – dedicated first-class config section for window blinds / roller
  shades, rendered internally through the existing gauge pipeline via a new module-level
  `blindToGaugeConfig(b)` helper.  All blind elements use `orientation: top` (fills
  top → bottom) automatically.

  Three blind types selectable via `blind_type`:

  | `blind_type` | description | extra properties |
  |---|---|---|
  | `roller` | solid fill, single colour | — |
  | `day_night` | repeating stripe (slat + transparent gap) with cyclic solid overlay | `slat_width`, `slat_gap`, `slat_pitch` |
  | `venetian` | repeating stripe (slat + coloured gap) with optional cyclic overlay | `slat_width`, `slat_gap`, `gap_color`, `slat_pitch` |

  Example – day/night blind over a bedroom window:
  ```yaml
  blinds:
    - id: blind_bedroom
      entity: cover.roller_motor_bedroom_curtain
      attribute: current_position
      min: 0
      max: 100
      top: "13%"
      left: "38%"
      width: "24%"
      height: "45%"
      z_index: 5
      blind_type: day_night
      slat_color: "rgba(10,10,10,0.9)"
      slat_width: 7
      slat_gap: 6
      slat_pitch: 2
  ```

- **GUI editor for `blinds[]`** – new *Window blinds* collapsible section with:
  - Position / size fields (top, left, width, height, z-index)
  - Entity, attribute, min, max
  - **Blind type** dropdown (`roller` / `day/night` / `venetian`)
  - **Slat / roller color** text field (accepts any CSS color, including `rgba(…)`)
  - **Slat width**, **Slat gap**, **Slat pitch** fields (visible for `day_night` and
    `venetian` only)
  - **Gap color** field (visible for `venetian` only)
  - YAML textarea for `background`, `border_radius`, `transition`,
    `visible`, `visible_conditions`
  - Add / Remove blind buttons

### Changed
- `_gaugeEls` cache, `_update()` loop, `_extractAttrSources()` and the `setConfig`
  same-check all extended to cover `blinds[]` entries transparently.

---

## [0.6.0] – 2026-05-26

### Added
- **Four fill directions for `gauges[]`** – the `orientation` property now supports all four
  cardinal directions in addition to the original two:

  | value | fill direction | typical use |
  |---|---|---|
  | `vertical` | bottom → top (default) | level / progress |
  | `top` | top → bottom | roller blind / shade |
  | `horizontal` | left → right | existing alias |
  | `right` | right → left | mirrored bar |

  `bottom` and `left` are accepted as aliases for `vertical` and `horizontal`.

- **CSS gradient support in `color`** – any valid CSS `background` value is accepted,
  including `repeating-linear-gradient(...)`. Combined with `orientation: top` this enables a
  convincing day/night roller blind simulation directly over a window area:
  ```yaml
  gauges:
    - id: blind_bedroom
      entity: cover.roller_motor_bedroom_curtain
      attribute: current_position
      min: 0
      max: 100
      orientation: top          # fills top → bottom like a real shade
      top: "13%"
      left: "38%"
      width: "24%"
      height: "45%"
      z_index: 5
      background: "transparent"
      color: >
        repeating-linear-gradient(
          to bottom,
          rgba(10,10,10,0.90) 0px,
          rgba(10,10,10,0.90) 7px,
          rgba(200,200,200,0.12) 7px,
          rgba(200,200,200,0.12) 13px
        )
  ```
  The transparent background lets the room photo show through the open portion; the gradient
  fills downward as the blind closes, mimicking actual slats.

- **GUI dropdown updated** with all four orientation options and descriptive labels.

---

## [0.5.0.1] – 2026-05-26

### Fixed
- **Attribute-based `brightness_model` sources not reacting to changes** – `_prevStates` only
  tracked entity `.state` strings, so a source like `light.living_room` with
  `attribute: brightness` would only trigger a filter update when the light was turned on/off,
  not when its brightness level changed. Added `_extractAttrSources()` which builds a list of
  all `{entity, attribute}` pairs used across `brightness_model.source`, `gauges[]`,
  `labels[]`, and `icons[]`. The change-detection guard in `set hass` and the end-of-update
  snapshot in `_update()` now track these attribute values in addition to entity states.
- **GUI editor not re-rendering when only `brightness_model` was added/modified** – the
  `setConfig` optimisation that skips re-rendering when array lengths are unchanged did not
  account for `brightness_model`. Adding or removing sources or filter-gradient stops on an
  existing card would leave the editor showing stale content. The `same` check now also
  compares `brightness_model.source.length` and `brightness_model.filter_gradient.length`.

---

## [0.5.0] – 2026-05-26

### Added
- **Redesigned `brightness_model`** – replaced the v0.4.3 additive brightness approach with a
  full **filter gradient interpolator** that blends between any number of named CSS filter stops
  (brightness, contrast, saturate, sepia, hue-rotate, blur, opacity, grayscale, invert) based
  on a normalised 0–100 % sensor value.  
  When `brightness_model` is active it **replaces** `filter_conditions` entirely — no stacking,
  no multiplicative conflicts.
  ```yaml
  brightness_model:
    source:
      - condition:                          # optional — use this source only when…
          entity: light.living_room
          operator: "="
          value: "on"
        entity: light.living_room
        attribute: brightness               # 0–255
        min_input: 0
        max_input: 255
      - entity: sensor.living_room_lux      # fallback (no condition = always matches)
        min_input: 0
        max_input: 800
    filter_gradient:
      - value: 0                            # 0 % → very dark / blue-ish
        filter: "brightness(0.25) sepia(0.3) hue-rotate(200deg)"
      - value: 50                           # 50 % → natural daylight
        filter: "brightness(1.0)"
      - value: 100                          # 100 % → overexposed / warm
        filter: "brightness(1.15) saturate(1.2)"
  ```
- **`source[]` array with per-entry conditions** – define multiple sensor/attribute sources;
  the first source whose `condition` evaluates to `true` (or whose condition is omitted) is
  used to derive the percentage.  Supports both light entity brightness attributes and
  arbitrary numeric sensors (lux, CO₂, temperature, …).
- **`lerpFilterGradient(stops, pct)`** – new module-level helper that parses each filter stop
  with the existing `parseFilterStr` / `buildFilterStr` / `FILTER_PROPS` infrastructure and
  linearly interpolates every CSS filter component between the two surrounding stops.
- **GUI editor for the redesigned `brightness_model`** – two collapsible sub-sections:
  - *Value sources* – entity, optional attribute, min/max input range, optional condition YAML
    (add/remove rows dynamically).
  - *Filter gradient stops* – value (0–100 %), filter string, add/remove rows.

### Changed
- `brightness_model` no longer adds a `brightness()` filter on top of `filter_conditions`.
  It now **replaces** `filter_conditions` when at least one source entity and one gradient
  stop are configured.  Leaving `brightness_model` empty (or unconfigured) falls back to the
  normal `filter_conditions` behaviour.

### Removed
- The v0.4.3 `brightness_model` fields (`entity`, `attribute`, `min_input`, `max_input`,
  `min_brightness`, `max_brightness`) are superseded by the new `source[]` /
  `filter_gradient[]` structure. Old configs using those fields will silently fall back to
  `filter_conditions` (the new code checks for `source` and `filter_gradient`).

---

## [0.4.3] – 2026-05-26

### Added
- **`brightness_model`** – maps a sensor value (lux, light brightness, etc.) to a CSS
  `filter: brightness()` applied on top of the base image in real time, making the room
  photo automatically darken at night and brighten during the day.
  Uses linear interpolation identical to `color_gradient`.
  Composes with `filter_conditions` — both run independently and their brightness factors
  stack in the CSS filter chain. Disabled automatically in FLIP test mode.
  ```yaml
  brightness_model:
    entity: sensor.living_room_lux
    min_input: 0          # lux → darkest
    max_input: 800        # lux → brightest
    min_brightness: 0.3   # CSS brightness() at min_input
    max_brightness: 1.1   # CSS brightness() at max_input
  ```
  Or using a light entity's brightness attribute (0–255):
  ```yaml
  brightness_model:
    entity: light.living_room
    attribute: brightness
    min_input: 0
    max_input: 255
    min_brightness: 0.25
    max_brightness: 1.0
  ```
- **GUI editor for `brightness_model`** – dedicated *Brightness model* section with fields
  for entity, attribute, min/max input range, and min/max brightness. Leave entity empty
  to disable.

---

## [0.4.2] – 2026-05-26

### Added
- **`orientation: horizontal` for `gauges[]`** – horizontal bar that fills left-to-right
  instead of the default bottom-to-top vertical bar. The `transition` default adjusts
  automatically (`width` instead of `height`).
  ```yaml
  gauges:
    - id: brightness_bar
      entity: light.living_room
      attribute: brightness
      min: 0
      max: 255
      orientation: horizontal
      width: "40%"
      height: "6px"
      top: "85%"
      left: "5%"
  ```
- Orientation dropdown added to the gauge GUI editor (`vertical` / `horizontal`).

---

## [0.4.1] – 2026-05-26

### Added
- **`visible_conditions` for `labels[]` and `gauges[]`** – show/hide an element based on
  entity state using the standard condition array syntax (first match wins).
  Falls back to the existing `visible` property if `visible_conditions` is not set.
  Gauges previously had no visibility control at all; both `visible` and `visible_conditions`
  are now supported for them.
  ```yaml
  labels:
    - id: frost_warning
      entity: sensor.outdoor_temp
      visible_conditions:
        - entity: sensor.outdoor_temp
          operator: "<"
          value: 2
          result: true
        - result: false

  gauges:
    - id: co2_bar
      visible_conditions:
        - entity: sensor.co2
          operator: ">"
          value: 800
          result: true
        - result: false
  ```
  Configured via the YAML textarea in the GUI editor (field label updated to include
  `visible` / `visible_conditions`).

---

## [0.4.0] – 2026-05-26

### Added
- **`animation` for `overlays[]`, `badges[]`, `labels[]`** – two CSS animation modes:
  - `pulse` – smooth opacity fade (1 → 0.25 → 1, 2 s, ease-in-out)
  - `blink` – hard on/off (1 s, step-end)
- **`animation_color`** – for `badges[]` and `labels[]`, adds a colored glow
  (`filter: drop-shadow`) when `pulse` is active; creates a "glowing badge/label" effect.
  ```yaml
  overlays:
    - id: alarm_overlay
      color: "rgba(255,0,0,0.35)"
      animation: pulse          # fades when overlay is visible

  badges:
    - id: alarm_badge
      icon: mdi:alarm-light
      animation: pulse
      animation_color: "#ff2222"   # red glow

  labels:
    - id: temp_label
      animation: blink             # hard blink (use sparingly)
  ```
- **GUI editor for animations** – dropdown `none / pulse / blink` on `overlays[]`,
  `badges[]` and `labels[]`; color picker for glow color on `badges[]` and `labels[]`.

---

## [0.4.x] – planned

- **`visible_conditions`** for `labels[]` and `gauges[]` – show/hide based on entity state
- **`orientation: horizontal`** for `gauges[]` – horizontal bar variant
- **`brightness_model`** – lux sensor or light entity brightness attribute →
  CSS `filter: brightness()` with linear interpolation (similar to `color_gradient`)

---

## [0.3.19] – 2026-05-25

### Added
- **`background`, `padding`, `border_radius`, `text_shadow` for `labels[]`** – labels can now
  be styled as a dark badge/chip overlay without needing external card types.

---

## [0.3.18] – 2026-05-25

### Fixed
- The `color_gradient` GUI editor for gauges was accidentally applied only to the dead copy of
  `_gaugeItem` on `RoomOverlayCard`, not to the actual editor class `RoomOverlayCardEditor`.
  The *Color Gradient Stops* section was therefore invisible in the GUI. Fixed — both copies of
  `_gaugeItem` and `_lblItem` are now identical and contain the correct gradient editor.

---

## [0.3.17] – 2026-05-25

### Added
- **`color_gradient` for `gauges[]` and `labels[]`** – smooth color interpolation based on
  entity value. Instead of discrete conditions, define a linear gradient between any number
  of color stops:
  ```yaml
  gauges:
    - id: temp_gauge
      entity: water_heater.boiler
      attribute: current_temperature
      min: 30
      max: 80
      color_gradient:
        - value: 30
          color: "#2196f3"   # blue (cold)
        - value: 55
          color: "#4caf50"   # green (optimal)
        - value: 70
          color: "#ff9800"   # orange (warm)
        - value: 80
          color: "#f44336"   # red (hot)
  ```
- **GUI editor for `color_gradient`** – both `gauges[]` and `labels[]` have a
  *Color Gradient Stops* section with rows (value + `<input type="color">` + remove button)
  and a **+ Stop** button to add new stops.

### Changed
- Internal helper functions `parseCssColor()` and `lerpColorGradient()` moved to module scope
  (shared between gauges and labels).

### Fixed
- Removed duplicate `const self` declaration inside `_collectConfig()` that caused a
  `SyntaxError` on card load.

---

## [0.3.16] – 2026-05-24

### Added
- **`attribute` support in `evalCond`** – conditions in `filter_conditions`, `overlays`,
  `zones`, `badges`, `labels` and `gauges` can now compare entity attributes instead of state:
  ```yaml
  conditions:
    - entity: water_heater.boiler
      attribute: current_temperature
      operator: ">"
      value: 60
      result: "orange"
  ```
- **Native `labels[]`** – text overlays positioned over the image; supports `entity`,
  `attribute`, `template`, `prefix`, `suffix`, `color`, `color_gradient`, `font_size`,
  `font_weight`, `position` (top/left as percentages).
- **Native `gauges[]`** – vertical value bars without dependency on `custom:button-card`
  (fixes broken height inheritance through shadow DOM); supports `entity`, `attribute`,
  `min`, `max`, `width`, `height`, `position`, `color`, `color_gradient`, `background`.

---

## [0.3.15] – 2026-05-23

### Added
- Initial `labels[]` and `gauges[]` sections (basic implementation without `color_gradient`).

### Fixed
- Embedded `custom:button-card` inside `elements[]` did not work as a gauge due to broken
  CSS height chain through the shadow DOM. Native `gauges[]` bypasses this issue.

---

## [0.3.14] – 2026-05-22

### Added
- **FLIP button in test mode** – toggles all overlays to their opposite state and applies
  the alternative base image filter; state persists across GUI editor changes.

### Fixed
- FLIP state was not reset on config edits (intentional — see 0.3.13 fix).

---

## [0.3.13] – 2026-05-22

### Fixed
- Syntax error (stray `i` character at end of file) causing
  *"Custom element doesn't exist: room-overlay-card"* after HACS installation.

---

## [0.3.12] – 2026-05-21

### Added
- Extended test mode with **⇄ FLIP** button – shows all overlays and the base image filter
  in the opposite state for quick visual testing without changing entity states.
