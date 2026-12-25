# v8.9.0 — More buttons where you are

With `follow_mode: overview` the room you are in is the big one on the overview.

- **It shows all its buttons now**, up to 8. Every other room keeps the first three, so put the ones you use from anywhere first
  and the rest after them. Until now a fourth or fifth button was left out everywhere.
- **It follows you sooner:** a new room comes first after 5 seconds on a phone and 10 in landscape instead of 30, and as long
  after a touch instead of 60.
- **You can set both** in the Studio, under Card → Behaviour → Follow, separately for portrait and landscape. In YAML:
  `follow_wait` and `follow_hold`.

Nothing to change in your dashboard. If a tile in landscape should have four buttons as before, set `grid.chips_max: 4`.

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
