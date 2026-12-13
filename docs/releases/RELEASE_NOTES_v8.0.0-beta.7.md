# v8.0.0-beta.7 — consumption, and room changes in the journal

**A beta of 8.0.0.** Install it as a pre-release (*⋮ → Install another version*). Your
configuration does not change.

## Consumption

The heating administration's **Analysis** tab opens with a new card: what the heater used
yesterday, in the last 7 and 30 days, and per degree-day. Two charts over the last 30 days:

- **kWh a day** — straight from the heater's energy meter;
- **kWh per degree-day** — the day's energy divided by (18 °C − the day's mean outdoor temperature).
  It takes the weather out of the numbers, so a cold week and a mild one can be compared: if it
  rises, the flat (or what you ask of it) got more demanding. The day's mean outdoor temperature
  runs on its own scale beside it, and the journal's changes (heater, manifold, experiments) are
  marked on both charts.

It needs the heater's energy sensor and the outdoor temperature you already set for the strategy.
While the heating runs at its ceiling (the signature says *saturated*), frosty days come out lower
per degree-day — the card says so.

## Room changes in the journal

Raising a room by a degree changes what the heating uses — so it belongs in the journal, wherever
it was made. The **Strategy** tab has a new card, **Room changes in the journal**: one button sets
up a Home Assistant automation that writes every change of a room's target temperature and every
turning a room off or on by hand — from this card, the Home Assistant app or another automation —
even while the card is closed. You find it under *Settings › Automations*.

It follows what was *asked* of the thermostat, so the heating's own pauses (high tariff, cooking),
an open window and the safety mode are not written, nor is a time-limited temperature (*for 2 h*,
*until the evening*). When you change the strategy's rooms, the card offers to update the
automation.

## Fixed

The *heater draws no current* warning from beta.6 never fired on a meter that reports a little
noise, because the noise kept resetting the phases' last change. It now reads the phases' last
hour of history.

## What's next

The next betas are for what you find while testing.
