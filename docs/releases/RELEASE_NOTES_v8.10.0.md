# v8.10.0 — A dock with pictures, dehumidifiers

- **The dock can show your devices.** `overview.dock.items` is a list in your order: a picture for each item, another one — even
  an animation — while it runs, and a condition for when it is there at all, for example the heating only below 13 °C outside.
- **A panel for dehumidifiers.** One card per room says what the dehumidifier does and why: it dries, the air is dry, it waits for
  the low tariff or for a closed window. *Dry now* asks for how long. The quiet time is beside it, with a sentence that says which
  rooms it applies to.
- **What to do comes first.** A status row with `task: true` stands on its own above the others. The new row type
  `dehumidifiers` reports a filter to clean, a full tank or a fault this way.
- In Czech the tariff row says "Levný proud" and "Drahý proud".

*Dry now* needs a timer helper per dehumidifier and an automation that respects it — see
[Dehumidifiers](https://github.com/Michailjovic/Room-Card/blob/master/docs/CONFIGURATION.md#dehumidifiers-air).

Nothing changes until you use the new keys; `dock.lenses` and `dock.sections` work as before.

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
