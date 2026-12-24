# v8.6.0 — The home at a glance, in every room

## The state of the home in the strip

The room strip can end with one tile that says how the home is doing: the current tariff and until when, and how
many other things are going on. A wide strip shows a few of them right there. Tap it and a side panel lists
everything, with the same taps and holds as on the overview.

```yaml
nav:
  status: true
```

The rows are the ones of your overview (`overview.status.rows`), so there is nothing to write twice. If the heater
is called and does not heat, that comes first.

## Pages that look like the rooms

- **The overview** shows its weather in the strip: the sky now and the temperature outside.
- **The floor plan** can have a picture of its own. Give its room a `base_image` with `overlays` and it is a
  thumbnail like any room, and a tile on the overview when `overview.grid.rooms` names it. A tap still opens
  the plan.

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
