/* Noel Dinner 2026 — interactions + Santa's Present Rush */
(() => {
  'use strict';

  // 25 Dec 2026, 21:00 Europe/Berlin (CET, UTC+1) = 20:00 UTC
  const EVENT_START = Date.UTC(2026, 11, 25, 20, 0, 0);
  const EVENT_END = Date.UTC(2026, 11, 26, 2, 0, 0);
  const TITLE = 'Noel Dinner 2026';
  const LOCATION = 'Josef-Wirth-Weg 21';
  const SHARE_TEXT = "You're invited to Noel Dinner 2026 🎄 25 December, from 9 PM. Bring a Christmas-themed dish, your Secret Santa present and something to drink!";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => motionQuery.matches;
  const store = {
    get(k, area = 'local') { try { return window[area + 'Storage'].getItem(k); } catch { return null; } },
    set(k, v, area = 'local') { try { window[area + 'Storage'].setItem(k, v); } catch { /* ignore */ } },
  };

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2800);
  }

  /* ---------- Sparkles ---------- */
  function sparkle(x, y, count = 10) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      s.innerHTML = '<svg aria-hidden="true"><use href="#i-star"/></svg>';
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      document.body.appendChild(s);
      const a = (Math.PI * 2 * i) / count + Math.random() * .5;
      const d = 40 + Math.random() * 60;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(${.6 + Math.random() * .8}) rotate(${Math.random() * 180}deg)`, opacity: 0 },
      ], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove();
    }
  }
  const centerOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---------- Envelope intro: shake your phone to open ---------- */
  const intro = $('#intro');
  const envelope = $('#envelope');
  const seal = $('#seal');
  const hint = $('#intro-hint');
  const heroTitle = $('#hero-title');
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const hasMotion = 'DeviceMotionEvent' in window;
  const needsPermission = hasMotion && typeof DeviceMotionEvent.requestPermission === 'function';
  let opened = false, listening = false, permissionAsked = false, gotMotion = false;
  let energy = 0, lastMag = null, lastT = 0;

  function setHint(text, state) {
    hint.textContent = text;
    if (state) hint.dataset.state = state; else delete hint.dataset.state;
  }
  function stopListening() {
    if (!listening) return;
    window.removeEventListener('devicemotion', onMotion);
    listening = false;
  }
  function onIntroKey(e) {
    if (e.key === 'Escape') openInvite(false);
    if (e.key === 'Tab') { e.preventDefault(); seal.focus(); }
  }
  function openInvite(animated) {
    if (opened) return;
    opened = true;
    stopListening();
    store.set('noel-opened', '1', 'session');
    envelope.style.transform = '';
    seal.style.setProperty('--p', '1');
    const finish = () => {
      intro.hidden = true;
      document.body.classList.remove('is-locked');
      heroTitle.focus({ preventScroll: true });
      document.removeEventListener('keydown', onIntroKey);
    };
    if (!animated || reducedMotion()) { finish(); return; }
    if (navigator.vibrate) { try { navigator.vibrate(40); } catch { /* ignore */ } }
    envelope.classList.add('is-open');
    setHint('Ho ho ho!');
    sparkle(...centerOf(seal), 14);
    setTimeout(() => intro.classList.add('is-leaving'), 1900);
    setTimeout(finish, 2600);
  }
  function onMotion(e) {
    const a = e.accelerationIncludingGravity || e.acceleration;
    if (!a || a.x == null) return;
    gotMotion = true;
    const now = performance.now();
    const dt = lastT ? Math.min(.1, (now - lastT) / 1000) : 0;
    lastT = now;
    const mag = Math.hypot(a.x, a.y, a.z || 0);
    energy = Math.max(0, energy - dt * .45);
    if (lastMag !== null) {
      const jerk = Math.abs(mag - lastMag);
      if (jerk > 4) energy = Math.min(1, energy + Math.min(.03, (jerk - 4) * .008));
    }
    lastMag = mag;
    seal.style.setProperty('--p', energy.toFixed(3));
    if (!reducedMotion()) {
      const r = (Math.random() - .5) * 10 * energy;
      const x = (Math.random() - .5) * 14 * energy;
      envelope.style.transform = 'translateX(' + x.toFixed(1) + 'px) rotate(' + r.toFixed(2) + 'deg)';
    }
    if (energy > .2) setHint('Keep shaking!', 'shake');
    if (energy >= 1) openInvite(true);
  }
  function startListening() {
    window.addEventListener('devicemotion', onMotion);
    listening = true;
    setHint('Shake your phone to open', 'shake');
    setTimeout(() => { if (!gotMotion && !opened) setHint('Tap the seal to open'); }, 2500);
  }
  function onSeal() {
    if (needsPermission && coarse && !permissionAsked && !reducedMotion()) {
      permissionAsked = true;
      DeviceMotionEvent.requestPermission()
        .then((state) => { if (state === 'granted') startListening(); else openInvite(true); })
        .catch(() => openInvite(true));
      return;
    }
    openInvite(true);
  }

  if (!store.get('noel-opened', 'session')) {
    intro.hidden = false;
    document.body.classList.add('is-locked');
    seal.focus({ preventScroll: true });
    if (coarse && hasMotion && !reducedMotion()) {
      if (needsPermission) setHint('Tap the seal, then shake your phone');
      else startListening();
    } else {
      setHint(coarse ? 'Tap the seal to open' : 'Click the seal to open');
    }
    seal.addEventListener('click', onSeal);
    document.addEventListener('keydown', onIntroKey);
  }

  /* ---------- Countdown ---------- */
  const cd = $('#countdown');
  const cdMsg = $('#countdown-message');
  const units = ['days', 'hours', 'minutes', 'seconds'].map((u) => $(`[data-unit="${u}"]`, cd));
  let lastLabelMinute = -1;
  const pad = (n) => String(n).padStart(2, '0');
  function setUnit(el, val) {
    if (el.textContent === val) return;
    el.textContent = val;
    if (!reducedMotion()) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  }
  function updateCountdown() {
    const now = Date.now();
    if (now >= EVENT_END) { cd.hidden = true; cdMsg.textContent = 'That was magical. Same time next year?'; return false; }
    if (now >= EVENT_START) { cd.hidden = true; cdMsg.textContent = "It's happening! Get over here."; return true; }
    let diff = Math.floor((EVENT_START - now) / 1000);
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = diff - m * 60;
    [d, h, m, s].forEach((v, i) => setUnit(units[i], pad(v)));
    if (m !== lastLabelMinute) {
      lastLabelMinute = m;
      cd.setAttribute('aria-label', `Countdown: ${d} days, ${h} hours and ${m} minutes until Noel Dinner`);
    }
    if (d === 0 && !cdMsg.textContent) cdMsg.textContent = "It's today! Preheat the oven.";
    return true;
  }
  if (updateCountdown()) setInterval(updateCountdown, 1000);

  /* ---------- String lights ---------- */
  const lights = $('#lights');
  function buildLights() {
    lights.innerHTML = '';
    const w = lights.clientWidth;
    const swags = w < 600 ? 2 : 4;
    const sag = w < 600 ? 40 : 54;
    const top = 4;
    const seg = w / swags;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const path = document.createElementNS(ns, 'path');
    let d = `M0 ${top}`;
    for (let i = 0; i < swags; i++) d += ` Q${i * seg + seg / 2} ${top + sag * 2} ${(i + 1) * seg} ${top}`;
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#5e0a14');
    path.setAttribute('stroke-width', '2');
    svg.appendChild(path);
    lights.appendChild(svg);
    const colors = ['#ffd36b', '#ffffff', '#7ee0a1', '#ffe9b0', '#ff9f43', '#9fd0ff'];
    const per = w < 600 ? 7 : 8;
    let k = 0;
    for (let i = 0; i < swags; i++) {
      for (let j = 1; j < per; j++) {
        const t = j / per;
        const b = document.createElement('span');
        b.className = 'bulb';
        b.style.left = (i * seg + t * seg) + 'px';
        b.style.top = (top + 4 * (1 - t) * t * sag + 2) + 'px';
        b.style.setProperty('--c', colors[k++ % colors.length]);
        b.style.setProperty('--r', (Math.atan((1 - 2 * t) * sag * 4 / seg) * 180 / Math.PI) + 'deg');
        b.style.setProperty('--d', (2 + Math.random() * 2.4).toFixed(2) + 's');
        b.style.setProperty('--delay', (-Math.random() * 3).toFixed(2) + 's');
        b.addEventListener('click', () => { b.classList.remove('is-popped'); void b.offsetWidth; b.classList.add('is-popped'); sparkle(...centerOf(b), 6); });
        lights.appendChild(b);
      }
    }
  }

  /* ---------- Icicles ---------- */
  function buildIcicles() {
    let seed = 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    $$('.icicles path').forEach((p) => {
      let d = 'M0 0 H1200 V8';
      for (let x = 1200; x > 0;) {
        const step = 18 + rnd() * 26;
        const depth = 14 + rnd() * 44;
        d += ` L${(x - step * .35).toFixed(1)} 8 L${(x - step * .5).toFixed(1)} ${depth.toFixed(1)} L${(x - step * .65).toFixed(1)} 8`;
        x -= step;
      }
      p.setAttribute('d', d + ' L0 8 Z');
    });
  }
  buildIcicles();

  /* ---------- Snow ---------- */
  const canvas = $('#snow');
  const toggle = $('#snow-toggle');
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let snowOn = false;
  let rafId = null;
  let W = 0, H = 0;
  function sizeSnow() {
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const target = Math.round(Math.min(150, (W * H) / 9500));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }
  function makeFlake(anywhere) {
    const r = Math.random() * 2.6 + .9;
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, r, vy: .35 + r * .28 + Math.random() * .3, vx: Math.random() * .4 - .2, phase: Math.random() * Math.PI * 2, o: .55 + Math.random() * .45 };
  }
  let last = 0;
  function frame(t) {
    const dt = Math.min(48, t - (last || t)) / 16.67; last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = .8;
    ctx.strokeStyle = 'rgba(170, 180, 205, .55)';
    for (const f of flakes) {
      f.phase += .012 * dt;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.phase) * .35) * dt;
      if (f.y > H + 10) Object.assign(f, makeFlake(false));
      if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${f.o})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      if (f.r > 1.6) ctx.stroke();
    }
    rafId = requestAnimationFrame(frame);
  }
  const startSnow = () => { if (rafId == null && !document.hidden) { last = 0; rafId = requestAnimationFrame(frame); } };
  const stopSnow = () => { if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; } };
  function setSnow(on, persist) {
    snowOn = on;
    canvas.classList.toggle('is-off', !on);
    toggle.setAttribute('aria-pressed', String(on));
    $('.snow-toggle__label', toggle).textContent = on ? 'Snow on' : 'Snow off';
    toggle.setAttribute('aria-label', on ? 'Turn snowfall off' : 'Turn snowfall on');
    if (on) startSnow(); else setTimeout(() => { if (!snowOn) { stopSnow(); ctx.clearRect(0, 0, W, H); } }, 650);
    if (persist) store.set('noel-snow', on ? 'on' : 'off');
  }
  sizeSnow();
  buildLights();
  const saved = store.get('noel-snow');
  setSnow(saved ? saved === 'on' : !reducedMotion(), false);
  toggle.addEventListener('click', () => { setSnow(!snowOn, true); toast(snowOn ? 'Let it snow.' : 'Snow paused. The weather app is jealous.'); });

  /* ---------- Cracker ---------- */
  const ideas = [
    'Caprese snowmen on skewers: mozzarella, tomato, basil scarves',
    'A pull-apart pizza dough wreath',
    'Brownie Christmas trees with pretzel trunks',
    'A gingerbread house (structural integrity optional)',
    'A cheese board arranged as a Christmas tree',
    'Strawberry Santas with cream beards',
    'Guacamole wreath studded with pomegranate jewels',
    'Puff-pastry star bread, dusted with snow',
    'Reindeer cupcakes with pretzel antlers',
    'Snowman hummus: three bowls, one carrot nose',
    'Melted-snowman cookies (tragic, but delicious)',
    'An antipasti tree on a cone of rosemary',
    'Grinch-green pesto pasta with a single red heart',
    'Mini Yule logs that would make a French grandmother weep',
    'Christmas-pudding rice balls (arancini in disguise)',
    'Sushi wreath with cucumber holly',
    'A meringue snowy village. Show-off.',
    'Candy-cane bruschetta: tomato and mozzarella stripes',
  ];
  const cracker = $('#cracker');
  const ideaEl = $('#cracker-idea');
  let bag = [];
  cracker.addEventListener('click', () => {
    const label = $('.cracker__label', cracker);
    if (cracker.classList.contains('is-pulled')) { cracker.classList.remove('is-pulled'); label.textContent = 'Pull the cracker'; return; }
    cracker.classList.add('is-pulled');
    label.textContent = 'Reset & pull again';
    sparkle(...centerOf(cracker), 12);
    if (!bag.length) bag = ideas.slice().sort(() => Math.random() - .5);
    ideaEl.innerHTML = '';
    const s = document.createElement('strong');
    s.textContent = bag.pop();
    ideaEl.appendChild(s);
  });

  /* ---------- Mystery present ---------- */
  const present = $('#present');
  const presentMsg = $('#present-msg');
  const teases = [
    'Nice try. You have to win it first.',
    "It's… something. Probably wrapped.",
    'Shaking it voids the warranty.',
    'Rumour says it’s very good.',
    'The box has signed an NDA.',
    'Hint: it is not a fruitcake. Probably.',
    'Bribery accepted only in Glühwein.',
    'Patience, little elf.',
  ];
  let teaseIdx = -1;
  let presentBusy = false;
  present.addEventListener('click', () => {
    if (presentBusy) return;
    presentBusy = true;
    teaseIdx = (teaseIdx + 1) % teases.length;
    present.classList.add('is-shaking');
    setTimeout(() => {
      present.classList.remove('is-shaking');
      present.classList.add('is-open');
      sparkle(...centerOf(present), 16);
      presentMsg.textContent = teases[teaseIdx];
    }, reducedMotion() ? 0 : 450);
    setTimeout(() => { present.classList.remove('is-open'); presentBusy = false; }, reducedMotion() ? 600 : 1900);
  });

  /* ---------- Calendar ---------- */
  const toICSDate = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const pageUrl = () => location.href.split('#')[0];
  const calDetails = 'Christmas dinner & Secret Santa, hosted by Can & Vatsal. Bring a Christmas-themed dish for the Food Challenge, your Secret Santa present and your favourite drinks. More drinks, more fun!';
  $('#gcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: TITLE, dates: `${toICSDate(EVENT_START)}/${toICSDate(EVENT_END)}`,
    details: calDetails + '\n\n' + pageUrl(), location: LOCATION, ctz: 'Europe/Berlin',
  }).toString();
  $('#ics').addEventListener('click', () => {
    const esc = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Noel Dinner//2026//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT', 'UID:noel-dinner-2026@noel-dinner', 'DTSTAMP:' + toICSDate(Date.now()),
      'DTSTART:' + toICSDate(EVENT_START), 'DTEND:' + toICSDate(EVENT_END),
      'SUMMARY:' + esc(TITLE + ' 🎄'), 'DESCRIPTION:' + esc(calDetails + '\n\n' + pageUrl()), 'LOCATION:' + esc(LOCATION),
      'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc('Noel Dinner tonight! Is your dish ready?'), 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].map((line) => { const p = []; for (let s = line; s.length; s = s.slice(74)) p.push(s.slice(0, 74)); return p.join('\r\n '); }).join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'noel-dinner-2026.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Calendar file downloaded. See you there!');
  });

  /* ---------- Share ---------- */
  $('#share').addEventListener('click', async () => {
    const url = pageUrl();
    if (navigator.share) {
      try { await navigator.share({ title: TITLE, text: SHARE_TEXT, url }); return; }
      catch (err) { if (err && err.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(`${SHARE_TEXT}\n${url}`); toast('Invitation link copied. Spread the cheer!'); }
    catch { window.prompt('Copy this link:', url); }
  });

  heroTitle.addEventListener('click', (e) => sparkle(e.clientX, e.clientY, 10));
  $$('.btn').forEach((b) => b.addEventListener('click', (e) => { if (e.clientX || e.clientY) sparkle(e.clientX, e.clientY, 6); }));


  /* =========================================================
     SANTA'S PRESENT RUSH
     ========================================================= */
  const gCanvas = $('#game-canvas');
  const gCtx = gCanvas.getContext('2d');
  const gFrame = $('.game__frame');
  const overlay = $('#game-overlay');
  const startBtn = $('#game-start');
  const scoreEl = $('#game-score');
  const timeEl = $('#game-time');
  const bestEl = $('#game-best');
  const msgEl = $('#game-msg');
  const titleEl = $('.game__title', overlay);
  const liveEl = $('#game-live');

  const ROUND = 30;
  const TYPES = [
    { kind: 'gift', weight: 56, pts: 1 },
    { kind: 'cookie', weight: 20, pts: 2 },
    { kind: 'star', weight: 8, pts: 3 },
    { kind: 'coal', weight: 22, pts: -3 },
  ];
  const TOTAL_W = TYPES.reduce((a, t) => a + t.weight, 0);
  const GIFT_COLORS = [['#e8424a', '#a5161d'], ['#3d9a5f', '#134a27'], ['#5aa0ff', '#1b4c88'], ['#f6f7fb', '#c3c8d4']];

  const g = {
    state: 'idle', W: 0, H: 0, s: 1, score: 0, time: ROUND, spawn: 0, items: [], pops: [], shake: 0,
    santa: { x: 0, tx: 0, vx: 0 }, keys: { l: false, r: false }, raf: null, last: 0,
    best: Number(store.get('noel-best') || 0),
    stars: [],
  };
  bestEl.textContent = g.best;

  function gResize() {
    const r = gCanvas.getBoundingClientRect();
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    g.W = r.width; g.H = r.height;
    gCanvas.width = r.width * DPR; gCanvas.height = r.height * DPR;
    gCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.s = Math.max(.65, Math.min(1.25, g.W / 760));
    if (!g.santa.x) g.santa.x = g.santa.tx = g.W / 2;
    g.santa.x = Math.min(Math.max(g.santa.x, 40), g.W - 40);
    g.stars = Array.from({ length: 40 }, () => ({ x: Math.random() * g.W, y: Math.random() * g.H * .6, r: Math.random() * 1.4 + .3, p: Math.random() * 6 }));
    if (g.state !== 'playing') draw(0);
  }

  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

  function drawBackdrop(t) {
    const c = gCtx, { W, H } = g;
    c.clearRect(0, 0, W, H);
    for (const st of g.stars) {
      c.globalAlpha = .4 + .4 * Math.sin(t / 600 + st.p);
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(st.x, st.y, st.r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    // moon glow
    const mg = c.createRadialGradient(W * .82, H * .18, 4, W * .82, H * .18, 70 * g.s);
    mg.addColorStop(0, 'rgba(255,246,210,.95)'); mg.addColorStop(.25, 'rgba(255,240,190,.5)'); mg.addColorStop(1, 'rgba(255,240,190,0)');
    c.fillStyle = mg; c.beginPath(); c.arc(W * .82, H * .18, 70 * g.s, 0, Math.PI * 2); c.fill();
    // snowy ground
    const gy = H - 34 * g.s;
    const sg = c.createLinearGradient(0, gy - 20, 0, H);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#cfdcf0');
    c.fillStyle = sg;
    c.beginPath();
    c.moveTo(0, H); c.lineTo(0, gy);
    c.quadraticCurveTo(W * .25, gy - 18 * g.s, W * .5, gy);
    c.quadraticCurveTo(W * .75, gy + 14 * g.s, W, gy - 6 * g.s);
    c.lineTo(W, H); c.closePath(); c.fill();
  }

  function drawSanta(t) {
    const c = gCtx, s = g.s, x = g.santa.x;
    const groundY = g.H - 30 * s;
    const bob = g.state === 'playing' ? Math.sin(t / 90) * Math.min(1, Math.abs(g.santa.vx) / 200) * 2 : Math.sin(t / 500) * 1.5;
    const lean = Math.max(-.18, Math.min(.18, g.santa.vx / 2200));
    c.save();
    c.translate(x, groundY + bob);
    // shadow
    c.fillStyle = 'rgba(20,40,80,.25)';
    c.beginPath(); c.ellipse(0, 2, 40 * s, 7 * s, 0, 0, Math.PI * 2); c.fill();
    c.rotate(lean);
    c.scale(s, s);
    // boots
    c.fillStyle = '#1f1a1d';
    rr(c, -24, -12, 20, 12, 5); c.fill();
    rr(c, 4, -12, 20, 12, 5); c.fill();
    // body
    let gr = c.createLinearGradient(-30, 0, 30, 0);
    gr.addColorStop(0, '#f0576a'); gr.addColorStop(.55, '#d42a2f'); gr.addColorStop(1, '#8f121f');
    c.fillStyle = gr;
    c.beginPath(); c.ellipse(0, -38, 30, 30, 0, 0, Math.PI * 2); c.fill();
    // fur trim
    c.fillStyle = '#fff';
    rr(c, -30, -16, 60, 9, 5); c.fill();
    rr(c, -3, -66, 6, 52, 3); c.fill();
    // belt
    c.fillStyle = '#1f1a1d'; rr(c, -30, -36, 60, 8, 2); c.fill();
    c.strokeStyle = '#ecc152'; c.lineWidth = 2.5; rr(c, -6, -38, 12, 12, 2); c.stroke();
    // arms raised holding sack
    c.strokeStyle = '#d42a2f'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-24, -52); c.lineTo(-34, -78); c.stroke();
    c.beginPath(); c.moveTo(24, -52); c.lineTo(34, -78); c.stroke();
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(-34, -80, 5.5, 0, Math.PI * 2); c.arc(34, -80, 5.5, 0, Math.PI * 2); c.fill();
    // head
    c.fillStyle = '#f7c9a8';
    c.beginPath(); c.arc(0, -78, 14, 0, Math.PI * 2); c.fill();
    // beard
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(-10, -70, 8, 0, Math.PI * 2); c.arc(10, -70, 8, 0, Math.PI * 2);
    c.arc(0, -64, 10, 0, Math.PI * 2); c.arc(-5, -58, 7, 0, Math.PI * 2); c.arc(5, -58, 7, 0, Math.PI * 2);
    c.fill();
    // face
    c.fillStyle = '#1f1a1d';
    c.beginPath(); c.arc(-5, -80, 1.9, 0, Math.PI * 2); c.arc(5, -80, 1.9, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,110,130,.6)';
    c.beginPath(); c.arc(-9, -75, 3, 0, Math.PI * 2); c.arc(9, -75, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ef8f7c'; c.beginPath(); c.arc(0, -75, 3, 0, Math.PI * 2); c.fill();
    // hat
    c.fillStyle = gr;
    c.beginPath(); c.moveTo(-15, -88); c.quadraticCurveTo(-2, -122, 22, -106); c.lineTo(15, -88); c.closePath(); c.fill();
    c.fillStyle = '#fff';
    rr(c, -17, -93, 34, 8, 4); c.fill();
    c.beginPath(); c.arc(23, -105, 5.5, 0, Math.PI * 2); c.fill();
    // open sack above head
    const sg = c.createLinearGradient(-38, -110, 38, -84);
    sg.addColorStop(0, '#b3763f'); sg.addColorStop(1, '#6b3d1f');
    c.fillStyle = sg;
    c.beginPath(); c.moveTo(-40, -96); c.quadraticCurveTo(0, -78, 40, -96); c.lineTo(34, -84); c.quadraticCurveTo(0, -66, -34, -84); c.closePath(); c.fill();
    c.fillStyle = '#4a2a14';
    c.beginPath(); c.ellipse(0, -96, 40, 7, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function star(c, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? r * .45 : r;
      c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
  }

  function drawItem(it) {
    const c = gCtx, r = it.r;
    c.save();
    c.translate(it.x, it.y);
    c.rotate(it.rot);
    if (it.kind === 'gift') {
      const [a, b] = it.col;
      const gr = c.createLinearGradient(-r, -r, r, r);
      gr.addColorStop(0, a); gr.addColorStop(1, b);
      c.fillStyle = gr; rr(c, -r, -r * .8, r * 2, r * 1.8, r * .3); c.fill();
      c.fillStyle = '#ecc152';
      c.fillRect(-r * .18, -r * .8, r * .36, r * 1.8);
      c.fillRect(-r, -r * .05, r * 2, r * .3);
      c.beginPath(); c.ellipse(-r * .3, -r * .95, r * .35, r * .22, -.5, 0, Math.PI * 2); c.ellipse(r * .3, -r * .95, r * .35, r * .22, .5, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, -r * .8, -r * .65, r * .4, r * .25, r * .1); c.fill();
    } else if (it.kind === 'cookie') {
      const gr = c.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r);
      gr.addColorStop(0, '#e9a868'); gr.addColorStop(1, '#9a5a2c');
      c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.setLineDash([3, 4]);
      c.beginPath(); c.arc(0, 0, r * .72, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#d42a2f'; c.beginPath(); c.arc(-r * .25, -r * .1, r * .14, 0, Math.PI * 2); c.arc(r * .25, r * .2, r * .14, 0, Math.PI * 2); c.fill();
    } else if (it.kind === 'star') {
      c.shadowColor = 'rgba(255,220,120,.9)'; c.shadowBlur = 18;
      const gr = c.createLinearGradient(-r, -r, r, r);
      gr.addColorStop(0, '#fff1b8'); gr.addColorStop(.5, '#f0c44e'); gr.addColorStop(1, '#b07d1e');
      c.fillStyle = gr; star(c, r * 1.15); c.fill();
      c.shadowBlur = 0;
    } else {
      const gr = c.createRadialGradient(-r * .3, -r * .4, 1, 0, 0, r * 1.1);
      gr.addColorStop(0, '#6b6b78'); gr.addColorStop(1, '#16151b');
      c.fillStyle = gr;
      c.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const rad = r * (it.lumps[i]); c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(-r * .3, -r * .35, r * .18, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  function drawPops() {
    const c = gCtx;
    c.textAlign = 'center';
    for (const p of g.pops) {
      c.globalAlpha = Math.max(0, p.life);
      c.font = `700 ${Math.round(22 * g.s)}px "DM Sans", sans-serif`;
      c.fillStyle = p.col;
      c.fillText(p.txt, p.x, p.y);
    }
    c.globalAlpha = 1;
  }

  function draw(t) {
    const c = gCtx;
    c.save();
    if (g.shake > 0) c.translate((Math.random() - .5) * 10 * g.shake, (Math.random() - .5) * 10 * g.shake);
    drawBackdrop(t);
    for (const it of g.items) drawItem(it);
    drawSanta(t);
    drawPops();
    c.restore();
  }

  function spawn() {
    let roll = Math.random() * TOTAL_W, type = TYPES[0];
    for (const tp of TYPES) { if ((roll -= tp.weight) < 0) { type = tp; break; } }
    const progress = 1 - g.time / ROUND;
    g.items.push({
      kind: type.kind, pts: type.pts,
      r: (type.kind === 'star' ? 15 : 17) * g.s,
      x: 24 + Math.random() * (g.W - 48), y: -24,
      vy: (150 + progress * 170 + Math.random() * 60) * g.s,
      rot: Math.random() * .6 - .3, vr: (Math.random() - .5) * 2,
      col: GIFT_COLORS[Math.floor(Math.random() * GIFT_COLORS.length)],
      lumps: Array.from({ length: 8 }, () => .8 + Math.random() * .35),
    });
  }

  function update(dt) {
    g.time -= dt;
    if (g.time <= 0) { g.time = 0; endGame(); return; }
    const progress = 1 - g.time / ROUND;
    g.spawn -= dt;
    if (g.spawn <= 0) { spawn(); g.spawn = .75 - progress * .4 + Math.random() * .2; }

    // movement
    const speed = 620 * g.s;
    if (g.keys.l) g.santa.tx -= speed * dt;
    if (g.keys.r) g.santa.tx += speed * dt;
    g.santa.tx = Math.min(Math.max(g.santa.tx, 40 * g.s), g.W - 40 * g.s);
    const prev = g.santa.x;
    g.santa.x += (g.santa.tx - g.santa.x) * Math.min(1, dt * 14);
    g.santa.vx = (g.santa.x - prev) / Math.max(dt, .001);

    // catching zone = sack mouth
    const sackY = g.H - 30 * g.s - 96 * g.s;
    const half = 42 * g.s;
    for (let i = g.items.length - 1; i >= 0; i--) {
      const it = g.items[i];
      it.y += it.vy * dt;
      it.rot += it.vr * dt;
      if (it.y + it.r * .6 >= sackY && it.y - it.r <= sackY + 16 * g.s && Math.abs(it.x - g.santa.x) <= half + it.r * .4) {
        g.items.splice(i, 1);
        g.score = Math.max(0, g.score + it.pts);
        g.pops.push({ x: it.x, y: sackY - 10, txt: (it.pts > 0 ? '+' : '') + it.pts, col: it.pts > 0 ? '#ffd36b' : '#ff8a8a', life: 1 });
        if (it.pts < 0) g.shake = .5;
        continue;
      }
      if (it.y - it.r > g.H) g.items.splice(i, 1);
    }
    for (let i = g.pops.length - 1; i >= 0; i--) {
      const p = g.pops[i];
      p.y -= 50 * dt; p.life -= dt * 1.4;
      if (p.life <= 0) g.pops.splice(i, 1);
    }
    g.shake = Math.max(0, g.shake - dt * 2);
    scoreEl.textContent = g.score;
    timeEl.textContent = Math.ceil(g.time);
  }

  function loop(t) {
    const dt = Math.min(.05, (t - (g.last || t)) / 1000);
    g.last = t;
    if (g.state === 'playing') update(dt);
    draw(t);
    if (g.state === 'playing') g.raf = requestAnimationFrame(loop);
    else g.raf = null;
  }

  function startGame() {
    gResize();
    Object.assign(g, { state: 'playing', score: 0, time: ROUND, spawn: .3, items: [], pops: [], shake: 0, last: 0 });
    g.santa.tx = g.santa.x = g.W / 2;
    overlay.classList.add('is-hidden');
    gFrame.classList.add('is-playing');
    scoreEl.textContent = '0';
    timeEl.textContent = ROUND;
    liveEl.textContent = 'Game started. 30 seconds on the clock.';
    gCanvas.focus({ preventScroll: true });
    if (!g.raf) g.raf = requestAnimationFrame(loop);
  }

  function verdict(score) {
    if (score < 5) return 'Santa is… disappointed. Try again?';
    if (score < 15) return 'Respectable elf work. Room for improvement.';
    if (score < 30) return 'Head Elf material! Rudolph is impressed.';
    return 'Are you… Santa? Show the hosts your score.';
  }

  function endGame() {
    g.state = 'over';
    gFrame.classList.remove('is-playing');
    const isBest = g.score > g.best;
    if (isBest) { g.best = g.score; store.set('noel-best', String(g.best)); bestEl.textContent = g.best; }
    titleEl.textContent = isBest && g.score > 0 ? `New best: ${g.score}!` : `You scored ${g.score}`;
    msgEl.textContent = verdict(g.score);
    startBtn.textContent = 'Play again';
    overlay.classList.remove('is-hidden');
    liveEl.textContent = `Time's up. You scored ${g.score}. ${verdict(g.score)}`;
    if (isBest && g.score > 0) sparkle(...centerOf(gFrame), 18);
    startBtn.focus({ preventScroll: true });
  }

  startBtn.addEventListener('click', startGame);
  gCanvas.tabIndex = 0;

  function pointerTo(e) {
    if (g.state !== 'playing') return;
    const r = gCanvas.getBoundingClientRect();
    g.santa.tx = e.clientX - r.left;
  }
  gCanvas.addEventListener('pointerdown', (e) => { pointerTo(e); gCanvas.setPointerCapture?.(e.pointerId); });
  gCanvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons || e.pressure) pointerTo(e); });
  const keyMap = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' };
  window.addEventListener('keydown', (e) => {
    const k = keyMap[e.key];
    if (!k || g.state !== 'playing') return;
    e.preventDefault();
    g.keys[k] = true;
  });
  window.addEventListener('keyup', (e) => { const k = keyMap[e.key]; if (k) g.keys[k] = false; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopSnow(); if (g.raf) { cancelAnimationFrame(g.raf); g.raf = null; } }
    else { if (snowOn) startSnow(); if (g.state === 'playing' && !g.raf) { g.last = 0; g.raf = requestAnimationFrame(loop); } }
  });

  gResize();
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { buildLights(); sizeSnow(); gResize(); }, 200); });
  // fonts may load after first paint
  if (document.fonts) document.fonts.ready.then(() => { if (g.state !== 'playing') draw(0); });
})();
