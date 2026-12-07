# NORTH — Personal OS

A private, local-first personal workspace that runs entirely in your browser. Tasks, projects, academics, focus sessions, habits, journal, goals, and a knowledge library, in one dark charcoal-and-sage interface.

No subscription, no database, no telemetry. Your records are stored in your own browser, on your own machine.

Run it locally and it opens straight away, offline. [Deploy it](DEPLOY.md) and you sign in with an emailed code — then the same workspace follows you across every device you sign in on.

## Run it

NORTH is static HTML, CSS, and JavaScript. It needs a local web server only because browsers restrict what a page opened straight from disk is allowed to do — nothing is sent anywhere, and the server binds to `127.0.0.1`, so it is reachable only from your computer.

### Windows

1. Download or clone this repository.
2. Double-click **`Run NORTH.bat`**.
3. Your browser opens at `http://127.0.0.1:8765`. If it does not, open that address yourself.
4. Keep the small terminal window open while you work. Close it, or press `Ctrl + C`, to stop.

### macOS / Linux

```bash
git clone <this repository>
cd north-personal-os
chmod +x run-north.sh     # once
./run-north.sh
```

### Any platform, by hand

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8765`. Any other static server works too — `npx serve`, `php -S 127.0.0.1:8765`, or the "Live Server" extension in VS Code.

### On the web

See **[DEPLOY.md](DEPLOY.md)** for deploying to Vercel, including the sign-in setup.

Requires Python 3 (the launcher scripts try `py`, `python`, and `python3` in turn) or any equivalent static file server. Set `NORTH_PORT` before running `run-north.sh` to use a different port.

## What is in it

| Screen | What it does |
| --- | --- |
| **Home** | Daily scoreboard, focus timer, your three priorities, upcoming schedule, mini calendar, quick actions, project and goal progress, habits, weekly focus chart, recent activity |
| **Tasks** | Searchable list with status filters, due dates, times, priorities, categories, and project links |
| **Capture Inbox** | Ideas, notes, reminders, and distraction logs collected through Quick Capture; filter, search, edit, delete |
| **Projects** | Drag-and-drop Kanban board across To do / In progress / Done, with per-project filtering |
| **Project workspace** | Description, links, milestones, linked tasks, and project notes |
| **Academics** | Academic calendar, subjects, exams, assignments, grades, and topic mastery |
| **Focus Studio** | Pomodoro presets, custom durations, stopwatch, breaks, task-linked sessions, session history, generated ambient noise, distraction logging |
| **Habits** | Daily check-ins, routine / achieved / statistics views, monthly calendar, consistency summary |
| **Journal** | Dated entries with autosave, search, tags, and morning/evening reflection templates |
| **Goals** | Categories, target dates, milestones, progress rings |
| **Knowledge Library** | Searchable notes, concepts, resources, and tags |
| **Weekly Review & Analytics** | Summaries and charts derived from what you actually recorded |

Across every screen there is a floating navigation bar, global search, and quick capture.

### Keyboard

| Shortcut | Action |
| --- | --- |
| `Ctrl` / `Cmd` + `K` | Focus global search |
| `Ctrl` / `Cmd` + `Shift` + `K` | Quick capture |
| `Esc` | Close the open dialog or search results |

The first run creates a small starter workspace so the dashboards are not empty. Replace or delete those examples as you add your own.

## One account, every device

Deploy NORTH and sign in with the same address on your laptop and your phone, and both show **the same workspace**. There is no password — you get a six-digit code by email. See [DEPLOY.md](DEPLOY.md) for the setup.

Changes push as you make them and pull when a device comes back to the foreground. The circle in the top bar shows the state: filled when up to date, pulsing while syncing, dim when offline. Click it to sync now.

Edits on two devices are **merged, not overwritten**. Add a task on your phone while it is offline, add another on your laptop, and you end up with both. Deletions travel too. The one case where a copy loses is editing the *same record* on both devices before either syncs — the device doing the merge keeps its own version and says so.

**Settings & data → Sign out on this device** ends the session there. Your local records stay put.

Run from a local address (`Run NORTH.bat`, `localhost`, `file://`) and NORTH skips sign-in **and sync** — a private, offline workspace on that machine alone. For one account across devices, open the deployed web address on each.

It is a lock on the app, not encryption: anyone already in your browser profile can read the local copy.

## Your data

Records live in this browser's `localStorage`, under the key `north_personal_os_v1`. On a deployment they are also kept in your own sync store so your devices agree. There is no telemetry, and nobody else's deployment can read your workspace.

- **Settings & data → Export backup** downloads a JSON file of everything.
- **Settings & data → Import backup** restores one. Importing replaces the current workspace, and asks before it does.
- **Reset application data** replaces everything with the starter workspace. It cannot be undone.

Some things worth knowing about browser storage:

- Running locally, it is tied to one browser profile and one address: keep using the same browser and `http://127.0.0.1:8765` to see the same records. On a deployment, signing in is what ties them together instead.
- Clearing site data, using a private window, or switching browser profiles will make your records unreachable.
- **Export backups regularly.** It is the only copy that survives any of the above.

Exported backups contain your personal records, so `.gitignore` deliberately excludes `north-backup-*.json` and `north-raw-*.json` to keep them out of commits.

### Updating an existing install

Replace the files and keep using the same browser and address. The storage key is unchanged, and older workspaces are migrated forward on load — missing fields are filled in rather than discarded. Export a backup first anyway.

If NORTH ever fails to draw a screen, it shows a recovery page instead of a blank one, offering to download your raw stored data before you change anything.

## Project layout

```
index.html     markup shell
app.js         the entire application — state, migrations, rendering, events
styles.css     the full visual system
api/auth.js    serverless sign-in: emails a code, verifies it, issues a session
api/sync.js    serverless workspace sync, with compare-and-set so devices cannot clobber
api/_lib.js    shared session and store helpers
assets/        wallpaper, mark, and icon, bundled so it works offline
vercel.json    headers and caching for the deployed copy
Run NORTH.bat  Windows launcher
run-north.sh   macOS / Linux launcher
```

No build step, no dependencies, no package manager. Edit the files and reload the page.

## Notes

Analytics are derived from what you record in the app. NORTH does not measure attention automatically, and does not claim to. Dates are resolved in your own local timezone. The wallpaper and banner are bundled locally, so the interface needs no internet connection.
