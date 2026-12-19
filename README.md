# Bingo Dawn — Kalahari Serum Run

A dawn courier flight game over the Kalahari salt pans. Fly twelve escalating sorties, deliver serum and mail, and decide when the storm wall makes a divert safer than pushing for the strip.

## Play

Open `game/index.html` in a desktop browser. The opening scene begins on final approach. Use the keyboard or drag on the scene to trim pitch and bank. Sound begins after the first interaction.

| Input | Control |
| --- | --- |
| W / S or Shift / Ctrl | Add / reduce throttle |
| Arrow keys | Pitch and bank |
| A / D | Rudder |
| Mouse drag | Pitch and bank |
| F | Flaps |
| G | Landing gear |
| B / Space | Brakes on the ground |
| H | Pilot help card |
| P | Pause |
| M | Mute / restore sound |
| R | Restart the approach |
| C | Season board |

Make a shallow descent, keep the runway centreline under the nose, and aim for a gentle touchdown near 68 knots. The strip is marked by flare pots and a serum ring. Crosswind and a heavy cargo load need rudder and throttle discipline. Fuel, engine heat, and damage carry decisions into each sortie. Divert before the storm closes your strip, or push through with enough fuel to land.

## Season specification

- 12 sorties with increasing crosswind, lower cloud, tighter fuel reserves, and heavy cargo.
- 4 aircraft with distinct speed, lift, tank and load characteristics.
- 18 purchasable refits across range, engine, landing gear, weather, handling and repair.
- 9 route strips, a season logbook, earnings and local career save.
- Missions include serum ring drops, mail landings, storm diversions, night flare-pot approaches and heavy short-strip cargo.
- Seven analog gauges: airspeed, altitude, heading, vertical speed, fuel, engine heat and damage; large ALT / SPD / HDG numbers stay in view.
- Stall buffet, gear warning, overspeed shake, hard touchdown damage, crash state and graded landing debrief.

## Deterministic showcase screens

The screenshots are driven with `?seed=bingo-dawn` and do not rely on the saved career:

- `game/index.html?seed=bingo-dawn` — aircraft on final approach.
- `game/index.html?seed=bingo-dawn&screen=career` — twelve-sortie route chart, hangar, refits and logbook.
- `game/index.html?seed=bingo-dawn&screen=storm` — red bingo fuel and divert-or-push choice at the storm wall.
- `game/index.html?seed=bingo-dawn&screen=landing` — graded touchdown debrief over the strip.

The game uses locally drawn canvas art and synthesized WebAudio. It has no network dependencies or external assets.
