import { chromium } from "playwright";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "../Review/repair";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const version of existsSync(dir + "/before/view.js") &&
  !process.env.TEST_ONLY
    ? ["before", "after"]
    : ["after"]) {
    const page = await browser.newPage({
      viewport: { width: 512, height: 384 },
    });
    page.setDefaultTimeout(150000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const read = (n) =>
      readFileSync(
        (version === "before" ? dir + "/before/" : "public/") + n + ".js",
        "utf8"
      );
    for (const name of ["sim", "view", "commentary", "game"]) {
      await page.route("**/" + name + ".js", (route) => {
        let body = read(name);
        if (name === "view")
          body =
            body.replace(
              "present(scene, camera, g.t, cave, p.v);",
              "if(!window.testOnly)present(scene,camera,g.t,cave,p.v);"
            ) +
            `
 window.coords=()=>["hand_L","hand_R","foot_L","foot_R","calf_L","calf_R","head"].flatMap(n=>riders[0].bone(n).getWorldPosition(V()).toArray())
 `;
        if (name === "game")
          body =
            body.replaceAll("requestAnimationFrame(loop);", "") +
            `
 draw(g,0,true)
 window.startCase=(kind)=>{
 g=race("race",2,750);g.t=2;menu.hidden=true;document.querySelector("#hud").hidden=true
 g.riders.forEach((r,i)=>Object.assign(r,{s:0,pick:6,zone:1}))
 const [r,t]=g.riders;
 Object.assign(r,{s:110,x:0,v:14,tier:2})
 if(kind==="kick")Object.assign(t,{s:110,x:1.16,v:14})
 if(kind==="side")Object.assign(r,{s:580,x:9.33-5.45,dx:8,v:13})
 if(kind==="crash")Object.assign(r,{s:563.95,x:10,v:15})
 draw(g,0,false)
 }
 window.advanceCase=(kind,n,frames)=>{
  for(let i=0;i<frames;i++)tick(g,[kind==="kick"&&n===0&&i===0?36:kind==="side"&&n<6?6:4,4])
  draw(g,0,false)
  return [g.riders[0].crash,...window.coords()]
 }
 `;
        return route.fulfill({ contentType: "text/javascript", body });
      });
    }
    await page.goto((process.env.TEST_URL || "http://localhost:4187"));
    await page.waitForFunction(() => window.startCase !== undefined);
    if (version === "after") {
      const result = await page.evaluate(() => {
        window.testOnly = true;
        const traces = [];
        for (const stride of [1, 2, 0.5, 3, -1]) {
          window.startCase("crash");
          let at = 0,
            frames = [];
          while (at < 72) {
            let n =
              stride < 0
                ? [2, 4, 1, 5][[0, 2, 6, 7].indexOf(at % 12)]
                : Math.ceil(stride);
            const coords = window.advanceCase("crash", at, n);
            at += n;
            if (stride === 0.5) window.advanceCase("crash", at, 0);
            if (at % 12 === 0) frames.push(coords);
          }
          traces.push(frames.flat());
        }
        window.testOnly = false;
        return traces.map((trace) =>
          Math.max(...trace.map((x, j) => Math.abs(x - traces[0][j])))
        );
      });
      console.log("Max joint delta 60,30,120,20 Hz and irregular", result);
      assert(result.every((x) => Number.isFinite(x) && x < 0.001));
    }
    if (!process.env.TEST_ONLY)
      for (const kind of ["kick", "side", "crash"]) {
        await page.evaluate((k) => window.startCase(k), kind);
        for (let n = 0; n < 32; n++) {
          const sample = await page.evaluate(
            ([k, n]) => window.advanceCase(k, n, k === "kick" ? 1 : 3),
            [kind, n]
          );
          assert(sample.every(Number.isFinite));
          await page.screenshot({
            path: dir + "/" + version + kind + n + ".png",
          });
        }
        console.log(version, kind);
      }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
