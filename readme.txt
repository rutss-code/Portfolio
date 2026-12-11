# Rutuja Gujar — Portfolio

A personal portfolio website showcasing my projects, technical skills, education, and experience through an interactive interface with custom animations, pixel-art environments, and 3D elements.

**Live Demo:** https://portfolio-blue-alpha-zo58qg63tu.vercel.app

## Features

- **Hero:** Full-screen pixel-art lakeside environment with a custom animated character and scroll-based interactions.
- **About:** Interactive 3D ID card, animated night-skyline background, scroll-triggered text reveals, education, skills, and guiding principles.
- **Projects:** Interactive project carousel with animated card transitions and WebGL-based background effects.
- **Experience:** Timeline and role-based cards highlighting technical contributions.
- **Contact:** Interactive pixel-art environment with animated text and links to professional profiles.
- **Accessibility:** Respects system-level reduced-motion preferences.

## Tech Stack

| Category | Technologies |
|---|---|
| Backend | Node.js, Express.js 5, EJS |
| Database | MongoDB, Mongoose |
| Frontend | HTML, CSS, JavaScript (ES Modules) |
| Animation | GSAP, ScrollTrigger |
| Graphics | HTML5 Canvas, WebGL2 |
| 3D Rendering | Three.js |
| UI Components | React 19 |
| Development | Nodemon |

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

## Getting Started

### Prerequisites

- Node.js v18 or later
- npm
- MongoDB
- Internet connection for CDN-hosted frontend libraries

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

Configure MongoDB at:

```text
mongodb://127.0.0.1:27017/portfolio
```

**4. Start the development server**

```bash
npm run dev
```

Alternatively:

```bash
node app.js
```

**5. Open the application**

```text
http://localhost:8080
```

## Implementation Highlights

- Custom Canvas-based rendering for pixel-art environments and character animations.
- GSAP ScrollTrigger for scroll-based animation choreography and transitions.
- Three.js-based 3D ID card with physics simulation.
- WebGL2-based animated background effects.
- Modular JavaScript architecture with separate rendering and interaction engines.
- Server-rendered pages using Express.js and EJS.

## Author

**Rutuja Gujar**

- GitHub: https://github.com/rutss-code
- LinkedIn: https://linkedin.com/in/rutuja-gujar-168771306
