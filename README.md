# Shield Runner — G0315
A responsive HTML5 Canvas action game about moving and defending at the same time.

## Play
Open the GitHub Pages site or run locally with a static server. No build step or dependencies are required.

## Controls
- **WASD / Arrow keys:** move.
- **Pointer / touch on arena:** aim the shield.
- **Space / SHIELD touch button:** hold to activate the barrier.
- **P / Pause:** pause the simulation.
- Block incoming hazards with the directional barrier. Avoid direct collisions.

## Levels
1. **Training Deck:** one hazard stream, slower pacing, 45 seconds.
2. **Hazard Storm:** faster hazards arriving in pairs, 55 seconds.

## Features
Canvas-based movement and collision, shield energy and recharge, score/timer HUD, particles, responsive touch controls, pause/restart and win/lose states. The visual treatment uses layered gradients, glow and perspective-inspired effects; gameplay remains 2D as specified.

## Run locally
Open `index.html` in a browser, or use VS Code Live Server.

## Deploy
Repository Settings → Pages → Build and deployment → GitHub Actions. The included workflow publishes the site on pushes to `main`.

## Accessibility
Buttons have text labels, keyboard controls are supported, and the game layout adapts to narrow screens.