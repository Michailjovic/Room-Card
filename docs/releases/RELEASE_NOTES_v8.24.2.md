# v8.24.2 — The room takes the colour of its light

- **Colour the whole room by its light.** One glow over the photo with `blend: color` turns the room blue when the light is blue and warm when it is warm. Blinds and an empty projection screen now take that colour too; the film, the TV and the view from the window keep their own.
- The button *As it was* in the panel of the whole room is now called **Undo**.

```yaml
glows:
  - id: room_colour
    entity: light.living_room_group
    top: 6.5%              # the lamp on the photo
    left: 50.6%
    width: 500%
    height: 500%
    shape: ellipse
    blend: color
    intensity: 1.6
    transition: 2s ease
```

More in the [guide](https://github.com/Michailjovic/Room-Card/blob/master/docs/CONFIGURATION.md#a-room-in-the-colour-of-its-light).

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
