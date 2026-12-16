# AETHEL HOROLOGY — 1v1 AI Coding Test (Local 3B vs. Free Cloud)

A practical, reproducible 1v1 test comparing a **local 3B coding model** against a **free cloud model** inside **OpenCode** on a budget laptop (**NVIDIA GeForce RTX 2050 4 GB VRAM, 16 GB RAM**).

## Results Summary

| Model | Setup & Cost | Full 7-Step Spec | Simplified 1-File Spec | Final State |
| :--- | :--- | :--- | :--- | :--- |
| **`qwen2.5-coder:3b`** | Local via Ollama (`$0`) | Hit 4K token limit halfway | Generated 90-line `index.html` with 0 3D meshes, non-module CDN imports, and Frame-1 `TypeError` | Blank screen ([preview](qwen-2.5-coder-3b/qwen-output-preview.png)) |
| **`Nemotron 3 Ultra`** | Free NVIDIA NIM API (`$0`) | Built Vite + React + Three.js r187 + R3F v9 + 89 Vitest checks | N/A | **Working 3D site** after manual debugging |

## Bugs Fixed in the Nemotron 3 Ultra Build (`nemotron-3-ultra/`)
AI got the project ~80% there, and these manual engineering fixes got it to ship cleanly:
1. Updated `src/main.tsx` to import `App.jsx` instead of the default Vite `App.tsx` starter.
2. Created 8 missing UI components (`Preloader`, `CollectionSection`, `ConfiguratorSection`, `FooterSection`, `PartTelemetryCard`, `CommissionModal`, `ToastContainer`, `CustomCursor`) and fixed relative import paths.
3. Memoized 20+ procedural Three.js geometry and material calls in `MasterClockAssembly.jsx` with `useMemo` to eliminate frame drops.
4. Removed incompatible R3F v9 `extend(THREE)` and `logarithmicDepthBuffer: true`, fixed Drei `<SpotLight target>` array crash, and updated `PostFXPipeline.jsx` to `@react-three/postprocessing` components.
5. Scaled the 3D clock assembly (`scale={0.14}`) so the full timepiece frames cleanly inside the camera FOV.

## Run Locally

### 1. Nemotron 3 Ultra Build (Fixed)
```bash
cd nemotron-3-ultra
npm install
npm test        # 89/89 Vitest tests
npm run build   # Production bundle
npm run preview # Open local preview in browser
```

### 2. Qwen 2.5 Coder 3B Raw Output
Open `qwen-2.5-coder-3b/index.html` in Chrome with DevTools Console (`F12`) to inspect the exact Frame-1 errors.
