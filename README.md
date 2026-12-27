# Mohammad Pakkir Mydeen: portfolio

My portfolio as a place to explore: six environments with their own land, animals, type and buttons, and 3D avatars. Live at https://mohammad-pakkir-mydeen.github.io/portfolio-site/

Built with React, TypeScript, Vite, Tailwind CSS and React Three Fiber.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build` | Checks the types and builds into `dist` |
| `npm run preview` | Shows the built site |
| `npm test` | Checks the rules of the Lab, the environments and the pages |
| `npm run specs` | Checks the OpenSpec files |

A push to `main` publishes the site. Pull requests are only built.

## Where things are

| Folder | Contents |
|---|---|
| `src/content` | All text and facts: jobs, projects, skills. Change the page's words here. |
| `src/sections` | One folder per page |
| `src/pages.ts` | Addresses, loading and changing of the pages, and the view with all of them in one scroll |
| `src/world` | The land, the animals, the ships and cars, and the weather behind the pages. `look.ts` is the walk through it with the field guide |
| `src/environments.css` | Colours, type, cards and buttons of every environment |
| `src/lab` | The rules of the Lab simulations, without any drawing |
| `src/trace` | Follows the visit for the trace at the end. Nothing is stored or sent |
| `src/desk` | Terminal, command menu, inspector and their windows |
| `src/scenes` | Everything 3D |
| `src/components` | Parts used by several sections |
| `src/hooks` | Small React helpers |
| `src/assets/models` | The 3D avatars, already shrunk for the web |
| `openspec` | How the site should behave, and changes in progress |

## Changing an environment

- Its colours, for evening and day, and the look of its cards: `src/environments.css`.
- What stands on its land and which animals live there: `src/world/lands`. The shapes are in `src/world/draw.ts`.
- Its typeface is imported in `src/main.tsx`. Browsers only download the one in use.
- The mountain and the 3D light have their own colours in `src/scenes/climb/climates.ts` and `src/scenes/ThemeLights.tsx`.

A new animal needs an outline in `src/assets/animals`, a line in its README, a name in `src/world/animals.ts` and a place in a land. `npm test` checks all of it.

## Keeping it fast

- Only the first page comes with the site. The others load in the background and stay in memory.
- The land is a few large paths, and only whole layers and animals move, so nothing is drawn again while it moves.

- The opening (`src/opening.ts`, `src/opening.css`) starts in the plain HTML page of `src/staticHero.ts`, and React goes on with it. It only moves layers and never covers the page.
- Text never waits for 3D. A scene goes inside `SceneSlot`, loaded with `React.lazy`, so it loads near the screen and pauses off screen.
- Every scene uses `SceneCanvas`. Do not create a `Canvas` anywhere else.
- Nothing is loaded from other websites (only the resume, from Google Drive, when a visitor opens it), so no drei `Environment` presets.
- Shrink a new avatar first with `scripts/optimize-models.mjs`. The steps are at the top of that file.
