"use strict";
/* PawDraft demo — static, no backend, no external requests.
   All 24 pets are synthetic profiles; p values follow a synthetic distribution
   shaped like the real one (hardest-to-adopt ≈ 35 pts, easiest ≈ 19 pts).
   Points are computed from the pricing formula, never hard-coded per pet. */

const SEED = 86;               // deterministic season storyline
const MATCH_RATE = 0.02;       // RM per verified point
const POOL_CAP = 1500;         // RM sponsor match fund, pre-committed
const LEAGUE_VERIFIED_PTS = 61240; // simulated league-wide verified points by week 12
const COMPANION_PTS = 8;

/* Pricing formula (backtested): A(p) = clamp(round(10/p + 8), 15, 100).
   Expected adoption points p*A + (1-p)*8 ≈ 18 for every pet. */
function adoptionPoints(p) { return Math.min(100, Math.max(15, Math.round(10 / p + 8))); }
function expectedPoints(p) { return p * adoptionPoints(p) + (1 - p) * COMPANION_PTS; }
function estWaitDays(p) { return Math.round(6 + Math.pow(1 - p, 1.3) * 110); }

/* idx = rank in the synthetic p distribution (0 = hardest to adopt).
   Season fate is seeded by idx so a pet's storyline is stable whoever drafts it. */
