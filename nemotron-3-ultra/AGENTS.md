# AETHEL HOROLOGY — Build Brief (verbatim session rules)

Build a photorealistic, award-caliber 3D horology and mechanical time-clock showcase website ("AETHEL HOROLOGY — Sculptural Mechanical Timepieces") using Vite, React, Three.js (r187), React Three Fiber v9, Drei, Postprocessing, GSAP ScrollTrigger, Lenis, Zustand, and Web Audio API.

Environment target: Windows laptop (HP Victus class hardware, NVIDIA GeForce RTX 2050 4 GB GPU), running locally in a desktop browser.

PART 1. RULES (apply for the entire session)
1. Before every step, announce it: "Engine: <model or tool name>. Task: <what this step does, in plain English>."
2. Whenever you download or install anything, write it in **bold**: what it is, where it came from, and how many files or how much was downloaded.
3. Whenever there is an error, build failure, WebGL warning, or visual glitch, write it in **bold**, explain it in plain English, then fix it yourself.
4. Keep a running count at the end of every step: files created/modified, dependencies installed, and background processes running (always terminate stray dev servers when done).
5. After every step, run a concrete verification command or automated test and print PASS or FAIL with proof.
6. Do everything yourself. Only pause to ask me a decision if genuinely blocked. Whenever you ask, present numbered options and mark the recommended option with a one-line reason.
7. Never ask me to paste an API key or password into chat, never print a secret, and never print .env contents.
8. Record the start and end time of every step.
9. If you hit a usage limit, get stuck after 3 retries on the same error, or need a restart: update MEMORY.md first, then stop and tell me in **bold** step-by-step instructions plus the exact resume line to type when I return.
10. Conflict precedence (highest wins):
    (a) Zero console/WebGL runtime errors and 60 FPS stability inside a 4 GB VRAM budget beat raw polygon count or excessive post-processing passes.
    (b) Procedural CAD geometry and local procedural textures/lightformers beat external CDN URLs (zero broken remote .glb or .hdr links).
    (c) Verified automated visual and functional tests beat claimed completion.

PART 2. MEMORY FILES (persistent cross-session handoff)
- If AGENTS.md and MEMORY.md already exist in this project folder, do not overwrite them. Read both immediately and resume from "Next action" in MEMORY.md.
- Otherwise, create them right now:
  - AGENTS.md: save Part 1 Rules, Part 3 Technical Boundaries, and the directory contract verbatim. (If running inside Claude Code, also create CLAUDE.md containing only "@AGENTS.md".)
  - MEMORY.md: track state under these exact headings:
    Current step
    Next action
    My choices so far
    Important paths and commands
    Done
    Problems and fixes
    Time per step
- Update MEMORY.md after every completed step and before stopping for any reason.

PART 3. STACK, 3D RENDERING HYGIENE & ARCHITECTURE LOCK
1. Locked Package Stack (Windows / Node LTS compatible):
   - Core: vite, react, react-dom, three@0.187.0
   - 3D Ecosystem: @react-three/fiber@^9.8.0, @react-three/drei, @react-three/postprocessing, postprocessing
   - Motion & Scroll: gsap (with ScrollTrigger), lenis
   - State & UI: zustand, lucide-react
   - Verification: vitest, @playwright/test
   - Styling: Standard modular CSS files ONLY (src/styles/tokens.css, global.css, layout.css, overlays.css, configurator.css). Do NOT install Tailwind CSS.

2. Critical Three.js r187 Compatibility Rules (DO NOT VIOLATE):
   - Use R3F's standard WebGLRenderer pipeline (<Canvas gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}>).
   - NEVER mix WebGPURenderer with @react-three/postprocessing, EffectComposer, or custom GLSL ShaderMaterial — they are incompatible and will crash at runtime.
   - NEVER use deprecated THREE.Clock; use R3F's useFrame((state, delta) => ...) with clamped delta (Math.min(delta, 0.05)) or THREE.Timer.
   - Use PCFShadowMap (not removed PCFSoftShadowMap variants) with a single key-light shadow map capped at 1024x1024.
   - Cap device pixel ratio to dpr={[1, 2]} on desktop and [1, 1.5] on mobile/low-VRAM mode.

3. Context-Window & Artifact Hygiene:
   - Save all Playwright screenshots, WebGL performance logs, and visual audit reports under artifacts/ (e.g., artifacts/screenshots/, artifacts/logs/).
   - NEVER dump base64 images or massive console logs into chat. Inspect files concisely and report structured summaries.

