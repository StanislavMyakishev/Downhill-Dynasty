import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "../Review/" + (process.argv[2] || "after");
const times = [
  8, 10, 12, 13.5, 16.7, 22, 29, 32, 35, 38, 41, 46, 64, 78, 92, 110, 115,
];
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 832, height: 624 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(String(e));
  });
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.route("**/game.js", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body:
        readFileSync("public/game.js", "utf8").replaceAll(
          "requestAnimationFrame(loop);",
          ""
        ) +
        `
draw(g,0,true)
window.fixture=(kind,n)=>{
 const state=race("coop",4,750)
 state.t=2
 state.riders.forEach((r,i)=>Object.assign(r,{s:100-i*2,v:22,x:i===3?5:0,pick:1}))
 if(kind==="pileup")tick(state,[128,4,4,4])
 if(kind==="deck")Object.assign(state.riders[0],{s:560,x:10,zone:1,pick:6})
 for(let i=0;i<n;i++)tick(state,[4,4,4,4])
 draw(state,0,false)
 return state.riders.filter(r=>r.crash).length
}

window.replay=(timestamp)=>{
 if(menu.hidden&&g.end!==2400)throw Error('wrong course')
 if(menu.hidden&&g.t>timestamp-9.7+.02)throw Error('rewind')
 if(!menu.hidden)begin(race("solo",1,2400))
 while(g.t<timestamp-9.7-.001&&!g.riders.every(r=>r.finish)){
 let r=g.riders[0], k=4|(r.x>1?1:r.x< -1?2:0)
 if(Math.abs(g.t-6.82)<.009)k|=32
 if(r.h>0&&r.air<.15&&!r.wing)k|=64
 tick(g,[k])
 for(let [n,i,k,target] of g.events)if(n>seq){seq=n;if(i===0||i===-1)say(k);else if(target===0)say(k==="hit"?"bail":k)}
 }
 if(g.done)$('sub').innerText=''
 draw(g,0,false);hud()
 return {timestamp,t:g.t,s:g.riders[0].s,finish:g.riders[0].finish}
}`,
    })
  );
  p.setDefaultTimeout(150000);
  await p.goto((process.env.TEST_URL || "http://localhost:4187"));
  await p.waitForFunction(() => window.replay !== undefined);
  await p.screenshot({ path: dir + "/menu.png" });
  let log = [];
  for (let t of times) {
    let snap = await p.evaluate((t) => window.replay(t), t);
    log.push(snap);
    await p.screenshot({ path: dir + "/" + t + ".png" });
  }
  writeFileSync(dir + "/times.json", JSON.stringify(log, null, 2));
  console.log(log.map((a) => [a.timestamp, Math.round(a.s)]));
  await p.evaluate(() => (document.querySelector("#hud").hidden = true));
  for (const kind of ["deck", "pileup"]) {
    const falls = await p.evaluate(
      (k) => window.fixture(k, k === "deck" ? 5 : 24),
      kind
    );
    await p.screenshot({ path: dir + "/" + kind + ".png" });
    if (kind === "pileup") assert.equal(falls, 1);
  }
  const metrics = await p.evaluate(async () => {
    const result = {};
    for (const k of ["baseline", "pileup"]) {
      const samples = [];
      for (let i = 0; i < 20; i++) {
        const start = performance.now();
        window.fixture(k, i + 10);
        await new Promise(requestAnimationFrame);
        samples.push(performance.now() - start);
      }
      const sorted = samples.slice(3).sort((a, b) => a - b);
      result[k] = { median: sorted[8], slowest: sorted.at(-1) };
    }
    return result;
  });
  console.log("Frame interval including fixture, ms", metrics);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