const PETS = [
  { idx:0,  p:0.37, name:"Kopi",    species:"cat", age:"4 yrs",  sex:"Female", coat:"#3a3a42", bg:"#efe9df", neutered:false, rescuer:"Mei",    reason:"Adult black cat, shy with strangers — the classic overlooked pet." },
  { idx:22, p:0.93, name:"Pudding", species:"cat", age:"2 mos",  sex:"Female", coat:"#e8b04b", bg:"#fdf0d5", neutered:false, rescuer:"Priya",  reason:"Tiny kitten, first to the front of every photo." },
  { idx:1,  p:0.41, name:"Bruno",   species:"dog", age:"7 yrs",  sex:"Male",   coat:"#8a6a4a", bg:"#efe9df", neutered:true,  rescuer:"Arif",   reason:"Senior dog, gentle and house-trained, passed over for puppies." },
  { idx:23, p:0.94, name:"Biscuit", species:"dog", age:"2 mos",  sex:"Male",   coat:"#d9a05b", bg:"#fdeee7", neutered:false, rescuer:"Jason",  reason:"Puppy with a wag for everyone he meets." },
  { idx:2,  p:0.46, name:"Aisha",   species:"cat", age:"3 yrs",  sex:"Female", coat:"#9c8a7a", bg:"#eef2ea", neutered:false, rescuer:"Siti",   reason:"Quiet tabby who needs a week to trust new people." },
  { idx:20, p:0.90, name:"Nala",    species:"cat", age:"3 mos",  sex:"Female", coat:"#c98d5e", bg:"#fdf0d5", neutered:false, rescuer:"Grace",  reason:"Playful kitten, already litter-trained." },
  { idx:3,  p:0.51, name:"Rocky",   species:"dog", age:"2 yrs",  sex:"Male",   coat:"#4a4a52", bg:"#e8ecef", neutered:false, rescuer:"Kumar",  reason:"Big black dog with lots of energy; needs an active home." },
  { idx:21, p:0.91, name:"Toby",    species:"dog", age:"2 mos",  sex:"Male",   coat:"#b07a45", bg:"#fdeee7", neutered:false, rescuer:"Daniel", reason:"Small-breed puppy, very cuddly." },
  { idx:4,  p:0.55, name:"Mei",     species:"cat", age:"5 yrs",  sex:"Female", coat:"#d8cfc2", bg:"#efe9df", neutered:true,  rescuer:"Mei",    reason:"Calm calico who prefers a quiet, adult home." },
  { idx:19, p:0.89, name:"Charlie", species:"dog", age:"3 mos",  sex:"Male",   coat:"#a8763e", bg:"#fdf0d5", neutered:false, rescuer:"Arif",   reason:"Friendly puppy, learning basic commands fast." },
  { idx:5,  p:0.59, name:"Milo",    species:"dog", age:"1 yr",   sex:"Male",   coat:"#7a5c3e", bg:"#eef2ea", neutered:false, rescuer:"Priya",  reason:"Shy young dog; blossoms after a few walks together." },
  { idx:18, p:0.88, name:"Lily",    species:"cat", age:"2 mos",  sex:"Female", coat:"#e5ddd2", bg:"#fdeee7", neutered:false, rescuer:"Siti",   reason:"Sweet kitten who follows people around." },
  { idx:6,  p:0.62, name:"Snowy",   species:"cat", age:"2 yrs",  sex:"Female", coat:"#e9e6e0", bg:"#e8ecef", neutered:true,  rescuer:"Grace",  reason:"Independent white cat; affectionate on her own terms." },
  { idx:17, p:0.86, name:"Max",     species:"dog", age:"6 mos",  sex:"Male",   coat:"#6b4f35", bg:"#efe9df", neutered:false, rescuer:"Jason",  reason:"Bouncy young dog, great with kids." },
  { idx:7,  p:0.65, name:"Tiger",   species:"dog", age:"8 mos",  sex:"Male",   coat:"#96683c", bg:"#fdf0d5", neutered:false, rescuer:"Kumar",  reason:"Brindle teenager; needs training and patience." },
  { idx:16, p:0.84, name:"Pepper",  species:"cat", age:"8 mos",  sex:"Female", coat:"#5c5c66", bg:"#eef2ea", neutered:true,  rescuer:"Daniel", reason:"Curious young cat, fully vaccinated." },
  { idx:8,  p:0.68, name:"Ginger",  species:"cat", age:"6 mos",  sex:"Female", coat:"#e08a3c", bg:"#fdeee7", neutered:false, rescuer:"Mei",    reason:"Orange girl with a big personality." },
  { idx:15, p:0.83, name:"Daisy",   species:"dog", age:"4 mos",  sex:"Female", coat:"#cfa06a", bg:"#fdf0d5", neutered:false, rescuer:"Priya",  reason:"Gentle puppy, already sleeping through the night." },
  { idx:9,  p:0.71, name:"Buddy",   species:"dog", age:"3 yrs",  sex:"Male",   coat:"#d3b58c", bg:"#efe9df", neutered:true,  rescuer:"Arif",   reason:"Easygoing adult dog, good on a leash." },
  { idx:14, p:0.81, name:"Simba",   species:"cat", age:"3 mos",  sex:"Male",   coat:"#e29a45", bg:"#fdeee7", neutered:false, rescuer:"Siti",   reason:"Bold orange kitten, first to explore." },
  { idx:10, p:0.73, name:"Mochi",   species:"cat", age:"1 yr",   sex:"Female", coat:"#a8a29a", bg:"#e8ecef", neutered:true,  rescuer:"Grace",  reason:"Soft grey lap cat, fully vetted." },
  { idx:13, p:0.79, name:"Coco",    species:"dog", age:"2 yrs",  sex:"Female", coat:"#8a5a3b", bg:"#eef2ea", neutered:true,  rescuer:"Kumar",  reason:"Small adult dog, apartment-friendly." },
  { idx:11, p:0.75, name:"Bella",   species:"dog", age:"5 mos",  sex:"Female", coat:"#bb8a5a", bg:"#fdf0d5", neutered:false, rescuer:"Jason",  reason:"Happy puppy who loves other dogs." },
  { idx:12, p:0.77, name:"Oreo",    species:"cat", age:"4 mos",  sex:"Male",   coat:"#4c4c55", bg:"#efe9df", neutered:false, rescuer:"Daniel", reason:"Tuxedo kitten with white socks." },
];
const petByIdx = new Map(PETS.map(p => [p.idx, p]));

