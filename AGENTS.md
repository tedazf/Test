# Test

Test Project.

## Cursor Cloud specific instructions

Current state of the `main` branch:

- `main` contains only `README.md`. There is no application source, package manifest
  (`package.json`, `requirements.txt`, etc.), dependency lockfile, test suite, or build
  system committed to `main` yet.
- Because there is nothing to install, the environment update/install step is a no-op for
  the current state of `main`. It is written defensively so that if a JavaScript
  (`package.json` + lockfile) or Python (`requirements.txt`) manifest is later added, the
  right install command runs automatically.

Available toolchains in the Cloud VM (already provided by the base image, do not reinstall):

- Node.js `v22` + npm `10` (use `npx serve` or `python3 -m http.server` to serve static files)
- Python `3.12`
- Go `1.22`
- OpenJDK `21`

Running things:

- This repository currently has no runnable application on `main`. Once app code is added,
  document its dev/run/test/build commands here.
- The project appears to be intended as a static web app (see the unmerged
  `claude/create-snake-game-*` feature branch, which contains `index.html` / `style.css`
  / `game.js` with no build step). If/when such static files land on `main`, serve them
  during development with a static file server, e.g.:
  - `python3 -m http.server 8000` (serves the current directory at http://localhost:8000)
  - `npx --yes serve -l 8000 .`
  Static HTML/CSS/JS needs no dependency install or build step; just serve the directory
  and open the page.
