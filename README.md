# Sunny Mart • Market Tycoon

A 3D browser supermarket tycoon game built with [Three.js](https://threejs.org/) and Web Audio, packaged as a self-contained HTML5 build for CrazyGames.

Stock colorful produce stands, serve a growing crowd of shoppers, hire staff, fulfill delivery van orders for diamonds, and expand across three distinct store branches.

---

## Features

- **3D Supermarket Gameplay** — Carry produce crates from the back wall to matching display stands, speed up checkout at the register, and collect cash from the mat.
- **Four Departments & Staff** — Start with apples, unlock **Bananas**, **Dairy**, and **Bakery**, and hire a **Cashier** and **Stocker** to automate the floor.
- **Delivery Van & Diamonds** — A delivery van brings **Oranges**, **Grapes**, and **Watermelon** to the side stand every 30 seconds of play. Sell 6 van items for a diamond.
- **VIP Shoppers & Rush Hour** — Serve crowned VIP shoppers (3 items, 5× price, +2 diamonds) and activate **2× Rush** (free every 5 minutes, automatically on every 5th level, or early for 3 diamonds).
- **Three Store Locations** — Expand from **Brookside** to **Palm Bay** and **Maple Hill**, each with its own layout and persistent inventory, staff, and earnings.
- **Self-Contained Build** — Bundles Three.js, an embedded Fredoka font, SVG icons, synthesized Web Audio music/SFX, and CrazyGames SDK v3 integration (with `localStorage` fallback locally) into a single `index.html`.
- **Responsive Controls** — Works in both landscape and portrait orientations with mouse, keyboard (`WASD` / Arrow keys, `P` to pause), and touch controls.

---

## Controls

| Input | Action |
| --- | --- |
| Click / Tap / Drag | Move to destination or steer |
| `W` `A` `S` `D` or Arrow keys | Move shopkeeper |
| `P` (or Pause button) | Pause / Resume |
| Stand on green `+` pads | Unlock departments or hire staff |
| Tap Van / Side Stand / Diamond counter | Check next delivery & diamond progress |
| Map / Clipboard / Upgrades buttons | Switch branches, view objectives, buy upgrades |

---

## Repository Structure

```text
.
├── index.html                  # Standalone playable HTML5 build
├── Sunny-Mart-CrazyGames/
│   └── index.html              # Expanded CrazyGames submission copy
├── Sunny-Mart-CrazyGames.zip   # Upload-ready HTML5 archive (contains index.html)
├── submission/
│   ├── Listing.md              # CrazyGames store listing copy & portal notes
│   ├── landscape.jpg           # Store cover (landscape)
│   ├── portrait.jpg            # Store cover (portrait)
│   ├── square.jpg              # Store cover (square)
│   ├── landscape.mp4           # 16s gameplay preview (landscape)
│   └── portrait.mp4            # 16s gameplay preview (portrait)
└── .tools/
    ├── game.js                 # UI, input, rendering loop, CrazyGames SDK integration
    ├── sim.js                  # Game simulation, pathfinding, economy, quests
    ├── art.js                  # Three.js procedural 3D meshes, layouts, animations
    ├── sound.js                # Procedural Web Audio API music & SFX engine
    ├── save.js                 # Save serialization, validation, and backup recovery
    ├── page.html               # HTML template for the single-file bundle
    ├── build.cjs               # esbuild + fflate single-file & ZIP packager
    ├── sim-test.cjs            # Headless simulation & multi-hour economy regression tests
    ├── check.cjs               # Playwright smoke test (desktop & mobile viewports)
    ├── play.cjs                # End-to-end gameplay test with simulated CrazyGames SDK
    ├── qa.cjs                  # Targeted QA suites (van, branches, mobile, audio, boosts)
    ├── cover.js / media.cjs / record.js  # Cover art & preview capture utilities
    └── package.json            # Pinned dev/build dependencies
```

---

## Playing Locally

Open [`index.html`](index.html) directly in a modern browser with **WebGL 2** enabled (or serve the root folder with any static HTTP server). Progress saves locally when outside the CrazyGames portal.

---

## Development & Verification

### Prerequisites

- **Node.js** (18+ recommended)
- **Google Chrome** (required for Playwright-based browser checks)

Install the pinned dependencies in `.tools/`:

```bash
npm ci --prefix .tools
```

### Build

Bundles `.tools/game.js` with `esbuild`, embeds the font and licenses into `.tools/page.html`, and outputs `index.html`, `Sunny-Mart-CrazyGames/index.html`, and `Sunny-Mart-CrazyGames.zip`:

```bash
node .tools/build.cjs
```

### Tests & QA

```bash
# Headless simulation & economy regression tests
node .tools/sim-test.cjs

# Browser smoke test (desktop + mobile + reload persistence)
node .tools/check.cjs

# End-to-end gameplay test with mocked CrazyGames SDK
node .tools/play.cjs

# Targeted QA suites
node .tools/qa.cjs
node .tools/qa.cjs van
node .tools/qa.cjs branches
node .tools/qa.cjs mobile
```

---

## CrazyGames Submission Notes

- Upload `Sunny-Mart-CrazyGames.zip` as the HTML5 build (`index.html` sits at the archive root).
- Store listing metadata, cover images, and preview videos are located in [`submission/`](submission/Listing.md).
- This build is the ad-free **Basic Launch** (`FULL_LAUNCH = false` in `.tools/game.js`), using the CrazyGames SDK Data Module for cloud saves.
