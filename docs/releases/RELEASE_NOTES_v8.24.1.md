# v8.24.1 — Round lamps

- **A lit surface can be round.** Set *Shape* to *Round* in the studio, or `shape: ellipse` in YAML, and the surface is an ellipse inside its four corners, in the right perspective. Made for round ceiling lamps.

```yaml
card:
  type: custom:room-light
  entity: light.kitchen
  shape: ellipse
```

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
