import "./tests/course.js";
import assert from "node:assert/strict";
import {race,tick,split,deck} from "./public/sim.js";
import {instruments} from "./public/instruments.js";
function setup(state={}) {
  const g=race(), r=g.riders[0];
  g.t=2; g.riders.length=1;
  Object.assign(r,{s:110,v:16,pick:1,x:0},state);
  return [g,r];
}
for(const side of [-1,1]) for(const speed of [0,2,8]){
  const [g,r]=setup({s:580,x:split(580)+side*(speed?5.35:5.8),dx:-side*speed,pick:6});
  tick(g,[4]);
  assert.equal(!!r.crash,speed===8);
  if(speed===8){
    for(let i=0;i<85;i++) tick(g,[4]);
    assert(!r.crash && !deck(r.s,r.x));
  } else assert(side*(r.x-split(r.s))>=5.339);
}
console.log("Side clearance and recovery passed");
const run=k=>{
  const [g,r]=setup();
  for(let i=0;i<30;i++)tick(g,[k]);
  return r;
};
assert(run(4).v>run(0).v && run(0).v>run(8).v);
assert(run(1).x<run(0).x && run(2).x>run(0).x);
for(let pose=1;pose<=8;pose++){
  const [g,r]=setup({h:5,vy:5,trickCharge:pose===8?1500:0});
  const key=(2048<<((pose-1)%4))|(pose>4?32768:0);
  const base=[0,100,250,300,200,350,400,450,1000][pose];
  for(let i=0;i<3;i++){
    for(let n=1;n<=12;n++){
      tick(g,[key]);
      assert.equal(r.pose,pose);
      const points=n<6?0:base+2*Math.max(0,n-9);
      assert.equal(r.pending,i?base+6:points);
    }
    tick(g,[0]);
  }
  assert.equal(r.posesDone,1);
  assert.equal(r.attempts[pose],1);
  for(let n=0;n<150 && r.h;n++) tick(g,[0]);
  assert.equal(r.score,base+6);assert.equal(r.pending,0);
}
// Reproduce cycling poses 4/5/6 for 0.8 seconds. Even qualified repeats
// must not generate a second bonus, multiplier or chain event.
for(const span of [1,2,3,4,5,6,8,16]){
  const [g,r]=setup({h:5,vy:5,v:20});
  for(let n=0;n<48;n++)tick(g,[[16384,34816,36864][Math.floor(n/span)%3]]);
  assert.equal(r.posesDone,span<6?0:3);
  assert.equal(g.events.filter(e=>e[2]==="chain").length,span<6?0:2);
  for(let n=0;n<150 && r.h;n++)tick(g,[0]);
  assert.equal(r.bank,span<6?0:span===16?1984:1900);
  assert.equal(r.score,r.bank);
  if(span<6)assert(!r.trickCharge && !r.combatPoints && r.tier===1);
}
console.log("Controls, poses, repetition and banking passed");
for(let i=0;i<5;i++){
  const [g,r]=setup({stamina:10,s:59.95+90*i,pick:i,x:i%2?-2:2});
  const ammo=r.ammo;
  tick(g,[4]);
  assert([r.tier===2,r.boost===1,r.score===1000,r.save,r.ammo===ammo && r.stamina===100][i]);
}
console.log("Pickup cycle passed");
for(const ammo of [0,2]){
  const [g,r]=setup({tier:5,ammo});
  const labels=[];
  const canvas=new Proxy({fillText:t=>labels.push(t),createLinearGradient:()=>({addColorStop(){}})}, {get:(o,k)=>o[k]??(()=>{})});
  instruments(canvas,g,r,g.riders);
  tick(g,[32]);
  assert.equal(r.attack,ammo?5:4);
  assert(labels.includes(ammo?"×2":"STICK"),"HUD must show usable weapon: "+labels);
}
console.log("HUD matches available attack");
function pair(mode="race") {
  const g=race(mode,2);
  g.t=2;g.riders.length=2;
  for(const r of g.riders) Object.assign(r,{s:110,x:0,v:16,pick:1});
  return [g,...g.riders];
}
function follow(x,distance) {
  const [g,a,b]=pair();
  b.x=x;b.s+=distance;
  tick(g,[4,4]);
  return a.v;
}
assert(follow(0,5)>follow(2,5));
assert.equal(follow(0,10),follow(2,5));
{
  const g=race("solo",1,2400),r=g.riders[0];
  g.riders.length=1;g.t=2;
  Object.assign(r,{s:2119.9,v:20,pick:23,zone:5});
  tick(g,[4]);assert(r.wing);
  for(let n=0;n<800 && r.wing;n++){
    tick(g,[4|(n%2?0:32|2048)]);
    assert(!r.pose && !r.pending && !r.arm);
  }
  assert(!r.wing && r.s>=2310 && r.h===0);
  assert.deepEqual(g.events.map(e=>e[2]).filter(x=>["wings","bike"].includes(x)),["wings","bike"]);
}
for(const k of [64,64|1024,64|1,64|2]){
  for(const h of [0.1,8]){
    const [g,r]=setup({h,vy:-2});
    tick(g,[k]);
    for(let i=0;i<150 && r.h;i++)tick(g,[0]);
    assert.equal(!!r.crash,h<1);
    assert.equal(r.score,h<1?0:600);
  }
}
for(let tier=1;tier<=5;tier++){
  for(const save of [false,true]){
    const [g,r]=setup({tier,save,h:0.01,vy:-3});
    tick(g,[2048]);
    assert.equal(!!r.crash,!save);
    assert(!r.save && !r.pending);
    assert.equal(r.tier,save?tier:Math.max(1,tier-1));
  }
}
{
  const [g,a,b]=pair("coop");
  b.s+=5;a.ammo=1;
  tick(g,[256,0]);assert(a.ammo===0 && a.boost>1 && b.boost>1);
  for(const k of [256,0,256]) tick(g,[k,0]);
  assert.equal(g.events.filter(e=>e[2]==="burst").length,1);
}
console.log("Draft, flight, rotations, bail protection and team boost passed");
