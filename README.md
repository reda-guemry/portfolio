# Portfolio

Static portfolio site for Ilyas Doughmi. Built with plain HTML, Tailwind (CDN) and vanilla JavaScript — no build step required.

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
│   │   └── icons.js           # Brand icon paths (simple-icons)
│   ├── dockhosting-mark.png   # Logo used in the featured build + contact section
│   ├── education/             # School logos referenced in data.js
│   ├── experience/            # Company logos and screenshots referenced in data.js
│   └── projects/              # Project preview images referenced in data.js
├── .prettierrc.json           # Shared code-formatting rules
├── .gitignore
└── inspire/                   # Local reference material (git-ignored, not shipped)
```

## How it works

- `index.html` loads the styles, then `icons.js`, `data.js`, and `app.js` in that order.
- `data.js` exposes content on `window.PORTFOLIO`; `icons.js` exposes `window.ICONS`.
- `app.js` reads those globals and renders the sections. There is no framework or bundler.

## Editing content

Edit `assets/js/data.js` to change text, projects, experience, skills, links, etc. Image paths in that file point at `assets/projects/`, `assets/experience/`, `assets/education/` and `assets/dockhosting-mark.png`; add your image files there when you have them.

## Formatting

```bash
npx prettier --write index.html assets/js/*.js
```
