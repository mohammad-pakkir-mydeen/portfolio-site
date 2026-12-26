import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let vite, load;
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } });
  load = (path) => vite.ssrLoadModule(path);
});
after(() => vite.close());

const homes = ["forest", "farm", "ocean", "desert", "winter", "autumn"];
const PAGES = 9;
const landOf = async (home) => (await load(`/src/world/lands/${home}.ts`)).default;

test("world: every animal lives in its own environment and has a drawing with credits", async () => {
  const { animals, animalNames, animalUrl } = await load("/src/world/animals.ts");
  const credits = readFileSync("src/assets/animals/README.md", "utf8");
  const seen = new Set();
  for (const home of homes) {
    for (const { animal } of (await landOf(home)).creatures) {
      assert.equal(animals[animal].home, home, animal);
      seen.add(animal);
    }
  }
  assert.deepEqual([...seen].sort(), [...animalNames].sort(), "the field guide can be completed");
  assert.deepEqual(readdirSync("src/assets/animals").filter((f) => f.endsWith(".svg")).sort(), animalNames.map((name) => `${name}.svg`).sort());
  for (const name of animalNames) {
    assert.ok(animalUrl(name), name);
    assert.ok(credits.includes(`\`${name}.svg\``), `credit for ${name}`);
  }
});

test("world: every animal comes into view on some page, also on a phone", async () => {
  // How far a layer moves per page, and what a phone shows, in units of the drawings. See world.css.
  const step = [60, 120, 200];
  const phone = 420;
  for (const home of homes) {
    const { creatures } = await landOf(home);
    for (const name of new Set(creatures.map(({ animal }) => animal))) {
      const visible = creatures
        .filter(({ animal }) => animal === name)
        .some(({ on, x, size, pages = [0, PAGES - 1] }) => {
          if (on === "air") return true;
          for (let page = pages[0]; page <= pages[1]; page++) {
            const left = x - page * step[on];
            if (left > -size * 0.3 && left < phone - size * 0.7) return true;
          }
          return false;
        });
      assert.ok(visible, `${name} in ${home}`);
    }
  }
});

test("world: the land is drawn the same every time and has no holes", async () => {
  const { drawLayer } = await load("/src/world/land.ts");
  for (const home of homes) {
    for (const [i, layer] of (await landOf(home)).layers.entries()) {
      const drawing = drawLayer(layer, i + 1);
      assert.deepEqual(drawing, drawLayer(layer, i + 1));
      for (const path of Object.values(drawing)) {
        assert.doesNotMatch(path, /NaN|undefined|Infinity/);
        // Straight shapes must all turn the same way, or they cut holes into each other.
        for (const [piece] of path.matchAll(/M[-\d. L]+Z/g)) {
          const points = piece.slice(1, -1).split("L").map((point) => point.trim().split(/\s+/).map(Number));
          const area = points.reduce((sum, [x, y], j) => sum + x * points[(j + 1) % points.length][1] - points[(j + 1) % points.length][0] * y, 0);
          assert.ok(area > -4, `${home} layer ${i}: ${piece.slice(0, 60)}`);
        }
      }
    }
  }
});

test("pages: every entry of the menu has a page", async () => {
  const { nav } = await load("/src/content/index.ts");
  const pages = readFileSync("src/pages.ts", "utf8");
  assert.equal(nav.length, PAGES);
  for (const { id } of nav.slice(1)) assert.match(pages, new RegExp(`\\b${id}: \\(\\) => import\\(`));
});