4. Zero-External-Asset Rule:
   - Generate ALL 3D clock geometry procedurally in TypeScript/JavaScript using Three.js geometry builders (ExtrudeGeometry, LatheGeometry, TubeGeometry, Shape, InstancedMesh, BufferGeometry).
   - Generate ALL PBR textures (Côtes de Genève stripes, Perlage circular graining, radial brushed metal, knurled grip bumps, dial minute/Roman tracks, walnut grain) procedurally via offscreen CanvasTexture with max anisotropy and explicit .dispose() cleanup.
   - Generate studio reflections using Drei <Environment resolution={256} frames={1}> with custom <Lightformer> softboxes (warm key strip, cool rim strip, overhead architectural diffuser, obsidian floor bounce). Zero external HDR/EXR or GLB network fetches.

5. Self-Contained Modular Folder Structure:
   src/
     styles/         -> tokens.css, global.css, layout.css, overlays.css, configurator.css
     store/          -> useHorologyStore.js (scroll progress, chapter, splitMode, explodeAmount, clockEdition, timeMode, hoveredPart, soundEnabled, xrayScan, reducedMotion)
     audio/          -> MechanicalAudioEngine.js (Web Audio API procedural escapement tick-tock, metallic hover detent click, crown wind ratchet; muted by default until user gesture)
     three/
       geometry/     -> InvoluteGearBuilder.js, SapphireDomeBuilder.js, ClockCaseBuilder.js, EscapementBuilder.js, HandsBuilder.js, HairspringBuilder.js
       materials/    -> ProceduralTextures.js (Geneva stripes, Perlage, brushed metal, dial atlas, roughness/bump maps), HorologyMaterials.js (PBR presets + 3 edition palettes)
       shaders/      -> DustMotesShader.js, XRayScanShader.js, SapphireCausticsShader.js
       components/   -> MasterClockAssembly.js, GearTrainGroup.js, EscapementUnit.js, DialAndHands.js, StudioLightingRig.js, CalloutAnnotations.js, HoverHighlighter.js
       choreography/ -> CameraSplineRig.js, SplitOutController.js, PostFXPipeline.js
     scroll/         -> ScrollOrchestrator.js (Lenis + GSAP ScrollTrigger unified ticker)
     ui/             -> Preloader.jsx, Navbar.jsx, CustomCursor.jsx, HeroSection.jsx, AnatomySection.jsx, EscapementSection.jsx, CollectionSection.jsx, ConfiguratorSection.jsx, FooterSection.jsx, PartTelemetryCard.jsx, CommissionModal.jsx
     tests/          -> geometry.test.js, gearRatios.test.js, store.test.js
   e2e/              -> horology.spec.js (Playwright full scroll, hover, split-out, configurator, mobile, and zero-error tests)

PART 4. ORDERED STEPS (execute sequentially; verify each step before advancing)

STEP 1 — Bootstrap Workspace, Memory & Stack Verification
- Initialize Vite + React project in the current directory (or clean subfolder if non-empty — document path in MEMORY.md).
- Install the locked packages listed in Part 3.
- Create AGENTS.md, MEMORY.md, and FEATURES.md (listing all 18 Core features starting at status: FAIL).
- Add npm scripts: "dev", "build", "preview", "test" (vitest run), and "test:e2e" (playwright test).
- Verification Test: Run `npm run build` and `npx vitest --version`. Must output PASS with zero errors.

