# v8.3.0 — Is the heater really heating?

## The heater guard

Versatile Thermostat tells you that the heater is called. It cannot tell you that it heats. If Home
Assistant restarts while the heater's relay is offline, the one "turn on" is lost — and the home gets cold
while every screen says *running*.

The card now watches for it. When the heater is called but its relay is off, does not answer, or the heater
draws no current, a red strip appears on top of the overview, on the floor plan and in the heating panel:
since when, which room is getting cold, and a button that sends the command again. It needs no setup with
Versatile Thermostat's central boiler. A heater that runs although nobody calls it is shown too.

The settings check also tells you how to fix the cause: the central boiler's keep-alive delay in Versatile
Thermostat.

## Better heating verdicts

- **Strategy** judges a room by how it heated while it was below its target. One mild day no longer hides
  two days at full power.
- **Outages are left out** of the verdicts and listed.
- **Analysis** no longer says "at its ceiling" just because the consumption depends little on the frost.
  It says how much energy does not follow the weather, and asks about a run of odd days once.

Your configuration does not change.

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
