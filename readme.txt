Rutuja Gujar —  Portfolio

An interactive, pixel-art and 3D-enhanced personal portfolio built with Node.js, Express, EJS, Three.js, GSAP, and custom HTML5 Canvas / WebGL2 visual engines.

Features & Sections
Lakeside Hero (#top) — Full-screen pixel-art lakeside scene (lakesideEngine.js) paired with an animated pixel-art character (pixelGirl.js, script.js) that follows scroll choreography across Hero, About, and Work sections.
About & Interactive Dossier (#about)
Custom pixel-art night skyline background with crimson clouds, embers, water reflections, and swaying lanterns (about-lanterns.js, aboutBgEngine.js).
Interactive 3D physics-simulated ID lanyard (Lanyard.js, lanyard-init.js) powered by React 19 and Three.js.
Word-by-word scroll-scrubbed text reveal (scroll-reveal.js) and GSAP ScrollTrigger phase choreography (about-choreography.js) transitioning into Education (CGPA & semester breakdown), Tech Stack & Tools, and Guiding Principles.
Selected Work (#work)
Plain-JS WebGL2 LetterGlitch background (letter-glitch.js).
Interactive fanned Orbit Stack project carousel (orbit-stack.js, orbit-stack.css) with arrow buttons, indicator dots, and project data driven by models/project.js.
Experience (#experience) — Role and timeline cards highlighting engineering experience.
Contact (#contact) — Interactive pixel-art room scene (contact-scene.js, contactRoomEngine.js) with decrypted-text hover/scroll reveal headings (decrypted-text.js) and links to LinkedIn, email, and GitHub.
Reduced Motion Support — Animations respect the user's prefers-reduced-motion preference.
Tech Stack
Layer	Technologies
Backend	Node.js, Express 5, EJS, Mongoose (MongoDB)
Frontend & Animation	Vanilla ES Modules, GSAP 3 + ScrollTrigger, HTML5 2D Canvas, WebGL2
3D / Physics UI	Three.js, React 19 (via browser importmap / esm.sh — no bundler required)
Dev Tooling	Nodemon
Project Structure
text
Portfolio/
├── app.js                     # Express server, MongoDB connection, and "/" route
├── package.json               # Dependencies and dev script
├── models/
│   └── project.js             # Project entries rendered in the Work carousel
├── views/
│   └── home.ejs               # Main portfolio template & importmap setup
└── public/
    ├── css/
    │   ├── style.css          # Core layout, typography, and section styling
    │   └── orbit-stack.css    # Orbit project carousel styles
    ├── images/                # Profile photo and lanyard artwork
    └── js/
        ├── script.js          # Hero canvas loop & pixel character scroll choreography
        ├── lakesideEngine.js  # Pixel-art lakeside hero renderer
        ├── pixelGirl.js       # Sprite frames, palette, and jump choreography
        ├── about-lanterns.js  # Swaying lantern sprites & loop for #about
        ├── aboutBgEngine.js   # Night skyline, clouds, embers & reflections renderer
        ├── about-choreography.js # GSAP ScrollTrigger transition in #about
        ├── scroll-reveal.js   # Scroll-scrubbed word reveal effect
        ├── Lanyard.js         # 3D Three.js lanyard & card physics component
        ├── lanyard-init.js    # Mounts the 3D lanyard into #lanyard-root
        ├── letter-glitch.js   # WebGL2 LetterGlitch background for #work
        ├── orbit-stack.js     # Interactive fanned project card stack
        ├── contact-scene.js   # Canvas controller for #contact
        ├── contactRoomEngine.js # Pixel-art room renderer for #contact
        └── decrypted-text.js  # Scramble-to-clear text reveal for #contact headings
Getting Started
Prerequisites
Node.js (v18+ recommended) and npm
MongoDB running locally on mongodb://127.0.0.1:27017/portfolio (used by Mongoose in app.js)
Internet access in the browser for CDN-loaded client libraries (esm.sh for React/Three.js and cdn.jsdelivr.net for GSAP)
Installation & Running Locally

Clone the repository:

bash
git clone https://github.com/rutss-code/Portfolio.git
cd Portfolio

Install dependencies:

bash
npm install

Ensure MongoDB is running on 127.0.0.1:27017.

Start the development server:

bash
npm run dev

(Or run directly with node app.js.)

Open in your browser: Navigate to http://localhost:8080.
