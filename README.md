# Jitain Arora — Immersive 3D Portfolio

A responsive, dark portfolio for Jitain Arora, Product Lead, AIV at Digilytics AI in London. This is a no-build-step static website hosted from the repository root on GitHub Pages.

## Visual experience

- **Hero:** the supplied `assets/avatar-hero.webp` is the central, dominant waving character, layered over oversized name typography. It has smoothed pointer parallax/tilt, gentle floating motion, animated glow rings and particles.
- **What I Do:** the supplied `assets/avatar-desk.webp` is the large section visual with scroll reveal and parallax.
- **Scroll storytelling:** GSAP + ScrollTrigger reveal sections, animate the avatar transition and draw the career timeline line while timeline entries stagger in.
- **Techstack:** a real Three.js WebGL scene with rotating/bobbing 3D spheres, canvas-textured labels (Java 17, Spring, Kafka, Azure, K8s), pointer-directed group rotation and raycast hover highlighting.
- **Mini-games:** playable Snake, Memory Match and Reaction Time.
- Responsive navigation and layouts, accessible image descriptions, keyboard focus styles, skip link and reduced-motion handling.

## Profile information

The content is limited to the details provided by Jitain:

- Product Lead, AIV at Digilytics AI, London; leads a team of 10.
- Technologies: Java 17, Spring Boot, Kafka, Azure and Kubernetes.
- Earlier role: Cerner (2019–2021).
- Education: BTech, SRM.
- [LinkedIn](https://www.linkedin.com/in/jitain-arora) · [GitHub](https://github.com/Jitain)

No phone number, home address or additional employment claims are included.

## Run locally

No build step, npm install or bundler is needed. Open `index.html`, or start a local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Enable GitHub Pages

This project uses **static root-level HTML/CSS/JavaScript with CDN builds** of Three.js, GSAP and ScrollTrigger. There is no React build and no GitHub Actions workflow.

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. Wait for GitHub Pages to finish deploying.

Expected site URL: https://jitain.github.io/jitain-3d-resume/

The Three.js canvas requires WebGL; Three.js, GSAP and ScrollTrigger are loaded from cdnjs, so the 3D scenes and scroll animations require a network connection. The profile text and mini-games remain ordinary browser HTML/CSS/JavaScript.

## Design reference

The requested design direction was informed by [MoncyDev/Portfolio-Website](https://github.com/MoncyDev/Portfolio-Website). Its repository uses a custom Personal Portfolio License (PPL) v1.0 rather than a general permissive licence. This site does not clone its source, copy its personal content or use its assets. The avatar images used here are the two exact files supplied in this repository; the Three.js tech spheres and interactions are independently implemented.
