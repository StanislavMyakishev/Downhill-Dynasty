import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "../Review/wall";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const version of ["before", "after"]) {
    const p = await b.newPage({ viewport: { width: 640, height: 480 } });
    p.on("pageerror", (e) => console.error(e));
    if (version === "before")
      for (const name of ["sim", "view"])
        await p.route("**/" + name + ".js", (route) =>
          route.fulfill({
            contentType: "text/javascript",
            body: readFileSync(dir + "/" + name + ".js", "utf8"),
          })
        );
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
 g.riders.length=1
 Object.assign(g.riders[0],{s:557,x:10,v:12,pick:6,zone:1})
 document.querySelector("#hud").hidden=true
 }
 for(let j=0;j<3;j++){tick(g,[4]);draw(g,0,false)}
 const r=g.riders[0]
 return [r.s,r.crash,r.resetS]
}
`,
      })
    );
    await p.goto((process.env.TEST_URL || "http://localhost:4187"));
    await p.waitForFunction(() => window.frame !== undefined);
    for (let n = 0; n < 55; n++) {
      let a = await p.evaluate((n) => window.frame(n), n);
      if (n % 10 === 0) console.log(version, n, a);
      await p.screenshot({ path: dir + "/" + version + n + ".png" });
    }
    await p.close();
  }
} finally {
  await b.close();
}
