// The room, drawn entirely in code: one frame, warm lamplight against a teal storm.
// Logical stage is 1280x720; the canvas scales to fit. `t` is seconds; screenshot
// states pass a fixed t so renders are stable.
export const W = 1280, H = 720;

// Clickable regions, in stage coordinates. Order is keyboard-cycle order.
export const HOTSPOTS = [
  { id: "window",    label: "the storm window",        x: 202, y: 108, w: 178, h: 258 },
  { id: "bookshelf", label: "the bookshelf",           x: 408, y: 148, w: 140, h: 378 },
  { id: "clock",     label: "the grandfather clock",   x: 566, y: 104, w: 104, h: 458 },
  { id: "painting",  label: "the harbour painting",    x: 704, y: 104, w: 206, h: 158 },
  { id: "lamp",      label: "the oil lamp",            x: 902, y: 318, w: 76,  h: 122 },
  { id: "drawer",    label: "the desk drawer",         x: 716, y: 452, w: 196, h: 92 },
  { id: "papers",    label: "Maren's papers",          x: 724, y: 398, w: 150, h: 52 },
  { id: "safe",      label: "the iron safe",           x: 988, y: 392, w: 102, h: 156 },
  { id: "door",      label: "the harbour door",        x: 1104, y: 96, w: 152, h: 482 },
  { id: "rug",       label: "the worn rug",            x: 404, y: 592, w: 500, h: 92 },
  { id: "cat",       label: "Biscuit the cat",         x: 104, y: 452, w: 210, h: 206 },
  { id: "plant",     label: "the fern",                x: 330, y: 448, w: 76,  h: 118 },
];

const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
const fill = (c, style, x, y, w, h, r = 0) => { c.fillStyle = style; if (r) { rr(c, x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); };
const grad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, s] of stops) g.addColorStop(o, s); return g; };
const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let z = Math.imul(seed ^ seed >>> 15, 1 | seed); z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z; return ((z ^ z >>> 14) >>> 0) / 4294967296; };

function gear(c, cx, cy, r, teeth, rot, style) {
  c.save(); c.translate(cx, cy); c.rotate(rot); c.fillStyle = style; c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, s = Math.PI / teeth;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a + s * 0.45) * r, Math.sin(a + s * 0.45) * r);
    c.lineTo(Math.cos(a + s * 0.7) * r * 0.8, Math.sin(a + s * 0.7) * r * 0.8);
    c.lineTo(Math.cos(a + s * 1.3) * r * 0.8, Math.sin(a + s * 1.3) * r * 0.8);
  }
  c.closePath(); c.fill();
  c.globalCompositeOperation = "destination-out";
  c.beginPath(); c.arc(0, 0, r * 0.34, 0, 7); c.fill();
  c.globalCompositeOperation = "source-over"; c.restore();
}

