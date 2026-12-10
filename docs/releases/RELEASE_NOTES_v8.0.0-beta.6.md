# v8.0.0-beta.6 — a sharper settings check

**A beta of 8.0.0.** Install it as a pre-release (*⋮ → Install another version*). Your
configuration does not change unless you use the new key.

The heating administration's **Settings check** learned a few things, some of them inspired by the
VTherm Dashboard.

## SmartPI is no longer invisible

If your thermostats regulate with the **SmartPI** plugin, the *Regulation* card used to show
nothing for them. Now each room shows where SmartPI is — *learning 40 %*, *waiting for a first
response*, *learned*, *model unreliable* … — and, once SmartPI trusts it, the **dead time** of your
heating: how long the room takes to react after the heat comes on (often over an hour with floor
heating). The findings say when the learning is off or the model unreliable, and note a room that
is still learning (it heats on / off until it has a model) or whose learning is paused.

## The heater draws no current

With `heating.log.boiler_phases` set, the check warns when VTherm has called the heater for 45
minutes and none of its phases has drawn current in that time — a tripped breaker, typically. The
window is long on purpose: an electric heater idles on its own thermostat for a while.

## One click to the thermostat

A finding about rooms ends with a button per room that opens the thermostat's device page in Home
Assistant — its *Configure* button is VTherm's settings.

## A deliberate choice is not a warning

The check warns when VTherm's heating failure detection is off. If you leave it off on purpose, set
**`heating.failure_detection: false`** (Studio: *Heating → Administration → Heating failure
detection*): it becomes a note and the room's safety row is no longer marked. Nothing changes in
VTherm.

```yaml
heating:
  failure_detection: false
```

## Also

- The house panel's facts — heater, hot water, tariff, main supply — each sit in a pill of their
  own, so *Heater running* no longer runs into the hot water's temperature.

## What's next

The next betas are for what you find while testing.
