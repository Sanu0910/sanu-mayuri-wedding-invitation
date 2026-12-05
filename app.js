/* Sanu & Mayuri — animated invitation
   Flow: closed card covered in butterflies → swipe up → butterflies fly away → doors open →
   zoom into the living card → swipe up through the story slides → thank you.
   Test hooks: ?step=open (doors open)  ?step=3 (jump to slide 3)  ?still (freeze butterflies for screenshots) */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const body = document.body, card = $("#card"), frame = $("#frame");
  const slides = [...document.querySelectorAll(".slide")], dotsNav = $("#dots");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  let stage = "closed", index = -1, lock = false;

  /* ------------------------------------------------------------ canvas FX */
  const cv = $("#fx"), ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    frame.style.setProperty("--fh", frame.getBoundingClientRect().height + "px");
    document.querySelectorAll(".slide").forEach((s) => s.style.setProperty("--fh", frame.getBoundingClientRect().height + "px"));
    fitScales();
  }

  // butterfly sprites: 9 palettes × 8 flap frames, pre-rendered once
  const PALETTES = [
    ["#f39a2b", "#c4580f", "#2b1608"], ["#f7a8c4", "#d9577f", "#5a1a2e"], ["#ffd36a", "#d9a21b", "#5a3d05"],
    ["#7fc8ff", "#2a6fd6", "#0e2450"], ["#c03246", "#7a1e2c", "#2b0a10"], ["#fff6e6", "#e8cfa2", "#6b5130"],
    ["#c9a6ff", "#7d4fd1", "#2c1452"], ["#9be3b0", "#2f9e63", "#0f3a24"], ["#ff8a6b", "#e0452e", "#4a120a"]];
  const FRAMES = 8, SP = 64, sprites = PALETTES.map((p) => {
    const frames = [];
    for (let f = 0; f < FRAMES; f++) {
      const c = document.createElement("canvas"); c.width = c.height = SP; const g = c.getContext("2d");
      const open = 0.18 + 0.82 * Math.abs(Math.cos((f / FRAMES) * Math.PI)); // wing spread
      g.translate(SP / 2, SP / 2);
      for (const side of [-1, 1]) {
        g.save(); g.scale(side * open, 1);
        const gr = g.createLinearGradient(0, -22, 26, 10); gr.addColorStop(0, p[0]); gr.addColorStop(1, p[1]);
        g.fillStyle = gr; g.strokeStyle = p[2]; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(1, -2); g.bezierCurveTo(10, -26, 30, -24, 27, -8); g.bezierCurveTo(25, 0, 12, 2, 1, 0); g.fill(); g.stroke();   // upper wing
        g.beginPath(); g.moveTo(1, 1); g.bezierCurveTo(16, 2, 24, 14, 15, 21); g.bezierCurveTo(9, 25, 3, 14, 1, 3); g.fill(); g.stroke();       // lower wing
        g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(19, -12, 2.6, 0, 7); g.arc(13, 12, 1.8, 0, 7); g.fill();
        g.fillStyle = p[2]; g.beginPath(); g.arc(24, -14, 1.6, 0, 7); g.fill();
        g.restore();
      }
      g.fillStyle = p[2]; g.beginPath(); g.ellipse(0, 2, 1.8, 11, 0, 0, 7); g.fill();          // body
      g.strokeStyle = p[2]; g.lineWidth = .9; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(-4, -16, -6, -18); g.moveTo(0, -8); g.quadraticCurveTo(4, -16, 6, -18); g.stroke();
      frames.push(c);
    }
    return frames;
  });

  let flies = [];
  function seedButterflies() {
    const r = card.getBoundingClientRect();
    const n = reduce ? 120 : Math.round(Math.min(1100, Math.max(400, (r.width * r.height) / 420)));
    flies = [];
    for (let i = 0; i < n; i++) {
      flies.push({ x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height,
        s: 0.18 + Math.pow(Math.random(), 2.2) * 0.5, p: Math.floor(Math.random() * PALETTES.length),
        a: (Math.random() - 0.5) * 0.9, ph: Math.random() * FRAMES, fs: 0.04 + Math.random() * 0.12,
        state: "sit", delay: Math.random() * 1100, vx: 0, vy: 0, t: Math.random() * 100, alpha: 0 });
    }
  }
  function releaseButterflies() {
    for (const b of flies) if (b.state === "sit") {
      b.state = "fly"; b.vx = (Math.random() - 0.5) * 3.2 + (b.x - W / 2) * 0.004; b.vy = -(2.2 + Math.random() * 4.8);
      b.fs = 0.45 + Math.random() * 0.4;
    }
  }
  function ambient(n) {
    for (let i = 0; i < n; i++) flies.push({ x: Math.random() * W, y: H + 20 + Math.random() * H, s: 0.25 + Math.random() * 0.25,
      p: Math.floor(Math.random() * PALETTES.length), a: 0, ph: Math.random() * FRAMES, fs: 0.35, state: "amb", delay: 0,
      vx: (Math.random() - 0.5) * 0.6, vy: -(0.35 + Math.random() * 0.5), t: Math.random() * 100, alpha: 0 });
  }

  // sparkles
  let stars = [];
  function seedStars() {
    stars = []; const n = reduce ? 30 : Math.round(Math.min(160, (W * H) / 9000));
    for (let i = 0; i < n; i++) stars.push(newStar());
  }
  function newStar(x, y, burst) {
    return { x: x ?? Math.random() * W, y: y ?? Math.random() * H, r: (burst ? 2 : 1.2) + Math.random() * (burst ? 5 : 4),
      ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6, life: burst ? 1 : Infinity,
      vx: burst ? (Math.random() - 0.5) * 3 : 0, vy: burst ? (Math.random() - 0.7) * 3 : 0, hue: Math.random() < 0.7 ? "g" : "w" };
  }
  function burst(x, y, n) { for (let i = 0; i < n; i++) stars.push(newStar(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 60, true)); }
  function drawStar(s, a) {
    const r = s.r; ctx.save(); ctx.translate(s.x, s.y); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3);
    g.addColorStop(0, s.hue === "g" ? "rgba(255,226,150,.9)" : "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,210,120,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, 7); ctx.fill();
    ctx.fillStyle = s.hue === "g" ? "#fff2c8" : "#ffffff"; ctx.beginPath();
    for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2; ctx.lineTo(Math.cos(an) * r * 2.2, Math.sin(an) * r * 2.2); ctx.lineTo(Math.cos(an + .785) * r * .45, Math.sin(an + .785) * r * .45); }
    ctx.fill(); ctx.restore();
  }

  // ?shot drives frames with timers (headless browsers used for screenshots don't run rAF)
  const raf = params.has("shot") ? (f) => setTimeout(() => f(performance.now()), 16) : requestAnimationFrame.bind(window);
  let last = performance.now();
  const still = params.has("still");
  function tick(now) {
    const dt = Math.min(50, now - last) / 16.67; last = now; ctx.clearRect(0, 0, W, H);
    // stars
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i]; s.ph += 0.03 * s.sp * dt;
      if (s.life !== Infinity) { s.life -= 0.012 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.life <= 0) { stars.splice(i, 1); continue; } }
      const tw = Math.pow(Math.max(0, Math.sin(s.ph)), 3);
      drawStar(s, (s.life === Infinity ? tw * 0.85 : s.life));
    }
    // butterflies
    for (let i = flies.length - 1; i >= 0; i--) {
      const b = flies[i]; b.t += dt;
      if (b.state === "sit") {
        b.alpha = Math.min(1, b.alpha + 0.03 * dt);
        if (!still) b.ph += (Math.sin(b.t * 0.05 + i) > 0.6 ? b.fs * 3 : b.fs * 0.4) * dt;   // rest, then flutter
      } else if (b.state === "fly") {
        if (b.delay > 0) { b.delay -= 16.67 * dt; b.ph += 0.6 * dt; }
        else {
          b.vy -= 0.06 * dt; b.vx += Math.sin(b.t * 0.12 + i) * 0.12 * dt;
          b.x += b.vx * dt; b.y += b.vy * dt; b.ph += b.fs * 2.2 * dt;
          b.a += (Math.atan2(b.vx, -b.vy) - b.a) * 0.12;
          if (b.y < -60 || b.x < -80 || b.x > W + 80) { flies.splice(i, 1); continue; }
        }
      } else if (b.state === "amb") {
        b.alpha = Math.min(0.85, b.alpha + 0.01 * dt);
        b.x += (b.vx + Math.sin(b.t * 0.03 + i) * 0.7) * dt; b.y += (b.vy + Math.cos(b.t * 0.05 + i) * 0.35) * dt; b.ph += b.fs * dt;
        b.a = Math.sin(b.t * 0.03 + i) * 0.5;
        if (b.y < -50) { b.y = H + 40; b.x = Math.random() * W; }
      }
      const fr = sprites[b.p][Math.floor(b.ph) % FRAMES], size = SP * b.s;
      ctx.save(); ctx.globalAlpha = b.alpha; ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.drawImage(fr, -size / 2, -size / 2, size, size); ctx.restore();
    }
    raf(tick);
  }

  /* ------------------------------------------------------------ stages */
  function fitScales() {
    const r = card.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    const fit = Math.min(1, (0.94 * innerWidth) / (2 * w), (0.9 * innerHeight) / h);
    const fh = Math.min(innerHeight, innerWidth / 0.7053);
    body.style.setProperty("--fitScale", fit.toFixed(3));
    body.style.setProperty("--zoomScale", (fh / h).toFixed(3));
    return r;
  }
  function openCard() {
    if (stage !== "closed") return; stage = "opening"; body.classList.add("busy"); music.start();
    releaseButterflies();
    setTimeout(() => { body.classList.add("open"); const r = card.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 70); }, 900);
    setTimeout(() => { body.classList.add("zoom"); }, 900 + 1900 + 1500);
    setTimeout(() => { body.classList.add("live"); stage = "live"; ambient(reduce ? 4 : 18); go(0); body.classList.remove("busy"); }, 900 + 1900 + 1500 + 700);
  }
  function go(i) {
    if (i < 0 || i >= slides.length || i === index) return;
    lock = true; setTimeout(() => (lock = false), 1100);
    if (index >= 0) { const old = slides[index]; old.classList.remove("on"); old.classList.add("off"); setTimeout(() => old.classList.remove("off"), 900); }
    index = i; slides[i].classList.add("on");
    [...dotsNav.children].forEach((d, k) => d.classList.toggle("on", k === i));
    $(".hint-bn").textContent = "উপরে সোয়াইপ করুন"; $(".hint-en").textContent = "Swipe up · " + (i + 1) + " / " + slides.length;
    $("#hint").style.opacity = i === slides.length - 1 ? 0 : "";
    const fr = frame.getBoundingClientRect(); burst(fr.left + fr.width / 2, fr.top + fr.height * 0.32, 26);
    if (slides[i].dataset.key === "thanks") burst(fr.left + fr.width / 2, fr.top + fr.height * 0.4, 90);
  }
  function next() { if (lock) return; if (stage === "closed") return openCard(); if (stage === "live") go(index + 1); }
  function prev() { if (lock || stage !== "live") return; go(index - 1); }

  slides.forEach((_, k) => { const b = document.createElement("button"); b.setAttribute("aria-label", "Section " + (k + 1)); b.onclick = () => go(k); dotsNav.appendChild(b); });

  /* ------------------------------------------------------------ input */
  let y0 = null;
  addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchend", (e) => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (dy < -40) next(); else if (dy > 40) prev(); }, { passive: true });
  let wheelAcc = 0, wheelT = 0;
  addEventListener("wheel", (e) => { const now = Date.now(); if (now - wheelT > 400) wheelAcc = 0; wheelT = now; wheelAcc += e.deltaY;
    if (wheelAcc > 60) { wheelAcc = 0; next(); } else if (wheelAcc < -60) { wheelAcc = 0; prev(); } }, { passive: true });
  addEventListener("keydown", (e) => { if (["ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
    if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); prev(); } });
  $("#hint").addEventListener("click", next);
  $("#replay").addEventListener("click", () => { location.href = location.pathname; });
  card.addEventListener("click", () => { if (stage === "closed") openCard(); });

  /* ------------------------------------------------------------ countdown */
  const target = new Date("2027-02-11T00:00:00+05:30").getTime();
  function countdown() {
    const el = $("#countdown"), d = target - Date.now();
    if (d <= 0) { el.innerHTML = "<div><b>শুভ বিবাহ</b><span>Today · আজ</span></div>"; return; }
    const days = Math.floor(d / 864e5), hrs = Math.floor((d % 864e5) / 36e5), min = Math.floor((d % 36e5) / 6e4);
    el.innerHTML = `<div><b>${days}</b><span>DAYS · দিন</span></div><div><b>${hrs}</b><span>HOURS · ঘণ্টা</span></div><div><b>${min}</b><span>MINUTES · মিনিট</span></div>`;
  }
  countdown(); setInterval(countdown, 30000);

  /* ------------------------------------------------------------ music
     Plays assets/music/song.mp3 if you add one; otherwise a soft generated tune
     (Raag Bhupali phrase on a flute-like voice over a tanpura drone, with temple bells). */
  const music = (() => {
    const audio = $("#song"), btn = $("#sound"); let on = false, ac = null, master = null, timer = null, useFile = false;
    function synth() {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      master.gain.linearRampToValueAtTime(0.16, ac.currentTime + 3);
      const verb = ac.createConvolver(); const len = ac.sampleRate * 2.5, buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      verb.buffer = buf; const wet = ac.createGain(); wet.gain.value = 0.35; verb.connect(wet).connect(master);
      const bus = ac.createGain(); bus.connect(master); bus.connect(verb);
      for (const [f, g] of [[146.83, 0.05], [220, 0.035], [293.66, 0.025], [73.42, 0.04]]) {     // tanpura-ish drone: D3, A3, D4, D2
        const o = ac.createOscillator(), og = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        o.type = "triangle"; o.frequency.value = f; og.gain.value = g; lfo.frequency.value = 0.15 + Math.random() * 0.2; lg.gain.value = g * 0.5;
        lfo.connect(lg).connect(og.gain); o.connect(og).connect(bus); o.start(); lfo.start();
      }
      const N = { S: 293.66, R: 329.63, G: 369.99, P: 440, D: 493.88, s: 587.33, r: 659.26, d0: 246.94 };
      const phrase = [["S",1],["R",1],["G",2],["P",1],["G",1],["R",1],["S",1],["R",1],["G",1],["P",1],["D",1],["P",2],["G",1],["R",1],
        ["G",1],["P",1],["D",1],["s",2],["D",1],["P",1],["G",1],["R",1],["S",1],["d0",1],["S",4],
        ["s",1],["r",1],["s",1],["D",1],["P",2],["G",1],["P",1],["D",1],["P",1],["G",1],["R",1],["S",4]];
      const beat = 60 / 66; let t = ac.currentTime + 0.8, k = 0, bar = 0;
      function note(f, at, dur) {
        const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
        const vib = ac.createOscillator(), vg = ac.createGain();
        o.type = "sine"; o2.type = "triangle"; o.frequency.value = f; o2.frequency.value = f * 2; vib.frequency.value = 5.2; vg.gain.value = f * 0.006;
        vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
        const g2 = ac.createGain(); g2.gain.value = 0.18; o2.connect(g2).connect(g);
        lp.type = "lowpass"; lp.frequency.value = 2400; o.connect(g); g.connect(lp).connect(bus);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.22, at + 0.09); g.gain.linearRampToValueAtTime(0.15, at + dur * 0.6);
        g.gain.linearRampToValueAtTime(0, at + dur + 0.25);
        for (const x of [o, o2, vib]) { x.start(at); x.stop(at + dur + 0.4); }
      }
      function bell(at) {
        for (const [f, gv] of [[1174.66, 0.08], [2349.3, 0.03], [1760, 0.025]]) {
          const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(gv, at);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 2.4); o.connect(g).connect(bus); o.start(at); o.stop(at + 2.5);
        }
      }
      timer = setInterval(() => {
        while (t < ac.currentTime + 2) {
          const [n, b] = phrase[k]; note(N[n], t, b * beat * 0.95); t += b * beat; k = (k + 1) % phrase.length;
          if (k === 0 || k === 14) bell(t); bar++;
        }
      }, 300);
    }
    function start() {
      if (on) return; on = true; btn.classList.remove("off");
      audio.play().then(() => { useFile = true; }).catch(() => { useFile = false; synth(); });
    }
    function stop() {
      on = false; btn.classList.add("off");
      if (useFile) audio.pause();
      if (master) { master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(0, ac.currentTime + 0.6); }
      clearInterval(timer); timer = null; setTimeout(() => { if (!on && master) { master.disconnect(); master = null; } }, 700);
    }
    btn.addEventListener("click", (e) => { e.stopPropagation(); on ? stop() : start(); });
    btn.classList.add("off");
    return { start };
  })();

  /* ------------------------------------------------------------ boot */
  addEventListener("resize", resize);
  resize(); seedStars(); seedButterflies(); raf(tick);
  if (params.has("shot")) {                          // screenshot aid: mirror the canvas into an <img> (headless capture skips canvas)
    const mirror = new Image(); mirror.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none";
    document.body.appendChild(mirror); setInterval(() => { mirror.src = cv.toDataURL(); }, 400);
  }
  const step = params.get("step");
  if (step === "open") { stage = "opening"; releaseButterflies(); setTimeout(() => body.classList.add("open"), 50); }
  else if (step !== null && !isNaN(+step)) { body.classList.add("open", "zoom", "live"); stage = "live"; flies = []; ambient(12); go(+step); }
})();