function keyShape(c, cx, cy, s, rot, style) {
  c.save(); c.translate(cx, cy); c.rotate(rot); c.strokeStyle = style; c.fillStyle = style;
  c.lineWidth = 4.5 * s; c.beginPath(); c.arc(-14 * s, 0, 9 * s, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(-6 * s, 0); c.lineTo(24 * s, 0); c.stroke();
  c.fillRect(14 * s, 0, 4.5 * s, 10 * s); c.fillRect(21 * s, 0, 4.5 * s, 13 * s);
  c.restore();
}

export function drawRoom(c, s, t, hoverId, focusId) {
  // ---- shell: walls, floor, skirting -------------------------------------
  fill(c, grad(c, 0, 0, 0, H, [[0, "#1d3038"], [0.72, "#24404a"], [1, "#16242e"]]), 0, 0, W, H);
  // back wall panel + wainscot
  fill(c, grad(c, 0, 40, 0, 575, [[0, "#2b4a52"], [1, "#22404a"]]), 150, 36, 980, 540);
  fill(c, "#17303a", 150, 452, 980, 124);
  c.strokeStyle = "rgba(217,164,65,.28)"; c.lineWidth = 2;
  for (let x = 190; x < 1120; x += 118) { c.strokeRect(x, 452 + 14, 92, 92); }
  fill(c, "#0f222c", 150, 446, 980, 8);
  // side walls
  c.fillStyle = grad(c, 0, 0, 150, 0, [[0, "#13262f"], [1, "#1e3842"]]);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(150, 36); c.lineTo(150, 576); c.lineTo(0, 720); c.closePath(); c.fill();
  c.fillStyle = grad(c, W, 0, 1130, 0, [[0, "#101f28"], [1, "#1b333f"]]);
  c.beginPath(); c.moveTo(W, 0); c.lineTo(1130, 36); c.lineTo(1130, 576); c.lineTo(W, 720); c.closePath(); c.fill();
  // ceiling beam + hanging gears (Maren's mobiles)
  fill(c, "#2a1d12", 0, 0, W, 26);
  const sway = Math.sin(t * 0.7) * 0.05;
  gear(c, 492, 74, 30, 9, t * 0.12 + sway, "rgba(190,140,60,.85)");
  gear(c, 540, 58, 19, 8, -t * 0.18, "rgba(160,115,48,.8)");
  gear(c, 952, 66, 24, 9, -t * 0.1, "rgba(190,140,60,.75)");
  c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 2;
  for (const [x, y] of [[492, 44], [540, 39], [952, 42]]) { c.beginPath(); c.moveTo(x, 24); c.lineTo(x, y); c.stroke(); }
  // floorboards
  c.fillStyle = grad(c, 0, 560, 0, H, [[0, "#4a3220"], [1, "#2c1d11"]]);
  c.beginPath(); c.moveTo(150, 576); c.lineTo(1130, 576); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const bx = 150 + i * 98, fx = -60 + i * 140;
    c.beginPath(); c.moveTo(bx, 576); c.lineTo(fx, H); c.stroke();
  }
  for (const y of [606, 644, 688]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }

  drawWindow(c, s, t);
  drawBookshelf(c);
  drawClock(c, s, t);
  drawPainting(c, s);
  drawDesk(c, s, t);
  drawSafe(c, s);
  drawDoor(c, s, t);
  drawRug(c, s);
  drawArmchairCat(c, s, t);
  drawPlant(c, t);

  // lamplight / ambient glows
  if (s.lampLit) {
    const flick = 0.9 + Math.sin(t * 11) * 0.04 + Math.sin(t * 23 + 1) * 0.03;
    const g = c.createRadialGradient(940, 372, 10, 940, 372, 430 * flick);
    g.addColorStop(0, "rgba(255,196,92,.42)"); g.addColorStop(0.5, "rgba(255,170,70,.14)"); g.addColorStop(1, "rgba(255,170,70,0)");
    c.fillStyle = g; c.fillRect(430, 0, 850, 720);
  }
  const moon = c.createRadialGradient(290, 230, 10, 290, 230, 360);
  moon.addColorStop(0, "rgba(140,190,220,.16)"); moon.addColorStop(1, "rgba(140,190,220,0)");
  c.fillStyle = moon; c.fillRect(0, 0, 680, 620);
  // dust motes
  const r = rng(77); c.fillStyle = "rgba(243,231,207,.35)";
  for (let i = 0; i < 42; i++) {
    const x = r() * W, y = 60 + r() * 560, ph = r() * 9;
    c.globalAlpha = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(t * 0.8 + ph));
    c.beginPath(); c.arc(x + Math.sin(t * 0.3 + ph) * 9, y + Math.cos(t * 0.22 + ph) * 6, 1.6, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  // vignette
  const v = c.createRadialGradient(640, 350, 380, 640, 360, 860);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(4,8,11,.5)");
  c.fillStyle = v; c.fillRect(0, 0, W, H);

  // hover / keyboard focus outline
  for (const [id, style, dash] of [[hoverId, "rgba(240,196,106,.95)", []], [focusId, "rgba(240,196,106,.9)", [9, 7]]]) {
    if (!id) continue;
    const h = HOTSPOTS.find((o) => o.id === id); if (!h) continue;
    c.save(); c.strokeStyle = style; c.lineWidth = 2.5; c.setLineDash(dash);
    c.shadowColor = "rgba(240,196,106,.8)"; c.shadowBlur = 12;
    rr(c, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 14); c.stroke(); c.restore();
  }
}

function drawWindow(c, s, t) {
  const x = 210, y = 112, w = 162, h = 250;
  fill(c, "#3a2817", x - 10, y - 10, w + 20, h + 20, 70);
  c.save(); rr(c, x, y, w, h, 62); c.clip();
  fill(c, grad(c, 0, y, 0, y + h, [[0, "#0d2233"], [0.55, "#17404f"], [1, "#0e2c3a"]]), x, y, w, h);
  // moon + clouds
  c.fillStyle = "#e8eef0"; c.beginPath(); c.arc(x + 118, y + 52, 21, 0, 7); c.fill();
  c.fillStyle = "rgba(13,34,51,.85)"; c.beginPath(); c.arc(x + 106, y + 44, 19, 0, 7); c.fill();
  c.fillStyle = "rgba(20,44,58,.8)";
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x + 30 + i * 42 + Math.sin(t * 0.4 + i) * 6, y + 34 + (i % 2) * 22, 38, 13, 0, 0, 7); c.fill(); }
  // sea + lighthouse on the rocks, beam sweeping
  c.fillStyle = "#0a1e2c"; c.fillRect(x, y + 168, w, h - 168);
  c.strokeStyle = "rgba(170,215,230,.55)"; c.lineWidth = 2;
  const r = rng(9);
  for (let i = 0; i < 14; i++) {
    const wy = y + 178 + r() * 62, wx = x + r() * (w - 34);
    c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 9, wy - 4, wx + 18, wy); c.stroke();
  }
  c.fillStyle = "#12242f";
  c.beginPath(); c.moveTo(x + 96, y + 196); c.lineTo(x + 162, y + 196); c.lineTo(x + 150, y + 168); c.lineTo(x + 112, y + 168); c.closePath(); c.fill();
  // striped tower (original, squat harbour light)
  for (let i = 0; i < 4; i++) fill(c, i % 2 ? "#b5503c" : "#e9ddc4", x + 122 - i * 1.5, y + 168 - (i + 1) * 17, 22 + i * 3, 17);
  fill(c, "#243845", x + 118, y + 88, 30, 14, 3);
  const beamA = -0.5 + Math.sin(t * 0.45) * 0.55;
  c.save(); c.translate(x + 133, y + 95); c.rotate(beamA);
  const bg = c.createLinearGradient(0, 0, -190, 0);
  bg.addColorStop(0, "rgba(255,224,150,.75)"); bg.addColorStop(1, "rgba(255,224,150,0)");
  c.fillStyle = bg; c.beginPath(); c.moveTo(0, 0); c.lineTo(-190, -26); c.lineTo(-190, 26); c.closePath(); c.fill(); c.restore();
  c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(x + 133, y + 95, 6, 0, 7); c.fill();
  // rain streaks
  c.strokeStyle = "rgba(190,220,235,.4)"; c.lineWidth = 1.4;
  const rr2 = rng(31);
  for (let i = 0; i < 46; i++) {
    const rx = x + rr2() * w, ry = y + ((rr2() * h + t * 190) % h);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 13); c.stroke();
  }
  c.restore();
  // mullions + sill + curtains
  c.strokeStyle = "#2c1d11"; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x, y + 118); c.lineTo(x + w, y + 118); c.stroke();
  fill(c, "#4a3220", x - 16, y + h + 8, w + 32, 12, 4);
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6;
    c.fillStyle = grad(c, cx - 22, 0, cx + 22, 0, [[0, "#5d2f2a"], [0.5, "#7c4038"], [1, "#4c2723"]]);
    c.beginPath();
    c.moveTo(cx - 20, y - 6); c.quadraticCurveTo(cx + (side ? 16 : -16), y + 130, cx - (side ? 14 : -14), y + h - 30);
    c.lineTo(cx + (side ? -4 : 4), y + h - 30); c.quadraticCurveTo(cx, y + 120, cx + 18, y - 6); c.closePath(); c.fill();
  }
  // little model boat on the sill
  fill(c, "#7c4038", x + 18, y + h - 8, 44, 9, 3);
  c.fillStyle = "#e9ddc4"; c.beginPath(); c.moveTo(x + 40, y + h - 10); c.lineTo(x + 40, y + h - 40); c.lineTo(x + 58, y + h - 10); c.closePath(); c.fill();
}

