# v8.20.0 — More of it by hand in the studio

### The projection screen
- **Light around the screen** is a slider. The film runs on the canvas while you set it, whatever the projector does. In YAML it is `film.light`, 0 – 100; unset it is 50, half of what it was in 8.19.0.
- **Draw it on the photo**: the visible part of a screen or a blind is set by dragging its corners, so that a sofa on the photo stays in front of it. The canvas goes closer while you do it.

### Conditions without YAML
- When something shows, when a film runs, when a program counts as chosen: pick an entity, a test and a value, add more of them, and say whether all or at least one must hold. The form says whether it holds right now.
- The same for an overlay's opacity or a colour (*When … otherwise …*) and for actions (*When / Then / Otherwise*).
- A condition that mixes *and* with *or* is still edited as YAML.

### Remotes and panels
- Every shared action has its own row in the outline. Its cards open in their own editors; the YAML of the popup is folded below them.
- An appliance's programs, a dehumidifier's or a vacuum's controls and other deeper parts of the panels are forms now.
- A blind shows only the fields its kind reads.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app. Nothing in your YAML has to change.
