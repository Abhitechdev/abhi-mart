# Sunny Mart

Suggested category • Simulation

Tags • Tycoon, management, idle, shopping, 3D, single player

## Short description

Stock colorful produce stands, serve a crowd of shoppers, and grow your corner shop into a three-store supermarket business.

## Game description

Run the floor at Sunny Mart. Carry crates of apples to your first stand, help at the register and collect the bills on the green cash mat. Reinvest your earnings in bananas, dairy and a bakery. Hire a cashier to keep the line moving and a stocker to refill the stands.

The delivery van brings oranges, grapes and watermelon to the side stand. A new fruit arrives every 30 seconds of play. Sell six van items at checkout for one diamond. Your sales count carries over between deliveries and visits.

Watch the faces above your shoppers. A worried face means a shelf needs refilling. If they wait too long, they'll leave empty-handed. Look for a crown in the crowd. VIPs buy three items, pay five times the regular price and leave two diamonds on the cash mat. Complete an objective for one diamond and serve 30 shoppers in a day for five more.

Start in Brookside, move to a seaside market in Palm Bay and open a hillside shop among the autumn trees at Maple Hill. Each branch has its own layout. Look for the cash mat on the left in Palm Bay.

## Controls

- Click or tap your destination. Drag to steer, or use WASD and the arrow keys.
- Walk up to supplies along the back wall, then bring the boxes to the matching display.
- Wait near the register to speed up checkout. Walk onto the cash mat to collect sales.
- Stand on a green plus pad for a second to purchase the upgrade shown.
- Tap the van, the side stand or the diamond counter to check the next delivery and your reward progress.
- Use the map to switch locations and the clipboard to check objectives.
- Look for the red Me label above your shopkeeper. The Helper restocks shelves and the Cashier scans purchases.
- Press P or use the pause button to pause and resume.

## Developer Portal notes

1. Upload Sunny-Mart-CrazyGames.zip as an HTML5 game. It contains index.html at the root. The files in this folder go into the separate listing fields.
2. Use the landscape, square and portrait JPG covers and both MP4 preview clips. The videos are silent and run for 16 seconds each.
3. Select the CrazyGames SDK Data Module for progress. Enable desktop, keyboard, mouse and touch controls. The camera follows the player in portrait view. Both orientations are supported.
4. In Preview, verify that the SDK initializes, gameplay events follow the pause and upgrade menus, and the platform audio setting mutes sound. Complete a sale and buy a stand, then reload to verify progress. Check on physical mobile devices before submitting.
5. This is the ad-free Basic Launch build. All upgrades and branches use cash. Rush Hour doubles prices for a minute and is free every five minutes of play. Players can also spend three diamonds to start it early. Reaching a multiple of level five grants another minute automatically. Only the active store runs. Other locations keep their inventories, staff and earnings.

## Build and test

Open index.html directly to play with local saves. The browser needs WebGL 2. The 3D engine, font, graphics and synthesized audio are included. The official SDK loads in the portal.

The editable modules and tests are in .tools. From the project root, install the pinned build dependencies with `npm ci --prefix .tools` if necessary and build with `node .tools/build.cjs`. This regenerates index.html, the expanded copy and the upload ZIP. Local regression tests use `node .tools/sim-test.cjs`, `node .tools/check.cjs` and `node .tools/play.cjs`. Browser tests require Chrome. The latter uses a simulated SDK.

Run `node .tools/qa.cjs` to check the packaged buttons, upgrades, audio and boosts. Run `node .tools/qa.cjs van` for the delivery cycle, the zero-diamond balance and saving rewards. Run `node .tools/qa.cjs branches` for damaged saves and store visits and `node .tools/qa.cjs mobile` for emulated touch controls. The game keeps a second save when storage permits. If neither copy can be read and no earlier shop is available, the game starts a new shop.

For a future Full Launch, the rewarded video path is behind FULL_LAUNCH in .tools/game.js. Only enable it for a separately tested release after approval. Rebuild and check completed, unavailable, cancelled and blocked video paths in Preview. A completed rewarded ad grants a minute of Rush Hour. The basic build sends no ad requests.

Official references • [Data module](https://docs.crazygames.com/sdk/data/) · [Ads](https://docs.crazygames.com/requirements/ads/) · [Covers and previews](https://docs.crazygames.com/requirements/game-covers/)
