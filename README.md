# Dragon Cave

A 2D subterranean fantasy stealth adventure built with **HTML**, **CSS**, and **JavaScript** (HTML5 Canvas 2D + Web Audio API).  
Slip through five shadowed caverns, gather every stolen relic to unseal the **Runic Gate**, and escape without awakening—or falling to—the ancient Wyrm.

---

## Game Objective

In each cavern chamber:
1. **Collect all glowing relics** scattered across the dungeon floor (`+100` to `+400` gold per relic).
2. **Stay quiet around the dragon**: watch the Wyrm's dashed listening ring and **Wyrm Slumber** wake meter.
   - Normal footsteps, bone piles, water puddles, and dashing emit noise rings that wake the dragon.
   - Hold **Sneak** (`Shift` or the on-screen **Sneak** button) to crouch quietly over bone/puddle traps and keep footsteps muffled.
   - When the dragon stirs with amber eyes (`STIRRING`), stay still or sneak quietly until it settles back to sleep.
   - If the dragon wakes (`AWAKE!`), hide behind stone ridges and pillars to block incoming dragonfire bursts until you calm it down or escape.
3. **Reach the Runic Exit Portal**: once all relics in the chamber are collected, step into the unsealed glowing portal to earn a Stealth Gold Bonus (`+200` if Sleeping, `+100` if Stirring) and advance deeper—through Level 5 to claim final victory.

---

## The Five Chambers (Levels 1–5)

Difficulty scales progressively across all five chambers through tighter Wyrm hearing, faster stir cycles, patrolling abyssal sentinels, and faster dragonfire:

| Level | Chamber Name | Relics | Traps | Patrolling Sentinels | Challenge Focus |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **1** | **The Whispering Hollow** | 4 | 4 | 0 | Stealth fundamentals, stone pillars, and silencing bone & puddle traps with Sneak. |
| **2** | **The Crystal Abyss** | 5 | 5 | 2 | Multi-corridor stone walls that block dragonfire, plus patrolling sentinels. |
| **3** | **The Hoard Sanctum** | 5 | 6 | 3 | Guarded treasure vaults close to the Wyrm's claws under tighter stealth range. |
| **4** | **Dragon's Shadow** | 6 | 6 | 4 | Obsidian corridor walls, bridge chokepoints, and traps placed directly beneath key relics. |
| **5** | **Inferno Chamber** | 6 | 7 | 5 | Final volcanic vault against five fast sentinels and the Wyrm's fiercest dragonfire. |

---

## Controls

### Desktop (Keyboard)

| Key | Action |
| :--- | :--- |
| `Arrow Keys` / `WASD` | Move adventurer |
| `Shift` (Hold) | Sneak silently (crouch animation, slower speed, minimal noise) |
| `Space` | Quick Dash burst (with trail, particle effects & short cooldown) |
| `P` / `Esc` | Pause or resume the game (also closes active dialogs) |
| `R` | Open Restart Level confirmation (or retry/restart on end screens) |
| `M` | Toggle Sound ON / OFF |
| `H` | Open / close the How to Play screen from the Main Menu |
| `Enter` | Start game / confirm / advance to next level |

### Mobile & Tablet (Touch Controls)

On touch devices and narrow screens (`<= 860px`), responsive on-screen controls appear automatically with touch-scroll locking enabled during active gameplay:
- **Virtual Joystick (`MOVE`)**: Drag anywhere inside the joystick pad for smooth 360° directional movement; release to snap back to center.
- **Sneak Button (`SNEAK`)**: Tap to toggle Sneak Mode `ON` / `OFF`.
- **Dash Button (`DASH`)**: Tap to trigger Quick Dash with live `READY` / cooldown status.

---

## Key Features

- **Atmospheric Lighting & Visuals**: Lantern vignette lighting, wall torch firelight flicker, glowing floor crystals, floating relic animations, and animated dragon breathing/wakefulness states.
- **Score & Persistent High Score**: Smooth animated score counter, stealth completion bonuses, live HUD Best Score badge, Main Menu Best Score card saved in browser `localStorage`, and a **Clear Best Score** option.
- **Procedural Audio & Adaptive Music**: Cave ambience, sound effects for steps, traps, relic pickups, dash, dragon roars, win/defeat cues, distinct musical themes per level, Music/Sound toggles, and a Master Volume slider.
- **Full Menu & Flow Screens**: Main Menu, illustrated **How to Play** screen, dark translucent **Pause Menu**, **Restart Level** confirmation modal, **Game Over** screen, and confetti-celebrated Level 5 **Victory** screen.

---

## Running the Game with VS Code Live Server

1. Open the **`Dragon-cave`** project folder in **Visual Studio Code** (`File` → `Open Folder...`).
2. Install the **Live Server** extension by Ritwick Dey from the VS Code Extensions marketplace (`Ctrl+Shift+X` → search `Live Server`).
3. Open `index.html` in the editor, then either:
   - Right-click `index.html` and choose **Open with Live Server**, or
   - Click **Go Live** in the bottom-right status bar of VS Code.
4. Your default browser will open the live local server URL (for example, `http://127.0.0.1:5500/index.html`) ready to play.

> **Tip for Mobile Testing:** While Live Server is running on the same Wi-Fi network, visit your computer's local IP address with the Live Server port (e.g., `http://<your-local-ip>:5500/index.html`) from a phone browser to test the virtual joystick and touch buttons.

---

## Technologies Used

- **HTML5**: Semantic HUD, modal overlays, mobile touch-control layout, and `<canvas>` stage (`index.html`).
- **CSS3**: Responsive layout, glassmorphic dark-fantasy styling, keyframe animations, and touch/scroll lock rules (`style.css`).
- **JavaScript (ES6+)**: Game loop, 2D Canvas rendering, swept collision detection, stealth/AI state machine, Web Audio procedural sound & music engine, Pointer Events virtual joystick, and `localStorage` Best Score persistence (`game.js`).

---

## Project Structure

- `index.html` — Game layout, HUD bar, canvas container, modal overlays, and mobile touch controls.
- `style.css` — Visual theme, responsive HUD/modal styles, confetti/card animations, and mobile joystick styling.
- `game.js` — Core game logic, 5 level definitions, physics, dragon AI, rendering, Web Audio synthesizer, input handlers, and `localStorage` high score saving.
- `README.md` — Project overview, controls, level guide, and VS Code Live Server setup instructions.
