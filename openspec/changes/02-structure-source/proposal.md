# Proposal

## Why
Page sections, 3D scenes and shared parts are mixed under `components`. The skills are written twice, in the data file and in the 3D map, so they can disagree. Some components are never used, and generated and personal files are in Git.

## What Changes
- One folder per kind of thing: content, sections, scenes, shared parts, hooks.
- Everything that shows skills reads one list.
- Unused components, the generated `dist` file, the second copy of the resume and personal Claude settings leave the repo.
- Pull requests are built before they can be merged. Only main is published.

## Capabilities

### New Capabilities
- `source-structure`: where things live in the repo

## Impact
Moves most files under `src`. No visible change on the page.
