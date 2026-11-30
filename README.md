# Core — core strength trainer

A phone web app (PWA) that tests your core strength and guides you through a progressive training plan.
Plain HTML/CSS/JavaScript, no dependencies, works offline, data stays on your device.

## Run it

```powershell
node serve.mjs
```

Open http://localhost:5173. To try it on your phone, connect to the same Wi-Fi and open the
"On your phone" address the server prints. (Installing to the home screen and offline mode need
HTTPS, so for daily use host it, for example on GitHub Pages.)

## How it works

1. **Core test first.** Five max holds timed with a stopwatch: plank, side plank left and right,
   hollow hold, superman hold. The results give a score (1–5) and a level (Beginner,
   Intermediate, Advanced) and flag a left/right imbalance.
2. **Retest rule.** If you have not trained (or tested) for more than 30 days, the app
   requires a new test before you can continue (`BREAK_DAYS` in `js/logic.js`).
3. **Plan.** You choose your sport (up to 2), session length (10/15/20/30 min), sessions per
   week (2–6) and plan length (4/6/8 weeks). Every session has a warm-up and a circuit.
4. **Sport focus.** Each sport (`js/sports.js`) weighs the six core functions — anti-extension,
   anti-rotation, lateral, rotation, flexion, back & glutes — and lists the exercises that suit it
   best. Heavier-weighted functions get more slots in each session; sport-specific exercises are
   picked first. Changing only your sport keeps your plan progress.
5. **Progression.** Work intervals grow and rests shrink each week. From halfway through, one
   exercise per session moves up a level. Hold exercises (planks, side planks, hollow,
   superman) are timed from *your own* test results, per side.
6. **Feedback.** After each session you rate it "too easy / just right / too hard", which
   nudges the intensity of the next sessions (75%–130%).
7. **Progress.** Week streak, sessions, minutes, test history with changes, session log.
8. **Exercise pictures** (`js/figures.js`). Every exercise is drawn as SVG from a few joint
   positions: shaded athlete on a mat, side view (front view for side planks and the Russian
   twist). Moving exercises are animated between keyframes, holds "breathe". Ten exercises have
   do/don't pictures with an alignment line, every exercise page highlights the muscles worked,
   and Settings lets you choose the athlete's skin tone, hair and shirt.

## Files

| File | What |
|---|---|
| `index.html`, `css/styles.css` | Page shell and styling |
| `js/app.js` | Router and the Today, Plan, Exercises, Progress and Settings screens |
| `js/test.js` | Core test flow |
| `js/workout.js` | Guided workout player |
| `js/logic.js` | Test scoring, retest rule, plan and session generation, stats |
| `js/exercises.js` | Exercise library |
| `js/sports.js` | Sports and their core focus |
| `js/figures.js` | Exercise illustrations (SVG) |
| `js/store.js` | Saving data in localStorage, backup and restore |
| `js/cues.js` | Beeps, vibration, keeping the screen awake |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and installing to the home screen |

When you add or rename files, add them to `FILES` in `sw.js` and bump `CACHE`.

*General exercise guidance, not medical advice.*
