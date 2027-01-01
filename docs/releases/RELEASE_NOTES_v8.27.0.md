# v8.27.0 — What the dehumidifiers draw

- **Dehumidifiers:** give a room a `power` sensor, for example the one of a measuring plug, and the panel shows what the dehumidifier draws right now: beside its state and in the corner of its settings.

  ```yaml
  air:
    rooms:
      - entity: humidifier.bedroom
        power: sensor.bedroom_dehumidifier_power
  ```

- **Computer:** `screens_title` changes the heading of the switches, so the list can hold a printer or a lamp too.
- **Heating, settings check:** the note about the central mode is right again for homes with `tariff.blocks_heating`.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
