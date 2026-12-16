<div align="center">

<img src="assets/hero.png" alt="Abhi Mart Market Tycoon Banner" width="100%" />

# 🛒 Abhi Mart • Market Tycoon

**A vibrant 3D browser supermarket tycoon game built with Three.js & Web Audio.**  
Stock shelves, serve shoppers, hire staff and expand from one apple stand to 10 markets with 60 shops.

[![Play Live](https://img.shields.io/badge/▶%20Play%20Live-Abhi%20Mart-20ad51?style=for-the-badge&logo=googlechrome&logoColor=white)](https://abhitechdev.github.io/abhi-mart/)
[![Built With](https://img.shields.io/badge/Built%20With-Three.js%20%7C%20WebGL%202-049EF4?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![AI Powered](https://img.shields.io/badge/Crafted%20With-GPT--6%20%E2%80%A2%20Astra%206-7c3aed?style=for-the-badge)](https://github.com/Abhitechdev/abhi-mart)
[![Copyright](https://img.shields.io/badge/Copyright-%C2%A9%202026%20Abhishek-ff8224?style=for-the-badge)](#-author--copyright)

### 🎮 [Play Now at abhitechdev.github.io/abhi-mart](https://abhitechdev.github.io/abhi-mart/)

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
- 🗺️ **Ten markets** — Travel from Brookside, Palm Bay and Maple Hill to Frost Peak, Sunstone, Petal Park, Coral Keys, Metro Glow, Hayfield and Star Harbor. Each market keeps its own stock, staff, progress and earnings. Time advances in the active store only.
- 🥤 **Street shops** — After opening the second department, use Shops to buy Juice. Open the third department and Juice to unlock Gelato. Each street sale draws from the first or second shelf. Complete all 10 markets with four departments, two street shops and both workers per location to unlock endless mode.
- ⭐ **Missions** — Each of 30 stars permanently raises local sale prices by 5%. Start a 60-second express order from Missions. Earn two bonus diamonds for the first completed order at the daily featured market. Daily rewards reset at midnight UTC.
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
| **Shops / Missions** | Open street shops, track local stars and start express orders |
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
| **Hosting** | GitHub Pages ([abhitechdev.github.io/abhi-mart](https://abhitechdev.github.io/abhi-mart/)) |

---

## 📁 Repository Structure

```text
.
├── index.html                  # Standalone playable HTML5 build (served on GitHub Pages)
├── Abhi-Mart-CrazyGames/
│   └── index.html              # Expanded HTML5 build copy
├── Abhi-Mart-CrazyGames.zip    # Upload-ready CrazyGames HTML5 archive
├── Portal/Abhi-Mart/           # Covers, gameplay previews and English listing text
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

Rebuild `index.html`, `Abhi-Mart-CrazyGames/index.html`, and `Abhi-Mart-CrazyGames.zip`:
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
node .tools/qa.cjs empire         # Ten markets, street shops, missions, previous saves and victory
node .tools/empire-test.cjs       # All 30 stars, new products, timers and saved games
node .tools/campaign-test.cjs     # From $60 to all markets with earned cash and level rewards
node .tools/qa.cjs pads           # Click all 50 pads and open 20 street shops in the ZIP
node .tools/qa.cjs menus          # Full tutorial, early saves, reset, trophy, exit and replay
node .tools/play.cjs edge         # Repeat the SDK test in Microsoft Edge
node .tools/qa.cjs mobile         # Touch drag, D-pad & responsive HUD checks
```

---

## 👨‍💻 Author & Copyright

Built by **Abhishek** ([@Abhitechdev](https://github.com/Abhitechdev)) using **GPT-6** and **Astra 6**.

```text
Copyright © 2026 Abhishek (@Abhitechdev). All rights reserved.
```

> Original game code, 3D scenes, UI, procedural audio, and repository assets are copyright © 2026 **Abhishek**. Bundled third-party dependencies ([Three.js](https://threejs.org/) — MIT License, [@fontsource/fredoka](https://fontsource.org/fonts/fredoka) — SIL Open Font License) remain subject to their respective licenses embedded in the built output.
