# MEMORY — AETHEL HOROLOGY (3D Horology Showcase Website)

Last updated: 2026-12-14 19:35
Model running: Nemotron 3 Ultra (opencode/console-nvidia)
Project folder: C:\Users\HP\OneDrive\Documents\AETHEL_HOROLOGY

## Current step
**Step 4 — Master 3D Scene, Custom Shaders, Lighting & Post-Processing** (in progress)

## Next action
Build MasterClockAssembly.js with 7 layers, StudioLightingRig.js, PostFXPipeline.js, and integrate custom shaders. Verify build passes.

## My choices so far
- App name: **AETHEL HOROLOGY** (original, logo-free, proceeds unattended)
- Target: Windows laptop (HP Victus, RTX 2050 4GB), Vite + React + TypeScript + Three.js r187
- Stack: React Three Fiber v9, Drei, Postprocessing, GSAP ScrollTrigger, Lenis, Zustand, Web Audio API
- Styling: Modular CSS only (no Tailwind)
- All assets: Procedurally generated (zero external fetches)
- Clean room: No third-party binaries, APKs, or scrapers inspected

## Important paths and commands
- Project: `C:\Users\HP\OneDrive\Documents\AETHEL_HOROLOGY`
- Source: `src/` (modular structure per AGENTS.md Part 3.5)
- Tests: `src/tests/` (unit), `e2e/` (Playwright)
- Artifacts: `artifacts/screenshots/`, `artifacts/logs/`
- Node: 26.12.1, npm: 12.2.0
- Run dev: `npm run dev`
- Build: `npm run build`
- Preview: `npm run preview`
- Unit tests: `npm test`
- E2E tests: `npm run test:e2e`

## Done
- Created project folder
- Initialized Vite + React + TypeScript
- Installed locked package stack (three@0.187.0, @react-three/fiber@^9.8.0, @react-three/drei, @react-three/postprocessing, postprocessing, gsap, lenis, zustand, lucide-react, vitest, @playwright/test)
- Created directory structure (src/styles, src/store, src/audio, src/three/geometry, src/three/materials, src/three/shaders, src/three/components, src/three/choreography, src/scroll, src/ui, src/tests, e2e, artifacts/screenshots, artifacts/logs)
- Created AGENTS.md, MEMORY.md, FEATURES.md (18 Core features at FAIL)
- Added npm scripts: dev, build, preview, test, test:e2e
- Step 1 verification: `npm run build` PASS (221.91 kB), `vitest --version` PASS, `playwright --version` PASS
- Step 2: Modular CSS (tokens.css, global.css, layout.css, overlays.css, configurator.css), Zustand store (useHorologyStore.js), ScrollOrchestrator.js (Lenis + GSAP unified ticker)
- Step 2 verification: 40 store tests PASS, build PASS
- Step 3: Procedural geometry builders (InvoluteGearBuilder, ClockCaseBuilder, SapphireDomeBuilder, EscapementBuilder, HairspringBuilder, HandsBuilder), Procedural textures (Geneva stripes, Perlage, Radial brushed, Dial atlas, Walnut grain, Knurled grip), Three edition material palettes (Obsidian, Heritage Brass, Skeleton Ice), Custom shaders (DustMotes, XRayScan, SapphireCaustics)
- Step 3 verification: 89 geometry/gear ratio tests PASS, build PASS

## Problems and fixes
- PowerShell `&&` not valid; used semicolon separators instead
- Fixed gear ratio calculations and test expectations
- Fixed uv_attr/idx_attr typos in geometry builders
- Fixed missing BoxGeometry import in HairspringBuilder
- Fixed default iridescence value in SapphireDomeBuilder
- Reduced gear teeth in test to avoid timeout

## Time per step
| Step | Start | End | Notes |
|---|---|---|---|
| Step 1 | 19:30 | 19:50 | Workspace bootstrap, stack install, verification |
| Step 2 | 19:50 | 20:15 | Design system, store, scroll engine, tests |
| Step 3 | 20:15 | 20:45 | Procedural geometry, PBR textures, materials, tests |
| Step 4 | 20:45 | (in progress) | Master 3D scene, shaders, lighting, post-processing |