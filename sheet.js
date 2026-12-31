import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
const p = await b.newPage({ viewport: { width: 990, height: 1200 } });
let cols = process.argv[2]
  ? ["source", "before", "after"]
  : ["source", "before"];
for (let [n, set] of [
  [8, 10, 12, 16.7, 22, 32],
  [46, 64, 78, 92, 110, 115],
].entries()) {
  let content = set
    .flatMap((t) =>
      cols.map(
        (c) =>
          '<img src="data:image/png;base64,' +
          fs
            .readFileSync("../Review/" + c + "/" + t + ".png")
            .toString("base64") +
          '">',
      ),
    )
    .join("");
  await p.setContent(
    "<style>body{display:grid;grid-template-columns:repeat(" +
      cols.length +
      ",330px);margin:0}img{width:330px}</style>" +
      content,
  );
  await p.screenshot({
    path: "/private/tmp/sheet" + n + ".jpg",
    fullPage: true,
  });
}
await b.close();
