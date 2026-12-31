import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage();
  p.setDefaultTimeout(120000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.stack));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.route("**/game.js", (r) =>
    r.fulfill({
      contentType: "text/javascript",
      body:
        readFileSync("public/game.js", "utf8") +
        `
window.setup=(kind)=>{
 g=race("solo",1,750);g.t=2;g.riders.length=1;seq=0;acc=0;announcer=commentator();menu.hidden=true;
 Object.assign(g.riders[0],{s:kind==="wall"?563.95:110,x:kind==="wall"?10:0,v:12,pick:6,zone:1})
 key=kind==="reset"?128:4
}
window.sample=()=>[g.t,g.riders[0].s,g.events.map(e=>e[2])]
window.missing=()=>{
 playLine("unknown");
 for(const name of ["count","go","hit","graze","save","bail","wall","reset","tree","fire","punch","kick","hip","stick","recover","jump","chain","land","sync","wings","bike","pad","fork","vent","cool","cliff","weapon","boost","points","power","burst","gate","incoming","empty","win","late","bonus","unknown"])say(name)
 return [live,voiceMuted()]
}
`,
    })
  );
  await p.goto((process.env.TEST_URL || "http://localhost:4187"));
  await p.waitForFunction(() => window.setup !== undefined);
  for (const mode of ["live", "muted", "classic"]) {
    if (mode === "muted") await p.keyboard.press("m");
    if (mode === "classic") {
      await p.keyboard.press("m");
      await p.evaluate(() => document.querySelector("#hype").click());
    }
    for (const kind of ["wall", "reset"]) {
      await p.evaluate((k) => window.setup(k), kind);
      await p.waitForFunction(() => window.sample()[0] > 3.6);
      const [t, s, events] = await p.evaluate(() => window.sample());
      assert(events.includes(kind) && events.includes("recover"));
      assert.deepEqual(await p.evaluate(() => window.missing()), [
        mode !== "classic",
        mode === "muted",
      ]);
      await p.keyboard.press("w");
      await p.waitForFunction((d) => window.sample()[1] > d + 1, s);
      console.log(mode, kind, t, events);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
