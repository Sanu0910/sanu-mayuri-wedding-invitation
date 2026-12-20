/* Sanu & Mayuri — animated invitation
   Flow: closed card covered in real butterflies → swipe up → they fly away → doors open → zoom into the
   living card → story (groom, bride, invitation, wedding, date, reception) → card zooms out and CLOSES again,
   resting at the top → travel, trains, stay & contacts, thank you.
   Test hooks: ?step=open   ?step=N (jump to page N, 0-based)   ?shot (screenshot mode for headless browsers) */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const body = document.body, card = $("#card"), frame = $("#frame"), D = window.INVITE || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ------------------------------------------------------------ build the after-card panels */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rows = (list) => `<table class="trains">${list.map(([t, n, name, d]) =>
    `<tr><td class="t">${esc(t)}</td><td><span>${esc(name)}</span><br><span class="n">${esc(n)}</span></td><td class="d">${esc(d)}</td></tr>`).join("")}</table>`;
  const panelsHTML = [
    `<h2 class="bn-head">যাতায়াত</h2><p class="caps">Getting to Balurghat</p><div class="orn"></div>
     <p class="lead it">${esc(D.travelIntro || "")}</p>
     <div class="grid2">${(D.nearby || []).map(([c, km, h]) => `<div><b>${esc(c)}</b>${esc(km)} · ${esc(h)}</div>`).join("")}</div>`,
    `<h2 class="bn-head">ট্রেন · আসা</h2><p class="caps">Trains arriving at Balurghat (BLGT)</p>${rows(D.arriving || [])}
     <p class="en soft">Arrival times at Balurghat · book early in wedding season</p>`,
    `<h2 class="bn-head">ট্রেন · ফেরা</h2><p class="caps">Return trains from Balurghat</p>${rows(D.returning || [])}
     <p class="en soft">Departure times from Balurghat</p>`,
    `<h2 class="bn-head">অন্যান্য পথ</h2><p class="caps">Other ways to reach</p><div class="orn"></div>
     <div class="ways">${(D.otherWays || []).map(([h, t]) => `<p><b>${esc(h)}</b><br>${esc(t)}</p>`).join("")}</div>`,
    `<h2 class="bn-head">থাকা ও যোগাযোগ</h2><p class="caps">Stay &amp; contacts</p><div class="orn"></div>
     <p class="lead">${esc(D.stay || "")}</p>
     <div class="calls">${(D.contacts || []).map(([r, n, p]) => `<a href="tel:${esc(p)}"><span>${esc(r)}<br><b>${esc(n)}</b></span><i>Call</i></a>`).join("")}</div>
     <div class="linkrow">${(D.links || []).map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join("")}</div>`,
    `<h2 class="bn-head">আমন্ত্রণ গ্রহণ</h2><p class="caps">RSVP · Will you join us?</p><div class="orn"></div>
     <p class="lead">Please tell us if you can come, how many of you, your tentative travel dates and any food allergies. It takes 2 minutes.</p>
     <p class="bn small">আপনি আসছেন কিনা, কতজন, কবে পৌঁছবেন ও খাবারে কোনো অ্যালার্জি আছে কিনা জানান।</p>
     <div class="rsvp-cta"><button class="btn" type="button" data-rsvp>Fill the RSVP form · ফর্ম পূরণ করুন</button>
     <p class="en soft">After you send it, you get the link to our WhatsApp group.</p></div>`,
    `<img class="motif bounce" src="assets/motifs/chibi.webp" alt=""><h2 class="script big">Thank you</h2>
     <p class="bn-head" style="font-size:1.5em;color:var(--gold)">ধন্যবাদ</p><div class="orn"></div>
     <p class="en it lg">Your gracious presence is our blessing</p><p class="bn">আপনার উপস্থিতি একান্ত কাম্য</p>
     <p class="caps">With love · The Roy &amp; Ghosh families</p>
     <button class="btn ghost" id="replay" type="button">↺ Watch again</button>`];
  $("#panels").innerHTML = panelsHTML.map((h, k) => `<article class="panel" data-k="${k}">${h}</article>`).join("");
  const story = [...document.querySelectorAll(".slide")], panels = [...document.querySelectorAll(".panel")];
  const pages = [...story, ...panels], dotsNav = $("#dots");

  /* ------------------------------------------------------------ canvas FX */
  const cv = $("#fx"), ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const fh = frame.getBoundingClientRect().height + "px";
    story.forEach((s) => s.style.setProperty("--fh", fh));
    fitScales();
  }

  // Real butterflies: each photo split at the body; the halves are squashed toward the body (wing hinge),
  // pre-rendered as 12 flap frames per species and shaded as the wings close.
  const KINDS = ["red", "gold", "blue", "pink", "green", "cream", "monarch"];
  const NF = 12, MAXF = 80, SP = 112; let sprites = [];
  function buildSprites(imgs) {
    sprites = imgs.map((img) => {
      const out = [];
      for (let f = 0; f < NF; f++) {
        const ang = (f / (NF - 1)) * MAXF * Math.PI / 180, k = Math.max(.06, Math.cos(ang));
        const c = document.createElement("canvas"); c.width = c.height = SP; const g = c.getContext("2d");
        const iw = img.naturalWidth, ih = img.naturalHeight, half = iw / 2;
        g.drawImage(img, 0, 0, half, ih, SP / 2 - (SP / 2) * k, 0, (SP / 2) * k, SP);   // left wing
        g.drawImage(img, half, 0, half, ih, SP / 2, 0, (SP / 2) * k, SP);               // right wing
        g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(30,10,0,${(f / (NF - 1)) * .42})`; g.fillRect(0, 0, SP, SP);
        out.push(c);
      }
      return out;
    });
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  let flies = [];
  function cardRect() { return card.getBoundingClientRect(); }
  function perchSpot(r) { return [r.left + rand(.06, .94) * r.width, r.top + rand(.04, .96) * r.height]; }
  function seedButterflies() {
    const r = cardRect(), small = innerWidth < 560;
    const n = reduce ? 60 : Math.round(Math.min(small ? 420 : 750, Math.max(220, (r.width * r.height) / 520)));
    flies = [];
    for (let i = 0; i < n; i++) {
      const [x, y] = perchSpot(r), big = Math.random() < .12;
      flies.push({ x, y, size: big ? rand(46, 70) : rand(14, 40) * (small ? .9 : 1), k: i % KINDS.length,
        heading: rand(-.6, .6) - Math.PI / 2, mode: "perch", until: performance.now() + rand(1500, 12000),
        phase: rand(0, 6), flap: 0, vx: 0, vy: 0, tx: x, ty: y, alpha: 0, delay: 0 });
    }
  }
  function releaseButterflies() {
    const now = performance.now();
    for (const f of flies) if (f.mode === "perch" || f.mode === "hop") {
      f.mode = "leave"; f.delay = rand(0, 1300); f.tx = rand(-.2, 1.2) * W; f.ty = -120; f.until = now;
    }
  }
  function ambient(n) {
    for (let i = 0; i < n; i++) flies.push({ x: rand(0, W), y: H + rand(20, 200), size: rand(26, 46), k: i % KINDS.length,
      heading: -Math.PI / 2, mode: "fly", until: performance.now() + rand(3000, 7000), phase: rand(0, 6), flap: 0,
      vx: 0, vy: -60, tx: rand(30, W - 30), ty: rand(30, H - 30), alpha: 1, delay: 0, amb: true });
  }

  // sparkles
  let stars = [];
  function newStar(x, y, burst) {
    return { x: x ?? Math.random() * W, y: y ?? Math.random() * H, r: (burst ? 2 : 1.1) + Math.random() * (burst ? 5 : 3.5),
      ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.6, life: burst ? 1 : Infinity,
      vx: burst ? (Math.random() - .5) * 3 : 0, vy: burst ? (Math.random() - .7) * 3 : 0, hue: Math.random() < .75 ? "g" : "w" };
  }
  function seedStars() { stars = []; const n = reduce ? 30 : Math.round(Math.min(150, (W * H) / 9500)); for (let i = 0; i < n; i++) stars.push(newStar()); }
  function burst(x, y, n) { for (let i = 0; i < n; i++) stars.push(newStar(x + rand(-40, 40), y + rand(-40, 40), true)); }
  function drawStar(s, a) {
    const r = s.r; ctx.save(); ctx.translate(s.x, s.y); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3);
    g.addColorStop(0, s.hue === "g" ? "rgba(255,226,150,.9)" : "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,210,120,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, 7); ctx.fill();
    ctx.fillStyle = s.hue === "g" ? "#fff2c8" : "#fff"; ctx.beginPath();
    for (let q = 0; q < 4; q++) { const an = q * Math.PI / 2; ctx.lineTo(Math.cos(an) * r * 2.2, Math.sin(an) * r * 2.2); ctx.lineTo(Math.cos(an + .785) * r * .45, Math.sin(an + .785) * r * .45); }
    ctx.fill(); ctx.restore();
  }

  // flight model (after the SaMay site): steer to a target with wander, beat hard, glide, perch and fan slowly
  function stepFly(f, now, dt) {
    let beat, amp;
    if (f.mode === "perch") {
      f.alpha = Math.min(1, f.alpha + dt * 1.5);
      beat = .45; amp = f.size > 45 ? 34 : 42;
      if (now > f.until) {                          // a few take a short hop to another spot on the card
        if (Math.random() < .25) { const [x, y] = perchSpot(cardRect()); f.tx = x; f.ty = y; f.mode = "hop"; f.until = now + 4000; }
        else f.until = now + rand(3000, 14000);
      }
    } else {
      if (f.mode === "leave" && f.delay > 0) { f.delay -= dt * 1000; f.phase += dt * 6; f.flap = 40 * (1 - Math.cos(f.phase)) / 2; return; }
      const dx = f.tx - f.x, dy = f.ty - f.y, dist = Math.hypot(dx, dy);
      const want = Math.atan2(dy, dx) + Math.sin(now / 650 + f.phase) * (f.mode === "leave" ? .7 : .5);
      const turn = ((want - f.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      f.heading += turn * Math.min(1, dt * 2.6);
      const speed = (f.mode === "glide" ? 70 : f.mode === "leave" ? rand(150, 230) : 105) * (.7 + f.size / 120);
      f.vx += (Math.cos(f.heading) * speed - f.vx) * Math.min(1, dt * 3);
      f.vy += (Math.sin(f.heading) * speed - f.vy) * Math.min(1, dt * 3);
      if (f.mode === "glide") { beat = 1.2; amp = 12; if (now > f.until) { f.mode = "fly"; f.until = now + rand(1500, 4000); } }
      else {
        beat = f.mode === "leave" ? 9 : 7.5; amp = 74;
        if (f.mode === "fly" && now > f.until && dist > 120 && Math.random() < .015) { f.mode = "glide"; f.until = now + rand(500, 1100); }
      }
      if (f.mode === "hop" && dist < 10) { f.mode = "perch"; f.until = now + rand(4000, 14000); f.heading = rand(-.6, .6) - Math.PI / 2; }
      if (f.mode === "fly" && (dist < 20 || now > f.until + 6000)) { f.tx = rand(30, W - 30); f.ty = rand(30, H - 30); f.until = now + rand(2500, 6000); }
      f.x += f.vx * dt; f.y += f.vy * dt;
    }
    f.phase += dt * beat * Math.PI * 2;
    const wave = (1 - Math.cos(f.phase)) / 2;
    f.flap = amp * Math.pow(wave, f.mode === "perch" ? 1 : .7);
  }

  let last = performance.now();
  const raf = params.has("shot") ? (fn) => setTimeout(() => fn(performance.now()), 16) : requestAnimationFrame.bind(window);
  function tick(now) {
    const dt = Math.min(50, now - last) / 1000; last = now; ctx.clearRect(0, 0, W, H);
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i]; s.ph += 1.8 * s.sp * dt;
      if (s.life !== Infinity) { s.life -= .72 * dt; s.x += s.vx * dt * 60; s.y += s.vy * dt * 60; if (s.life <= 0) { stars.splice(i, 1); continue; } }
      drawStar(s, s.life === Infinity ? Math.pow(Math.max(0, Math.sin(s.ph)), 3) * .85 : s.life);
    }
    if (sprites.length) for (let i = flies.length - 1; i >= 0; i--) {
      const f = flies[i]; stepFly(f, now, dt);
      if (f.mode === "leave" && (f.y < -80 || f.x < -120 || f.x > W + 120)) { flies.splice(i, 1); continue; }
      if (f.amb && f.y > H + 260) { f.y = H + 40; }
      const fr = sprites[f.k][Math.min(NF - 1, Math.round((f.flap / MAXF) * (NF - 1)))];
      const bob = f.mode === "perch" ? 0 : Math.sin(f.phase) * 2;
      const tilt = f.mode === "perch" ? f.heading : Math.atan2(f.vy, f.vx);
      ctx.save(); ctx.globalAlpha = f.alpha; ctx.translate(f.x, f.y + bob); ctx.rotate(tilt + Math.PI / 2);
      ctx.shadowColor = "rgba(30,8,0,.28)"; ctx.shadowBlur = f.size * .12; ctx.shadowOffsetY = f.size * .08;
      ctx.drawImage(fr, -f.size / 2, -f.size / 2, f.size, f.size); ctx.restore();
    }
    raf(tick);
  }

  /* ------------------------------------------------------------ stages */
  let stage = "closed", index = -1, lock = false;
  function fitScales() {
    const w = card.offsetWidth, h = card.offsetHeight;
    body.style.setProperty("--fitScale", Math.min(1, (.94 * innerWidth) / (2 * w), (.9 * innerHeight) / h).toFixed(3));
    body.style.setProperty("--zoomScale", (Math.min(innerHeight, innerWidth / .7053) / h).toFixed(3));
  }
  const cls = (add, rm = []) => { rm.forEach((c) => body.classList.remove(c)); add.forEach((c) => body.classList.add(c)); };
  async function openCard() {
    stage = "busy"; body.classList.add("busy"); music.start(); releaseButterflies();
    await wait(900); cls(["open"]); const r = cardRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 70);
    await wait(3400); cls(["zoom"]);
    await wait(700); cls(["live"]); ambient(reduce ? 3 : 9); stage = "live"; body.classList.remove("busy");
  }
  async function closeCard() {                      // story → after: zoom out, doors close, card rests at the top
    stage = "busy"; body.classList.add("busy");
    cls([], ["live"]); await wait(500); cls([], ["zoom"]); await wait(1500);
    cls([], ["open"]); await wait(2000);
    cls(["after"]); const r = cardRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 40);
    await wait(1200); stage = "after"; body.classList.remove("busy");
  }
  async function reopenCard() {                     // back from after → story
    stage = "busy"; body.classList.add("busy");
    cls([], ["after"]); await wait(1300); cls(["open"]); await wait(2200); cls(["zoom"]); await wait(700); cls(["live"]);
    stage = "live"; body.classList.remove("busy");
  }
  function show(i) {
    if (index >= 0) { const old = pages[index]; old.classList.remove("on"); old.classList.add("off"); setTimeout(() => old.classList.remove("off"), 900); }
    index = i; pages[i].classList.add("on");
    [...dotsNav.children].forEach((d, k) => d.classList.toggle("on", k === i));
    $(".hint-bn").textContent = "উপরে সোয়াইপ করুন"; $(".hint-en").textContent = `Swipe up · ${i + 1} / ${pages.length}`;
    $("#hint").style.opacity = i === pages.length - 1 ? 0 : "";
    const box = pages[i].getBoundingClientRect(); burst(box.left + box.width / 2, box.top + box.height * .25, i === pages.length - 1 ? 90 : 24);
  }
  async function go(i) {
    if (lock || i < 0 || i >= pages.length || i === index) return;
    lock = true;
    const toAfter = i >= story.length, fromAfter = index >= story.length;
    if (stage === "closed") await openCard();
    if (!toAfter && (fromAfter || stage === "after")) { pages[index]?.classList.remove("on"); index = -1; await reopenCard(); }
    if (toAfter && stage === "live") { pages[index]?.classList.remove("on"); index = -1; await closeCard(); }
    show(i);
    setTimeout(() => (lock = false), 1000);
  }
  const next = () => (stage === "closed" ? go(0) : go(index + 1));
  const prev = () => go(index - 1);
  pages.forEach((_, k) => { const b = document.createElement("button"); b.setAttribute("aria-label", "Page " + (k + 1)); b.onclick = () => go(k); dotsNav.appendChild(b); });

  /* ------------------------------------------------------------ input */
  let y0 = null;
  addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchend", (e) => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (dy < -40) next(); else if (dy > 40) prev(); }, { passive: true });
  let acc = 0, accT = 0;
  addEventListener("wheel", (e) => { const now = Date.now(); if (now - accT > 400) acc = 0; accT = now; acc += e.deltaY;
    if (acc > 60) { acc = 0; next(); } else if (acc < -60) { acc = 0; prev(); } }, { passive: true });
  addEventListener("keydown", (e) => { if (["ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
    if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); prev(); } });
  $("#hint").addEventListener("click", next);
  card.addEventListener("click", () => { if (stage === "closed") next(); });
  document.addEventListener("click", (e) => { if (e.target.id === "replay") location.href = location.pathname; });

  /* ------------------------------------------------------------ countdown */
  const target = new Date("2027-02-11T19:00:00+05:30").getTime();
  function countdown() {
    const el = $("#countdown"); if (!el) return; const d = target - Date.now();
    if (d <= 0) { el.innerHTML = "<div><b>শুভ বিবাহ</b><span>Today · আজ</span></div>"; return; }
    const days = Math.floor(d / 864e5), hrs = Math.floor((d % 864e5) / 36e5), min = Math.floor((d % 36e5) / 6e4);
    el.innerHTML = `<div><b>${days}</b><span>DAYS · দিন</span></div><div><b>${hrs}</b><span>HOURS · ঘণ্টা</span></div><div><b>${min}</b><span>MINUTES · মিনিট</span></div>`;
  }
  countdown(); setInterval(countdown, 30000);

  /* ------------------------------------------------------------ music: YouTube → mp3 → generated tune */
  const music = (() => {
    const cfg = D.music || {}, btn = $("#sound"), audio = $("#song");
    const ytId = (() => { const m = String(cfg.youtube || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/)?([A-Za-z0-9_-]{11})(?:[?&]|$)/); return cfg.youtube ? m && m[1] : null; })();
    let on = false, mode = null, yt = null, ytReady = false, ac = null, master = null, timer = null;
    if (ytId) {                                     // embed a hidden YouTube player (official IFrame API)
      window.onYouTubeIframeAPIReady = () => {
        yt = new YT.Player("yt", { width: 1, height: 1, videoId: ytId,
          playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: ytId, start: cfg.startAt || 0, playsinline: 1 },
          events: { onReady: () => { ytReady = true; if (on && mode === "yt") yt.playVideo(); }, onError: () => { if (on) { mode = null; fileOrSynth(); } } } });
      };
      const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
    }
    function fileOrSynth() {
      if (cfg.file) { audio.src = cfg.file; audio.volume = .7; audio.play().then(() => (mode = "file")).catch(() => { mode = "synth"; synth(); }); }
      else { mode = "synth"; synth(); }
    }
    function synth() {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); master.gain.linearRampToValueAtTime(.16, ac.currentTime + 3);
      const verb = ac.createConvolver(), len = ac.sampleRate * 2.5, buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      verb.buffer = buf; const wet = ac.createGain(); wet.gain.value = .35; verb.connect(wet).connect(master);
      const bus = ac.createGain(); bus.connect(master); bus.connect(verb);
      for (const [f, g] of [[146.83, .05], [220, .035], [293.66, .025], [73.42, .04]]) {
        const o = ac.createOscillator(), og = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        o.type = "triangle"; o.frequency.value = f; og.gain.value = g; lfo.frequency.value = .15 + Math.random() * .2; lg.gain.value = g * .5;
        lfo.connect(lg).connect(og.gain); o.connect(og).connect(bus); o.start(); lfo.start();
      }
      const N = { S: 293.66, R: 329.63, G: 369.99, P: 440, D: 493.88, s: 587.33, r: 659.26, d0: 246.94 };
      const phrase = [["S",1],["R",1],["G",2],["P",1],["G",1],["R",1],["S",1],["R",1],["G",1],["P",1],["D",1],["P",2],["G",1],["R",1],
        ["G",1],["P",1],["D",1],["s",2],["D",1],["P",1],["G",1],["R",1],["S",1],["d0",1],["S",4],
        ["s",1],["r",1],["s",1],["D",1],["P",2],["G",1],["P",1],["D",1],["P",1],["G",1],["R",1],["S",4]];
      const beat = 60 / 66; let t = ac.currentTime + .8, k = 0;
      function note(f, at, dur) {
        const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(), vib = ac.createOscillator(), vg = ac.createGain(), g2 = ac.createGain();
        o.type = "sine"; o2.type = "triangle"; o.frequency.value = f; o2.frequency.value = f * 2; vib.frequency.value = 5.2; vg.gain.value = f * .006;
        vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); g2.gain.value = .18; o2.connect(g2).connect(g);
        lp.type = "lowpass"; lp.frequency.value = 2400; o.connect(g); g.connect(lp).connect(bus);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.22, at + .09); g.gain.linearRampToValueAtTime(.15, at + dur * .6); g.gain.linearRampToValueAtTime(0, at + dur + .25);
        for (const x of [o, o2, vib]) { x.start(at); x.stop(at + dur + .4); }
      }
      function bell(at) { for (const [f, gv] of [[1174.66, .08], [2349.3, .03], [1760, .025]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f;
        g.gain.setValueAtTime(gv, at); g.gain.exponentialRampToValueAtTime(.0001, at + 2.4); o.connect(g).connect(bus); o.start(at); o.stop(at + 2.5); } }
      timer = setInterval(() => { while (t < ac.currentTime + 2) { const [n, b] = phrase[k]; note(N[n], t, b * beat * .95); t += b * beat; k = (k + 1) % phrase.length; if (k === 0 || k === 14) bell(t); } }, 300);
    }
    function start() {
      if (on) return; on = true; btn.classList.remove("off");
      if (mode === "yt" && yt) { yt.playVideo(); return; } if (mode === "file") { audio.play(); return; }
      if (ytId) { mode = "yt"; if (ytReady) yt.playVideo(); else setTimeout(() => { if (on && !ytReady) { mode = null; fileOrSynth(); } }, 6000); }
      else if (!mode) fileOrSynth();
      else if (mode === "synth") synth();
    }
    function stop() {
      on = false; btn.classList.add("off");
      if (mode === "yt" && yt) yt.pauseVideo(); if (mode === "file") audio.pause();
      if (mode === "synth" && master) { master.gain.linearRampToValueAtTime(0, ac.currentTime + .6); clearInterval(timer); const m = master; master = null; setTimeout(() => m.disconnect(), 700); }
    }
    btn.addEventListener("click", (e) => { e.stopPropagation(); on ? stop() : start(); });
    btn.classList.add("off");
    return { start };
  })();

  /* ------------------------------------------------------------ boot */
  addEventListener("resize", () => { resize(); if (stage === "closed") seedButterflies(); });
  resize(); seedStars(); raf(tick);
  Promise.all(KINDS.map((k) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = `assets/butterflies/butterfly-${k}.webp`; })))
    .then((imgs) => { buildSprites(imgs.filter(Boolean)); if (stage === "closed") seedButterflies(); else ambient(8); });
  if (params.has("shot")) {                          // screenshot aid: mirror the canvas into an <img> (headless capture skips canvas)
    const mirror = new Image(); mirror.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none";
    document.body.appendChild(mirror); setInterval(() => { mirror.src = cv.toDataURL(); }, 400);
  }
  const step = params.get("step");
  if (step === "open") { stage = "busy"; setTimeout(() => { releaseButterflies(); cls(["open"]); }, 300); }
  else if (step !== null && !isNaN(+step)) {
    const i = Math.max(0, Math.min(pages.length - 1, +step));
    if (i < story.length) { cls(["open", "zoom", "live"]); stage = "live"; } else { cls(["after"]); stage = "after"; }
    show(i);
  }
})();
