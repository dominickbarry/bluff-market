# Bluff Market — Decision Log

A running record of the major top-level decisions, so you can scan what I chose and
why, and overrule anything. Newest decisions at the bottom of each section.

---

## 1. What we're building
**Decision:** An **Auction Autobattler** — a combination of your "Auction Bluff" and
"Fake Wealth" ideas, expanded to 4 players (you + 3 AI rivals).
**Why:** You liked bluffing; this makes the bluff the core mechanic (hidden gold + blind
bids) and uses an auto-resolved fight as the payoff, which avoids the hard problem of
fun 4-way live combat.

## 2. Player setup
- **Decision:** 4 players total — **you vs. 3 AI opponents**. Solo-playable immediately.
- **Why:** You wanted "more than 2 players." AI-only is the realistic default for a
  single-file browser build (hot-seat was the alternative; not chosen).

## 3. The bluff mechanic (the heart of it)
- **Decision (REVISED):** **Timed ascending auction** — superseded the original blind
  bids. Each unit has a live countdown (10s first, resets to 4s on every raise). You
  raise with +5/+10/+20/min/all-in buttons; AI rivals counter-raise in real time on
  short reaction delays, each holding a private price ceiling. High bidder when the
  clock hits zero wins and pays. (Changed at user request on 2026-11-17.)
- **Decision:** **Your gold stays hidden** from rivals; they see your live bids but not
  your remaining gold, and project an inflated "apparent gold" (`~Xg?`) to bluff back.
- **Why the change:** A timed open auction makes the bluff about *nerve and timing* —
  jump the price to scare a cautious rival, or sit quiet and snipe at the buzzer — which
  is more exciting than a one-shot blind guess.

## 4. Army / synergy system
- **Decision:** 5 unit types (Warrior, Archer, Mage, Beast, Rogue). Owning 2 or 3 of a
  type unlocks escalating **synergy bonuses** (e.g. 2 Warriors = +armor, 3 Mages = big
  attack boost).
- **Why:** Synergies make each auction a real decision and make your bids *readable* —
  which is itself part of the bluff.

## 4b. Combat MODEL (rewritten 2026-11-17)
- **Decision (MAJOR REWRITE):** Combat is now **per-unit**. Each unit keeps its own HP
  and ATK through the fight; squads duel **front-vs-front** until one side is wiped.
  Synergies are applied as **per-unit buffs** up front (Warrior→armor on each unit,
  Mage→each unit's ATK, Beast→each unit's HP, Rogue→first-strike + dodge, Archer→opening
  volley where each archer fires a softening shot before melee). `simBattle` emits a
  per-unit event timeline (hit with attacker/defender indices + defender HP, death,
  ko) that the animation replays exactly — the earlier version was replaced.
- **Why:** User asked for each unit to have its own HP and duel individually. This
  supersedes the old aggregate model (one HP pool per side).
- **BALANCE IMPACT (flagged honestly):** more units is now strongly dominant (3 units
  beat 1 unit >90% of the time in tests). The player's win rate dropped from ~28% to
  ~6–13% with scripted bidding, and bidding style barely compensates. The game is fair
  in structure (not shut out, no crashes) but is now HARDER for a 1-of-4 player and may
  want re-tuning (e.g. more starting gold, fewer AI rivals, or capping squad size).
  Left as-is pending user call — see the options offered after this change.
- Tests rewritten to assert the per-unit model (test-harness.js): buildUnits applies
  per-unit synergy buffs, 3 units beat 1, stronger squad wins >80%, mirror ~50/50,
  winner always keeps ≥1 unit, events carry per-unit indices. All pass.

## 5. Combat (animation)
- **Decision (REVISED twice):** Battles are **animated on a canvas**. First built with
  stick figures; at user request on 2026-11-17 replaced with **armored-warrior
  silhouettes** — filled bodies with helmet+plume, shield, and a weapon that reflects
  the squad's dominant unit type (sword for Warrior/Beast, bow for Archer, glowing staff
  for Mage, dagger for Rogue). Weighted combat motion (wind-up → lunge → recoil),
  impact sparks, screen shake, a battlefield backdrop (sky, hills, ground) and floating
  damage numbers. A KO topples the loser.
- **Note on "realistic":** a single-file canvas game has no art assets, so this is the
  most realistic look honestly achievable without sprites — reads as a 2D fighting game,
  not crude lines. Truly photoreal would need external image assets.
