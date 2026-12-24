# v8.7.0 — The overview on a phone

- **Your room first.** With `follow_mode: overview` the room you are in is one wide tile above the others, with its
  buttons. The card does not switch rooms by itself, and the tile does not jump while you look at it: a new room has to
  last half a minute, and a touch holds everything in place.
- **The heating with its picture.** A row of the home's status can show a room's live picture (`picture:`) — for example
  the floor plan with the heated rooms lit up. On a phone it takes the whole width; one small tile beside the weather
  stands for everything else and opens the full list.
- **Pages a phone does not need.** `hide: portrait` (or `landscape`, `always`) leaves a page out of the strip, the
  overview and the swipe. Its picture still works in a status row.

All of it is opt-in and in the Studio. See
[Your room first, and pages a phone does not need](https://github.com/Michailjovic/Room-Card/blob/master/docs/OVERVIEW.md#your-room-first-and-pages-a-phone-does-not-need).

## Installing

After updating, reload the browser (`Ctrl+Shift+R`). Going back to an older version? Set `follow_mode` to `manual`
first: older versions do not know `overview` and follow you from room to room.