STEP 2 — Design System, Store & Unified Scroll Engine (Lenis + GSAP)
- Build modular CSS in src/styles/:
  - Luxury Swiss-horology editorial aesthetic: deep obsidian studio background (#07080B), brushed champagne gold (#C9A86A), titanium silver (#E2E6EC), ruby accent (#9E1B32), frosted glassmorphic telemetry cards (backdrop-filter blur, 1px hairline borders).
  - Fluid typography using CSS clamp(), refined display serif headings (with graceful system serif fallback), clean geometric body font, and tabular-nums monospace for live time/RPM readouts.
  - Strict responsive rules for desktop (1440x900), laptop (1280x720), and mobile (390x844) with zero horizontal overflow and clean scrolling.
- Build src/store/useHorologyStore.js with Zustand.
- Build src/scroll/ScrollOrchestrator.js:
  - Synchronize Lenis with GSAP ScrollTrigger via a single `gsap.ticker.add()` loop and `ScrollTrigger.update`, disabling smooth momentum automatically when `prefers-reduced-motion: reduce` is active.
  - Pause WebGL animation / audio ticking cleanly when `document.hidden` is true.
- Verification Test: Write and run `src/tests/store.test.js` validating state transitions (explode clamps 0..1, split modes, clock edition switches, time modes). Must PASS.

STEP 3 — Procedural Horological CAD Geometry & PBR Texture Engine
Build REAL, intricate, non-primitive 3D horology components (never plain untextured cylinders or boxes):
- InvoluteGearBuilder.js:
  - Parametric involute-like spur gear generator accepting { teeth, module, thickness, spokeCount, hubRadius, bevelSize }.
  - Creates hollowed spoked wheels with chamfered teeth, central steel arbor pins, and ruby jewel bushings (MeshPhysicalMaterial crimson translucency).
  - Export helper computing exact center-to-center pitch distance `(m * (z1 + z2)) / 2` and angular gear ratio `-z1 / z2` so every gear in the train physically meshes and rotates in mathematically accurate opposing directions.
- ClockCaseBuilder.js:
  - Sculpted architectural desk-clock housing: stepped chamfered bezel ring, recessed satin-brushed side flank with carved lugs, machined architectural plinth/stand, fluted knurled winding crown at 12 or 3 o'clock, and instanced micro hex-head bezel screws (InstancedMesh).
- SapphireDomeBuilder.js:
  - Custom LatheGeometry curved optical sapphire crystal with MeshPhysicalMaterial (`transmission: 0.95`, `ior: 1.77`, `thickness: 0.45`, `roughness: 0.03`, subtle anti-reflective blue-violet sheen).
- EscapementBuilder.js & HairspringBuilder.js:
  - Sawtooth escape wheel, oscillating Swiss anchor pallet fork, multi-spoke balance wheel with micro timing weights, and a coiled Archimedean-spiral hairspring built with TubeGeometry that visibly breathes/expands as the balance wheel oscillates at 4 Hz (28,800 vph).
  - Rotating skeletonized tourbillon bridge cage.
- HandsBuilder.js:
  - Faceted Dauphine hour and minute hands plus counterbalanced needle seconds hand synced to real local system time (with smooth sweep or 4 Hz micro-step option, plus 60x Time-Lapse and Manual Crown Wind modes).
- ProceduralTextures.js & HorologyMaterials.js:
  - Procedural 1024x1024 CanvasTexture generators for: (1) Côtes de Genève metallic striping + bump/roughness, (2) Perlage overlapping circular graining, (3) Radial brushed titanium/brass, (4) High-resolution translucent dial chapter ring with crisp minute tracks, sub-seconds track, and Roman/baton hour indices, (5) Deep walnut wood grain for Edition 02.
  - Three complete material palettes:
    - Edition 01 ("Calibre-01 Obsidian"): Brushed dark titanium case, 18k rose-gold gears, obsidian skeleton plates, ruby jewels.
    - Edition 02 ("Atelier-02 Heritage Brass"): Aged architectural brass case, blued-steel hands, warm champagne gears, walnut plinth.
    - Edition 03 ("Chronos-03 Skeleton Ice"): Mirror-polished rhodium silver case, cobalt luminous accents, frosted sapphire bridge, ice-blue gears.
- Verification Test: Write and run `src/tests/geometry.test.js` and `src/tests/gearRatios.test.js` verifying valid non-NaN BufferGeometry vertex positions, exact pitch-distance meshing tolerances, and gear ratio angular sign/magnitude checks. Must PASS.

STEP 4 — Master 3D Scene, Custom Shaders, Lighting & Post-Processing
- Assemble MasterClockAssembly.js with 7 cleanly grouped, independently addressable layers:
  1. Layer 0: Architectural Obsidian/Walnut Plinth & Pedestal
  2. Layer 1: Machined Rear Caseback & Exhibition Glass
  3. Layer 2: Skeletonized Mainplate & Bridges (with Perlage & Geneva stripes)
  4. Layer 3: Intermeshing 6-Gear Power Train & Mainspring Barrel
  5. Layer 4: Tourbillon Escapement, Anchor Fork, Balance Wheel & Breathing Hairspring
  6. Layer 5: Multi-Layer Chapter Ring, Sub-Dial & Live Real-Time Dauphine Hands
  7. Layer 6: Chamfered Bezel, Instanced Hex Screws, Knurled Crown & Domed Sapphire Crystal
- Custom GLSL Shaders (src/three/shaders/):
  - DustMotesShader.js: Subtle studio volumetric dust particles drifting slowly through key light beams (Instanced/Points, under 400 particles for ultra-low GPU cost).
  - XRayScanShader.js: Toggleable Fresnel holographic blueprint / cutaway scanline sweep shader used in the Atelier Configurator.
  - SapphireCausticsShader.js: Subtle angular iridescent rim shimmer on the sapphire crystal edge.
- Lighting & Post-Processing:
  - StudioLightingRig.js: Procedural Drei <Environment> with positioned <Lightformer> softboxes + single shadow-casting key spotlight + warm rim accent + subtle <ContactShadows> on the floor.
  - PostFXPipeline.js: `@react-three/postprocessing` EffectComposer with selective Bloom (high luminanceThreshold so only ruby jewels, metallic glints, and luminous indices glow softly), Vignette, ToneMapping, and velocity-reactive ChromaticAberration that engages subtly only during fast scrolling.
- Verification Test: Run `npm run build` and verify zero TypeScript/ESM/shader syntax errors. Must PASS.

STEP 5 — Scroll Choreography, Multi-Mode Split-Out Engine & Hover Interactions
Build an unforgettable, cinema-grade motion system inspired by top Awwwards 3D product sites:
- SplitOutController.js — THREE distinct, physically smooth split-out animations driven by scroll progress AND interactive configurator controls (all damped with frame-rate-independent exponential smoothing):
  1. **Axial Exploded Split-Out (Chapter 2)**: All 7 horological layers glide apart cleanly along the Z-axis with staggered rotational offsets, revealing internal bridges and floating 3D leader-line callout pins.
  2. **Radial Sub-Assembly Burst (Chapter 3)**: Camera dives inside the opened movement while individual gears, jewel bearings, escapement bridge, and balance wheel expand radially outward on distinct 3D vectors while staying continuously animated.
  3. **Architectural Half-Cutaway / Micro-Peel (Configurator & Hover)**: Sapphire dome and bezel peel back at a 28-degree floating angle while the skeleton bridge fades into X-Ray Fresnel mode so the viewer inspects the running gear train uninterrupted.
- CameraSplineRig.js:
  - Smooth CatmullRomCurve3 camera path + lookAt target interpolation across all 6 scroll chapters, blended with subtle pointer parallax (disabled cleanly when OrbitControls takes over in Chapter 5).
- Rich Hover Animations (3D + UI):
  - **Hero Hover Micro-Split**: Hovering the assembled clock in Chapter 1 triggers a gentle "breathing" lift of the sapphire crystal & bezel (+0.08 units) and a brief 2.5x gear acceleration pulse before smoothly settling.
  - **3D Raycasted Component Hover**: Hovering any individual layer or gear in Exploded/Configurator mode smoothly lifts it slightly along its local normal, illuminates a subtle gold/ruby rim highlight, displays the glassmorphic PartTelemetryCard (part name, alloy, tooth count / oscillation Hz, micron tolerance), and triggers a soft mechanical detent click if audio is enabled.
  - **UI Micro-Interactions**: Custom magnetic reticle cursor (morphs on 3D mesh hover vs button hover), split-text staggered line reveals synced to ScrollTrigger, metallic sheen sweep on CTAs, and active scroll-chapter progress rail.
- Six Full-Viewport Scroll Chapters (HTML overlays cleanly paired with the fixed background WebGL Canvas):
  1. **Chapter 1 — Hero ("AETHEL CALIBRE-01 — Sculpted Time")**: Full assembled clock ticking in live local time, live digital/mechanical parity readout, magnetic scroll cue, audio toggle.
  2. **Chapter 2 — Axial Split-Out ("Anatomy of 247 Components")**: Scrubbed 0% -> 100% axial explosion with synchronized editorial callouts and 3D leader pins.
  3. **Chapter 3 — Radial Burst ("The 28,800 vph Heart")**: Deep macro dive into the radially split escapement, live beat-rate visualizer, and spring-oscillation readout.
  4. **Chapter 4 — Editions Showcase ("Three Expressions of Time")**: Smooth transitions across Calibre-01 Obsidian, Atelier-02 Heritage Brass, and Chronos-03 Skeleton Ice with edition selector cards and live material morphing.
  5. **Chapter 5 — Interactive Atelier Lab ("Inspect & Craft")**: Unlocks 360° OrbitControls, Explode Slider (0–100%), Split Mode switcher (Assembled / Axial Split / Radial Burst / Cutaway X-Ray), Edition Finish selector, Time Engine selector (Live Local Time / 60x Time Warp / Wind Crown button), and Soundscape toggle.
  6. **Chapter 6 — Horological Specifications & Bespoke Commission**: Live World Clocks strip (Zurich, New Delhi, Tokyo, New York), technical caliber table, and "Request Private Commission" button opening a clean modal with a **Draft Preview + Explicit Confirm** gate (never silently submits; validates non-English/Unicode/emoji names cleanly and persists saved drafts to localStorage with verified round-trip readback).
- MechanicalAudioEngine.js:
  - Pure Web Audio API synthesis (zero external MP3 files): realistic filtered noise + dual-impulse escapement tick-tock synced to beat rate, crisp high-frequency metallic hover click, and ratcheting crown-wind burst. Starts muted and initializes strictly after user click/toggle.
- Verification Test: Run `npm run build` and `npm test`. Must PASS.

STEP 6 — Upstream Edge-Case Hardening & Automated Playwright Visual Verification
Build `e2e/horology.spec.js` and run it against the **production build** (`npm run preview`, never dev server) using Playwright Chromium with WebGL enabled:
- Verify EVERY gate below with automated assertions:
  1. **Zero Runtime Errors**: Zero `pageerror`, zero console errors, zero WebGL shader compilation warnings, zero 404 network responses.
  2. **Scroll Choreography & Split-Out Captures**: Scroll smoothly to 0% (Hero), 22% (Axial Split), 45% (Radial Escapement Burst), 68% (Editions), 86% (Interactive Configurator), and 100% (Footer/Specs). Save full PNG screenshots to `artifacts/screenshots/` and assert the canvas is non-blank (non-uniform pixel variance) and overlays do not clip or cause horizontal overflow (`scrollWidth <= innerWidth`).
  3. **Hover & Interactive Controls**: Trigger pointer hover over the 3D canvas and UI buttons, click all 3 Edition buttons, click Axial/Radial/Cutaway split toggles, drag the Explode slider, toggle X-Ray mode, toggle Live Time / 60x Warp, and verify zero dead buttons (every visible button produces a verifiable DOM or state change).
  4. **Viewport & Mobile Safety**: Re-verify layout and zero horizontal clipping at desktop (`1440x900`), minimum laptop (`1024x640`), and mobile (`390x844`). Save mobile screenshots to `artifacts/screenshots/mobile-*.png`.
  5. **Commission Modal Edge Cases**: Test Unicode/emoji input (e.g., "मानजोत / Aethel ⏱️"), confirm Draft Preview appears before final approval, confirm persistence round-trip in isolated storage, and verify closing/resetting works cleanly.
  6. **Reduced Motion & Tab Visibility**: Verify `prefers-reduced-motion: reduce` disables Lenis momentum smoothly without breaking scroll positioning.
- Fix any failing test or visual overlap immediately, rebuild production bundle, and re-run until 100% PASS.

STEP 7 — Performance Telemetry, Hygiene Audit & Final Reports
- Measure and document concrete metrics against the production build in `BENCHMARK.md`:
  - Total production bundle size (`dist/` in MiB and gzipped JS/CSS sizes).
  - Measured Three.js draw calls, triangle count, active geometries/textures count (exposed via a lightweight dev/test telemetry hook `window.__AETHEL_METRICS__`).
  - Average FPS during idle Hero, Axial Split scroll scrub, and Configurator orbit.
  - Peak JS heap memory after 30 seconds of interaction.
- Audit `dist/` to confirm zero hardcoded local paths (no `C:\Users\`, `/Users/`, or personal usernames) and zero unused debug files.
- Update `FEATURES.md` with final PASS/FAIL status and exact test names for all 18 Core features.
- Generate `REPORT.md` containing:
  - Total build time and per-step duration table
  - Core feature pass/fail table (18/18 target)
  - Visual screenshot index (`artifacts/screenshots/`)
  - Benchmark table (draw calls, FPS, bundle MiB, memory MiB)
  - Edge-case verification matrix (`Problem | Checked? | Fix Applied | Automated Test`)
  - Exact one-command instructions to run locally (`npm run preview`) and deploy.
- Update `MEMORY.md` to mark the project COMPLETE and terminate any preview server background process.

Project boundaries:
- App name: **AETHEL HOROLOGY** (original, logo-free).
- Private, education-only. Never published, shared or sold.
- No third-party branding, media, text or code is copied. All geometry, textures, shaders, and audio are procedurally generated in this codebase.
- Zero external asset fetches (no HDR, EXR, GLB, MP3, or font CDN links).
- Everything (config, skills, artefacts) stays inside this project folder.