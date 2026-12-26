# v8.18.0 — A film on the projection screen

When something plays on the projector, the screen on the room's photo now shows it: a film runs on it and its light falls into the room.

```yaml
blinds:
  - id: screen
    entity: cover.projection_screen
    blind_type: screen
    travel: 15
    film:
      when: { entity: media_player.projector, state: playing }
```

- The film is drawn by the card: a desert, a city at night, a flight past a planet and others, in a mixed order. It is not the film you are watching, projectors do not tell which one that is.
- `image` in `film` shows your own picture instead, an animated one too.
- It starts when the screen is all the way down and ends when the condition no longer holds or the screen goes up.
- It runs in the room and on the overview's tile, and costs nothing when it is not on show.

**In front of the screen:** `clip_path` cuts out what stands in front of it on the photo, for example a sofa. It is a CSS `polygon(…)` in percent of the screen.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