function drawBookshelf(c) {
  const x = 414, y = 154, w = 128, h = 372;
  fill(c, "#33220f", x - 6, y - 8, w + 12, h + 14, 6);
  fill(c, "#241708", x, y, w, h);
  const r = rng(1234);
  const palette = ["#7c4038", "#2e6f73", "#b07d2b", "#44586e", "#5d6b3a", "#8a5a44", "#6b4a6e", "#a34a3a"];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 12 + shelf * 92;
    let bx = x + 8;
    while (bx < x + w - 16) {
      if (r() < 0.14) { // leaning gap with a small gear / hourglass
        if (r() < 0.5) gear(c, bx + 12, sy + 44, 13, 8, r() * 3, "#b07d2b");
        bx += 26; continue;
      }
      const bw = 11 + r() * 9, bh = 58 + r() * 22;
      fill(c, palette[(r() * palette.length) | 0], bx, sy + 76 - bh, bw, bh, 2);
      fill(c, "rgba(240,220,170,.75)", bx + 2, sy + 76 - bh + 8, bw - 4, 3);
      fill(c, "rgba(0,0,0,.25)", bx, sy + 70, bw, 6);
      bx += bw + 2.5;
    }
    fill(c, "#3d2a16", x, sy + 76, w, 9);
  }
  // globe on top
  c.fillStyle = "#2e6f73"; c.beginPath(); c.arc(x + 96, y - 34, 24, 0, 7); c.fill();
  c.fillStyle = "#7fae7a";
  c.beginPath(); c.ellipse(x + 86, y - 42, 11, 7, 0.6, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x + 106, y - 24, 9, 6, -0.4, 0, 7); c.fill();
  c.strokeStyle = "#b07d2b"; c.lineWidth = 3;
  c.beginPath(); c.arc(x + 96, y - 34, 27, 0.4, 2.6); c.stroke();
  fill(c, "#33220f", x + 84, y - 12, 24, 6, 2);
}

