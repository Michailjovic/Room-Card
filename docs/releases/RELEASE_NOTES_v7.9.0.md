# v7.9.0 — the floor plan's panels in the overview dock

- **Heating, cleaning and lights one tap from the overview.** `overview.dock.lenses: [heating,
  cleaning, lights]` adds a dock button per panel before the section launchers: *heating* opens the
  house panel (house mode, heater, hot water, tariff, every room → its controller), *cleaning* the
  cleaning panel (vacuums, mode, the rooms to queue, AnyVac's plan, the running job), *lights* every
  room's lights. Same badges and ring as the lens buttons on the plan.
- **The same panels from any tap action:** `{action: heating, view: house}`, `{action: cleaning}`,
  `{action: lights, view: house}`.
- **Studio:** *Overview → Dock and signals* offers the panels for `lenses`.

Your configuration does not change. A button shows only when its panel has something (a thermostat,
vacuums or lights on a floor plan page). Details: docs/OVERVIEW.md.
