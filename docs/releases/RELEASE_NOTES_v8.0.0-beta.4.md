# v8.0.0-beta.4 — the heating analysis

**A beta of 8.0.0.** Install it as a pre-release (*⋮ → Install another version*). Your
configuration does not change; the analysis uses two new optional keys.

## The flat's energy signature

A new **Analysis** tab in the heating administration plots what the heater used each day against
the day's mean outdoor temperature over the last 30 days (Home Assistant's long-term statistics, so
they are there even with a short recorder history; days with the heating off are greyed out). The line through the ordinary days tells you how many
kWh each degree of frost costs and at what outdoor temperature the heating would stop.

When the consumption barely grows with the frost, the card says so: the heating runs at its
ceiling — what limits it is the time it may run and the water temperature, not what the flat
needs. The real signature shows once the bottleneck room stops running at its limit.

## What changed that day?

A day more than 15 % off the line is listed with the question *what changed that day?* — add a
note (guests, an open window, a test) or leave the day out of the signature. Both go into the
journal.

## Your own heating curve

Whenever a setting holds every room with the bottleneck in the ideal range, the card writes a
**curve point** into the journal: the outdoor temperature and the flow temperature that was
enough. From three points spanning 4 °C it estimates the flow temperature for any outdoor
temperature.

## The frost outlook

The Strategy tab now looks at the forecast: when the next days get 2 °C (or more) colder than the
temperature your setting proved itself at, it warns you in advance — and once the curve exists,
tells you the flow temperature to set the evening before.

## Setup

Studio › Heating › Strategy › *Flowmeters, analysis and repair…*: pick the heater's energy sensor
(kWh) and a weather entity. In YAML:

```yaml
heating:
  strategy:
    energy: sensor.heater_energy       # an energy sensor with long-term statistics
    forecast: weather.home             # daily forecast
    frost_delta: 2                     # °C, optional
```

## Next beta

Experiments (*does heating the kitchen help the whole flat?*) and the full documentation — see
`HEATING_STRATEGY_PLAN.md`.
