# DevBoard

DevBoard is a lightweight dashboard for tracking project tasks, releases, and test progress. Add and update work items, connect them to releases, and quickly see what is complete, in progress, or needs attention.

DevBoard is deployed on AWS.

## Features

- Dashboard cards summarize task and test status.
- Create, edit, delete, search, and sort tasks.
- Track task links, release, region, work status, test status, test date, and comments.
- Create, edit, and delete releases, with task counts for each release.
- Switch between light and dark themes.
- Store tasks and releases in PostgreSQL through an Express API.

## Screenshots

### Light mode

![DevBoard dashboard in light mode](docs/screenshots/lightmode_1.png)

### Dark mode

![DevBoard dashboard in dark mode](docs/screenshots/darkmode_1.png)

## Built with

DevBoard uses React, Vite, Material UI, and Sass for the interface, with an Express API backed by PostgreSQL.
