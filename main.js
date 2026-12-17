/* ══════════════════════════════════════════════
   QUANTUM ARENA 2.0 — main.js
   Stranger Things / Upside Down theme
══════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

let started = false;
let opened  = false;

/* ════════════════════════════════
   UTILS
════════════════════════════════ */
const split = (el, by) => {
  const t = el.textContent.trim();
  el.innerHTML = by === 'w'
    ? t.split(' ').map(w => `<span class="w"><span class="ch">${w}</span></span>`).join(' ')
    : [...t].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  return el.querySelectorAll('.ch');
};

const type = (el, txt) => {
  const o = { n: 0 };
  return gsap.to(o, {
    n: txt.length, duration: txt.length * .05, ease: 'none',
    onUpdate() { el.textContent = txt.slice(0, Math.round(o.n)); }
  });
};

/* ════════════════════════════════
   SOUND  (YouTube iframe + Web Audio fallback)
════════════════════════════════ */
const Snd = {
  player: null, apiReady: false, on: false,
  audioCtx: null, fallbackMaster: null,
  start: 0, end: 30,

  initFallback() {
    if (this.audioCtx) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const c = this.audioCtx  = new C();
    const master = c.createGain();
    const filter = c.createBiquadFilter();
    master.gain.value = 0;
    filter.type = 'lowpass';
    filter.frequency.value = 850;
    filter.connect(master);
    master.connect(c.destination);
    const notes = [110, 146.83, 164.81, 196, 220, 196, 164.81, 146.83];
    notes.forEach((freq, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = i % 2 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      g.gain.value = i === 0 ? .09 : .018;
      osc.connect(g); g.connect(filter); osc.start();
    });
    const lfo = c.createOscillator(), lfoG = c.createGain();
    lfo.frequency.value = .11; lfoG.gain.value = 350;
    lfo.connect(lfoG); lfoG.connect(filter.frequency); lfo.start();
    this.fallbackMaster = master;
  },

  setFallback(on) {
    if (!this.audioCtx) this.initFallback();
    if (!this.audioCtx) return;
    const c = this.audioCtx;
    c.resume();
    this.fallbackMaster.gain.cancelScheduledValues(c.currentTime);
    this.fallbackMaster.gain.setValueAtTime(this.fallbackMaster.gain.value, c.currentTime);
    this.fallbackMaster.gain.linearRampToValueAtTime(on ? .11 : 0, c.currentTime + .8);
  },

  init() {
    if (this.apiReady && this.player) return;
    if (!window.YT || !window.YT.Player) return;
    this.apiReady = true;
    this.player = new YT.Player('ytbg', {
      width: 1, height: 1, videoId: 'OUSck6CUKOg',
      playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: e => { e.target.setVolume(35); if (Snd.on) e.target.playVideo(); },
        onStateChange: e => {
          if (e.data === YT.PlayerState.ENDED ||
              (e.data === YT.PlayerState.PAUSED && Snd.on && e.target.getCurrentTime() >= Snd.end))
            Snd.loopClip();
        }
      }
    });
  },

  loopClip() {
    if (!this.player || !this.on) return;
    this.player.seekTo(this.start, true);
    this.player.playVideo();
  },

  set(on) {
    this.on = on;
    if (on) {
      this.initFallback(); this.setFallback(true); this.init();
      if (this.player) { this.player.seekTo(this.start, true); this.player.setVolume(35); this.player.playVideo(); }
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        if (this.player && typeof this.player.getPlayerState === 'function') {
          const st = this.player.getPlayerState();
          if (st === YT.PlayerState.PLAYING) this.setFallback(false);
          else if (st === -1 || st === YT.PlayerState.PAUSED) this.setFallback(true);
        }
        if (this.player && typeof this.player.getCurrentTime === 'function' &&
            this.player.getCurrentTime() >= this.end) this.loopClip();
      }, 250);
    } else {
      this.setFallback(false);
      if (this.player) this.player.pauseVideo();
      clearInterval(this.timer);
    }
    $('#snd').classList.toggle('on', on);
    $('#snd').setAttribute('aria-pressed', on);
    $('#sl').textContent = on ? 'SOUND ON' : 'SOUND OFF';
  }
};

window.onYouTubeIframeAPIReady = () => Snd.init();
$('#snd').onclick = () => Snd.set(!Snd.on);

