import { gunzipSync } from "./lib/jsm/libs/fflate.module.js";
const utf8 = new TextDecoder();
// A snapshot is one independent gzip member. Decode it in the socket task
// so rendering cannot starve a second message queue or reorder snapshots.
export function decode(data) {
  return JSON.parse(typeof data === "string" ? data :
    utf8.decode(gunzipSync(new Uint8Array(data))));
}