- Matches play one at a time with a **SKIP ANIMATION** and **NEXT MATCH** button.
- **Decision (NEW, 2026-11-17):** **Each unit is now its own warrior.** A squad is
  drawn as a row of its real units (correct count, each with its own type's weapon), not
  a single fighter. The front living unit attacks / flinches on each event; rear units
  topple as the squad's shared HP falls, and the whole losing side is wiped on KO.
  - **Combat model unchanged:** this is purely visual. `simBattle` still resolves fights
    on aggregate squad totals (one HP pool per side) and remains the source of truth; the
    row of warriors is a faithful depiction of that result, not per-unit HP. (A true
    unit-vs-unit combat rewrite was offered and NOT taken — it would re-balance the game
    and invalidate the tests; left as a future option if the user wants it.)
  - Validated by a new `test-anim.js` smoke test (real recording canvas context) across
    1v1, mixed, 6-unit max, empty-squad, and skip-path cases — no throws.
- **Key design point:** `simBattle` stays the single source of truth for who wins; it
  now also emits a timeline of events (hit/volley/dodge/ko) that the canvas replays. So
  the animation is a faithful playback of the real result, never a separate RNG.
- **Decision:** Still a **round-robin** each round (everyone fights everyone), +1 point
  per win. Scales cleanly to 4 players.

## 6. Match structure
- **Decision (REVISED):** **3 rounds, 6 units auctioned per round** (was 4; raised at
  user request on 2026-11-17 for a bigger lineup — 18 units total per game). Gold carries
  over; winners bank a little fight income between rounds. Most points after 3 rounds
  wins (gold breaks ties).
- **Decision (NEW):** **The full round lineup is visible.** A "coming up" preview strip
  shows every unit for the round face-up — current one highlighted, sold ones struck
  through, upcoming ones shown with type/stats — so you can plan gold across what's
  ahead. (Added at user request on 2026-11-17; deepens the bluff — you can see the
  keystone unit is still coming and hold back.)

## 6b. Auction interaction
- **Decision (REVISED):** **No "Drop out" button.** Removed at user request on
  2026-11-17. In a timed auction you're never locked out anyway — staying silent just
  lets the clock run, and you can re-enter with a raise any time. Raise controls are now
  +5 / +10 / +20 / +1(min) / All-in.

## 7. Tech / style
- **Decision:** Single self-contained `index.html`, canvas-free DOM/CSS UI, matching the
  dark-gradient + gold-button look of your existing `stick-fighter` game.
- **Location:** `auction-autobattler/index.html` in the workspace.

---

## Open questions for you (when you're back)
These are things I made a default call on but would genuinely like your steer on:

1. **Difficulty / AI sharpness** — right now the 3 AI personas (Cautious / Aggressive /
   Tricky) are moderately challenging. Want them tuned harder or easier?
2. **Round count** — 3 rounds is a ~5-minute game. Longer (5 rounds) for more comeback
   room?
3. **Combat visibility** — battles are a text log. Want a simple visual/animated clash
   instead, or is the log enough?
4. **Bigger bluff surface** — optional idea: let *you* also set a fake "apparent wealth"
   number that rivals react to, so you can actively bluff them (not just read them).

## 8. Improvement pass (2026-11-17, "keep improving")
Three judgment-call improvements, no new user spec:
- **Balance fix (the big one):** the per-unit rewrite had left the player winning only
  ~6–13%. Softened AI `bidMul` (cautious 0.75→0.66, aggressive 1.15→1.00, tricky
  0.95→0.84) and trimmed overbid frequency. Re-measured over 150-game samples: optimal
  "spend big" play now wins **~23%** (fair for 1-of-4, 25% = even split), casual play
  ~7% — a healthy skill gradient. Did NOT just dump gold on the player (blunt); tuned the
  rivals instead.
- **Low-timer snipe banner:** when the auction clock drops under ~2.6s, an unmissable
  cue appears — "⚡ SNIPE NOW or lose it!" when you can still outbid, "GOING TWICE —
  you're winning it!" when you lead, or "Priced out" when you can't afford it.
- **Live synergy read-out:** during each auction a pill row shows how many of the
  current unit's type you own, what buying it unlocks (→ Mage×3!), and your already-active
  synergies — so bids are informed, not guesswork.

## 9. Unit special abilities (2026-11-17)
- **Decision (NEW):** Each unit type has ONE signature ability, independent of (and
  stacking with) synergies:
  - **Warrior — Bulwark:** first hit it takes each battle is halved.
  - **Archer — First Volley:** fires an opening shot before melee even solo (Archer
    synergy adds a second shot per archer).
  - **Mage — Arcane Burst:** ~30% chance its attack does +80% damage.
  - **Beast — Frenzy:** attack scales up as its HP falls (up to +50%).
  - **Rogue — Backstab:** ~35% chance to ignore the target's armor and crit lightly.
- Implemented inside the per-unit `strike` resolution; emits `ability` events the
  animation flashes as colored labels (BULWARK/FRENZY/BURST/BACKSTAB) over the unit.
  Abilities shown on the auction unit card so players know what they're buying.
- **Balance:** re-measured — optimal play ~29% win (was 23%), casual ~5%; still fair for
  1-of-4. Abilities apply to AIs too, so no re-tuning needed.
- New ability tests in test-harness.js (section 6): each ability provably fires; all pass.

## 10. Independent unit combat (2026-11-17)
- **Decision:** Units now attack **independently and simultaneously**, replacing the
  front-vs-front single-file duel. Each round EVERY living unit acts, choosing its own
  target (lowest-HP living enemy = focus fire, with 25% randomness). Per-unit HP and
  per-unit attack damage were already in place (from the earlier per-unit rewrite); this
  change makes all units act in parallel rather than one front unit at a time.
  - Rogue first-strike makes that side act first in a round; otherwise the leading side
    is RANDOMIZED each round.
  - `simBattle` now emits `round` markers; the animation already keyed off per-unit
    attacker/defender indices, so independent targeting shows correctly.
- **Bug caught + fixed during testing:** the first interleave always let side A strike
  first every round → mirror matches went 89% to A (seat bias). Fixed by randomizing the
  leading side each round; mirror is back to ~50/50 (asserted in tests).
- **Balance:** independent attacks raised optimal-play win rate to ~39%, so AI `bidMul`
  was nudged up (cautious .66→.74, aggressive 1.0→1.10, tricky .84→.92). Re-measured:
  optimal ~30% (fair for 1-of-4), casual ~5%. Healthy skill gradient.

## 11. Bigger lineup + wider stat range (2026-11-17)
- **More units:** `UNITS_PER_ROUND` 6 → **8** (24 units auctioned per game).
- **Wider, type-flavoured stats:** replaced the tight hp 16–26 / atk 5–10 roll with
  per-type `STAT_PROFILE` ranges so units vary a lot and each type has character —
  Beast 24–40hp/5–12atk (bruiser), Mage 10–20hp/8–16atk (glass cannon), Archer
  12–24/6–13, Rogue 12–22/7–14, Warrior 20–34/4–10 (tank). Elite ×1.6 extends the top.
- **Animation:** `buildFormation` is now adaptive — gap, figure scale (down to 0.58),
  and a two-rank layout kick in as squads grow, so up to 8 units fit each half of the
  640px canvas without overflow. Verified with a new 8v8 anim stress case.
- **Balance:** 24 units thinned the player's share (optimal play fell to ~15%). Fix was
  AGAIN softening AI `bidMul` (cautious .74→.58, aggressive 1.10→.88, tricky .92→.72),
  NOT a gold dump — a gold increase was tried and reverted because raising everyone's
  gold equally doesn't change the player's unit SHARE vs 3 rivals. Re-measured: optimal
  ~26% (fair for 1-of-4), casual ~7%.

## 12. Animation polish pass (2026-11-17, "improve the animation")
Judgment-call visual improvements (no sim/balance change):
- **Lunge toward target:** on a melee hit the attacker now visibly steps toward the
  SPECIFIC enemy it's striking (uses the hit event's defender index), so with
  independent targeting you can read who is fighting whom. Lunge eases back home.
- **Projectiles:** Archers fire a real arrow (rotated, arrow-head) and Mages a glowing
  magic bolt, both arcing from attacker to target over ~0.38s; the impact (sparks,
  damage, shake) resolves when the projectile lands, so ranged units no longer look
  like melee.
- **Per-unit mini HP bars:** each living unit shows a small HP bar (green/yellow/red)
  under it, so you can see which individual is nearly dead — not just the squad total.
- **Smoother deaths:** units fade + sink as they fall (deadT 0→1) instead of snapping.
- **Impact flash + stronger shake on heavy hits** (dmg > 14): a brief white flash and
  bigger screen shake sell the big blows.
- **Ambient motes:** faint drifting dust across the field for atmosphere.
- Verified: all anim cases (incl. 8v8) pass; logic/flow unchanged. Rendering-only.

## 13. Onboarding + payoff pass (2026-11-17, "improve the game")
Stepped back from mechanics (combat is deep now) to the two biggest WHOLE-GAME gaps:
- **HOW TO PLAY panel** (the big one): a "How to Play" button on the intro opens a full
  rules panel — goal, round structure, the timed-auction bluff, all 5 synergies, all 5
  unit abilities, and how combat works. **Generated from the live game data** (TYPES,
  SYNERGY, ABILITY_NAME/TEXT, MAX_ROUNDS, UNITS_PER_ROUND) so it can never drift from the
  real rules. Verified by a probe test asserting every ability + synergy string appears.
  Rationale: the game had lots of depth but a new player only saw a one-paragraph intro.
- **Richer end screen:** final screen now shows a run recap — your final squad
  composition (type chips), active synergies, points, and gold left — above the
  standings, with a proper ordinal placing. Gives the ending some payoff.
- Additive + rendering-only; no combat/balance change. All four suites still green.

## 14. Battle ROYALE (replaces round-robin) — 2026-11-17
- **Decision (MAJOR):** The battle phase is now a **4-way battle royale** in one arena,
  replacing the round-robin of 1-on-1 matches. All squads fight at once; every living
  unit targets the weakest living enemy unit from ANY other player; a player is
  eliminated when their whole squad falls; last squad standing wins.
- **New `simRoyale(players)`** (the old two-squad `simBattle` is kept only for unit
  tests). Events are keyed by player index: `start` lists all squads, `hit`/`dodge`
  carry `pi,ui` (attacker) + `tpi,tui` (target), plus `death`, `eliminated`, `done`
  (final placement order). Abilities/synergies/first-strike all carry over.
- **Scoring:** placement points — 1st/2nd/3rd/4th → 3/2/1/0 per round (by reverse
  elimination order; survivors ranked by remaining HP). Keeps the 3-round race
  meaningful instead of winner-take-all. Between-round income now rewards placing well.
- **Animation:** rewritten as `animateRoyale` — N colour-coded squads in columns across
  a wider (640×300) arena, each attacker lunging toward/ facing its actual target,
  "<NAME> OUT" banners on elimination. New `test-anim.js` covers 4-squad, uneven,
  empty-squad, 2-squad and skip cases.