/* ---------- deterministic season fate ---------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const MILESTONES = [
  { key: "vaccinated", label: "vaccinated", pts: 5, prob: 0.55 },
  { key: "neutered",   label: "neutered",   pts: 8, prob: 0.45 },
  { key: "foster",     label: "moved into foster care", pts: 6, prob: 0.30 },
  { key: "photo",      label: "got new photos on the listing", pts: 3, prob: 0.45 },
];
function petFate(pet) {
  const r = mulberry32(SEED * 1000 + pet.idx * 97 + 13);
  const adopted = r() < pet.p;
  const adoptWeek = adopted ? 1 + Math.floor(Math.pow(r(), 1.4) * 12) : null;
  const events = [];
  for (const m of MILESTONES) {
    const roll = r();
    const eligible = m.key !== "neutered" || !pet.neutered;
    if (eligible && roll < m.prob) {
      const lastWeek = adoptWeek ? Math.max(1, adoptWeek - 1) : 12;
      events.push({ week: 1 + Math.floor(r() * lastWeek), type: "milestone",
        pet, pts: m.pts, text: `${pet.name} ${m.label}` });
    }
  }
  if (adopted) {
    events.push({ week: adoptWeek, type: "adopt", pet, pts: adoptionPoints(pet.p),
      text: `${pet.name} was adopted!` });
  } else {
    events.push({ week: 12, type: "companion", pet, pts: COMPANION_PTS,
      text: `${pet.name} is still waiting — companion points, and a higher price next season.` });
  }
  return events.sort((a, b) => a.week - b.week);
}

/* ---------- state ---------- */
const state = {
  picked: new Set(),       // pet idx
  filter: "all",
  teams: null,             // [{name, sub, isYou, petIdxs, events}]
  week: 0,
  simTimer: null,
  passBought: false,
};
const $ = sel => document.querySelector(sel);
const rm = n => "RM" + n.toFixed(2);

