# v8.0.1 — the room strip's position

A fix for Room Card Studio. Your configuration does not change.

## Fixed

**Room strip › Position** in the Studio now moves the strip. Since the layout grid arrived (v4),
the grid decides where the strip sits and `nav.position` only turned it — so *bottom* did nothing
and *left* / *right* stood a tall column of thumbnails in the top row and pushed the photo down.

Now changing the position moves the strip in the layout of both orientations: a row at the top or
bottom across the whole card, or a column on the left or right down its whole height. Everything
else stays where it was. It is one undo step, and choosing *top* again puts it back.

## Installing

Give the release a few minutes before you update: until its GitHub action has attached the built
files, the Marketplace / HACS can install a file that is not the card. After updating, reload the
browser (`Ctrl+Shift+R`).