function drawClock(c, s, t) {
  const x = 572, y = 108, w = 92, h = 454;
  fill(c, grad(c, x, 0, x + w, 0, [[0, "#4a2f18"], [0.5, "#5f3d20"], [1, "#3c2612"]]), x, y, w, h, 10);
  // arched hood + finials
  c.fillStyle = "#5f3d20"; c.beginPath(); c.arc(x + w / 2, y + 8, w / 2, Math.PI, 0); c.fill();
  for (const fx of [x + 8, x + w / 2, x + w - 8]) { c.fillStyle = "#d9a441"; c.beginPath(); c.arc(fx, y - 34 + (fx === x + w / 2 ? -8 : 6), 6, 0, 7); c.fill(); }
  // face — stopped at 8:17, the clue in plain sight
  const cx = x + w / 2, cy = y + 58;
  c.fillStyle = "#e9ddc4"; c.beginPath(); c.arc(cx, cy, 38, 0, 7); c.fill();
  c.strokeStyle = "#b07d2b"; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 38, 0, 7); c.stroke();
  c.fillStyle = "#33220f"; c.font = "bold 13px Georgia"; c.textAlign = "center"; c.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    c.fillText(n, cx + Math.cos(a) * 28, cy + Math.sin(a) * 28);
  });
  const hourA = ((8 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (17 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = "#241708"; c.lineCap = "round";
  c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(hourA) * 19, cy + Math.sin(hourA) * 19); c.stroke();
  c.lineWidth = 3.5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(minA) * 29, cy + Math.sin(minA) * 29); c.stroke();
  c.fillStyle = "#b5503c"; c.beginPath(); c.arc(cx, cy, 4, 0, 7); c.fill();
  // glass trunk: pendulum (swings only once the gear is home), weights
  fill(c, "rgba(16,32,40,.88)", x + 14, y + 118, w - 28, 238, 8);
  c.strokeStyle = "#b07d2b"; c.lineWidth = 3; rr(c, x + 14, y + 118, w - 28, 238, 8); c.stroke();
  const swing = s.gearIn ? Math.sin(t * 2.6) * 0.34 : 0.16;
  c.save(); c.translate(cx, y + 128); c.rotate(swing);
  c.strokeStyle = "#d9a441"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 168); c.stroke();
  const pg = c.createRadialGradient(-5, 178, 2, 0, 184, 22);
  pg.addColorStop(0, "#f0c46a"); pg.addColorStop(1, "#a8741f");
  c.fillStyle = pg; c.beginPath(); c.arc(0, 184, 19, 0, 7); c.fill(); c.restore();
  for (const wx of [x + 26, x + w - 26]) {
    c.strokeStyle = "rgba(217,164,65,.6)"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(wx, y + 122); c.lineTo(wx, y + 250); c.stroke();
    fill(c, "#8a6420", wx - 6, y + 250, 12, 44, 6);
  }
  if (s.gearIn) gear(c, cx, y + 152, 17, 9, t * 1.4, "#d9a441");
  else { // empty axle where a gear belongs
    c.strokeStyle = "rgba(240,196,106,.75)"; c.lineWidth = 2; c.setLineDash([4, 4]);
    c.beginPath(); c.arc(cx, y + 152, 16, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#d9a441"; c.beginPath(); c.arc(cx, y + 152, 3.5, 0, 7); c.fill();
  }
  // base compartment — springs open when the clock runs again
  fill(c, "#3c2612", x + 10, y + 368, w - 20, 72, 6);
  c.strokeStyle = "#b07d2b"; c.lineWidth = 2.5; rr(c, x + 10, y + 368, w - 20, 72, 6); c.stroke();
  if (s.gearIn) {
    fill(c, "#120b04", x + 16, y + 374, w - 32, 60, 4);
    if (!s.ironKey) {
      keyShape(c, cx, y + 404, 1.15, -0.25, "#cfd6da");
      const gl = 0.5 + 0.5 * Math.sin(t * 4);
      c.fillStyle = `rgba(255,240,190,${0.35 + gl * 0.5})`;
      c.beginPath(); c.arc(cx + 22, y + 392, 3, 0, 7); c.fill();
    }
    // swung-open little door
    c.save(); c.translate(x + 10, y + 368); c.transform(0.32, 0.1, 0, 1, 0, 0);
    fill(c, "#54371c", -26, 0, 26, 72, 4); c.restore();
  } else {
    c.fillStyle = "#d9a441"; c.beginPath(); c.arc(cx, y + 404, 5, 0, 7); c.fill();
    fill(c, "#d9a441", cx - 2, y + 404, 4, 10);
  }
}

function drawPainting(c, s) {
  const x = 712, y = 112, w = 190, h = 142;
  fill(c, "#8a6420", x - 9, y - 9, w + 18, h + 18, 5);
  fill(c, "#5f3d20", x - 4, y - 4, w + 8, h + 8, 3);
  c.save(); rr(c, x, y, w, h, 2); c.clip();
  fill(c, grad(c, 0, y, 0, y + h, [[0, "#e8b06a"], [0.55, "#c96f4a"], [1, "#5d4a63"]]), x, y, w, h);
  c.fillStyle = "#f6d488"; c.beginPath(); c.arc(x + 138, y + 52, 19, 0, 7); c.fill();
  c.fillStyle = "#3c3a55";
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 104); c.quadraticCurveTo(x + 70, y + 78, x + 118, y + 100);
  c.quadraticCurveTo(x + 160, y + 116, x + w, y + 104); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  // painted harbour light + cottages with lit windows
  for (let i = 0; i < 3; i++) fill(c, i % 2 ? "#8a4038" : "#e2d3ae", x + 128, y + 96 - (i + 1) * 15, 15, 15);
  fill(c, "#2c2c40", x + 125, y + 44, 21, 9, 2);
  c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(x + 135, y + 48, 3.5, 0, 7); c.fill();
  const r = rng(55);
  for (let i = 0; i < 6; i++) {
    const hx = x + 14 + i * 17, hy = y + 104 + r() * 12;
    fill(c, "#2c2c40", hx, hy, 14, 12);
    fill(c, "#ffd98a", hx + 4, hy + 4, 4, 5);
  }
  c.strokeStyle = "rgba(44,44,64,.8)"; c.lineWidth = 2;
  for (const [gx, gy] of [[40, 34], [66, 24], [96, 40]]) {
    c.beginPath(); c.moveTo(x + gx - 7, y + gy); c.quadraticCurveTo(x + gx, y + gy - 6, x + gx + 7, y + gy); c.stroke();
  }
  if (!s.lampLit) { fill(c, "rgba(10,20,28,.34)", x, y, w, h); }
  c.restore();
  // brass plaque
  fill(c, "#d9a441", x + w / 2 - 72, y + h + 13, 144, 19, 4);
  c.fillStyle = "#33220f"; c.font = "italic bold 13px Georgia"; c.textAlign = "center";
  c.fillText("“the hour the light died”", x + w / 2, y + h + 27);
}

