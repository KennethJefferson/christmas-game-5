# Task Instructions: 2D Christmas Tower Defense (`christmas-game-5`)

## Goal & Game Concept

Build a crisp, strategic, fast-paced **2D Christmas Tower Defense** game using multi-file **HTML, CSS, and JavaScript** that runs completely offline without any server, Node runtime, or build step. Anyone should be able to double-click `__solutions/index.html` (`file://`) in a modern desktop browser and play immediately.

This repository is **public** on GitHub and will be shown off live at a Zoom Christmas meetup!

### Core Gameplay Design (2D Festive Tower Defense)
- **Snowy Village Defense Map:**
  - Scenic top-down 2D winter village with a winding cobblestone/snowy lane leading to Santa's glowing Workshop Gate (your base HP / Workshop Cheer hearts), dotted with cozy pine trees, lanterns, snowdrifts, and **clear buildable stone/holly tower pads**.
  - Support at least **2 selectable maps or winding paths** (or one super-crafted multi-bend crossroads map with rich placement choices!).
- **5 Distinct, Upgradable Festive Towers (Levels 1–3) + Sell Refund:**
  1. **Snowball Turret** (fast single-target DPS, crisp knockback/hit sparks)
  2. **Candy-Cane Prism** (continuous/rapid peppermint beam, melts armored targets)
  3. **Hot-Cocoa Cauldron** (splash puddles that slow enemies in an area)
  4. **Ornament Mortar** (long-range lobbed explosive ornaments with AoE shatter)
  5. **Jingle Aura Bell** (boosts attack speed/range of nearby towers + bonus gift-coin drops!)
  - Clicking a build pad opens/highlights clean build options with cost & range preview ring; clicking an existing tower shows its range, Level 2/3 upgrade cost, target priority toggle (`First` / `Strong` / `Close`) or Sell button.
- **Active Hero Ability — Santa's Sleigh Airstrike (`Space` or HUD button):**
  - On a visible cooldown, click anywhere on the path (or press `Space` to target the lead pack) to summon a sweeping 2D Santa Sleigh bombing run dropping explosive gift-parcels across the lane!
- **10 Escalating Waves + Boss + `1x`/`2x` Speed:**
  - Clear **Next Wave** button (with early-call bonus coins!) and **`1x` / `2x` speed toggle (`F`)** so players & Zoom viewers never wait around.
  - Distinct enemy types with crisp readable silhouettes & health bars:
    - *Gingerbread Runners* (fast, low HP)
    - *Clockwork Nutcrackers* (armored, high HP)
    - *Frost Bats / Elf Drones* (swift wave flyers/skimmers)
    - *Splitting Snowmen* (break into 2 mini snowballs on defeat!)
    - *Wave 10 Boss: The Krampus Mech / Grinch Siege Sleigh* (massive HP bar, dramatic defeat celebration!).

## Non-Negotiable Portability & `file://` Rules

All playable game files MUST live under `__solutions/` (`__solutions/index.html`, `__solutions/css/*.css`, `__solutions/js/*.js`).

1. **NO `<script type="module">`!** Use classic `<script defer src="js/..."></script>` tags sharing one clean namespace object on `window` (e.g., `window.HolidayTD = window.HolidayTD || {};`).
2. **NO `fetch()` or `XMLHttpRequest`** to load local files.
3. **NO external CDNs, Google Fonts, external images, or external audio.** Everything must work 100% offline.
4. **Safe `localStorage`:** Wrap all `localStorage` calls in `try { ... } catch (_) {}`.
5. **Web Audio API:** Initialize `AudioContext` on the first user gesture, with Sound (`M`) and Music (`N`) toggles (tower build/upgrade chimes, snowball pops, mortar booms, sleigh bells airstrike, victory/defeat stings + optional festive loop).

## Quality & Polish Bar

- Crisp HiDPI (`window.devicePixelRatio`) responsive HTML5 2D Canvas, `dt` clamping (`Math.min(dt, 0.05)`).
- Juicy visual clarity: projectile trails, AoE rings, slow frost tint, floating coin `+15` popups, tower recoil animations, gentle falling snow.
- Clean Title Screen, Pause (`P`/`Esc`), Restart (`R`), Mute (`M`), Music (`N`), Victory / Defeat summary with stats (waves cleared, gold earned, enemies defeated, best score/rating).

## Repository Layout & Hygiene (Public Repo)

Follow `.fm/PLAYBOOKS.md`.
- **Do NOT edit** `Agents.md`, `CLAUDE.md`, `treehouse.toml`, or `.no-mistakes.yaml`.
- **Keep `.fm/` out of git**; add `__files.codex/__temp/` to `.gitignore` if saving browser verification scripts/screenshots there.
- Update `__workflows/PLAN.md` and append dated decisions under `## Decisions` in `__workflows/route.md`.
- Write clean root docs: `README.md` (title, concept, features, controls, **"How to Play: open `__solutions/index.html` directly — no server required"**), `Useage.md`, and `Changelog.md` (`v1.0.0`).
- Zero secrets, zero local paths (`C:\...`), zero AI co-author trailers.

## Self-Verification & Delivery

1. Run `node --check <file>` on every `.js` file under `__solutions/`.
2. Verify zero `type="module"`, `fetch(`, `XMLHttpRequest`, or external `http://`/`https://` URLs under `__solutions/`, and confirm all `index.html` links resolve.
3. Open `__solutions/index.html` via `file://` in headless Chrome (if available) to verify zero console/page errors, test building/upgrading towers, triggering a wave, triggering Sleigh Airstrike, 2x speed, and save screenshots under `__files.codex/__temp/`.
4. Commit cleanly on branch `fm/christmas-game-5-build` and push to `origin`.
5. Attempt `gh pr create --base master --head fm/christmas-game-5-build --title "..." --body "..."` **at most once** (if GitHub's PR API returns a server error, do NOT retry repeatedly — branch push is enough).
6. Write one final line to `.fm/STATUS.txt`:
   `done <PR-URL-or-NO_PR> <short-commit-hash> <Game Title — one-sentence summary>`
   (or `blocked <reason>`).
