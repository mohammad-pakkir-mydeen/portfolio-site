# Proposal

## Why
The name and buttons appear after 13 seconds on a desktop and 32 seconds on a phone, because the page waits for 15.5 MB, mostly 3D. A recruiter leaves before that. Measurements are in issue 1.

## What Changes
- Text appears first. The 3D library and the models load after it, each scene when the visitor gets near it.
- The models are shrunk with smaller textures and packed geometry. All animations stay.
- Scene lighting is built in the browser and fonts are served by the site, so nothing comes from other websites.
- A scene stops drawing when it is off screen.
- The cursor light, the background and the noise filter no longer cost work on every move or scroll.
- The opening animation is shorter, can be skipped, and is not shown to people who ask for less motion.

## Capabilities

### New Capabilities
- `page-speed`: how fast the page must be, and how 3D may load and run

## Impact
All 3D scenes, `App.tsx`, `index.css`, `index.html`, the three files in `src/assets/models`, and new font packages.
