# Heating strategy plan — flow temperature, the flat's energy signature, experiments

Agreed with the author on 2026-11-29. Ships in the 8.0.0 betas (from 8.0.0-beta.2). Read this
before working on the heating strategy; the decisions below are closed unless he reopens them.
The first heating plan (loops, controller, lenses, administration) is
[`docs/archive/HEATING_PLAN.md`](docs/archive/HEATING_PLAN.md) — its decisions still hold.

Mockup (Design canvas, Czech copy for the author):
<https://claude.ai/artifact/QyjBv2e5XG97ecnt6rgw6t> — boards *Main* (today's verdict on real data),
*Stavy* (the other verdicts), *Hrdlo* (bottleneck), *Podpis* (energy signature, real data),
*Experiment*, *Studio* (settings).

## Why

Floor heating has a long warm-up and radiates for a long time. The author wants it to run as
long as possible in one go at the lowest flow temperature that keeps every room comfortable — a
constant slab temperature with only small dips during the tariff block, not charging and
discharging the concrete. Today nothing tells him whether the heater's flow temperature is too
high, right, or too low, or what a change did. The card already reads everything needed
(Versatile Thermostat, the heater's energy meter, the outdoor sensor, the forecast).

**It is a general tool**, not his setup: other people have other layouts, smart heaters, no
tariff block, no energy meter. It must evaluate *heating vs outdoor temperature* and say, in plain
sentences, how to set the heating better.

## Closed decisions

1. **The bottleneck sets the flow temperature.** One flow temperature serves every loop; rooms
   that need less are throttled by their own thermostat. The *most demanding evaluated room* (the
   bottleneck) decides. The card names it ("Bedroom sets the water temperature for the whole
   flat"). Switching a non-bottleneck room off (the author does this with the living room) has no
   effect on the flow temperature.
2. **The measure is the share of allowed heating time a loop heats** over the window — time the
   heating may not run (tariff block, cooking/overload pause) is left out.
   - below **60 %** and every evaluated room holds its target → the water is warmer than needed:
     *lower*;
   - **60–90 %** → ideal;
   - above **95 %** and the bottleneck is below its target → not enough heat: *raise*.
   - A room *holds its target* when it is at most **0.3 °C** below it.
3. **After every change wait 3 days** (the slab settles, VTherm's auto-TPI relearns), then judge.
   Steps: **lower by 1 °C, raise by 2 °C**.
4. **When the bottleneck cannot keep up, raise the flow temperature.** Comfort in every room is the
   goal; the card does not offer "accept a lower target there". It also lists what can relieve the
   bottleneck: (1) warmer water — always works, (2) balancing the manifold (open the bottleneck's
   loop fully, throttle the loops with reserve), (3) test something as an experiment.
5. **Flow temperature source is a choice:** an entity (a smart heater reports it; changes are
   logged by themselves) **or a helper** (`input_number`, entered by hand — the author's Protherm has
   no sensor). The Studio can create the helper.
6. **Journal of interventions** — one log with types: *heater* (flow temperature), *manifold* (a
   loop's flow, from its flowmeter in l/min — one optional `input_number` per loop), *other*
   (free note: a rug on the floor, a sealed window, a new actuator). Every intervention starts the
   3-day wait, marks curve points made before it, and draws a line in the graphs. When the data
   jumps with no intervention logged, the card asks what changed. Change **one loop at a time**.
7. **Room roles:** *evaluated* (decides recommendations), *passive* (measured only — temperature,
   signature, experiments; e.g. a central kitchen that is warm from its neighbours), *excluded*.
8. **Energy signature of the flat:** daily heater energy (kWh) against the daily mean outdoor
   temperature, a fitted line, every day's deviation from it. Big deviations are flagged with
   *Add a note* / *Leave out of the signature*. When consumption barely grows with frost the card
   says the heating is saturated (limited by allowed time and water temperature, not by need) and
   that the real signature shows once the bottleneck stops running at 100 %. Needs **≥ 21 days**.
   The energy sensor is optional; without it the card uses loop run time.
9. **Your heating curve:** a *curve point* (mean outdoor temperature → flow temperature) is saved
   when a setting held every evaluated room for the 3 days with the bottleneck at 60–90 %. From
   **3 points over a spread of outdoor temperatures** the card estimates the flow temperature for
   any outdoor temperature.
10. **Frost outlook:** when the forecast minimum is **≥ 2 °C colder** than the temperature the
    current setting was confirmed at, the card warns ahead (the slab reacts in hours) — with a
    number once the curve has 3 points, without one before. After the cold it reminds to go back.
11. **Experiments:** declare one change (e.g. "heat the kitchen to 21 °C"), a length (e.g. 5 days
    vs the 5 days before); the card compares, weather-corrected: heater energy vs the signature,
    the bottleneck's share, every room vs its target. A heater or manifold change during an
    experiment pauses it. Verdict in a sentence, then *keep* / *revert*.
12. **Where it lives:** the heating administration sheet (admin-only, as today) gets tabs
    **Strategy** (verdict, bottleneck, outlook), **Analysis** (signature, curve, experiments),
    **Journal** (interventions + today's event log, filterable), **Settings check** (unchanged).
    The floor plan's heating lens shows one small chip ("Strategy: raise by 2 °C") that opens the
    Strategy tab. All settings in the Studio: *Heating › Strategy*.
13. **Deterministic sentences, no AI** (consistent with the post-7.0 decision). Every verdict is a
    string key + values in `ROC_AD_STR`-style tables; English is the base, Czech complete;
    `hass.language` picks, missing keys fall back to English. Numbers and dates via `Intl`
    (−5,0 °C / −5.0 °C), plural forms via `Intl.PluralRules` (1 den / 2 dny / 5 dní).
14. **Every threshold is adjustable** in the Studio, with the values above as defaults and a
    *Reset to defaults* button.
15. Terms: in English the heating boiler (*kotel*) is the **heater** (existing convention —
    "boiler" reads as the hot-water tank); its setting is the **flow temperature**.

16. **The card sets itself up (2026-11-29, the author's requirement).** Nobody creates helpers or
    the calendar by hand. In the Studio, *Heating › Strategy* starts with **Use the heating strategy**:
    one dialog asks only what the card cannot know — the heater's flow temperature now (or a smart
    heater's entity instead), and later the flowmeter readings — and then creates, through the same
    Home Assistant APIs its own UI uses (admin only):
    - the journal calendar (`local_calendar` config flow), named in the user's language;
    - the flow-temperature helper (`input_number/create`: 20–60 °C, step 0.5, box), set to the value
      given;
    - from S2 one flowmeter helper per loop the user ticks (l/min);
    - the first journal entry (the baseline), and the keys in `heating.strategy`.
    Before creating, it looks for what already exists (a calendar or helper of that name, or ones
    already in the config) and offers to reuse it — running the setup twice never makes
    duplicates. A non-admin sees the strategy only when it is already set up. Entries made from the
    sheet (*I changed the heater*, a flowmeter reading, a note) write the helper and the calendar
    event together.

17. **Found on the author's real data while building S1 (2026-11-29):**
    - A room **below its target that did not use all the allowed time** gets its own verdict, *the
      water is not what limits it* — its thermostat still has reserve (safety mode, auto-TPI still
      learning); raising the heater would not help it. Without it the card would have said
      "right, every room holds its target", which was false.
    - **Time in safety mode is left out** of a room's share (VTherm's `*_safety_state` binary
      sensor): it runs a fixed share, not what the room asks for.
    - The setup's **baseline** entry (`baseline: true`) starts no 3-day wait.

## Config sketch (names final at build time)

```yaml
heating:
  strategy:
    flow: input_number.heater_flow_temperature   # or a smart heater's sensor / number
    energy: sensor.breaker_meter_kotel_energy_consumed   # optional
    outdoor: sensor.openweathermap_temperature   # default: VTherm central config's sensor
    forecast: weather.weather_google             # optional (frost outlook)
    blocked: {entity: select.central_mode, state: Stopped}   # default: VTherm central mode; none = whole day
    journal: calendar.topeni_denik               # local_calendar: interventions, notes, curve points
    rooms:                                       # keyed like heating.rooms
      living_room: {role: evaluated, flowmeter: input_number.flow_living_room}
      bedroom: {role: evaluated, flowmeter: input_number.flow_bedroom}
      kitchen: {role: passive}
    lower_below: 60        # %
    ideal_to: 90           # %
    raise_above: 95        # %
    tolerance: 0.3         # °C below target still counts as holding it
    settle_days: 3
    step_lower: 1          # °C
    step_raise: 2          # °C
    frost_delta: 2         # °C
    signature_days: 21
```

## How the verdict is computed

- **Share of allowed time** per loop: the loop's on-time (VTherm underlying switch history, or
  `on_percent` × cycle) inside the windows where the heating may run (`blocked` not active),
  divided by that allowed time. Rolling 24 h for display; the verdict uses the settle window.
- **Order:** settling (an intervention less than `settle_days` ago) → *raise* (bottleneck ≥
  `raise_above` and below target − `tolerance`) → *lower* (bottleneck < `lower_below` and every
  evaluated room holding its target for the whole window) → *hold*. The frost outlook is shown
  next to any of them.
- **Curve point** at the end of a settle window that ends in *hold* with the bottleneck in
  `[lower_below, ideal_to]`: (mean outdoor temperature of the window, flow temperature). Linear fit
  once there are 3 points spanning ≥ 4 °C outdoors.
- **Signature:** daily `change` of the energy statistic and daily `mean` of the outdoor statistic
  (long-term statistics — they never purge); least squares; deviation = actual / expected − 1;
  flag beyond ±15 %.

## Storage — a Home Assistant local calendar (decided 2026-11-29)

Recorder history is purged after 10 days by default (the author's HA has no `recorder:` block).
Long-term statistics stay — enough for the signature. The journal (interventions, notes, excluded
days, experiments) and the curve points live in a **Local Calendar** (`local_calendar`, core
integration), one event per entry:

- every copy of the card on every dashboard reads the same journal; the card config does not
  grow (the author rejected storing it in the card YAML: the config would only grow and slow the
  card down);
- kept and backed up by Home Assistant; visible and editable in HA's own Calendar;
- the card reads with `calendar.get_events` (a date range) and writes with
  `calendar.create_event`; config key `heating.strategy.journal: calendar.…`; the Studio can create
  the calendar (local_calendar config flow, admin).

**Event format, v1:** `summary` is the human line, written in the language of the person who made
the entry (it is only for reading in HA's Calendar); `description` is machine data:
`roc-heating:{"v":1,"type":"heater","flow":35}` — types `heater` (flow), `manifold`
(`room`, `flow_lmin`), `note` (`text`), `exclude` (a day left out of the signature),
`point` (`out`, `flow` — a curve point), `experiment` (`room`, `change`, `days`, `state`). Start =
the moment of the entry, end = start + 1 min; an excluded day / an experiment spans its days.
Events without the `roc-heating:` prefix are ignored (people may add their own).

The values themselves stay in helpers / entities (flow temperature, flowmeters); the calendar only
records when and to what they changed. A helper changed outside the card is picked up from its
history (10 days) and written to the calendar the next time an admin opens the sheet.

The author's system: `calendar.topeni_denik` ("Topení – deník"), first entry 2026-11-29 07:50
`heater` flow 35 °C (baseline).

## Phases (each one a beta)

- ✅ **S1 — 8.0.0-beta.2: the verdict** (built 2026-11-29). Share-of-allowed-time calculation, bottleneck, the
  Strategy tab (verdict, per-room bars, outdoor, the flow temperature with *I changed the heater*),
  the Studio *Heating › Strategy* section (sources incl. *Create helper* / *Create calendar*, room
  roles, thresholds), schema keys, EN + CS strings; the journal calendar for heater entries.
- ✅ **S2 — 8.0.0-beta.3: the journal** (built 2026-11-29). Heater / manifold (flowmeter helpers
  created by the setup) / note entries, changes made outside the card written into the journal,
  the event log renamed Journal with the changes in it. Changed against the first plan: the
  verdict sits on the house panel's Strategy button (one tap from the heating lens, which opens
  that panel) instead of a chip on the lens; the "what changed?" question moves to S3 — it needs
  the energy signature to know a day was unusual.
- ✅ **S3 — 8.0.0-beta.4: the analysis** (built 2026-11-29). The Analysis tab: the energy signature
  (daily `change` of `energy` and `mean` of `outdoor` from `recorder/statistics_during_period`,
  30 days — 60 mixed the start of the season with today's way of heating; days <25 % of the
  median energy = heating off, not fitted; Theil–Sen line, flags >15 %; balance point >25 °C or a
  slope above −0.2 kWh/°C = saturated), the days that stand out with *Add a note* / *Leave it out*
  (`note`+`day`, `exclude`+`day`), the curve (`point` {out, flow} written by admins when the
  verdict is *hold* with the bottleneck at lower_below–ideal_to %, one per setting and per 2 °C;
  fit from 3 points spanning 4 °C; points before a manifold change kept as old). The frost outlook
  (`weather.get_forecasts` daily, the next 4 days' lows against the latest curve point's outdoor
  temperature, else the window mean; warns at `frost_delta` colder) sits in the Strategy tab and
  already gives the curve's number — so S4 keeps experiments + docs. Real data (19.–28. 11.):
  saturated (balance point ≈ 42 °C), 22. 11. −18 %, 28. 11. +25 %; the 30 days to 28. 11.:
  −0.7 kWh/°C, balance point ≈ 63 °C (saturated), 31. 10. −44 %, 14. 11. −16 %, 22. 11. −20 %,
  28. 11. +26 %.
- ✅ **S4 — 8.0.0-beta.5: experiments + docs** (built 2026-11-29). Analysis › Experiments: one
  change, a room (optional), 1–10 days (default 5; the after must still be in the ~10-day
  recorder); the *before* is a snapshot taken at the start (`rocStWindow` over the same number of
  days before), the *after* is written by an admin's card once the days are over or a heater /
  manifold change cut it (<1 day = spoilt). Verdict: worse when a room stops holding its target
  or the bottleneck rises ≥5 points, better when it falls ≥5 points or a room starts holding,
  otherwise no clear effect; energy = Σkwh / Σexpected on each side, whole days by their middle.
  Keep / revert / stop are recorded only — the card changes nothing. Curve points are not saved
  while an experiment runs; the outlook also says when the heater can go back down after the
  cold. README + `docs/HEATING.md` cover the whole strategy. Screenshots of the new tabs: still to
  take on the author's dashboard once the betas settle.

The author releases and tags himself; bump `ROC_VERSION` + `package.json` for every new batch.

## Tests

- Unit (jsdom): share of allowed time across blocked windows and midnight; bottleneck pick with
  roles; every verdict branch incl. settling; curve fit and the 3-point / 4 °C gate; signature fit,
  deviation flags, saturation detection; plural and number formatting in en / cs.
- Fixtures from the author's real data (below) — the verdict on them must be *raise*.
- Playwright: the four tabs render on desktop and phone width; the Studio section edits and
  round-trips the config; *Create helper* against the HA tier.

## The author's system at the start (2026-11-29, verified)

- VTherm 3 rooms (`climate.versatile_living_room`, `_bedroom`, `_kitchen`), `over_switch`, TPI,
  cycle 45 / 45 / 60 min; central config: outdoor `sensor.openweathermap_temperature`, safety
  delay 120 min; each room has `last_seen_temperature_sensor_entity_id`
  (`sensor.*_h_t_gen3_*_last_seen`) so stable temperatures no longer trigger safety mode.
- Allowed time: `select.central_mode` ≠ `Stopped` (his HDO / cooking / overload automation).
- Last 24 h: allowed 19.6 h; bedroom heated 19.6 h (**100 %**, 21.6 / 22 °C — the bottleneck, VTherm
  also reported a heating failure at night), living room 9.2 h (**47 %**, 23.1 / 23 °C). Kitchen is
  never heated (weekly 3 h circulation run) — *passive*.
- Heater energy (`sensor.breaker_meter_kotel_energy_consumed`) vs OpenWeatherMap, 19.–28. 11.:
  35–47 kWh/day between +9 and −1 °C, slope only ~0.8 kWh per °C → saturated; 28. 11. 59 kWh at
  −0.9 °C = **+29 %** against the line (unexplained — the first "what changed?" case).
- Flow temperature of his Protherm: **35 °C** (2026-11-29); entered by hand into an `input_number`
  helper. The manifold has flowmeters.
- His idea to test first: does heating the kitchen (centre of the flat) relieve the bedroom?