function drawDesk(c, s, t) {
  const x = 700, top = 436, w = 292;
  // legs + body
  fill(c, "#3c2612", x + 12, top + 66, 16, 62); fill(c, "#3c2612", x + w - 28, top + 66, 16, 62);
  fill(c, grad(c, 0, top, 0, top + 96, [[0, "#5f3d20"], [1, "#452b14"]]), x, top + 16, w, 84, 5);
  fill(c, grad(c, 0, top - 8, 0, top + 18, [[0, "#7a5228"], [1, "#54371c"]]), x - 10, top - 8, w + 20, 26, 6);
  // drawer front (lock I)
  const dx = x + 22, dy = top + 30, dw = 182, dh = 56;
  if (s.drawerOpen) {
    fill(c, "#170e05", dx, dy, dw, dh, 4);
    // pulled-out drawer box
    c.fillStyle = "#6b4822";
    c.beginPath(); c.moveTo(dx, dy + dh); c.lineTo(dx + 26, dy + dh + 30); c.lineTo(dx + dw + 26, dy + dh + 30); c.lineTo(dx + dw, dy + dh); c.closePath(); c.fill();
    fill(c, "#7a5228", dx + 8, dy + dh + 6, dw - 16, 20, 3);
    // the drawer's own front, pulled toward the viewer
    fill(c, "#654321", dx + 18, dy + dh + 24, dw - 4, 30, 4);
    c.strokeStyle = "#33220f"; c.lineWidth = 2.5; rr(c, dx + 28, dy + dh + 30, dw - 24, 18, 4); c.stroke();
    c.fillStyle = "#d9a441"; c.beginPath(); c.arc(dx + dw / 2 + 8, dy + dh + 39, 5, 0, 7); c.fill();
    if (!s.noteTaken) { fill(c, "#e9ddc4", dx + 46, dy + dh + 8, 66, 17, 2); c.strokeStyle = "#b5503c"; c.lineWidth = 2; c.beginPath(); c.moveTo(dx + 74, dy + dh + 8); c.lineTo(dx + 82, dy + dh + 25); c.stroke(); }
    if (!s.matchesTaken) fill(c, "#b5503c", dx + 126, dy + dh + 10, 34, 14, 2);
  } else {
    fill(c, "#54371c", dx, dy, dw, dh, 4);
    c.strokeStyle = "#33220f"; c.lineWidth = 2.5; rr(c, dx + 8, dy + 8, dw - 16, dh - 16, 4); c.stroke();
    c.fillStyle = "#d9a441"; c.beginPath(); c.arc(dx + dw / 2, dy + 20, 6, 0, 7); c.fill();
    fill(c, "#241708", dx + dw / 2 - 2, dy + 20, 4, 9, 2);
  }
  // cupboard door right of drawer
  fill(c, "#4a2f18", x + 218, top + 30, 58, 56, 4);
  c.strokeStyle = "#33220f"; rr(c, x + 226, top + 38, 42, 40, 4); c.stroke();
  c.fillStyle = "#d9a441"; c.beginPath(); c.arc(x + 232, top + 58, 4, 0, 7); c.fill();
  // papers, ink, teapot, spectacles on top
  c.save(); c.translate(x + 66, top - 14); c.rotate(-0.06);
  fill(c, "#e9ddc4", -52, -8, 104, 20, 2);
  c.strokeStyle = "rgba(60,44,28,.65)"; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-44, -2 + i * 6); c.lineTo(30 - i * 12, -2 + i * 6); c.stroke(); }
  c.restore();
  fill(c, "#1c2a33", x + 138, top - 26, 16, 18, 3); // inkwell
  c.strokeStyle = "#e9ddc4"; c.lineWidth = 3; // quill
  c.beginPath(); c.moveTo(x + 146, top - 24); c.quadraticCurveTo(x + 168, top - 52, x + 182, top - 56); c.stroke();
  // teapot with steam
  const tx = x + 196, ty = top - 12;
  c.fillStyle = "#2e6f73"; c.beginPath(); c.ellipse(tx, ty - 12, 24, 17, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(tx + 20, ty - 18); c.quadraticCurveTo(tx + 38, ty - 26, tx + 36, ty - 10); c.lineTo(tx + 22, ty - 8); c.closePath(); c.fill();
  c.strokeStyle = "#2e6f73"; c.lineWidth = 5; c.beginPath(); c.arc(tx - 26, ty - 14, 11, 1.2, 4.6); c.stroke();
  c.fillStyle = "#d9a441"; c.beginPath(); c.arc(tx, ty - 31, 5, 0, 7); c.fill();
  c.strokeStyle = "rgba(243,231,207,.5)"; c.lineWidth = 2.4;
  for (let i = 0; i < 2; i++) {
    const ph = t * 1.6 + i * 2.4;
    c.beginPath(); c.moveTo(tx + 34, ty - 16);
    c.quadraticCurveTo(tx + 40 + Math.sin(ph) * 5, ty - 34, tx + 34 + Math.sin(ph + 1) * 7, ty - 50); c.stroke();
  }
  // oil lamp (right end of desk)
  const lx = 940, ly = top - 8;
  fill(c, "#8a6420", lx - 20, ly - 6, 40, 8, 3);
  c.fillStyle = grad(c, lx - 16, 0, lx + 16, 0, [[0, "#a8741f"], [0.5, "#e0aa4e"], [1, "#8a6420"]]);
  c.beginPath(); c.ellipse(lx, ly - 22, 17, 15, 0, 0, 7); c.fill();
  fill(c, "rgba(210,230,235,.28)", lx - 9, ly - 78, 18, 44, 8);
  c.strokeStyle = "rgba(210,230,235,.55)"; c.lineWidth = 2; rr(c, lx - 9, ly - 78, 18, 44, 8); c.stroke();
  if (s.lampLit) {
    const fl = 1 + Math.sin(t * 13) * 0.12;
    const fg = c.createRadialGradient(lx, ly - 52, 1, lx, ly - 52, 26);
    fg.addColorStop(0, "rgba(255,246,200,.95)"); fg.addColorStop(0.45, "rgba(255,190,80,.85)"); fg.addColorStop(1, "rgba(255,140,50,0)");
    c.fillStyle = fg; c.beginPath(); c.ellipse(lx, ly - 52, 11 * fl, 21 * fl, 0, 0, 7); c.fill();
  }
}

