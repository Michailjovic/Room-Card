# v8.19.0 — What you are watching, on the screen in the photo

The projection screen on the room's photo can now show the picture of what really plays: a still of the film, the thumbnail of the video.

```yaml
blinds:
  - id: screen
    entity: cover.projection_screen
    blind_type: screen
    travel: 15
    film:
      when: { entity: media_player.projector, state: "on" }
      player: media_player.projector_cast
```

- `player` is the media player that knows the picture. It may be a different one than the one in `when`: on Android TV the *Android TV Remote* player knows best whether the projector is on, the *Google Cast* player knows what plays.
- The picture is there while the player plays or is paused, moves very slowly, and the room is lit in its colours.
- A square cover or a poster is shown whole, over itself out of focus.
- When nothing plays, or the picture does not load, the drawn film runs (or your own `image`).
- In the studio: the blind → *Film on the screen* → *Picture of what plays*.

**Fixed:** the film did not start when the card was loaded with the screen already down and the projector on, and it stopped after the dashboard was left and opened again.

**No picture on Android TV?** Google Cast 3.74 on the TV stopped reporting most apps. Uninstalling the updates of the *Google Cast* system app on the TV brings the picture back, until it updates itself again.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
