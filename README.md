# Weekly Time Tracker

A lightweight browser-based time tracker for recording start and stop times, reviewing the total time recorded in the last seven days, and exporting records to CSV.

## Features

- Record work sessions with **Start** and **Stop**.
- Review saved records and the rolling seven-day total.
- Undo the most recently added record.
- Export records as a CSV file for spreadsheet applications.
- Use the app offline after it has loaded successfully once.
- Install it from a supported browser's menu to use it as a PWA.
## Test Run
You can access this URL to see how it works
<https://luyando2278.github.io/TimeTracker/TimeTracker.html>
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

- `TimeTracker.html` — app interface and tracking logic.
- `manifest.json` — PWA metadata.
- `sw.js` — offline asset caching.
- `icon.svg` — app icon.

## License

The app identifies its license as **GNU GPL-3.0-or-later**. Include the complete GPL-3.0-or-later license text in a root-level `LICENSE` file when publishing the repository.
