# Reda Guemry’s portfolio

A static portfolio for a full-stack web and AI developer. It uses HTML, CSS and JavaScript with locally served assets.

## Local preview

Run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000`.

## Content and interactions

- `index.html` contains the introduction, selected projects and case studies, experience, education and contact links.
- `assets/css/style.css` defines the responsive layout, typography, color tokens and reusable components.
- `assets/js/theme.js` handles the system, light and dark theme options. `assets/js/app.js` highlights the current section in the header and lets visitors copy the email address.
- `assets/images/terracotta-study.webp` and `assets/projects/maintora.webp` are generated editorial illustrations.

The browser loads the portfolio directly, so any static host can serve `index.html` and `assets/`.
