# Abhi Mart release check

The final local checks passed. The tested file is `Abhi-Mart-CrazyGames.zip`. Its only entry is `index.html`, which matched both local HTML copies byte for byte.

SHA-256 of tested ZIP

`74769ECF1AA02C3A653B8A6C566C1F7279C69A758F7C0ABCFDAD30F9A63491AF`

## Tests and results

| Test | Coverage |
|---|---|
| Campaign simulation | Began with $60 and earned the cash for all 10 markets, 60 shops, 20 workers and 24 upgrade ranks. Reached level 157 with 2,097 sales, 31 five-level boosts and 30 mission stars. |
| Browser purchases | Used a funded test save and a fixed animation clock. Alternated mouse and touch between locations, clicked all 50 department and staff pads and purchased all 20 street shops. The last purchase triggered victory. |
| Menus | All six tutorial steps, start, continue, pause, resume, exit, new game, cancel, reset, map, missions, shops, trophy and endless mode passed. Reset tests used isolated browser storage. |
| Progress and rewards | Tested all 24 upgrade prices and limits, express order completion and expiry, retries, daily rollover, VIPs, van rotations, six-sale rewards, spending the last diamonds, free Rush Hour and cooldown. |
| Save handling | Verified early progress, reloading, old three-market saves, backup recovery, damaged data, order timers, daily rewards and completed campaigns. |
| Desktop and touch | Chrome ran the main browser suite. Chrome and Edge passed the simulated SDK checks for gameplay events, audio settings and save restoration. Tested HUD layout at five viewport sizes, touch taps and dragging, and keyboard movement. |

## Fixes verified

The home menu now recognizes early upgrades, inventory and active orders before the first sale. Escape returns from a tutorial or reset confirmation to its originating menu. Opening a menu resets its scroll position.

## Scope

The full campaign used the simulation. Browser tests used both fresh sessions and prepared saves to reach specific states. Level 157 was the end of the test run. Endless mode can continue beyond that point. No physical phone or live CrazyGames Preview was used for this release check.

The reproducible test commands are listed in README.md. This report is separate from the game upload.
