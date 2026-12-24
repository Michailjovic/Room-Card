# v8.5.0 — Write it once, find what is broken

## Shared actions

The same remote popup on the TV, on its overview button and in the media panel? Write it once under `actions:`
and use it everywhere with `{action: shared, id: tv}`. In the Studio press **Share this action** under any popup:
it finds the other places where the same one is written and replaces them too.

## The check knows your home

The Studio's **Check** used to say whether the config is written right. Now it also says whether it still fits:

- entities that were renamed or removed, also inside popups, embedded cards and templates
- devices that have been silent for more than a day
- zones that do nothing, and touch targets too small for a finger on a phone
- pictures that are missing or needlessly heavy
- actions written more than once

Click a line and you are at the element.

## Back to the overview

A wall tablet can return to the overview by itself after a while without a touch:

```yaml
idle_return: { landscape: 300 }   # seconds; the phone stays where it is
```

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
