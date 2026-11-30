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
3. **Plan.** You choose session length (10/15/20/30 min), sessions per week (2–6) and plan
   length (4/6/8 weeks). Every session has a warm-up and a circuit that covers anti-extension,
   anti-rotation, lateral, flexion and back/glutes.
4. **Progression.** Work intervals grow and rests shrink each week. From halfway through, one
   exercise per session moves up a level. Hold exercises (planks, side planks, hollow,
   superman) are timed from *your own* test results, per side.
5. **Feedback.** After each session you rate it "too easy / just right / too hard", which
   nudges the intensity of the next sessions (75%–130%).
6. **Progress.** Week streak, sessions, minutes, test history with changes, session log.

## Files

| File | What |
|---|---|
| `index.html`, `css/styles.css` | Page shell and styling |
| `js/app.js` | Router and the Today, Plan, Exercises, Progress and Settings screens |
| `js/test.js` | Core test flow |
| `js/workout.js` | Guided workout player |
| `js/logic.js` | Test scoring, retest rule, plan and session generation, stats |
| `js/exercises.js` | Exercise library |
| `js/store.js` | Saving data in localStorage, backup and restore |
| `js/cues.js` | Beeps, vibration, keeping the screen awake |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and installing to the home screen |

When you add or rename files, add them to `FILES` in `sw.js` and bump `CACHE`.

*General exercise guidance, not medical advice.*
