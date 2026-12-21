/* RSVP popup for the invitation site.
   Adds: a small "RSVP" button, a full-screen form popup, and the WhatsApp group link after sending.
   Opens with any element that has [data-rsvp], or with ?rsvp / #rsvp in the link.
   Saves to Google Sheets through INVITE.rsvpEndpoint (see website/rsvp-backend/README.md).
   With no endpoint yet, the reply goes to WhatsApp as a ready-written message instead. */
(() => {
  "use strict";
  const D = window.INVITE || {};
  const END = D.rsvpEndpoint || "", GROUP = D.whatsappGroup || "", HOST = (D.rsvpWhatsApp || "+919434047573").replace(/\D/g, "");
  const KEY = "sm-rsvp-v1";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const trains = [...(D.arriving || [])].map(([t, n, name]) => `<option value="${esc(n)} ${esc(name)} (${esc(t)})">`).join("");
  const radios = (name, opts, req) => `<div class="seg">${opts.map(([v, l], i) =>
    `<label><input type="radio" name="${name}" value="${esc(v)}"${req && i === 0 ? " required" : ""}><span>${l}</span></label>`).join("")}</div>`;
  const yn = (name) => radios(name, [["Yes", "Yes · হ্যাঁ"], ["No", "No · না"]]);

  const html = `
  <div class="rsvp-modal" id="rsvpModal" role="dialog" aria-modal="true" aria-labelledby="rsvpTitle" hidden>
    <div class="rsvp-sheet">
      <button class="rsvp-x" type="button" data-close aria-label="Close">✕</button>
      <header>
        <p class="bn-head">আমন্ত্রণ গ্রহণ</p>
        <h2 id="rsvpTitle" class="script">RSVP</h2>
        <p class="caps">Sanu &amp; Mayuri · 11 &amp; 14 February 2027</p>
        <p class="rsvp-sub">Please tell us if you can come, so we can plan food, rooms and pickups.<br><span class="bn">আপনি আসছেন কিনা জানালে খাবার, থাকা ও যাতায়াতের ব্যবস্থা করতে সুবিধা হবে।</span></p>
      </header>
      <form id="rsvpForm" novalidate>
        <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
        <fieldset><legend>About you · আপনার পরিচয়</legend>
          <label class="f"><span>Full name *</span><input name="name" required autocomplete="name" maxlength="120" placeholder="e.g. Rahul Sen"></label>
          <label class="f"><span>Mobile (WhatsApp) *</span><input name="mobile" required type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="+91 98xxxxxxxx"></label>
          <label class="f"><span>Email *</span><input name="email" required type="email" autocomplete="email" maxlength="120" placeholder="you@gmail.com"></label>
          <label class="f"><span>Coming from (city)</span><input name="city" maxlength="120" autocomplete="address-level2" placeholder="e.g. Kolkata"></label>
          <div class="f"><span>Guest of</span>${radios("side", [["Groom's side", "Groom · বরপক্ষ"], ["Bride's side", "Bride · কনেপক্ষ"], ["Both / Friend", "Both / Friend"]])}</div>
        </fieldset>

        <fieldset><legend>Are you coming? · আসছেন কি? *</legend>
          ${radios("attending", [["Yes", "Yes, joyfully 🎉"], ["Maybe", "Maybe · tentative"], ["No", "Sorry, can't come"]], true)}
        </fieldset>

        <div id="rsvpMore">
          <fieldset><legend>Which events? · কোন অনুষ্ঠানে?</legend>
            <div class="checks">
              <label><input type="checkbox" name="evWedding" checked><span>💍 Wedding · শুভ বিবাহ — Thu, 11 Feb</span></label>
              <label><input type="checkbox" name="evBasi"><span>🌼 Basi Biye · বাসি বিয়ে — date to be announced</span></label>
              <label><input type="checkbox" name="evReception" checked><span>🍽️ Bou Bhaat &amp; Reception · বৌভাত — Sun, 14 Feb, 7:30 PM</span></label>
            </div>
          </fieldset>

          <fieldset><legend>How many people? · কতজন?</legend>
            <div class="row2">
              <div class="f"><span>Adults (with you)</span><div class="step"><button type="button" data-step="-1" data-for="adults">−</button><input name="adults" type="number" min="1" max="30" value="1" inputmode="numeric"><button type="button" data-step="1" data-for="adults">+</button></div></div>
              <div class="f"><span>Children</span><div class="step"><button type="button" data-step="-1" data-for="children">−</button><input name="children" type="number" min="0" max="30" value="0" inputmode="numeric"><button type="button" data-step="1" data-for="children">+</button></div></div>
            </div>
            <label class="f" id="agesBox" hidden><span>Children's ages</span><input name="childAges" maxlength="60" placeholder="e.g. 4, 9"></label>
          </fieldset>

          <fieldset><legend>Food · খাবার</legend>
            ${radios("food", [["Veg", "Veg · নিরামিষ"], ["Non-veg", "Non-veg · আমিষ"], ["Veg · no onion/garlic", "No onion/garlic"]])}
            <label class="f"><span>Allergies or diet needs</span><textarea name="allergies" rows="2" maxlength="300" placeholder="e.g. peanut allergy, diabetic, no prawns, lactose intolerant — or leave empty"></textarea></label>
          </fieldset>

          <fieldset><legend>Travel (tentative is fine) · যাতায়াত</legend>
            <label class="f"><span>How are you coming?</span><select name="travelMode">
              <option value="">— choose —</option><option>Train</option><option>Bus</option><option>Own car / taxi</option><option>Flight + road</option><option>Already in Balurghat</option></select></label>
            <div class="row2">
              <label class="f"><span>Arrival date</span><input name="arrivalDate" type="date" min="2027-02-01" max="2027-02-28"></label>
              <label class="f"><span>Arrival time</span><input name="arrivalTime" type="time"></label>
            </div>
            <label class="f"><span>Arriving at</span><select name="arrivalPoint">
              <option value="">— choose —</option><option>Balurghat railway station</option><option>Balurghat bus stand</option><option>Malda Town</option><option>Directly at the venue / home</option><option>Other</option></select></label>
            <label class="f"><span>Train / bus / flight number</span><input name="transportNo" list="rsvpTrains" maxlength="80" placeholder="e.g. 13189 Sealdah – Balurghat Express"><datalist id="rsvpTrains">${trains}</datalist></label>
            <label class="f"><span>Leaving date</span><input name="departureDate" type="date" min="2027-02-01" max="2027-03-10"></label>
            <div class="row2">
              <div class="f"><span>Need pickup?</span>${yn("needPickup")}</div>
              <div class="f"><span>Need a room?</span>${yn("needStay")}</div>
            </div>
            <label class="f" id="roomsBox" hidden><span>How many rooms?</span><input name="rooms" type="number" min="1" max="10" value="1" inputmode="numeric"></label>
          </fieldset>
        </div>

        <fieldset><legend>Anything else · অন্য কিছু</legend>
          <label class="f" id="needsBox"><span>Special needs (wheelchair, elderly, baby food…)</span><input name="specialNeeds" maxlength="300"></label>
          <label class="f"><span>A message for Sanu &amp; Mayuri</span><textarea name="message" rows="2" maxlength="1000" placeholder="Your blessings and wishes 💌"></textarea></label>
          <div class="checks"><label><input type="checkbox" name="joinGroup" checked><span>Add me to the wedding WhatsApp group for updates</span></label></div>
        </fieldset>

        <p class="rsvp-status" id="rsvpStatus" role="status" aria-live="polite"></p>
        <button class="btn rsvp-send" id="rsvpSend" type="submit">Send my RSVP · পাঠান</button>
        <p class="rsvp-fine" id="rsvpFine"></p>
      </form>

      <div class="rsvp-done" id="rsvpDone" hidden>
        <p class="script big">Thank you!</p>
        <p class="bn-head mid">ধন্যবাদ</p>
        <p id="rsvpDoneMsg" class="en"></p>
        <div class="rsvp-join" id="rsvpJoin" hidden>
          <p class="en strong">📢 Please join our WhatsApp group</p>
          <p class="bn small">সব খবর, সময়সূচি ও আপডেট এই গ্রুপে পাবেন — অনুগ্রহ করে যোগ দিন।</p>
          <p class="en soft">All updates, timings, venue maps and photos will be shared there.</p>
          <a class="btn wa" id="rsvpGroup" href="#" target="_blank" rel="noopener">Join the WhatsApp group</a>
          <div class="rsvp-link"><span id="rsvpLinkText"></span><button type="button" id="rsvpCopy">Copy link</button></div>
        </div>
        <button class="btn ghost" type="button" id="rsvpEdit">✎ Change my reply</button>
        <button class="btn ghost" type="button" data-close>Back to the invitation</button>
      </div>
    </div>
  </div>
  <button class="rsvp-pill pulse" id="rsvpPill" type="button" data-rsvp>💌 RSVP</button>
  <div class="rsvp-nudge" id="rsvpNudge" role="dialog" aria-labelledby="rsvpNudgeT" hidden>
    <button class="rsvp-nudge-x" type="button" data-later aria-label="Close">✕</button>
    <p class="bn">আপনি কি আসছেন? অনুগ্রহ করে জানান</p>
    <p class="en" id="rsvpNudgeT">Will you join us? Please let us know 💌</p>
    <p class="soft">It takes one minute.</p>
    <div class="rsvp-nudge-b">
      <button class="btn" type="button" data-rsvp>RSVP now</button>
      <button class="btn ghost" type="button" data-later>Later</button>
    </div>
  </div>`;
  document.body.insertAdjacentHTML("beforeend", html);

  const $ = (s) => document.querySelector(s);
  const modal = $("#rsvpModal"), form = $("#rsvpForm"), status = $("#rsvpStatus"), send = $("#rsvpSend");
  $("#rsvpFine").textContent = END
    ? "You will get a confirmation email. To change your reply later, send the form again with the same mobile number."
    : "This opens WhatsApp with your reply written out. Press send in WhatsApp to finish.";

  // The site swipes between pages on touch / wheel / keys at window level. Keep those inside the popup.
  ["touchstart", "touchend", "wheel", "keydown", "click"].forEach((t) => modal.addEventListener(t, (e) => {
    e.stopPropagation(); if (t === "keydown" && e.key === "Escape") close();
  }, { passive: t !== "keydown" && t !== "click" }));

  let lastFocus = null;
  function open() {
    hideNudge(); try { sessionStorage.setItem(KEY + "-nudged", "1"); } catch (_) {}
    lastFocus = document.activeElement; modal.hidden = false; document.body.classList.add("rsvp-open");
    requestAnimationFrame(() => modal.classList.add("in"));
    setTimeout(() => (form.hidden ? $("#rsvpEdit") : form.elements.name).focus({ preventScroll: true }), 350);
  }
  function close() {
    modal.classList.remove("in"); document.body.classList.remove("rsvp-open");
    setTimeout(() => { modal.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus(); }, 300);
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-rsvp]")) { e.preventDefault(); e.stopPropagation(); open(); }
  }, true);
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
    const b = e.target.closest("[data-step]");
    if (b) { const i = form.elements[b.dataset.for]; i.value = Math.min(+i.max, Math.max(+i.min, (+i.value || 0) + +b.dataset.step)); sync(); }
  });
  $("#rsvpCopy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText(GROUP); e.target.textContent = "Copied ✓"; }
    catch (_) { const r = document.createRange(); r.selectNodeContents($("#rsvpLinkText")); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = "Selected — copy it"; }
    setTimeout(() => (e.target.textContent = "Copy link"), 2500);
  });
  $("#rsvpEdit").addEventListener("click", () => { $("#rsvpDone").hidden = true; form.hidden = false; form.elements.name.focus(); });

  const F = form.elements;
  function sync() {
    const att = (form.querySelector("[name=attending]:checked") || {}).value;
    $("#rsvpMore").hidden = att === "No"; $("#needsBox").hidden = att === "No";
    $("#agesBox").hidden = !(+F.children.value > 0);
    $("#roomsBox").hidden = (form.querySelector("[name=needStay]:checked") || {}).value !== "Yes";
    if (F.travelMode.value === "Already in Balurghat") F.arrivalPoint.value = "Directly at the venue / home";
  }
  form.addEventListener("change", sync); form.addEventListener("input", sync);

  function data() {
    const fd = new FormData(form), d = {};
    for (const [k, v] of fd.entries()) d[k] = typeof v === "string" ? v.trim() : v;
    ["evWedding", "evBasi", "evReception", "joinGroup"].forEach((k) => (d[k] = F[k].checked ? "Yes" : "No"));
    if (d.needStay !== "Yes") d.rooms = "";
    if (!(+d.children > 0)) d.childAges = "";
    return d;
  }
  function check(d) {
    if (!d.name) return ["name", "Please write your name · নাম লিখুন"];
    if ((d.mobile || "").replace(/\D/g, "").length < 10) return ["mobile", "Please write a 10-digit mobile number · মোবাইল নম্বর লিখুন"];
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || "")) return ["email", "Please write a valid email · সঠিক ইমেল লিখুন"];
    if (!d.attending) return ["attending", "Please choose if you are coming · আসছেন কিনা বেছে নিন"];
    return null;
  }
  const say = (m, cls) => { status.textContent = m; status.className = "rsvp-status " + (cls || ""); };

  function waText(d) {
    const L = [`RSVP — Sanu & Mayuri`, `Name: ${d.name}`, `Mobile: ${d.mobile}`, `Email: ${d.email}`, `Coming: ${d.attending}`];
    if (d.city) L.push(`From: ${d.city}`); if (d.side) L.push(`Guest of: ${d.side}`);
    if (d.attending !== "No") {
      const ev = [["Wedding 11 Feb", d.evWedding], ["Basi Biye", d.evBasi], ["Bou Bhaat 14 Feb", d.evReception]].filter((x) => x[1] === "Yes").map((x) => x[0]);
      L.push(`Events: ${ev.join(", ") || "-"}`, `People: ${d.adults} adult(s), ${d.children} child(ren)${d.childAges ? ` (ages ${d.childAges})` : ""}`);
      if (d.food) L.push(`Food: ${d.food}`); if (d.allergies) L.push(`Allergies/diet: ${d.allergies}`);
      if (d.travelMode) L.push(`Travel: ${d.travelMode}${d.arrivalPoint ? `, arriving at ${d.arrivalPoint}` : ""}`);
      if (d.arrivalDate) L.push(`Arrival (tentative): ${d.arrivalDate} ${d.arrivalTime || ""}`.trim());
      if (d.transportNo) L.push(`Train/bus/flight: ${d.transportNo}`); if (d.departureDate) L.push(`Leaving: ${d.departureDate}`);
      if (d.needPickup) L.push(`Pickup: ${d.needPickup}`); if (d.needStay) L.push(`Room: ${d.needStay}${d.rooms ? ` (${d.rooms})` : ""}`);
      if (d.specialNeeds) L.push(`Special needs: ${d.specialNeeds}`);
    }
    L.push(`WhatsApp group: ${d.joinGroup}`); if (d.message) L.push(`Message: ${d.message}`);
    return L.join("\n");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = data(), bad = check(d);
    if (bad) { say(bad[1], "err"); const el = F[bad[0]]; (el instanceof RadioNodeList ? el[0] : el).focus(); return; }
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {}
    if (!END) { window.open(`https://wa.me/${HOST}?text=${encodeURIComponent(waText(d))}`, "_blank", "noopener"); done(d, false); return; }
    send.disabled = true; say("Sending… · পাঠানো হচ্ছে…");
    try {
      // text/plain: no CORS preflight (Apps Script cannot answer one)
      const r = await fetch(END, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "Server error");
      say(""); done(d, j.updated);
    } catch (err) {
      say(`Could not send (${err.message}). Please try again, or send it on WhatsApp.`, "err");
      const a = document.createElement("a"); a.href = `https://wa.me/${HOST}?text=${encodeURIComponent(waText(d))}`; a.target = "_blank"; a.rel = "noopener";
      a.textContent = " Send on WhatsApp ↗"; status.appendChild(a);
    } finally { send.disabled = false; }
  });

  function done(d, updated) {
    form.hidden = true; $("#rsvpDone").hidden = false;
    $("#rsvpDoneMsg").textContent = d.attending === "Yes" ? `${updated ? "Your reply is updated. " : ""}We can't wait to celebrate with you, ${d.name.split(" ")[0]}! 🦋`
      : d.attending === "Maybe" ? "Thank you! Please send the form again when your plan is sure." : "We will miss you. Thank you for letting us know. 🙏";
    $("#rsvpJoin").hidden = !GROUP;
    if (GROUP) { $("#rsvpGroup").href = GROUP; $("#rsvpLinkText").textContent = GROUP.replace(/^https?:\/\//, ""); }
    replied();
  }
  function replied() { const p = $("#rsvpPill"); p.textContent = "RSVP ✓"; p.classList.remove("pulse"); hideNudge(); }

  // Prefill from this phone's last reply
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s) {
      Object.entries(s).forEach(([k, v]) => {
        const el = F[k]; if (!el) return;
        if (el instanceof RadioNodeList) [...el].forEach((r) => (r.checked = r.value === v));
        else if (el.type === "checkbox") el.checked = v === "Yes"; else el.value = v;
      });
      replied();
    }
  } catch (_) {}
  sync();

  // Small "Will you join us?" popup: once per visit, about 4 s after the card opens, never after a reply.
  function hideNudge() { const n = $("#rsvpNudge"); if (n && !n.hidden) { n.classList.remove("in"); setTimeout(() => (n.hidden = true), 300); } }
  const nudge = $("#rsvpNudge");
  ["touchstart", "touchend", "wheel"].forEach((t) => nudge.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  nudge.addEventListener("click", (e) => {
    if (e.target.closest("[data-later]") || e.target.closest("[data-rsvp]")) { hideNudge(); try { sessionStorage.setItem(KEY + "-nudged", "1"); } catch (_) {} }
  });
  let nudgeTimer = 0;
  const seen = () => { try { return !!localStorage.getItem(KEY) || !!sessionStorage.getItem(KEY + "-nudged"); } catch (_) { return false; } };
  const watch = new MutationObserver(() => {
    if (!document.body.classList.contains("live") || nudgeTimer || seen()) return;
    nudgeTimer = setTimeout(() => {
      if (seen() || !modal.hidden) return;
      nudge.hidden = false; requestAnimationFrame(() => nudge.classList.add("in"));
      try { sessionStorage.setItem(KEY + "-nudged", "1"); } catch (_) {}
    }, 4000);
  });
  watch.observe(document.body, { attributes: true, attributeFilter: ["class"] });

  const q = new URLSearchParams(location.search);
  if (q.has("rsvp") || location.hash === "#rsvp") setTimeout(open, 600);
})();
