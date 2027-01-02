// Playwright config for the browser tier: geometry (tests/e2e.spec.js), the studio
// (tests/studio.spec.js), the floor plan page (tests/floorplan.spec.js, v6.47.0) and the paths
// between pages (tests/switch.spec.js, v8.0.4), the gestures (tests/gestures.spec.js, v8.0.5) and the
// weather window (tests/window.spec.js, v8.1.0), the overview's layout (tests/overview.spec.js, v8.4.0),
// pictures scaled for the upload and unpacked beforehand (tests/pictures.spec.js, v8.17.0), the light strip and the lit surface (tests/lights.spec.js, v8.24.0), the card's own popup (tests/popup.spec.js, v8.25.0), the water heater (tests/heater.spec.js, v8.28.0), the boiler (tests/boiler.spec.js, v8.29.0).
// Chromium only — the target devices (HA kiosk tablets, desktop) are Chromium-based.
'use strict';
const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({
  testMatch:['tests/e2e.spec.js','tests/studio.spec.js','tests/floorplan.spec.js','tests/switch.spec.js','tests/gestures.spec.js','tests/window.spec.js','tests/overview.spec.js','tests/pictures.spec.js','tests/lights.spec.js','tests/popup.spec.js','tests/heater.spec.js','tests/boiler.spec.js','tests/hall.spec.js','tests/kitchen.spec.js','tests/bedroom.spec.js','tests/living.spec.js'],
  timeout:30000,
  retries:1,
  use:{
    browserName:'chromium',
    viewport:{width:1600,height:800},
  },
  reporter:[['list']],
});
