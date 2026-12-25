# v8.8.0 — Charts beside the words

The rows that say how the home is doing had an empty right half. Now it can show what the words leave out.

- **Hot water** — the temperature over the last 24 hours, and when it was being heated.
- **Tariff** — today from 0 to 24: low, high, and now.
- **Appliances** — how far the programme is and when it ends.
- **Vacuums** (with AnyVac) — the two rooms that wait longest for cleaning; while they work, the minutes left for each.
- **Any number** — its last 24 hours.

You will find them in the left column on a laptop and a tablet, and on a phone in the panel with all rows.

The weather above them now says the **humidity** outside too (`weather.humidity: false` hides it).

**Changed:** a row's `picture` (the floor plan beside the heating) now shows in landscape and in that panel too.

## Turning it on

Charts are off until you ask for them, row by row — in the Studio (*Chart* in a status row) or in YAML:

```yaml
status:
  rows:
    - { type: heating, picture: floorplan }
    - { type: hot_water, active_entity: binary_sensor.water_is_heating, chart: true }
    - { type: tariff, schedule: binary_sensor.low_tariff, chart: true }
    - { type: vacuums, chart: true, overdue_days: 7 }
```

All the keys are in [Charts in the rows](https://github.com/Michailjovic/Room-Card/blob/master/docs/OVERVIEW.md#charts-in-the-rows).

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
