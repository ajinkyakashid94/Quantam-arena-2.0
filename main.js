/* ══════════════════════════════════════════════════════════════
   QUANTUM ARENA 2.0 — main.js
   Stranger Things / Upside Down — Cinematic Interactive Layer
══════════════════════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer   = window.matchMedia('(pointer: fine)').matches;

let started = false;
let opened  = false;
let triggerSporeSurge = () => {};
let triggerRift3DWarp = () => {};

/* ════════════════════════════════
   UTILS
════════════════════════════════ */
const split = (el, by) => {
  const t = el.textContent.trim();
  if (by === 'w') {
    el.innerHTML = t.split(' ').map(w => `<span class="w"><span class="ch">${w}</span></span>`).join(' ');
  } else if (by === 'wc') {
    el.innerHTML = t.split(' ').map(w =>
      `<span class="w">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`
    ).join(' ');
  } else {
    el.innerHTML = [...t].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  }
  return el.querySelectorAll('.ch');
};

const type = (el, txt) => {
  if (reducedMotion) {
    el.textContent = txt;
    return gsap.to({}, { duration: .01 });
  }
  const o = { n: 0 };
  return gsap.to(o, {
    n: txt.length, duration: txt.length * .042, ease: 'none',
    onUpdate() { el.textContent = txt.slice(0, Math.round(o.n)); }
  });
};

/* ════════════════════════════════
   MULTI-PLANE PROCEDURAL FOREST (SVG)
════════════════════════════════ */
(() => {
  // Deterministic PRNG so the forest silhouette composes cleanly on every load
  let seed = 4219;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  let backLeft = [], backRight = [];
  let frontLeft = [], frontRight = [];

  const branch = (out, x, y, len, ang, w, depth, maxSpread) => {
    if (depth < 0 || len < 7) return;
    const x2 = x + Math.sin(ang) * len;
    const y2 = y - Math.cos(ang) * len;
    const cx = (x + x2) * .5 + (rnd() - .5) * len * .16;
    const cy = (y + y2) * .5 - rnd() * len * .08;
    out.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke-width="${w.toFixed(1)}"/>`);
    const s1 = .32 + rnd() * maxSpread;
    const s2 = .32 + rnd() * maxSpread;
    branch(out, x2, y2, len * .73, ang - s1, w * .68, depth - 1, maxSpread);
    branch(out, x2, y2, len * .73, ang + s2, w * .68, depth - 1, maxSpread);
    if (rnd() < .24) branch(out, x2, y2, len * .58, ang + (rnd() - .5) * .28, w * .56, depth - 1, maxSpread);
  };

  for (let i = 0; i < 16; i++) {
    const tx = i * 105 + rnd() * 55;
    branch(tx < 800 ? backLeft : backRight, tx, 900, 140 + rnd() * 110, (rnd() - .5) * .12, 6 + rnd() * 5, 4, .28);
  }

  for (let i = 0; i < 13; i++) {
    const tx = i * 130 + (rnd() - .2) * 70;
    // Leave a subtle clearing in the center for the title & rift horizon
    const centerDist = Math.abs(tx - 800);
    const len = centerDist < 230 ? 115 + rnd() * 65 : 185 + rnd() * 155;
    branch(tx < 800 ? frontLeft : frontRight, tx, 910, len, (rnd() - .5) * .1, 9 + rnd() * 9, 5, .32);
  }

  // Hawkins pine silhouettes along mid-ground ridge
  const pinesLeft = [], pinesRight = [];
  for (let i = 0; i < 28; i++) {
    const px = i * 60 + rnd() * 24;
    if (Math.abs(px - 800) < 165) continue; // keep center rift horizon open
    const h = 75 + rnd() * 120;
    const w = 18 + rnd() * 16;
    const topY = 820 - h;
    const poly = `<polygon points="${px.toFixed(1)},${topY.toFixed(1)} ${(px - w).toFixed(1)},855 ${(px + w).toFixed(1)},855" fill="#070B16" opacity="0.86"/>`;
    (px < 800 ? pinesLeft : pinesRight).push(poly);
  }

  // Distant Hawkins ridge path
  const ridge = 'M0 900 L0 790 Q180 740 360 785 T720 770 T1120 795 T1440 755 L1600 780 L1600 900 Z';

  $('#forest').innerHTML = `
    <defs>
      <radialGradient id="mistGlow" cx="50%" cy="74%" r="48%">
        <stop offset="0%" stop-color="#C8102E" stop-opacity="0.28"/>
        <stop offset="48%" stop-color="#340712" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#050508" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="groundFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#050508" stop-opacity="0"/>
        <stop offset="65%" stop-color="#050508" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#050508" stop-opacity="1"/>
      </linearGradient>
    </defs>
    <rect x="0" y="320" width="1600" height="580" fill="url(#mistGlow)"/>
    <path d="${ridge}" fill="#080E1B" opacity="0.88"/>
    <g id="forest-left">
      <g>${pinesLeft.join('')}</g>
      <g stroke="#080C17" fill="none" stroke-linecap="round" opacity="0.72">${backLeft.join('')}</g>
      <g stroke="#040508" fill="none" stroke-linecap="round">${frontLeft.join('')}</g>
    </g>
    <g id="forest-right">
      <g>${pinesRight.join('')}</g>
      <g stroke="#080C17" fill="none" stroke-linecap="round" opacity="0.72">${backRight.join('')}</g>
      <g stroke="#040508" fill="none" stroke-linecap="round">${frontRight.join('')}</g>
    </g>
    <rect y="785" width="1600" height="125" fill="url(#groundFade)"/>
  `;
})();

/* ════════════════════════════════
   ASH & UPSIDE DOWN SPORES CANVAS
════════════════════════════════ */
(() => {
  const c = $('#ash'), ctx = c.getContext('2d');
  let W, H;
  const rs = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    c.style.width = W + 'px'; c.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  rs();
  addEventListener('resize', rs);

  const count = reducedMotion ? 25 : 85;
  const P = Array.from({ length: count }, (_, i) => {
    const far = i % 3 === 0;
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: far ? Math.random() * 2.4 + 1.2 : Math.random() * 1.4 + .45,
      v: far ? Math.random() * .22 + .08 : Math.random() * .42 + .14,
      ph: Math.random() * Math.PI * 2,
      a: far ? Math.random() * .16 + .05 : Math.random() * .42 + .14,
      tone: Math.random() < .26 ? 'red' : (Math.random() < .14 ? 'blue' : 'bone')
    };
  });

  let sporeSurge = 1;
  triggerSporeSurge = () => { sporeSurge = 14; };

  let rafId = null;
  function draw() {
    if (document.hidden) { rafId = null; return; }
    ctx.clearRect(0, 0, W, H);
    if (sporeSurge > 1.02) sporeSurge += (1 - sporeSurge) * .045;
    else sporeSurge = 1;
    for (const p of P) {
      if (!reducedMotion) {
        p.y -= p.v * sporeSurge;
        p.ph += .008 * Math.min(sporeSurge, 4);
        p.x += (Math.sin(p.ph) * .32 + .08) * (1 + (sporeSurge - 1) * .18);
        if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
        if (p.x > W + 8) p.x = -8;
      }
      ctx.fillStyle =
        p.tone === 'red'  ? `rgba(229, 25, 55, ${p.a})` :
        p.tone === 'blue' ? `rgba(56, 189, 248, ${p.a * .75})` :
                            `rgba(243, 239, 234, ${p.a * .5})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reducedMotion) rafId = requestAnimationFrame(draw);
  }
  draw();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !reducedMotion && !rafId) draw();
  });
})();

