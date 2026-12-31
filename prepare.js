import { cpSync } from "node:fs";
for (const relative of [
  "LICENSE",
  "build/three.module.js",
  "build/three.core.js",
  ...[
    "loaders/GLTFLoader.js",
    "loaders/KTX2Loader.js",
    "libs/meshopt_decoder.module.js",
    "libs/fflate.module.js",
    "libs/basis",
    "libs/ktx-parse.module.js",
    "libs/zstddec.module.js",
    "math/ColorSpaces.js",
    "utils/WorkerPool.js",
    "utils/BufferGeometryUtils.js",
    "utils/SkeletonUtils.js",
  ].map((x) => "examples/jsm/" + x),
])
  cpSync(
    "node_modules/three/" + relative,
    "public/lib/" + relative.replace("examples/", ""),
    { recursive: true },
  );
