/* Noel Dinner 2026 — interactions */
(() => {
  'use strict';

  // 25 Dec 2026, 21:00 Europe/Berlin (CET, UTC+1) = 20:00 UTC
  const EVENT_START = Date.UTC(2026, 11, 25, 20, 0, 0);
  const EVENT_END = Date.UTC(2026, 11, 26, 2, 0, 0); // 03:00 Berlin, give or take a Glühwein
  const TITLE = 'Noel Dinner 2026';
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
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2800);
  }

  /* ---------- Sparkles (micro-interaction) ---------- */
  function sparkle(x, y, count = 10) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      s.innerHTML = '<svg aria-hidden="true"><use href="#i-star"/></svg>';
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      document.body.appendChild(s);
      const angle = (Math.PI * 2 * i) / count + Math.random() * .5;
      const dist = 40 + Math.random() * 60;
      const anim = s.animate([
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(${.6 + Math.random() * .8}) rotate(${Math.random() * 180}deg)`, opacity: 0 },
      ], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.2,1)' });
      anim.onfinish = () => s.remove();
    }
  }
  const centerOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---------- Envelope intro ---------- */
  const intro = $('#intro');
  const envelope = $('#envelope');
  const seal = $('#seal');
  const heroTitle = $('#hero-title');

  function closeIntro(animated) {
    store.set('noel-opened', '1', 'session');
    const finish = () => {
      intro.hidden = true;
      document.body.classList.remove('is-locked');
      heroTitle && heroTitle.focus({ preventScroll: true });
      document.removeEventListener('keydown', onIntroKey);
    };
    if (!animated || reducedMotion()) { finish(); return; }
    envelope.classList.add('is-open');
    const [x, y] = centerOf(seal);
    sparkle(x, y, 14);
    setTimeout(() => intro.classList.add('is-leaving'), 1900);
    setTimeout(finish, 2600);
  }
  function onIntroKey(e) { if (e.key === 'Escape') closeIntro(false); }

  if (intro && !store.get('noel-opened', 'session')) {
    intro.hidden = false;
    document.body.classList.add('is-locked');
    seal.focus({ preventScroll: true });
    seal.addEventListener('click', () => closeIntro(true), { once: true });
    $('#intro-skip').addEventListener('click', () => closeIntro(false));
    document.addEventListener('keydown', onIntroKey);
    // keep focus inside the dialog
    intro.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [seal, $('#intro-skip')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
  }

  /* ---------- Countdown ---------- */
  const cd = $('#countdown');
  const cdMsg = $('#countdown-message');
  const units = {
    days: $('[data-unit="days"]', cd),
    hours: $('[data-unit="hours"]', cd),
    minutes: $('[data-unit="minutes"]', cd),
    seconds: $('[data-unit="seconds"]', cd),
  };
  let lastLabelMinute = -1;
  function pad(n) { return String(n).padStart(2, '0'); }
  function setUnit(el, val) {
    if (el.textContent === val) return;
    el.textContent = val;
    if (!reducedMotion()) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  }
  function updateCountdown() {
    const now = Date.now();
    if (now >= EVENT_END) {
      cd.hidden = true;
      cdMsg.textContent = 'That was magical. Same time next year?';
      return false;
    }
    if (now >= EVENT_START) {
      cd.hidden = true;
      cdMsg.textContent = "It's happening! Get over here. 🎄";
      return true;
    }
    let diff = Math.floor((EVENT_START - now) / 1000);
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = diff - m * 60;
    setUnit(units.days, pad(d));
    setUnit(units.hours, pad(h));
    setUnit(units.minutes, pad(m));
    setUnit(units.seconds, pad(s));
    if (m !== lastLabelMinute) {
      lastLabelMinute = m;
      cd.setAttribute('aria-label', `Countdown: ${d} days, ${h} hours and ${m} minutes until Noel Dinner`);
    }
    if (d === 0 && !cdMsg.textContent) cdMsg.textContent = "It's today! Preheat the oven.";
    return true;
  }
  if (cd && updateCountdown()) setInterval(updateCountdown, 1000);

  /* ---------- String lights ---------- */
  const lights = $('#lights');
  function buildLights() {
    if (!lights) return;
    lights.innerHTML = '';
    const w = lights.clientWidth;
    const swags = w < 600 ? 2 : 3;
    const sag = w < 600 ? 46 : 64;
    const top = 6;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    let d = `M0 ${top}`;
    const seg = w / swags;
    for (let i = 0; i < swags; i++) {
      const x0 = i * seg, x1 = x0 + seg;
      d += ` Q${x0 + seg / 2} ${top + sag * 2} ${x1} ${top}`;
    }
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#1b120c');
    path.setAttribute('stroke-width', '2');
    svg.appendChild(path);
    lights.appendChild(svg);

    const colors = ['#ffd36b', '#ff6b6b', '#7ee0a1', '#ffe9b0', '#ff9f43'];
    const perSwag = w < 600 ? 7 : 9;
    let k = 0;
    for (let i = 0; i < swags; i++) {
      for (let j = 1; j < perSwag; j++) {
        const t = j / perSwag;
        const x = i * seg + t * seg;
        // quadratic bezier y (control at 2*sag gives a peak depth of sag)
        const y = top + 2 * (1 - t) * t * sag * 2;
        const slope = (1 - 2 * t) * sag * 4 / seg; // dy/dx
        const b = document.createElement('span');
        b.className = 'bulb';
        b.style.left = x + 'px';
        b.style.top = (y + 2) + 'px';
        b.style.setProperty('--c', colors[k % colors.length]);
        b.style.setProperty('--r', (Math.atan(slope) * 180 / Math.PI) + 'deg');
        b.style.setProperty('--d', (2 + Math.random() * 2.4).toFixed(2) + 's');
        b.style.setProperty('--delay', (-Math.random() * 3).toFixed(2) + 's');
        b.addEventListener('click', () => {
          b.classList.remove('is-popped'); void b.offsetWidth; b.classList.add('is-popped');
          sparkle(...centerOf(b), 6);
        });
        lights.appendChild(b);
        k++;
      }
    }
  }
  buildLights();
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { buildLights(); sizeSnow(); }, 200); });

  /* ---------- Ornaments ---------- */
  $$('.ornament').forEach((o) => {
    const swing = () => {
      if (reducedMotion()) return;
      o.classList.remove('is-swinging'); void o.offsetWidth; o.classList.add('is-swinging');
    };
    o.addEventListener('click', swing);
    o.addEventListener('mouseenter', swing);
    o.addEventListener('animationend', (e) => { if (e.animationName === 'swing') o.classList.remove('is-swinging'); });
  });

  /* ---------- Snow ---------- */
  const canvas = $('#snow');
  const toggle = $('#snow-toggle');
  const ctx = canvas && canvas.getContext('2d');
  let flakes = [];
  let snowOn = false;
  let rafId = null;
  let W = 0, H = 0, DPR = 1;

  function sizeSnow() {
    if (!canvas) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const target = Math.round(Math.min(160, (W * H) / 9000));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }
  function makeFlake(anywhere) {
    const r = Math.random() * 2.6 + .8;
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r,
      vy: .35 + r * .28 + Math.random() * .3,
      vx: Math.random() * .4 - .2,
      phase: Math.random() * Math.PI * 2,
      o: .45 + Math.random() * .5,
    };
  }
  let last = 0;
  function frame(t) {
    const dt = Math.min(48, t - (last || t)) / 16.67; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.phase += .012 * dt;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.phase) * .35) * dt;
      if (f.y > H + 10) Object.assign(f, makeFlake(false));
      if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,250,240,${f.o})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(frame);
  }
  function startSnow() { if (rafId == null && !document.hidden) { last = 0; rafId = requestAnimationFrame(frame); } }
  function stopSnow() { if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; } }
  function setSnow(on, persist) {
    snowOn = on;
    canvas.classList.toggle('is-off', !on);
    toggle.setAttribute('aria-pressed', String(on));
    $('.snow-toggle__label', toggle).textContent = on ? 'Snow on' : 'Snow off';
    toggle.setAttribute('aria-label', on ? 'Turn snowfall off' : 'Turn snowfall on');
    if (on) startSnow(); else setTimeout(() => { if (!snowOn) { stopSnow(); ctx.clearRect(0, 0, W, H); } }, 650);
    if (persist) store.set('noel-snow', on ? 'on' : 'off');
  }
  if (canvas && ctx) {
    sizeSnow();
    const saved = store.get('noel-snow');
    setSnow(saved ? saved === 'on' : !reducedMotion(), false);
    toggle.addEventListener('click', () => {
      setSnow(!snowOn, true);
      toast(snowOn ? 'Let it snow ❄️' : 'Snow paused. The weather app is jealous.');
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopSnow(); else if (snowOn) startSnow(); });
  }

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion()) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Cracker idea generator ---------- */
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
  let ideaBag = [];
  function nextIdea() {
    if (!ideaBag.length) ideaBag = ideas.slice().sort(() => Math.random() - .5);
    return ideaBag.pop();
  }
  if (cracker) {
    cracker.addEventListener('click', () => {
      const label = $('.cracker__label', cracker);
      if (cracker.classList.contains('is-pulled')) {
        cracker.classList.remove('is-pulled');
        label.textContent = 'Pull the cracker';
        return;
      }
      cracker.classList.add('is-pulled');
      label.textContent = 'Reset & pull again';
      sparkle(...centerOf(cracker), 12);
      ideaEl.innerHTML = '';
      const s = document.createElement('strong');
      s.textContent = nextIdea();
      ideaEl.appendChild(s);
    });
  }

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
    "Bribery accepted only in Glühwein.",
    'Patience, little elf.',
  ];
  let teaseIdx = -1;
  let presentBusy = false;
  if (present) {
    present.addEventListener('click', () => {
      if (presentBusy) return;
      presentBusy = true;
      teaseIdx = (teaseIdx + 1) % teases.length;
      const msg = teases[teaseIdx];
      present.classList.add('is-shaking');
      const openDelay = reducedMotion() ? 0 : 450;
      setTimeout(() => {
        present.classList.remove('is-shaking');
        present.classList.add('is-open');
        sparkle(...centerOf(present), 16);
        presentMsg.innerHTML = '';
        const s = document.createElement('span');
        s.className = 'hand';
        s.textContent = msg;
        presentMsg.appendChild(s);
      }, openDelay);
      setTimeout(() => {
        present.classList.remove('is-open');
        presentBusy = false;
      }, reducedMotion() ? 600 : 1900);
    });
  }

  /* ---------- Calendar ---------- */
  const toICSDate = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const calDetails = 'Christmas dinner & Secret Santa. Bring a Christmas-themed dish for the Food Challenge, your Secret Santa present and your favourite drinks. More drinks, more fun!';
  const gcal = $('#gcal');
  if (gcal) {
    const p = new URLSearchParams({
      action: 'TEMPLATE',
      text: TITLE,
      dates: `${toICSDate(EVENT_START)}/${toICSDate(EVENT_END)}`,
      details: calDetails + '\n\n' + location.href.split('#')[0],
      location: 'Our place',
      ctz: 'Europe/Berlin',
    });
    gcal.href = 'https://calendar.google.com/calendar/render?' + p.toString();
  }
  const icsBtn = $('#ics');
  if (icsBtn) {
    icsBtn.addEventListener('click', () => {
      const esc = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Noel Dinner//2026//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:noel-dinner-2026@noel-dinner',
        'DTSTAMP:' + toICSDate(Date.now()),
        'DTSTART:' + toICSDate(EVENT_START),
        'DTEND:' + toICSDate(EVENT_END),
        'SUMMARY:' + esc(TITLE + ' 🎄'),
        'DESCRIPTION:' + esc(calDetails + '\n\n' + location.href.split('#')[0]),
        'LOCATION:' + esc('Our place'),
        'BEGIN:VALARM',
        'TRIGGER:-PT3H',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + esc('Noel Dinner tonight! Is your dish ready?'),
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
      ].map((line) => {
        // fold lines longer than 74 chars (RFC 5545)
        const parts = [];
        for (let s = line; s.length; s = s.slice(74)) parts.push(s.slice(0, 74));
        return parts.join('\r\n ');
      }).join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'noel-dinner-2026.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Calendar file downloaded. See you there! 🎄');
    });
  }

  /* ---------- Share ---------- */
  const shareBtn = $('#share');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = location.href.split('#')[0];
      if (navigator.share) {
        try { await navigator.share({ title: TITLE, text: SHARE_TEXT, url }); return; }
        catch (err) { if (err && err.name === 'AbortError') return; }
      }
      try {
        await navigator.clipboard.writeText(`${SHARE_TEXT}\n${url}`);
        toast('Invitation link copied. Spread the cheer!');
      } catch {
        window.prompt('Copy this link:', url);
      }
    });
  }

  /* ---------- Little festive extras ---------- */
  // Tap the big title for a jingle of sparkles
  if (heroTitle) heroTitle.addEventListener('click', (e) => sparkle(e.clientX, e.clientY, 10));
  // Button sparkles
  $$('.btn').forEach((b) => b.addEventListener('click', (e) => {
    if (e.clientX || e.clientY) sparkle(e.clientX, e.clientY, 6);
  }));
})();
