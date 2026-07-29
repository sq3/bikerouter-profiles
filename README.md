# BRouter Profiles

Custom [BRouter](https://brouter.de/) routing profiles (`.brf` files) for use with [bikerouter.de](https://bikerouter.de), plus a small web UI that generates tuned profiles from a plain-language questionnaire instead of hand-edited penalty tables.

- `gravel-m11n.brf` — a long-distance gravel profile, hand-tuned, with a `smooth_gravel_mode` toggle for allroad bikes on 35-40mm tires.
- `webui/` — a static site ([live at sq3.github.io/bikerouter-profiles](https://sq3.github.io/bikerouter-profiles/), deployed via GitHub Pages) where you answer three questions (bike tier, paved/offroad mix, hilliness) and get a ready-to-use `.brf` file, or copy it straight into bikerouter.de's own profile editor.

## How this repo is built

This project is built with [Claude Code](https://claude.com/claude-code) using Matt Pocock's agent skills for structured, spec-first development rather than ad-hoc prompting:

- **`grill-with-docs` / `grilling`** — before implementing a non-trivial change, Claude interviews the user question-by-question to pin down the design, instead of guessing. See `docs/adr/` for the trade-offs surfaced this way.
- **`domain-modeling`** — the project's vocabulary (e.g. what "bike tier" or "paved-vs-offroad mix" precisely means) is captured in `CONTEXT.md` as it's defined, so the term is used consistently across code, docs, and future conversations rather than redefined ad hoc each time.
- **ADRs in `docs/adr/`** — architectural decisions that are hard to reverse or the result of a real trade-off (e.g. why the profile generator computes values in JavaScript instead of BRouter's own parameter mechanism) are recorded with their reasoning, not just their outcome.

The result is that the reasoning behind non-obvious choices lives in the repo (`CONTEXT.md`, `docs/adr/`) rather than only in chat history.

## Development

```sh
cd webui
node --test mapping.test.js   # unit tests for the questionnaire -> profile mapping
python3 -m http.server 8934   # serve locally (the page uses ES modules, so file:// won't work)
```

Then open `http://localhost:8934`.
