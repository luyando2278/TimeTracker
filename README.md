# Weekly Time Tracker

A small browser-based time tracker written with HTML, CSS, and vanilla JavaScript. It is designed to be easy to read and use as a teaching example.

## Features

- Record work sessions with **Start** and **Stop**.
- Review saved records and the rolling seven-day total.
- Undo the most recently added record.
- Export records as a CSV file for spreadsheet applications.
- Use the app offline after it has loaded successfully once.
- Install it from a supported browser's menu to use it as a PWA.

## Run locally

The service worker requires a secure context, so serve the files over `localhost` or HTTPS rather than opening the HTML file directly.

From the project directory, start a local server:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000/TimeTracker.html>.

## Install

Open the page in a browser that supports PWA installation. Use the browser's **Install app** or **Add to Home Screen** option. On iOS, open the page in Safari, tap **Share**, and select **Add to Home Screen**.

## Data and privacy

Time records are stored in the browser's local storage on the current device and browser profile. They are not uploaded or synchronized. Clearing that browser's site data will remove the saved records. Export a CSV backup if you need to keep a copy elsewhere.

The weekly total is calculated from start/stop pairs that overlap the most recent seven-day period.

## Project files

- `TimeTracker.html` — page structure and controls.
- `styles.css` — page layout, colors, and responsive styles.
- `app.js` — tracking logic, local storage, totals, and CSV export.
- `manifest.json` — PWA metadata.
- `sw.js` — offline asset caching.
- `icon.svg` — app icon.
- `apple-touch-icon.png` — 180 × 180 icon for iOS Home Screen shortcuts.

## Teaching guide

The code is split by responsibility so students can explore one web technology at a time:

1. Start with the semantic page structure and button IDs in `TimeTracker.html`.
2. Change colors and layout rules in `styles.css`.
3. Follow the event listeners and helper functions in `app.js`.
4. Inspect the browser's developer tools to view saved records in local storage.
5. Edit `manifest.json` and `sw.js` to study PWA metadata and offline caching.

## License

The app identifies its license as **GNU GPL-3.0-or-later**. Include the complete GPL-3.0-or-later license text in a root-level `LICENSE` file when publishing the repository.
