# The heating controller

*(7.2.0)* A controller for one room's thermostat, in degrees: no presets to learn. It opens over
the card from anything with a tap action — a temperature label on the room photo, an icon, a zone,
a section tile — and, since 7.3.0, from a tap on a room in the floor plan's
[heating lens](FLOORPLAN.md#lenses), beside the plan with the room outlined:

![The living room's heating controller beside the floor plan's heating lens](../screenshots/heating.webp)

```yaml
tap_action:
  action: heating
  entity: climate.bedroom
```

It works with any `climate` entity. With [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat)
it shows more: how hard the room heats (`power_percent`), why it is paused (its central mode, an
open window), when it reaches the target (from its temperature slope), and it can hold a
temperature for a while.

## What it shows

- **Now** — the room's temperature and humidity.
- **Status** — heating (with power and the time to the target), holding the target, not heating,
  paused (VTherm's central mode stopped it, a window is open), off, or the sensor is silent and
  VTherm runs its safety power.
- **Target** — big, with − / + by `step`, the quick temperatures, and a ruler over `range`. A run of
  taps is sent as one change, about a second after the last tap.
- **How long** *(VTherm)* — keep the new target, or only for 2 h, until the evening (`evening`,
  22:00) or until the morning (`morning`, 06:00). A time-limited target goes into the thermostat's
  boost preset and runs as VTherm's timed preset; when it ends VTherm brings back the target it
  had before. A running one shows *Temporarily until …* with *Cancel*. Shown only when the
  thermostat has a boost preset number entity.
- **24 hours** — temperature, the target you set (dashed; VTherm's own drops to 10 °C in its safety
  mode and in a pause, the chart keeps yours), the heating power per quarter hour (bars), pauses
  (grey) and the safety mode (amber) as strips under them, the °C range on the side.
- **Turn off / on** and **Details** (Home Assistant's more-info). *(7.5.1)* For admins the second
  button is **Log & check** and opens the [administration](#administration) on the event log.

## Settings

```yaml
heating:
  quick: [21, 22, 22.5, 23]      # quick temperatures (°C)
  step: 0.5                      # − / + and the ruler
  range: [16, 26]                # the ruler
  durations: [always, 2h, evening, morning]
  evening: '22:00'
  morning: '06:00'
  rooms:                         # per thermostat (each key falls back to the ones above)
    - climate: climate.bedroom
      name: Bedroom
      quick: [20, 21, 21.5, 22]
```

In the Studio: the outline's *Whole card* → **Heating** (rooms, quick setting, quick mode, house panel, administration).

The same action can open the [quick mode (B)](#the-quick-mode-b) or the
[administration](#administration) — `view: simple | controller | check | log`; `heating.simple`
decides between A and B when `view` is not set.

## The house panel

*(7.3.0)* The heating lens's dock button, tapped while the lens is on (or the pause banner), opens
the house panel at the bottom. *(7.9.0)* It also opens from the overview's dock
(`overview.dock.lenses: [heating]`, see [Overview](OVERVIEW.md)) and from any tap action:
`{action: heating, view: house}`.

*(8.4.0)* It starts with **one sentence**: an outage of the last day, a room whose heat is not enough (full
power, still short of its target), a room that warms up, or that every room holds. Under it are the
**last 24 hours**: the temperatures of the rooms that count in the strategy (`role: evaluated`), the time
heating was not allowed (`strategy.blocked`), and a strip of when the heater ran, red where it was called and did
not heat. Touch the picture for the values at a moment. It reads the history once when the panel opens and
again after ten minutes. Consumption stays in the administration.

- **House mode** *(behind a button since 8.4.0)* — Versatile Thermostat's central mode (*Auto*, *Stopped*, *Heat only*,
  *Frost protection*; *Cool only* only when a thermostat can cool). A tap sets it. An automation
  that drives the central mode (by the tariff, say) keeps doing so — the panel shows what it set.
- **Heater** (*kotel*) — what heats the floor. *(8.3.0)* What it does, not only what VTherm asks of
  it: running, *on, drawing nothing now* (with `log.boiler_phases`), off, or **not heating** (see
  [the heater guard](#the-heater-guard)). The
  English labels call it the heater so it is not mistaken for the hot-water boiler (*bojler*); the
  config key stays `boiler`.
- **Hot water** *(7.4.0)* — the water heater (*bojler*): its temperature and target. The only
  `water_heater` there is, or `water_heater:`.
- **Tariff** — high (VT) / low (NT), with `tariff`.
- **Main supply** — the sensors in `supply`, one row each.
- **Rooms** — every thermostat of the plan (then `heating.rooms`): now, target, its status and *(8.4.0)* how
  much of the allowed time it heated over the last day; a
  tap opens its controller (B instead of A where `heating.simple` says so).
- **Details** *(8.4.0, admins)* — the [administration](#administration) with the strategy, the settings
  check and the event log; the button counts the check's warnings and carries the strategy's verdict.

The central mode and the central boiler are found by themselves (VTherm's central configuration);
the Studio shows what it found. Set them to use other entities, or `false` to leave one out:

```yaml
heating:
  central_mode: select.central_mode            # found by itself; false = no house mode
  boiler: binary_sensor.central_configuration_central_boiler   # the heating boiler (VTherm's central boiler)
  water_heater: water_heater.bojler            # hot water; found when there is only one; false = none
  tariff:
    entity: switch.hdo                         # the HDO signal
    high_state: 'off'                          # its state in the high tariff (default 'on')
    blocks_heating: true                       # the heater has no power in the high tariff (default false)
  supply:
    - entity: sensor.main_power
      name: Main supply
```

**A tariff that cuts the heater off** *(8.26.0)*. With `tariff.blocks_heating: true` the card knows that nothing heats in the
high tariff, even while the thermostats stay on. The rooms, the overview and the floor plan then say that the heating waits for the
low tariff, the log and the last 24 hours show a pause, the strategy leaves the time out, and the heater guard does not take the
missing current for a fault. The central mode then does not have to be `Stopped` for the tariff: the thermostats keep opening their
valves, and SmartPI can be told by its *heating unavailable entity* (a binary sensor that is on in the high tariff), so its learning
and its measurements go on. An automation that stops the central mode for the tariff works as before.


## The heater guard

*(8.3.0)* Versatile Thermostat's central boiler sensor says that the heater is *called*, not that it
heats. The command goes out once; if the relay is unavailable just then — Home Assistant restarts, the
Wi-Fi drops — it is lost, and the home gets cold while everything says *running*. The card compares the
call with the relay and with the heater's own current, and shows a red strip on top of the
[overview](OVERVIEW.md), on the floor plan and in the house panel, and `!` on the heating button:

| Fault | When |
|---|---|
| **The heater is not heating** | called for 3 min and its relay is off, or does not answer |
| **The heater draws no current** | called, no phase of `log.boiler_phases` at 0.3 A or more for 45 min (an electric heater idles on its own thermostat for a while) |
| **The heater runs although no room calls it** | not called, the relay on for 5 min (amber) |

- The strip says since when, which room is furthest below its target, and has a button: **Turn the
  heater on** (or off) sends VTherm's own command again — nothing is ever switched by itself.
- The relay is read from VTherm (the entity its central boiler turns on), so there is nothing to set
  up. It works for a `switch` or an `input_boolean`; with a script or a climate entity only the current
  is watched. A heater that draws current counts as heating, whatever its relay says.
- `heating.heater_alert: false` hides the strip and the badge; the settings check still lists the fault.
- **Fix the cause:** set the **keep-alive delay** of the central boiler in VTherm's central
  configuration (60 s, for example) — VTherm then repeats the command. The [settings
  check](#settings-check) warns while it is 0.

## The quick mode (B)

*(7.5.0)* One question per room — how warm — for phones and for everyone at home. Room tabs, the
temperature big, a sentence saying what the floor does now, and four answers worked out from the
room's usual temperature:

| Answer | Target | |
|---|---|---|
| warmer for 3 hours | usual + 1 °C | through VTherm's timed preset (then back); kept without the boost slot |
| usual | `normal` (21.5 °C) | |
| saving | usual − 1.5 °C | |
| no heating, only guarding | `guard` (16 °C) | |

The sentence: warm as it should be, heating up to …, warming up (with the time from the slope and
when it goes back), saving, no heating here, *the heating waits* (the central mode or a window
paused it), or *heating on an estimate, without measuring* when the thermometer is silent (VTherm's
safety mode, no temperature, or no value for longer than its safety delay) with when it last
reported. Under it what the loop does: open all the time, open *n* of every *cycle* minutes
(from `power_percent` and the thermostat's cycle), closed, waiting, or the safety mode.

At the bottom **We are leaving — the whole home on frost protection** puts the central mode on
*Frost protection* (a second tap within 4 s confirms); then **We are home** puts it back on
*Heat only* (or *Auto*). Hidden without a central mode that has *Frost protection*, or with
`away: false`. **More** opens the full controller (A).

When the `heating` action opens B instead of A:

```yaml
heating:
  simple: phone        # never (default) | phone (card or screen under 600 px) | always
  normal: 21.5         # the usual °C; per room in rooms[].normal
  guard: 16            # "no heating, only guarding"
  away: true           # the "We are leaving" button
  rooms:
    - climate: climate.bedroom
      normal: 21
```

On a single action `view:` wins: `view: simple` always opens B, `view: controller` always A.

## Administration

*(7.5.0)* For admins only (`hass.user.is_admin`; `heating.admin: false` hides it): the house panel
has a **Details** button (with the strategy's verdict in a few words and the number of warnings); it opens
**Strategy** *(8.0.0)*, **Settings check** and **Journal** *(the event log, renamed in 8.0.0)*; the `heating` action opens them with `view: strategy` / `view: analysis` / `view: check` /
`view: log`. A sheet over the card with them as tabs (*Analysis* since 8.0.0-beta.4). It only
reads — except the journal entries the strategy and the analysis write.

### Strategy

*(8.0.0)* Is the heater's flow temperature right? Floor heating runs best long and evenly at the
lowest flow temperature that keeps every room comfortable. The **Strategy** tab (first in the
administration; `view: strategy`; a button in the house panel) says in one sentence what to do:

| Verdict | When |
|---|---|
| **Raise the flow temperature** | a room is on average more than 0.3 °C below its target although it heats ≥ 95 % of the allowed time |
| **You can lower it** | the bottleneck heats < 60 % of the allowed time and every evaluated room holds its target |
| **Right** / **Right, but on the edge** | in between (on the edge: above 90 % while still holding, or *(8.3.0)* holding on average but at ≥ 95 % whenever it was below) |
| **The water is not what limits it** | a room is below its target but does not use all the allowed time — its thermostat still has reserve (safety mode, learning); a warmer heater would not help it |
| **Wait — evaluating** | the heater was changed less than 3 days ago (the floor settles, the thermostats relearn) |

- **The bottleneck decides.** One flow temperature serves every loop; rooms that need less are
  throttled by their own thermostat. The tab names the room that needs the most heat — the one
  the water must be warm enough for. A room switched off by hand is left out.
- **Share of the allowed time.** How much of the time the heating *could* run a loop heated —
  from Versatile Thermostat's *power percent* sensor of the same device; time VTherm's central
  mode is `Stopped` (tariff block, cooking, overload) does not count, nor does time a room spent in
  safety mode (a fixed share, not what the room asks for). The room temperature comes from its
  *EMA temperature* sensor.
- **Judged when it matters** *(8.3.0)*. A room that spent 6 h or more at least 0.3 °C below its target
  is judged by how it heated *in those hours*, not by the average of the whole window — a mild day in
  the window used to hide two days at full power and the verdict said the water was not the limit.
- **Outages do not count** *(8.3.0)*. The time the heater was called but did not heat (its relay off, or
  no current on `log.boiler_phases` for 45 min), and as long after it (6 h at most) while the floor
  catches up, are left out of the shares and the temperatures. The tab lists them.
- **"I changed the heater"** sets the flow-temperature helper and writes the change into the
  **journal** — a Home Assistant *Local Calendar*, one event per change (the description holds
  the card's data after `roc-heating:`; you can read and correct it in HA's Calendar). Every copy
  of the card reads the same journal.
- **"I changed the manifold"** *(8.0.0-beta.3)*: pick the loop, enter what its flowmeter shows now
  (l/min) — the loop's flowmeter helper is set and the change goes into the journal; it starts the
  same wait as a heater change. Change one loop at a time. **Note** writes a free line (a rug on
  the floor, a sealed window).
- **Changes made outside the card** — the flow helper or a flowmeter changed in Home Assistant
  directly — are found in the helper's history and written into the journal, marked *changed
  outside the card*, the next time an admin opens the strategy.
- The **Journal** tab (the former event log) lists the journal's entries among the heating
  pauses, with a *Changes* filter.
- **Set up in one click:** Studio › Heating › Strategy › **Use the heating strategy** asks for the
  flow temperature now (or a smart heater's own entity) and creates the journal calendar and the
  flow helper itself, named in your language — what already exists is used again. Tick the loops
  with a flowmeter and enter their readings: each gets a helper (l/min). Run it again later from
  *Flowmeters and repair…*.

```yaml
heating:
  strategy:
    flow: input_number.heater_flow_temperature   # or the heater's own sensor / number
    journal: calendar.heating_journal            # Local Calendar, created by the setup
    outdoor: sensor.outdoor_temperature          # optional: the average beside the verdict
    blocked: select.central_mode                 # default: VTherm's central mode (state Stopped); false = whole day
    rooms:                                       # roles; a thermostat not listed is evaluated
      - {climate: climate.kitchen, role: passive}   # passive: measured only · excluded: left out
      - {climate: climate.bedroom, flowmeter: input_number.bedroom_flow}   # the loop's flowmeter (l/min)
    lower_below: 60      # %
    ideal_to: 90         # %
    raise_above: 95      # %
    tolerance: 0.3       # °C below the target still counts as holding it
    settle_days: 3
    step_lower: 1        # °C
    step_raise: 2        # °C
    energy: sensor.heater_energy                 # 8.0.0-beta.4: the energy signature (kWh, long-term statistics)
    forecast: weather.home                       # 8.0.0-beta.4: the frost outlook
    frost_delta: 2       # °C colder than the setting proved itself at → warn
    signature_days: 21   # days until the signature counts as reliable
```

**The frost outlook** *(8.0.0-beta.4)*. With `forecast`, the Strategy tab compares the lows of the
next four days with the outdoor temperature the setting proved itself at (the latest curve point,
otherwise the window's mean). `frost_delta` °C colder or more → a warning with what to do: the
flow temperature from your curve to set the evening before, or — without a curve yet — *raise it
before then* when the bottleneck has no reserve, otherwise *keep an eye on the bottleneck*.

### Analysis

*(8.0.0-beta.4, admins; `{action: heating, view: analysis}`)* Four cards — the signature, the days
that stand out, the curve and *(8.0.0-beta.5)* the experiments — under *(8.0.0-beta.7)* the
consumption:

- **Consumption.** The heater's energy (`energy`) yesterday, over the last 7 and 30 days, and per
  degree-day over the last 7. Two charts over the 30 days: **kWh a day** (a day with the heating
  off grey), and **kWh per degree-day** — the day's energy ÷ (18 °C − the day's mean outdoor
  temperature), which takes the weather out, so weeks of different weather compare — with its
  7-day mean and the day's mean outdoor temperature on a scale of its own (right). Journal entries
  that change the heating (`heater`, `manifold`, an experiment's start) are marked on both. While
  the bottleneck uses all the time it may heat (the strategy's window), frosty days come out lower per
  degree-day — the card says so.

- **The flat's energy signature.** The heater's energy per day (`energy`, the daily change of its
  long-term statistics) against the day's mean outdoor temperature (`outdoor`), the last 30 days —
  long enough for a line, short enough to be one way of heating. Days with less than a quarter of
  the median energy had the heating off (before the season, the heater switched off): grey, not
  counted. The line is the median of the slopes between every two days (Theil–Sen — one odd day
  cannot tilt it) and gives the kWh each degree of frost costs and the outdoor temperature the
  heating would stop at. Fewer than
  `signature_days` days → the line can still move. A balance point above 25 °C or a consumption that
  barely grows with the frost means a large part of the energy does not follow the weather: the card
  names its size — heat that leaves another way than outside (a cellar, the ground, a neighbour) or
  cold days the heating could not keep up with. *(Until 8.3.0 it concluded "at its ceiling" from the
  line alone, which a ground-floor flat always looks like.)*
- **Days that stand out** — more than 15 % above or below the line, newest first, with *what changed
  that day?*: **Add a note** (journal `note` with `day`) or **Leave it out** (journal `exclude` with
  `day`; the day stays in the chart as a hollow dot and is not fitted). *(8.3.0)* Three or more neighbouring
  days off the line the same way are one entry — a period, asked about once.
- **Your heating curve.** When the verdict is *right* and the bottleneck heats `lower_below`–
  `ideal_to` % of the allowed time, the card (opened by an admin) writes a `point` into the
  journal: the window's mean outdoor temperature → the flow temperature. One per setting and per
  2 °C of outdoor temperature. From 3 points spanning at least 4 °C the card estimates the flow
  temperature for any outdoor temperature (shown at −10 and +5 °C). Points from before a manifold
  change are crossed out and not used — the loops have changed.

Journal entry types, all in the calendar's event description (`roc-heating:{"v":1,…}`): `heater`
{flow}, `manifold` {room, flow_lmin}, `note` {text, day?}, `exclude` {day}, `point` {out, flow},
`experiment` (below), *(8.0.0-beta.7)* `room` {room, from, to} or {room, on} with `by: user | system`;
`baseline: true` for the starting values, `auto: true` for what the card wrote itself.

#### Room changes in the journal

*(8.0.0-beta.7)* Every change of a room's target temperature and every turning a room off / on by
hand belongs in the journal — it changes what the heating uses. The Strategy tab's card **Room
changes in the journal** sets up a Home Assistant automation that writes them (*Set it up*; the
card saves it by the config API, id `roc_heating_journal_rooms`, and you find it under Settings ›
Automations). It writes whatever made the change — this card, the app, another automation (then
*(an automation)*) — and it runs while the card is closed.

It reacts to VTherm's `requested_state` (the target and mode asked for), which a central-mode
pause, an open window and the safety mode leave alone, so those are not written. Left out too: a
time-limited target (VTherm's boost preset — *for 2 h*, *until the evening*) and a restart of the
integration. When the strategy's rooms or the journal change, the card says the automation is out
of date and offers *Update it*; the settings check notes when it is missing or turned off. The
consumption charts mark these entries like the heater's.

### Experiments

*(8.0.0-beta.5, Analysis tab › Experiments)* Test one change before you decide on it — *heat the
kitchen to 21 °C*, *switch the living room off at night*, *open the bedroom's loop fully*.

1. **Start an experiment:** what you change (a line), the room it concerns (optional, highlighted
   in the comparison) and how many days (1–10, default 5). The card reads the same number of days
   before it from the history and keeps them as the experiment's *before* (the recorder forgets
   after ~10 days, so they are taken now). Then make the change yourself — the card only records
   and compares.
2. **While it runs** the card shows *day 2 of 5* and, after the first day, the comparison so far.
   The Strategy tab says an experiment runs, and no curve point is saved meanwhile (it is not a
   settled setting). **Leave the heater and the manifold alone:** a change of either cuts the
   experiment short there — two changes cannot be told apart (less than a day in: start again).
3. **When the days are over** (an admin opens the sheet) the card writes the *after* and judges:
   - **It helped** — the bottleneck heats at least 5 points less of the allowed time, or a room
     holds its target now that did not, and no room stopped holding it;
   - **It made things worse** — a room stopped holding its target, or the bottleneck heats at
     least 5 points more;
   - **No clear effect** — otherwise.

   With an energy sensor it adds what the heater used against the signature on each side (whole
   days, weather-corrected: *the heater used 6 % more than the weather would say*). A table lists
   every room's share of the allowed time and how far below its target it stayed, before → after.
4. **Keep it** or **Revert it** (reverting is up to you; the card records your decision). Past
   experiments stay listed with their verdict.

Journal: `experiment` entries with one `id` — `start` {change, room, days, before}, `done`
{after, cut, by?, spoilt?}, then `keep` / `revert` / `stop`. A snapshot is
`{rooms: {climate: [share, °C below target]}, h: allowed hours, o: outdoor °C}`. The start entry
spans the experiment's days in Home Assistant's calendar.

**After the cold** *(8.0.0-beta.5)*: with a curve, when no frost is ahead and the heater runs at
least `step_lower` °C above what the curve needs for the coming days, the outlook says so — *the
cold is over: about 33.5 °C is enough now*.

### Settings check

*(8.15.0)* **By hand** has a button for the heater's relay and for each room's valve, found on Versatile Thermostat (its
central boiler and the switches under the thermostats), so there is nothing to set. The heater cannot be turned on while every valve
is closed, the last open valve cannot be closed while the heater is on, and turning the heater on asks once more. Versatile
Thermostat keeps running them: it puts a valve back in its next cycle and the heater with its next command. To keep a loop closed,
turn its thermostat off.

What Versatile Thermostat reports about every room, in cards — regulation (auto-TPI coefficients
and cycles, or *learning since …*; *(8.0.0-beta.6)* with the SmartPI plugin its stage — *learning 40 %*,
*waiting for a first response*, *learned* … — and the measured dead time of the heating, read from
SmartPI's diagnostics sensor; the cycle; *(8.26.0)* how far SmartPI's learning is in percent), sensors (how old each room's last temperature is;
outside), safety (safety delay → power, heating failure detection, window), the house (central
mode, heater, *(8.26.0)* whose valve asks for it — VTherm 14 —, tariff, the cooking / overload sensors) — and the findings worked out from them,
warnings first:

- the heating failure, the safety mode running (alerts);
- a thermometer silent longer than its safety delay;
- every preset at the same temperature (the time-limited temperature runs through *boost*, the
  frost protection holds *frost*);
- auto-TPI learning standing still (`power_out_of_range`: the loop runs at full power);
- *(8.0.0-beta.6)* SmartPI learning turned off or its model unreliable (warnings), still
  learning (on / off until it has a model) or paused, with the reason (notes);
- *(8.26.0)* what SmartPI's learning waits for, in a sentence (notes). A home with constant targets sees *setpoint changes* most of the
  time; the regulation works meanwhile;
- *(8.3.0)* the [heater guard](#the-heater-guard)'s fault, with the relay's name (alert), and a central
  boiler whose **keep-alive delay is 0**: a lost command is never repeated (warning);
- *(8.0.0-beta.6)* **the heater draws no current**: VTherm's central boiler has called it for 45 min
  and no phase of `log.boiler_phases` has reached 0.3 A for 45 min — a tripped breaker, say. *(8.0.0-beta.7)* Read
  from the phases' last hour of history (at most every 5 min while the heater is called), because
  a meter's noise of a few hundredths of an ampere keeps changing their state. The window is long
  because an electric heater idles on its own thermostat for a while;
- no heating failure detection (*(8.26.0)* since Versatile Thermostat 13 a plugin: without it the check leaves the topic out), no safety mode, a room not following the central mode, an
  unavailable switch; *(8.0.0-beta.6)* `heating.failure_detection: false` says the detection is off
  on purpose — then it is only a note (Studio: *Heating → Administration → Heating failure
  detection*);
- what is fine (failure detection / safety mode everywhere, every room follows the central mode,
  every thermometer reports);
- notes: no slot for a time-limited temperature, no window detection, a device power that is only
  a statistic, VTherm's own messages.

*(8.0.0-beta.6)* A finding about rooms ends with *Open in Home Assistant:* and a button per room,
which opens the thermostat's device page (its *Configure* is VTherm's settings).

### Event log

The Home Assistant logbook of the last days (one read when the tab opens, ↻ reads again) of the
central mode, the heater, the tariff, the rooms and `log`'s entities. Every time the central mode
went to *Stopped* is one event, until it left *Stopped*:

- **what caused it** — the entity whose change started the automation that stopped it (the
  logbook's context): the tariff entity → *high tariff*, a `log.cooking` entity → *cooking*, a
  `log.overload` entity → *overload*; set by hand → *by hand*; else *other*;
- **how long**, the **reaction** (from the cause's change to *Stopped*), the steps around it (every
  logbook entry of those entities, with its entity and state);
- the message an automation wrote with `logbook.log` on the central mode is its summary; `… kW` and
  `L1 4,3 A · L2 …` in it are read out;
- the **highest current of each phase** during the pause (history of `log.phases`), with what the
  heater would add (`log.boiler_amps`, dashed) and the main breaker (`log.breaker`).

A room's thermostat unavailable for 5 minutes or more (one event, with how long), a thermostat or
the house mode switched by hand, are events of their own; a thermostat gone for a second (a
restart, a reload of Versatile Thermostat) is not.

*(7.5.1)* **Meters** on top, live: the main supply per phase (`log.phases`) with the heater's share
in orange, the rest in blue and the breaker (`log.breaker`) as a dashed line; beside it the
heater's own meter (`log.boiler_phases`) per phase. Under them KPIs (pauses, stopped in total, the
longest) and filters by cause; on a wide card the list and the detail side by side.

```yaml
heating:
  admin: true                         # false hides the administration
  log:
    days: 7                           # 1–30
    cooking: [binary_sensor.kitchen_cooking, sensor.oven_operation_state]
    overload: [binary_sensor.main_supply_overload]
    phases: [sensor.l1_current, sensor.l2_current, sensor.l3_current]
    boiler_phases: [sensor.heater_l1_current, sensor.heater_l2_current, sensor.heater_l3_current]   # 7.5.1, the heater's meter
    breaker: 25                       # A
    boiler_amps: 12.8                 # A per phase the heater adds
    entities: [switch.heater_relay]   # more entities whose changes are steps
```

An automation that drives the central mode can write the reason into the logbook — the summary of
its event:

```yaml
- action: logbook.log
  data:
    name: Heating
    entity_id: select.central_mode
    message: "cooking started → paused (cooking) · kitchen 2,4 kW · L1 3,1 A · L2 6,3 A · L3 16,8 A"
```
