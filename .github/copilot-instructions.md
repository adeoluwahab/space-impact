**Overview**

This is a small single-page Canvas game (Space Impact). The UI is driven from
the DOM in `index.html` and the rendering/game loop lives in [js/game.js](js/game.js#L1-L40).
Scripts are plain ES5/ES6 script files (not modules) and are loaded in a specific order in
`index.html` — do not reorder scripts without updating the page.

**Architecture (quick map)**

- **Main loop:** `SpaceImpactGame` in [js/game.js](js/game.js#L1-L40) manages state, level flow, and object collections.
- **Entities / classes:** `Player` in [js/player.js](js/player.js#L1-L1), `Enemy`, `Boss`, `Bullet`, `Powerup` (see corresponding files in `js/`).
- **Managers (singletons):** `AudioManager` ([js/audio.js](js/audio.js#L1-L40)), `ControlsManager` ([js/controls.js](js/controls.js#L1-L40)), `StorageManager` ([js/storage.js](js/storage.js#L1-L80)).
- **UI overlays:** Menu/pause/level-complete/GameOver overlays are plain DOM elements in [index.html](index.html) manipulated by the game.
- **Data flow:** ControlsManager -> Player actions -> Game updates -> render to canvas -> DOM updated for HUD via Game.updateUI().

**Project-specific conventions & gotchas**

- Script load order matters: `audio.js`, `storage.js`, then entity files, `controls.js`, and finally `game.js` (see [index.html](index.html)).
- Managers are plain objects (not classes). Follow the existing pattern when adding new managers (static object with init/utility methods).
- `StorageManager` expects a global `window.storage` with `get/set/delete` promises. There is no implementation in this repo — supplying a polyfill (localForage, simple wrapper around localStorage, or platform SDK) is required for persistence to work.
- Canvas size is fixed to 800x400. Many gameplay parameters (player bounds, LEVEL_DURATION, spawn rates) are constants in `game.js` — change them there.
- Player movement is intentionally constrained (x is clamped to ≤200); check `player.update()` and `game.update()` before changing movement logic.
- Audio is procedural via WebAudio in `AudioManager`. AudioManager.init() is called on load; avoid re-initializing the audio context repeatedly.

**Run / Debug workflows**

- Quick local server (recommended): run from project root:

```bash
python -m http.server 8000
# then open http://localhost:8000/
```

- Alternative: use VS Code Live Server or `npx http-server .` on Node.js machines.
- Debugging: open browser DevTools -> Sources -> set breakpoints in the `js/` files loaded by `index.html`. Because scripts are plain files, set breakpoints directly in the listed filenames.

**Examples / patterns to follow**

- To play a sound: call `AudioManager.play("shoot")` (see `Player.shoot()` in [js/player.js](js/player.js#L1-L1)).
- To add a new singleton manager: mirror `ControlsManager` style — expose `init()` and named methods, attach DOM listeners in `init()`.
- To persist game progress, use `StorageManager.saveProgress({ bestLevel, lastPlayed })`. Implement or mock `window.storage` before using in browsers.

**Where to change gameplay parameters**

- Enemy spawn behavior / level tuning: `getLevelConfig()` and constants near top of [js/game.js](js/game.js#L1-L120).
- Player weapons and cooldowns: `player.shoot()` and `weaponTimer` in [js/player.js](js/player.js#L1-L200).

**What I couldn't find / items to confirm**

- No implementation for `window.storage` in this repo. Decide whether to add a polyfill or rely on a host platform API.

If any sections are unclear or you'd like me to expand specific examples (e.g., add a sample `window.storage` polyfill or convert to ES modules), tell me which part to iterate on.
