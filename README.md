# Nestly

A property site where every home is a 3D model and you can drag the sun through the day to see which rooms it reaches. It is a **portfolio project**: the homes, prices and agents are invented.

**Live demo:** https://youssefabotaleb20.github.io/nestly-realestate/

Part of [Youssef Abotaleb's portfolio](https://youssefabotaleb20.github.io/Portfolio/).

## What it does

- Six homes, each built in 3D from a floor plan written in metres, with walls, windows, doors and furniture.
- One sun for the whole page. Its path is calculated for Cairo, sunlight only gets in through the windows, and the page changes colour with the sky. After sunset the lamps come on.
- "Play the day" runs from sunrise to night, and the big model turns by dragging or with the arrow keys.
- "Show at the same scale" shrinks the models to their true sizes next to each other.
- Search, sale and rent filters, and saved homes (kept in the browser).
- A notice that this is a portfolio project, once per browser session and always in the footer.

## Stack

React 18, Vite 5, Tailwind CSS 3, three.js, Framer Motion, and Instrument Sans (self-hosted). There is a small optional PHP endpoint for local use.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the build
```

Optional API over the same data: `php -S localhost:8000 -t api/`, then open http://localhost:8000/properties.php.

## Environment variables

None.

## Deploy

`npm run deploy` builds the site and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves. Merging to `main` does not change the live site.

## Change a home

Edit `src/data/homes.json`. Each room is a name, a type and one or more `[x, y, width, depth]` rectangles in metres; `bearing` is the compass direction that the top of the plan points to. Walls, windows, floor area and sun times follow from that. Then run `npm run dev`, open `/posters.html` and save the new still pictures into `src/assets/models/`.

How it fits together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
