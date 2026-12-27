# v8.23.0 — Every app on the TV

- **Several sources for one TV.** A TV on the photo and the film on a projection screen take the picture of what plays from a list, one source for each app. The one that plays is shown; if more than one has a picture, the one that changed last.
- **Image entities.** A source may be an `image.*` entity as well as a media player, for apps that report their poster that way.
- In the studio, add the sources one under another in *Picture of what plays*. The button *Closer* is now called *Zoom*.

```yaml
card:
  type: custom:room-tv-screen
  player:
    - media_player.tv_youtube
    - image.tv_streaming_app_picture
  when: { entity: media_player.tv, state: "on" }
```

A configuration with one player works as before.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