/* ════════════════════════════════
   PROCEDURAL FOREST (SVG)
════════════════════════════════ */
(() => {
  let d = '';
  const br = (x, y, l, a, w, n) => {
    if (n < 0 || l < 6) return;
    const x2 = x + Math.sin(a) * l, y2 = y - Math.cos(a) * l;
    d += `<line x1="${x|0}" y1="${y|0}" x2="${x2|0}" y2="${y2|0}" stroke-width="${w.toFixed(1)}"/>`;
    br(x2, y2, l * .74, a - .4 - Math.random() * .35, w * .7, n - 1);
    br(x2, y2, l * .74, a + .4 + Math.random() * .35, w * .7, n - 1);
    if (Math.random() < .2) br(x2, y2, l * .6, a + (Math.random() - .5) * .3, w * .6, n - 1);
  };
  for (let i = 0; i < 15; i++)
    br(i * 110 + Math.random() * 60, 900, 190 + Math.random() * 170, (Math.random() - .5) * .12, 9 + Math.random() * 10, 5);
  $('#forest').innerHTML = `<g stroke="#030303" stroke-linecap="round">${d}</g><rect y="865" width="1600" height="40" fill="#030303"/>`;
})();

/* ════════════════════════════════
   ASH / PARTICLE CANVAS
════════════════════════════════ */
(() => {
  const c = $('#ash'), ctx = c.getContext('2d');
  let W, H;
  const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  rs(); addEventListener('resize', rs);
  const P = Array.from({ length: 110 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: Math.random() * 2.2 + .4,
    v: Math.random() * .5 + .15,
    ph: Math.random() * 6, a: Math.random() * .6 + .2,
    red: Math.random() < .3
  }));
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= p.v; p.ph += .01; p.x += Math.sin(p.ph) * .4;
      if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
      ctx.fillStyle = p.red ? `rgba(255,60,60,${p.a})` : `rgba(220,200,200,${p.a * .5})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    requestAnimationFrame(loop);
  })();
})();

/* ════════════════════════════════
   LIGHTNING
════════════════════════════════ */
function strike() {
  let sx = 200 + Math.random() * 1200, y = 0, d = `M${sx} 0`;
  while (y < 520) { sx += (Math.random() - .5) * 90; y += 30 + Math.random() * 40; d += `L${sx|0} ${y|0}`; }
  const b = $('#bolt'), f = $('#flash');
  b.setAttribute('d', d);
  b.style.stroke = Math.random() < .25 ? '#00D9FF' : '#ff4040';
  gsap.timeline()
    .to(b, { opacity: 1, duration: .04 })
    .to(f, { opacity: .5, duration: .04 }, 0)
    .to(f, { opacity: .12, duration: .06 })
    .to(f, { opacity: .45, duration: .04 })
    .to([b, f], { opacity: 0, duration: .6, ease: 'power2.out' });
}
(function lightningLoop() {
  setTimeout(() => { if (started && !document.hidden) strike(); lightningLoop(); }, 2500 + Math.random() * 5000);
})();

/* ════════════════════════════════
   HERO — title animation + glitch + parallax
════════════════════════════════ */
$$('#title .ln').forEach(l => split(l, 'c'));
$$('#title .ln:last-child .ch').slice(-3).forEach(c => c.classList.add('r'));
gsap.set('#title .ch,.hf', { opacity: 0 });

function heroIn() {
  started = true;
  ScrollTrigger.refresh();
  gsap.timeline()
    .fromTo('#title .ch',
      { yPercent: 120, rotateX: -80, opacity: 0, filter: 'blur(12px)' },
      { yPercent: 0, rotateX: 0, opacity: 1, filter: 'blur(0px)', stagger: .05, duration: 1, ease: 'power4.out' })
    .fromTo('.hf', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .15, duration: .8 }, '-=.4');
  setTimeout(strike, 500);
}

// Glitch
setInterval(() => {
  if (!started) return;
  gsap.timeline()
    .to('#title', { x: (Math.random() - .5) * 14, skewX: (Math.random() - .5) * 10, textShadow: '-4px 0 #00D9FF,4px 0 #C1121F', duration: .05 })
    .to('#title', { x: 0, skewX: 0, textShadow: '0 0 18px #C1121F,0 0 60px #8B0000', duration: .1 });
}, 3400);

// Parallax layers
const qs = $$('[data-d]').map(l => [
  gsap.quickTo(l, 'x', { duration: 1, ease: 'power3' }),
  gsap.quickTo(l, 'y', { duration: 1, ease: 'power3' }),
  +l.dataset.d
]);
$('#home').addEventListener('mousemove', e => {
  const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
  qs.forEach(([qx, qy, d]) => { qx(-nx * d); qy(-ny * d); });
  gsap.to('#tw', { rotationY: nx * 8, rotationX: -ny * 6, transformPerspective: 900, duration: .8 });
});

/* ════════════════════════════════
   SCROLL REVEALS
════════════════════════════════ */
// Section headings — word-by-word
$$('.rv').forEach(el => {
  const w = split(el, 'w');
  gsap.from(w, { yPercent: 110, opacity: 0, stagger: .07, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
});

// Generic fade-up (CSS class .fade)
// We use IntersectionObserver so it works for dynamically added .fade elements too
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); fadeObserver.unobserve(e.target); } });
}, { threshold: .15 });
$$('.fade').forEach(el => fadeObserver.observe(el));

// Cards entrance
gsap.from('.card', { y: 90, opacity: 0, stagger: .14, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.grid', start: 'top 85%' } });

// Prize cards
gsap.from('.prize-card', { y: 60, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.prize-row', start: 'top 85%' } });

// Register portal
gsap.from('#register .portal.rp', { scale: .2, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#register', start: 'top bottom', end: 'center center', scrub: 1 } });

/* ════════════════════════════════
   CARD 3-D TILT
════════════════════════════════ */
$$('.card').forEach(c => {
  c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    gsap.to(c, { rotationY: (px - .5) * 18, rotationX: (.5 - py) * 18, transformPerspective: 800, duration: .4 });
    c.style.setProperty('--mx', px * 100 + '%');
    c.style.setProperty('--my', py * 100 + '%');
  });
  c.addEventListener('mouseleave', () => gsap.to(c, { rotationX: 0, rotationY: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
});

/* ════════════════════════════════
   STATS COUNTER
════════════════════════════════ */
$$('.stat-n').forEach(el => {
  const target = +el.dataset.target;
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', once: true,
    onEnter() {
      gsap.to({ n: 0 }, {
        n: target, duration: 2, ease: 'power2.out',
        onUpdate() { el.textContent = Math.round(this.targets()[0].n); }
      });
    }
  });
});

/* ════════════════════════════════
   NAV SCROLL STATE
════════════════════════════════ */
const nav = $('#nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 60);
  $('#btt').classList.toggle('show', scrollY > 400);
}, { passive: true });

/* ════════════════════════════════
   MOBILE DRAWER
════════════════════════════════ */
const drawer  = $('#drawer');
const overlay = $('#drawerOverlay');
const ham     = $('#ham');

const openDrawer  = () => { drawer.classList.add('open');  overlay.classList.add('show');  document.body.style.overflow = 'hidden'; };
const closeDrawer = () => { drawer.classList.remove('open'); overlay.classList.remove('show'); document.body.style.overflow = ''; };

ham.addEventListener('click', openDrawer);
$('#drawerClose').addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);

/* ════════════════════════════════
   SMOOTH-SCROLL NAV (all data-go links)
════════════════════════════════ */
$$('[data-go]').forEach(b => b.addEventListener('click', () => {
  if (!opened) return;
  closeDrawer();
  const target = document.getElementById(b.dataset.go);
  if (target) target.scrollIntoView({ behavior: 'smooth' });
}));

/* ════════════════════════════════
   BACK TO TOP
════════════════════════════════ */
$('#btt').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ════════════════════════════════
   CINEMATIC INTRO
════════════════════════════════ */
const itChars = split($('#it'), 'c');
gsap.set(['#it', '#enter'], { autoAlpha: 0 });
gsap.set('#ip', { scale: 0, opacity: .95 });

const introTl = gsap.timeline({ delay: .6 });
introTl
  .add(type($('#l1'), 'TRANSMISSION RECEIVED...'))
  .to({}, { duration: .6 })
  .add(type($('#l2'), 'THE GATE IS OPENING...'))
  .to('#ip', { scale: 1, duration: 2.6, ease: 'power3.inOut' }, '-=.2')
  .set('#it', { autoAlpha: 1 }, '-=1.2')
  .from(itChars, { opacity: 0, y: 30, filter: 'blur(10px)', stagger: .05, duration: .8 }, '<')
  .to('#enter', { autoAlpha: 1, duration: .8 }, '-=.2');

function openGate(sound) {
  if (opened) return;
  opened = true;
  introTl.kill();
  if (sound) Snd.set(true);
  const done = () => {
    $('#intro').remove();
    document.body.classList.remove('lock');
    heroIn();
  };
  if (sound) {
    gsap.timeline()
      .to('#ip', { scale: 7, duration: 1.3, ease: 'power3.in' })
      .to('#intro', { opacity: 0, duration: .7 }, '-=.4')
      .add(done);
  } else {
    gsap.to('#intro', { opacity: 0, duration: .5, onComplete: done });
  }
}

$('#enter').onclick = () => openGate(true);
$('#skip').onclick  = () => openGate(false);

/* ════════════════════════════════
   AUTO-PAUSE SOUND WHEN HERO LEAVES VIEW
════════════════════════════════ */
new IntersectionObserver(entries => {
  if (!entries.some(e => e.isIntersecting && e.intersectionRatio > .25) && Snd.on) Snd.set(false);
}, { threshold: [0, .25, .5, .75] }).observe($('#home'));
