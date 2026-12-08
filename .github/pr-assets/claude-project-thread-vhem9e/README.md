## Screenshots

| View | Before | After |
| --- | --- | --- |
| `menu` | <img src="./before/menu.png" width="420"> | <img src="./after/menu.png" width="420"> |
| `spawn` | <img src="./before/spawn.png" width="420"> | <img src="./after/spawn.png" width="420"> |
| `spawn-spraying` | <img src="./before/spawn-spraying.png" width="420"> | <img src="./after/spawn-spraying.png" width="420"> |
| `yard-overview` | <img src="./before/yard-overview.png" width="420"> | <img src="./after/yard-overview.png" width="420"> |
| `house-closeup-spraying` | <img src="./before/house-closeup-spraying.png" width="420"> | <img src="./after/house-closeup-spraying.png" width="420"> |
| `driveway-spraying` | <img src="./before/driveway-spraying.png" width="420"> | <img src="./after/driveway-spraying.png" width="420"> |
| `fence-closeup` | <img src="./before/fence-closeup.png" width="420"> | <img src="./after/fence-closeup.png" width="420"> |
| `perimeter-wall` | <img src="./before/perimeter-wall.png" width="420"> | <img src="./after/perimeter-wall.png" width="420"> |
| `house-corner` | <img src="./before/house-corner.png" width="420"> | <img src="./after/house-corner.png" width="420"> |
| `house-door-spraying` | <img src="./before/house-door-spraying.png" width="420"> | <img src="./after/house-door-spraying.png" width="420"> |
| `house-stains` | <img src="./before/house-stains.png" width="420"> | <img src="./after/house-stains.png" width="420"> |
| `driveway-stains` | <img src="./before/driveway-stains.png" width="420"> | <img src="./after/driveway-stains.png" width="420"> |
| `city-street-front` | <img src="./before/city-street-front.png" width="420"> | <img src="./after/city-street-front.png" width="420"> |
| `city-neighbors-east` | <img src="./before/city-neighbors-east.png" width="420"> | <img src="./after/city-neighbors-east.png" width="420"> |
| `city-skyline` | <img src="./before/city-skyline.png" width="420"> | <img src="./after/city-skyline.png" width="420"> |
| `cash-popups` | <img src="./before/cash-popups.png" width="420"> | <img src="./after/cash-popups.png" width="420"> |
| `wall-celebration` | <img src="./before/wall-celebration.png" width="420"> | <img src="./after/wall-celebration.png" width="420"> |
| `base-job-board` | <img src="./before/base-job-board.png" width="420"> | <img src="./after/base-job-board.png" width="420"> |
| `payday` | <img src="./before/payday.png" width="420"> | <img src="./after/payday.png" width="420"> |

## Video walkthrough

![walkthrough](./after/walkthrough.gif)
Full video (after): [walkthrough.mp4](./after/walkthrough.mp4)

## Metrics

Target: **120 FPS = 8.33 ms/frame**. Frame time is the interval between frames with vsync off (real throughput); CPU is time spent in requestAnimationFrame callbacks (game logic + three.js draw submission); draw calls and triangles cover every pass, including the shadow map.

