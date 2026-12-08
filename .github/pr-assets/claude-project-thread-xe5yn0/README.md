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
| `lot-arrival` | <img src="./before/lot-arrival.png" width="420"> | <img src="./after/lot-arrival.png" width="420"> |
| `lot-van-rear` | <img src="./before/lot-van-rear.png" width="420"> | <img src="./after/lot-van-rear.png" width="420"> |
| `lot-store-front` | <img src="./before/lot-store-front.png" width="420"> | <img src="./after/lot-store-front.png" width="420"> |
| `lot-store-aisles` | <img src="./before/lot-store-aisles.png" width="420"> | <img src="./after/lot-store-aisles.png" width="420"> |
| `lot-store-item` | <img src="./before/lot-store-item.png" width="420"> | <img src="./after/lot-store-item.png" width="420"> |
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
- Before: `7ca1c5f` · After: `2014905`
- ⚠️ **Software GPU** (SwiftShader). Absolute FPS here is far below real hardware, so the 120 FPS column only checks CPU time per frame; judge by the before → after deltas, and re-run with `--headed` on a machine with a GPU for absolute numbers.

| View | Frame ms median (before → after) | Frame ms p95 | FPS | CPU ms median | Draw calls | Triangles | 120 FPS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `menu` | 214.00 → 216.30 (+1.1%) | 258.30 → 258.40 (+0.0%) | 4.6 → 4.5 (-1.0%) | 1.90 → 2.10 (+10.5%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `spawn` | 216.90 → 201.90 (-6.9%) | 252.40 → 244.30 (-3.2%) | 4.6 → 4.8 (+5.7%) | 1.90 → 1.80 (-5.3%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `spawn-spraying` | 235.50 → 207.00 (-12.1%) | 271.00 → 255.20 (-5.8%) | 4.3 → 4.7 (+8.5%) | 2.20 → 1.80 (-18.2%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `yard-overview` | 246.20 → 218.70 (-11.2%) | 284.00 → 268.90 (-5.3%) | 4.1 → 4.4 (+8.4%) | 2.00 → 2.00 (+0.0%) | 37 → 37 (+0.0%) | 51,840 → 51,840 (+0.0%) | GPU n/a · CPU ✅ |
| `house-closeup-spraying` | 282.40 → 282.50 (+0.0%) | 350.40 → 343.50 (-2.0%) | 3.5 → 3.5 (-0.5%) | 2.10 → 2.20 (+4.8%) | 35 → 35 (+0.0%) | 53,242 → 53,242 (+0.0%) | GPU n/a · CPU ✅ |
| `driveway-spraying` | 301.70 → 266.30 (-11.7%) | 372.60 → 338.10 (-9.3%) | 3.4 → 3.6 (+7.9%) | 2.50 → 2.40 (-4.0%) | 35 → 35 (+0.0%) | 53,242 → 53,242 (+0.0%) | GPU n/a · CPU ✅ |
| `fence-closeup` | 242.10 → 239.50 (-1.1%) | 319.40 → 290.40 (-9.1%) | 4.0 → 4.1 (+1.8%) | 1.80 → 2.10 (+16.7%) | 31 → 31 (+0.0%) | 50,308 → 50,308 (+0.0%) | GPU n/a · CPU ✅ |
| `perimeter-wall` | 198.90 → 203.20 (+2.2%) | 224.70 → 227.50 (+1.2%) | 5.2 → 5.0 (-3.4%) | 1.50 → 1.80 (+20.0%) | 30 → 30 (+0.0%) | 51,504 → 51,504 (+0.0%) | GPU n/a · CPU ✅ |
| `house-corner` | 264.70 → 265.40 (+0.3%) | 308.80 → 303.00 (-1.9%) | 3.8 → 3.9 (+2.8%) | 1.90 → 2.00 (+5.3%) | 37 → 37 (+0.0%) | 51,840 → 51,840 (+0.0%) | GPU n/a · CPU ✅ |
| `house-door-spraying` | 293.90 → 314.60 (+7.0%) | 357.70 → 373.50 (+4.4%) | 3.3 → 3.1 (-5.2%) | 2.00 → 2.10 (+5.0%) | 34 → 34 (+0.0%) | 53,240 → 53,240 (+0.0%) | GPU n/a · CPU ✅ |
| `lot-arrival` | 314.60 → 154.40 (-50.9%) | 385.10 → 195.30 (-49.3%) | 3.2 → 6.3 (+96.3%) | 1.70 → 1.40 (-17.6%) | 34 → 28 (-17.6%) | 53,240 → 57,510 (+8.0%) | GPU n/a · CPU ✅ |
| `lot-van-rear` | 222.50 → 153.50 (-31.0%) | 276.70 → 183.60 (-33.6%) | 4.4 → 6.5 (+48.2%) | 1.70 → 1.30 (-23.5%) | 38 → 29 (-23.7%) | 53,340 → 59,010 (+10.6%) | GPU n/a · CPU ✅ |
| `lot-store-front` | 224.20 → 154.10 (-31.3%) | 271.40 → 188.60 (-30.5%) | 4.4 → 6.4 (+47.3%) | 1.70 → 1.30 (-23.5%) | 38 → 25 (-34.2%) | 53,340 → 58,918 (+10.5%) | GPU n/a · CPU ✅ |
| `lot-store-aisles` | 208.50 → 149.90 (-28.1%) | 245.20 → 169.60 (-30.8%) | 4.8 → 6.8 (+41.2%) | 1.60 → 1.40 (-12.5%) | 32 → 22 (-31.3%) | 53,216 → 57,448 (+8.0%) | GPU n/a · CPU ✅ |
| `lot-store-item` | 186.10 → 152.20 (-18.2%) | 245.40 → 205.30 (-16.3%) | 5.2 → 6.3 (+20.0%) | 1.40 → 1.20 (-14.3%) | 24 → 22 (-8.3%) | 50,324 → 55,948 (+11.2%) | GPU n/a · CPU ✅ |
| `house-stains` | 272.90 → 248.10 (-9.1%) | 332.30 → 326.20 (-1.8%) | 3.6 → 3.9 (+6.6%) | 1.70 → 1.80 (+5.9%) | 37 → 37 (+0.0%) | 53,316 → 53,316 (+0.0%) | GPU n/a · CPU ✅ |
| `driveway-stains` | 232.70 → 233.40 (+0.3%) | 290.50 → 292.60 (+0.7%) | 4.2 → 4.2 (-0.3%) | 1.40 → 1.50 (+7.1%) | 37 → 37 (+0.0%) | 53,316 → 53,316 (+0.0%) | GPU n/a · CPU ✅ |
| `city-street-front` | 146.10 → 151.40 (+3.6%) | 172.10 → 181.50 (+5.5%) | 6.8 → 6.7 (-1.7%) | 1.40 → 1.50 (+7.1%) | 24 → 24 (+0.0%) | 50,054 → 50,054 (+0.0%) | GPU n/a · CPU ✅ |
| `city-neighbors-east` | 224.40 → 222.70 (-0.8%) | 276.80 → 273.00 (-1.4%) | 4.5 → 4.6 (+1.4%) | 1.80 → 1.80 (-0.0%) | 38 → 38 (+0.0%) | 53,090 → 53,090 (+0.0%) | GPU n/a · CPU ✅ |
| `city-skyline` | 182.60 → 202.70 (+11.0%) | 233.50 → 253.00 (+8.4%) | 5.3 → 4.9 (-8.8%) | 1.40 → 1.70 (+21.4%) | 38 → 38 (+0.0%) | 53,340 → 53,340 (+0.0%) | GPU n/a · CPU ✅ |
| `wall-celebration` | 236.00 → 241.80 (+2.5%) | 291.50 → 302.20 (+3.7%) | 4.2 → 4.0 (-3.4%) | 2.00 → 2.10 (+5.0%) | 41 → 41 (+0.0%) | 53,846 → 53,846 (+0.0%) | GPU n/a · CPU ✅ |
| `base-job-board` | 263.50 → 164.20 (-37.7%) | 308.00 → 274.50 (-10.9%) | 3.9 → 5.7 (+47.2%) | 2.00 → 1.90 (-5.0%) | 41 → 31 (-24.4%) | 53,846 → 59,514 (+10.5%) | GPU n/a · CPU ✅ |
| `payday` | 212.40 → 215.20 (+1.3%) | 262.40 → 254.60 (-3.0%) | 4.6 → 4.6 (-0.2%) | 1.60 → 1.90 (+18.7%) | 42 → 42 (+0.0%) | 55,346 → 55,346 (+0.0%) | GPU n/a · CPU ✅ |

<sub>Suggested-risk thresholds: triangles or draw calls +25% ⇒ High, +5% ⇒ Medium. Frame time (software GPU, ±10% noise is normal): +25% ⇒ High, +10% ⇒ Medium.</sub>

### Against the main baseline

- Baseline: `d879b16` recorded 2026-11-24 on MacBook Pro (Mac15,6), Apple M3 Pro: `ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro, Unspecified Version)` (headed), chrome 158.0.8127.37, 1280×720, 3 runs × 3 samples, vsync off.
- This capture ran on `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)` (headless), playwright chromium 158.0.8127.88, 1280×720, not the baseline's setup, so only draw calls and triangles (which don't depend on the machine) are compared. For frame time against the baseline, run `pnpm pr:capture --headed --channel chrome` on the baseline machine.
- main has moved since the baseline (`d879b16` → `7ca1c5f`). A regression that **Before** also shows came from main, not this PR, and only counts as main drift.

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
| `lot-arrival` | _not in baseline_ | | | | | | 🆕 new view |
| `lot-van-rear` | _not in baseline_ | | | | | | 🆕 new view |
| `lot-store-front` | _not in baseline_ | | | | | | 🆕 new view |
| `lot-store-aisles` | _not in baseline_ | | | | | | 🆕 new view |
| `lot-store-item` | _not in baseline_ | | | | | | 🆕 new view |
| `house-stains` | _not in baseline_ | | | | | | 🆕 new view |
| `driveway-stains` | _not in baseline_ | | | | | | 🆕 new view |
| `city-street-front` | _not in baseline_ | | | | | | 🆕 new view |
| `city-neighbors-east` | _not in baseline_ | | | | | | 🆕 new view |
| `city-skyline` | _not in baseline_ | | | | | | 🆕 new view |
| `wall-celebration` | _not in baseline_ | | | | | | 🆕 new view |
| `base-job-board` | _not in baseline_ | | | | | | 🆕 new view |
| `payday` | _not in baseline_ | | | | | | 🆕 new view |

<sub>↔️ `menu`, `spawn`, `spawn-spraying`, `yard-overview`, `house-closeup-spraying`: main (Before) is already this far from the baseline, so it doesn't count against this PR. If main got slower on purpose, refresh the baseline with `pnpm perf:baseline`; if not, it needs a look.</sub>

<!-- suggested-risk: Medium (`lot-arrival` triangles +8.0%; `lot-van-rear` triangles +10.6%; `lot-store-front` triangles +10.5%; `lot-store-aisles` triangles +8.0%; `lot-store-item` triangles +11.2%; `base-job-board` triangles +10.5%) -->
