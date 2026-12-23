# v8.0.5 — every swipe counts

Switching rooms by touchpad and by finger keeps up with you now. Your configuration does not change.

## Fixed

- **Touchpad:** a second swipe made soon after the first was ignored until the first one had run
  out. Three quick swipes now move three rooms. One swipe is still one room, however long its
  momentum.
- **Finger:** quick swipes one after another were sometimes lost. Each one counts now, even when it
  starts before the previous room has settled.
- **`image_fit: contain`:** the room you were leaving jumped to the left edge before it slid away.
- **Card heights such as `100%` or `90vh`:** an image in an `auto` row could shrink to a narrow strip,
  also in Studio's phone preview.

## Changed

- **Swiping is lighter.** While your finger drags, the next room is shown with its photo, overlays and
  states, but without embedded cards; these appear when the room opens. Before, a heavy card such as
  an animated weather card was created twice for every swipe.
- **The old room fades sooner** when you open the overview or leave it.

## Installing

Give the release a few minutes before you update: until its GitHub action has attached the built
files, the Marketplace / HACS can install a file that is not the card. After updating, reload the
browser (`Ctrl+Shift+R`).
