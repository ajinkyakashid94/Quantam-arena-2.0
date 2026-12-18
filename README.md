# Quantum Arena 2.0 — The Upside Down

Cinematic single-page landing for a college technical event themed on *Stranger Things* and the Upside Down. Features a live-rendered procedural forest, ash particle canvas, parallax layers, 3-D card tilt, GSAP scroll animations, and a background-sound control placeholder that remains disabled until an audio source is supplied.

## Project structure

```
quantum-arena-2.0/
├── index.html   – markup only (no inline JS or CSS)
├── home.html    – standalone homepage
├── home.js      – standalone homepage navigation
├── dimensions.html, trials.html, prizes.html, chronicles.html
│                – separate navigation pages, populated from index.html
├── join.html, contact.html
├── section-page.js – shared navigation and section-page loader
├── styles.css   – all styling, animations, and media queries
├── main.js      – all JavaScript (GSAP, particles, sound, intro)
└── README.md
```

## Getting started

No build step required — it's plain HTML/CSS/JS.

**Option A — VS Code Live Server**
1. Open the folder in VS Code.
2. Right-click `home.html` → *Open with Live Server*. Each navigation item opens its own page.

**Option B — any static file server**
```bash
# Python
python -m http.server 8080

# Node (npx)
npx serve .
```

Then open `http://localhost:8080` in your browser.

> **Important:** open via a server, not directly as a `file://` URL.  
> Some browser security policies and audio playback require HTTP/HTTPS.

## Customisation checklist

| What to change | Where |
|---|---|
| Event name / title | `index.html` → `<title>`, `#title`, `#it`, footer |
| Organiser details | `index.html` → `footer .org` |
| Social links | `index.html` → `.soc a[href]` |
| Enable background sound | Add a playable audio file or stream and connect it to `#snd` in `index.html` and `main.js` |
| Colour palette | `styles.css` → `:root` variables |
| Card content | `index.html` → `.card` articles |

## Dependencies (CDN, no install needed)

| Library | Version | Purpose |
|---|---|---|
| [GSAP](https://greensock.com/gsap/) | 3.12.5 | Animations & ScrollTrigger |
| [Google Fonts](https://fonts.google.com/) | — | Bodoni Moda, Share Tech Mono |
