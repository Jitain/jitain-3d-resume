# Jitain Arora — Immersive 3D Portfolio

A responsive personal portfolio and resume for Jitain Arora, Product Lead, AIV at Digilytics AI in London. The site includes a procedural 3D avatar scene, an avatar-at-desk workspace, floating technology spheres, scroll-triggered animation and three playable mini-games.

## Sections and features

- Hero with a generic, abstract 3D avatar made from Three.js geometry (not a likeness of a real person).
- About, What I Do, experience/education timeline, Work, Techstack, Play and Contact.
- Procedural Three.js scenes and GSAP + ScrollTrigger section animations.
- Playable Snake, Memory Match and Reaction Time games.
- Responsive layout, mobile navigation, keyboard focus states, skip link and reduced-motion support.
- Profile facts are limited to the details supplied: Product Lead, AIV (Digilytics AI), London; team of 10; Java 17, Spring Boot, Kafka, Azure, Kubernetes; Cerner (2019–2021); BTech, SRM.

## Run locally

No build tools are required. Open `index.html` or run:

```bash
python3 -m http.server 8000
```

Visit `http://localhost:8000`.

## GitHub Pages

**Deployment route: root-level static HTML using CDN builds.** Three.js, GSAP and ScrollTrigger load from cdnjs. There is no React build, bundler or GitHub Actions workflow.

1. Open **Settings → Pages** in this repository.
2. Choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then Save.
4. Wait for the deployment. Expected URL: https://jitain.github.io/jitain-3d-resume/

The 3D scenes need WebGL and the libraries need a network connection to cdnjs. The text content and mini-games are still plain HTML/CSS/JavaScript. Reduced-motion preferences are respected.

## Profile

- [LinkedIn](https://www.linkedin.com/in/jitain-arora)
- [GitHub](https://github.com/Jitain)

## Design reference and licence

The broad visual direction (immersive 3D storytelling, timeline, tech orbits and scroll motion) was informed by [MoncyDev/Portfolio-Website](https://github.com/MoncyDev/Portfolio-Website). Its repository licence is a custom Personal Portfolio License (PPL) v1.0, not a general permissive open-source licence. This project does **not** clone or copy its implementation, personal text, assets, avatar, models or textures. All 3D scenes here are independently generated from basic Three.js geometry. The reference's licence does not govern this independent project.

## Technology

HTML · CSS · JavaScript · Three.js CDN · GSAP + ScrollTrigger CDN