- **Balance:** measured under royale — optimal play ~31%, balanced ~17%, timid ~3%
  (fair for 1-of-4; placement scoring smoothed the gradient). No AI re-tune needed.
- New royale logic tests (section 7): permutation validity, dominant squad wins >70%,
  event shape. All suites green.

## 15. Lineup size + starting gold (decided by me, 2026-11-17)
User asked me to decide both. Both made data-driven, not guessed.
- **Units per lineup: KEPT at 8.** Reasoning: with 4 buyers and placement scoring, 8/round
  gives ~2 units each, building to ~6-unit squads by the finale — enough for synergies
  (need 2-3 of a type) and a populated royale. More drags the live timed auction; fewer
  starves synergies. No change (changing it just to change would be churn).
- **Starting gold: 100 → 90.** Made START_GOLD a named constant and SWEPT it headlessly
  (80/100/120/140/160) measuring optimal-play win rate: 80g→28%, 100g→35%, 120g→50%,
  140g→63%, 160g→68%. Finding (corrects an earlier assumption): gold does NOT wash out
  equally — more gold favours the human, because a fixed-fraction bidder out-contests the
  AIs' valuation-capped ceilings. Picked **90g** → ~26% (fair for 1-of-4, ~8 units/game),
  the sweet spot between 80g (a touch starved) and 100g (slightly player-favoured).
- Verified 90g with a confirmation run; all suites green. (Sweep script was throwaway,
  removed after use.)

## 16. Per-unit HP bars + unit movement + gold value (2026-11-17)
- **Separate HP bars:** dropped the aggregate per-squad HP bar; the PRIMARY readout is
  now a per-unit HP bar floating above each living fighter's head (green/yellow/red).
  Squads keep only a light name + "N/M left" label.
- **Units move around:** each unit has a home slot plus an eased movement offset
  (ox/oy → tox/toy). On a melee attack a unit now ADVANCES most of the way to its
  specific target and eases back; idle units gently wander. Draw order is y-sorted so
  movers overlap correctly. Ranged units fire from their live (moving) position.
- **Estimated gold value:** new `estimateValue(unit)` (neutral stat value, elite-
  adjusted, no persona/synergy noise) shown as "Est. value ~Ng" on the auction unit card
  and "~Ng" on every lineup mini-card — a price anchor for bidding.
- Tests: estimateValue checks (positive, monotonic, elite>common, integer) added; anim
  suite covers the movement/bar changes across all royale configs. All suites green.

## 17. Stacking synergies (2026-11-17)
- **Decision:** synergies now **STACK per unit** instead of capping at the 2/3 tiers.
  Every same-type unit beyond the first keeps adding its buff (with a sane ceiling):
  Warrior +12% armor/unit (cap 70%), Mage +13% atk/unit (cap +120%), Beast +15% hp/unit
  (cap +150%), Rogue first-strike at 2+ and +8% dodge/unit (cap 35%), Archer +1 opening
  volley shot per archer (cap 3 each). So 4 Warriors now beat 3, 5 beat 4, etc.
- **Single source of truth:** new `synergyEffect(type,n)` + `synergyText(type,n)` drive
  combat (`buildUnits`), the auction synergy read-out, and the how-to panel — they can't
  disagree. Replaced the old `tiers`/`SYNERGY[t][2|3]` lookups and `volleyBonus` with a
  per-archer `volleyShots`.
