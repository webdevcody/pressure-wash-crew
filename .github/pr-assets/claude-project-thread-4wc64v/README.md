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
| `wall-celebration` | <img src="./before/wall-celebration.png" width="420"> | <img src="./after/wall-celebration.png" width="420"> |
| `base-job-board` | <img src="./before/base-job-board.png" width="420"> | <img src="./after/base-job-board.png" width="420"> |
| `payday` | <img src="./before/payday.png" width="420"> | <img src="./after/payday.png" width="420"> |

## Video walkthrough

![walkthrough](./after/walkthrough.gif)
Full video (after): [walkthrough.mp4](./after/walkthrough.mp4)

## Metrics

Target: **120 FPS = 8.33 ms/frame**. Frame time is the interval between frames with vsync off (real throughput); CPU is time spent in requestAnimationFrame callbacks (game logic + three.js draw submission); draw calls and triangles cover every pass, including the shadow map.

- Renderer: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)` (headless), playwright chromium 158.0.8127.88, 1280×720, 4s × 1 sample(s) per view
- Before: `2e009c6` · After: `b5c527c + uncommitted changes`
- ⚠️ **Software GPU** (SwiftShader). Absolute FPS here is far below real hardware, so the 120 FPS column only checks CPU time per frame; judge by the before → after deltas, and re-run with `--headed` on a machine with a GPU for absolute numbers.

| View | Frame ms median (before → after) | Frame ms p95 | FPS | CPU ms median | Draw calls | Triangles | 120 FPS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `menu` | 201.20 → 170.90 (-15.1%) | 235.50 → 217.80 (-7.5%) | 5.1 → 5.7 (+11.4%) | 2.00 → 1.60 (-20.0%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `spawn` | 167.80 → 189.20 (+12.8%) | 228.70 → 231.30 (+1.1%) | 5.6 → 5.2 (-5.5%) | 1.60 → 1.80 (+12.5%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `spawn-spraying` | 178.80 → 189.20 (+5.8%) | 226.00 → 251.10 (+11.1%) | 5.4 → 5.1 (-4.5%) | 1.90 → 2.00 (+5.3%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `yard-overview` | 181.90 → 186.80 (+2.7%) | 250.60 → 253.00 (+1.0%) | 5.3 → 5.1 (-4.3%) | 1.40 → 1.70 (+21.4%) | 37 → 37 (+0.0%) | 51,840 → 51,840 (+0.0%) | GPU n/a · CPU ✅ |
| `house-closeup-spraying` | 244.60 → 238.80 (-2.4%) | 294.70 → 313.50 (+6.4%) | 4.0 → 4.1 (+1.5%) | 1.90 → 1.80 (-5.3%) | 35 → 35 (+0.0%) | 53,242 → 53,242 (+0.0%) | GPU n/a · CPU ✅ |
| `driveway-spraying` | 238.50 → 219.30 (-8.1%) | 300.60 → 272.90 (-9.2%) | 4.1 → 4.5 (+9.5%) | 2.20 → 2.10 (-4.5%) | 35 → 35 (+0.0%) | 53,242 → 53,242 (+0.0%) | GPU n/a · CPU ✅ |
| `fence-closeup` | 204.00 → 200.70 (-1.6%) | 276.50 → 243.30 (-12.0%) | 4.8 → 4.9 (+3.2%) | 1.50 → 1.60 (+6.7%) | 31 → 31 (+0.0%) | 50,308 → 50,308 (+0.0%) | GPU n/a · CPU ✅ |
| `perimeter-wall` | 176.70 → 162.00 (-8.3%) | 232.50 → 277.70 (+19.4%) | 5.7 → 5.7 (-0.8%) | 1.40 → 1.50 (+7.1%) | 30 → 30 (+0.0%) | 51,504 → 51,504 (+0.0%) | GPU n/a · CPU ✅ |
| `house-corner` | 244.50 → 203.70 (-16.7%) | 275.20 → 288.80 (+4.9%) | 4.2 → 4.7 (+12.4%) | 1.70 → 1.50 (-11.8%) | 37 → 37 (+0.0%) | 51,840 → 51,840 (+0.0%) | GPU n/a · CPU ✅ |
| `house-door-spraying` | 247.30 → 262.00 (+5.9%) | 319.50 → 335.50 (+5.0%) | 3.9 → 3.8 (-4.5%) | 1.90 → 1.90 (-0.0%) | 34 → 34 (+0.0%) | 53,240 → 53,240 (+0.0%) | GPU n/a · CPU ✅ |
| `house-stains` | 226.20 → 211.00 (-6.7%) | 290.00 → 261.20 (-9.9%) | 4.3 → 4.6 (+7.9%) | 1.50 → 1.60 (+6.7%) | 37 → 37 (+0.0%) | 53,316 → 53,316 (+0.0%) | GPU n/a · CPU ✅ |
| `driveway-stains` | 196.20 → 202.00 (+3.0%) | 245.80 → 252.00 (+2.5%) | 5.0 → 4.8 (-2.7%) | 1.40 → 1.50 (+7.1%) | 37 → 37 (+0.0%) | 53,316 → 53,316 (+0.0%) | GPU n/a · CPU ✅ |
| `city-street-front` | 124.00 → 115.70 (-6.7%) | 151.80 → 156.00 (+2.8%) | 8.2 → 8.1 (-0.9%) | 1.20 → 1.20 (+0.0%) | 24 → 24 (+0.0%) | 50,054 → 50,054 (+0.0%) | GPU n/a · CPU ✅ |
| `city-neighbors-east` | 164.40 → 171.70 (+4.4%) | 223.50 → 222.20 (-0.6%) | 5.9 → 5.5 (-6.0%) | 1.20 → 1.40 (+16.7%) | 38 → 38 (+0.0%) | 53,090 → 53,090 (+0.0%) | GPU n/a · CPU ✅ |
| `city-skyline` | 157.90 → 163.30 (+3.4%) | 194.20 → 232.30 (+19.6%) | 6.3 → 5.9 (-6.4%) | 1.20 → 1.40 (+16.7%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `wall-celebration` | 197.40 → 224.10 (+13.5%) | 277.10 → 280.90 (+1.4%) | 4.8 → 4.5 (-6.6%) | 1.70 → 1.80 (+5.9%) | 41 → 41 (+0.0%) | 53,846 → 53,846 (+0.0%) | GPU n/a · CPU ✅ |
| `base-job-board` | 200.60 → 199.00 (-0.8%) | 249.40 → 241.10 (-3.3%) | 4.9 → 5.0 (+0.8%) | 1.50 → 1.50 (+0.0%) | 41 → 41 (+0.0%) | 53,846 → 53,846 (+0.0%) | GPU n/a · CPU ✅ |
| `payday` | 197.20 → 181.70 (-7.9%) | 238.60 → 233.50 (-2.1%) | 5.1 → 5.5 (+7.4%) | 1.40 → 1.50 (+7.1%) | 40 → 41 (+2.5%) | 53,844 → 55,344 (+2.8%) | GPU n/a · CPU ✅ |

<sub>Suggested-risk thresholds: triangles or draw calls +25% ⇒ High, +5% ⇒ Medium. Frame time (software GPU, ±10% noise is normal): +25% ⇒ High, +10% ⇒ Medium.</sub>

### Against the main baseline

- Baseline: `d879b16` recorded 2026-11-24 on MacBook Pro (Mac15,6), Apple M3 Pro: `ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro, Unspecified Version)` (headed), chrome 158.0.8127.37, 1280×720, 3 runs × 3 samples, vsync off.
- This capture ran on `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)` (headless), playwright chromium 158.0.8127.88, 1280×720, not the baseline's setup, so only draw calls and triangles (which don't depend on the machine) are compared. For frame time against the baseline, run `pnpm pr:capture --headed --channel chrome` on the baseline machine.
- main has moved since the baseline (`d879b16` → `2e009c6`). A regression that **Before** also shows came from main, not this PR, and only counts as main drift.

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
| `wall-celebration` | _not in baseline_ | | | | | | 🆕 new view |
| `base-job-board` | _not in baseline_ | | | | | | 🆕 new view |
| `payday` | _not in baseline_ | | | | | | 🆕 new view |

<sub>↔️ `menu`, `spawn`, `spawn-spraying`, `yard-overview`, `house-closeup-spraying`: main (Before) is already this far from the baseline, so it doesn't count against this PR. If main got slower on purpose, refresh the baseline with `pnpm perf:baseline`; if not, it needs a look.</sub>

<!-- suggested-risk: Low -->
