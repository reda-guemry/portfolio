# Portfolio

Static portfolio site for Reda Guemry. Built with plain HTML, Tailwind (CDN) and vanilla JavaScript — no build step required.

## Project structure

```
protfolio/
├── index.html                 # Page markup and script/style imports
├── assets/
│   ├── css/
│   │   └── style.css          # Project-specific styles (Tailwind is loaded from CDN)
│   ├── js/
│   │   ├── app.js             # Renders data into the page + all motion/interactions
│   │   ├── data.js            # All portfolio content (edit this to update the site)
│   │   ├── icons.js           # Brand icon paths (simple-icons)
│   │   └── theme.js           # Light / dark / system toggle, saved in localStorage
│   ├── education/             # School logos referenced in data.js
│   ├── experience/            # Company logos and screenshots referenced in data.js
│   └── projects/              # Project preview images referenced in data.js
├── .gitignore
└── inspire/                   # Local source data (me.json), git-ignored, not shipped
```

## How it works

- `index.html` loads the styles, then `theme.js`, `icons.js`, `data.js`, and `app.js` in that order.
- `data.js` exposes content on `window.PORTFOLIO`; `icons.js` exposes `window.ICONS`.
- `app.js` reads those globals and renders the sections. There is no framework or bundler.
- The theme button in the nav cycles **light → dark → system** and stores the choice in `localStorage` under `portfolio-theme`. Theme colors are CSS variables in `style.css`, so Tailwind utilities and custom classes flip together.

## Editing content

All content was adapted from `inspire/me.json`. Edit `assets/js/data.js` to change text, projects, experience, skills, links, etc. Image paths in that file point at `assets/projects/`, `assets/experience/` and `assets/education/`; add your image files there when you have them.

## Formatting

```bash
npx prettier --write index.html assets/js/*.js
```
