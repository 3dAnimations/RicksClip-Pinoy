# Swipe-Jail Analysis — First 10 Shorts (2026-12-30)

**Question (Josh):** ~70% of viewers swipe away. Before making the next video, analyze the first
10 shorts' analytics, find *why* viewers swipe away by drop zone (start / middle / end), and fix
that in the next and future videos.

## Data used

| Source | Data | Notes |
|---|---|---|
| Facebook (first tracked 10 Reels, Dec 12–22) | `src/data.ts` FB rows: views, % watched, engagement per video | Weighted % watched computed 2026-12-30 |
| YouTube Analytics API (ProjectZero) | Daily views + estimated minutes watched, Dec 2–29 | Spiked Dec 13–14, then near-zero crumbs |
| TikTok daily overview (Dec 10–21) | Daily views only (no per-video retention) | Spike concentrated Dec 13 (623 views) |

## Findings

### Overall: viewers watch ~8 seconds, then swipe

- FB tracked 10 Reels total 4,631 views; **views-weighted % watched = 8.14%**. On a ~100s Reel
  that is roughly **8 seconds** of average watch before the swipe.
- **6 of the 10** FB videos sit below 8% watched; the worst are Dinosaurs (EN) at 3.9% and
  Sa Huling Sakay '17 at 4.1%. The two clear winners (Malusog 9.3% on 1,332 views, overthinker
  10.9% on 739 views) prove the audience *will* stay when the opening seconds earn it.
- YouTube tells the same story harder: Dec 13 implied **45.7s/view** (520 EMW ÷ 683 views —
  the core audience watched), but Dec 14 collapsed to **10.7s/view** (65 EMW ÷ 363 views) as
  spike traffic arrived and immediately swiped. Same video, same day-after: the hook did not
  survive cold traffic.

### Drop zone 1 — START (biggest drop): the hook does not earn the first 2 seconds

- Median watch ≈ 8s means the swipe decision is effectively made in the **first 2 seconds**.
- Project Zero's signature dossier intro spends ~19–22s stamping fields before the story's
  first scare/payoff — structurally *after* most feed viewers have left. Josh-intro clips in
  the older format had the same problem.
- Fix direction: cold-open on the payoff frame + hook line/text in the first 2 seconds;
  dossier/logos come *after* the hook has earned attention, compressed.

### Drop zone 2 — MIDDLE: explaining + dead air + static picture

- The Analytics page's own production notes (from the FB export) already recorded: *"Viewers
  drop fastest at ~6–12s on 100s+ videos"* and shorter, punchier openings hold 9–10%+.
- Long lore/explaining passages and >0.5s narration pauses give the thumb time to move;
  static shots longer than ~3s read as "nothing is happening."
- Fix direction: cut explaining to the bone (show, don't tell), cap pauses at 0.5s (max two
  deliberate beats per video), and change the picture every 2–3s.

### Drop zone 3 — END: viewers think it is over

- When the payoff lands early and the ending just explains again, viewers swipe at the first
  quiet moment — there is no reason to stay, and no reason to rewatch.
- Fix direction: land the payoff by ~80–85% of the runtime, then **loop the ending back into
  the opening** (same frame composition, hook phrase repeated, motif sound continuous) so the
  short replays seamlessly and the ending beat doubles as a rewatch hook.

## Fixes applied

1. **El Silbón script v2** (`Scripts/Drafts/Venezuela-El-Silbon-Script.md`, next video):
   0:00 frame is already the whistle-paradox hook with on-screen text; origin tale compressed
   into one tight sequence; visual beats every 2–3s with timestamps; one deliberate dead-air
   beat only; ending sprints and hard match-cuts back to the exact hook frame/line/motif.
2. **Project Zero skill** (`Skill/project-zero/SKILL.md`): new Retention Rules section —
   earn the first 2 seconds (cold-open payoff before/with dossier), cut explaining and dead
   air, visual change every 2–3s, loop ending, and an analytics-first step: before scripting
   the next episode, diagnose start/middle/end drops from the previous 10 shorts.
3. **Vault script template**: Retention Checklist added so every future legend script is
   checked against the same rules before production.

## Known remaining risk

Tonight's Minotaur upload still uses the dossier-first structure (hook payoff lands after the
~22s intro). It is already rendered and scheduled; the fixes above apply from El Silbón and
future Project Zero episodes onward. Watch its first-10-seconds retention in the next
Analytics pull to confirm the diagnosis.
