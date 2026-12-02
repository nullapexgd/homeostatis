# Architecture

HOMEOSTASIS is a static React application with Vite and strict TypeScript. A lightweight history router displays the main section and handles direct links. Vercel routes return the same application shell when a path names an app page. Education pages, anatomy controls, and the Three.js renderer load on demand.

## Simulation

A worker advances a bounded physiology model in steps of one tenth of a simulated second. It publishes snapshots to the interface roughly every tenth of a real second during active play. The main-thread fallback runs the same session clock and restores the last worker checkpoint if needed. The game engine depends on inputs, elapsed simulation time, and player actions. The renderer reads the results independently.

`physiology.ts` defines feedback and the state update. `scenarios.ts` defines setup and goals. `scoring.ts` tracks balance, goals, and exploration. `runtime.ts` coordinates inputs, bounded history, and outcomes. Progress and settings use local storage where available. The application sends no simulation data over the network.

## Rendering

Each active page mounts at most one WebGL canvas. The renderer uses Three.js directly, with native camera controls, merged geometry per structure, inexpensive lights, and no shadow passes. The landing exhibit lazily loads a scan-derived GLB. Its native scroll progress changes camera targets and visible layers. Simulation and lab views keep the earlier teaching atlas and their own selection and physiology highlights. The landing serves static renders of the same authentic geometry during loading, when motion is reduced, or when WebGL is unavailable. Rendering stops when a canvas is offscreen or when the page is hidden. Static views render on changes, such as a camera edit or new organ selection.

Automatic graphics starts at Low. Repeated slow frame readings trigger a session-local switch to the 2D diagram. Manual Low, Medium, and High select a fixed geometry and resolution budget. Missing WebGL 2, renderer startup failures, and context loss fall back to the same interactive diagram.

## Lessons and controls

The central curriculum assigns each structure to a system and ties each system to a lesson and mission. A system can be read without loading any 3D code. Both anatomy modes have an organ picker. Standard and Advanced view share the same simulation state. A progress report summarizes the best successful run in each campaign mission and includes the systems and decisions from that run.