function drawSafe(c, s) {
  const x = 994, y = 398, w = 90, h = 150;
  fill(c, grad(c, x, 0, x + w, 0, [[0, "#2c3e4a"], [0.5, "#3a5060"], [1, "#243845"]]), x, y, w, h, 10);
  c.strokeStyle = "#101c23"; c.lineWidth = 3; rr(c, x + 7, y + 7, w - 14, h - 14, 8); c.stroke();
  for (const [rx, ry] of [[x + 13, y + 13], [x + w - 13, y + 13], [x + 13, y + h - 13], [x + w - 13, y + h - 13]]) {
    c.fillStyle = "#d9a441"; c.beginPath(); c.arc(rx, ry, 3.4, 0, 7); c.fill();
  }
  if (s.safeOpen) {
    fill(c, "#0b141a", x + 14, y + 16, w - 34, h - 32, 6);
    if (!s.gearTaken) gear(c, x + 40, y + 82, 24, 9, 0.4, "#d9a441");
    else { fill(c, "#e9ddc4", x + 24, y + 104, 34, 22, 2); } // spare chart left behind
    // swung door
    c.save(); c.translate(x + w - 8, y + 8); c.transform(0.42, 0.06, 0, 1, 0, 0);
    fill(c, "#33485a", 0, 0, 44, h - 16, 8);
    c.strokeStyle = "#d9a441"; c.lineWidth = 3; c.beginPath(); c.arc(24, 62, 15, 0, 7); c.stroke(); c.restore();
  } else {
    // four little dials + wheel — the keypad in the room itself
    for (let i = 0; i < 4; i++) {
      const dx = x + 20 + i * 17;
      c.fillStyle = "#16242e"; c.beginPath(); c.arc(dx, y + 34, 8, 0, 7); c.fill();
      c.strokeStyle = "#d9a441"; c.lineWidth = 2; c.beginPath(); c.arc(dx, y + 34, 8, 0, 7); c.stroke();
      c.fillStyle = "#f0c46a"; c.font = "bold 10px Georgia"; c.textAlign = "center";
      c.fillText("·", dx, y + 38);
    }
    c.strokeStyle = "#d9a441"; c.lineWidth = 4;
    c.beginPath(); c.arc(x + w / 2, y + 88, 24, 0, 7); c.stroke();
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.5;
      c.beginPath(); c.moveTo(x + w / 2, y + 88);
      c.lineTo(x + w / 2 + Math.cos(a) * 24, y + 88 + Math.sin(a) * 24); c.stroke();
    }
    c.fillStyle = "#d9a441"; c.beginPath(); c.arc(x + w / 2, y + 88, 6, 0, 7); c.fill();
    c.fillStyle = "#c9b48c"; c.font = "italic 11px Georgia"; c.textAlign = "center";
    c.fillText("M. VOSS", x + w / 2, y + h - 16);
  }
}

