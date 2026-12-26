# Proposal

## Why
The site is fast but plain, and the four themes look the same, so switching seems broken. Visitors, above all developers, should remember it and see skill, not only read about it.
Sites that stand out carry one hard idea well. Reviewers leave pages that are slow or only decoration. So the idea here is "look inside": the site shows how it is built and lets visitors try the problems Mohammad worked on.

## What Changes
- Four themes that differ in colour, type, shape and light. A new theme spreads over the page from the button.
- The first screen becomes one 3D scene: particles that change shape around the avatar, and a lens at the cursor that shows the avatar's wireframe.
- A trace of the own visit at the end of the page.
- A climb: the path from school until now as five camps on a 3D mountain, with a hiker.
- Five climates for the whole site: landscape and weather behind every section, on the cards and on the mountain. It replaces the education card.
- A Lab with six live simulations: role-based access control, expiring data, an assistant with tools, rate limiting, replication between regions with retention, and retries with timeouts.
- A terminal in a window that can be moved, a command menu (Ctrl K), and an inspector with live numbers about the page.
- Cards that react to the cursor, headings that light up while scrolling, and a moving skills strip.

## Capabilities

### New Capabilities
- `themes`: what a theme changes and how switching works
- `lab`: the simulations and how honest they must be
- `ride`: the climb through the career path and the trace of the visit
- `look-inside`: the lens, inspector, terminal and command menu

## Impact
Hero, navigation, styles and all section headings. New folders `src/lab` and `src/desk`. The limits in `page-speed` still apply.
