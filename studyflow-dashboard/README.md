# StudyFlow — Personal Study Dashboard

**StudyFlow** is a responsive, offline-friendly study planner for turning a large to-do list into a calmer daily routine. It combines task tracking, a Pomodoro-style focus timer, and a seven-day study summary in one lightweight dashboard.

## Features

- Add, complete, filter, and delete study tasks.
- Choose a subject, estimated task duration, and priority.
- Run 25-minute focus sessions, 5-minute breaks, and 15-minute long breaks.
- Record completed focus sessions and view your last seven days of focus time.
- Track task completion and consecutive days with a completed focus session.
- Persist tasks and sessions in browser `localStorage`; no account or server required.
- Responsive layout, keyboard-accessible controls, reduced-motion support, and no third-party runtime dependencies.

## Run locally

Requires Python 3 or any static file server. From this folder:

```powershell
python -m http.server 8000
```

Open <http://localhost:8000> in a browser. Stop the local server with `Ctrl+C`.

You can also open `index.html` directly, but the local server is the more reliable option.

## Data and privacy

StudyFlow saves task and focus-session records in this browser only. Clearing this site's browser storage removes that data. No information is sent to a server.

## Project files

- `index.html` — semantic page structure and task dialog.
- `styles.css` — responsive visual design and component states.
- `app.js` — task state, local persistence, timer, chart, and interactions.

## Author

**Nabeel Mirza** · [@nabeelmirza1105-a11y](https://github.com/nabeelmirza1105-a11y)