/* ════════════════════════════════
   3D QUANTUM RIFT & TESSERACT ENGINE
════════════════════════════════ */
(() => {
  const c = $('#rift3d');
  if (!c) return;
  const ctx = c.getContext('2d');
  let W = 0, H = 0, cx = 0, cy = 0;

  const rs = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cx = W * .5; cy = H * .44;
    c.width = W * dpr; c.height = H * dpr;
    c.style.width = W + 'px'; c.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  rs();
  addEventListener('resize', rs);

  // 4D Hypercube (Tesseract): 16 vertices & 32 edges
  const verts4 = [];
  for (let i = 0; i < 16; i++) {
    verts4.push([
      (i & 1) ? 1 : -1,
      (i & 2) ? 1 : -1,
      (i & 4) ? 1 : -1,
      (i & 8) ? 1 : -1
    ]);
  }
  const edges4 = [];
  for (let i = 0; i < 16; i++) {
    for (let b = 1; b < 16; b <<= 1) {
      if ((i & b) === 0) edges4.push([i, i | b]);
    }
  }

  // Orbiting 3D Octahedral Shards
  const octVerts = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const octEdges = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];
  const shards = Array.from({ length: 6 }, (_, i) => ({
    angle: (i / 6) * Math.PI * 2,
    orbitR: 255 + (i % 3) * 65,
    tiltX: (i % 2 ? 1 : -1) * (.45 + i * .12),
    tiltY: (i - 2.5) * .22,
    size: 13 + (i % 3) * 6,
    speed: .0045 + (i % 2) * .0025,
    blue: i % 2 === 1
  }));

  // 3D Z-depth tunnel stars & warp rings
  const starCount = reducedMotion ? 24 : 76;
  const stars = Array.from({ length: starCount }, () => ({
    x: (Math.random() - .5) * 1600,
    y: (Math.random() - .5) * 1000,
    z: 120 + Math.random() * 1280,
    blue: Math.random() < .35
  }));
  const rings3d = Array.from({ length: 7 }, (_, i) => ({ z: 160 + i * 190 }));

  let t = 0, mx = 0, my = 0, tx = 0, ty = 0;
  let warp = 0, camDive = 0;
  let inView = true, rafId = null;

  triggerRift3DWarp = () => {
    warp = 1;
    camDive = 620;
  };

  if (finePointer && !reducedMotion) {
    window.addEventListener('mousemove', e => {
      tx = (e.clientX / W - .5) * .7;
      ty = (e.clientY / H - .5) * .5;
    }, { passive: true });
  }

  const project3D = (x, y, z, fov = 720) => {
    const dz = Math.max(80, fov + z);
    const s = fov / dz;
    return [cx + x * s, cy + y * s, s, dz];
  };

  const rot3D = (x, y, z, ax, ay) => {
    const cy1 = Math.cos(ay), sy1 = Math.sin(ay);
    const x1 = x * cy1 - z * sy1;
    const z1 = x * sy1 + z * cy1;
    const cx1 = Math.cos(ax), sx1 = Math.sin(ax);
    const y2 = y * cx1 - z1 * sx1;
    const z2 = y * sx1 + z1 * cx1;
    return [x1, y2, z2];
  };

  function draw() {
    if (document.hidden || !inView) { rafId = null; return; }
    ctx.clearRect(0, 0, W, H);

    if (!reducedMotion) {
      t += .008 + warp * .038;
      mx += (tx - mx) * .06;
      my += (ty - my) * .06;
      if (warp > .003) warp *= .955;
      else warp = 0;
      if (Math.abs(camDive) > .5) camDive *= .91;
      else camDive = 0;
    }

    const fov = 740;
    const zShift = camDive;

    // 1. 3D Depth Warp Tunnel Stars
    const starVel = 1.6 + warp * 44;
    for (const st of stars) {
      const prevZ = st.z;
      let wrapped = false;
      if (!reducedMotion) {
        st.z -= starVel;
        if (st.z < 90) {
          st.z = 1400;
          st.x = (Math.random() - .5) * 1600;
          st.y = (Math.random() - .5) * 1000;
          wrapped = true;
        }
      }
      const [sx, sy, sc] = project3D(st.x, st.y, st.z + zShift, fov);
      const alpha = Math.min(.75, (1 - st.z / 1450) * (.45 + warp * .5));
      if (alpha <= 0) continue;
      ctx.strokeStyle = st.blue
        ? `rgba(56, 189, 248, ${alpha})`
        : `rgba(229, 25, 55, ${alpha})`;
      if (warp > .05 && !wrapped) {
        const [px, py] = project3D(st.x, st.y, prevZ + 38 + zShift, fov);
        ctx.lineWidth = Math.max(.8, sc * 2.2);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      } else {
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(.7, sc * 1.9), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. 3D Tunnel Gate Rings during Breach Surge
    if (warp > .02) {
      for (const rg of rings3d) {
        if (!reducedMotion) {
          rg.z -= 28 * warp;
          if (rg.z < 80) rg.z += 1330;
        }
        const [, , sc] = project3D(0, 0, rg.z + zShift, fov);
        const radius = 240 * sc;
        const a = Math.min(.55, warp * (1 - rg.z / 1450) * .85);
        if (a <= 0 || radius > Math.max(W, H)) continue;
        ctx.strokeStyle = `rgba(56, 189, 248, ${a * .75})`;
        ctx.lineWidth = Math.max(1, sc * 2);
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, radius * .92, t * .4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 3. Central 4D -> 3D Quantum Tesseract
    const baseSize = Math.min(W, H) * .175;
    const ax = t * .55 + my * 1.25;
    const ay = t * .85 + mx * 1.45;
    const aw1 = t * .75, aw2 = t * .52;
    const c1 = Math.cos(aw1), s1 = Math.sin(aw1);
    const c2 = Math.cos(aw2), s2 = Math.sin(aw2);

    const proj4 = verts4.map(([vx, vy, vz, vw]) => {
      // 4D rotation (XW & YW planes)
      const xw = vx * c1 - vw * s1;
      const ww = vx * s1 + vw * c1;
      const yw = vy * c2 - ww * s2;
      const w2 = vy * s2 + ww * c2;
      const p4 = 2.35 / (2.35 - w2 * .55);
      const [rx, ry, rz] = rot3D(xw * p4 * baseSize, yw * p4 * baseSize, vz * p4 * baseSize, ax, ay);
      const [px, py, sc] = project3D(rx, ry, rz + 120 + zShift, fov);
      return [px, py, rz, sc];
    });

    ctx.lineCap = 'round';
    for (let i = 0; i < edges4.length; i++) {
      const [a, b] = edges4[i];
      const pa = proj4[a], pb = proj4[b];
      const avgZ = (pa[2] + pb[2]) * .5;
      const depthA = Math.max(.08, Math.min(.55, .36 - avgZ / (baseSize * 4.5)));
      const isOuter = (a & 8) && (b & 8);
      ctx.strokeStyle = isOuter
        ? `rgba(56, 189, 248, ${depthA * .82})`
        : `rgba(229, 25, 55, ${depthA})`;
      ctx.lineWidth = isOuter ? 1.05 : 1.35;
      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
      ctx.stroke();
    }

    for (const [px, py, rz, sc] of proj4) {
      const a = Math.max(.12, Math.min(.75, .48 - rz / (baseSize * 4)));
      ctx.fillStyle = `rgba(243, 239, 234, ${a})`;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.1, sc * 2.1), 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Orbiting 3D Octahedral Crystal Shards
    for (const sh of shards) {
      if (!reducedMotion) sh.angle += sh.speed * (1 + warp * 5);
      const ox = Math.cos(sh.angle) * sh.orbitR;
      const oz = Math.sin(sh.angle) * sh.orbitR;
      const oy = Math.sin(sh.angle * 2) * 34;
      const [cx3, cy3, cz3] = rot3D(ox, oy, oz, sh.tiltX + my * .6, sh.tiltY + mx * .8);
      const sv = octVerts.map(([vx, vy, vz]) => {
        const [rx, ry, rz] = rot3D(vx * sh.size, vy * sh.size, vz * sh.size, t * 1.4, t * 1.1);
        return project3D(cx3 + rx, cy3 + ry, cz3 + rz + 140 + zShift, fov);
      });
      const a = Math.max(.1, Math.min(.5, .36 - cz3 / 900));
      ctx.strokeStyle = sh.blue ? `rgba(56, 189, 248, ${a})` : `rgba(229, 25, 55, ${a})`;
      ctx.lineWidth = 1;
      for (const [ea, eb] of octEdges) {
        ctx.beginPath();
        ctx.moveTo(sv[ea][0], sv[ea][1]);
        ctx.lineTo(sv[eb][0], sv[eb][1]);
        ctx.stroke();
      }
    }

    if (!reducedMotion) rafId = requestAnimationFrame(draw);
  }

  draw();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && inView && !reducedMotion && !rafId) draw();
  });
  const homeSec = $('#home');
  if (homeSec) {
    new IntersectionObserver(entries => {
      inView = entries.some(e => e.isIntersecting);
      if (inView && !document.hidden && !reducedMotion && !rafId) draw();
    }, { threshold: 0.02 }).observe(homeSec);
  }
})();