function drawDoor(c, s, t) {
  const x = 1112, y = 104, w = 136, h = 472;
  fill(c, "#241708", x - 12, y - 12, w + 24, h + 12, 64);
  if (s.escaped) {
    // open: dawn over the harbour floods in
    c.save(); rr(c, x, y, w, h, 56); c.clip();
    fill(c, grad(c, 0, y, 0, y + h, [[0, "#f6d488"], [0.5, "#e8a86a"], [1, "#7fb0b8"]]), x, y, w, h);
    c.fillStyle = "#fff3cf"; c.beginPath(); c.arc(x + 84, y + 150, 34, 0, 7); c.fill();
    c.fillStyle = "rgba(60,74,84,.85)";
    c.beginPath(); c.moveTo(x, y + 330); c.quadraticCurveTo(x + 60, y + 300, x + w, y + 336); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
    c.strokeStyle = "rgba(44,44,64,.85)"; c.lineWidth = 2.4;
    for (const [gx, gy] of [[36, 90], [66, 66], [102, 104]]) {
      const flap = Math.sin(t * 6 + gx) * 3;
      c.beginPath(); c.moveTo(x + gx - 9, y + gy + flap); c.quadraticCurveTo(x + gx, y + gy - 7, x + gx + 9, y + gy + flap); c.stroke();
    }
    c.restore();
    // the door itself, swung toward us
    c.save(); c.translate(x + 4, y); c.transform(0.34, 0.05, 0, 1, 0, 0);
    fill(c, grad(c, 0, 0, w, 0, [[0, "#54371c"], [1, "#3c2612"]]), -w, 0, w, h, 40);
    c.restore();
    const spill = c.createLinearGradient(x, 0, x - 340, 0);
    spill.addColorStop(0, "rgba(255,220,150,.34)"); spill.addColorStop(1, "rgba(255,220,150,0)");
    c.fillStyle = spill; c.fillRect(x - 340, y, 340, h + 90);
    return;
  }
  // closed door: planks, iron bands, porthole, deadbolt (lock III)
  c.save(); rr(c, x, y, w, h, 56); c.clip();
  fill(c, grad(c, x, 0, x + w, 0, [[0, "#5f3d20"], [0.55, "#6e4a26"], [1, "#4a2f18"]]), x, y, w, h);
  c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 2.5;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + i * (w / 5), y); c.lineTo(x + i * (w / 5), y + h); c.stroke(); }
  const r = rng(8); c.strokeStyle = "rgba(40,24,10,.35)"; c.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    const gx = x + 8 + r() * (w - 16), gy = y + r() * h;
    c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + 3, gy + 26, gx, gy + 52); c.stroke();
  }
  for (const by of [y + 108, y + 300, y + 428]) {
    fill(c, "#22313c", x, by, w, 20);
    for (let i = 0; i < 6; i++) { c.fillStyle = "#d9a441"; c.beginPath(); c.arc(x + 14 + i * 23, by + 10, 3.2, 0, 7); c.fill(); }
  }
  c.restore();
  // round porthole with storm light
  const px = x + w / 2, py = y + 84;
  c.fillStyle = "#17404f"; c.beginPath(); c.arc(px, py, 27, 0, 7); c.fill();
  c.strokeStyle = "#d9a441"; c.lineWidth = 6; c.beginPath(); c.arc(px, py, 27, 0, 7); c.stroke();
  c.strokeStyle = "rgba(190,220,235,.55)"; c.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const rx = px - 20 + ((i * 37 + t * 60) % 42), ry = py - 18 + ((i * 23 + t * 90) % 36);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 3, ry + 9); c.stroke();
  }
  // handle + deadbolt plate
  fill(c, "#22313c", x + 14, y + 238, 34, 74, 8);
  c.strokeStyle = "#d9a441"; c.lineWidth = 5;
  c.beginPath(); c.arc(x + 31, y + 292, 15, 0.3, Math.PI - 0.3, true); c.stroke();
  c.fillStyle = s.doorUnlocked ? "#7fb069" : "#d9a441";
  c.beginPath(); c.arc(x + 31, y + 256, 7, 0, 7); c.fill();
  fill(c, "#241708", x + 29, y + 256, 4, 10, 2);
  // tide water creeping under the door
  c.fillStyle = "rgba(90,160,180,.5)";
  c.beginPath(); c.ellipse(x + w / 2, y + h + 6, 86 + Math.sin(t * 1.8) * 7, 9, 0, 0, 7); c.fill();
}

function drawRug(c, s) {
  const cx = 655, cy = 640;
  c.save(); c.translate(cx, cy); c.scale(1, 0.24);
  const rings = [["#5d2f2a", 268], ["#7c4038", 244], ["#b07d2b", 228], ["#44586e", 206], ["#6e3a34", 150], ["#b07d2b", 96], ["#5d2f2a", 60]];
  for (const [style, r] of rings) { c.fillStyle = style; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }
  c.strokeStyle = "rgba(240,220,170,.5)"; c.lineWidth = 5; c.setLineDash([16, 12]);
  c.beginPath(); c.arc(0, 0, 178, 0, 7); c.stroke(); c.setLineDash([]);
  c.restore();
  if (s.rugLifted) {
    // folded-back corner, floorboards + (maybe) the brass key beneath
    c.fillStyle = "#3a2817";
    c.beginPath(); c.moveTo(430, 668); c.lineTo(560, 612); c.lineTo(606, 660); c.lineTo(486, 694); c.closePath(); c.fill();
    c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(452, 676); c.lineTo(578, 624); c.stroke();
    c.fillStyle = "#7c4038";
    c.beginPath(); c.moveTo(560, 612); c.lineTo(606, 660); c.lineTo(660, 640); c.quadraticCurveTo(610, 600, 560, 612); c.closePath(); c.fill();
    c.fillStyle = "#5d2f2a";
    c.beginPath(); c.moveTo(560, 612); c.lineTo(606, 660); c.lineTo(628, 646); c.quadraticCurveTo(596, 612, 560, 612); c.closePath(); c.fill();
    if (!s.brassKey) keyShape(c, 516, 650, 1.25, 0.5, "#f0c46a");
  } else {
    // a suspicious little lump under the corner
    c.fillStyle = "rgba(0,0,0,.22)";
    c.beginPath(); c.ellipse(516, 652, 34, 9, -0.2, 0, 7); c.fill();
    c.strokeStyle = "rgba(240,220,170,.35)"; c.lineWidth = 2;
    c.beginPath(); c.ellipse(516, 648, 30, 8, -0.2, Math.PI, 0); c.stroke();
  }
}

