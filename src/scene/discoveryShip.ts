import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { boxUV, rng } from "./gl";

/*
 * Discovery One, built along +Z: the command sphere at the origin looking
 * down -Z, a neck, the long vertebral spine with its conduits, the antenna
 * array, the propellant tanks and the engine block with three bells at the
 * tail. Hull parts are merged into one mesh with box-projected UVs.
 */

const UV = 1 / 2.6;
const Z = new THREE.Vector3(0, 0, 1);

const rbox = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
/** Lathe around Y from [radius, height] pairs, laid along +Z. */
const lathe = (pts: [number, number][], seg = 40) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg).rotateX(Math.PI / 2);
/** Orients a part built along +Z so it faces `dir`, then places it at `at`. */
function aim(g: THREE.BufferGeometry, dir: THREE.Vector3, at: THREE.Vector3) {
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z, dir.clone().normalize()));
  return g.translate(at.x, at.y, at.z);
}
/** Spherical patch centred on -Z (the sphere's face), between the given heights. */
function facePatch(r: number, width: number, y0: number, y1: number) {
  const t0 = Math.acos(THREE.MathUtils.clamp(y1 / r, -1, 1)), t1 = Math.acos(THREE.MathUtils.clamp(y0 / r, -1, 1));
  return new THREE.SphereGeometry(r, 48, 6, Math.PI * 1.5 - width / 2, width, t0, t1 - t0);
}
const flat = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  if (n.attributes.uv) n.deleteAttribute("uv");
  return n;
};

export interface Ship {
  group: THREE.Group;
  /** Called every frame: nav light blink and engine idle. */
  tick(time: number, reduced: boolean): void;
}

