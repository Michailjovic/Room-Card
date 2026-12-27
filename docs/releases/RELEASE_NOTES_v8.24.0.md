# v8.24.0 — Lights at your fingertips

The built-in light strip (`light_controls.style: native`) is now the room's whole light controller.

- **One pill, everything about the light.** Tap for on / off, drag left or right for brightness, and **drag up or down for the warmth of the white**: up is colder, down is warmer, with a scale beside your finger. Each pill is filled in the real colour of its light.
- **Hold a light** for its own panel: white, colour, presets, effects, *Same for the others*. Add your own colours to the presets.
- **A bulb for the whole room** (`all: true`, or a group): the same gestures for all the lights. **Hold it for moods**: *Full*, *Cosy*, *Film*, *Night*, *Colours*, and your own, which are saved for all your devices. *As it was* takes a change back.
- **Friends with Adaptive Lighting** (`adaptive: switch.…`). Automatic lights are marked with an A. What you set stays until you switch the light off and on again. The integration's settings are not touched.
- **A lit surface on the photo.** Mark the shade or the panel of a lamp by its four corners and it shines in the light's colour while the light is on, with a faint glow. No overlay picture needed. In the studio: *+ Add → Lit surface*.

```yaml
light_controls:
  style: native
  all: { entity: light.living_room_group }
  adaptive: switch.adaptive_lighting_home
  entities: [light.panel_1, light.panel_2, light.panel_3]
```

## Good to know
- Holding a pill used to open Home Assistant's more-info dialog. It is one tap away in the new panel (*More…*); `hold: more-info` brings the old way back.
- A drag now changes the brightness from where it is, instead of jumping to the finger.
- A swipe that starts on a lit pill sets the light. To scroll the page from there as before, use `warmth: false`.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
