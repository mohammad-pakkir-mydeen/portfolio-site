# Design

## Decisions
- **Compression: meshopt and WebP, not Draco.** The loader already contains the meshopt decoder. Draco would download its decoder from another website.
- **Lighting: light panels drawn once, not an HDR picture.** An HDR file is about 1.5 MB. A few coloured panels give the avatars similar reflections for no download. The look changes slightly.
- **One wrapper for all scenes.** `SceneCanvas` decides when a scene loads, when it draws and how sharp it is, so no scene can forget it. A loaded scene stays loaded and only pauses, because building it again causes a stutter.
- **Colour textures 1024 px, the others 512 px.** The avatar is at most about 700 px tall on screen.

## Risks
- The first scroll to a scene can show an empty space for a moment. Loading starts well before it is visible.
- The originals are not in the source folder any more. They stay in Git history: `git show 9681107:src/assets/models/intro.glb`.
