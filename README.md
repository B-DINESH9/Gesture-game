# 🎮 Gesture Rush

A futuristic **hand-tracking arcade game** where you dodge incoming anomalies using real-time hand gestures captured by your webcam. Built with **Three.js**, **MediaPipe Hands**, and **TypeScript**.

> **[▶️ Play Now – Live Demo](https://b-dinesh9.github.io/Gesture-game/)**

![Gesture Rush](https://img.shields.io/badge/Status-Live-brightgreen) ![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue) ![Three.js](https://img.shields.io/badge/Three.js-0.160-orange) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 🖼️ Preview

| Loading Screen | Gameplay | Game Over |
|:-:|:-:|:-:|
| *Initializing Neural Link...* | *Dodge the anomalies!* | *SYSTEM FAILURE* |

---

## ✨ Features

- **🖐️ Hand Tracking** – Control the game using webcam-based real-time hand gestures via MediaPipe
- **🖱️ Mouse Fallback** – No webcam? Play with mouse & keyboard controls
- **🎯 Gesture Controls:**
  - ☝️ **Index Pointing** – Move your orb
  - 🖐️ **Open Palm** – Activate energy shield
  - ✊ **Closed Fist** – Pause the game
- **⚡ Energy System** – Shield drains energy; manage it wisely
- **🌀 Dynamic Difficulty** – Anomalies spawn faster and move quicker as your score climbs
- **🎵 Audio Feedback** – Sound effects for shield activation, scoring, and collisions
- **🌐 3D WebGL Graphics** – Immersive Three.js rendered environment with glowing particles

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| [Three.js](https://threejs.org/) | 3D WebGL rendering |
| [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands.html) | Real-time hand landmark detection |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe game logic |
| [Vite](https://vitejs.dev/) | Dev server & build tool |
| [GitHub Actions](https://github.com/features/actions) | CI/CD auto-deployment to GitHub Pages |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A modern browser with **WebGL** and **WebRTC** (camera) support

### Installation

```bash
# Clone the repository
git clone https://github.com/B-DINESH9/Gesture-game.git
cd Gesture-game

# Install dependencies
npm install

# Start the development server
npm run dev
```

The game will open at `http://localhost:5173/`.

### Build for Production

```bash
npm run build
npm run preview    # preview the production build locally
```

---

## 🎮 How to Play

### With Webcam (Primary Mode)
1. **Grant camera permission** when prompted
2. Use your **index finger** to move the glowing orb
3. **Open your palm** to activate the energy shield and destroy anomalies
4. **Close your fist** to pause the game
5. Dodge anomalies — if one touches your orb, it's **GAME OVER**!

### With Mouse (Fallback Mode)
1. Click **"USE MOUSE CONTROL"** on the loading screen
2. **Move mouse** to control the orb
3. **Click / Spacebar** to activate shield
4. **F key** to pause/unpause

### Scoring
| Action | Points |
|---|---|
| Dodge an anomaly | +10 |
| Destroy with shield | +50 |

---

## 📁 Project Structure

```
Gesture-game/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions → GitHub Pages
├── public/
│   ├── camera_utils/           # MediaPipe Camera Utilities
│   ├── hands/                  # MediaPipe Hands model & WASM files
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/                 # Images & SVGs
│   ├── core/
│   │   ├── AudioManager.ts     # Web Audio API sound effects
│   │   ├── GameEngine.ts       # Main game loop & state machine
│   │   ├── HandTrackingManager.ts  # MediaPipe + mouse input
│   │   ├── PhysicsEngine.ts    # Collision detection & world simulation
│   │   ├── Renderer.ts         # Renderer interface
│   │   ├── ThreeRenderer.ts    # Three.js 3D scene rendering
│   │   └── UIManager.ts        # HUD, screens & DOM management
│   ├── main.ts                 # Entry point
│   └── style.css               # Game styling
├── index.html                  # Main HTML shell
├── package.json
├── requirements.txt            # Dependency reference
├── tsconfig.json
└── vite.config.ts              # Vite config (GitHub Pages base path)
```

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐
│  HandTracking    │────▶│   GameEngine     │
│  Manager         │     │  (State Machine) │
│  (MediaPipe /    │     │                  │
│   Mouse Input)   │     │  LOADING → START │
└─────────────────┘     │  → PLAYING →     │
                        │  PAUSED / OVER   │
                        └───────┬──────────┘
                                │
                    ┌───────────┼───────────┐
                    ▼           ▼           ▼
            ┌──────────┐ ┌──────────┐ ┌──────────┐
            │ Physics  │ │ Three.js │ │  Audio   │
            │ Engine   │ │ Renderer │ │ Manager  │
            │(Collision│ │  (WebGL) │ │(Web Audio│
            │ & World) │ │          │ │   API)   │
            └──────────┘ └──────────┘ └──────────┘
```

---

## 🌐 Deployment

This project auto-deploys to **GitHub Pages** via GitHub Actions on every push to `main`.

**Live URL:** [https://b-dinesh9.github.io/Gesture-game/](https://b-dinesh9.github.io/Gesture-game/)

To deploy your own fork:
1. Go to **Settings → Pages → Source** → select **GitHub Actions**
2. Push to `main` — the workflow builds and deploys automatically

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**B-DINESH9** – [GitHub](https://github.com/B-DINESH9)

---

<p align="center">
  Made with ❤️ and 🖐️ hand gestures
</p>
