import * as THREE from "three";

/** A circle on the screen, in canvas pixels (x, y from the bottom left, radius). */
export interface Lens {
  circle: { value: THREE.Vector3 };
  color: { value: THREE.Color };
  /** The avatar is there up to this height, in canvas pixels. Above it is a strip of wireframe. */
  reveal: { value: number };
}

export const createLens = (): Lens => ({
  circle: { value: new THREE.Vector3(0, 0, 0) },
  color: { value: new THREE.Color() },
  reveal: { value: 0 },
});

const GLSL_LENS = `
uniform vec3 uLens;
uniform vec3 uLensColor;
uniform float uReveal;
`;

/** Runs our lines inside three's own shader, so skinning and lights keep working. */
function patch(material: THREE.Material, lens: Lens, start: string, end = "") {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLens = lens.circle;
    shader.uniforms.uLensColor = lens.color;
    shader.uniforms.uReveal = lens.reveal;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLSL_LENS}`)
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>\nfloat lensEdge = distance(gl_FragCoord.xy, uLens.xy) - uLens.z;\nfloat above = gl_FragCoord.y - uReveal;\n${start}`
      )
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>\n${end}`);
  };
  material.customProgramCacheKey = () => `lens:${start}:${end}`;
}

/** Cuts a round hole in the avatar and fills it with its wireframe, moved by the same bones. */
export function addLens(root: THREE.Object3D, lens: Lens) {
  const wire = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.4 });
  patch(wire, lens, "if (above > 170.0 || (lensEdge > 0.0 && above < 0.0)) discard;", "gl_FragColor.rgb = uLensColor;");

  const meshes: THREE.SkinnedMesh[] = [];
  root.traverse((child) => {
    if ((child as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(child as THREE.SkinnedMesh);
  });
  for (const mesh of meshes) {
    const solid = (mesh.material as THREE.Material).clone();
    patch(
      solid,
      lens,
      "if (lensEdge < 0.0 || above > 0.0) discard;",
      "if (uLens.z > 1.0) gl_FragColor.rgb = mix(uLensColor, gl_FragColor.rgb, smoothstep(0.0, 5.0, lensEdge));\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uLensColor, smoothstep(-14.0, 0.0, above));"
    );
    mesh.material = solid;
    const inner = new THREE.SkinnedMesh(mesh.geometry, wire);
    inner.bind(mesh.skeleton, mesh.bindMatrix);
    inner.position.copy(mesh.position);
    inner.quaternion.copy(mesh.quaternion);
    inner.scale.copy(mesh.scale);
    inner.frustumCulled = false;
    inner.userData.wire = true;
    mesh.parent?.add(inner);
  }
}
