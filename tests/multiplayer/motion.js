import assert from "node:assert/strict";
import {motion} from "../../public/motion.js";
import {race} from "../../public/sim.js";
const m = motion(), g = race("coop",2,750);
const r = g.riders[0];
Object.assign(r,{x:0,dx:0,v:20,s:30});
g.t=1;
const before = JSON.stringify(g);
m.frame(g,0,0,0);
m.input(1,2,0);
let prev=30;
for(let i=1;i<=6;i++){
  const p=m.frame(g,0,0,i*1000/60).riders[0];
  assert(p.s>prev && p.x>0 && p.dx>0);
  prev=p.s;
}
assert.equal(JSON.stringify(g),before);
m.ack(1);
assert.equal(m.frame(g,0,0,1000).riders[0].x,0);
r.crash=1;
assert.equal(m.frame(g,0,1000,1016).riders[0],r);
r.crash=0;r.finish=1;
assert.equal(m.frame(g,0,1000,1032).riders[0],r);
console.log("Steering preview, continuous movement, reset, crash, finish and immutable server state passed");
