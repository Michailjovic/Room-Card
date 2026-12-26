# v8.17.0 — A sooner first switch, smaller pictures, a projection screen

## The first switch to a room
The first time you opened a room, its photo could appear a moment after the room itself. The card now prepares the pictures of the next rooms while nothing else happens. Nothing to set.

## Pictures made smaller on upload
A phone photo is much larger than any tablet needs. The studio now scales it to at most 2048 points before the upload, and tells you what was saved. Every picture field in the studio has an **Upload** button.

Home Assistant's picture store takes JPEG, PNG and GIF, no WebP. A photo is uploaded as a JPEG, a picture with transparent places as a PNG.

The **check** offers *Make it smaller* for pictures over 700 kB: download a WebP for your own folder, or upload a smaller copy and use it everywhere at once.

## A dock for a phone, another for a tablet
```yaml
overview:
  dock:
    items:
      - section: water
      - section: weather
        media: large        # not on a phone
```
`phone` is a screen under 600 px on its shorter side, `large` is anything bigger, held either way. `portrait` and `landscape` work too.

## A projection screen
```yaml
blinds:
  - id: screen
    entity: cover.projection_screen
    blind_type: screen
    travel: 30              # seconds from one end to the other
    top: 15%
    left: 30%
    width: 40%
    height: 66%
    control: { placement: dock }
```
`travel` also helps a blind that reports no position: its picture then moves as long as the real one.

The control of a cover shows only what the cover can do. If a stop button or presets are missing after the update, the cover does not support them in Home Assistant.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