/* ════════════════════════════════
   DISTANT ATMOSPHERIC LIGHTNING
════════════════════════════════ */
function strike() {
  if (reducedMotion) return;
  let sx = 240 + Math.random() * 1120, y = 0, d = `M${sx} 0`;
  while (y < 430) {
    sx += (Math.random() - .5) * 76;
    y += 28 + Math.random() * 38;
    d += `L${sx | 0} ${y | 0}`;
  }
  const b = $('#bolt'), f = $('#flash');
  b.setAttribute('d', d);
  const isBlue = Math.random() < .35;
  b.style.stroke = isBlue ? '#38BDF8' : '#E51937';
  b.style.filter = isBlue
    ? 'drop-shadow(0 0 6px rgba(56,189,248,.65))'
    : 'drop-shadow(0 0 6px rgba(229,25,55,.65))';

  const homeSec = $('#home');
  homeSec?.classList.add('is-struck');
  setTimeout(() => homeSec?.classList.remove('is-struck'), 380);

  gsap.timeline()
    .to(b, { opacity: .75, duration: .04 })
    .to(f, { opacity: .22, duration: .04 }, 0)
    .to(f, { opacity: .05, duration: .07 })
    .to(f, { opacity: .18, duration: .04 })
    .to([b, f], { opacity: 0, duration: .65, ease: 'power2.out' });
}

