# DevBoard

DevBoard is a lightweight dashboard for tracking project tasks, releases, and test progress. Add and update work items, connect them to releases, and quickly see what is complete, in progress, or needs attention.

## Features

- Dashboard cards summarize task and test status.
- Create, edit, delete, search, and sort tasks.
- Track task links, release, region, work status, test status, test date, and comments.
- Create, edit, and delete releases, with task counts for each release.
- Switch between light and dark themes.
- Store data locally in JSON files through a small Express API.

## Screenshots

### Light mode

![DevBoard dashboard in light mode](docs/screenshots/lightmode_1.png)

### Dark mode

![DevBoard dashboard in dark mode](docs/screenshots/darkmode_1.png)

## Tech stack

- React
- Vite
- Material UI
- Sass
- Node.js and Express

## Getting started

Install dependencies:

```bash
npm install
```

Start the API and frontend together:

```bash
npm run serve
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173).

The API runs at `http://localhost:4000`. The frontend expects it there for task and release data.

## Data storage

The API reads and writes task and release data in `server/data/tasks.json` and `server/data/releases.json`. Changes made in the app are saved to these files. Back them up if you want to preserve your local data when resetting or replacing the sample data.

## License

No license has been specified yet.
