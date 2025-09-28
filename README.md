# EcoSteps

EcoSteps is a modern, eco‑friendly website that helps people adopt sustainable habits through daily challenges, eco‑tips, a simple eco calculator, and a supportive community.

## Features
- **Daily Eco‑Challenges**: Track completion, streaks, and earn badges (stored in localStorage).
- **Tips & Guides**: Browse by categories like Zero Waste, Energy Saving, Transport, and Eco Shopping.
- **Eco Calculator**: Get a quick, personalized set of suggestions from basic inputs.
- **Community**: Post eco‑hacks and success stories locally.
- **Marketplace**: Curated items with DIY alternatives.
- **About + Contact**: Mission statement and a simple contact form.

## Tech
- Static site: `index.html`, `assets/styles.css`, `assets/app.js`.
- No backend. Data persists with `localStorage`.

## Run locally
Just open `index.html` in a browser. For best results, serve with a local server (prevents some browsers from restricting localStorage on `file://`). For example:

- Python 3: `python -m http.server 8000`
- Node: `npx serve`

Then navigate to `http://localhost:8000`.

## Customize
- Colors and spacing are defined in `assets/styles.css` under `:root`.
- Update default content (challenges, tips, marketplace) in `assets/app.js` (`defaultData`).

## Accessibility & Performance
- Semantic HTML and landmarks.
- Reduced JS footprint; no frameworks.
- Responsive design and focus rings.

---
© EcoSteps