(function lightningLoop() {
  setTimeout(() => {
    if (started && !document.hidden) strike();
    lightningLoop();
  }, 4200 + Math.random() * 6500);
})();

/* ════════════════════════════════
   HERO — SCULPTURAL REVEAL & PARALLAX
════════════════════════════════ */
$$('#title .ln').forEach(l => split(l, 'c'));
$$('#title .ln:last-child .ch').slice(-3).forEach(c => c.classList.add('r'));

if (!reducedMotion) {
  gsap.set('#title .ch, .hf', { opacity: 0 });
}

function heroIn() {
  started = true;
  ScrollTrigger.refresh();
  if (reducedMotion) {
    gsap.set('#title .ch, .hf', { opacity: 1, y: 0, clearProps: 'transform,filter' });
    return;
  }
  gsap.timeline()
    .fromTo('#title .ch',
      { yPercent: 105, rotateX: -55, opacity: 0, filter: 'blur(8px)' },
      { yPercent: 0, rotateX: 0, opacity: 1, filter: 'blur(0px)', stagger: .025, duration: .78, ease: 'power4.out' })
    .fromTo('.hf',
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, stagger: .07, duration: .6, ease: 'power3.out' },
      '-=.45');
  setTimeout(strike, 600);
}

// Subtle desktop-only mouse parallax on Hero layers + ambient cursor glow + magnetic primary CTAs
if (finePointer && !reducedMotion) {
  const qs = $$('[data-d]').map(l => [
    gsap.quickTo(l, 'x', { duration: 1.1, ease: 'power3.out' }),
    gsap.quickTo(l, 'y', { duration: 1.1, ease: 'power3.out' }),
    +l.dataset.d
  ]);
  $('#home').addEventListener('mousemove', e => {
    const nx = e.clientX / innerWidth - .5;
    const ny = e.clientY / innerHeight - .5;
    qs.forEach(([qx, qy, d]) => { qx(-nx * d); qy(-ny * d); });
    gsap.to('#tw', { rotationY: nx * 5, rotationX: -ny * 4, transformPerspective: 1000, duration: .9, ease: 'power2.out' });
  });

  const cg = $('#cursor-glow');
  if (cg) {
    const cx = gsap.quickTo(cg, 'x', { duration: .55, ease: 'power3.out' });
    const cy = gsap.quickTo(cg, 'y', { duration: .55, ease: 'power3.out' });
    window.addEventListener('mousemove', e => {
      if (cg.style.opacity !== '1') cg.style.opacity = '1';
      cx(e.clientX);
      cy(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseleave', () => { cg.style.opacity = '0'; });
  }

  $$('.btn.p').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * .14;
      const dy = (e.clientY - (r.top + r.height / 2)) * .18;
      gsap.to(btn, { x: dx, y: dy, duration: .35, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: .55, ease: 'power3.out' });
    });
  });
}

// Subtle cinematic Hero scroll depth fade & Hawkins forest parting ("Opening the Gate")
if (!reducedMotion) {
  gsap.to('.hero-in', {
    y: 48, opacity: .18, ease: 'none',
    scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: .4 }
  });
  gsap.to('#forest-left', {
    x: -72, ease: 'none',
    scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: .5 }
  });
  gsap.to('#forest-right', {
    x: 72, ease: 'none',
    scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: .5 }
  });
  gsap.to('.rift-ring', {
    scale: 1.28, opacity: .25, ease: 'none',
    scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: .5 }
  });

  // Click shockwave ripple anywhere on hero background
  $('#home')?.addEventListener('click', e => {
    if (e.target.closest('button, a, .hpill')) return;
    spawnHeroRiftPulse(e.clientX, e.clientY, 2.1, .55);
  });
}

/* ════════════════════════════════
   SCROLL REVEALS & CHOREOGRAPHY
════════════════════════════════ */
if (!reducedMotion) {
  // Section headings — crisp blur-to-sharp rise (TechFiesta-style reveal)
  $$('.rv').forEach(el => {
    const w = split(el, 'w');
    gsap.from(w, {
      yPercent: 105, opacity: 0, filter: 'blur(8px)', stagger: .06, duration: .95, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  // About rift rail draw & badge number pop
  gsap.from('#about .rail', {
    scaleY: 0, ease: 'none',
    scrollTrigger: { trigger: '#about', start: 'top 85%', end: 'top 45%', scrub: .5 }
  });
  gsap.from('.badge-num', {
    scale: .8, stagger: .1, duration: .7, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.about-badges', start: 'top 86%', once: true }
  });

  // Dimension cards entrance
  gsap.from('.card', {
    y: 54, opacity: 0, filter: 'blur(6px)', stagger: .1, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: '.grid', start: 'top 85%', once: true }
  });

  // Timeline scrubbed spine progress + directional card glide + stage illumination
  gsap.to('.tl-progress', {
    scaleY: 1, ease: 'none',
    scrollTrigger: {
      trigger: '.tl-track',
      start: 'top 72%',
      end: 'bottom 70%',
      scrub: .4
    }
  });
  $$('.tl-item').forEach((item, idx) => {
    const card = item.querySelector('.tl-card');
    if (card) {
      gsap.from(card, {
        x: idx % 2 === 0 ? 28 : -28, duration: .8, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 84%', once: true }
      });
    }
    ScrollTrigger.create({
      trigger: item,
      start: 'top 68%',
      onEnter: () => item.classList.add('is-lit'),
      onLeaveBack: () => item.classList.remove('is-lit')
    });
  });

  // Prize cards entrance + subtle winner podium elevation
  gsap.from('.prize-card', {
    y: 44, opacity: 0, stagger: .12, duration: .85, ease: 'power3.out',
    scrollTrigger: { trigger: '.prize-row', start: 'top 86%', once: true }
  });
  gsap.to('.prize-card.winner', {
    y: -14, ease: 'none',
    scrollTrigger: { trigger: '.prize-row', start: 'top 80%', end: 'bottom 30%', scrub: .6 }
  });

  // Register icons crisp pop-in + subtle portal bloom
  gsap.from('.reg-icon', {
    scale: .7, stagger: .08, duration: .65, ease: 'back.out(1.7)',
    scrollTrigger: { trigger: '.reg-grid', start: 'top 86%', once: true }
  });
  gsap.from('#register .portal.rp', {
    scale: .35, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#register', start: 'top bottom', end: 'center center', scrub: 1 }
  });
}

// IntersectionObserver for .fade elements
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      fadeObserver.unobserve(e.target);
    }
  });
}, { threshold: .04 });
$$('.fade').forEach(el => fadeObserver.observe(el));

