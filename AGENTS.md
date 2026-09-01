# Test

Test Project.

## Cursor Cloud specific instructions

### Current state of `main`

- `main` contains only `README.md`. There is no application source, package manifest
  (`package.json`, `requirements.txt`, `go.mod`, etc.), dependency lockfile, test suite, or
  build system committed to `main` yet.
- Because there is nothing to install, the environment install step is effectively a no-op
  for the current state of `main`. It is written defensively in `.cursor/install.sh` so that
  if a JavaScript (`package.json` + lockfile), Python (`requirements.txt`), or Go (`go.mod`)
  manifest is later added, the correct install command runs automatically.

### Available toolchains (provided by the base image — do not reinstall)

- Node.js `v22` + npm `10`
- Python `3.12`
- Go `1.22`
- OpenJDK `21`

### Running the app / dev server

- This project is intended as a static web app (see the unmerged `claude/create-snake-game-*`
  feature branch, which contains `index.html` / `style.css` / `game.js` with no build step).
- The Cloud Agent environment starts a static file server automatically (see the
  `static-server` terminal in `.cursor/environment.json`), serving the repository root at
  `http://localhost:8000`.
- To serve the directory manually during development:
  - `python3 -m http.server 8000` (serves the current directory at http://localhost:8000)
  - `npx --yes serve -l 8000 .`
- Static HTML/CSS/JS needs no dependency install or build step; just serve the directory and
  open the page.
- Once real app code with its own dev/run/test/build commands lands on `main`, document those
  commands here.
