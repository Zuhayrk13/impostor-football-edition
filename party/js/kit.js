/* Squad Night — shared game kit: timed card rounds, tilt, microphone level, drawing pad, team scores. */
(() => {
  "use strict";
  const { U, SFX, ui, vibrate, onCleanup } = SN;

  /* Timed card round: shows one card at a time with action buttons until the clock runs out.
     next() -> card | null; render(card) -> html; buttons: [{id,label,kind}]
     resolves { log:[{card,id}], last: card-on-screen-at-timeout | null } */
  function timedCards({ kicker = "", seconds, next, render, buttons, tilt = false, scoreOf = log => log.filter(x => x.id === "got").length }) {
    return ui.view({
      cls: "cards",
      body: `<div class="tc">
          <div class="tc-top"><span class="mini-clock" id="tcc">${U.fmt(seconds)}</span><span class="tc-kick">${kicker}</span><span class="tc-score" id="tcs">0</span></div>
          <div class="clock-bar"><i id="tcb"></i></div>
          <div class="tc-card pop" id="tcard"></div>
          ${tilt ? `<p class="small center-text">On your forehead: tilt <b>down</b> = got it · tilt <b>up</b> = pass</p>` : ""}
        </div>`,
      foot: `<div class="btn-row">${buttons.map(b => `<button class="btn ${b.kind || ""}" data-b="${b.id}">${b.label}</button>`).join("")}</div>`
    }, (root, done) => {
      const log = [];
      const cardEl = root.querySelector("#tcard"), clk = root.querySelector("#tcc"), bar = root.querySelector("#tcb"), sc = root.querySelector("#tcs");
      let card = next();
      const draw = () => { cardEl.classList.remove("pop"); void cardEl.offsetWidth; cardEl.classList.add("pop"); cardEl.innerHTML = render(card); sc.textContent = scoreOf(log); };
      if (!card) { done({ log, last: null }); return; }
      draw();
      let over = false;
      const timer = ui.timer(seconds, {
        onTick: l => { clk.textContent = U.fmt(Math.ceil(l)); clk.classList.toggle("low", l <= 10); bar.style.width = (l / seconds * 100) + "%"; },
        onEnd: () => { over = true; done({ log, last: card }); }
      });
      const press = id => {
        if (over) return;
        log.push({ card, id });
        if (id === "got") { SFX.good(); vibrate(40); } else if (id === "var" || id === "foul") { SFX.buzz(); vibrate([80, 40, 80]); } else SFX.tock();
        card = next(id);
        if (!card) { over = true; timer.stop(); done({ log, last: null }); return; }
        draw();
      };
      root.querySelectorAll("[data-b]").forEach(b => b.onclick = () => press(b.dataset.b));
      if (tilt) startTilt(dir => press(dir === "down" ? "got" : "skip"));
    });
  }

  /* Tilt detection for forehead play (phone upright on forehead, screen facing out).
     Calls cb("down") when tipped screen-to-floor, cb("up") when tipped screen-to-ceiling. */
  function startTilt(cb) {
    let armed = false, sign = 0, last = 0;
    const h = e => {
      const a = e.accelerationIncludingGravity; if (!a || a.z == null) return;
      if (!sign && Math.abs(a.y) > 6) sign = a.y > 0 ? 1 : -1;   // Android reports +g upright, iOS -g
      const s = sign || 1, z = a.z * s;
      if (Math.abs(z) < 4) armed = true;
      const now = Date.now();
      if (!armed || now - last < 700) return;
      if (z < -7.5) { armed = false; last = now; cb("down"); }
      else if (z > 7.5) { armed = false; last = now; cb("up"); }
    };
    window.addEventListener("devicemotion", h);
    onCleanup(() => window.removeEventListener("devicemotion", h));
  }

  /* iOS needs an explicit permission tap for motion sensors */
  async function motionPermission() {
    try {
      if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === "function") {
        return (await DeviceMotionEvent.requestPermission()) === "granted";
      }
    } catch { return false; }
    return true;
  }

  /* Microphone level meter. Resolves to {level():0..1, stop()} or null if unavailable. */
  async function mic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser();
      an.fftSize = 512; src.connect(an);
      const buf = new Uint8Array(an.fftSize);
      const stop = () => { stream.getTracks().forEach(t => t.stop()); try { ac.close(); } catch {} };
      return {
        level() {
          an.getByteTimeDomainData(buf);
          let sum = 0; for (const v of buf) { const x = (v - 128) / 128; sum += x * x; }
          return Math.min(1, Math.sqrt(sum / buf.length) * 3.2);
        },
        stop
      };
    } catch { return null; }
  }

  /* Drawing pad. opts: {color, maxStrokes, bg (dataURL to start from)}. Returns controller. */
  function pad(canvas, { color = "#fff", width = 6, maxStrokes = Infinity, onStroke, base } = {}) {
    const ctx2 = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx2.scale(dpr, dpr); ctx2.lineCap = "round"; ctx2.lineJoin = "round";
    const strokes = base ? base.map(s => ({ ...s, pts: s.pts.slice() })) : [];
    let cur = null, enabled = true;
    const W = r.width, H = r.height;
    const drawStroke = s => {
      ctx2.strokeStyle = s.color; ctx2.lineWidth = s.width * Math.min(W, H) / 340;
      ctx2.beginPath();
      s.pts.forEach(([x, y], i) => { const px = x * W, py = y * H; i ? ctx2.lineTo(px, py) : ctx2.moveTo(px, py); });
      if (s.pts.length === 1) ctx2.lineTo(s.pts[0][0] * W + .1, s.pts[0][1] * H);
      ctx2.stroke();
    };
    const redraw = () => { ctx2.clearRect(0, 0, W, H); strokes.forEach(drawStroke); };
    const pos = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
    let mine = 0;
    canvas.addEventListener("pointerdown", e => {
      if (!enabled || mine >= maxStrokes) return;
      e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch {}
      cur = { color, width, pts: [pos(e)] }; strokes.push(cur); redraw();
    });
    canvas.addEventListener("pointermove", e => { if (!cur) return; e.preventDefault(); cur.pts.push(pos(e)); drawStroke({ ...cur, pts: cur.pts.slice(-2) }); });
    const end = () => { if (!cur) return; cur = null; mine++; onStroke && onStroke(mine); };
    canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
    redraw();
    return {
      strokes, redraw,
      undo() { if (mine > 0) { strokes.pop(); mine--; redraw(); onStroke && onStroke(mine); } },
      clear() { strokes.splice(0, strokes.length - mine); mine = 0; redraw(); },
      setColor(c) { color = c; }, setWidth(w) { width = w; },
      lock() { enabled = false; },
      count: () => mine
    };
  }
  /* Render strokes into a static canvas (for replays) */
  function paint(canvas, strokes) { const p = pad(canvas, { base: strokes }); p.lock(); return p; }

  /* Team scoreboard strip */
  const teamStrip = (teams, scores, active = -1) =>
    `<div class="team-score">${teams.map((t, i) => `<div class="${i === active ? "on" : ""}" style="--tc:${t.color}">${t.emoji} ${t.name}<b>${scores[i]}</b></div>`).join("")}</div>`;

  SN.kit = { timedCards, startTilt, motionPermission, mic, pad, paint, teamStrip };
})();