/* ════════════════════════════════
   CARD 3-D TILT & SPOTLIGHT
════════════════════════════════ */
$$('.card').forEach(c => {
  c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    c.style.setProperty('--cx', ((px - .5) * 2).toFixed(3));
    c.style.setProperty('--cy', ((py - .5) * 2).toFixed(3));
    if (finePointer && !reducedMotion) {
      gsap.to(c, {
        rotationY: (px - .5) * 9,
        rotationX: (.5 - py) * 9,
        transformPerspective: 950,
        duration: .45,
        ease: 'power2.out'
      });
    }
  });
  c.addEventListener('click', () => {
    openPsModal(c.dataset.dim || 'ALL');
  });
  c.addEventListener('mouseleave', () => {
    c.style.setProperty('--cx', '0');
    c.style.setProperty('--cy', '0');
    if (finePointer && !reducedMotion) {
      gsap.to(c, { rotationX: 0, rotationY: 0, duration: .7, ease: 'power3.out' });
    }
  });
});

/* ════════════════════════════════
   STATS COUNTER
════════════════════════════════ */
$$('.stat-n').forEach(el => {
  const target = +el.dataset.target;
  ScrollTrigger.create({
    trigger: el, start: 'top 88%', once: true,
    onEnter() {
      if (reducedMotion) { el.textContent = target; return; }
      const obj = { n: 0 };
      gsap.to(obj, {
        n: target, duration: 1.8, ease: 'power2.out',
        onUpdate() { el.textContent = Math.round(obj.n); },
        onComplete() {
          const val = el.closest('.stat-val');
          if (val) gsap.fromTo(val, { scale: 1.07 }, { scale: 1, duration: .45, ease: 'back.out(2)' });
        }
      });
    }
  });
});

/* ════════════════════════════════
   NAV SCROLL STATE & ACTIVE SPY
════════════════════════════════ */
const nav = $('#nav');
const scrollBar = $('#scroll-bar');
const navLinks = $$('#nav a[data-go]');
const sections = navLinks.map(a => document.getElementById(a.dataset.go)).filter(Boolean);

const updateActiveNav = () => {
  const triggerY = innerHeight * .38;
  let current = sections[0] ? sections[0].id : 'home';
  for (const sec of sections) {
    if (sec.getBoundingClientRect().top <= triggerY) current = sec.id;
  }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 24 && sections.length) {
    current = sections[sections.length - 1].id;
  }
  navLinks.forEach(a => a.classList.toggle('active', a.dataset.go === current));
};

const updateScrollProgress = () => {
  if (!scrollBar) return;
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  scrollBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / max)).toFixed(4)})`;
};

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 40);
  $('#btt').classList.toggle('show', scrollY > 420);
  updateActiveNav();
  updateScrollProgress();
}, { passive: true });
updateActiveNav();
updateScrollProgress();

/* ════════════════════════════════
   MOBILE DRAWER
════════════════════════════════ */
const drawer  = $('#drawer');
const overlay = $('#drawerOverlay');
const ham     = $('#ham');

const openDrawer = () => {
  drawer.classList.add('open');
  overlay.classList.add('show');
  drawer.setAttribute('aria-hidden', 'false');
  ham.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
};
const closeDrawer = () => {
  drawer.classList.remove('open');
  overlay.classList.remove('show');
  drawer.setAttribute('aria-hidden', 'true');
  ham.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

ham.addEventListener('click', openDrawer);
$('#drawerClose').addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('#psModal')?.classList.contains('open')) { closeModal($('#psModal')); return; }
  if ($('#regModal')?.classList.contains('open')) { closeModal($('#regModal')); return; }
  if ($('#updPop')?.classList.contains('open')) { setUpdatesOpen(false); return; }
  if (!opened) openGate(false);
  else if (drawer.classList.contains('open')) { closeDrawer(); ham.focus(); }
});
window.matchMedia('(min-width: 961px)').addEventListener('change', e => {
  if (e.matches && drawer.classList.contains('open')) closeDrawer();
});

/* ════════════════════════════════
   SMOOTH-SCROLL NAV (all data-go links)
════════════════════════════════ */
$$('[data-go]:not(a)').forEach(b => {
  const go = e => {
    if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    if (e) e.preventDefault();
    if (!opened) return;
    closeDrawer();
    const target = document.getElementById(b.dataset.go);
    if (target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };
  b.addEventListener('click', go);
  if (b.tagName !== 'A' && b.tagName !== 'BUTTON') b.addEventListener('keydown', go);
});

/* ════════════════════════════════
   SMOOTH FAQ ACCORDION
════════════════════════════════ */
$$('.faq-item').forEach(details => {
  const summary = details.querySelector('summary');
  const content = details.querySelector('.faq-ans');
  if (!summary || !content) return;
  summary.setAttribute('aria-expanded', String(details.open));

  summary.addEventListener('click', e => {
    if (reducedMotion) {
      requestAnimationFrame(() => summary.setAttribute('aria-expanded', String(details.open)));
      return;
    }
    e.preventDefault();
    if (details.open) {
      summary.setAttribute('aria-expanded', 'false');
      gsap.to(content, {
        height: 0, opacity: 0, duration: .32, ease: 'power2.inOut',
        onComplete() {
          details.open = false;
          gsap.set(content, { clearProps: 'height,opacity' });
        }
      });
    } else {
      details.open = true;
      summary.setAttribute('aria-expanded', 'true');
      const h = content.scrollHeight;
      gsap.fromTo(content,
        { height: 0, opacity: 0 },
        { height: h, opacity: 1, duration: .38, ease: 'power3.out', onComplete: () => gsap.set(content, { height: 'auto' }) }
      );
    }
  });
});

/* ════════════════════════════════
   PLACEHOLDER LINK TOAST
════════════════════════════════ */
let toastTimer;
const showToast = msg => {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
};

$$('a[href="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const label = a.getAttribute('aria-label') || a.textContent.trim();
    showToast(`${label.toUpperCase()} // Connect target URL in index.html`);
  });
});

