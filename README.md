# Midnight Drive 3D

A high-octane 3D night racing game built with Three.js. Race through neon-lit city streets and peaceful countryside roads, dodge traffic, collect coins, and push your limits!

### Live Demo: [midnightdrive.vercel.app](https://midnightdrive.vercel.app)

## Features

- **3D Night Racing** - Immersive nighttime driving with dynamic headlights and moonlit skies
- **Dynamic Weather** - Clear night, fog, rain, snow, and thunderstorm with lightning
- **Dual Environments** - City streets and countryside highways with smooth tunnel transitions
- **6 Unique Cars** - Street Runner, Thunder GT, Phantom X, Iron Bull, Neon Flash, Vintage Ace
- **Upgrade System** - Engine, Turbo, Nitro Tank, Nitro Recharge, Lucky Driver, Race Master
- **Mission System** - 8 missions with coin rewards
- **Drift & Combo** - Handbrake drifting with score multipliers
- **Shield Powerups** - Collectible shields for temporary invincibility
- **Road Obstacles** - Potholes, speed bumps, and road cones
- **Dynamic Music** - Procedural soundtrack that intensifies with speed
- **Full Sound FX** - Engine, nitro, crash, rain, thunder, brake screech sounds
- **Mobile Support** - Touch controls, fullscreen, landscape mode with responsive UI
- **Leaderboard** - Local high score tracking

## Controls

### Desktop

| Key | Action |
|-----|--------|
| W / ↑ | Accelerate |
| S / ↓ | Brake |
| A / ← | Steer Left |
| D / → | Steer Right |
| SPACE | Handbrake / Drift |
| SHIFT + W | Nitro Boost |
| V | Toggle Camera (1st/3rd Person) |
| ESC | Pause |

### Mobile

| Button | Action |
|--------|--------|
| ◀ ▶ | Steer Left / Right |
| ▶ (Gas) | Accelerate |
| 🛑 (Brake) | Brake |
| 🔥 (Nitro) | Nitro Boost (auto-accelerates) |

## Tech Stack

- **Three.js** (r128) - 3D rendering
- **Web Audio API** - Procedural sound effects and music
- **Vanilla JS** - Zero dependencies, pure performance
- **CSS3** - Responsive UI with glassmorphism, `clamp()` + `vmin` based scaling

## Responsive Design

All UI elements scale dynamically using CSS `clamp()` with `vmin` units:

| Element | Desktop | Landscape Mobile |
|---------|---------|-----------------|
| Menu Buttons | 0.85em | 0.5-1em |
| Speedometer | 180px gauge | 80-160px gauge |
| HUD Panels | 1em | 0.7-1.5em |
| Steer Buttons | 72px | 48-80px |
| Pedals | 60x44px | 42x72px |

## License

MIT
