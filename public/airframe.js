import * as T from "three";

const mix = T.MathUtils.lerp,
  ramp = T.MathUtils.smoothstep;
const V = (...v) => new T.Vector3(...v);

// The saddle, clamp and top tube are baked into two quantized bike meshes.
// Work once in metric bike space, preserving the original UVs and wheel geometry.
export function fitSaddle(bike) {
  bike.updateMatrixWorld(true);
  for (const name of ["body", "fittings_1"]) {
    const mesh = bike.getObjectByName(name),
      geo = mesh.geometry,
      old = geo.attributes.position;
    const vertices = [];
    for (let i = 0; i < old.count; i++) {
      const p = mesh.localToWorld(V().fromBufferAttribute(old, i));
      if (p.y > 0.65 && p.z < 0.15) {
        const t = 1 - ramp(p.z, 0, 0.15);
        // Short, narrow nose leaves room for alternating thighs.
        if (p.y > 0.99) {
          p.z -= 0.072 * ramp(p.z, -0.21, -0.03);
          p.x *= 0.84;
        }
        const y =
          p.y > 0.99
            ? 0.71 + (p.y - 0.99) * 0.72
            : 0.65 + ((p.y - 0.65) * 0.06) / 0.34;
        p.y = mix(p.y, y, t);
      }
      vertices.push(...mesh.worldToLocal(p).toArray());
    }
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
  }
}

const ivory = 0xf2eee3,
  blue = 0x1870a3,
  ink = 0x10243b,
  steel = 0x53657a,
  orange = 0xff521c,
  gold = 0xffbf21;
