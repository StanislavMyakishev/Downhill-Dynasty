import { airframe, fitSaddle } from "./airframe.js";
import {
  cliff,
  soil,
  terrain,
  palm,
  foliage,
  banner,
  shadow,
  puff,
  kit,
  display,
} from "./art.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  palms,
  lavaEdge,
  deck,
  summit, shortEvent, fullEvent, platforms,
  wheelGrade,
  kickPose,
  slope,
  curve,
  split,
  ramps,
  clamp,
  trackLimit,
} from "./sim.js";
const V = (...a) => new T.Vector3(...a),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(57, 4 / 3, 0.07, 950);
const renderer = new T.WebGLRenderer({
  canvas: document.querySelector("#world"),
  antialias: false,
});
renderer.setSize(512, 448, false);
const present = display(renderer);
let detail=3, passes=0;
export function quality(next){
  if(next===detail)return;
  detail=next;
  present.scale([1,.7,.85,1][detail]);
  renderer.shadowMap.autoUpdate=detail===3;
  renderer.shadowMap.needsUpdate=true;
}
scene.background = new T.Color(0x9ac4ce);
scene.fog = new T.Fog(0x93afbb, 23, 148);
scene.add(new T.HemisphereLight(0xfff9ef, 0xa8a3ab, 1.65));
let sun = new T.DirectionalLight(0xffeed4, 3.05);
sun.position.set(6, 9, 2);
scene.add(sun, sun.target);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(768, 768);
Object.assign(sun.shadow.camera, {
  left: -14,
  right: 14,
  top: 14,
  bottom: -14,
  near: 0.2,
  far: 90,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.032;
sun.shadow.bias = -0.00045;
let seed = 112,
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function texture(type) {
  let c = document.createElement("canvas");
  c.width = c.height = 128;
  let a = c.getContext("2d");
  for (let n = 128; n >= 1; n /= 2)
    for (let y = 0; y < 128; y += n)
      for (let x = 0; x < 128; x += n) {
        let v = rand() * 235;
        a.fillStyle =
          "rgba(" + v + "," + v + "," + v + "," + (n === 128 ? 1 : 0.36) + ")";
        a.fillRect(x, y, n, n);
      }
  if (type) {
    a.fillStyle = "#ffcf31";
    for (let i = 0; i < 4; i++) {
      a.beginPath();
      a.moveTo(5, 32 * i + 30);
      a.lineTo(64, 32 * i);
      a.lineTo(123, 32 * i + 30);
      a.lineTo(64, 32 * i + 16);
      a.fill();
    }
  }
  let m = new T.CanvasTexture(c);
  m.wrapS = m.wrapT = T.RepeatWrapping;
  return m;
}
const solid = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
function place(s, x, y = 0) {
  return V(curve(s) + x, slope(s) + y, -s);
}
function mesh(geo, mat, parent = scene) {
  let o = new T.Mesh(geo, mat);
  parent.add(o);
  return o;
}
function surface(w, h, fn, mat) {
  let g = new T.PlaneGeometry(1, 1, w, h),
    a = g.attributes,
    col = [];
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      let n = j * (w + 1) + i,
        [pos, color, u, v] = fn(i, j);
      a.position.setXYZ(n, ...pos);
      a.uv.setXY(n, u, v);
      col.push(...color);
    }
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  // Plane rows progress down the course (-Z). Wind the road faces upward.
  const indices = g.index.array;
  for (let i = 0; i < indices.length; i += 3)
    [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
  g.computeVertexNormals();
  const ground = mesh(g, mat);
  ground.receiveShadow = true;
  return ground;
}
let skyMap = texture();
skyMap.repeat.set(1, 0.62);
skyMap.offset.y = 0.09;
const sky = mesh(
  new T.SphereGeometry(640, 32, 12),
  new T.MeshBasicMaterial({
    side: T.BackSide,
    color: 0x8eabc9,
    map: skyMap,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    fog: false,
  })
);
const gate = groupGate();
function groupGate() {
  let frame = new T.Group();
  scene.add(frame);
  for (let i = -5; i < 6; i++) {
    let rail = new T.MeshLambertMaterial({ color: 0x747976 });
    for (let z of [-1, 1])
      mesh(
        new T.CylinderGeometry(0.047, 0.047, 0.92, 6),
        rail,
        frame
      ).position.set(i * 1.23 + 0.307, 0.46, z);
    mesh(
      new T.CylinderGeometry(0.05, 0.05, 2, 8).rotateX(Math.PI / 2),
      rail,
      frame
    ).position.set(i * 1.23 + 0.307, 0.92, 0);
  }
  const mat = new T.MeshLambertMaterial({ color: 0x696d64 });
  for (let i = -5; i < 5; i++)
    for (let y of [0.29, 0.63])
      mesh(
        new T.CylinderGeometry(0.044, 0.044, 1.23, 6).rotateZ(Math.PI / 2),
        mat,
        frame
      ).position.set(i * 1.23 + 0.922, y, -1);
  let deck = mesh(
    new T.BoxGeometry(15, 0.07, 3),
    new T.MeshBasicMaterial({ map: texture(), color: 0xbe9361 }),
    frame
  );
  deck.position.set(0, 0, 0.1);
  return frame;
}
let heights = await (await fetch("heights.json")).json();
// Wrap the sampled elevation profile into a continuous distant horizon.
const profile = Array.from({ length: 128 }, (_, i) =>
  Math.max(...Array.from({ length: 128 }, (_, j) => heights[j * 128 + i]))
);
const low = Math.min(...profile),
  spread = Math.max(1, Math.max(...profile) - low);
let ridges = surface(
  128,
  1,
  (i, j) => {
    const t = (i * Math.PI) / 64,
      h = (profile[i % 128] - low) / spread;
    return [
      V(
        Math.sin(t) * 390,
        j ? 22 + h * 64 + 13 * Math.cos(t * 9) : -480,
        Math.cos(t) * 390
      ),
      new T.Color(j ? 0x71899b : 0x7f97af),
      i,
      j,
    ];
  },
  new T.MeshBasicMaterial({
    vertexColors: true,
    fog: false,
    side: T.DoubleSide,
  })
);
// Blend between the ravine and the uphill shoulder over several sections of trail.
function bankHeight(s, x) {
  const bank = Math.max(0, Math.abs(x) - 6.7 - split(s));
  const open = (a, b) =>
    T.MathUtils.smoothstep(s, a - 14, a + 14) *
    (1 - T.MathUtils.smoothstep(s, b - 14, b + 14));
  const cliff =
    x < 0
      ? open(28, 175)
      : open(200, 410) + open(800, 1170) + open(1530, 1970) + open(2080, 2600);
  const grade = 0.6 + 0.46 * Math.sin(s * 0.06 + Math.sign(x) * 2);
  return (
    bank * T.MathUtils.lerp(grade, -1.6, cliff) +
    Math.min(1, bank) *
      (0.65 * Math.sin(s * 0.43 + x * 1.3) + 0.5 * Math.cos(s * 0.25 - x))
  );
}
for (let base = -100; base < 2600; base += 100) {
  let parts = [],
    fronds = [],
    rocks = [],
    cave = base >= 1200 && base < 1600,
    beach = base >= 2300;
  function add(g, pos, color, rotation = 0) {
    g.rotateZ(rotation);
    g.translate(...pos);
    g.deleteAttribute("uv");
    g = g.index ? g.toNonIndexed() : g;
    let colors = [],
      c = new T.Color(color);
    for (let i = 0; i < g.attributes.position.count; i++) colors.push(...c);
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    if (g.attributes.position.count === 108) {
      let uv = [];
      for (let i = 0; i < 108; i++)
        uv.push(
          g.attributes.position.getX(i) / 6 + g.attributes.position.getZ(i) / 8,
          g.attributes.position.getY(i) / 7
        );
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      let c = g.attributes.color;
      for (let j = 0; j < c.count; j++) {
        let v = g.attributes.normal.getY(j) * 0.7 + 1.15;
        c.setXYZ(j, c.getX(j) * v, c.getY(j) * v, c.getZ(j) * v);
      }
      rocks.push(g);
    } else parts.push(g);
  }
  const road = surface(
    52,
    50,
    (i, j) => {
      let s = base + j * 2,
        x = i - 26,
        d = Math.abs(x),
        edge = Math.abs(d - split(s)),
        bank = Math.max(0, d - 6.7 - split(s));
      const height = bankHeight(s, x);
      return [
        place(s, x, height),
        terrain(s, x, bank),
        x / 4.3 + Math.sin(s * 0.08) * 0.08,
        s / 4.8,
      ];
    },
    soil
  );
  // The extra finish apron needs only a road mesh.
  if (base === 2500) continue;
  for (let i = 0; i < 100 && !cave; i++) {
    let s = base + rand() * 100,
      x = (i % 2 ? 1 : -1) * (split(s) + 5.2 + rand() * 4.1);
    if (s >= 428 && s <= 605) continue;
    palm(fronds, place(s, x, bankHeight(s, x) - 0.08), 0.35 + rand() * 1.61, 7);
  }
  for (let i = 0; i < 65; i++) {
    let s = base + rand() * 100,
      side = i % 2 ? 1 : -1,
      x = side * (9.6 + split(s) + rand() * 10),
      h = 2 + rand() * 7;
    let p = place(s, x, h * 0.23);
    if (
      (side < 0 && s > 28 && s < 175) ||
      (side > 0 &&
        ((s > 200 && s < 410) ||
          (s > 800 && s < 1170) ||
          (s > 1530 && s < 1970) ||
          s > 2080))
    )
      continue;
    if ((s > 425 && s < 502) || s > 2310) continue;
    // Keep scenery beyond the playable shoulder, accounting for its radius and bends.
    x = side * Math.max(Math.abs(x), trackLimit(s) + h * 0.83 + 1.6);
    p = place(s, x, h * 0.23);
    if (cave || i % 3 === 0) {
      add(
        new T.DodecahedronGeometry(h * 0.63)
          .scale(1, 0.7 + rand() * 0.88, 1)
          .rotateZ(rand() * 0.7 - 0.35),
        p,
        cave ? 0x632828 : 0x99dd7d
      );
      continue;
    }
    add(new T.CylinderGeometry(0.1, 0.22, h, 5), place(s, x, h / 2), 0x6a4e31);
    palm(fronds, place(s, x, h), 2.6 + rand() * 1.7, 11);
  }
  if (base === 0) {
    for (let k = 0; k < 5; k++)
      add(
        new T.DodecahedronGeometry(1).scale(3, 5 + k * 1.7, 4).rotateZ(-0.35),
        place(18 + k * 6, -10.6 - k * 1.48, 2.55),
        0x92e25d
      );
    for (let k = 0; k < 8; k++)
      add(
        new T.DodecahedronGeometry(1)
          .scale(1.9 + k * 0.23, 1.1 + k * 0.68 + 1.25 * Math.sin(k * 1.6), 2.4)
          .rotateZ(0.45 * Math.cos(k)),
        place(6 + 3 * k, -7.3 - k * 0.73, 1.04),
        k % 2 ? 0xaac08e : 0x9aca66
      );
    palm(fronds, place(7, 8.5, 3.8), 3.7, 14);
    add(
      new T.CylinderGeometry(0.18, 0.32, 4, 7),
      place(7, 8.5, 1.85),
      0x796549
    );
  }
  if (base === 100 || base === 2300) {
    for (let i = 0; i < 5; i++) {
      const s = base + (base === 2300 ? 54 : 15) + i * 7;
      for (const side of base === 100 ? [-1] : [-1, 1]) {
        surface(
          5,
          1,
          (col, row) => {
            let at = s + (col / 5 - 0.5) * 7,
              x = side * 6.86;
            return [
              place(at, x, 0.04 + row * 1.06),
              new T.Color(0xffffff),
              side === -1 ? col / 5 : 1 - col / 5,
              row,
            ];
          },
          banner(i % 2 ? "VOLT X" : "KAI  /  RACING", true)
        );
      }
    }
  }
  if (base === 2300) {
    for (let j = 0; j < 9; j++) {
      const s = 2315 + 12 * j,
        h = 7 + rand() * 19,
        x = -22 - rand() * 12;
      add(new T.BoxGeometry(10, h, 10), place(s, x, h * 0.5 + 4), 0xffead0);
      for (let y = 5; y < h + 4; y += 2)
        add(new T.BoxGeometry(0.3, 0.82, 8.5), place(s, x + 5, y), 0x547187);
    }
  }
  for (const [d, x] of palms)
    if (d >= base && d < base + 100) {
      add(new T.CylinderGeometry(0.13, 0.25, 5, 7), place(d, x, 2.5), 0x6a4830);
      palm(fronds, place(d, x, 5), 3.7, 14);
    }
  if (fronds.length) mesh(mergeGeometries(fronds), foliage);
  if (cave) {
    const start = cave ? base : 710,
      end = cave ? Math.min(base + 100, 1576) : 785;
    for (let s = start; s < end; s += 5) {
      add(
        new T.DodecahedronGeometry(1).scale(14, 4.4, 6),
        place(s, 0, 12 + Math.sin(s * 0.2)),
        cave ? 0xbf7850 : 0x667557
      );
      for (let q of [-1, 1])
        add(
          new T.DodecahedronGeometry(1).scale(4.5, 10, 6),
          place(s, 12.5 * q, 4),
          cave ? 0xb5774c : 0x67745e
        );
    }
  }
  if (base === 400)
    for (let x of [-18, 19]) {
      add(new T.CylinderGeometry(6, 7, 9, 16), place(495, x, 0.5), 0xc2bbb0);
      add(new T.SphereGeometry(6, 16, 8), place(495, x, 4.5), 0xd6e0e4);
    }
  if (!cave && !beach && base < 1900 && base !== 400 && base !== 700)
    for (let j of [7, 15, 68, 74]) {
      let s = base + j + 2,
        side = j < 25 ? 1 : -1,
        x = (split(s) + (s < 20 ? 6.6 : 8.7)) * side;
      const flag = mesh(
        new T.PlaneGeometry(4.4, 1.52),
        banner(
          j % 2 ? (j === 7 ? "KAI  /  RACING" : "VOLT X") : "KOA   RACING",
          j === 15 || j === 68
        )
      );
      flag.position.copy(place(s, x, 2.14));
      flag.rotation.y = -side * 0.86;
      for (let k of [-1, 1])
        add(
          new T.CylinderGeometry(0.035, 0.05, 3.4, 5),
          flag.position.clone().add(V(1.42 * k, -0.97, k * side * 1.67)),
          0x848682
        );
    }
  // Bake projected canopy and rock shade into each 1 x 2 m terrain grid.
  const attrs = road.geometry.attributes;
  for (const geo of [...rocks, ...fronds, ...parts]) {
    geo.computeBoundingSphere();
    const { center: c, radius: r } = geo.boundingSphere;
    if (r < 0.55 || r > 12) continue;
    const elevation = c.y - slope(-c.z);
    const along = -c.z + (elevation * 10) / 36;
    const across = c.x - (elevation * 23) / 36 - curve(along);
    for (
      let j = Math.max(0, Math.floor((along - base - r) / 2));
      j <= Math.min(50, (along - base + r) / 2);
      j++
    )
      for (
        let k = Math.max(0, Math.floor(26 + across - r));
        k <= Math.min(52, 26 + across + r);
        k++
      ) {
        const u = Math.hypot(k - 26 - across, base + j * 2 - along) / r;
        const n = j * 53 + k;
        if (u < 1)
          attrs.color.setY(
            n,
            Math.max(0.43, attrs.color.getY(n) * (1 - 0.32 * (1 - u * u)))
          );
      }
  }
  if (rocks.length) mesh(mergeGeometries(rocks), cliff);
  if (parts.length) mesh(mergeGeometries(parts), solid);
}

// Road furniture follows the shared surface profile instead of level boxes.
function strip(start, end, x, width, mat, offset) {
  return surface(
    1,
    Math.ceil((end - start) / 2),
    (i, j) => {
      let s = start + 2 * j;
      return [
        place(s, x + width * (i - 0.5), offset),
        new T.Color(0xffffff),
        i,
        j * 0.25,
      ];
    },
    mat
  );
}
const roof = new T.MeshLambertMaterial({ color: 0x96a79f, side: T.DoubleSide });

// Observatory on the far shoulder of the upper roof.
const ivory = new T.MeshLambertMaterial({ color: 0xe9e5d6 });
const steel = new T.MeshLambertMaterial({ color: 0x435369 });
for (const [d, x, size] of [
  [462, -14, 6],
  [513, 21, 10],
  [540, -20, 7],
]) {
  const dome = new T.Group();
  scene.add(dome);
  dome.position.copy(place(d, x, 8));
  mesh(
    new T.CylinderGeometry(size, size + 0.7, 15, 20),
    ivory,
    dome
  ).position.y = -7;
  mesh(
    new T.SphereGeometry(size, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    ivory,
    dome
  );
  for (const y of [-4, -1, 0])
    mesh(
      new T.CylinderGeometry(size + 0.38, size + 0.38, 0.43, 20),
      steel,
      dome
    ).position.y = y;
  mesh(
    new T.BoxGeometry(size * 0.23, size * 0.81, size * 1.1),
    steel,
    dome
  ).position.set(0, size * 0.38, size * 0.48);
  dome.rotation.y = x > 0 ? -0.65 : 0.65;
}
const checkpoint = mesh(
  new T.PlaneGeometry(15, 1.35),
  banner("CHECKPOINT   /   01", true)
);
checkpoint.position.copy(place(435, 0, 5));
for (const side of [-1, 1])
  mesh(new T.CylinderGeometry(0.13, 0.14, 6, 6), steel).position.copy(
    place(435, 7.35 * side, 3)
  );
const concrete = roof.clone();
concrete.map = texture();
const panelPaint = concrete.map.image.getContext("2d");
panelPaint.fillStyle = "rgba(166,169,170,.77)";
panelPaint.fillRect(0, 0, 128, 128);
panelPaint.strokeStyle = "#626766";
panelPaint.lineWidth = 1.3;
for (let i = 0; i < 4; i++) panelPaint.strokeRect(i * 32, 0, 32, 128);
concrete.map.needsUpdate = true;
concrete.color.setHex(0xb7bdc8);
const stripe = new T.MeshBasicMaterial({ color: 0xffd24b, side: T.DoubleSide });
const wall = new T.MeshLambertMaterial({
  color: 0x566373,
  map: texture(),
  side: T.DoubleSide,
});
for (const [a, b, w, h] of platforms) {
  const pt = (s, x, y = 0) => {
    const center = a === 438 ? 0 : split(s);
    return place(s, center + x, deck(s, center) + y);
  };
  const sheet = (x1, x2, z, mat) =>
    surface(
      1,
      b - a,
      (i, j) => [
        pt(a + j, i ? x2 : x1, z),
        new T.Color(0xffffff),
        (i * (x2 - x1)) / 4,
        j / 4,
      ],
      mat
    );
  sheet(-w, w, 0.035, concrete);
  for (let n = a + 3; n < b; n += 3)
    surface(
      1,
      1,
      (i, j) => [
        pt(n + j * 0.04, i ? w : -w, 0.052),
        new T.Color(0xffffff),
        i,
        j,
      ],
      wall
    );
  for (const side of [-1, 1]) {
    sheet(side * (w - 0.38), side * (w - 0.13), 0.06, stripe);
    surface(
      1,
      b - a,
      (i, j) => [
        pt(a + j, side * w, -i * (h + 0.2)),
        new T.Color(0xffffff),
        i,
        j,
      ],
      wall
    );
  }
  for (const s of [a, b])
    surface(
      1,
      1,
      (i, j) => [
        pt(s, (i * 2 - 1) * w, -j * (h + 0.2)),
        new T.Color(0xffffff),
        i,
        j,
      ],
      wall
    );
  if (a === 564) {
    for (const side of [-1, 1]) sheet(side * 1.7, side * 2.15, 0.07, stripe);
    surface(
      1,
      1,
      (i, j) => [pt(577 + j, i * 4 - 2, 0.09), new T.Color(0xffffff), i, j],
      stripe
    );
  }
}
for (let s of ramps) {
  if (s < shortEvent.end) continue;
  let mat = new T.MeshBasicMaterial({
    map: texture(true),
    color: 0xa98663,
    side: T.DoubleSide,
  });
  surface(
    1,
    3,
    (i, j) => [
      place(s - 3 + j, split(s) + (i - 0.5) * 7, 0.06 + j * 0.105),
      new T.Color(0xffffff),
      i,
      j / 3,
    ],
    mat
  );
}
for (const { end } of summit.events) {
  let frame = new T.Group();
  scene.add(frame);
  frame.position.copy(place(end, 0));
  frame.name = "goal" + end;
  mesh(
    new T.PlaneGeometry(15, 1.3),
    banner("FINISH   //   KAI", true),
    frame
  ).position.y = 5.1;
  for (const x of [-7.3, 7.3])
    mesh(
      new T.CylinderGeometry(0.13, 0.16, 5.75, 6),
      new T.MeshLambertMaterial({ color: 0xa73020 }),
      frame
    ).position.set(x, 2.85, 0);
  for (let j = 0; j < 28; j++)
    mesh(
      new T.BoxGeometry(0.52, 0.05, 0.6),
      new T.MeshBasicMaterial({ color: j % 2 ? 0xfef5de : 0x262233 }),
      frame
    ).position.set(j * 0.51 - 6.88, 0.1, 0);
}
const bottles = Array.from({ length: 10 }, () =>
  mesh(
    new T.CylinderGeometry(0.072, 0.086, 0.32, 7),
    new T.MeshBasicMaterial({ color: 0xe9fdff })
  )
);
const flames = [];
for (let s = 1205; s < 1600; s += 3) {
  let glow = new T.Sprite(
    new T.SpriteMaterial({
      map: puff,
      transparent: true,
      depthWrite: false,
      color: 0xff5809,
      blending: T.AdditiveBlending,
    })
  );
  glow.position.copy(place(s, Math.sin(s) * 1.3 + (s % 2 ? 5 : -5), 0.44));
  scene.add(glow);
  flames.push(glow);
}
const sea = mesh(
  new T.PlaneGeometry(550, 500),
  new T.MeshBasicMaterial({ color: 0x3c9ead, side: T.DoubleSide })
);
sea.rotation.x = -Math.PI / 2;
// Keep the full descending rollout above water during the finish orbit.
sea.position.copy(place(2470, 0, -1.65));
const drops = [];
for (let s = 60; s < fullEvent.end; s += 90) {
  let o = mesh(
    new T.OctahedronGeometry(0.52),
    new T.MeshLambertMaterial({ color: 0x1024da, emissive: 0x010459 })
  );
  let glow = new T.Sprite(
    new T.SpriteMaterial({
      map: puff,
      color: 0x1b46ff,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  const pickupColor = [0xffd21a, 0xff3814, 0x2366ff, 0x45ff8b, 0xce54ff][
    drops.length % 5
  ];
  glow.material.color.setHex(pickupColor);
  o.material.color.setHex(pickupColor);
  o.material.emissive.setHex(pickupColor).multiplyScalar(0.24);
  glow.scale.setScalar(2.1);
  o.add(glow);
  o.position.copy(
    place(
      s,
      drops.length % 2 ? -2 : 2,
      1.35 + deck(s, drops.length % 2 ? -2 : 2)
    )
  );
  drops.push(o);
}
const loader = new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .setKTX2Loader(
    new KTX2Loader()
      .setTranscoderPath("./lib/jsm/libs/basis/")
      .detectSupport(renderer)
  );
const [bike, body] = await Promise.all(
  ["bike", "rider"].map((n) =>
    loader.loadAsync(n + ".glb").then((g) => g.scene)
  )
);
fitSaddle(bike);
const group = (p) => {
  let o = new T.Group();
  p.add(o);
  return o;
};
const molten = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: { clock: { value: 0 } },
  vertexShader:
    "varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying vec2 st;uniform float clock;
void main(){float v=st.y*2.+clock;float u=st.x*11.+sin(v);
float f=sin(u+sin(v*2.))+sin(v*3.+cos(u*2.))+cos(v+u*.6);
vec3 c=mix(vec3(.32,.026,.008),vec3(1.,.24,.015),smoothstep(-1.,.3,f));
gl_FragColor=vec4(mix(c,vec3(1.,.94,.26),smoothstep(.75,1.5,f)),1.);}`,
});
for (const sign of [-1, 1])
  surface(
    2,
    340,
    (i, j) => {
      const s = 1210 + j;
      return [
        place(s, sign * (lavaEdge(s) + i * 1.12), 0.065),
        new T.Color(),
        i / 2,
        j,
      ];
    },
    molten
  );
scene.traverse((o) => {
  if (
    o.isMesh &&
    o.material !== soil &&
    !o.material.transparent &&
    o !== sky &&
    o !== ridges &&
    o !== sea &&
    o.material !== molten &&
    o.geometry.attributes.position.count < 1600
  )
    o.castShadow = true;
});
const riders = Array.from({ length: 10 }, (_, i) => {
  const root = group(scene),
    lean = group(root),
    b = bike.clone(),
    r = clone(body);
  lean.add(b, r);
  b.traverse((o) => {
    if (!o.isMesh || !o.material.map) return;
    const base = o.material;
    o.material = new T.MeshLambertMaterial({ map: base.map });
    o.material.onBeforeCompile = (shader) => {
      shader.uniforms.paint = {
        value: new T.Color(
          [0x249fda, 0x2975b5, 0x2a7487, 0xf3973e, 0x73c13a][i % 5]
        ),
      };
      shader.fragmentShader =
        "uniform vec3 paint;\n" +
        shader.fragmentShader.replace(
          "#include <map_fragment>",
          `
       #include <map_fragment>
       if(diffuseColor.r>diffuseColor.g*1.65 && diffuseColor.r>.08)diffuseColor.rgb=paint*(diffuseColor.r+.16);
     `
        );
    };
  });
  r.position.set(0, 0.05, -0.16);
  const bone = (n) => r.getObjectByName(n);
  for (let name of ["spine", "spine1", "chest"]) bone(name).rotateX(0.31);
  bone("neck").rotateX(-0.59);
  const pivot = group(lean);
  pivot.position.set(0, 0.935, -0.16);
  pivot.add(r);
  r.position.set(0, -0.885, 0);
  pivot.rotation.x = 0.25;
  r.traverse((o) => {
    if (o.isMesh) {
      kit(o, i);
      o.frustumCulled = false;
    }
  });
  r.scale.setScalar(1);
  const wing = airframe(b);
  let shade = mesh(
    new T.PlaneGeometry(2.2, 2.55),
    new T.MeshBasicMaterial({
      map: shadow,
      color: 0xffffff,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: T.DoubleSide,
    })
  );
  shade.renderOrder = 1;
  shade.rotation.x = -1.42;
  const dust = Array.from({ length: 4 }, () => {
    let p = new T.Sprite(
      new T.SpriteMaterial({
        map: puff,
        color: 0xdec99d,
        transparent: true,
        depthWrite: false,
      })
    );
    scene.add(p);
    return p;
  });
  const bind = new Map();
  r.traverse((o) => {
    if (o.isBone) bind.set(o, o.quaternion.clone());
  });
  const stick = new T.Mesh(
    new T.CylinderGeometry(0.035, 0.045, 1.45, 7),
    new T.MeshLambertMaterial({ color: 0xb47238 })
  );
  lean.add(stick);
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  shade.material.visible = false;
  return { root, lean, b, r, bone, shade, wing, dust, bind, stick };
});
function aim(a, b, target) {
  const q = a.getWorldQuaternion(new T.Quaternion()),
    from = b.getWorldPosition(V()).sub(a.getWorldPosition(V())).normalize();
  const to = target.clone().sub(a.getWorldPosition(V())).normalize();
  a.quaternion.copy(
    a.parent
      .getWorldQuaternion(new T.Quaternion())
      .invert()
      .multiply(new T.Quaternion().setFromUnitVectors(from, to))
      .multiply(q)
  );
}
// Analytic two-link IK, with a knee or elbow pole to prevent joint flips.
function solve(a, b, c, goal, pole) {
  const origin = a.getWorldPosition(V()),
    joint = b.getWorldPosition(V()),
    tip = c.getWorldPosition(V());
  const l = origin.distanceTo(joint),
    m = tip.distanceTo(joint),
    axis = goal.clone().sub(origin);
  const d = clamp(axis.length(), Math.abs(l - m) + 0.001, l + m - 0.001);
  axis.normalize();
  const along = (l * l - m * m + d * d) / (2 * d),
    across = Math.sqrt(Math.max(0, l * l - along * along));
  const bend = pole.sub(origin);
  bend.addScaledVector(axis, -bend.dot(axis)).normalize();
  aim(a, b, origin.addScaledVector(axis, along).addScaledVector(bend, across));
  aim(b, c, goal);
}
// Integrate a smoothstep over the last 200 ms. Short holds and interrupted
// transitions retain their contributions until they naturally fade out.
function poseMix(trail) {
  const mix = Array(9).fill(0);
  let previous = 0;
  for (let n = 0; n < trail.length; n++) {
    const u = (n + 1) / 12;
    const weight = u * u * (3 - 2 * u);
    mix[Number(trail[trail.length - 1 - n])] += weight - previous;
    previous = weight;
  }
  return mix;
}
let follow = null;
export function draw(g, id, menu) {
  if (g.riders.some((a) => a.roll))
    g = {
      ...g,
      riders: g.riders.map((a) => (a.roll ? { ...a, s: a.s + a.roll } : a)),
    };
  let p = g.riders[id],
    d = p.s;
  molten.uniforms.clock.value = g.t * 1.6;
  sun.target.position.copy(place(d, p.x, deck(d, p.x)));
  sun.position.copy(sun.target.position).add(V(23, 36, 10));
  const cave = d > 1200 && d < 1573;
  scene.background.setHex(cave ? 0x522b1f : d > 2250 ? 0x8db6bc : 0x7f97af);
  if (cave)
    scene.background.lerp(
      new T.Color(0x7f97af),
      T.MathUtils.smoothstep(d, 1510, 1573)
    );
  scene.fog.color.copy(scene.background);
  scene.fog.far = cave ? clamp(50 + (d - 1540) * 2, 50, 128) : 128;
  scene.fog.near = cave ? 6 : 15;
  for (let f of flames) {
    f.visible = Math.abs(d + f.position.z) < 42;
    if (f.visible) {
      let k = 0.5 + 0.5 * Math.sin(g.t * 7 + f.position.z);
      f.scale.set(2.5, 1.5 + 2.8 * k, 1);
      f.material.opacity = 0.6 + 0.34 * k;
    }
  }
  sea.visible = d > 2060;
  scene.getObjectByName("goal" + shortEvent.end).visible = g.end === shortEvent.end;
  const shots = g.shots || [];
  bottles.forEach((b, j) => {
    const shot = shots[j];
    b.visible = !!shot;
    if (!shot) return;
    const a = g.riders[shot.from],
      t = g.riders[shot.to],
      u = clamp((g.t - shot.at) / 0.86, 0, 1);
    b.position.copy(
      place(
        a.s + (t.s - a.s) * u,
        a.x + (shot.x - a.x) * u,
        1 +
          deck(a.s, a.x) * (1 - u) +
          deck(t.s, t.x) * u +
          Math.sin(Math.PI * u) * 1.6
      )
    );
    b.rotation.x = u * 14;
  });
  ridges.visible = !cave || d > 1540;
  ridges.position.set(curve(d), slope(d) - 55, -d);
  for (let [i, o] of drops.entries()) {
    o.rotation.y = g.t * 4;
    o.visible = i >= p.pick && i * 90 + 60 > d - 1;
  }
  // A one-rider training jump reuses the ten-rider menu scene.
  for (let i = g.riders.length; i < riders.length; i++) {
    const rig = riders[i];
    rig.root.visible = rig.shade.visible = false;
    for (const particle of rig.dust) particle.visible = false;
  }
  for (let a of g.riders) {
    let { root, lean, b, bone, wing, shade } = riders[a.i];
    root.visible = shade.visible =
      (Math.abs(a.s - d) < 120 ||
        a.wreck.some((part) => Math.abs(part.s - d) < 120)) &&
      (a.crash || a.i === id || a.s >= d - 1.6 || Math.abs(a.x - p.x) > 2.6);
    if (!a.crash && a.i !== id && a.s < d - 0.55 && Math.abs(a.x - p.x) < 0.72)
      root.visible = shade.visible = false;
    riders[a.i].dust.forEach((particle, j) => {
      const u = (g.t * 1.75 + j / 4 + a.i * 0.17 + 10) % 1;
      particle.visible = (detail>1 || j%2===0) && root.visible && a.v > 10 && a.h < 0.2 && a.s - d < 35;
      if (!particle.visible) return;
      particle.position.copy(
        place(
          a.s - 0.7 - u * 2.35,
          a.x + Math.sin(j * 4) * u * 0.5,
          0.12 + u * 0.44
        )
      );
      particle.scale.setScalar(0.41 + u * 0.91);
      particle.material.opacity = (1 - u) * (a.i === id ? 0.16 : 0.36);
    });
    if (!root.visible) continue;
    if (a.crash) {
      b.visible = riders[a.i].r.visible = true;
      wing.deploy(0, a.s / 0.372, 0, 0);
    }
    let s = a.s,
      theta = s / 0.372;
    for (const [joint, q] of riders[a.i].bind) joint.quaternion.copy(q);
    const pivot = riders[a.i].r.parent;
    const strike = Math.sin((Math.PI * a.arm) / 0.42);
    const stick = riders[a.i].stick;
    stick.visible = a.attack === 4 && strike > 0 && !a.crash;
    stick.position.set(-a.side * (0.55 + strike * 0.75), 1.27, 0.28);
    stick.rotation.z = 1.55;

    if (a.crash && a.wreck?.length) {
      const [person, bike] = a.wreck;
      // Use the identical orientation for live bodies and delayed limb samples.
      function tumble(node, part, angle, settled = part.settledTilt) {
        const roll = part.rollAxis ?? 0;
        node.rotation.set(
          angle * (1 - 0.76 * Math.abs(roll)),
          angle * (part.yawAxis ?? 0),
          angle * roll
        );
        // A side swipe rolls the rider onto the shoulder. The bike can
        // continue spinning independently while the body slides downhill.
        if (part === person && part.kind === "side")
          settled = Math.max(settled, T.MathUtils.smoothstep(Math.abs(angle), 1, 2.2));
        if (settled) {
          const side = Math.sign(roll || part.yawAxis || 1);
          const rest = new T.Quaternion().setFromEuler(
            new T.Euler(0, part.yawAxis * 2, (side * Math.PI) / 2)
          );
          node.quaternion.slerp(rest, settled);
        }
      }
      root.rotation.set(0, Math.PI, 0);
      lean.rotation.set(0, 0, 0);
      lean.position.set(0, 0, 0);
      root.position.copy(place(s, a.x, 0));
      for (const [node, part] of [
        [pivot, person],
        [b, bike],
      ]) {
        node.position.copy(
          root.worldToLocal(place(part.s, part.x, part.y - slope(part.s)))
        );
        tumble(node, part, part.angle);
        if (node === b) {
          // Bike coordinates originate at ground level, debris at the centre.
          node.position.sub(V(0, 0.45, 0).applyQuaternion(node.quaternion));
          node.position.y -= 0.23 * (part.settledTilt || 0);
        }
      }
      const rig = riders[a.i];
      if (!rig.points || a.crash > rig.lastCrash || g.t < rig.lastTime) {
        rig.points = new Map();
        rig.frame = -1;
      }
      rig.lastCrash = a.crash;
      rig.lastTime = g.t;
      const pos = pivot.position.clone(),
        orientation = pivot.quaternion.clone();
      // Project particles against the closest face, never lift a limb to a
      // platform top when the pelvis is beside or below the deck.
      function constrain(point) {
        let d = -point.z,
          x = point.x - curve(d);
        for (const [start, end, w] of platforms) {
          if (d < start - 0.06 || d > end + 0.06) continue;
          const center = start === 438 ? 0 : split(d);
          const height = deck(
            clamp(d, start, end),
            start === 438 ? 0 : split(clamp(d, start, end))
          );
          if (
            Math.abs(x - center) > w + 0.06 ||
            point.y >= slope(d) + height + 0.06
          )
            continue;
          const distances = [
            d - start + 0.06,
            end - d + 0.06,
            w + 0.06 - Math.abs(x - center),
            slope(d) + height + 0.06 - point.y,
          ];
          const face = distances.indexOf(Math.min(...distances));
          if (face < 2) {
            d = face === 0 ? start - 0.061 : end + 0.061;
            point.z = -d;
          } else if (face === 2)
            point.x =
              curve(d) + center + Math.sign(x - center || 1) * (w + 0.061);
          else point.y = slope(d) + height + 0.06;
        }
        point.y = Math.max(point.y, slope(d) + 0.06);
      }
      const limbs = ["L", "R"].flatMap((side) =>
        [
          ["upperarm", "forearm", "hand"],
          ["thigh", "calf", "foot"],
        ].map((names) => names.map((n) => bone(n + "_" + side)))
      );
      const neck = bone("neck"),
        head = bone("head");
      function integrate(node, anchor) {
        const world = node.getWorldPosition(V());
        let q = rig.points.get(node);
        if (!q) {
          q = {
            p: world.clone(),
            prev: world.clone(),
            length: anchor.distanceTo(world),
          };
          rig.points.set(node, q);
        }
        const velocity = q.p
          .clone()
          .sub(q.prev)
          .multiplyScalar(0.87)
          .clampLength(0, 0.42);
        q.prev.copy(q.p);
        q.p.add(velocity);
        q.p.y -= 19 / 3600;
        for (let it = 0; it < 5; it++) {
          const dir = q.p.clone().sub(anchor).normalize();
          q.p.copy(anchor).addScaledVector(dir, q.length);
          constrain(q.p);
        }
        return q.p;
      }
      const legSide = upper =>
        upper === bone("thigh_L") ? 1 : upper === bone("thigh_R") ? -1 : 0;
      const restingLeg = side => V(side * 0.09, -0.75, -0.12);
      for (const [frame, d, x, y, angle, settled] of person.path || []) {
        if (frame <= rig.frame) continue;
        rig.frame = frame;
        pivot.position.copy(root.worldToLocal(place(d, x, y - slope(d))));
        tumble(pivot, person, angle, settled);
        for (const [upper, lower, tip] of limbs) {
          const elbow = integrate(lower, upper.getWorldPosition(V()));
          const ankle = integrate(tip, elbow);
          const side = legSide(upper);
          if (!side) continue;
          // Advance once per recorded physics tick, including missed frames.
          const local = ankle.clone().sub(upper.getWorldPosition(V()))
            .applyQuaternion(pivot.getWorldQuaternion(new T.Quaternion()).invert());
          const desired = V(
            side * clamp(side * local.x, 0.035, 0.23),
            clamp(local.y, -0.91, -0.48),
            clamp(local.z, -0.49, 0.32)
          );
          const foot = rig.points.get(tip);
          const length = rig.points.get(lower).length + foot.length;
          desired.clampLength(0.52, length * 0.95);
          foot.offset ??= restingLeg(side);
          foot.from ??= V();
          foot.from.copy(foot.offset);
          foot.offset.lerp(desired, 1 - Math.exp(-12 / 60));
        }
        if (head) integrate(head, neck.getWorldPosition(V()));
      }
      pivot.position.copy(pos);
      pivot.quaternion.copy(orientation);
      for (const [upper, lower, tip] of limbs) {
        const elbow = rig.points.get(lower),
          hand = rig.points.get(tip);
        const side = legSide(upper);
        const origin = upper.getWorldPosition(V());
        if (side) {
          // The knee hinge follows the pelvis throughout the tumble.
          const q = pivot.getWorldQuaternion(new T.Quaternion());
          // Sample between fixed solver ticks when packet timing is uneven.
          const offset = hand?.from
            ? hand.from.clone().lerp(hand.offset, person.phase ?? 1)
            : restingLeg(side);
          const target = offset.applyQuaternion(q).add(origin);
          const pole = V(side * 0.12, 0, 1).applyQuaternion(q).add(origin);
          solve(upper, lower, tip, target, pole);
          continue;
        }
        if (!elbow || !hand) continue;
        const length = elbow.length + hand.length;
        const target = hand.p
          .clone()
          .sub(origin)
          .clampLength(0.32 * length, 0.985 * length)
          .add(origin);
        solve(upper, lower, tip, target, elbow.p.clone());
      }
      if (head && rig.points.has(head)) {
        const original = neck.quaternion.clone();
        aim(neck, head, rig.points.get(head).p);
        neck.quaternion.copy(original.rotateTowards(neck.quaternion, 0.63));
      }
      shade.visible = false;
      continue;
    }
    riders[a.i].points = null;
    b.position.set(0, 0, 0);
    b.rotation.set(0, 0, 0);
    pivot.position.set(0, 0.935, -0.16);
    const phase = a.cadence ?? theta * 0.32,
      pace = clamp(a.v / 20, 0, 1),
      bob = Math.sin(phase * 2) * 0.026 * pace;
    const hit = (a.stagger || 0) / 0.42,
      landing = Math.sin((Math.PI * (a.land || 0)) / 0.27);
    const pedal = riders[a.i].r.parent;
    pedal.position.y = Math.max(
      0.968,
      0.982 + 0.55 * bob - 0.022 * landing - 0.03 * (a.charge || 0)
    );
    pedal.rotation.z = 0.05 * Math.sin(phase) * pace - a.dx * 0.012;
    pedal.rotation.y = -a.side * strike * (a.attack === 2 ? 0.09 : 0.52);
    root.position.copy(
      place(
        s,
        a.x,
        deck(s, a.x) + a.h + 0.06 - ((a.fork || 0) + (a.rear || 0)) * 0.5
      )
    );
    root.rotation.y =
      Math.PI - Math.atan((curve(s + 2) - curve(s - 2)) / 4 + a.dx * 0.036);
    root.rotation.order = "YXZ";
    root.rotation.x =
      a.h && !a.wing ? -(a.pitch || 0) : -Math.atan(wheelGrade(s, a.x));
    riders[a.i].r.parent.rotation.x =
      0.36 +
      0.16 * pace +
      0.24 * (a.charge || 0) -
      0.26 * (a.weight || 0) +
      0.12 * landing +
      0.04 * Math.sin(phase) +
      0.12 * clamp(a.h, 0, 1) -
      0.37 * Math.sin((Math.PI * a.arm) / 0.42);
    shade.position.copy(place(s, a.x - 0.21, deck(s, a.x) + 0.104));
    shade.material.opacity = 0.58 / (1 + a.h * 0.6);
    shade.rotation.x = -Math.PI / 2 - Math.atan(wheelGrade(s, a.x));
    lean.rotation.z = a.crash
      ? 1.43 * Math.min(1, (1.35 - a.crash) * 6, a.crash * 5)
      : a.dx * 0.045 +
        hit * Math.sin(hit * 10) * 0.22 +
        0.024 * pace * Math.sin(phase);
    const u = clamp(a.trick / 0.72, 0, 1);
    // Ease angular velocity while preserving a complete signed revolution.
    const rotation = Math.sign(a.turn || 1) * u * u * (3 - 2 * u) * Math.PI * 2;
    // Remaining time counts down. Positive pitch drops the front wheel (+Z).
    lean.rotation.x = Math.abs(a.turn) === 2 ? 0 : -rotation;
    lean.rotation.y = Math.abs(a.turn) === 2 ? rotation : 0;
    if (a.attack === 3) lean.rotation.z += a.side * strike * 0.64;
    const mix = poseMix(a.poseTrail || "");
    if (a.previousTrail !== undefined) {
      const before = poseMix(a.previousTrail);
      for (let i = 1; i <= 8; i++)
        mix[i] = T.MathUtils.lerp(before[i], mix[i], a.blend);
    }
    const high = mix[2],
      extended = mix[5] + mix[8],
      ride = 1 - high - extended,
      pedalsOrOneLeg = ride - mix[3] - mix[4],
      tuck = 4 * high * pedalsOrOneLeg;
    pedal.position.set(
      0,
      pedal.position.y * ride + 1.81 * high + 1.12 * extended,
      -0.16 * ride + 0.3 * high - 0.38 * extended
    );
    pedal.rotation.x = pedal.rotation.x * ride - 0.14 * high + 1.07 * extended;
    pedal.rotation.z = T.MathUtils.lerp(pedal.rotation.z, 0.46, mix[3]);
    // Shift weight before clearing the top tube or swinging over the bars.
    const hop = mix[4],
      can = mix[3],
      table = 1.13 * mix[7];
    const overBars = 4 * hop * pedalsOrOneLeg;
    pedal.position.y += 0.21 * hop + 0.16 * overBars + 0.12 * can;
    pedal.position.z += 0.29 * hop + 0.09 * can;
    pedal.position.x = 0.14 * can;
    pedal.rotation.x -= 0.55 * hop + 0.44 * mix[6];
    lean.rotation.z += table;
    // Rotate around the bike and rider centre of mass, never the wheel contact patch.
    lean.position.set(
      0.84 * Math.sin(table) * Math.cos(lean.rotation.y),
      0.84 * (1 - Math.cos(lean.rotation.x) * Math.cos(table)),
      -0.84 *
        (Math.sin(lean.rotation.x) * Math.cos(table) +
          Math.sin(table) *
            Math.cos(lean.rotation.x) *
            Math.sin(lean.rotation.y))
    );
    const open = a.wing ? clamp(Math.min(s - 2120, 2310 - s) / 32, 0, 1) : 0;
    const cockpit = wing.deploy(open, theta, a.fork, a.rear);
    pedal.position.z -= 0.07 * cockpit;
    pedal.position.y -= 0.036 * cockpit;
    pedal.rotation.x = T.MathUtils.lerp(pedal.rotation.x, 0.82, cockpit);
    lean.rotation.z += a.dx * 0.031 * cockpit;
    riders[a.i].r.visible = true;
    b.getObjectByName("cranks").rotation.x = phase;
    for (let side of ["L", "R"]) {
      let sign = side === "L" ? 1 : -1;
      const at = (x, y, z) => lean.localToWorld(V(sign * x, y, z));
      const crank = b.getObjectByName("pedal_" + side);
      crank.rotation.x = -phase;
      const goal = crank
        .getWorldPosition(V())
        .add(
          lean.localToWorld(V(0, 0.086, -0.072)).sub(lean.getWorldPosition(V()))
        );
      if (a.attack === 2 && !a.pose && !a.trick && sign === -a.side) {
        const boot = kickPose(a.arm);
        goal.lerp(at(0.86, boot.height, boot.forward), boot.blend);
      }
      if (cockpit) goal.lerp(at(0.152, 0.437, 0.145), cockpit);
      const leg = sign > 0 ? mix[1] : 0;
      const lifted = leg + high + mix[3] + mix[4] + extended;
      if (lifted) {
        goal.multiplyScalar(1 - lifted);
        if (leg) goal.addScaledVector(at(0.79, 0.81, -0.15), leg);
        if (high) goal.addScaledVector(at(0.19, 1.055, 0.405), high);
        if (mix[3])
          goal.addScaledVector(
            at(sign * 0.66, 0.82 + sign * 0.16, 0.14),
            mix[3]
          );
        if (mix[4]) goal.addScaledVector(at(0.17, 1.18, 0.82), mix[4]);
        if (extended) goal.addScaledVector(at(0.18, 1.08, -1.16), extended);
        // Lift before crossing the frame, then extend past the grips.
        const cross = 4 * can * (pedalsOrOneLeg + 0.12 * extended);
        goal.addScaledVector(
          at(
            0.06 * overBars + (sign > 0 ? 0.26 : 0.08) * cross,
            0.38 * overBars + (sign < 0 ? 0.43 : 0.24) * cross,
            (sign > 0 ? -0.12 : 0.18) * cross
          ).sub(lean.getWorldPosition(V())),
          1
        );
        // Tuck before stepping onto the bars, clearing the grips as the
        // extended leg returns. Reverse the arc when leaving Cliff Hanger.
        if (tuck > 0) {
          goal.addScaledVector(
            at(0.1, 0.18, -0.07).sub(lean.getWorldPosition(V())),
            tuck
          );
        }
        // Route the feet around the saddle between forward and rear extensions.
        const arc = 4 * extended * (mix[4] + high);
        if (arc)
          goal.addScaledVector(
            at(0.34, -0.36, 0).sub(lean.getWorldPosition(V())),
            arc
          );
      }
      // Open the knee as the foot leaves or approaches a raised pedal.
      // Keep the original One Legger at full extension.
      const openKnee = 0.32 * 4 * leg * (pedalsOrOneLeg - mix[1]) + 0.1 * tuck;
      solve(
        bone("thigh_" + side),
        bone("calf_" + side),
        bone("foot_" + side),
        goal,
        // Follow the hips up to the bars. A fixed riding pole falls behind
        // the raised ankle and makes both knees fold across the frame.
        at(
          0.16 + 0.21 * can + 0.24 * mix[4] + 0.09 * high + openKnee,
          0.57 +
            1.23 * hop +
            0.64 * overBars +
            (sign > 0 ? 0.85 : 0.32) * can +
            0.86 * high,
          0.45 + 0.54 * high + 0.18 * can
        )
      );
      // Rotate the shoe with the leg instead of folding it toward the shin.
      const toePitch = -0.31 + 1.33 * hop - 1.48 * extended;
      aim(
        bone("foot_" + side),
        bone("toe_" + side),
        bone("foot_" + side)
          .getWorldPosition(V())
          .add(
            lean
              .localToWorld(
                V(
                  sign * 0.08 * can,
                  0.15 * Math.sin(toePitch),
                  0.15 * Math.cos(toePitch)
                )
              )
              .sub(lean.getWorldPosition(V()))
          )
      );
      // Signature keeps one hand on the bike through the extension.
      const spread = mix[6] + (sign > 0 ? mix[8] : 0);
      const toss =
        a.attack !== 2 && sign === -a.side
          ? Math.sin((Math.PI * a.arm) / 0.42)
          : 0;
      solve(
        bone("upperarm_" + side),
        bone("forearm_" + side),
        bone("hand_" + side),
        toss && a.attack !== 5
          ? at(0.3 + toss * 0.59, 1.24, 0.26)
          : a.settled && !a.missed && a.outro - a.settled > 0.42 && sign === 1
            ? at(0.52, 1.95, 0.18)
            : at(0.305, 1.015 + toss * 0.59, 0.458 + toss * 0.18)
                .multiplyScalar(1 - high - spread)
                .addScaledVector(at(0.78, 2.16, 0), high)
                .addScaledVector(at(0.78, 1.46, 0), spread),
        at(0.47, 1.02, 0.2)
      );
    }
  }
  const eye = place(d, p.x, deck(d, p.x)),
    dir = place(d + 8, p.x, deck(d, p.x)).sub(eye);
  dir.y = 0;
  dir.normalize();
  const fly = clamp(p.h / 4, 0, 1) * (p.wing ? 1 : 0);
  const speed = clamp(p.v / 25, 0, 1),
    air = clamp(p.h / 2, 0, 1) * (1 - fly);
  const bend = curve(d + 10) + curve(d - 10) - 2 * curve(d);
  const target = {
    time: g.t,
    d,
    side: p.x,
    yaw: Math.atan2(dir.x, -dir.z),
    grade: (slope(d + 12) - slope(d)) / 12,
    roll: clamp(-p.dx * 0.014 - bend * 0.032, -0.18, 0.18),
    height: p.h + deck(d, p.x),
  };
  let dt = follow ? g.t - follow.time : 1;
  if (g.cameraDelta != null && dt >= 0 && dt < .35) dt=g.cameraDelta;
  if (menu || !follow || dt < 0 || dt > 0.35 || Math.abs(d - follow.d) > 10)
    follow = { ...target };
  for (const [field, hz] of Object.entries({
    side: 10,
    yaw: 9,
    grade: 6,
    roll: 7,
    height: 12,
  }))
    follow[field] +=
      (target[field] - follow[field]) * (1 - Math.exp(-hz * Math.max(0, dt)));
  follow.time = g.t;
  follow.d = d;
  dir.set(Math.sin(follow.yaw), 0, -Math.cos(follow.yaw));
  camera.fov = 55 + speed * 5 + fly * 3;
  camera.updateProjectionMatrix();
  camera.position
    .copy(eye)
    .addScaledVector(
      dir,
      menu ? -3.35 : -2.76 - 0.27 * speed - fly * 1.95 - air * 0.7
    );
  camera.position.x += menu ? 1.55 : clamp(follow.side - p.x, -0.74, 0.74);
  camera.position.y +=
    2.29 +
    follow.height -
    deck(d, p.x) +
    fly * 1.35 +
    air * (1.34 + 2.1 * T.MathUtils.smoothstep(d, 1800, 1880)) +
    0.045 * Math.sin(p.cadence || 0) * speed;
  // The bike can clear a corner while the trailing camera is still
  // alongside the wall. Keep the lens on the open side until it clears.
  const lens = -camera.position.z;
  for (const [start, end, width] of platforms) {
    if (lens < start || lens > end + 2 || menu) continue;
    const s = Math.min(lens, end);
    const branch = start === 438 ? 0 : split(s);
    const top = slope(s) + deck(s, branch);
    const offset = camera.position.x - curve(s) - branch;
    if (camera.position.y > top + 0.2 || Math.abs(offset) < width - 1.5)
      continue;
    const clearance = Math.max(0, width + 0.45 - Math.abs(offset));
    camera.position.x +=
      Math.sign(offset) *
      clearance *
      (1 - T.MathUtils.smoothstep(lens, end, end + 2));
  }
  eye.addScaledVector(dir, 5);
  eye.y +=
    0.72 +
    p.h +
    fly * 0.26 +
    clamp(follow.grade * 2.15, -0.88, 0.3) -
    air * (1.33 + 2.3 * T.MathUtils.smoothstep(d, 1800, 1880));
  // Once detached, the rider moves independently of the frozen race cursor.
  const fallen = p.crash && !p.quick && p.wreck?.[0];
  if (fallen && !menu && !p.finish) {
    const blend = T.MathUtils.smoothstep(1.35 - p.crash, 0, 0.18);
    const focus = place(fallen.s, fallen.x, fallen.y - slope(fallen.s));
    const chase = place(fallen.s - 4, fallen.x, 2.8);
    chase.y = Math.max(chase.y, focus.y + 2);
    camera.position.lerp(chase, blend);
    eye.lerp(focus, blend);
  }
  if (menu) eye.x -= 2;
  if (p.finish) {
    const t = T.MathUtils.smoothstep(p.outro, 0, 1.6),
      theta = t * 2.42;
    camera.position.lerp(
      place(
        d - 4.2 * Math.cos(theta),
        p.x + 4.2 * Math.sin(theta),
        2.1 + p.h * 0.72
      ),
      t
    );
    eye.lerp(place(d, p.x, 1.25 + p.h), t);
  }
  const finishBanner = scene.getObjectByName("goal" + g.end).children[0];
  finishBanner.visible = !(
    camera.position.z > -g.end &&
    d >= g.end - 0.1 &&
    camera.position.y > slope(g.end) + 3
  );
  gate.visible = d < 4;
  gate.position.y = -Math.min(1.3, Math.max(0, g.t) * 5);
  sky.position.copy(camera.position);
  sky.visible = !cave || d > 1540;
  camera.lookAt(eye);
  camera.rotateZ(follow.roll);
  if(detail<3 && ++passes%(detail===1?4:2)===0)renderer.shadowMap.needsUpdate=true;
  present(scene, camera, g.t, cave, p.v);
}
