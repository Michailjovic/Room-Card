# v8.25.1 — The dock shows what is running

An item of the dock that stands for several devices now shows **the one that is running**: a dishwasher while the dishwasher runs, the bathroom's dehumidifier while that one dries.

- It works for sections with appliances, dehumidifiers, vacuums, and tiles that have a picture.
- The pictures come from the section (`image`, `image_active`), so there is nothing to set up.
- When several run, it is the first one in the section's list.
- When one needs somebody or has finished, its picture stays there next to the dot.
- When all of them rest, the item shows its own picture, as before. An item with only an icon keeps the icon.

## Installing
After updating, reload the browser (`Ctrl+Shift+R`), in the mobile app clear the frontend cache or restart the app.
