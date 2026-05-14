# 🌌 3D Solar System Simulation

A visually stunning, interactive 3D simulation of our solar system built entirely with vanilla web technologies and [Three.js](https://threejs.org/).

## ✨ Features

- **Rich 3D Rendering**: High-performance WebGL graphics leveraging Three.js.
- **Premium Textures**: High-quality AI-generated textures for the Sun, Earth, Jupiter, and the starry background to create a premium aesthetic.
- **Dynamic Animations**: Planets orbit around the Sun at varying, relative speeds. The Sun features a beautiful glowing effect.
- **Interactive Exploration**: 
  - Click and drag to rotate the camera.
  - Scroll to zoom in and out.
  - Click on any planet to reveal its name and a short description.
- **Time Controls**: Includes a slider to accelerate the simulation and watch the planets race along their orbits.

## 🚀 Getting Started

Since this project uses ES modules to load Three.js, it needs to be served via a local web server (opening the HTML file directly in the browser may cause CORS errors).

### Prerequisites
- Python 3.x OR Node.js installed on your machine.

### Running Locally

1. Clone this repository:
   ```bash
   git clone https://github.com/guylovesleep/solar-system-sim.git
   cd solar-system-sim
   ```

2. Start a local server:
   - **Using Python:**
     ```bash
     python -m http.server 8080
     ```
   - **Using Node.js (npx serve):**
     ```bash
     npx serve -p 8080
     ```

3. Open your browser and navigate to `http://localhost:8080`.

## 🛠️ Built With
- HTML5 / CSS3
- JavaScript (ES6 Modules)
- [Three.js](https://threejs.org/) (Loaded via CDN)
