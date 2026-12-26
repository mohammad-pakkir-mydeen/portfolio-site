# Proposal

## Why
A colour theme alone is easy to forget. The place should be the main choice, and a place should be complete: an ocean looks, moves and feels like an ocean. Going from one part to another must be fast, and no part may stand in the way of the next.

## What Changes
- Six environments replace the climates: forest, farm, ocean, desert, winter and autumn. Each has its own land, animals, weather, colours, typeface, cards and buttons.
- The four styles become one small choice: evening or day.
- Every part of the site is a page with its own address. The land moves one step per page, and in the ocean each page is deeper.
- 35 animals can be found with a click and are collected in a field guide.
- The animation library is removed. The browser's own animations do its work.

## Capabilities

### New Capabilities
- `environments`: what an environment changes, and the animals
- `pages`: how visitors move through the site

## Impact
Replaces the requirements "Themes that differ" and "Climates" of `themes` in 04-look-inside. New folder `src/world`, new files `src/pages.ts` and `src/environments.css`. The limits in `page-speed` still apply.