function drawArmchairCat(c, s, t) {
  const x = 116, y = 470;
  // wingback chair
  fill(c, grad(c, x, 0, x + 190, 0, [[0, "#5d3a4a"], [0.5, "#71465a"], [1, "#4c2f3e"]]), x, y, 190, 150, 34);
  fill(c, "#633e50", x - 8, y + 66, 44, 104, 20);
  fill(c, "#633e50", x + 154, y + 66, 44, 104, 20);
  fill(c, "#7c4f64", x + 26, y + 108, 138, 52, 18);
  c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 2;
  for (const bx of [x + 52, x + 95, x + 138]) for (const by of [y + 40, y + 78]) {
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(bx, by, 3.4, 0, 7); c.fill();
  }
  fill(c, "#33220f", x + 18, y + 166, 14, 26); fill(c, "#33220f", x + 158, y + 166, 14, 26);
  // knitted blanket over one arm
  c.fillStyle = "#2e6f73";
  c.beginPath(); c.moveTo(x + 150, y + 70); c.lineTo(x + 198, y + 78); c.lineTo(x + 192, y + 168); c.lineTo(x + 156, y + 156); c.closePath(); c.fill();
  c.strokeStyle = "rgba(240,220,170,.55)"; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 154, y + 92 + i * 20); c.lineTo(x + 194, y + 100 + i * 20); c.stroke(); }
  // Biscuit, asleep, tail tip twitching; breathing
  const breathe = Math.sin(t * 1.7) * 2;
  const cx = x + 92, cy = y + 122;
  c.fillStyle = "#c97e3d";
  c.beginPath(); c.ellipse(cx, cy, 56, 30 + breathe * 0.4, 0, 0, 7); c.fill();          // curled body
  c.beginPath(); c.arc(cx - 44, cy - 12 + breathe * 0.3, 24, 0, 7); c.fill();            // head
  for (const ex of [-60, -30]) {                                                          // ears
    c.beginPath(); c.moveTo(cx + ex, cy - 28); c.lineTo(cx + ex + 7, cy - 46); c.lineTo(cx + ex + 16, cy - 27); c.closePath(); c.fill();
    c.fillStyle = "#e8a0a0"; c.beginPath(); c.moveTo(cx + ex + 4, cy - 30); c.lineTo(cx + ex + 8, cy - 40); c.lineTo(cx + ex + 13, cy - 29); c.closePath(); c.fill();
    c.fillStyle = "#c97e3d";
  }
  c.strokeStyle = "#a86428"; c.lineWidth = 5; c.lineCap = "round";                        // stripes
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(cx - 8 + i * 17, cy - 26); c.quadraticCurveTo(cx - 2 + i * 17, cy - 12, cx - 6 + i * 17, cy + 2); c.stroke(); }
  const twitch = Math.sin(t * 2.3) * 7;                                                   // tail
  c.strokeStyle = "#c97e3d"; c.lineWidth = 11;
  c.beginPath(); c.moveTo(cx + 50, cy + 8); c.quadraticCurveTo(cx + 76, cy + 22, cx + 62, cy - 8 + twitch); c.stroke();
  c.strokeStyle = "#a86428"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx + 66, cy + 2 + twitch * 0.6); c.lineTo(cx + 58, cy - 4 + twitch * 0.8); c.stroke();
  // closed eyes, nose, whiskers, paw over nose
  c.strokeStyle = "#5d3a16"; c.lineWidth = 2.6;
  c.beginPath(); c.arc(cx - 54, cy - 14, 6, 0.25, Math.PI - 0.25); c.stroke();
  c.beginPath(); c.arc(cx - 34, cy - 14, 6, 0.25, Math.PI - 0.25); c.stroke();
  c.fillStyle = "#b5503c"; c.beginPath(); c.moveTo(cx - 47, cy - 4); c.lineTo(cx - 41, cy - 4); c.lineTo(cx - 44, cy + 1); c.closePath(); c.fill();
  c.strokeStyle = "rgba(243,231,207,.7)"; c.lineWidth = 1.4;
  for (const dy of [-2, 2]) {
    c.beginPath(); c.moveTo(cx - 58, cy + dy); c.lineTo(cx - 76, cy + dy - 2); c.stroke();
    c.beginPath(); c.moveTo(cx - 30, cy + dy); c.lineTo(cx - 13, cy + dy - 2); c.stroke();
  }
  c.fillStyle = "#d98f47"; c.beginPath(); c.ellipse(cx - 30, cy + 16, 17, 10, -0.3, 0, 7); c.fill();
  // floating Zzz
  c.fillStyle = "rgba(201,180,140,.85)"; c.font = "italic bold 17px Georgia"; c.textAlign = "left";
  const zz = (t * 0.5) % 1;
  c.globalAlpha = 1 - zz; c.fillText("z", cx - 66 + zz * 12, cy - 52 - zz * 26);
  c.globalAlpha = 0.55; c.font = "italic bold 13px Georgia";
  c.fillText("z", cx - 54 + ((t * 0.5 + 0.5) % 1) * 10, cy - 44 - ((t * 0.5 + 0.5) % 1) * 20);
  c.globalAlpha = 1;
}

function drawPlant(c, t) {
  const x = 368, y = 556;
  fill(c, "#8a4a38", x - 26, y - 42, 52, 44, 6);
  fill(c, "#a35a44", x - 30, y - 52, 60, 14, 5);
  const sway = Math.sin(t * 0.9) * 3;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34, len = 66 + (i % 3) * 18;
    const ex = x + Math.cos(a) * len + sway, ey = y - 50 + Math.sin(a) * len;
    c.strokeStyle = "#3f6b3a"; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(x, y - 48); c.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y - 50 + Math.sin(a) * len * 0.7, ex, ey); c.stroke();
    c.fillStyle = i % 2 ? "#4c7d44" : "#5d8f52";
    c.save(); c.translate(ex, ey); c.rotate(a + 0.7);
    c.beginPath(); c.ellipse(0, 0, 15, 6, 0, 0, 7); c.fill(); c.restore();
  }
}
