# v8.11.0 — Hot water, the settings of a dehumidifier

- **A panel for hot water and the boiler.** `sections[].water` shows the water heater with its last 24 hours and when it was heating, and
  the boiler of the heating with its energy hour by hour. *Details* has the target, *Heat to 53° now*, *Stop heating*, what was used
  today, and rows of your own.
- **All the settings of a dehumidifier.** A button beside *Dry now* opens its programs, the target humidity and what you list in
  `controls`: speed, swing, sleep, a lock.
- **A program that does not dry is no longer a surprise.** The panel says when the chosen program only cleans the air, and with
  `dry_mode` *Dry now* switches to the one that dries.

Nothing changes until you use the new keys, except for the wording about the filter, which was wrong for a dehumidifier that stands.

How to set it up: [Hot water and the boiler](https://github.com/Michailjovic/Room-Card/blob/master/docs/CONFIGURATION.md#hot-water-and-the-boiler-water),
[Dehumidifiers](https://github.com/Michailjovic/Room-Card/blob/master/docs/CONFIGURATION.md#dehumidifiers-air).

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
