# StudyFlow — Personal Study Dashboard

![HTML](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-Responsive-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=333)
![No Build](https://img.shields.io/badge/Build-None-52796F)

A responsive, offline-friendly study planner for organizing tasks, working in focused intervals, and reviewing weekly study progress.

## Overview

StudyFlow brings a simple daily plan, a focus timer, and a seven-day activity chart together in one dashboard. It is designed to help make a manageable next step clear without requiring an account, server, or build process.

Tasks and completed focus sessions are saved in this browser on this device using `localStorage`.

## Features

- Add, complete, filter, and delete study tasks.
- Set a subject, estimated duration, and priority for each task.
- Run a 25-minute focus timer, a 5-minute short break, or a 15-minute long break.
- Pause, resume, and reset the timer.
- Record completed focus sessions and view the last seven days of focus time.
- View task completion, weekly focus time, and consecutive study-day stats.
- Responsive layout for desktop and mobile.
- Keyboard-visible focus, accessible control labels, and reduced-motion support.
- No package installation, account, or backend required.

## How It Works

### Tasks

Tasks are stored locally in the browser. Each task has a title, subject, estimated duration, priority, and completion state. Filters switch between all tasks, tasks to do, and completed tasks.

### Focus Timer

The timer offers three session modes: focus, short break, and long break. Completing a focus session adds it to the weekly chart. Breaks are not counted as study time.

### Weekly Progress

The chart groups completed focus minutes by day for the most recent seven days. The streak counts consecutive days with at least one completed focus session.

## Project Structure

```text
repository/
├── README.md
└── studyflow-dashboard/
    ├── index.html
    ├── styles.css
    ├── app.js
    └── .gitignore
```

## Run Locally

Requires Python 3. In PowerShell, from the project folder:

```powershell
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. Stop the server with **Ctrl+C**.

## Data and Privacy

StudyFlow stores task and focus-session records in this browser's local storage. Data stays on this device and is not sent to a server. Clearing the browser's site data removes the saved StudyFlow data.

## Manual Checks

- Add a task and confirm it appears in the list.
- Refresh and confirm the task is still there.
- Complete a task and try the task filters.
- Start, pause, resume, and reset the timer.
- Complete a focus session to see the weekly total update.

## Author

**Nabeel Mirza** · [@nabeelmirza1105-a11y](https://github.com/nabeelmirza1105-a11y)
