# v8.13.0 — The cleaning panel

- **A new cleaning panel.** `sections[].cleaning` shows the rooms with when each was vacuumed and mopped, and the vacuums with their state and battery.
- **The plan on a time line.** Choose rooms and you see which vacuum does what, from when to when. While they clean, the same line shows what
  is done and what is left. This needs [AnyVac](https://github.com/Michailjovic/AnyVac); plain vacuums clean by area, without a plan.
- **Everything about one vacuum.** Pause, the way to the dock, emptying the bin, washing and drying the mop, presets, and how long its brushes,
  filter and sensors will last.
- **The appliances' row** on the overview also says what has finished or needs you.

Apart from that row, nothing changes until a section has `cleaning:`. Then the vacuums' row on the overview and the cleaning lens open the new panel as well.

How to set it up: [Cleaning](https://github.com/Michailjovic/Room-Card/blob/master/docs/CONFIGURATION.md#cleaning-cleaning).

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
