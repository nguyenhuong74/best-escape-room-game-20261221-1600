// The Clockmaker's Last Hour — game logic.
// Three locks in sequence: brass key (under the rug) -> desk drawer (note + matches)
// -> iron safe (keypad code = the stopped clock, 8:17, hidden in plain sight)
// -> gear back into the grandfather clock -> iron key -> harbour door.
import { drawRoom, HOTSPOTS, W, H } from "./art.js";
import { sfx, startRain, setMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvas = $("stage"), ctx = canvas.getContext("2d");
const SAFE_CODE = "0817"; // the hour the light died — read it off the clock face

const freshState = () => ({
  started: false, escaped: false, doorUnlocked: false,
  rugLifted: false, brassKey: false,
  drawerOpen: false, noteTaken: false, matchesTaken: false, lampLit: false,
  safeOpen: false, gearTaken: false, gearIn: false, ironKey: false,
  clicks: 0, hints: 0, bookClicks: 0, catClicks: 0,
  startedAt: 0, elapsedBefore: 0, frozenElapsed: null,
});
let s = freshState();
let hoverId = null, focusIdx = -1, keypadOpen = false, keypadDigits = "";
let errors = [];
window.addEventListener("error", (e) => errors.push(String(e.message || e)));

const ICONS = {
  brassKey: `<svg viewBox="0 0 48 48"><circle cx="15" cy="24" r="9" fill="none" stroke="#f0c46a" stroke-width="4"/><path d="M22 24h20M34 24v9M41 24v12" stroke="#f0c46a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
  ironKey: `<svg viewBox="0 0 48 48"><circle cx="14" cy="24" r="10" fill="none" stroke="#cfd6da" stroke-width="5"/><path d="M22 24h21M35 24v10M42 24v13" stroke="#cfd6da" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  note: `<svg viewBox="0 0 48 48"><rect x="10" y="7" width="28" height="34" rx="3" fill="#e9ddc4"/><path d="M16 17h16M16 24h16M16 31h10" stroke="#7c5a34" stroke-width="2.6" stroke-linecap="round"/><path d="M24 7v34" stroke="#b5503c" stroke-width="2"/></svg>`,
  matches: `<svg viewBox="0 0 48 48"><rect x="8" y="16" width="32" height="19" rx="3" fill="#b5503c"/><rect x="8" y="23" width="32" height="5" fill="#e9ddc4"/><path d="M30 16l7-8" stroke="#e9c98a" stroke-width="3.4" stroke-linecap="round"/><circle cx="38" cy="7" r="3.6" fill="#e07840"/></svg>`,
  gear: `<svg viewBox="0 0 48 48"><path d="M24 5l3 6 6-3 1 7 7 1-3 6 5 4-6 4 2 7-7-1-3 6-5-5-6 3-1-7-7-1 3-6-5-4 6-4-2-7 7 1 3-6z" fill="#d9a441"/><circle cx="24" cy="24" r="7" fill="#16242e"/><circle cx="24" cy="24" r="3" fill="#f0c46a"/></svg>`,
};
const ITEMS = [
  ["brassKey", "Brass key", "A small brass key, warm from its hiding place under the rug. It smells faintly of cedar."],
  ["note", "Maren's note", "“If you're reading this, apprentice, the tide is already at the door. I set the safe to <b>the hour the light died</b> — you have stared at it every day for a year. Put my heart back where it belongs and it will give you the way out. — M.”"],
  ["matches", "Matches", "A box of harbour matches. The striker strip is worn smooth — Maren lit the lamp every dusk for forty years."],
  ["gear", "Clock gear", "A heavy brass gear, teeth polished bright. Somewhere in this room a clock is missing its heart."],
  ["ironKey", "Iron key", "Cold, heavy, unmistakable. This is the harbour door's key."],
];

function say(html) { $("message").innerHTML = html; }
function elapsed() {
  if (s.frozenElapsed != null) return s.frozenElapsed;
  if (!s.started) return s.elapsedBefore;
  return s.elapsedBefore + (Date.now() - s.startedAt) / 1000;
}
const fmt = (sec) => `${String((sec / 60) | 0).padStart(2, "0")}:${String((sec % 60) | 0).padStart(2, "0")}`;

function stage() {
  if (s.escaped) return 6;
  if (s.ironKey) return 5;
  if (s.gearIn) return 4;
  if (s.gearTaken) return 3;
  if (s.drawerOpen) return 2;
  if (s.brassKey) return 1;
  return 0;
}
const OBJECTIVES = [
  "Search the room. Maren hid things where only a patient eye would look — try the soft places first.",
  "A brass key. Something small and locked is waiting for it. The desk, perhaps.",
  "Read Maren's note. Then look at what you have stared at every day for a year.",
  "A gear in hand, and a clock standing silent. Put its heart back.",
  "The clock struck — and something sprang open at its base.",
  "Iron key, harbour door, rising tide. Go.",
  "Out. Into the salt air, with every clock in the harbour striking at once.",
];
const HINTS = [
  "Biscuit is asleep on the good chair, but the <b>rug</b> has a lump in its corner. Lift it — twice, if something glints.",
  "Small brass key, small brass lock: the <b>desk drawer</b> (lock I).",
  "The note says the safe wants <b>the hour the light died</b>. The grandfather clock stopped at <b>8:17</b> — it has been telling you the code all along: <b>0817</b>. Light the lamp and check the painting's plaque if you doubt it.",
  "The grandfather clock is missing a gear — you can see the empty axle behind its glass. Click the <b>clock</b> to fit the gear home.",
  "When the clock runs again its base compartment springs open. Click the <b>clock</b> once more and take what is inside.",
  "Click the <b>harbour door</b> with the iron key in your pocket. Mind the tide on the step.",
  "You are already out. Biscuit sends her regards.",
];

function renderPanels() {
  $("clicks").textContent = s.clicks;
  $("objective").textContent = OBJECTIVES[stage()];
  const lockState = { drawer: s.drawerOpen, safe: s.safeOpen, door: s.escaped };
  document.querySelectorAll("#locks li").forEach((li) => li.classList.toggle("open", !!lockState[li.dataset.lock]));
  const has = { brassKey: s.brassKey, note: s.noteTaken, matches: s.matchesTaken, gear: s.gearTaken && !s.gearIn, ironKey: s.ironKey };
  const held = ITEMS.filter(([id]) => has[id]);
  $("invCount").textContent = held.length ? `${held.length} thing${held.length > 1 ? "s" : ""} found` : "empty pockets";
  const inv = $("inventory"); inv.innerHTML = "";
  for (let i = 0; i < 6; i++) {
    const slot = document.createElement("div");
    const item = held[i];
    if (item) {
      slot.className = "slot filled";
      slot.innerHTML = `${ICONS[item[0]]}<span>${item[1]}</span>`;
      slot.title = item[1];
      slot.addEventListener("click", () => { sfx.click(); say(item[2]); });
    } else {
      slot.className = "slot empty";
      slot.innerHTML = `<span>${["·", "·", "·", "·", "·", "·"][i]}</span>`;
    }
    inv.appendChild(slot);
  }
}

// ---------------------------------------------------------------- actions
const BOOK_LINES = [
  "Spines in Maren's hand: <i>Tides &amp; Teeth</i>, <i>Escapements for the Patient</i>, <i>Soups of the Harbour</i>. One is dog-eared at “spare keys, keeping of”.",
  "A bookmark falls out: a pressed gull feather and, in pencil, “<b>under something soft, obviously</b>”.",
  "Between two ledgers: forty years of tide tables, every 8:17 circled in red. Maren never missed that hour.",
  "You have read enough. The books are judging you gently.",
];
function act(id) {
  if (!s.started || s.escaped) return;
  s.clicks++;
  switch (id) {
    case "rug":
      if (!s.rugLifted) {
        s.rugLifted = true; sfx.rug();
        say("You fold back the rug's corner. Dust, a button — and <b>a brass key</b> glinting on the boards. Click it again to take it.");
      } else if (!s.brassKey) {
        s.brassKey = true; sfx.pickup();
        say("Taken: <b>the brass key</b>. Small, warm, and exactly the size of the desk drawer's lock.");
      } else say("Just floorboards and the ghost of a key-shaped clean patch. Maren's hiding place, spent.");
      break;
    case "drawer":
      if (s.drawerOpen) say("The drawer holds pencil stubs, a spare wick, and the smell of cedar. You have taken what mattered.");
      else if (!s.brassKey) { sfx.locked(); say("Locked — <b>lock I</b>. A small brass keyhole, polished bright by thumbs. The key is somewhere soft, if Maren's habits hold."); }
      else {
        s.drawerOpen = true; s.noteTaken = true; s.matchesTaken = true;
        sfx.unlock(); setTimeout(() => sfx.drawer(), 160);
        say("The brass key turns like it was oiled yesterday. Inside: <b>Maren's note</b> and a box of <b>matches</b>. Read the note in your inventory.");
      }
      break;
    case "lamp":
      if (s.lampLit) say("The lamp burns steady and gold. In its light the painting's plaque is easy to read: <i>“the hour the light died”</i>.");
      else if (!s.matchesTaken) { sfx.click(); say("An oil lamp, trimmed and full — but no way to light it. Maren kept matches somewhere locked, of course."); }
      else { s.lampLit = true; sfx.match(); say("A match flares, the wick catches, and the study turns to honey. Details you walked past now stand out — the painting, for one."); }
      break;
    case "painting":
      say(s.lampLit
        ? "Maren painted the harbour at dusk: cottages, gulls, the light just coming on. The brass plaque reads <i>“the hour the light died”</i>. Behind you, a stopped clock keeps that exact hour."
        : "A harbour at dusk, dim in the storm-light. The plaque under it reads <i>“the hour the light died”</i>. You would see more with the lamp lit.");
      sfx.click();
      break;
    case "clock":
      if (s.gearTaken && !s.gearIn) {
        s.gearIn = true; sfx.gear(); setTimeout(() => sfx.chime(), 520);
        say("The gear slides onto its axle with a click like a held breath released. The pendulum swings, the clock <b>strikes</b> — and a compartment at its base springs open. Something iron glints inside.");
      } else if (s.gearIn && !s.ironKey) {
        s.ironKey = true; sfx.pickup();
        say("Taken: <b>the iron key</b>, cold and heavy. Maren hid the way out inside her own heartbeat. Now — the harbour door.");
      } else if (s.gearIn) say("Tick. Tock. The old clock sounds almost smug. 8:17 no longer; time is moving again, and so should you.");
      else {
        sfx.click();
        say("The grandfather clock stands silent, hands stopped at <b>8:17</b> — the hour the harbour light died, a year ago tonight. Behind the glass an axle sits empty where a <b>gear</b> belongs, and the base compartment is shut fast.");
      }
      break;
    case "safe":
      if (s.safeOpen) say("The safe stands open: tide charts, a twist of twine, and the gear-shaped clean patch where Maren's heart used to wait.");
      else { openKeypad(); say("Four brass dials and a wheel. <b>Lock II</b> wants a moment, not a number — four digits, hour then minute."); }
      break;
    case "door":
      if (!s.ironKey) { sfx.locked(); say("The harbour door is bolted fast — <b>lock III</b>. Through the porthole, the tide is already licking the step. You need its heavy iron key."); }
      else {
        s.doorUnlocked = true; s.escaped = true;
        s.frozenElapsed = elapsed();
        sfx.unlock(); setTimeout(() => sfx.win(), 350);
        say("The iron key turns, the bolt draws back, and dawn pours in over the harbour. <b>You are out.</b>");
        showWin();
      }
      break;
    case "window":
      sfx.click();
      say("Rain needling the glass, the harbour light sweeping the rocks, and the tide coming up the lane like it owns the place. It nearly does. Hurry, but think.");
      break;
    case "bookshelf":
      sfx.click();
      say(BOOK_LINES[Math.min(s.bookClicks++, BOOK_LINES.length - 1)]);
      break;
    case "papers":
      sfx.click();
      say("Maren's list for today, in her upright hand: <i>wind the clocks. feed Biscuit. hide the spare where it's soft. leave the hour where everyone can see it.</i>");
      break;
    case "cat":
      s.catClicks++; sfx.purr();
      say(s.catClicks === 1
        ? "Biscuit opens one eye, decides you are not food or weather, and goes back to sleep. The purring is, somehow, encouraging."
        : "Biscuit purrs louder. She has seen three apprentices escape this room. She believes in you, in her way.");
      break;
    case "plant":
      sfx.click();
      say("A fern, thriving on neglect and harbour air. No key in the pot. You checked. Maren would never be that obvious — twice.");
      break;
    default: sfx.click();
  }
  renderPanels();
}

// ---------------------------------------------------------------- keypad
function renderKeypad() {
  const dials = $("dialRow").children;
  for (let i = 0; i < 4; i++) dials[i].textContent = keypadDigits[i] ?? "·";
}
function openKeypad() {
  keypadOpen = true; keypadDigits = "";
  $("keypadMsg").textContent = "Maren set the safe to a moment she never wanted to forget.";
  $("keypadMsg").classList.remove("bad");
  renderKeypad();
  $("keypadCard").hidden = false;
}
function closeKeypad() { keypadOpen = false; $("keypadCard").hidden = true; }
function enterDigit(d) {
  if (!keypadOpen || keypadDigits.length >= 4) return;
  keypadDigits += d; sfx.beep(Number(d)); renderKeypad();
  if (keypadDigits.length === 4) setTimeout(submitCode, 220);
}
function submitCode() {
  if (keypadDigits === SAFE_CODE) {
    closeKeypad();
    s.safeOpen = true; s.gearTaken = true; s.clicks++;
    sfx.safeOpen(); setTimeout(() => sfx.pickup(), 420);
    say("08:17. The dials settle, the wheel turns itself, and the safe sighs open. Inside, on a folded chart: <b>a heavy brass gear</b> — a clock's missing heart. Taken.");
    renderPanels();
  } else {
    sfx.error();
    const card = document.querySelector(".keypad-card");
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
    $("keypadMsg").textContent = "The dials shudder and reset. Not that moment. Think of the hour the light died.";
    $("keypadMsg").classList.add("bad");
    keypadDigits = ""; renderKeypad();
  }
}
{
  const grid = $("keypadGrid");
  for (const d of "123456789") {
    const b = document.createElement("button"); b.type = "button"; b.textContent = d;
    b.addEventListener("click", () => enterDigit(d)); grid.appendChild(b);
  }
  const blank = document.createElement("span"); grid.appendChild(blank);
  const zero = document.createElement("button"); zero.type = "button"; zero.textContent = "0";
  zero.addEventListener("click", () => enterDigit("0")); grid.appendChild(zero);
  const back = document.createElement("button"); back.type = "button"; back.textContent = "← del"; back.style.fontSize = "15px";
  back.addEventListener("click", () => { keypadDigits = keypadDigits.slice(0, -1); renderKeypad(); });
  grid.appendChild(back);
  $("keypadClear").addEventListener("click", () => { keypadDigits = ""; renderKeypad(); });
  $("keypadClose").addEventListener("click", closeKeypad);
}

// ---------------------------------------------------------------- flow
function startGame() {
  if (s.started) return;
  s.started = true; s.startedAt = Date.now();
  $("titleCard").hidden = true;
  startRain();
  say("The door clicks shut behind you. Somewhere a clock is <b>not</b> ticking. Search the room — soft places first.");
  renderPanels();
}
function showWin() {
  const sec = elapsed();
  $("winTime").textContent = fmt(sec);
  $("winClicks").textContent = s.clicks;
  $("winHints").textContent = s.hints;
  $("winRank").textContent = sec < 180 && s.hints === 0 ? "Keeper" : sec < 360 ? "Apprentice" : "Tide-walker";
  $("winStory").textContent = s.catClicks
    ? "Salt air, gulls, every clock in the harbour striking at once — and Biscuit, unimpressed, asleep in the doorway you just opened."
    : "Salt air, gulls, and every clock in the harbour striking at once. Behind you, the pendulum keeps the time you gave back.";
  setTimeout(() => { $("winCard").hidden = false; }, 650);
}
function restart() {
  s = freshState(); keypadDigits = ""; closeKeypad();
  $("winCard").hidden = true; $("titleCard").hidden = false;
  say("The study smells of cedar, lamp oil and rain.");
  renderPanels();
}
$("startBtn").addEventListener("click", startGame);
$("againBtn").addEventListener("click", () => { restart(); startGame(); });
$("restartBtn").addEventListener("click", restart);
$("hintBtn").addEventListener("click", () => {
  if (!s.started) return;
  s.hints++; sfx.click();
  say(`<b>Hint:</b> ${HINTS[stage()]}`);
});
let soundOn = true;
$("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn; setMuted(!soundOn);
  $("soundBtn").innerHTML = soundOn ? "Sound on <kbd>M</kbd>" : "Muted <kbd>M</kbd>";
  $("soundBtn").setAttribute("aria-pressed", String(soundOn));
});

