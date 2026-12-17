# Quantum Arena 2.0 — The Upside Down

Cinematic single-page landing for a college technical event themed on *Stranger Things* and the Upside Down. Features a live-rendered procedural forest, ash particle canvas, parallax layers, 3-D card tilt, GSAP scroll animations, and an optional ambient soundtrack via YouTube iframe + Web Audio fallback.

## Project structure

```
quantum-arena-2.0/
├── index.html   – markup only (no inline JS or CSS)
├── styles.css   – all styling, animations, and media queries
├── main.js      – all JavaScript (GSAP, particles, sound, intro)
└── README.md
```

## Getting started

No build step required — it's plain HTML/CSS/JS.

**Option A — VS Code Live Server**
1. Open the folder in VS Code.
2. Right-click `index.html` → *Open with Live Server*.

**Option B — any static file server**
```bash
# Python
python -m http.server 8080

# Node (npx)
npx serve .
```

Then open `http://localhost:8080` in your browser.

> **Important:** open via a server, not directly as a `file://` URL.  
> The YouTube iframe API and some browser security policies require HTTP/HTTPS.

## Customisation checklist

| What to change | Where |
|---|---|
| Event name / title | `index.html` → `<title>`, `#title`, `#it`, footer |
| Organiser details | `index.html` → `footer .org` |
| Social links | `index.html` → `.soc a[href]` |
| Background music (YouTube ID) | `main.js` → `Snd` → `videoId` |
| Clip start / end (seconds) | `main.js` → `Snd.start`, `Snd.end` |
| Colour palette | `styles.css` → `:root` variables |
| Card content | `index.html` → `.card` articles |

## Dependencies (CDN, no install needed)

| Library | Version | Purpose |
|---|---|---|
| [GSAP](https://greensock.com/gsap/) | 3.12.5 | Animations & ScrollTrigger |
| [Google Fonts](https://fonts.google.com/) | — | Bodoni Moda, Share Tech Mono |
| [YouTube Iframe API](https://developers.google.com/youtube/iframe_api_reference) | — | Background music |
