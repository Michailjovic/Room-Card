# v8.0.0-beta.2 — the heating strategy

**A beta of 8.0.0.** Install it as a pre-release (*⋮ → Install another version*). Your
configuration does not change; the new heating strategy is off until you set it up.

## Is the heater's flow temperature right?

Floor heating runs best long and evenly, at the lowest flow temperature that keeps every room
comfortable. The heating administration gets a new first tab, **Strategy**, that tells you in one
sentence what to do:

- **Raise the flow temperature** — *Bedroom heated 100 % of the time the heating could run and is
  still 0.4 °C below its target. Raise it by 2 °C — from 35 to 37 °C.*
- **You can lower it** — every room holds its target and even the most demanding one heats less
  than 60 % of the time.
- **Right** / **Right, but on the edge**.
- **The water is not what limits it** — a room is below its target but did not use all the time
  it could heat (safety mode, the thermostat still learning): a warmer heater would not help it.
- **Wait — evaluating** — for 3 days after a change, while the floor settles and the thermostats
  relearn.

How it decides: one flow temperature serves every loop, so the **bottleneck** — the room that
needs the most heat — sets it; the others are throttled by their own thermostats. The measure is
the **share of the allowed time** a loop heats: time Versatile Thermostat's central mode stops the
heating (tariff block, cooking, overload) does not count, nor does time a room spent in safety
mode.

## Set up in one click

Studio › Heating › Strategy › **Use the heating strategy**. Enter the heater's flow temperature
now — or pick your smart heater's own entity — and the card creates what it needs:

- a **journal** — a Home Assistant *Local Calendar*; every change of the heater is one event there,
  readable and correctable in HA's Calendar, shared by every copy of the card;
- a **helper** for the flow temperature (when your heater does not report it).

What already exists is found and used again. Later, **I changed the heater** in the Strategy tab
writes the new value and the journal entry in one go.

## Requirements

- Versatile Thermostat (the card reads each thermostat's *power percent* and *EMA temperature*
  sensors), admin rights for the administration and the setup.

## Next betas

The journal of manifold changes (flowmeters) and notes, the flat's energy signature, the frost
outlook and your own heating curve, experiments — see `HEATING_STRATEGY_PLAN.md`.
