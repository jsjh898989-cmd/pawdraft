# PawDraft demo site

Static demo for the PetFinder.my AI Fur Good challenge: draft 5 synthetic rescue
pets, simulate a 12-week season, and see verified points turn into sponsor
match funding in an auditable ledger. Pure HTML/CSS/JS — no backend, no build
step, no external requests, no real data, no real payments.

Files:

- `index.html` — page structure (Draft / Season / Ledger / How scoring works)
- `styles.css` — styling, mobile-first (usable at 360px width)
- `app.js` — synthetic pet data, pricing formula `A(p) = clamp(round(10/p + 8), 15, 100)`,
  deterministic season simulation (seed 86), ledger logic
- `.nojekyll` — tells GitHub Pages to serve files as-is

## Run locally

```bash
cd demo-site
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk also works.

## Deploy to GitHub Pages (needs the repo owner's GitHub account)

Not deployed yet — deployment requires the user's GitHub authorization.

1. Create a public repository, e.g. `jsjh898989-cmd/pawdraft` (MIT license).
2. Copy the contents of this folder to the repository root (or a `docs/` folder),
   commit and push. Do **not** add any competition raw data to the repo —
   only code, synthetic data and (later) model export files.
3. In the repo: Settings → Pages → Source: "Deploy from a branch",
   branch `main`, folder `/ (root)` (or `/docs` if you used that folder). Save.
4. Wait ~1 minute; the site appears at `https://jsjh898989-cmd.github.io/pawdraft/`.
   Check it on a phone with no login, and time the 30-second judge path:
   draft (auto-draft button) → simulate full season → ledger.
5. Optional mirror: import the same repo into Cloudflare Pages (free tier,
   no build command, output directory = repo root) as a backup URL, and put
   both URLs in the repo README and the Kaggle Writeup.
6. Keep the site online through the judging period (expected until at least
   2027-04-30, possibly May). Re-check both URLs weekly; a broken demo link
   scores zero on functionality.

## Demo data disclosure

All 24 pets, their adoption probabilities, season events and every amount are
synthetic, generated to illustrate the mechanism. The p distribution is shaped
like the real one from offline backtesting (hardest-to-adopt ≈ 35 pts,
easiest ≈ 19 pts); no live listings are shown and no money moves.