// ---------------------------------------------------------------- input
function stagePos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H, rx: (ev.clientX - r.left) / r.width, ry: (ev.clientY - r.top) / r.height };
}
const hotspotAt = (x, y) => HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
canvas.addEventListener("mousemove", (ev) => {
  if (!s.started || keypadOpen) return;
  const p = stagePos(ev), h = hotspotAt(p.x, p.y);
  const id = h?.id ?? null;
  if (id !== hoverId) { hoverId = id; if (id) sfx.hover(); }
  canvas.style.cursor = h ? "pointer" : "default";
  const tip = $("tooltip");
  if (h) {
    tip.hidden = false; tip.textContent = h.label;
    tip.style.left = `${p.rx * 100}%`; tip.style.top = `${p.ry * 100}%`;
    $("hotspotLabel").textContent = `Look closer: ${h.label}. Click to examine.`;
  } else {
    tip.hidden = true;
    $("hotspotLabel").textContent = "Hover the room — or press ← → to look around.";
  }
});
canvas.addEventListener("mouseleave", () => { hoverId = null; $("tooltip").hidden = true; });
canvas.addEventListener("click", (ev) => {
  if (!s.started || keypadOpen) return;
  const p = stagePos(ev), h = hotspotAt(p.x, p.y);
  if (h) { focusIdx = HOTSPOTS.indexOf(h); act(h.id); }
});
window.addEventListener("keydown", (ev) => {
  const k = ev.key;
  if (keypadOpen) {
    if (/^[0-9]$/.test(k)) enterDigit(k);
    else if (k === "Backspace") { keypadDigits = keypadDigits.slice(0, -1); renderKeypad(); }
    else if (k === "Escape") closeKeypad();
    return;
  }
  if (!s.started && (k === "Enter" || k === " ")) { ev.preventDefault(); startGame(); return; }
  if (k === "ArrowRight" || k === "ArrowLeft") {
    ev.preventDefault();
    focusIdx = (focusIdx + (k === "ArrowRight" ? 1 : -1) + HOTSPOTS.length) % HOTSPOTS.length;
    const h = HOTSPOTS[focusIdx];
    $("hotspotLabel").textContent = `Looking at: ${h.label}. Press Enter to examine.`;
    sfx.hover();
  } else if ((k === "Enter" || k === " ") && focusIdx >= 0 && s.started && !s.escaped) {
    ev.preventDefault(); act(HOTSPOTS[focusIdx].id);
  } else if (k === "h" || k === "H") $("hintBtn").click();
  else if (k === "m" || k === "M") $("soundBtn").click();
  else if (k === "r" || k === "R") restart();
});

