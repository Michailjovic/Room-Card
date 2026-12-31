# v8.26.0 — Heating that waits for the low tariff

This release brings the heating pages up to date with **Versatile Thermostat 13 and 14** and **SmartPI 1.2**.

## A tariff that cuts the heater off
If your heater has no power in the high tariff, tell the card:

```yaml
heating:
  tariff:
    entity: switch.hdo
    high_state: 'off'
    blocks_heating: true
```

The thermostats can then stay on during the high tariff, with their valves working and SmartPI learning. The card shows the pause everywhere: in the rooms, on the overview and the floor plan, in the log, in the last 24 hours and in the strategy. The heater guard does not take the missing current for a fault. In the Studio it is under *Heating → Tariff*.

Without the new key everything works as before.

## How the heater runs
The house panel now says how many times the heater ran in the last 24 hours and how long the usual run was. This helps when you tune the cycle of your thermostats.

## Settings check
- SmartPI: how far the learning is in percent, and what it waits for, in a sentence.
- Whose valve asks for the heater (Versatile Thermostat 14).
- Versatile Thermostat 13 moved the heating failure detection into a plugin. Without the plugin, the check leaves it out.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
