# v8.5.2 — The back arrow goes back

Open a subview on another dashboard from the card (an electricity page, a washing machine's page) and Home
Assistant's back arrow took you to the first view of *that* dashboard. It now takes you back to where you came from,
the same room included when `url_sync` is on.

Nothing changes in the configuration, and the subviews need no `back_path`.

## Installing

After updating, reload the browser (`Ctrl+Shift+R`).
