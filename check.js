import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on("pageerror", console.log);
  p.on("console", (m) => {
    if (m.type() !== "warning") console.log(m.text().slice(0, 200));
  });
  p.on("response", (r) => {
    if (r.status() > 399) console.log(r.url());
  });
  await p.goto((process.env.TEST_URL || "http://localhost:4187"));
  await p.waitForTimeout(1700);
  await p.screenshot({ path: "/private/tmp/menu.png" });
  await p.click("#solo", { timeout: 4000 });
  await p.keyboard.down("w");
  await p.waitForTimeout(5300);
  await p.screenshot({ path: "/private/tmp/play.png" });
} finally {
  await b.close();
}
