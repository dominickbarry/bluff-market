# OG FILES — original game snapshot

This folder is a frozen copy of **Bluff Market** as it stood before the
"simplify to 3 troop types" redesign. Keep it as the restore point for the
original 5-type game.

- **Snapshot taken:** 2026-11-20
- **From commit:** `1ecef31` (also the live-deployed version at the time)
- **What it is:** the full 5-type auction autobattler — Warrior / Beast / Rogue /
  Archer / Mage, with random stat rolls, elite/legendary tiers, synergies, the
  live drag-and-drop deployment battle, the dev test panel, and all test suites.

## Contents
`index.html` is the entire game (single file). The rest are the test suites,
docs, and helper scripts exactly as they were.

## How to restore
Copy any file back up one level, e.g. the whole game:

```
copy "OG FILES\index.html" index.html
```

Then run `npm test` to confirm the suites pass, and deploy as usual. These files
are a plain copy — they are not wired into the build or the tests in this folder.
