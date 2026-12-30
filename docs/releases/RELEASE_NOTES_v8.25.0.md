# v8.25.0 — A popup of its own

The card can now open popups by itself. **browser_mod is no longer needed for them.**

```yaml
tap_action:
  action: popup
  title: TV
  content:
    type: vertical-stack
    cards:
      - type: media-control
        entity: media_player.tv
```

- **Made for a finger.** On a phone the popup slides up from the bottom edge, on a tablet or a PC it opens in the middle. Close it with ×, a tap beside it, Escape, the back button, or by pulling its header down on a phone.
- **Remotes work in it.** A swipe over a touchpad, a drag on a slider or a held button never closes the popup, even when the finger ends beside it.
- **It stays open** when the card is drawn anew, the dashboard is saved or the room behind it changes. Home Assistant's own dialogs open above it.
- **Studio:** a new action type *Popup*. The cards in it open in their own editors, as before.

## Moving away from browser_mod
Nothing has to be rewritten: once browser_mod is not installed, your `browser-mod-popup` actions open the new popup. To try it first, change `action: browser-mod-popup` to `action: popup` in one place; the rest stays the same.

Check before you remove browser_mod:
- Other cards and automations of yours may use it too, for example to open a popup on a given tablet. The card's popup opens only where you tap.
- `browser_mod` ids in `by_browser` (a layout or a presence sensor for one device) stop working without it.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
