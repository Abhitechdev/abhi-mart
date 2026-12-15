<div align="center">

<img src="assets/hero.png" alt="Sunny Mart Market Tycoon Banner" width="100%" />

# 🛒 Sunny Mart • Market Tycoon

**A vibrant 3D browser supermarket tycoon game built with Three.js & Web Audio.**  
Stock produce stands, serve waiting shoppers at checkout, hire staff, fulfill delivery van orders, and grow into a three-branch market empire.

[![Play Live](https://img.shields.io/badge/▶%20Play%20Live-Sunny%20Mart-20ad51?style=for-the-badge&logo=googlechrome&logoColor=white)](https://abhitechdev.github.io/sunny-mart/)
[![Built With](https://img.shields.io/badge/Built%20With-Three.js%20%7C%20WebGL%202-049EF4?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![AI Powered](https://img.shields.io/badge/Crafted%20With-GPT--6%20%E2%80%A2%20Astra%206-7c3aed?style=for-the-badge)](https://github.com/Abhitechdev/sunny-mart)
[![Copyright](https://img.shields.io/badge/Copyright-%C2%A9%202026%20Abhishek-ff8224?style=for-the-badge)](#-author--copyright)

### 🎮 [Play Now at abhitechdev.github.io/sunny-mart](https://abhitechdev.github.io/sunny-mart/)

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/brookside.png" alt="Brookside Store" width="100%" />
      <br />
      <sub><b>🏪 Brookside</b> — Stock 4 departments, serve VIPs & collect cash</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/palm-bay.png" alt="Palm Bay Seaside Market" width="100%" />
      <br />
      <sub><b>🌴 Palm Bay</b> — Seaside branch with custom counter layout</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/maple-hill.png" alt="Maple Hill Autumn Market" width="100%" />
      <br />
      <sub><b>🍁 Maple Hill</b> — Autumn orchard store with unique floor plan</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/mobile.png" alt="Mobile Portrait View" width="210" />
      <br />
      <sub><b>📱 Mobile Ready</b> — Responsive portrait & touch controls</sub>
    </td>
  </tr>
</table>

---

## ✨ Features

- 🍎 **Hands-On Floor Management** — Grab produce crates from the back wall, restock display stands, ring up waiting shoppers at checkout, and collect cash stacks from the mat.
- 🧑‍🍳 **Departments & Automated Staff** — Expand from **Apples** to **Bananas**, **Dairy**, and **Bakery**. Hire a **Cashier** (`$150`) to scan waiting customers and a **Stocker** (`$280`) to keep shelves full.
- 🚐 **Delivery Van & Diamonds** — Every 30 seconds of play, the delivery van stocks **Oranges**, **Grapes**, or **Watermelon** on the side stand. Sell 6 van specials for a diamond.
- 👑 **VIP Shoppers & ⚡ 2× Rush Hour** — Crowned VIPs buy 3 items at 5× price and tip 2 diamonds. Trigger **2× Rush** free every 5 minutes, on every 5th level, or early with 3 diamonds.
- 🗺️ **Three Playable Branches** — Expand from **Brookside** to **Palm Bay** and **Maple Hill**, each keeping its own layout, inventory, staff, and earnings.
- 📦 **Zero-Server Single-File Bundle** — Bundles Three.js, embedded Fredoka typography, vector HUD icons, procedural Web Audio music/SFX, and CrazyGames SDK v3 + `localStorage` backup persistence into one self-contained `index.html`.

---

## 🎮 Controls

| Input | Action |
| :--- | :--- |
| 🖱️ **Click / Tap / Drag** | Walk to destination or steer with virtual thumbstick |
| ⌨️ **`W` `A` `S` `D` / Arrow Keys** | Move your shopkeeper |
| 🧾 **Stand at Checkout / Cash Mat** | Scan waiting shoppers & collect cash |
| ➕ **Stand on Green `+` Pads** | Unlock new stands or hire Cashier / Stocker |
| 🚐 **Tap Van / Side Stand / 💎** | View next delivery timer & diamond punch card |
| 🗺️ **Map / 📋 Objectives / ⬆️ Upgrades** | Travel between branches, track goals, upgrade stats |
| ⏸️ **`P` or Pause Button** | Pause / Resume (also auto-mutes & saves) |

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **3D Engine** | [Three.js](https://threejs.org/) (`r170`, WebGL 2, instanced meshes, soft shadows) |
| **Audio** | Procedural Web Audio API synthesizer (adaptive music + SFX buses) |
| **Bundler & Packaging** | `esbuild` + `fflate` → single-file HTML5 & `.zip` |
| **QA & Automation** | Node headless simulation + `playwright-core` (Chrome desktop & mobile) |
| **Hosting** | GitHub Pages ([abhitechdev.github.io/sunny-mart](https://abhitechdev.github.io/sunny-mart/)) |

---

## 📁 Repository Structure

```text
.
├── index.html                  # Standalone playable HTML5 build (served on GitHub Pages)
├── Sunny-Mart-CrazyGames/
│   └── index.html              # Expanded HTML5 build copy
├── Sunny-Mart-CrazyGames.zip   # Upload-ready CrazyGames HTML5 archive
├── assets/                     # README showcase banner & gameplay screenshots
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
    └── package.json            # Pinned dev/build dependencies
```

---

## 🚀 Local Development & Testing

### Prerequisites
- **Node.js** 18+
- **Google Chrome** (for Playwright browser tests)

Install dependencies:
```bash
npm ci --prefix .tools
```

Rebuild `index.html`, `Sunny-Mart-CrazyGames/index.html`, and `Sunny-Mart-CrazyGames.zip`:
```bash
node .tools/build.cjs
```

Run verification suites:
```bash
node .tools/sim-test.cjs          # Headless simulation & economy regression tests
node .tools/check.cjs             # Desktop & mobile viewport smoke test
node .tools/play.cjs              # Full gameplay flow with mocked CrazyGames SDK
node .tools/qa.cjs                # Audio, menus, upgrades, travel, rush hour
node .tools/qa.cjs van            # Delivery van & diamond reward cycle
node .tools/qa.cjs branches       # Save recovery & multi-store progression
node .tools/qa.cjs mobile         # Touch drag, D-pad & responsive HUD checks
```

---

## 👨‍💻 Author & Copyright

Built by **Abhishek** ([@Abhitechdev](https://github.com/Abhitechdev)) using **GPT-6** and **Astra 6**.

```text
Copyright © 2026 Abhishek (@Abhitechdev). All rights reserved.
```

> Original game code, 3D scenes, UI, procedural audio, and repository assets are copyright © 2026 **Abhishek**. Bundled third-party dependencies ([Three.js](https://threejs.org/) — MIT License, [@fontsource/fredoka](https://fontsource.org/fonts/fredoka) — SIL Open Font License) remain subject to their respective licenses embedded in the built output.