/* ---------- avatars (inline SVG, no external images) ---------- */
function avatarSVG(pet) {
  const c = pet.coat;
  if (pet.species === "cat") {
    return `<svg viewBox="0 0 100 100" role="img" aria-label="${pet.name} illustration">
      <path d="M28 38 L24 14 L46 28 Z" fill="${c}"/><path d="M72 38 L76 14 L54 28 Z" fill="${c}"/>
      <circle cx="50" cy="56" r="30" fill="${c}"/>
      <circle cx="39" cy="53" r="4" fill="#fff"/><circle cx="61" cy="53" r="4" fill="#fff"/>
      <path d="M46 66 Q50 70 54 66" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M14 60 H30 M16 70 L31 66 M86 60 H70 M84 70 L69 66" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${pet.name} illustration">
    <ellipse cx="22" cy="48" rx="11" ry="24" fill="${c}"/><ellipse cx="78" cy="48" rx="11" ry="24" fill="${c}"/>
    <circle cx="50" cy="52" r="30" fill="${c}"/>
    <ellipse cx="50" cy="66" rx="14" ry="10" fill="#fff" opacity=".85"/>
    <circle cx="39" cy="48" r="4" fill="#fff"/><circle cx="61" cy="48" r="4" fill="#fff"/>
    <circle cx="50" cy="62" r="4.5" fill="#333"/></svg>`;
}
function ptsClass(pts) { return pts >= 30 ? "pts-high" : pts >= 24 ? "pts-mid" : "pts-low"; }

/* ---------- draft ---------- */
function renderGrid() {
  let list = [...PETS];
  if (state.filter === "cat" || state.filter === "dog") list = list.filter(p => p.species === state.filter);
  if (state.filter === "overlooked") list.sort((a, b) => a.p - b.p);
  $("#pet-grid").innerHTML = list.map(pet => {
    const pts = adoptionPoints(pet.p);
    const picked = state.picked.has(pet.idx);
    return `<button type="button" class="pet-card ${picked ? "is-picked" : ""}" data-idx="${pet.idx}"
        aria-pressed="${picked}" aria-label="${picked ? "Remove" : "Draft"} ${pet.name}, ${pts} points if adopted">
      <span class="picked-tag">IN YOUR TEAM</span>
      <span class="pet-avatar" style="background:${pet.bg}">${avatarSVG(pet)}</span>
      <span class="pet-name">${pet.name} <span class="pts-badge ${ptsClass(pts)}">${pts} pts if adopted</span></span>
      <span class="pet-meta">${pet.species === "cat" ? "Cat" : "Dog"} · ${pet.age} · ${pet.sex} · rescuer ${pet.rescuer} (demo)</span>
      <span class="pet-reason">${pet.reason}</span>
      <span class="pet-stats">Adoption chance in 90 days ≈ ${Math.round(pet.p * 100)}% · est. wait ≈ ${estWaitDays(pet.p)} days<br>
      Expected ≈ ${expectedPoints(pet.p).toFixed(1)} pts — same for every pet, by design.</span>
      <span class="pet-cta">${picked ? "✓ Drafted — tap to remove" : "Tap to draft"}</span>
    </button>`;
  }).join("");
  document.querySelectorAll(".pet-card").forEach(card =>
    card.addEventListener("click", () => togglePick(Number(card.dataset.idx))));
}
function renderTray(flash) {
  const picked = [...state.picked].map(i => petByIdx.get(i));
  const slots = [];
  for (let i = 0; i < 5; i++) {
    const pet = picked[i];
    slots.push(`<span class="tray-slot ${pet ? "filled" : ""}" title="${pet ? pet.name : "Empty slot"}">${pet ? pet.name.slice(0, 4) : "·"}</span>`);
  }
  $("#tray-slots").innerHTML = slots.join("");
  $("#tray-count").textContent = flash || `${picked.length} / 5 picked`;
  const exp = picked.reduce((s, p) => s + expectedPoints(p.p), 0);
  $("#tray-expected").textContent = picked.length
    ? `Expected adoption points ≈ ${exp.toFixed(0)} (milestones extra)` : "Expected adoption points ≈ 0";
  const overlooked = picked.filter(p => p.p < 0.60).length;
  $("#tray-overlooked").textContent = `Overlooked pets (adoption chance < 60%): ${overlooked} of ${picked.length || 0}`;
  $("#start-season").disabled = picked.length !== 5;
}
function togglePick(idx) {
  if (state.picked.has(idx)) state.picked.delete(idx);
  else if (state.picked.size >= 5) { renderTray("Team full — tap a drafted pet to swap"); return; }
  else state.picked.add(idx);
  renderGrid(); renderTray();
}
function autoDraft() {
  state.picked = new Set([...PETS].sort((a, b) => a.p - b.p).slice(0, 5).map(p => p.idx));
  renderGrid(); renderTray();
}

/* ---------- season ---------- */
function buildTeams() {
  const mine = [...state.picked];
  const rest = PETS.filter(p => !state.picked.has(p.idx));
  const byP = [...rest].sort((a, b) => a.p - b.p);
  const kittenFirst = byP.slice(-5).map(p => p.idx);
  const community = byP.filter((_, i) => i % 3 === 1).slice(0, 5).map(p => p.idx);
  const rng = mulberry32(SEED * 7 + 1);
  const shuffled = [...rest].sort(() => rng() - 0.5);
  const random = shuffled.slice(0, 5).map(p => p.idx);
  const mk = (name, sub, isYou, idxs) => ({
    name, sub, isYou, petIdxs: idxs,
    events: idxs.flatMap(i => petFate(petByIdx.get(i))).sort((a, b) => a.week - b.week),
  });
  state.teams = [
    mk("Your team", mine.map(i => petByIdx.get(i).name).join(", "), true, mine),
    mk("Kitten-first FC", "drafted the easiest pets", false, kittenFirst),
    mk("Community Picks", "the most-shared listings", false, community),
    mk("Random Rovers", "picked at random", false, random),
  ];
  state.week = 0;
}
function teamScore(team, week) {
  return team.events.filter(e => e.week <= week).reduce((s, e) => s + e.pts, 0);
}
function playerVerifiedPts() {
  if (!state.teams) return 0;
  // 14-day freeze ≈ 2 weeks: events from week w verify once week w+2 is reached.
  return state.teams[0].events.filter(e => e.week + 2 <= state.week).reduce((s, e) => s + e.pts, 0);
}
function renderSeason() {
  const has = !!state.teams;
  $("#season-empty").hidden = has;
  $("#season-main").hidden = !has;
  if (!has) return;
  $("#week-label").textContent = `Week ${state.week} of 12`;
  $("#week-bar").style.width = (state.week / 12 * 100) + "%";
  $("#next-week").disabled = state.week >= 12;
  $("#sim-full").disabled = state.week >= 12;
  $("#to-ledger").hidden = state.week < 12;

  const ranked = [...state.teams]
    .map(t => ({ t, score: teamScore(t, state.week) }))
    .sort((a, b) => b.score - a.score);
  $("#leaderboard").innerHTML = ranked.map(({ t, score }, i) =>
    `<li class="${t.isYou ? "is-you" : ""}">
       <span class="lb-name">${i + 1}. ${t.name}<span class="lb-sub">${t.sub}</span></span>
       <span class="lb-score">${score} pts</span></li>`).join("");

  $("#match-amount").textContent = rm(playerVerifiedPts() * MATCH_RATE);

  const items = [];
  if (state.week >= 1) items.push({ week: 1, cls: "ev-system",
    html: `Season starts. Sponsor match fund of ${rm(POOL_CAP)} is pre-committed and capped — verified points release it at ${rm(MATCH_RATE)} each.` });
  if (state.week >= 3) items.push({ week: 3, cls: "ev-frozen",
    html: `<strong>Integrity check:</strong> 14 accounts on one device tried to farm match funding. Their points are frozen for review and release no money.` });
  for (const team of state.teams) {
    for (const e of team.events) {
      if (e.week > state.week) continue;
      if (team.isYou) {
        items.push({ week: e.week, cls: e.type === "adopt" ? "ev-adopt" : "ev-milestone",
          html: `${e.text} <span class="ev-pts">+${e.pts} pts</span> <span class="fineprint">(rescuer ${e.pet.rescuer} to confirm)</span>` });
      } else if (e.type === "adopt") {
        items.push({ week: e.week, cls: "",
          html: `${team.name}: ${e.text} <span class="ev-pts">+${e.pts} pts</span>` });
      }
    }
  }
  if (state.week >= 12) {
    const you = teamScore(state.teams[0], 12);
    const best = Math.max(...state.teams.map(t => teamScore(t, 12)));
    items.push({ week: 12, cls: "ev-system",
      html: `Season over. Your team scored <strong>${you} pts</strong>${you === best ? " — top of the league!" : ` (league best ${best} pts)`}
             Pets still waiting carry into next season at a higher price.` });
  }
  items.sort((a, b) => a.week - b.week);
  $("#feed").innerHTML = items.length
    ? items.map(i => `<li class="${i.cls}"><span class="ev-week">Week ${i.week}</span>${i.html}</li>`).join("")
    : `<li class="feed-empty">Press “Simulate full season” and watch adoptions, milestones and match funding roll in.</li>`;
  const feed = $("#feed"); feed.scrollTop = feed.scrollHeight;
}
function advanceWeek() {
  if (state.week < 12) { state.week++; renderSeason(); renderLedger(); }
}
function simulateFull() {
  if (state.simTimer || state.week >= 12) return;
  $("#sim-full").disabled = true; $("#next-week").disabled = true;
  state.simTimer = setInterval(() => {
    advanceWeek();
    if (state.week >= 12) { clearInterval(state.simTimer); state.simTimer = null; renderSeason(); }
  }, 230);
}
function startSeason() {
  if (state.picked.size !== 5) return;
  buildTeams(); renderSeason(); renderLedger(); showView("season");
}

/* ---------- ledger ---------- */
function renderLedger() {
  const leaguePts = Math.round(LEAGUE_VERIFIED_PTS * Math.pow(state.week / 12, 0.9));
  const used = Math.min(POOL_CAP, leaguePts * MATCH_RATE);
  $("#pool-used").textContent = rm(used);
  $("#pool-bar").style.width = (used / POOL_CAP * 100) + "%";
  $("#pool-note").textContent =
    `League-wide verified points so far: ${leaguePts.toLocaleString()} (demo league of ~1,000 players). ` +
    `The fund is capped in advance; if verified points ever exceed it, payouts scale pro-rata — the rule is published before the season starts.`;

  const entries = [];
  entries.push({ main: "Sponsor match fund pre-committed", sub: "Season sponsor (demo) · capped, published before week 1",
    amt: rm(POOL_CAP), status: "verified" });
  entries.push({ main: "Flagged account cluster — match frozen", sub: "14 accounts, one device · integrity review · releases no money",
    amt: rm(0), status: "frozen" });
  if (state.passBought) {
    entries.push({ main: "Season pass (sandbox) → rescuers of league pets", sub: "90% of RM10 pass · badges only, never affects points",
      amt: rm(9), status: "paid" });
    entries.push({ main: "Season pass (sandbox) → long-wait fund", sub: "10% of RM10 pass · for pets not in the league",
      amt: rm(1), status: "paid" });
  }
  if (state.teams) {
    for (const e of state.teams[0].events) {
      if (e.week > state.week) continue;
      const verified = e.week + 2 <= state.week;
      entries.push({
        main: `Match for ${e.pet.name} — ${e.type === "adopt" ? "adopted" : e.type === "companion" ? "companion points" : "milestone"} (+${e.pts} pts)`,
        sub: `Week ${e.week} · to rescuer ${e.pet.rescuer} (demo) · ${verified ? "confirmed, freeze passed" : "pending rescuer confirmation + 14-day freeze"}`,
        amt: rm(e.pts * MATCH_RATE), status: verified ? "verified" : "pending",
      });
    }
  }
  if (!state.teams) {
    entries.push({ main: "Your match entries will appear here", sub: "Draft a team and simulate the season to see verified points turn into funding.",
      amt: "—", status: "pending" });
  }
  $("#ledger-entries").innerHTML = entries.map(en =>
    `<li><span class="le-main">${en.main}<span class="le-sub">${en.sub}</span></span>
     <span class="le-amt">${en.amt}<br><span class="status status-${en.status}">${en.status}</span></span></li>`).join("");
}

/* ---------- navigation ---------- */
function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("is-active", v.id === "view-" + name));
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.view === name));
  if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
  window.scrollTo({ top: 0 });
}
document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => showView(t.dataset.view)));
document.querySelectorAll(".chip").forEach(chip => chip.addEventListener("click", () => {
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("is-active", c === chip));
  state.filter = chip.dataset.filter; renderGrid();
}));
$("#auto-draft").addEventListener("click", autoDraft);
$("#clear-team").addEventListener("click", () => { state.picked.clear(); renderGrid(); renderTray(); });
$("#start-season").addEventListener("click", startSeason);
$("#season-auto").addEventListener("click", () => { autoDraft(); startSeason(); });
$("#next-week").addEventListener("click", advanceWeek);
$("#sim-full").addEventListener("click", simulateFull);
$("#reset-season").addEventListener("click", () => {
  if (state.simTimer) { clearInterval(state.simTimer); state.simTimer = null; }
  if (state.teams) { state.week = 0; renderSeason(); renderLedger(); }
});
$("#to-ledger").addEventListener("click", () => showView("ledger"));
$("#buy-pass").addEventListener("click", e => {
  state.passBought = true;
  e.target.disabled = true; e.target.textContent = "Season pass active (demo sandbox) ✓";
  renderLedger();
});
$("#reset-all").addEventListener("click", () => {
  if (state.simTimer) { clearInterval(state.simTimer); state.simTimer = null; }
  state.picked.clear(); state.teams = null; state.week = 0; state.passBought = false;
  const btn = $("#buy-pass"); btn.disabled = false; btn.textContent = "Buy season pass — RM10 (demo sandbox)";
  renderGrid(); renderTray(); renderSeason(); renderLedger(); showView("draft");
});

/* ---------- init ---------- */
renderGrid(); renderTray(); renderSeason(); renderLedger();
const start = (location.hash || "#draft").slice(1);
if (["draft", "season", "ledger", "how"].includes(start)) showView(start);
