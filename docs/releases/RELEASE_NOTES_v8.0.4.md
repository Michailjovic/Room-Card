# v8.0.4 — embedded cards stay where they belong

Fixes a regression of 8.0.3 and makes switching rooms lighter. Your configuration does not change.

## Fixed

- **A card in the room strip disappeared after a visit to the overview** (8.0.3): with
  `nav_cards` in the overview's header, the header took the strip's card and the strip came back
  empty. The same happened when a room had a card with the same configuration as one in the strip.
- **A card whose script loads after Room Card stayed an error card** until the page was drawn
  again. It now appears as soon as its script is loaded, in section panels too.
- **A strip card that finished loading after a room switch never got any states.**
- **An empty item in a list** (a lone `-` in YAML) no longer takes the whole page down. It is left
  out, and the browser console says where it is.

## Changed

- **Cards that belong to one room are kept while you are elsewhere.** Coming back to a room moves
  the same card back instead of creating it again, which matters most for heavy ones such as an
  animated weather card. While a card is away it does no work, and on the way back it gets the
  current states first, so it never shows old weather. Home Assistant does the same with the tabs of
  a dashboard. The twelve most recently shown cards are kept.

## Installing

Give the release a few minutes before you update: until its GitHub action has attached the built
files, the Marketplace / HACS can install a file that is not the card. After updating, reload the
browser (`Ctrl+Shift+R`).
