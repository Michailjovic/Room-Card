# v8.7.2 — Your position goes with your user

The Studio used to tie a position to a browser_mod ID. That ID changes when the app's or browser's data is cleared, and
the device then quietly stopped following.

- **The Studio now lists your Home Assistant users**, each with their sensor (*Whole card → Behaviour → Presence*). Set
  all of them from one computer; it writes `room_entity.by_user`.
- **Every device you are signed in on follows you.** A laptop shows the room your phone is in. Give each wall tablet a
  user of its own.
- **One device can still differ.** `by_browser` stays as an exception and wins over the user.

Nothing changes in existing dashboards. To move from IDs to users:

```yaml
room_entity:
  by_user:
    Alice: sensor.alice_phone_area
    Wall tablet: sensor.wall_tablet_area
```

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
