# Panels

[← Back to README](../README.md) · [Overview page](OVERVIEW.md) · [Configuration](CONFIGURATION.md#sections--panels-cockpit-tiles) · [Heating](HEATING.md) · [Room Card Studio](STUDIO.md)

A panel runs one part of the home: the appliances, the hot water, the air, the vacuums, the weather or a
computer. It covers the lower part of the screen on a tablet and the whole screen on a phone. This page shows
what each one does and the shortest way to have it; every key is in the configuration guide, linked under each
panel.

- [How a panel is made](#how-a-panel-is-made)
- [Appliances](#appliances) · [Hot water and the boiler](#hot-water-and-the-boiler) · [Dehumidifiers](#dehumidifiers) · [Cleaning](#cleaning) · [Weather](#weather) · [A computer](#a-computer) · [Arrivals](#arrivals) · [A charger](#a-charger) · [Any card](#any-card)
- [Heating](HEATING.md) and [lights](LIGHTS.md) have panels of their own
- [What the card does and what your automations do](#what-the-card-does-and-what-your-automations-do)

## How a panel is made

A panel is a [section](CONFIGURATION.md#sections--panels-cockpit-tiles) with one of the keys `appliances`, `water`,
`air`, `cleaning`, `weather`, `computer`, `arrivals`, `charger`, or with `wide: true` and a card. A section without any of them stays a
side panel of tiles.

```yaml
sections:
  - id: water
    title: Water
    icon: mdi:water-boiler
    water:
      heater: { entity: water_heater.boiler }
```

**In the studio:** *Section panels → + → Blank*, then fill in the panel you want under *Content*: *Appliances*, *Water*,
*Dehumidifiers*, *Cleaning*, *Weather*, *Computer*, *Arrivals*, *Charger*. The recipes beside *Blank* make sections of tiles.

**Open it** from anywhere with an action. `item` opens one appliance or one vacuum at once:

```yaml
tap_action: { action: open-section, section: appliances, item: washer }
```

- from the thing itself: a zone over the washer in the photo of the hall,
- from the overview's [dock](OVERVIEW.md#dock-items), with a picture of the device that moves while it runs,
- from the overview's [rows](OVERVIEW.md#weather-and-status), which say in one line what goes on.

<img src="../screenshots/phone-panel.webp" width="300" alt="The washer's panel on a phone">

A panel closes with ×, with Escape or with a tap beside it. The words follow Home Assistant's language (English or
Czech) and `language:` changes them for the card.

## Appliances

![A washer: its programs, the time line over the tariff and when to start](../screenshots/appliances.webp)

A card per appliance with its state and, while one runs or waits, a time line. *Details*, in the picture, has the
programs, how long the chosen one takes, how long it heats, and four ways to start it: now, as soon as the heating
fits into the low tariff, as soon as all of it does, or at a time.

```yaml
sections:
  - id: appliances
    title: Appliances
    icon: mdi:washing-machine
    appliances:
      items:
        - id: washer
          name: Washer
          state: sensor.washer_state            # the only key that is required
          image: /local/washer.webp
          image_active: /local/washer-on.webp
          remaining: sensor.washer_time_left
          program: select.washer_program
          programs:
            - { name: Cotton 40°, option: cotton40, length: 181, heat: 60 }   # minutes
          modes: [now, cheap, all, time]
          start: script.washer_start
```

An appliance with only `state`, `remaining` and a picture is fine: an oven or an air fryer then says what it does and
for how long. All keys, the start script and an appliance that starts when its door closes:
[Appliances](CONFIGURATION.md#appliances-appliances).

## Hot water and the boiler

![The water heater's day and the boiler's energy by hours](../screenshots/water.webp)

The water heater with its temperature over 24 hours and when it was heating, and the boiler of the heating with what
it used hour by hour. *Details* sets the target, heats now or stops.

```yaml
    water:
      heater:
        entity: water_heater.boiler
        heating: binary_sensor.boiler_is_heating
        boost: 53
        rest: 40
      boiler:
        power: sensor.heating_power
        energy: sensor.heating_energy_total
```

Either half can be left out. All keys: [Hot water and the boiler](CONFIGURATION.md#hot-water-and-the-boiler-water).

## Dehumidifiers

![Three dehumidifiers and their quiet time](../screenshots/air.webp)

A card per room: the humidity, one sentence that says what the dehumidifier does and why, and two ways to start it: *Turn on*,
and it stops by itself like when the automation starts it, or *For a time*, in the high tariff too. A full tank,
a filter to clean or a fault stand above the rooms. Beside them is the quiet time, when none of them runs.

```yaml
    air:
      start_above: 60
      stop_below: 49
      rooms:
        - entity: humidifier.bedroom
          name: Bedroom
          humidity: sensor.bedroom_humidity
          timer: timer.dry_bedroom
          tank: binary_sensor.bedroom_tank_full
```

The button beside them opens everything the device can do. All keys: [Dehumidifiers](CONFIGURATION.md#dehumidifiers-air).

## Cleaning

![Two vacuums at work on one time line](../screenshots/cleaning.webp)

The rooms with when each was vacuumed and mopped, what every vacuum will do or is doing on one time line, and the
vacuums with their docks and the parts that wear. Choose rooms, look at the plan, start.

```yaml
sections:
  - id: cleaning
    title: Cleaning
    icon: mdi:robot-vacuum
    cleaning: {}
```

It takes the rooms and the vacuums from the [floor plan page](FLOORPLAN.md), so the card needs one; the page itself can
stay [hidden](OVERVIEW.md#your-room-first-and-pages-a-phone-does-not-need). With [AnyVac](https://github.com/Michailjovic/anyvac)
there is a plan before the start and more rooms can join a running job; plain vacuum entities clean by Home Assistant
areas. All keys: [Cleaning](CONFIGURATION.md#cleaning-cleaning).

## Weather

![The weather now, the next 24 hours and the coming days](../screenshots/weather.webp)

The sky and the values now, the next 24 hours as a line with the rain under it, and the coming days.

```yaml
sections:
  - id: weather
    title: Weather
    icon: mdi:weather-partly-cloudy
    weather: { entity: weather.home }
```

A forecast in words and a warning come from templates of your own. All keys: [Weather](CONFIGURATION.md#weather-weather).

## A computer

![A computer's load, energy, screens and disks](../screenshots/computer.webp)

Whether it runs and the button that starts it or shuts it down, its load, what it used in the last 14 days, its screens
and its disks. A measuring plug is enough; the load and the disks need an agent in the computer (HASS.Agent, System
Bridge…).

```yaml
    computer:
      power: sensor.pc_plug_power
      on_above: 50
      energy: sensor.pc_plug_energy
      turn_on: button.wake_on_lan_pc
      turn_off: button.pc_shutdown
```

All keys: [A computer](CONFIGURATION.md#a-computer-computer).

## Arrivals

Who unlocked the door, when and how: the last ten of them, day by day, with rings and alarms between them. It reads the history of the
entities of a smart lock, so it needs nothing else in Home Assistant.

```yaml
  - id: arrivals
    title: Arrivals
    icon: mdi:door
    arrivals:
      log:
        - { entity: event.front_door_card, who: { "10": Anna, "11": Peter } }
        - event.front_door_fingerprint
        - event.front_door_bell
```

Leave `who` out at first: the list then says *Card 10*. The button **Names** *(8.32.0)* in the panel shows every card and fingerprint with
the time it was last used, and you write whose it is.

All keys: [Arrivals](CONFIGURATION.md#arrivals-arrivals).

## A charger

*(8.33.0)* For a measuring plug with phones, a laptop or a bike on it: whether something charges and since when, what it took over the last day,
and each of the last 14 days.

```yaml
  - id: charger
    title: Charger
    icon: mdi:power-plug
    charger:
      switch: switch.bedroom_charger
      power: sensor.bedroom_charger_power
      energy: sensor.bedroom_charger_energy
      until: tariff          # only when an automation switches the plug by the tariff
```

With `until: tariff` the panel says when the plug turns on or off next. In the high tariff the button reads *Charge now*.

All keys: [A charger](CONFIGURATION.md#a-charger-charger).

## Any card

`wide: true` gives the whole width to one Lovelace card, a breaker panel or a calendar for example:

```yaml
sections:
  - id: electricity
    title: Electricity
    wide: true
    card: { type: custom:electricity-panel-card }
```

More: [Any card in the wide panel](CONFIGURATION.md#any-card-in-the-wide-panel-wide).

## What the card does and what your automations do

The panels show, explain and send what you tap. What runs by itself stays in Home Assistant, because a card works only
while someone looks at it:

| Panel | Yours |
|---|---|
| Appliances | the script that starts the appliance at the time the panel worked out |
| Dehumidifiers | when to dry, the quiet time, switching off when the timer of *For a time* ends |
| Hot water | the usual target, for example by the tariff |
| Cleaning | regular cleaning (or AnyVac's own schedule) |

Each part of the configuration guide says what the panel hands over and what it expects.
