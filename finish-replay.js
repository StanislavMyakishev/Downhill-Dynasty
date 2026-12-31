import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "../Review/finish";
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const version of ["landing", "miss"]) {
    const p = await b.newPage({ viewport: { width: 640, height: 480 } });
    p.on("pageerror", (e) => console.error(e));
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
window.frame=n=>{
 if(!n){
 begin(race("solo",1,750))
 g.t=2
 g.riders.slice(1).forEach(r=>r.s=100)
 Object.assign(g.riders[0],{s:747,x:0,v:19,h:2.6,vy:1,pending:400,trick:${
   version === "miss" ? 1.5 : 0.25
 },pick:10,zone:1})
 
 }
 for(let j=0;j<5;j++){tick(g,[4]);draw(g,0,false)}
 hud();const r=g.riders[0]
 return [r.finish,r.score,r.settled]
}
`,
      })
    );
    p.setDefaultTimeout(150000);
    await p.goto((process.env.TEST_URL || "http://localhost:4187"));
    await p.waitForFunction(() => window.frame !== undefined);
    for (let n = 0; n < 46; n++) {
      let a = await p.evaluate((n) => window.frame(n), n);
      if (n === 45) assert.equal(a[1], version === "miss" ? 0 : 400);
      if (n % 10 === 0) console.log(version, n, a);
      await p.screenshot({ path: dir + "/" + version + n + ".png" });
    }
    await p.close();
  }
} finally {
  await b.close();
}