/* ════════════════════════════════
   PROBLEM STATEMENTS EXPLORER & REGISTRATION MODALS
════════════════════════════════ */
const DIMENSIONS = {
  I: {
    name: 'Tech Arena',
    guardian: 'The Mind Flayer',
    tracks: ['Hacking', 'AI / ML', 'Cybersecurity'],
    statements: [
      ['QA-TA-01', 'AI / ML', 'Zero-Day Signal Anomaly Detector', 'Detect lateral intrusion patterns and encrypted C2 beacons in live campus/enterprise telemetry.'],
      ['QA-TA-02', 'Cybersecurity', 'Deepfake Audio & Phishing Firewall', 'Real-time voice-clone & social-engineering call verification engine for high-stakes workflows.'],
      ['QA-TA-03', 'AI / ML', 'Autonomous Vulnerability Triage Agent', 'Parse repositories and SBOM graphs to pinpoint exploitable dependency chains with patch diffs.'],
      ['QA-TA-04', 'Hacking', 'Zero-Trust Campus Micro-Segmentation', 'Lightweight identity-aware gateway protecting legacy lab subnets without hardware swaps.'],
      ['QA-TA-05', 'AI / ML', 'Privacy-Preserving Federated Threat Grid', 'Cross-institution threat intelligence sharing using differential privacy and encrypted weights.'],
      ['QA-TA-06', 'Cybersecurity', 'Credential Leak & Dark-Web Sentinel', 'Continuously monitor exposed API keys and institutional secrets with automated rotation hooks.'],
      ['QA-TA-07', 'Open Track', 'Wildcard Upside-Down Cyber Defense', 'Original software security or intelligent defense system solving an unaddressed threat vector.']
    ]
  },
  II: {
    name: 'Innovation Lab',
    guardian: 'Eleven',
    tracks: ['IoT', 'Robotics', 'Hardware'],
    statements: [
      ['QA-IL-01', 'IoT', 'Low-Power Mesh Disaster Beacon', 'Sub-GHz LoRa emergency mesh network relaying SOS coordinates when cellular towers fail.'],
      ['QA-IL-02', 'Hardware', 'Smart Grid Micro-Fault Locator', 'Edge sensor node predicting transformer overheating and phase imbalances before outages strike.'],
      ['QA-IL-03', 'IoT', 'Non-Invasive Campus Water Quality Node', 'Real-time turbidity, pH, and TDS telemetry rig with automated contamination alerts.'],
      ['QA-IL-04', 'Hardware', 'Assistive Haptic Navigation Wearable', 'Ultrasonic + vibrotactile feedback band helping visually impaired users navigate indoors.'],
      ['QA-IL-05', 'IoT', 'Cold-Chain Spoilage Telemetry Pod', 'Multi-sensor transit logger guaranteeing vaccine & produce integrity across rural routes.'],
      ['QA-IL-06', 'Hardware', 'Kinetic Energy Harvester Tile Array', 'Piezo/electromagnetic floor module powering low-draw campus corridor indicators.'],
      ['QA-IL-07', 'Open Track', 'Wildcard Hardware & IoT Prototype', 'Original connected device or sensor system engineered for measurable real-world impact.']
    ]
  },
  III: {
    name: 'Gaming Zone',
    guardian: 'The Demogorgon',
    tracks: ['Game Dev', 'XR / VR', 'Simulation'],
    statements: [
      ['QA-GZ-01', 'Game Dev', 'Procedural Upside-Down Survival Engine', 'Co-op survival prototype featuring dynamic darkness lighting and adaptive enemy AI.'],
      ['QA-GZ-02', 'XR / VR', 'WebXR Virtual Science & Lab Simulator', 'Browser-accessible interactive physics/chemistry lab allowing safe remote experimentation.'],
      ['QA-GZ-03', 'Simulation', 'Traffic & Crowd Evacuation Digital Twin', 'Real-time agent simulation testing emergency exit bottlenecks for large campus venues.'],
      ['QA-GZ-04', 'Game Dev', 'Adaptive Audio-Reactive Rhythm Arena', 'Procedural combat arena synchronized to synthwave stems with low-latency input scoring.'],
      ['QA-GZ-05', 'XR / VR', 'Spatial Sign-Language Training Studio', 'Camera-tracked gesture coach teaching foundational sign language through gamified quests.'],
      ['QA-GZ-06', 'Simulation', 'Drone & Rover Physics Sandbox', 'Deterministic WebGL simulator for testing path-planning algorithms in cluttered interiors.'],
      ['QA-GZ-07', 'Open Track', 'Wildcard Interactive Experience', 'Original playable build, shader showcase, or spatial simulation built for live demo-pit play.']
    ]
  },
  IV: {
    name: 'Robotics World',
    guardian: 'The Demodog',
    tracks: ['Autonomous', 'Drones', 'Embedded'],
    statements: [
      ['QA-RW-01', 'Autonomous', 'GPS-Denied Tunnel Mapping Rover', 'SLAM-capable ground bot navigating low-light corridors and streaming live 2D occupancy maps.'],
      ['QA-RW-02', 'Drones', 'Autonomous Crop & Thermal Scout UAV', 'Waypointed aerial platform identifying thermal anomalies or agricultural stress zones.'],
      ['QA-RW-03', 'Embedded', 'Precision Pick-and-Sort Vision Arm', 'Low-cost 4-DOF manipulator sorting e-waste components using edge computer vision.'],
      ['QA-RW-04', 'Autonomous', 'Line-Free Warehouse Swarm Couriers', 'Two-bot coordinated payload transfer avoiding dynamic obstacles with ultra-wideband ranging.'],
      ['QA-RW-05', 'Embedded', 'Self-Balancing Stair & Curb Climber', 'Articulated chassis mechanism delivering lightweight packages across uneven campus steps.'],
      ['QA-RW-06', 'Drones', 'Tethered Persistent Relay Micro-Drone', 'Rapid-deploy aerial repeater restoring Wi-Fi/radio links during field emergencies.'],
      ['QA-RW-07', 'Open Track', 'Wildcard Autonomous Machine', 'Original electromechanical build demonstrating reliable closed-loop autonomy on finale night.']
    ]
  }
};