// ---------------------------------------------------------------- presets / shots
function preset(name) {
  const base = { started: true, elapsedBefore: 204, startedAt: Date.now() };
  if (name === "play") { Object.assign(s, base, { elapsedBefore: 0 }); }
  if (name === "clue" || name === "keypad" || name === "escaped") {
    Object.assign(s, base, {
      rugLifted: true, brassKey: true, drawerOpen: true,
      noteTaken: true, matchesTaken: true, lampLit: true, clicks: 9,
    });
  }
  if (name === "escaped") {
    Object.assign(s, {
      safeOpen: true, gearTaken: true, gearIn: true, ironKey: true,
      doorUnlocked: true, escaped: true, clicks: 17, catClicks: 1,
      elapsedBefore: 0, frozenElapsed: 401,
    });
  }
  if (s.started) $("titleCard").hidden = true;
  if (name === "clue") {
    focusIdx = HOTSPOTS.findIndex((h) => h.id === "clock");
    say("Maren's note: <i>“I set the safe to <b>the hour the light died</b> — you have stared at it every day for a year.”</i> Behind you, the stopped clock reads <b>8:17</b>.");
  }
  if (name === "keypad") {
    say("Four brass dials. The hour the light died, hour then minute…");
    openKeypad(); keypadDigits = "08"; renderKeypad();
    $("keypadMsg").textContent = "08… and the minute the hands stopped on.";
  }
  if (name === "escaped") {
    say("The iron key turns, the bolt draws back, and dawn pours in over the harbour. <b>You are out.</b>");
    $("winTime").textContent = fmt(401); $("winClicks").textContent = 17;
    $("winHints").textContent = 0; $("winRank").textContent = "Apprentice";
    $("winCard").hidden = false;
  }
  renderPanels();
}

