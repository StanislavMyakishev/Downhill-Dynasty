// Supplemental negative controls. Faults affect disposable objects and copied
// review metadata only. Run from summit with the verified candidate directory.
import assert from "node:assert/strict";
import { Group, Vector3 } from "three";
import { airframe } from "../../public/airframe.js";
import { ready } from "../../tests/evidence.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function assembly(fault) {
  const bike = new Group();
  const wheels = ["wheel_F", "wheel_R"].map((name, i) => {
    const wheel = new Group();
    wheel.name = name;
    wheel.position.set(0,.372,i ? -.56 : .56);
    bike.add(wheel);
    return wheel;
  });
  const rig = airframe(bike);
  const wings = rig.children.filter(node => node.name === "swept wing");
  assert.equal(wings.length,2);
  const path = [];
  for(let i=0;i<=128;i++) {
    const phase = Math.min(i,128-i);
    rig.deploy(phase/64,1.2,0,0);
    if(i===32 && fault==="swap") {
      bike.remove(wheels[0]);
      bike.add(wheels[0].clone());
    }
    if(i===48 && fault==="jam") wings[1].scale.setScalar(0);
    if(i===128 && fault==="stale") rig.visible=true;
    for(const wheel of wheels) assert(bike.getObjectByName(wheel.name)===wheel && wheel.visible,"hub replaced");
    assert.equal(rig.visible,phase>0,"assembly left deployed");
    const tips=wings.map(w=>w.localToWorld(new Vector3(2.12,.24,-.94)));
    assert(tips[0].distanceTo(tips[1].clone().multiply(new Vector3(-1,1,1)))<1e-6,"asymmetric panel");
    if(i<=64)path.push(tips);
    else assert.deepEqual(tips,path[phase]);
  }
}
assembly();
for(const [fault,error] of [["swap",/hub replaced/],["jam",/asymmetric panel/],["stale",/assembly left deployed/]]) {
  assert.throws(()=>assembly(fault),error);
  console.log(fault,"detected");
}
const dir=process.argv[2];
const run=ready(dir);
const {frames}=JSON.parse(readFileSync(join(dir,"m5.json")));
function audit(trace,files) {
  assert(files["m5.mp4"],"absent recording");
  for(let i=0;i<trace.length;i++) {
    assert.equal(trace[i].i,i%120,"tick sequence");
    if(i%2===0)assert(files["m5/"+String(i).padStart(4,"0")+".jpg"],"frame missing");
  }
}
audit(frames,run.artifacts);
assert.throws(()=>audit(frames,{...run.artifacts,"m5.mp4":null}),/absent recording/);
assert.throws(()=>audit(frames,{...run.artifacts,"m5\/0020.jpg":null}),/frame missing/);
assert.throws(()=>audit([frames[1],...frames.slice(1)],run.artifacts),/tick sequence/);
console.log("Missing reel, dropped frame and out-of-order tick detected");