const hull = new T.MeshPhongMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  shininess: 34,
  flatShading: true,
});
const light = new T.MeshBasicMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
// Batch each rigid panel separately. Local Z points down the course.
function part(name, build, material = hull) {
  const points = [],
    colors = [];
  function face(c, ...vs) {
    const color = new T.Color(c);
    for (let i = 2; i < vs.length; i++)
      for (const p of [vs[0], vs[i - 1], vs[i]]) {
        points.push(...p);
        colors.push(color.r, color.g, color.b);
      }
  }
  function strip(a, b, c) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      face(typeof c === "function" ? c(i) : c, a[i], a[j], b[j], b[i]);
    }
  }
  // Cross sections follow the spine from exhaust to nose.
  function loft(rows, count = 12) {
    let prev;
    for (const [z, y, w, h, c] of rows) {
      const ring = Array.from({ length: count }, (_, i) => {
        const t = ((i + 0.5) * 2 * Math.PI) / count;
        return [w * Math.cos(t), y + h * Math.sin(t), z];
      });
      if (prev) strip(prev, ring, c);
      prev = ring;
    }
  }
  function foil(a, b, color) {
    const section = ([x, y, z, chord, h]) => [
      [x, y, z],
      [x, y + h, z - 0.26 * chord],
      [x, y + 0.6 * h, z - 0.69 * chord],
      [x, y, z - chord],
      [x, y - h * 0.52, z - 0.31 * chord],
    ];
    strip(section(a), section(b), (i) =>
      i === 0 ? ivory : i === 3 ? ink : color
    );
  }
  build(face, loft, foil);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const m = new T.Mesh(geometry, material);
  m.name = name;
  return m;
}
const spine = part("keel", (_, loft) => {
  loft([
    [-1.84, 0.77, 0, 0],
    [-1.61, 0.78, 0.125, 0.095, orange],
    [-1.29, 0.75, 0.22, 0.155, ink],
    [-1.12, 0.7, 0.245, 0.18, steel],
    [-0.65, 0.65, 0.35, 0.33, ivory],
    [-0.32, 0.56, 0.395, 0.27, blue],
    [0.4, 0.53, 0.39, 0.31, (i) => (i < 6 ? blue : ink)],
    [0.7, 0.58, 0.32, 0.32, orange],
    [1.24, 0.63, 0.24, 0.21, ivory],
    [1.52, 0.68, 0.135, 0.11, orange],
    [1.78, 0.7, 0, 0, ink],
  ]);
});
const nose = part("windscreen", (_, loft) => {
  loft([
    [0.48, 0.8, 0, 0],
    [0.57, 0.82, 0.3, 0.28, ink],
    [0.71, 0.85, 0.315, 0.38, 0x126783],
    [0.78, 0.84, 0.3, 0.36, 0x54d6ee],
    [1.14, 0.78, 0.197, 0.16, 0x124b68],
    [1.29, 0.74, 0, 0, ink],
  ]);
});
// Sliding hood nests in the dorsal fairing before extending over the pilot.
const hood = part(
  "sliding canopy",
  (face) => {
    const rows = [
      [-0.78, 0.22, 0.21],
      [-0.55, 0.38, 0.48],
      [-0.22, 0.44, 0.6],
      [0.32, 0.44, 0.65],
      [0.55, 0.41, 0.58],
      [0.87, 0.29, 0.3],
      [1.04, 0.18, 0.12],
    ];
    function point([z, w, h], j) {
      const a = (j * Math.PI) / 14;
      return [w * Math.cos(a), 0.84 + h * Math.sin(a), z];
    }
    for (let i = 1; i < rows.length; i++)
      for (let j = 0; j < 14; j++) {
        const a = rows[i - 1],
          b = rows[i];
        face(
          j === 0 || j === 13 || i === 1 ? ink : j === 5 ? 0x68cddd : 0x167595,
          point(a, j),
          point(b, j),
          point(b, j + 1),
          point(a, j + 1)
        );
      }
  },
  new T.MeshPhongMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.61,
    side: T.DoubleSide,
    depthWrite: false,
    shininess: 80,
  })
);
const wing = part("swept wing", (face, loft, foil) => {
  const sections = [
    [0, 0, 0.28, 1.05, 0.1],
    [0.58, 0.025, 0.13, 0.96, 0.08],
    [1.36, 0.1, -0.38, 0.55, 0.055],
    [1.45, 0.115, -0.44, 0.52, 0.05],
    [1.54, 0.13, -0.51, 0.49, 0.05],
    [1.93, 0.19, -0.8, 0.31, 0.035],
    [2.12, 0.24, -0.94, 0.235, 0.026],
  ];
  for (let i = 1; i < sections.length; i++)
    foil(
      sections[i - 1],
      sections[i],
      [0, blue, ivory, ink, gold, orange, ink][i]
    );
  face(
    orange,
    [2.12, 0.23, -0.94],
    [2.22, 0.55, -1.16],
    [2.22, 0.55, -1.25],
    [2.12, 0.23, -1.175]
  );
  face(
    ink,
    [0.69, 0.105, -0.54],
    [1.29, 0.146, -0.77],
    [1.18, 0.14, -0.793],
    [0.72, 0.109, -0.66]
  );
});
const cowl = part("dorsal fairing", (_, loft) => {
  loft([
    [-1.77, 0.76, 0, 0],
    [-1.36, 0.81, 0.19, 0.12, blue],
    [-0.8, 0.91, 0.26, 0.23, ivory],
    [-0.68, 0.92, 0.235, 0.245, orange],
    [-0.54, 0.91, 0.2, 0.205, ink],
    [-0.5, 0.9, 0, 0, ink],
  ]);
});
const fin = part("tail vane", (face, loft, foil) => {
  foil([-0.24, 0, 0.24, 0.68, 0.053], [0.66, 0.08, -0.28, 0.27, 0.028], orange);
  const point = (h, z) => [0.28 * h, h, z];
  const rows = [
    [0, 0.38, -0.39],
    [0.4, 0.01, -0.43],
    [0.47, -0.06, -0.44],
    [0.65, -0.22, -0.47],
  ];
  for (let i = 1; i < rows.length; i++) {
    const [a, b, c] = rows[i - 1],
      [d, e, f] = rows[i];
    face(
      [0, ink, ivory, orange][i],
      point(a, b),
      point(a, c),
      point(d, f),
      point(d, e)
    );
  }
});
const duct = part("turbine duct", (_, loft) => {
  loft(
    [
      [-0.23, 0, 0.225, 0.225],
      [-0.25, 0, 0.27, 0.27, steel],
      [-0.18, 0, 0.31, 0.31, ink],
      [-0.08, 0, 0.326, 0.326, orange],
      [0.14, 0, 0.326, 0.326, blue],
      [0.55, 0, 0.29, 0.29, ivory],
      [0.68, 0, 0.26, 0.26, orange],
      [0.68, 0, 0.195, 0.195, ink],
      [0.55, 0, 0, 0, steel],
    ],
    20
  );
  loft(
    [
      [-0.245, 0, 0, 0],
      [-0.24, 0, 0.225, 0.225, ink],
    ],
    20
  );
});
const exhaust = part(
  "thrust ring",
  (_, loft) => {
    loft(
      [
        [-0.262, 0, 0.12, 0.12],
        [-0.262, 0, 0.2, 0.2, 0xff8427],
        [-0.262, 0, 0.218, 0.218, 0xffed91],
      ],
      20
    );
    loft([
      [-0.36, 0, 0, 0],
      [-0.265, 0, 0.075, 0.075, 0xffe6a1],
    ]);
  },
  light
);
const fairing = part("cockpit rail", (face) => {
  const rows = [
    [-1.12, 0.64, 0.14, 0.64],
    [-0.55, 0.97, 0.31, 0.35],
    [-0.12, 0.9, 0.36, 0.25],
    [0.43, 0.88, 0.36, 0.24],
    [0.75, 0.97, 0.285, 0.35],
    [1.35, 0.72, 0.155, 0.62],
  ];
  for (let i = 1; i < rows.length; i++) {
    const profile = ([z, h, w, y]) => [
      [w * 0.55, h, z],
      [w, h - 0.055, z],
      [w + 0.025, h - 0.17, z],
      [w + 0.015, y, z],
      [w * 0.48, y - 0.05, z],
    ];
    const a = profile(rows[i - 1]),
      b = profile(rows[i]);
    for (let j = 0; j < 4; j++)
      face([ink, orange, ivory, steel][j], a[j], b[j], b[j + 1], a[j + 1]);
  }
});
const brace = new T.Mesh(
  new T.CylinderGeometry(0.036, 0.054, 1, 7),
  new T.MeshPhongMaterial({ color: steel })
);
const up = V(0, 1, 0);
// The two existing wheel hubs become the turbine axes. Keep all moving parts
// on a reversible distance timeline so remote snapshots need no animation clock.
export function airframe(bike) {
  const frame = new T.Group();
  frame.name = "flight assembly";
  bike.add(frame);
  const hull = spine.clone(),
    glass = nose.clone(),
    back = cowl.clone();
  const canopy = hood.clone();
  frame.add(hull, glass, back, canopy);
  const sides = [1, -1].map((s) => {
    const wheel = bike.getObjectByName(s === 1 ? "wheel_F" : "wheel_R");
    bike.attach(wheel);
    const rest = wheel.position.clone();
    const arm = brace.clone(),
      pod = duct.clone(),
      fire = exhaust.clone(),
      panel = wing.clone(),
      tail = fin.clone(),
      rail = fairing.clone();
    frame.add(arm, pod, fire, panel, tail, rail);
    return { s, wheel, rest, arm, pod, fire, panel, tail, rail };
  });
  frame.deploy = (u, theta, fork, rear) => {
    frame.visible = u > 0;
    const split = ramp(u, 0, 0.42),
      sweep = ramp(u, 0.21, 0.76),
      skin = ramp(u, 0.16, 0.84),
      spread = ramp(u, 0.29, 0.96),
      lock = ramp(u, 0.61, 1);
    for (const { s, wheel, rest, arm, pod, fire, panel, tail, rail } of sides) {
      wheel.position.copy(rest);
      wheel.position.y += s > 0 ? fork : rear;
      wheel.position.lerp(V(s * 0.685, 0.62, -0.8), sweep);
      wheel.position.x = s * 0.685 * split;
      wheel.rotation.set(theta, (s * sweep * Math.PI) / 2, 0, "YXZ");
      if (!u) {
        panel.scale.setScalar(0);
        panel.position.set(s * 0.055, 0.5, 0.09);
        continue;
      }
      const joint = V(0, 0.48, mix(rest.z, -0.46, sweep)),
        link = wheel.position.clone().sub(joint);
      arm.position.copy(joint).lerp(wheel.position, 0.5);
      const radius = ramp(u, 0, 0.1);
      arm.scale.set(radius, link.length(), radius);
      arm.quaternion.setFromUnitVectors(up, link.normalize());
      pod.position.copy(wheel.position);
      pod.scale.setScalar(ramp(u, 0.43, 0.85));
      fire.position.copy(wheel.position);
      fire.scale.setScalar(lock);
      panel.position.set(s * (0.055 + 0.16 * spread), 0.5 + 0.1 * spread, 0.09);
      panel.rotation.set(
        0,
        s * 1.38 * (1 - spread),
        s * 0.61 * (1 - spread),
        "YXZ"
      );
      panel.scale
        .set(s * (0.17 + 0.83 * spread), 1, 0.25 + 0.75 * spread)
        .multiplyScalar(ramp(u, 0, 0.28));
      tail.position.set(s * (0.06 + 0.295 * skin), 0.96, -0.25 - 1.1 * skin);
      tail.rotation.x = -1.42 * (1 - lock);
      tail.scale.set(s * skin, skin, skin);
      rail.scale.set(s * skin, skin, skin);
      rail.position.y = 0.56 * (1 - skin);
    }
    hull.scale.set(skin, skin, skin);
    hull.position.y = 0.52 * (1 - skin);
    back.scale.set(skin, skin, skin);
    back.position.set(0, 0.7 * (1 - skin), -0.14 * (1 - skin));
    glass.scale.set(lock, lock, lock);
    glass.position.set(0, 0.73 * (1 - lock), 0.46 * (1 - lock) + 0.1 * lock);
    const slide = ramp(u, 0.73, 1);
    canopy.visible = slide > 0;
    canopy.scale.set(lock, lock, slide);
    canopy.position.set(0, 0.84 * (1 - lock), -0.66 * (1 - slide));
    return skin;
  };
  return frame;
}
