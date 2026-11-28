# v7.8.0 — cleaning through AnyVac, and without it

- **AnyVac decides who cleans.** The cleaning panel sends AnyVac only the rooms and the mode; the
  vacuums come from their roles in AnyVac (set them in AnyVac 1.66: the integration's options →
  *Vacuum roles*). A dry and wet clean of the bedroom goes to a vacuum for the dry pass and a mopping
  vacuum for the wet one.
- **AnyVac's plan before you start:** who vacuums and who mops which room, about how long, when it
  is done — and which room no vacuum can take. Each vacuum shows its role.
- **The running job:** passes done, when it ends, each vacuum's room and what is next, blocked
  rooms, warnings; **Stop the cleaning**. Rooms you queue while it runs **join the job** (*Add n
  rooms*, or hold a room on the plan) instead of replacing it.
- **Open AnyVac:** `floorplan.clean_dashboard: /dashboard-various/vacuum` puts a link to the
  vacuums' dashboard in the panel's header.
- **Cleaning without AnyVac:** list plain `vacuum.*` entities in `floorplan.vacuums` and a room
  cleans by its Home Assistant area (`vacuum.clean_area`) — its new `area` key, or the area of its
  name or of its card room's `area_match`. The panel has start / pause / dock per vacuum and its
  battery. Map the vacuum's segments to areas in Home Assistant first.
- **Studio:** *Cleaning* group on a plan room (area, AnyVac room), *Vacuums dashboard* on the page,
  plain vacuums in the Vacuums panel.

Your configuration does not change. With AnyVac, update AnyVac to 1.66 and set the roles; until then
AnyVac plans as before. Details: docs/FLOORPLAN.md#cleaning-through-anyvac.
