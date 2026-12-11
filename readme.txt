# Rutuja Gujar | Portfolio

A personal portfolio website showcasing my projects, technical skills, education, and experience through an interactive interface featuring pixel-art environments, custom animations, and 3D elements.

**Live Website:** [View Portfolio](https://portfolio-blue-alpha-zo58qg63tu.vercel.app)

---

## Features

### 1. Hero Section
- Full-screen pixel-art lakeside environment.
- Animated pixel character with scroll-based movement.
- Custom Canvas rendering for backgrounds and character animations.

### 2. About Section
- Pixel-art night skyline with animated clouds, lanterns, embers, and water reflections.
- Interactive 3D ID card with physics-based movement.
- Scroll-triggered text reveals and section transitions.
- Education, academic performance, technical skills, and guiding principles.

### 3. Projects Section
- WebGL2-powered animated background.
- Interactive project carousel with rotating, fanned-out cards.
- Navigation through arrow buttons and indicator dots.

### 4. Experience Section
- Timeline-based layout highlighting professional experience and contributions.

### 5. Contact Section
- Interactive pixel-art room environment.
- Animated text reveal effects.
- Direct links to GitHub, LinkedIn, and email.

### 6. Accessibility
- Supports `prefers-reduced-motion` for users who prefer reduced animations.

---

## Tech Stack

**Backend:** Node.js, Express.js 5, EJS

**Database:** MongoDB, Mongoose

**Frontend:** HTML, CSS, JavaScript (ES Modules), React 19

**Animation:** GSAP 3, ScrollTrigger

**Graphics & Rendering:** HTML5 Canvas, WebGL2, Three.js

**Development Tools:** Nodemon, Git, GitHub

---

## Project Structure

```text
Portfolio/
├── app.js
├── package.json
├── models/
│   └── project.js
├── views/
│   └── home.ejs
└── public/
    ├── css/
    │   ├── style.css
    │   └── orbit-stack.css
    ├── images/
    └── js/
        ├── script.js
        ├── lakesideEngine.js
        ├── pixelGirl.js
        ├── about-lanterns.js
        ├── aboutBgEngine.js
        ├── about-choreography.js
        ├── scroll-reveal.js
        ├── Lanyard.js
        ├── lanyard-init.js
        ├── letter-glitch.js
        ├── orbit-stack.js
        ├── contact-scene.js
        ├── contactRoomEngine.js
        └── decrypted-text.js
```

---

## Getting Started

### Prerequisites

- Node.js v18 or later
- npm
- MongoDB
- Internet connection for CDN-hosted libraries

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/rutss-code/Portfolio.git
cd Portfolio
```

**2. Install dependencies**

```bash
npm install
```

**3. Start MongoDB**

Ensure MongoDB is running at:

```text
mongodb://127.0.0.1:27017/portfolio
```

**4. Start the development server**

```bash
npm run dev
```

Alternatively, run:

```bash
node app.js
```

**5. Open in your browser**

Visit `http://localhost:8080`.

---

## Implementation Highlights

- Custom JavaScript rendering engines for pixel-art environments.
- GSAP ScrollTrigger for scroll-based animation sequences.
- Three.js for interactive 3D elements and physics simulation.
- WebGL2 for custom background effects.
- Modular JavaScript architecture with separate rendering and interaction modules.
- Express.js and EJS for server-side rendering.

---

## Author

**Rutuja Gujar**

[GitHub](https://github.com/rutss-code) | [LinkedIn](https://linkedin.com/in/rutuja-gujar-168771306)