function autotest() {
  // Scripted solve through the real handlers; result lands in the DOM for headless checks.
  startGame();
  for (const id of ["rug", "rug", "drawer", "lamp", "painting", "clock", "safe"]) act(id);
  for (const d of SAFE_CODE) enterDigit(d);
  submitCode(); // enterDigit defers; submit now for the test
  act("clock"); act("clock"); act("door");
  const pass = s.escaped && s.drawerOpen && s.safeOpen && s.gearIn && errors.length === 0;
  document.title = `AUTOTEST ${pass ? "PASS" : "FAIL"} escaped=${s.escaped} clicks=${s.clicks} errors=${errors.length}`;
  document.body.dataset.autotest = pass ? "pass" : "fail";
  say(`<b>Autotest ${pass ? "PASS" : "FAIL"}</b> — escaped=${s.escaped}, clicks=${s.clicks}, errors=${errors.join("; ") || "none"}.`);
}

const hash = location.hash.replace("#", "");
const SHOT_HASHES = ["start", "clue", "keypad", "escaped"];
if (hash === "autotest") autotest();
else if (hash && hash !== "start") preset(hash);
renderPanels();

// ---------------------------------------------------------------- render loop
const fixedT = SHOT_HASHES.includes(hash) ? 2.35 : null;
function frame(now) {
  const t = fixedT ?? now / 1000;
  drawRoom(ctx, s, t, hoverId, focusIdx >= 0 ? HOTSPOTS[focusIdx].id : null);
  $("timer").textContent = fmt(elapsed());
  if (fixedT == null) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (fixedT != null) setTimeout(() => frame(performance.now()), 60); // settle fonts/layout, then final paint

window.__escape = { get state() { return s; }, act, enterDigit, submitCode, startGame, SAFE_CODE };
