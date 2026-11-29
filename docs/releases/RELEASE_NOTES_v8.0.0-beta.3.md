# v8.0.0-beta.3 — the heating journal

**A beta of 8.0.0.** Install it as a pre-release (*⋮ → Install another version*). Your
configuration does not change.

## Every change in one journal

The heating strategy (beta.2) judges whether the heater's flow temperature is right. To judge a
change, it has to know about it — so everything that changes the heating now goes into one
journal (the Local Calendar the strategy set up):

- **I changed the heater** — the new flow temperature.
- **I changed the manifold** *(new)* — pick the loop and enter what its flowmeter shows (l/min).
  It starts the same few-day wait as a heater change. Change one loop at a time, so you can tell
  what each change did.
- **Note** *(new)* — a free line: a rug on the floor, a sealed window, a new actuator.
- **Changed outside the card** *(new)* — if you set the flow helper or a flowmeter directly in Home
  Assistant, the card finds it in the helper's history and writes it into the journal for you.

The **Journal** tab (the former *Event log*) shows these entries among the heating pauses, with a
*Changes* filter.

## Flowmeters set up by the card

Studio › Heating › Strategy › *Flowmeters and repair…*: tick the loops whose flowmeter you read and
enter their readings — the card creates a helper (l/min) for each and writes the readings as the
starting point.

## Also

- The house panel's **Strategy** button shows the verdict in a few words (*raise 2 °C*, *right*,
  *evaluating*…).
- An empty number field in the Studio shows the value it falls back to (*60 · default*).

## Next betas

The flat's energy signature (with *what changed that day?*), the frost outlook and your own heating
curve, experiments — see `HEATING_STRATEGY_PLAN.md`.
