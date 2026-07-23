# TaskFlow - Kanban Project Manager

TaskFlow is a self-contained kanban-style project manager built with plain HTML, CSS, and JavaScript. It runs entirely in the browser, stores everything in `localStorage`, and needs no build step, server, or internet connection.

## Features

**Dashboard**
- Welcome message and a rotating motivational quote
- Tasks due today, tasks completed today, total projects, total tasks
- Weekly productivity chart
- Quick-add forms for tasks and projects
- Upcoming deadlines and recent activity feed

**Boards**
- Multiple projects, each with its own kanban board
- Create, rename, and delete projects
- Five columns: Backlog, To Do, In Progress, Review, Completed
- Create, edit, and delete tasks
- Drag and drop tasks between columns
- Task fields: title, description, priority, due date, labels, estimated hours, notes, color, assignee avatar color
- Per-task checklist with automatic completion percentage
- Search, filter (priority, label, status), and sort (recency, alphabetical, priority, due date)
- Per-project statistics: total, completed, in progress, pending, overdue, completion %

**Analytics**
- Tasks created and completed in the last 7 days
- Average completion rate across all tasks
- Bar chart of daily created vs. completed tasks
- Donut chart of tasks by priority
- Bar chart of tasks by project

**Settings**
- Display name
- Compact mode
- Default screen on launch
- Default task priority
- Confirm-before-delete toggle
- Reset all data

**Data**
- Everything (projects, tasks, checklists, settings, filters, board state) is saved to `localStorage` automatically
- Export the entire dataset to a JSON file
- Import a JSON file back in, with validation before it replaces your data

**Other**
- Toast notifications for every meaningful action
- Fully responsive layout; the board scrolls horizontally on narrow screens
- Keyboard-friendly navigation, visible focus states, semantic HTML and ARIA labeling

## Folder structure

```
taskflow/
├── index.html      Markup for all four screens and the modal dialogs
├── style.css       Theme, layout, and responsive rules
├── script.js       Application state, rendering, and all interactivity
└── README.md        This file
```

## Technologies

- HTML5
- CSS3 (custom properties, grid, flexbox, conic-gradient charts)
- Vanilla JavaScript (no frameworks, no build tools, no dependencies)
- Browser `localStorage` for persistence

## How to run

1. Download the project folder.
2. Open `index.html` directly in any modern browser (double-click it, or use "Open File").

No installation, server, or internet connection is required.

## Usage guide

- Use the sidebar (or the menu button on mobile) to move between Dashboard, Boards, Analytics, and Settings.
- On the Boards screen, pick a project tab to view its board, or create a new project with "+ New project."
- Click "+ New task" or any existing task card to open the task editor, where you can fill in details and manage its checklist.
- Drag a task card into another column to change its status; the same can be done by editing the task's "Column" field.
- Use the toolbar above the board to search, filter, and sort the tasks in the current project.
- The search box in the top bar looks across every project and task, then jumps to the matching board.
- Visit Settings to change your name, switch on compact mode, set defaults, or export/import your data as JSON.
- "Reset all data" clears everything in this browser and restores the starter projects.

## Screenshots

*(Add your own screenshots here.)*

**Dashboard** — `screenshot-dashboard.png`

**Board** — `screenshot-board.png`

**Analytics** — `screenshot-analytics.png`

**Settings** — `screenshot-settings.png`

## Future improvements

- Multi-user collaboration with shared boards
- Recurring tasks and reminders
- Custom, user-defined columns per project
- Dark mode theme toggle
- Drag-and-drop reordering of columns and projects
