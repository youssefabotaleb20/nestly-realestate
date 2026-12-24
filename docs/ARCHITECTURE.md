# Nestly architecture

Nestly is a static front-end demo. It shows 3D, motion and interface work on Youssef's portfolio, and there is no live data behind it.

## Components

| Part | What it does |
| --- | --- |
| `src/data/homes.json` | The six homes: price, compass bearing, and a floor plan as rectangles in metres |
| `src/data/agents.js` | The four invented agents |
| `src/lib/plan.js` | Turns a floor plan into walls, doors, windows and floor area, and records which way each room's glass faces |
| `src/lib/sun.js` | Sun position over Cairo, which rooms are in the sun at a given time, and the sky colour |
| `src/lib/light.js` | The shared time of day. Sets the page's colours and tells the models to redraw |
| `src/lib/words.js` | Price, direction and search text |
| `src/model/engine.js` | Builds the homes in three.js and draws them |
| `src/model/furniture.js` | Places furniture and trees by room type, against the wall with the fewest openings |
| `components/Model.jsx` | One model on the page: loads the engine, redraws, and turns by drag or arrow keys |
| `components/SunArc.jsx`, `TimeBar.jsx`, `PlayDay.jsx` | The controls for the time of day |
| `components/Hero.jsx`, `Listings.jsx`, `HomeCard.jsx`, `Agents.jsx`, `Footer.jsx` | The page's sections |
| `components/PortfolioNotice.jsx` | Says this is a portfolio project |
| `posters.html` | Development page that renders the still pictures in `src/assets/models/` |
| `api/properties.php` | Optional local endpoint that reads `homes.json`. The live site doesn't use it |

## Data flow

1. `homes.json` goes through `plan.js` once, when the page loads.
2. Moving any time control updates the store in `light.js`. That sets the sky and text colours as CSS variables on the page, and asks each model on screen to redraw.
3. `engine.js` moves the light to the sun's position and draws the home. Written sun times come from the same position and the same windows, so the text and the picture agree.
4. Filters, search and the chosen home are React state in `App.jsx`. Saved homes are in `localStorage` (`nestly-saved`), and whether the notice was seen is in `sessionStorage` (`nestly-notice`). Nothing is sent anywhere.

## Hosting

GitHub Pages, served from the `gh-pages` branch. `npm run deploy` builds with the `/nestly-realestate/` base path and pushes `dist/` to that branch. There's no GitHub Actions workflow, so merging to `main` alone doesn't update the live site.

## Key decisions

- **Models instead of stock photos.** The photos were unrelated houses linked from another site. Models built from the plan match each home's rooms and direction, and need no outside service.
- **Light is the idea.** Which way a flat faces matters to buyers in Cairo, where the north side ("bahari") is prized, and listings rarely show it.
- **Hidden ceilings.** Walls are cut at 1.55 m so you can see in. The rest of each wall and the ceiling are invisible but still cast shadows, so sun only enters through the windows.
- **One WebGL context.** Every model is drawn off-screen by one renderer and copied to a normal canvas. Browsers limit how many WebGL contexts a page can have, and a second one would hold every home twice.
- **Draws only when something changes.** There is no permanent animation loop, which saves battery.
- **three.js loads after the page.** It is the largest file, so it is split out and still pictures show first. Without WebGL the pictures stay and everything else works.
- **An equinox day, with no neighbours.** One fixed day keeps the times easy to compare. Neighbouring buildings and trees are ignored, and the footer says so.
- **No made-up ratings, reviews or faces for agents.** They would be false claims about people, even in a demo.
- **The notice shows once per browser session.** The footer always carries it and can open it again.
- **Reduced motion** skips the opening sweep and the building animation. "Play the day" still runs, because it only starts when asked.

## Links

- Live demo: https://youssefabotaleb20.github.io/nestly-realestate/
- Portfolio: https://youssefabotaleb20.github.io/Portfolio/
