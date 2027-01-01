# v8.28.0 — Look inside the boiler

The water heater on your photo gets a glass front, and behind it is the water as it is right now.

- **How much hot water is left:** hot water floats on top, cold water lies below, and the border moves with the temperature.
- **For how many showers:** as drops, when your water heater reports it.
- **What heats it:** the glowing coil and the turning fan of a heat pump, or the white-hot rod with a bolt, and until when.
- Cold water swirls in while somebody takes a shower, the cleaning against legionella has its own colour, and a fault is said.

```yaml
elements:
  - id: boiler
    top: "7%"
    left: "2%"
    width: "9%"
    height: "28%"
    card:
      type: custom:room-water-heater
      entity: water_heater.boiler
      low: 38
      full: 55
```

It is drawn live by the card, so there is no picture to prepare, and it stays sharp when you go closer. In the studio: **+ Add → Water heater**. All options are in [CONFIGURATION.md](https://github.com/Michailjovic/Room-Card/blob/master/docs/CONFIGURATION.md#a-water-heater-on-the-photo-v8280).

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
