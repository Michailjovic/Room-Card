# v8.0.3 — lighter on re-renders

A maintenance release from an architecture review. Your configuration does not change.

## Changed

- **Embedded cards are kept when the card redraws.** Switching rooms, opening the overview or
  changing the configuration used to create every embedded card again — the ticker in the room
  strip, cards above and below the photo, elements, section cards, the overview's side cards and
  the light sliders. Now the same card is moved into the new layout instead. Switching rooms is
  lighter, and with card-mod installed the page no longer collects a new event listener for every
  card on every switch.
- **The house heating panel** checks the settings for its *Check* badge at most every 15 seconds
  rather than on every state change, and only redraws the parts that actually changed.

## Installing

Give the release a few minutes before you update: until its GitHub action has attached the built
files, the Marketplace / HACS can install a file that is not the card. After updating, reload the
browser (`Ctrl+Shift+R`).