- **Balance:** stacking raised optimal-play win rate to ~41% (player-favoured, because a
  focus-fire buyer snowballs one type harder than the spread-buying AIs). Pulled back via
  starting gold **90 → 75** (the lever validated in §15's sweep): optimal play now ~33%,
  balanced ~13%, timid ~6% — back in the fair 1-of-4 band.
- Tests: section 2 rewritten to assert stacking (buffs grow past 3, caps hold, archer
  shots stack). All suites green.

## 18. Persistent stats + replay meta-layer (2026-11-18, "keep improving")
Stepped back from the (now very deep) systems to the biggest WHOLE-GAME gap: no
reason to replay, no sense of improvement. Added a lightweight meta-layer.
- **Lifetime stats in localStorage** (key `bluffMarket.stats.v1`): games, wins, win
  rate, current streak, best streak, best finish. Safe fallback to in-memory if storage
  is blocked (private mode / file://) — wrapped in try/catch, degrades silently.
- **Surfaced** on the intro ("Record: 3W / 10 played (30%) · best streak 2") and the end
  screen (lifetime line + a celebratory "🔥 new best streak!" / "new best finish" note).
- **Also fixed** a stale how-to line that still described the old round-robin ("+1 point
  per win") — now correctly says battle royale with placement scoring.
- Tests: new `test-stats.js` (streak inc/reset, bestPlace tracking, persistence round-
  trip, statsLine) — 13 checks. Caught + fixed a wrong test assertion (bestPlace is the
  BEST finish, a later worse place must not overwrite it). All 5 suites green.

## 19. Graphics polish pass (2026-11-18, "improve the graphics")
Honest scope: single-file canvas, no art assets — so I raised the quality of everything
drawn procedurally rather than adding sprites.
- **Battlefield backdrop:** dusk sky gradient + low sun glow on the horizon, two parallax
  hill layers, slow drifting clouds, textured ground with a lit horizon strip and
  scattered detail, and a radial **vignette** over the whole scene for depth.
- **Warriors:** metallic sheen highlight clipped to the breastplate, a dark outline for
  definition, a gradient-lit shield with a rim + emblem (boss + cross), via a new
  `lighten(hex,t)` helper. They read as crafted armour now, not flat silhouettes.
- **UI chrome (CSS):** gold gradient-clipped title, layered stage background with inner
  highlight + deeper shadow, glossier unit cards (inset highlight), and a canvas frame
  with inner shadow. Consistent "lit from above" look across the DOM and canvas.
- Rendering-only; all suites green. Noted for the user: true sprite/photoreal art would
  need external assets, which a single self-contained file can't carry.

## 20. Packaging + deploy, and multiplayer scoping (2026-11-18)
- **Packaged as a deployable static site:** added README, MIT LICENSE, .gitignore,
  .gitattributes, package.json (`npm test` runs all suites via run-tests.js; `npm start`
  serves locally via serve.js), a GitHub Pages workflow (test → deploy) and netlify.toml.
  Initialised a git repo on `main` with a REPO-LOCAL identity (global git config left
  untouched) and made the first commit. Not pushed — that needs the user's repo choice
  and GitHub auth.
- **Deploy path:** static site, so GitHub Pages (wired via Actions) or Netlify; the live
  URL is `https://<user>.github.io/<repo>/` once pushed and Pages source is set to Actions.
- **Multiplayer: scoped, NOT built.** Wrote MULTIPLAYER.md — real online 4-player is a
  ~4–6 day server project (authoritative Node server + WebSockets + rooms + reconnect,
  because the hidden-gold bluff is adversarial and can't be trusted client-side), needs a
  non-static host (Render/Railway/Fly/VPS). The existing pure sim functions (simRoyale,
  buildUnits) port to the server almost unchanged. Offered a client-only **hot-seat** (~1
  day) as the cheap middle ground. Left the choice to the user rather than half-building a
  backend on assumptions.

## 21. Sound (2026-11-18, "keep improving" — now live-deployed)
- **Web Audio sound layer**, fully synthesized (no asset files, keeps the single-file
  ethos): bid blips (yours higher-pitched), tense timer ticks under 3s, melee/heavy-hit
  thuds, elimination sting, victory fanfare / defeat cadence.
- **Safe by construction:** no `AudioContext` (headless tests, old browsers) → every call
  no-ops; `setTimeout`-free fallback; verified by a probe (ctx null, nothing throws).
  Audio is unlocked/resumed on the first user gesture (browser autoplay policy), and a
  **🔊/🔇 mute toggle** on the intro persists to localStorage.
- Chosen as the top "feel" upgrade from the earlier what-else map; complements the
  existing tension/impact beats. All suites green; committed to auto-deploy via the Pages
  workflow.

## 22. Difficulty levels (2026-11-18)
- **Easy / Normal / Hard** picker on the intro, persisted to localStorage. Scales two
  already-tuned knobs: the player's starting gold and the rivals' bid aggression
  (`diff().aiBidMul` in aiBid, `youGold` multiplier in newGame). Normal = the balanced
  defaults, untouched — so existing balance and the gating tests are unaffected.
- **Verified** with a throwaway sweep (120 games each): Easy 69% / Normal 28% / Hard 10%
  win rate for competent play — a clear monotonic gradient. Script removed after use.
- All gating suites green (Normal is default). NOTE: committed locally but, like the
  sound commit, NOT yet deployed — both wait on the protected-`main` push decision.

## 23. Legendary unit tier (2026-11-18)
- New **✦ Legendary** tier above Elite: ~5% spawn chance, ×2.2 stat multiplier (Elite is
  ×1.6). Threaded through every tier-aware spot: makeUnit roll, estimateValue (+35%),
  aiBid (rivals value them +50% so they fight harder for them), the roster chip, lineup
  mini-card (gold glow), the auction unit card (gold-glow name + "· LEGENDARY"), and a
  new how-to "UNIT RARITY" section.
- Makes runs vary — occasionally a monster drops and the table brawls over it, which can
  swing a round or drain your gold.
- Tests: section 1 extended — legendary spawn rate ~5%, only valid tiers appear, legendary
  out-stats common; plus a probe confirming legendaries animate in the royale. All gating
  suites green.
- Committed to local main (DEFERRED deploy — now 3 commits ahead of the live site:
  sound, difficulty, legendary — batched per the user's instruction).

## 24. Battle kill-feed (2026-11-18)
- A **kill feed** under the royale canvas: as each squad is wiped, a line fades in —
  "4th: NAME eliminated", "3rd: …" — so you can follow the story of a round (who fell
  when, and your placement) instead of only seeing the final line.
- Purely presentational: reuses the `eliminated` events simRoyale already emits; no sim,
  combat, or balance change. Safe in headless tests (guarded on document.createElement).
- Considered but DEFERRED a bid-able consumable/relic system — it would touch combat and
  need full balance re-measurement, too big and risky for a batched polish turn. Noted as
  a future feature instead of half-building it.
- Verified: feed rows match elimination events in correct placement order. All gating
  suites green. Committed to local main — now 4 commits ahead of the live site (sound,
  difficulty, legendary, kill-feed), still batched per instruction.

## 25. Top-down battle view (2026-11-18) — groundwork for future 3D
- Rewrote the royale's PRESENTATION from side-on to **top-down**: squads sit around an
  elliptical arena floor (evenly on a ring, facing centre), drawn from above. New
  `drawTopFighter` token (body disc + shield arc + facing nub + weapon pointing along an
  angle) replaces the side-view `drawWarrior` (left in place, now dead/unused). New
  top-down arena backdrop (floor gradient, grid, centre mark, border ring) replaces the
  sky/hills. Movement advances in 2D toward the target; projectiles travel flat (no
  vertical arc); labels/HP bars repositioned for the overhead view.
- **3D-ready by design:** positions are logical field coords and there's a single
  `fieldToScreen()` seam (identity today) plus an `ARENA` descriptor — a future WebGL/iso
  renderer swaps only the projection + token draw, not the layout or the sim. Noted in
  code comments. 3D itself NOT built (it's a WebGL-scale project).
- Sim untouched → balance unaffected. Fixed a motes-wrap bug (referenced the removed
  groundY → now H). All gating suites green; top-down verified across all royale configs.
- Committed to local main. NOTE: PR #1 already covers the earlier 4 commits (sound,
  difficulty, legendary, kill-feed); this top-down commit stacks on top and will need to
  ride that PR's branch or a follow-up — see the deploy note to the user.

## 26. Quick-battle test shortcut (2026-11-18)
- Added a **⚡ QUICK BATTLE (test)** button on the intro: skips the auction and drops
  straight into a battle royale with random free squads (3–6 units each), so the fighting
  can be watched without bidding. Uses the real battle path, set to the final round so it
  ends cleanly on "SEE FINAL RESULT".
- A `testMode` flag means quick-battle results do NOT pollute the lifetime stats (end
  screen shows "Test battle — not counted"). Verified headlessly: reaches a result,
  stats unchanged.
- Committed on the feature branch (rides PR #1 with the rest of the batch).

## 27. Free-for-all battle randomness (2026-11-18, owner request)
- Owner wanted "more randomness" in the (already free-for-all) royale. Added a single
  **CHAOS** knob (0..1) to simRoyale targeting: CHAOS chance a strike hits a RANDOM living
  enemy instead of focus-firing the weakest. Default **0.25**.
- **Measured tradeoff (important):** strong targeting-randomness sharply lowers a solo
  player's win rate in a 1-of-4 free-for-all — pure/strong random crashed it to ~6%,
  because scatter dilutes the player's focus-fire edge while 3 rivals' combined fire still
  erodes them. Isolated the variable (baseline ~22% at 80g). Landed CHAOS=0.25 + START_GOLD
  80 → optimal play ~27% (fair) with visibly chaotic battles. Higher CHAOS is a valid
  "harder/wilder" setting — left as a one-number dial for the owner.
- All gating suites green; dominant-squad royale check still holds.

## 28. NOT DONE YET — per-unit hitbox + range (owner request, queued)
- Owner also asked that "each character have its own hitbox and range." This is a real
  positional-combat rewrite: units need field positions, must MOVE to close distance,
  strikes gate on range (melee short, Archer/Mage long), and the animation must read
  positions FROM the sim (today the animation lays out positions itself). Balance would
  need full re-measurement. Deliberately NOT rushed into this turn — flagged to the owner
  as the focused next step so it's done properly, not half-built.

## 29. Positional combat: nearest-target + movement + range (2026-11-18, owner request)
- Implemented the deferred positional model (§28). Units now have authoritative field
  positions in the SIM (seeded on the arena ring via a shared `arenaLayout()` both sim
  and animation use), target the **nearest** living enemy (not weakest), **move** toward
  it when out of range, and **strike only within range** — melee short (~34px), Archer
  ~230 / Mage ~190; per-type move speed. Sim emits `fx,fy` in `start` + per-round `move`
  events; the animation now reads positions FROM the sim and glides units to them
  (replacing its own ring layout), with a short lunge on melee hits.
- CHAOS retuned 0.25 → 0.12: positional range/movement adds its own variance, so less
  explicit RNG is needed; restored the "dominant squad wins >70%" invariant (was 61.5%).
- Balance: positional combat diluted the solo player's edge (nearest-target + ranged
  kiting + 3 rivals) → win rate fell to ~9%. Swept START_GOLD (sweep: 95→10%, 110→16%,
  125→34%, 140→40%) and set **120** → optimal ~21-34% across samples (high variance now),
  a fair, slightly-gentler band that also suits the "easy to learn" goal.
- All gating suites green; verified positions/move/hit events via probe. Committed to
  local main (batched for the next deploy).

## 30. Range rings in battle (2026-11-18, owner request)
- Each living unit's attack range is now drawn as a faint squad-coloured ring under the
  fighters: ranged units (Archer 230 / Mage 190) get a dashed, lightly-filled ring so
  they visibly command territory; melee (~34) a small subtle ring. Makes the new
  positional combat legible — you can see who out-reaches whom.
- `range` now flows from the sim through the `start` event to the animation (verified by
  probe: Archer 230 / Mage 190 / Warrior 34). A **◎ RANGES: ON/OFF** toggle on the battle
  screen (persisted) lets the player turn the rings off if they prefer a clean field.
- Rendering-only; all gating suites green. Committed to local main (batched).

## 31. Real-time tick combat + smaller ranges (2026-11-18, owner request)
- Replaced the round-based royale loop with a **tick simulation**: no shared turns —
  each unit runs on its OWN attack cooldown (per-type: Rogue 4 … Beast 7 ticks, staggered
  start) and moves a small step each tick, so units **move and shoot independently**. Fast
  units attack more often; archers fire on their own timer while kiting. Still a
  deterministic sim emitting the same move/hit/death event stream the animation replays;
  `round` events dropped, `move` events throttled (every ~12px) to keep the stream light.
- **Smaller ranges** (owner ask): Archer 230→120, Mage 190→95, melee 34→22. Positioning
  matters more; ranged still out-reach melee but must close in.
- Balance: re-measured, optimal play ~17-23% / overall ~20% — still fair, no gold retune
  needed. Dominant-squad invariant holds.
- test-diag sample trimmed 150→60 per strategy: the tick sim makes each headless-driven
  game slower to pump, and 540 driven games was timing the diagnostic out (a TEST-HARNESS
  speed issue, not a game one — the sim itself runs 30 royales in ~26ms). All gating
  suites green. Committed to local main (batched).

## 32. Even smaller ranges + more movement (2026-11-18, owner request)
- Ranges cut again: Archer 120→85, Mage 95→65, melee 22→16. Units now fight almost on
  top of each other; ranged barely out-reaches melee.
- More movement: the per-tick closing step now scales off each unit's own `speed`
  (MOVE_SCALE 0.32) instead of a flat 7px, so units cross the field faster AND with
  per-type character (Rogues dart, Beasts lumber). Move-event throttle tightened to 10px
  so the brisker movement still streams smoothly.
- Balance: the extra variance dropped optimal play to ~12%; nudged START_GOLD 120→140 →
  optimal ~35% / balanced ~25% (fair, gentle gradient that suits "easy to learn").
  Dominant-squad invariant still holds. All gating suites green. Committed to local main.

## 33. Natural unit movement (2026-11-18, owner: "blocky/unnatural" → "individuals with a goal")
- Diagnosed the blockiness: the animation eased toward a goal that the sim bumped
  forward in ~10px steps, so each unit accelerated/decelerated every chunk and lurched —
  start-stop, not walking.
- Fix (animation only, sim untouched): units now **walk toward their goal at a constant
  speed** (150 px/s), **turn smoothly** to face their direction of travel (eased heading
  `hd`, no snapping), and have a subtle **gait bob** while moving / idle breathe when
  still. Move events now only update the GOAL (no abrupt facing, minimal gating) so the
  figure glides continuously while the goal stays current. Attacks turn the heading
  toward the target rather than snapping.
- Rendering-only → balance unaffected; all gating suites green. Committed to local main.

## 34. "Move until in range, then attack" — fix the VISUAL desync (2026-11-18, owner)
- The SIM already did this (move while d>range, strike when d<=range). The problem was
  animation-only: the figure walked to its goal at its own pace and could be lagging /
  short of the true sim position when a `hit` event played, so attacks looked like they
  came from mid-stride or out of range.
- Fix: `hit` events now carry the attacker's true position (`afx,afy`); on a hit the
  animation sets the attacker's walk goal to that spot and, if the figure is lagging >10px,
  closes most of the gap at once — so the strike reads as "walked into range, then hit."
- Animation-only; sim + balance unchanged; all gating suites green. Committed to local
  main (now 4 commits ahead of live: real-time ticks, smaller-range/more-move, smooth
  movement, this range-attack sync).

## 35. Distinct attack per unit type (2026-11-18, owner)
- Each type now has a visually distinct STRIKE gesture in drawTopFighter (driven by the
  existing `atk` 0..1 timer): Warrior sword SWING (blade sweeps an arc), Rogue dagger
  STAB (fast a^2 thrust + snap back), Beast triple CLAW SWIPE (sweeping slashes), Archer
  bow DRAW-and-loose (string pulls back, arrow projectile), Mage CAST (orb charges bright,
  bolt projectile). Impact FX also keyed to attacker type — Beast heavy sparks + big
  shake, Rogue light/quick, Mage purple magical burst, Archer small puff, Warrior sturdy.
- Rendering-only (no sim/combat/balance change); types' stats + abilities were already
  distinct — this makes the attacks LOOK different too. All gating suites green. Committed
  to local main (now 5 commits ahead of live).

## 36. Battle maps (2026-11-18, owner: circle/square/few maps)
- Added **5 battle maps**, one picked at random per royale: Dust Arena (ellipse),
  Stone Keep (square/rect), Blood Pit (circle), Frost Field (ellipse, icy palette),
  Verdant Ring (circle, green). Each sets the floor SHAPE, a radius scale, and a colour
  palette (floor gradient, border, grid). Map name shown in the battle header.
- Defined as a data table (`MAPS`) so more are trivial to add. The map is chosen in
  `simRoyale` (so the spawn ring uses its radius scale) and emitted in the `start` event;
  the animation reads `start.map` and `drawBackdrop` draws the shape+palette via a
  `floorPath()` helper (ellipse/rect/circle).
- Combat UNAFFECTED: squads always spawn on a ring that fits inside every shape, so maps
  are pure scenery + boundary — no balance change. Verified all 5 appear with valid
  shapes; all gating suites green. Committed to local main (now 6 commits ahead of live).

## 37. Smaller ranges + kiting (2026-11-18, owner: "range still too big, want more movement")
- **Ranges tightened again:** Archer 85→55, Mage 65→42, melee 16→12 (arena px). Units
  now have to close most of the field before they can engage, so the fight stays in motion.
- **Speeds raised** so the chase reads as lively: Rogue 52, Beast 34, others 42; spawn ring
  pushed out to 0.95 of the arena radius for a longer approach.
- **Kiting added** (`simRoyale` tick loop): Archers and Mages that get crowded inside 60%
  of their range step *away* from the nearest enemy while still firing on their own cooldown,
  clamped to stay on the floor. Melee is unchanged (close + attack). This is why movement
  reads as individual and purposeful rather than everyone collapsing onto one point.
- **Balance:** kiting let ranged units live longer, lifting the solo win rate to ~38%.
  Pulled back with `START_GOLD` 140→130 (the ~+10g≈+7pt lever, in reverse). Measured over
  6×60 diag runs the player sits ~29%, inside the fair 25-30% band.
- All gating suites green, including the >70% dominant-squad-wins invariant.

## 38. Live drag-and-drop deployment battle (2026-11-19, owner)
Owner reshaped the battle phase: instead of watching a pre-computed auto-battle,
the player now **deploys troops one at a time, live**. Confirmed design:
keep the auction; every 5s each player may place one troop from inventory; YOU
drag/click yours anywhere on the arena; the 3 AI rivals auto-deploy one each on
their timers; placed troops fight in real time; a player is OUT when their
inventory is empty AND all their placed troops are dead; last army standing wins.

- **Architecture:** `simRoyale` (the pre-computed, event-recording sim) is KEPT
  unchanged — it still backs `test-harness`/`test-anim` and the balance diag. The
  live game is a NEW path: `startBattles → renderBattleStage → startLiveBattle`,
  a self-contained real-time engine (fixed-step sim at 18 Hz + render every frame
  on rAF) that reuses the same combat math (nearest-target, kite, close, strike
  with the same abilities/armor/dodge) and the same renderer look.
- **Deploy UI:** a bench of draggable troop cards (click to arm, click arena to
  drop), a deploy-countdown bar, a placement ghost + range ring under the cursor,
  and an **AUTO-DEPLOY REST** button. Place-anywhere (clamped to the arena floor);
  owner said a placement zone can come later.
- **Shared constant:** `COOLDOWN` hoisted to module scope so both the sim and the
  live loop use identical attack cadence.
- **Stalemate cap:** two kiting ranged squads could orbit forever, so once every
  troop is deployed a 45s fight clock culls the weakest living squad (lowest total
  field HP) until one remains. Guards both the browser loop and headless resolve.
- **Headless path:** when there's no canvas 2D context (tests/diag), the battle
  deploys everyone at once and ticks to a finish with a hard cap — fast + bounded.
- **Balance:** a bigger squad snowballs harder in live mode (gradual arrivals
  focus-fire), so auto-play win rate ran ~48%. Cut `START_GOLD` 130→104; headless
  auto-play now sits ~30% (4-sample avg), leaving room for human placement skill
  to push higher. The headless number is a skill-free proxy, i.e. roughly a floor.
- **Tests:** `test-flow.js` updated (battle driver clicks AUTO-DEPLOY, asserts the
  "deploy" phase ran instead of the old "skip"). Added **`test-live.js`** (gated):
  an interactive smoke test that drives the real rAF+canvas deploy loop across 5
  squad configs (mixed, all-ranged kite→cap, all-melee, lopsided, empty-inventory)
  and asserts each draws, terminates, and hands off to the NEXT-ROUND button. All
  5 gating suites green.

## 39. Continuous (tick-independent) movement in the live battle (2026-11-19, owner: "movement should be smooth and not on a ticking timer")
In the live deploy battle, units stepped visibly because the 18 Hz sim tick both
moved them (in `speed*MOVE_SCALE` jumps) and decided actions, and the renderer
only eased toward those jumpy goals. Decoupled the two:
- **Tick (18 Hz) now only DECIDES**: pick nearest target, resolve attacks on each
  unit's cooldown, and set a *move intent* (`u.mv` on/off, unit-direction `u.mvx,
  u.mvy`, and `u.mvStop` = how far a melee unit may still advance before its range).
- **`moveStep(dt)` runs EVERY FRAME** and integrates `fx,fy` continuously at
  `u.speed * SPEED_PXPS` px/sec (`SPEED_PXPS = 5.76`, chosen so pace == the old
  `speed*0.32*18`, keeping balance identical). Arena-clamped; melee can't overshoot.
- **Renderer** now tracks `fx,fy` with fast exponential smoothing
  (`k = 1 - 0.0001^dt`, ~14%/frame at 60fps) instead of a capped 150 px/s walk that
  lagged behind the faster continuous motion. Heading + gait bob now follow the
  actual per-frame displacement.
- Headless resolve calls `moveStep(SIM_DT)` after each tick so combat still resolves
  (and terminates within the 3000-tick cap).
- Balance unchanged (~26% over 3 diag samples); all 5 gating suites green, live
  smoke test green across all 5 squad shapes.

## 40. Drag-and-drop deploy, strip abilities + effects (2026-11-19, owner: "keep it simple until the game is ready for random details")
Owner asked for three things, plus a mid-turn steer to also cut the visual FX:
- **Real drag-and-drop deploy** (in addition to click-to-drop). Bench troop cards
  are now HTML5 `draggable`; `dragstart` arms the troop, the canvas is a drop
  target (`dragover`/`drop`) that places it on release. Click-to-arm then
  click-the-field still works. Shared `tryDrop(point)` backs both. Cursor is `grab`.
- **Removed all 5 signature abilities** (Frenzy, Arcane Burst, Backstab, Bulwark,
  First Volley / opening archer volley) from ALL THREE combat paths — `strikeLive`
  (the live game), `simRoyale`, and `simBattle`. Combat is now a plain attack
  reduced only by the target's armor. KEPT: distinct per-type attacks (gesture +
  arrow/bolt projectile), synergies, dodge and armor (these are synergy effects,
  not abilities), HP, kill feed.
- **Removed combat/visual effects** (owner steer: keep it simple for now) from the
  LIVE battle only: hit sparks, screen shake, impact flash, floating damage/dodge
  numbers, drifting dust motes, and the deploy burst. Kept: unit tokens, their
  per-type attack animation + projectile, HP bars, and the "on the field!"
  placement warning text. (The old pre-computed `animateRoyale` FX are untouched —
  it's only used by test-anim.)
- **Auction card** no longer advertises a named ability (removed the `.uskill`
  line); the one-line role flavour (`ABILITY[type]`) stays.
- **How-to panel**: dropped the "Unit abilities" section; combat text now notes
  each type has its own attack and that there are no special abilities for now.
- **test-harness.js section 6** rewritten: was "abilities fire"; now asserts NO
  ability events are ever emitted, that armor still reduces damage, and that plain
  attacks still land + battles resolve.
- **Balance** held: ~28% over 5 diag samples (removing abilities widened variance
  but barely moved the mean), so START_GOLD left at 104. All 5 gating suites green,
  live smoke test green.
- NOTE: true drag-and-drop is verified by code review + parse + the non-throwing
  live loop; faithfully simulating native HTML5 DnD headlessly isn't practical, so
  the DnD gesture itself wants a real-browser check.

## 41. Colour-only field ID, ranged stop-at-range, off-field death (2026-11-19, owner + two steers)
- **On-field identity by COLOUR only.** Removed the per-squad on-field text labels
  (the "YOU"/"P1" name + "N out · M in reserve" / "eliminated" line that followed
  each cluster). Units are now told apart purely by squad colour (you = green;
  rivals blue / red / gold). Survivor/elimination info still reads from the kill
  feed and per-unit HP bars. (The top `vsLine` colour legend stays.)
- **Ranged units stop advancing once a target is in range** (steer). Fixed the
  move-intent: a unit out of range now advances only up to its range edge
  (`mvStop = d - u.range`) for ranged AND melee, and holds (`mv=0`) the moment a
  target is within range. Previously ranged units had `mvStop=0` when out of range
  (couldn't close) — now corrected.
- **Leaving the battlefield is lethal** (steer). `moveStep` no longer clamps units
  inside the arena; a unit whose position leaves the floor (`!inArena`) is killed.
  `deployUnit` now pulls a rim/corner drop inward until it's on the floor so no one
  dies instantly on placement.
- **Balance:** these combat changes dropped auto-play win rate to ~19%; raised
  START_GOLD 104→126 to restore ~26% (5-sample avg), back in the 25-30% band.
- All 5 gating suites green; live smoke test green (battles still terminate with
  off-field deaths in play).

## 42. Team-colour ground ring under each unit (2026-11-20, owner)
Added a thin squad-colour ellipse on the ground beneath each field unit (drawn
before the token so it sits under it), with a faint colour wash inside. Makes
teams read at a glance now that units carry no text labels (see #41). Ring is
pinned to the unit's ground position (not the gait/lunge-lifted body) and fades
with the unit on death. Render-only; all 5 gating suites green.

## 43. Slower movement + a dev TEST PANEL for live metric tuning (2026-11-20, owner + steer)
- **Slower movement** (owner: "characters move too fast"). `SPEED_PXPS` 5.76→3.2
  (now `TUNING.global.speedPxps`). Rogue ~166px/s, most ~134, Beast ~109 across the
  640px arena — a much more watchable pace. Balance held ~26% (5-sample avg), so
  START_GOLD stayed 126.
- **Live-tuning refactor.** Introduced a single mutable `TUNING` object holding
  every balance number: per-type {hpLo,hpHi,atkLo,atkHi, range, speed, cooldown}
  and globals {startGold, deployEvery, speedPxps, fightCap, chaos}, seeded from the
  old hardcoded values (DEFAULT_TUNING is a frozen copy). All combat code now reads
  from TUNING (makeUnit via statProfileFor, buildUnits range/speed, cooldownFor,
  and the former top-level consts START_GOLD/CHAOS/DEPLOY_EVERY/SPEED_PXPS/FIGHT_CAP
  were removed and their uses repointed at TUNING.global.*). Defaults equal the old
  values, so behaviour is unchanged until something is edited.
- **TEST PANEL** (steer: "a section to modify all the metrics of each character so
  I can test"). New 🔧 TEST PANEL button on the intro → a screen with number inputs
  for every per-type metric and every global knob. Apply writes back into TUNING
  (next battle uses them); Reset restores defaults. Not persisted across reloads
  (intentional — it's a test tool). Guarded by new gated suite `test-tuning.js`,
  which proves editing TUNING flows into buildUnits (range/speed) and makeUnit
  (HP/ATK roll range).
- All 6 gating suites green.

## Status (updated 2026-11-17, after timed-auction + battle-animation changes)
- Game is **built, syntax-validated, and fully tested** after both changes.
- **Logic tests** (`test-harness.js`): 17 checks pass — unit validity, AI bid bounds,
  synergy response, all 5 synergy bonuses, stronger squads win >80%, empty-squad
  battles safe, mirror matches ~50/50.
- **End-to-end flow** (`test-flow.js`): **125/125 games complete cleanly** through the
  new timed auction + animated battles — no crashes/hangs, 20 distinct champions,
  every auction/battle control exercised (raise, all-in, min, drop-out, skip, next
  match, next round).
- **Balance diagnostic** (`test-diag.js`): a player who re-bids to a sensible budget
  wins **~5.9 units/game** (of 12) and **~47% of games** — confirms the timed auction is
  fair and the player is not shut out.
- **Bug fixed during testing:** the canvas guard checked for the `getContext` method
  rather than its return value; hardened to skip animation gracefully when no 2D context
  is available (defensive — real browsers always provide one).
- Run tests: `node test-harness.js`, `node test-flow.js`, `node test-diag.js`.
- Still worth a manual play in a real browser to feel the live-auction tension and the
  fight animation — open `index.html`.

---

## Simplify to 3 fixed-stat troop types (2026-12)
**Decision:** Replaced the 5 random-stat types (Warrior/Beast/Rogue/Archer/Mage) with
**3 fixed-stat types** — **Melee** (hp 40, atk 9, short reach, charges in), **Ranged**
(hp 18, atk 8, long reach, kites), and **Healer** (hp 24, heal 6, mends allies instead
of attacking). Every unit of a type is identical — no random HP/ATK rolls, no
elite/legendary rarity tiers.
**Why:** You asked to simplify the game until its core is settled, with consistent
stats per type so the auction is purely "which *type* do I win," not a stat lottery.

- **Healer mechanic:** on its attack timer it restores HP to the lowest-HP wounded ally
  in range (instead of dealing damage); with no wounded ally in range it moves toward
  the most-wounded ally and holds with the pack. A squad of only healers deals no
  damage, so the 45s stalemate cap resolves it (verified: battles still terminate).
- **Synergies (stacking, re-themed to 3 types):** more Melee → squad armor (damage
  reduction); more Ranged → +attack; more Healer → +heal power. One shared
  `synergyEffect`/`synergyText` pair still feeds both combat and the how-to so they
  can't drift.
- **Snapshot first:** the full 5-type version was copied into `OG FILES/` and committed
  (`990af38`) before any redesign edits, so the original is restorable.
- **Balance:** fair-play (balanced-spend) win rate ~28% across 3 diagnostic samples
  (27/35/23), inside the 25-30% target band. No gold change needed (START_GOLD 126).
- **Tests:** all 6 gating suites updated to the 3-type model and passing (harness, anim,
  flow, live, tuning, stats). Removed the now-impossible rarity-tier loop in the harness
  that had caused an infinite-loop hang mid-redesign.

**Open item (deferred, not yet built):** the **Kiro Crew advice reviewer** — a
persistent AI reviewer in the Kiro Crew environment (not shipped in the game) that
watches the game/code and suggests balance/design changes. Scoped as its own next step.
**Status:** 3-type game redesign complete and deployed; advice reviewer still to do.

---

## Unit separation so troops don't stack (2026-12-19)
**Decision:** Added a light **separation force** to the live battle: any two living
units closer than 18px gently push apart each frame, so the melee scrum spreads into a
readable crowd instead of overlapping into one dot.
**Why:** You sent a screenshot of a test battle where every surviving unit was piled
onto a single spot. Melee range is only 12px, so units converging on the same enemies
had nothing keeping them apart and rendered on top of each other.

- Verified headless: across 77 mid-battle samples the minimum distance between any two
  units stayed ~8px (median ~12px), with zero stacked (<5px) samples — previously they
  collapsed to ~0.
- **Balance:** the spread changed combat outcomes and dropped fair-play win rate to a
  consistent ~13% (confirmed across 4 samples, not variance), so START_GOLD was raised
  126 → 146, restoring ~26% (27/18/32 across 3 samples) in the 25-30% band.
- All 6 gating suites remain green. The off-field-death rule still applies to any unit a
  separation shove pushes off the floor.
**Status:** fixed and deployed.

---

## Battle-view cleanup (2026-12-27) — "skip to battle" feedback

Dominick reported, watching the skip-to-battle mode: it wasn't smooth, there were
"invisible players shooting," he could only see one team instead of all four, units
still overlapped a little, and a deployed troop should appear immediately. Started from
the clean PR #9 baseline (reverted the earlier half-tuned experiments).

**Decision:** Units can no longer walk off the battlefield. On every frame a unit's
position is **clamped back onto the floor** (new `clampToArena`), replacing the old
"walk off the edge and die" rule.
**Why:** That rule was the "invisible shooter" bug — a unit (often a kiting Ranged) would
back off the dim arena edge, fire its last queued arrow from off-screen, then die, so you
saw arrows coming from nowhere. Verified headless: **0 units off-field** across 5 battles
(previously units routinely left the floor).

**Decision:** Stronger anti-overlap. `MIN_SEP` raised 18 → **22px** (about a token
width), separation runs **8 relaxation passes** per frame splitting the full gap, and
melee reach widened 12 → **18px** so melee units don't all pack onto one point.
**Why:** Units shouldn't overlap at all. Headless worst-case closest pair improved; the
steady-state crowd is readable.

**Decision:** Squads **pair off** in the fight. Each squad locks onto one enemy squad and
holds it, preferring an enemy no other squad has claimed, so four teams form roughly two
separate melees instead of all 16 units dogpiling one point in the centre. Arena also
enlarged (ry 0.38 → 0.44, rx 0.40 → 0.42) and AI deploy spread wider on each squad's own
side.
**Why:** The "I can only see one team / it's one blob" complaint: in the old code every
unit chased the single globally-nearest enemy, collapsing all four squads to one spot.

**Decision:** Deploy stays **instant** — the player's first slot is open at t=0 and a
placed troop appears on the field the same frame (confirmed already the case).

**Status (open question / chosen default):** All 5 behavioural suites green; invisible
shooters and off-field deaths fully fixed; overlap and blob **reduced** but a 4-way melee
in a 640×300 box still crowds toward the centre — making four *always-distinct* clusters
needs a focused combat-framing pass (e.g. a front-line layout or fewer simultaneous
combatants), scoped as its own step rather than more tuning. **Not yet deployed** (local
only, on a feature branch); the live link still shows PR #9 until pushed.

---

## Front-line layout — fixing the 4-team blob (2026-12-29)

Dominick asked to fix the long-standing "it's one blob in the centre" problem with a
front-line layout. Prior finding: you can't un-blob a 4-way melee by cranking separation,
range, or arena size — you have to change how squads ENGAGE. So this change leaves all
combat math (targeting, range, damage, abilities) untouched and only changes WHERE units
stand to fight.

**Decision:** The four squads now **pair off against the squad opposite them on the ring**
(slot 0 vs 2, slot 1 vs 3) instead of each chasing the globally nearest enemy. Two fixed
head-on fights instead of a 16-unit dogpile.
**Why:** Deterministic pairing guarantees two separate battles; the old nearest-enemy rule
let everyone collapse onto one point.

**Decision:** Each unit advances to a **formation slot on a front line** — it aims at the
enemy squad's centroid offset back by a standoff distance (Ranged hang back ~70% of range,
melee close to ~50%) and fanned sideways along the line by a stable per-unit lane (~26px
apart), rather than diving at a single enemy unit. Attacking still uses the real nearest
enemy, so combat is unchanged.
**Why:** This makes each team read as a spread-out line that meets its opponent, not a dot.

**Decision:** The two pair-fights are pushed into **opposite halves** of the arena (even
slots fight left, odd slots fight right), with the rally point clamped to the inner 75% of
the floor so neither fight hugs the rim.
**Why:** Keeps the two melees visually distinct instead of both sitting mid-field.

**Verified headless (5 samples each):** the two fights land ~326–363px apart (left fight
x≈135–160, right fight x≈475–505) in a 640-wide arena, **0 units off-field**, all 5
behavioural suites green (including the >70% dominant-squad invariant and the 125-game
player-can-win end-to-end check), auction economy unchanged (~78% units won at 50% cap).
**Status:** done, verified headless, deploying.

---

## Fighters appear immediately — deploy pacing (2026-12-30)

Dominick: "the fighters still don't appear immediately." Cause found: the arena started
nearly empty and filled ONE unit per squad every `deployEvery` (5s), so with 3–6 units a
side it took 15–30s for everyone to be on the field — the opening looked dead.

**Decision:** AI squads now deploy their whole squad in a **fast opening wave** (one unit
every 0.35s) instead of one per 5s, and the AI entry stagger dropped from pi*0.6 to
pi*0.15 so the first fighters show in the first frames.
**Why:** The field should be populated right away. Verified headless (4 squads × 5 units):
4 AI fighters on field by 0.5s, all 15 by ~2s (previously ~25–30s).

**Decision:** Your own deploy slot interval `deployEvery` cut **5s → 1.2s**, so you can
place your squad quickly while the fight is live instead of waiting 5s between each troop.
**Why:** Matches the "deploy immediately" intent without removing manual placement. The
how-to text reads the same constant, so it now says "Every 1.2s".

**Verified:** all 5 behavioural suites green (incl. >70% dominant-squad invariant and the
125-game player-can-win end-to-end check); combat math unchanged.
**Status:** done, verified headless, deploying.

---

## Fighters read as tiny slivers — token size (2026-12-30)

Dominick: "they are all invisible," with a screenshot showing the deployed units as
thin weapon slivers with barely-visible bodies on the large arena.

**Investigation:** Headless render trace proved `drawTopFighter` draws the full body disc
(and shield, weapon, nose) for all three types with no exception, and unit positions are
valid and on-canvas (no NaN, all in view). The draw code is correct — the problem is that
at the old token scale of 0.6 the body disc is only ~6px radius, so on the enlarged
front-line arena the weapon line dominates and the body barely reads: "invisible."

**Decision:** Bump the on-field token scale **0.6 → 0.95** (body disc ~9.5px radius), and
route the HP bar + ground ring + placement ghost off the same `sc` so everything scales
together.
**Why:** Makes each fighter clearly a body-with-weapon token instead of a faint sliver.
Could not reproduce a true "invisible" (zero-draw) state headlessly; this is the safe,
direct fix for legibility. Verified: all behavioural suites green, combat unchanged.
**Status:** done, deploying. (Note: verified via headless draw trace, not live pixels —
browser isn't installed on this host.)

---

## Fight should happen in the CENTRE (2026-12-30)

Dominick: fighters are "stuck in the corner," they should be in the centre of the field
fighting. He also suggested the oval battlefield might be the cause.

**Context / reversal:** The earlier front-line change pushed the two pair-fights into the
left/right thirds (pairBiasX ±9% of width) to keep teams visually separate. On the short
oval that read as units stranded out at the sides/ends — a "corner." The newer, stronger
preference is a centred fight, so this supersedes the left/right split.

**Decision:** Removed the left/right pair-bias. The formation rally point is now the
meeting point between a squad and its enemy **pulled 65% toward the arena centre**, so all
squads converge and fight in the middle of the field. Rally clamp tightened to the inner
60% of the floor so nothing strands near the rim.
**Why:** Directly matches "in the centre of the field fighting."

**On the oval:** kept the map shapes (cosmetic variety) but pulled the spawn ring in
(0.70 → 0.58 of radius) so squads start closer to centre and the oval's short height no
longer leaves top/bottom squads near the narrow ends.

**Verified headless (5 samples):** all four squad centroids land near the arena centre
(~x 310–350, y 130–177; centre is 320,152), 0 units off-field, all 5 behavioural suites
green (incl. player-can-win), combat math unchanged.
**Status:** done, deploying. (Verified via headless geometry trace, not live pixels.)

---

## THE invisible-fighters bug — uninitialized lunge offset (2026-12-31)

Dominick, repeatedly: fighters invisible / slivers / not working, visual is critical.
Root cause finally found by rendering the REAL canvas to a PNG (installed @napi-rs/canvas
in scratch — the mock-ctx test suites only count draw calls and could never catch this).

**The bug:** the live `deployUnit` never initialized the attack-lunge render offset
`u.lx`/`u.ly`. The draw loop computes `px = u.x + u.lx`; with `u.lx` undefined that is
`NaN`, so `drawTopFighter` ran `ctx.translate(NaN,NaN)` and the whole token (body, shield,
ground ring) drew at an invalid coordinate — invisible. A unit only became visible AFTER it
first struck (melee `strikeLive` sets `u.lx` to a real number), which is why some units
showed as weapon slivers and freshly-deployed ones showed nothing. The decay line
`u.lx *= Math.pow(0.02,dt)` kept it NaN forever otherwise. (The OLD renderer initialized
`lx:0, ly:0`; the live deploy path did not.)

**Decision:** Initialize `u.lx = u.ly = 0` in `deployUnit`.
**Why:** One line; every fighter now draws at its real position from the moment it is
placed. Verified by rendering actual frames: full coloured body discs, shields, HP bars
and ground rings, all brawling in the centre.

**Also this pass:** reverted the unstable center-rally/formation movement back to the
simple "advance to nearest enemy, stop at range" (squads meet and brawl centrally with no
jumpy retarget), and tightened render smoothing so the drawn position never lags/strands.

**Tooling note:** headless canvas rendering (@napi-rs/canvas) is the way to actually SEE
the game without a browser on this host — use it to verify visuals, not the mock-ctx tests.
**Status:** fixed, visually verified via rendered PNG, deploying.

---

## NPCs deploy on the player's cadence (2027-01-01)

Dominick: at battle start the NPCs instantly deploy all their troops at once; they should
follow the same deploy rules as the player.

**Cause:** the earlier "fast opening wave" had the AI redeploy every 0.35s and enter at
pi*0.15 — effectively a dump — while the player deploys one troop every `deployEvery`
(1.2s).

**Decision:** AI now uses `s.deployTimer = TUNING.global.deployEvery` after each deploy
(the same 1.2s interval as the player), and the opening stagger is a gentle `0.3 + pi*0.25`
(0.3–1.05s) instead of near-zero. So every squad, player and NPC, puts down one troop per
1.2s.
**Why:** Fair, readable pacing — the field fills gradually for everyone, not an instant
enemy wall.

**Verified:** harness/anim/live suites green. (Couldn't time the cadence in the plain
headless probe — a null ctx takes the instant-resolve path — but the timer values now match
the player's and the live suite exercises the real frame loop.)
**Status:** done, deploying.
