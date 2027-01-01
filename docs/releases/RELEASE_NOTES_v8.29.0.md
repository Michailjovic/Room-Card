# v8.29.0 — Look inside the heating boiler

After the water heater, the boiler of the heating on your photo gets a glass door too.

- **How hard it works:** every heating rod is a step of its power. At 3 of 6 kW, three of six glow.
- **Where the heat goes:** a row of rooms below, and those that take heat shine.
- **What it waits for:** while the expensive tariff blocks it and a room wants heat, the door says from when it heats.
- **The display of the boiler** on your photo shows a sign of its own: heating, only the pump running, waiting, or a fault.

```yaml
elements:
  - id: heating_boiler
    top: "50%"
    left: "7%"
    width: "6%"
    height: "21%"
    card:
      type: custom:room-boiler
      power: sensor.boiler_power
      max: 6
      rooms:
        - { entity: climate.bedroom, icon: mdi:bed }
        - { entity: climate.living_room, icon: mdi:sofa }
```

## Any photo, any boiler
The boiler and the water heater now fit a device of any shape, seen from any side: set the four **corners** of the glass on the photo, as with a TV. The water heater also fits a lying or a square boiler, shows a 12-hour clock without touching the edges, and its glow has no edge on a light wall.

In the studio: **+ Add → Heating boiler**. All options are in [CONFIGURATION.md](https://github.com/Michailjovic/Room-Card/blob/master/docs/CONFIGURATION.md#the-boiler-of-the-heating-on-the-photo-v8290).

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
