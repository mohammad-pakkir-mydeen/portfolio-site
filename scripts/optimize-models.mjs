// Shrinks a 3D model for the web: smaller WebP textures, packed geometry, every animation kept.
// Only needed when a model changes, so its tools are not project dependencies:
//   npm install --no-save @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp
//   node scripts/optimize-models.mjs <original.glb> src/assets/models/<name>.glb
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, resample, textureCompress } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("Usage: node scripts/optimize-models.mjs <original.glb> <output.glb>");
  process.exit(1);
}

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });

const doc = await io.read(input);
const webp = { encoder: sharp, targetFormat: "webp" };
await doc.transform(
  dedup(),
  prune(),
  resample(),
  // Colour is what people see up close. Surface detail can be smaller.
  textureCompress({ ...webp, slots: /baseColor/i, resize: [1024, 1024], quality: 80 }),
  textureCompress({ ...webp, slots: /^(?!.*baseColor)/i, resize: [512, 512], quality: 75 }),
  meshopt({ encoder: MeshoptEncoder, level: "high" })
);
await io.write(output, doc);
