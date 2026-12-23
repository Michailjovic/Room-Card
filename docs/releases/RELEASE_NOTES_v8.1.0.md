# v8.1.0 — the weather in your window

## New

- **Weather window.** Room Card can now draw the sky in the window of your photo: the sun and the
  moon, clouds that move with the wind, fog, rain, downpour, snow, hail and thunderstorms with
  lightning. In the studio choose **+ Add → Weather window** and draw it over the window — or click
  the blind that is already there. In YAML it is an embedded card:

  ```yaml
  elements:
    - id: window
      top: "21%"
      left: "40.6%"
      width: "17.3%"
      height: "35.6%"
      visible: { entity: cover.bedroom_blind, state_not: closed }
      card:
        type: custom:room-weather-window
        entity: weather.home
  ```

  It is made for phones and wall tablets: the sky is painted once and then only moved by the graphics
  chip, so scrolling and swiping stay smooth. Behind a closed blind, or in a room you are not in, it
  rests.
- **A photo that follows the daylight.** A filter can now blend between night and day by the sun, the
  clouds and the position of the blind, so the room is as bright as the sky in its window:

  ```yaml
  filter_conditions:
    - condition: { entity: light.bedroom, state: "on" }
      filter: brightness(2.6)
    - daylight: weather.home
      cover: cover.bedroom_blind
      night: brightness(0.6) sepia(0.3)
      day: brightness(1.7) sepia(0.12)
  ```

Your existing configuration does not change.

## Installing

Give the release a few minutes before you update: until its GitHub action has attached the built
files, the Marketplace / HACS can install a file that is not the card. After updating, reload the
browser (`Ctrl+Shift+R`).