let activeDimFilter = 'ALL';
const psModal  = $('#psModal');
const regModal = $('#regModal');

function openModal(el) {
  if (!el) return;
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal(el) {
  if (!el) return;
  el.classList.remove('open');
  el.setAttribute('aria-hidden', 'true');
  if (!drawer.classList.contains('open') &&
      !psModal?.classList.contains('open') &&
      !regModal?.classList.contains('open')) {
    document.body.style.overflow = '';
  }
}

function renderPsModal(dimKey) {
  activeDimFilter = DIMENSIONS[dimKey] ? dimKey : 'ALL';
  $$('.ps-tab').forEach(tab => {
    const active = tab.dataset.dimTab === activeDimFilter;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const banner = $('#psBanner');
  const list   = $('#psList');
  if (activeDimFilter === 'ALL') {
    banner.innerHTML = '<span>Showing <strong>28 Problem Statements</strong> across all 4 Dimensions</span><span>Select any track to filter</span>';
  } else {
    const d = DIMENSIONS[activeDimFilter];
    banner.innerHTML = `<span><strong>${d.name}</strong> · Guarded by <em>${d.guardian}</em></span><span>${d.tracks.join(' · ')}</span>`;
  }

  const keys = activeDimFilter === 'ALL' ? ['I', 'II', 'III', 'IV'] : [activeDimFilter];
  const cards = [];
  keys.forEach(k => {
    const d = DIMENSIONS[k];
    d.statements.forEach(([id, tag, title, desc]) => {
      cards.push(`
        <article class="ps-item">
          <div class="ps-item-top">
            <span class="ps-id">${id} · DIM ${k}</span>
            <span class="ps-tag">${tag}</span>
          </div>
          <h4>${title}</h4>
          <p>${desc}</p>
        </article>
      `);
    });
  });
  list.innerHTML = cards.join('');
}

function openPsModal(dimKey = 'ALL') {
  renderPsModal(dimKey);
  openModal(psModal);
}

$$('.ps-tab').forEach(tab => tab.addEventListener('click', () => renderPsModal(tab.dataset.dimTab)));
$$('[data-open-dim]').forEach(btn => btn.addEventListener('click', () => openPsModal(btn.dataset.openDim)));

// Hero pillar hover preview: shifts hero rift mood & shows guardian hint
const heroEl = $('#home');
const pillarHint = $('#pillarHint');
const defaultHint = pillarHint?.textContent || '';
$$('.hpill[data-open-dim]').forEach(pill => {
  const dimKey = pill.dataset.openDim;
  const d = DIMENSIONS[dimKey];
  if (!d) return;
  const activate = () => {
    if (heroEl) heroEl.dataset.mood = dimKey;
    if (pillarHint) {
      pillarHint.textContent = `DIM ${dimKey} · Guarded by ${d.guardian} — ${d.tracks.join(' · ')}`;
      pillarHint.classList.add('is-active');
    }
  };
  const reset = () => {
    if (heroEl) delete heroEl.dataset.mood;
    if (pillarHint) {
      pillarHint.textContent = defaultHint;
      pillarHint.classList.remove('is-active');
    }
  };
  pill.addEventListener('mouseenter', activate);
  pill.addEventListener('focus', activate);
  pill.addEventListener('mouseleave', reset);
  pill.addEventListener('blur', reset);
});
$('#openAllPs')?.addEventListener('click', () => openPsModal('ALL'));
$$('[data-close-modal]').forEach(el => {
  el.addEventListener('click', () => closeModal(el.closest('.q-modal')));
});

$('#psToReg')?.addEventListener('click', () => {
  closeModal(psModal);
  if (activeDimFilter !== 'ALL' && $('#rfDim')) $('#rfDim').value = activeDimFilter;
  openModal(regModal);
});

$('#openRegModal')?.addEventListener('click', () => openModal(regModal));
$('#rfSize')?.addEventListener('change', e => {
  $('#rfFee').textContent = e.target.value === '6' ? '₹700' : '₹600';
});

$('#regForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const team = $('#rfTeam').value.trim();
  const dim  = DIMENSIONS[$('#rfDim').value]?.name || 'Tech Arena';
  const fee  = $('#rfFee').textContent;
  closeModal(regModal);
  e.target.reset();
  $('#rfFee').textContent = '₹600';
  showToast(`PASS RESERVED // ${team.toUpperCase()} · ${dim} (${fee})`);
});

/* Latest Updates Signal Popover */
const updBtn = $('#updBtn');
const updPop = $('#updPop');
function setUpdatesOpen(open) {
  if (!updBtn || !updPop) return;
  updPop.classList.toggle('open', open);
  updPop.setAttribute('aria-hidden', String(!open));
  updBtn.setAttribute('aria-expanded', String(open));
}
updBtn?.addEventListener('click', e => {
  e.stopPropagation();
  setUpdatesOpen(!updPop.classList.contains('open'));
});
$('#updClose')?.addEventListener('click', () => setUpdatesOpen(false));
document.addEventListener('click', e => {
  if (updPop?.classList.contains('open') && !updPop.contains(e.target) && e.target !== updBtn) {
    setUpdatesOpen(false);
  }
});

/* ════════════════════════════════
   BACK TO TOP
════════════════════════════════ */
$('#btt').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

/* ════════════════════════════════
   CINEMATIC MULTI-BEAT INTRO & IRIS WIPE
════════════════════════════════ */
const itChars = split($('#it'), 'wc');
const beats = $$('.intro-beat');
const dots  = $$('.intro-dots span');
const fill  = $('#introFill');
const pct   = $('#introPct');

const setBeat = idx => {
  beats.forEach((b, i) => b.classList.toggle('on', i === idx));
  dots.forEach((d, i) => d.classList.toggle('on', i === idx));
};

gsap.set(['#it', '#enter'], { autoAlpha: 0 });
gsap.set('#ip', { scale: .35, opacity: .9 });

const prog = { p: 0 };
const introTl = gsap.timeline({ delay: .25 });
introTl
  .to('#ip', { scale: 1, duration: 2.8, ease: 'power2.out' }, 0)
  .set('#it', { autoAlpha: 1 }, 0)
  .from(itChars, { opacity: 0, y: 24, filter: 'blur(8px)', stagger: .03, duration: .75, ease: 'power3.out' }, 0)
  .to(prog, {
    p: 100, duration: 3.6, ease: 'power1.inOut',
    onUpdate() {
      const v = Math.round(prog.p);
      if (fill) fill.style.transform = `scaleX(${(v / 100).toFixed(3)})`;
      if (pct)  pct.textContent = `TUNING SIGNAL · ${String(v).padStart(3, '0')}%`;
    }
  }, .15)
  .call(() => setBeat(0), null, .15)
  .call(() => setBeat(1), null, 1.55)
  .call(() => setBeat(2), null, 2.95)
  .to('#enter', { autoAlpha: 1, duration: .6, ease: 'power2.out' }, 1.2);

function spawnHeroRiftPulse(x = innerWidth * .5, y = innerHeight * .44, maxScale = 2.6, startOpacity = .7) {
  const pulseHost = $('#riftPulseHost');
  if (!pulseHost || reducedMotion) return;
  const rect = pulseHost.getBoundingClientRect();
  const ring = document.createElement('span');
  ring.className = 'rift-pulse';
  ring.style.left = (x - rect.left) + 'px';
  ring.style.top  = (y - rect.top) + 'px';
  pulseHost.appendChild(ring);
  gsap.fromTo(ring,
    { scale: .25, opacity: startOpacity },
    { scale: maxScale, opacity: 0, duration: 1.05, ease: 'power2.out', onComplete: () => ring.remove() }
  );
}

function openGate(animateBreach = false) {
  if (opened) return;
  opened = true;
  introTl.kill();
  const introEl = $('#intro');
  const done = () => {
    introEl?.remove();
    document.body.classList.remove('lock');
    heroIn();
  };
  if (reducedMotion || !introEl) {
    done();
    return;
  }

  if (!animateBreach) {
    document.body.classList.remove('lock');
    heroIn();
    introEl.classList.add('is-iris');
    setTimeout(() => introEl?.remove(), 980);
    return;
  }

  introEl.classList.add('is-breaching');
  $('#enter')?.classList.add('is-entering');
  if (pct) {
    pct.textContent = 'GATE BREACHED · CROSSING RIFT';
    pct.style.color = 'var(--blue)';
  }
  triggerSporeSurge();
  triggerRift3DWarp();

  const tl = gsap.timeline({
    onComplete: () => introEl?.remove()
  });

  tl.to('#ip', { scale: 2.4, opacity: 1, duration: .55, ease: 'power3.in' }, 0)
    .to('.gyro-3d', {
      z: 480, scale: 2.25, rotationX: 28, rotationY: -38, opacity: 0,
      duration: .72, ease: 'power3.in'
    }, 0)
    .to('.gate-seam', { opacity: 1, scaleY: 1, scaleX: 1, duration: .2, ease: 'power3.out' }, .04)
    .to('.gate-seam', { scaleX: 28, opacity: 0, duration: .45, ease: 'power2.in' }, .22)
    .fromTo('.gate-ring.r1',
      { scale: .25, opacity: .95 },
      { scale: 3.6, opacity: 0, duration: .8, ease: 'power3.out' }, .06)
    .fromTo('.gate-ring.r2',
      { scale: .2, opacity: .85 },
      { scale: 4.2, opacity: 0, duration: .9, ease: 'power3.out' }, .16)
    .to('.gate-flash', { opacity: .85, duration: .14, ease: 'power2.out' }, .18)
    .to('.gate-flash', { opacity: 0, duration: .55, ease: 'power2.out' }, .32)
    .to(['.intro-core', '#skip'], {
      z: 180, rotationX: 12, scale: 1.08, opacity: 0, filter: 'blur(8px)', duration: .34, ease: 'power2.in'
    }, .1)
    .call(() => {
      document.body.classList.remove('lock');
      introEl.classList.add('is-iris');
      spawnHeroRiftPulse();
      heroIn();
    }, null, .3)
    .fromTo('.hero-in',
      { z: -150, rotationX: 8, transformPerspective: 1100 },
      {
        z: 0, rotationX: 0, duration: 1.05, ease: 'power3.out',
        onComplete: () => { if (window.scrollY < 5) gsap.set('.hero-in', { clearProps: 'transform' }); }
      }, .3)
    .fromTo('.hero-sky',
      { scale: 1.14, filter: 'brightness(1.45)' },
      { scale: 1, filter: 'brightness(1)', duration: 1.05, ease: 'power3.out', clearProps: 'transform,filter' }, .3)
    .fromTo('#forest',
      { scale: 1.08, opacity: .35 },
      { scale: 1, opacity: 1, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity' }, .3)
    .fromTo('#nav-wrap',
      { y: -22, opacity: 0 },
      { y: 0, opacity: 1, duration: .75, ease: 'power3.out', clearProps: 'transform,opacity' }, .48)
    .to({}, { duration: .35 });
}

$('#enter').onclick = () => openGate(true);
$('#skip').onclick  = () => openGate(false);
