import assert from "node:assert/strict";
import { Group, Vector3 } from "three";
import { airframe } from "../public/airframe.js";

const bike = new Group();
const wheels = [1, -1].map((side) => {
  const fork = new Group(),
    wheel = new Group();
  fork.position.set(0, 0.372, side * 0.56);
  bike.add(fork);
  wheel.name = side === 1 ? "wheel_F" : "wheel_R";
  fork.add(wheel);
  return wheel;
});
const rig = airframe(bike);
const wing = rig.getObjectByName("swept wing");
function sample(i) {
  rig.deploy(i / 64, 1.2, 0.03, 0.02);
  bike.updateMatrixWorld(true);
  assert.equal(rig.visible, i !== 0);
  const tip = wing.localToWorld(new Vector3(2.12, 0.24, -0.94));
  return [...wheels.map((w) => w.position.clone()), tip];
}
const path = Array.from({ length: 65 }, (_, i) => sample(i));
for (const [j, w] of wheels.entries()) {
  assert.ok(
    path[0][j].distanceTo(new Vector3(0, j ? 0.392 : 0.402, j ? -0.56 : 0.56)) <
      1e-6
  );
  assert.ok(
    w.position.distanceTo(new Vector3(j ? -0.685 : 0.685, 0.62, -0.8)) < 1e-6
  );
  assert.ok(
    Math.abs(new Vector3(1, 0, 0).applyQuaternion(w.quaternion).z) > 0.999
  );
}
assert.ok(path[64][2].x > 2.3);
for (let i = 64; i >= 0; i--) {
  sample(i).forEach((v, j) => {
    assert.ok(v.equals(path[i][j]), "reverse path diverged");
    if (i)
      assert.ok(
        v.distanceTo(path[i - 1][j]) < (j === 2 ? 0.18 : 0.08),
        "deployment jumped"
      );
  });
}
console.log(
  "RD06 wheel travel, turbine axes, wingspan and reverse path passed"
);