export function buildShip(hullMat: THREE.MeshStandardMaterial, metalMat: THREE.MeshStandardMaterial, glassMat: THREE.MeshStandardMaterial): Ship {
  const hull: THREE.BufferGeometry[] = [];
  const metal: THREE.BufferGeometry[] = [];
  const glass: THREE.BufferGeometry[] = [];
  const r = rng(2001);

  // ---- command sphere
  hull.push(new THREE.SphereGeometry(1.3, 72, 48));
  // an equatorial weld band and a crown ring catch the light
  hull.push(new THREE.TorusGeometry(1.302, 0.018, 8, 120).rotateX(Math.PI / 2));
  hull.push(new THREE.TorusGeometry(0.62, 0.02, 8, 80).rotateX(Math.PI / 2).translate(0, 1.14, 0));
  // the long window band of the flight deck and its frame
  glass.push(facePatch(1.306, 1.25, 0.34, 0.5));
  hull.push(facePatch(1.312, 1.32, 0.31, 0.34), facePatch(1.312, 1.32, 0.5, 0.53));
  // three pod bay doors, each a recessed disc in a raised frame
  for (const x of [-0.52, 0, 0.52]) {
    const y = -0.32;
    const n = new THREE.Vector3(x, y, -Math.sqrt(1.69 - x * x - y * y)).normalize();
    hull.push(aim(new THREE.TorusGeometry(0.205, 0.028, 10, 40), n, n.clone().multiplyScalar(1.3)));
    metal.push(aim(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 40).rotateX(Math.PI / 2), n, n.clone().multiplyScalar(1.285)));
    // door split line
    hull.push(aim(new THREE.BoxGeometry(0.012, 0.36, 0.02), n, n.clone().multiplyScalar(1.31)));
  }

  // ---- neck: sphere to spine
  hull.push(lathe([[0.001, 0.9], [0.62, 0.95], [0.6, 1.35], [0.46, 1.6], [0.34, 2.05], [0.3, 2.6], [0.001, 2.62]]));
  hull.push(new THREE.TorusGeometry(0.6, 0.03, 8, 48).translate(0, 0, 1.25));

  // ---- spine: core, vertebrae, conduits
  hull.push(new THREE.CylinderGeometry(0.15, 0.15, 14.4, 20).rotateX(Math.PI / 2).translate(0, 0, 9.4));
  for (let z = 2.9, i = 0; z < 15.4; z += 0.58, i++) {
    hull.push(rbox(0.6, 0.6, 0.24, 0.05).translate(0, 0, z));
    if (i % 3 === 1) metal.push(rbox(0.66, 0.08, 0.08, 0.02).translate(0, 0.27, z));
  }
  for (const [x, y, rad] of [[0.34, 0.34, 0.04], [-0.34, -0.34, 0.04], [-0.34, 0.34, 0.025], [0.34, -0.34, 0.025]]) {
    metal.push(new THREE.CylinderGeometry(rad, rad, 12.8, 8).rotateX(Math.PI / 2).translate(x, y, 9.2));
  }

  // ---- antenna array under the neck: mast, main dish with feed, two small dishes
  metal.push(new THREE.CylinderGeometry(0.04, 0.05, 1.2, 10).translate(0, -0.85, 3.2));
  const dish = (R: number, depth: number) => {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 12; k++) { const rr = (k / 12) * R; pts.push([Math.max(rr, 0.001), (rr / R) ** 2 * depth]); }
    return lathe(pts, 48);
  };
  const mainN = new THREE.Vector3(0, -0.45, -1);
  hull.push(aim(dish(0.62, 0.2), mainN, new THREE.Vector3(0, -1.5, 3.25)));
  metal.push(aim(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6).rotateX(Math.PI / 2).translate(0, 0, 0.25), mainN, new THREE.Vector3(0, -1.5, 3.25)));
  for (const x of [-0.62, 0.62]) {
    const n = new THREE.Vector3(x * 0.6, -0.3, -1);
    hull.push(aim(dish(0.24, 0.07), n, new THREE.Vector3(x, -1.32, 3.45)));
    metal.push(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6).rotateZ(Math.PI / 2).translate(x / 2, -1.32, 3.5));
  }

  // ---- propellant tanks around the spine, strapped in
  for (const [x, y] of [[0.52, 0.52], [-0.52, 0.52], [0.52, -0.52], [-0.52, -0.52]]) {
    hull.push(new THREE.CapsuleGeometry(0.27, 2.3, 8, 24).rotateX(Math.PI / 2).translate(x, y, 13.6));
    for (const z of [12.75, 13.6, 14.45]) hull.push(new THREE.TorusGeometry(0.275, 0.022, 6, 28).translate(x, y, z));
  }
  hull.push(rbox(1.5, 1.5, 0.12, 0.03).translate(0, 0, 12.1), rbox(1.5, 1.5, 0.12, 0.03).translate(0, 0, 15.15));

  // ---- engine block
  hull.push(rbox(1.9, 1.45, 2.8, 0.09).translate(0, 0, 17.9));
  hull.push(rbox(2.5, 0.16, 1.5, 0.05).translate(0, 0.82, 17.5));
  hull.push(rbox(0.16, 1.1, 1.8, 0.05).translate(1.02, 0, 17.6), rbox(0.16, 1.1, 1.8, 0.05).translate(-1.02, 0, 17.6));
  metal.push(rbox(1.7, 1.25, 0.18, 0.04).translate(0, 0, 19.35));
  // greebles: equipment boxes on the block and along the aft spine
  for (let i = 0; i < 34; i++) {
    const w = 0.08 + r() * 0.3, h = 0.04 + r() * 0.12, d = 0.1 + r() * 0.5;
    const face = Math.floor(r() * 3);
    const z = 16.7 + r() * 2.4;
    if (face === 0) hull.push(rbox(w, h, d, 0.015).translate((r() - 0.5) * 1.6, 0.9 + h / 2, z));
    else hull.push(rbox(h, w, d, 0.015).translate((face === 1 ? 1 : -1) * (0.96 + h / 2), (r() - 0.5) * 1.1, z));
  }
  for (let i = 0; i < 18; i++) {
    const z = 3.4 + r() * 8.2, s = r() < 0.5 ? 1 : -1;
    metal.push(rbox(0.12, 0.1 + r() * 0.12, 0.2 + r() * 0.35, 0.015).translate(s * 0.36, (r() - 0.5) * 0.3, z));
  }

  // ---- three engine bells
  const bells: THREE.Vector3[] = [];
  for (const x of [-0.58, 0, 0.58]) {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 14; k++) { const s = k / 14; pts.push([0.17 + 0.27 * Math.pow(s, 0.65), s * 0.95]); }
    metal.push(lathe(pts, 40).translate(x, 0, 19.42));
    bells.push(new THREE.Vector3(x, 0, 19.5));
  }

  const group = new THREE.Group();
  const mesh = (parts: THREE.BufferGeometry[], mat: THREE.Material) => {
    const g = mergeGeometries(parts.map(flat))!;
    boxUV(g, UV);
    const m = new THREE.Mesh(g, mat);
    group.add(m);
    return m;
  };
  mesh(hull, hullMat);
  mesh(metal, metalMat);
  mesh(glass, glassMat);

  // ---- light: engine throats idle, nav lights blink, a cabin glow behind the window band
  const glowMat = (c: THREE.Color) => new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const throatMat = glowMat(new THREE.Color(1.6, 0.75, 0.35));
  for (const b of bells) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), throatMat);
    d.position.copy(b).setZ(19.6);
    d.rotation.y = Math.PI;
    group.add(d);
  }
  const cabin = new THREE.Mesh(facePatch(1.3, 1.1, 0.37, 0.47), glowMat(new THREE.Color(1.25, 0.95, 0.62)));
  group.add(cabin);

  const navs: { m: THREE.Mesh; phase: number; rate: number }[] = [];
  const nav = (c: THREE.Color, at: THREE.Vector3, phase: number, rate: number, size = 0.035) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 10, 8), glowMat(c));
    m.position.copy(at);
    group.add(m);
    navs.push({ m, phase, rate });
  };
  nav(new THREE.Color(4, 0.4, 0.3), new THREE.Vector3(-1.25, 0.9, 16.9), 0, 1.1);
  nav(new THREE.Color(0.4, 4, 0.8), new THREE.Vector3(1.25, 0.9, 16.9), 0.5, 1.1);
  nav(new THREE.Color(5, 5, 5), new THREE.Vector3(0, 1.33, 0), 0.25, 0.7, 0.03);
  nav(new THREE.Color(5, 5, 5), new THREE.Vector3(0, -1.5, 3.05), 0.75, 0.7, 0.025);

  function tick(time: number, reduced: boolean) {
    for (const n of navs) {
      const p = (time * n.rate + n.phase) % 1;
      // a short bright flash with a soft tail, steady and dim under reduced motion
      const on = reduced ? 0.6 : Math.max(0, 1 - p * 7) + 0.08;
      n.m.scale.setScalar(0.6 + on);
      (n.m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, on);
    }
    throatMat.opacity = reduced ? 0.7 : 0.62 + Math.sin(time * 3.1) * 0.06 + Math.sin(time * 7.7) * 0.03;
  }

  return { group, tick };
}