- Renderer: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)` (headless), playwright chromium 158.0.8127.88, 1280×720, 4s × 1 sample(s) per view
- Before: `b5c527c` · After: `c9ae65f`
- ⚠️ **Software GPU** (SwiftShader). Absolute FPS here is far below real hardware, so the 120 FPS column only checks CPU time per frame; judge by the before → after deltas, and re-run with `--headed` on a machine with a GPU for absolute numbers.

| View | Frame ms median (before → after) | Frame ms p95 | FPS | CPU ms median | Draw calls | Triangles | 120 FPS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `menu` | 186.70 → 196.60 (+5.3%) | 222.60 → 241.20 (+8.4%) | 5.3 → 5.1 (-4.8%) | 1.80 → 1.90 (+5.6%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `spawn` | 187.50 → 188.30 (+0.4%) | 225.30 → 240.80 (+6.9%) | 5.2 → 5.0 (-3.1%) | 1.70 → 1.90 (+11.8%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `spawn-spraying` | 190.10 → 190.50 (+0.2%) | 240.00 → 241.80 (+0.8%) | 5.3 → 5.1 (-3.2%) | 2.00 → 1.90 (-5.0%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `yard-overview` | 198.20 → 218.40 (+10.2%) | 241.20 → 290.80 (+20.6%) | 4.9 → 4.4 (-10.2%) | 1.60 → 2.10 (+31.2%) | 37 → 37 (+0.0%) | 51,840 → 51,840 (+0.0%) | GPU n/a · CPU ✅ |
| `house-closeup-spraying` | 265.10 → 267.30 (+0.8%) | 310.80 → 375.50 (+20.8%) | 3.8 → 3.6 (-3.5%) | 2.10 → 2.20 (+4.8%) | 35 → 35 (+0.0%) | 53,242 → 53,242 (+0.0%) | GPU n/a · CPU ✅ |
| `driveway-spraying` | 230.90 → 249.80 (+8.2%) | 284.10 → 294.90 (+3.8%) | 4.2 → 4.0 (-4.1%) | 2.10 → 2.70 (+28.6%) | 35 → 35 (+0.0%) | 53,242 → 53,242 (+0.0%) | GPU n/a · CPU ✅ |
| `fence-closeup` | 216.50 → 235.90 (+9.0%) | 255.40 → 334.90 (+31.1%) | 4.6 → 4.0 (-12.1%) | 1.70 → 1.90 (+11.8%) | 31 → 31 (+0.0%) | 50,308 → 50,308 (+0.0%) | GPU n/a · CPU ✅ |
| `perimeter-wall` | 170.20 → 175.40 (+3.1%) | 207.20 → 219.60 (+6.0%) | 5.9 → 5.6 (-4.4%) | 1.50 → 1.60 (+6.7%) | 30 → 30 (+0.0%) | 51,504 → 51,504 (+0.0%) | GPU n/a · CPU ✅ |
| `house-corner` | 205.30 → 211.70 (+3.1%) | 259.80 → 276.40 (+6.4%) | 4.8 → 4.5 (-5.0%) | 1.60 → 1.70 (+6.3%) | 37 → 37 (+0.0%) | 51,840 → 51,840 (+0.0%) | GPU n/a · CPU ✅ |
| `house-door-spraying` | 263.20 → 282.70 (+7.4%) | 309.00 → 361.00 (+16.8%) | 3.8 → 3.5 (-7.2%) | 1.90 → 2.10 (+10.5%) | 34 → 34 (+0.0%) | 53,240 → 53,240 (+0.0%) | GPU n/a · CPU ✅ |
| `house-stains` | 224.70 → 248.90 (+10.8%) | 288.00 → 288.80 (+0.3%) | 4.3 → 4.1 (-6.2%) | 1.70 → 1.90 (+11.8%) | 37 → 37 (+0.0%) | 53,316 → 53,316 (+0.0%) | GPU n/a · CPU ✅ |
| `driveway-stains` | 221.90 → 240.80 (+8.5%) | 267.60 → 291.20 (+8.8%) | 4.5 → 4.2 (-7.4%) | 1.80 → 1.80 (+0.0%) | 37 → 37 (+0.0%) | 53,316 → 53,316 (+0.0%) | GPU n/a · CPU ✅ |
| `city-street-front` | 125.60 → 128.40 (+2.2%) | 151.60 → 164.10 (+8.2%) | 7.9 → 7.7 (-3.2%) | 1.30 → 1.40 (+7.7%) | 24 → 24 (+0.0%) | 50,054 → 50,054 (+0.0%) | GPU n/a · CPU ✅ |
| `city-neighbors-east` | 178.10 → 211.40 (+18.7%) | 213.20 → 243.30 (+14.1%) | 5.6 → 4.7 (-15.3%) | 1.40 → 1.70 (+21.4%) | 38 → 38 (+0.0%) | 53,090 → 53,090 (+0.0%) | GPU n/a · CPU ✅ |
| `city-skyline` | 171.30 → 191.20 (+11.6%) | 222.10 → 237.90 (+7.1%) | 5.6 → 5.2 (-8.1%) | 1.40 → 1.60 (+14.3%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `cash-popups` | 287.60 → 293.10 (+1.9%) | 338.10 → 348.40 (+3.0%) | 3.4 → 3.4 (-2.7%) | 1.70 → 2.50 (+47.1%) | 34 → 35 (+2.9%) | 53,240 → 53,240 (+0.0%) | GPU n/a · CPU ✅ |
| `wall-celebration` | 219.90 → 236.30 (+7.5%) | 270.80 → 294.30 (+8.7%) | 4.5 → 4.2 (-7.7%) | 1.80 → 2.20 (+22.2%) | 41 → 41 (+0.0%) | 53,846 → 53,846 (+0.0%) | GPU n/a · CPU ✅ |
| `base-job-board` | 219.80 → 223.80 (+1.8%) | 265.70 → 290.50 (+9.3%) | 4.5 → 4.4 (-1.9%) | 1.60 → 1.70 (+6.2%) | 41 → 41 (+0.0%) | 53,846 → 53,846 (+0.0%) | GPU n/a · CPU ✅ |
| `payday` | 184.00 → 192.60 (+4.7%) | 217.30 → 237.40 (+9.2%) | 5.4 → 5.1 (-4.6%) | 1.60 → 1.70 (+6.3%) | 41 → 41 (+0.0%) | 55,344 → 55,344 (+0.0%) | GPU n/a · CPU ✅ |

<sub>Suggested-risk thresholds: triangles or draw calls +25% ⇒ High, +5% ⇒ Medium. Frame time (software GPU, ±10% noise is normal): +25% ⇒ High, +10% ⇒ Medium.</sub>

### Against the main baseline

- Baseline: `d879b16` recorded 2026-11-24 on MacBook Pro (Mac15,6), Apple M3 Pro: `ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro, Unspecified Version)` (headed), chrome 158.0.8127.37, 1280×720, 3 runs × 3 samples, vsync off.
- This capture ran on `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)` (headless), playwright chromium 158.0.8127.88, 1280×720, not the baseline's setup, so only draw calls and triangles (which don't depend on the machine) are compared. For frame time against the baseline, run `pnpm pr:capture --headed --channel chrome` on the baseline machine.
- main has moved since the baseline (`d879b16` → `b5c527c`). A regression that **Before** also shows came from main, not this PR, and only counts as main drift.

| View | FPS (baseline → after) | Frame ms mean | Frame ms p95 | CPU ms mean | Draw calls | Triangles | vs baseline |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `menu` | _n/a_ | _n/a_ | _n/a_ | _n/a_ | 29 → 38 (+31.0%) | 25,516 → 53,340 (+109.0%) | ↔️ main drift: triangles +109.0%, draw calls +31.0% |
| `spawn` | _n/a_ | _n/a_ | _n/a_ | _n/a_ | 29 → 38 (+31.0%) | 25,516 → 53,340 (+109.0%) | ↔️ main drift: triangles +109.0%, draw calls +31.0% |
| `spawn-spraying` | _n/a_ | _n/a_ | _n/a_ | _n/a_ | 29 → 38 (+31.0%) | 25,516 → 53,340 (+109.0%) | ↔️ main drift: triangles +109.0%, draw calls +31.0% |
| `yard-overview` | _n/a_ | _n/a_ | _n/a_ | _n/a_ | 29 → 37 (+27.6%) | 25,516 → 51,840 (+103.2%) | ↔️ main drift: triangles +103.2%, draw calls +27.6% |
| `house-closeup-spraying` | _n/a_ | _n/a_ | _n/a_ | _n/a_ | 25 → 35 (+40.0%) | 25,478 → 53,242 (+109.0%) | ↔️ main drift: triangles +109.0%, draw calls +40.0% |
| `driveway-spraying` | _not in baseline_ | | | | | | 🆕 new view |
| `fence-closeup` | _not in baseline_ | | | | | | 🆕 new view |
| `perimeter-wall` | _not in baseline_ | | | | | | 🆕 new view |
| `house-corner` | _not in baseline_ | | | | | | 🆕 new view |
| `house-door-spraying` | _not in baseline_ | | | | | | 🆕 new view |
| `house-stains` | _not in baseline_ | | | | | | 🆕 new view |
| `driveway-stains` | _not in baseline_ | | | | | | 🆕 new view |
| `city-street-front` | _not in baseline_ | | | | | | 🆕 new view |
| `city-neighbors-east` | _not in baseline_ | | | | | | 🆕 new view |
| `city-skyline` | _not in baseline_ | | | | | | 🆕 new view |
| `cash-popups` | _not in baseline_ | | | | | | 🆕 new view |
| `wall-celebration` | _not in baseline_ | | | | | | 🆕 new view |
| `base-job-board` | _not in baseline_ | | | | | | 🆕 new view |
| `payday` | _not in baseline_ | | | | | | 🆕 new view |

<sub>↔️ `menu`, `spawn`, `spawn-spraying`, `yard-overview`, `house-closeup-spraying`: main (Before) is already this far from the baseline, so it doesn't count against this PR. If main got slower on purpose, refresh the baseline with `pnpm perf:baseline`; if not, it needs a look.</sub>

<!-- suggested-risk: Medium (`yard-overview` frame time +22.99 ms (+11.4%); `fence-closeup` frame time +29.91 ms (+13.7%); `city-neighbors-east` frame time +32.50 ms (+18.1%)) -->
