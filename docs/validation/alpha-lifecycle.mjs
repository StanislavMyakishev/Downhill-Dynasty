// Isolated clock only for this process. No changes to the game or server files.
import {once} from "node:events";
import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import WebSocket from "ws";
const origin="https://alpha.invalid",access=randomBytes(32).toString("base64");
Object.assign(process.env,{DYNASTY_ORIGIN:origin,DYNASTY_HOST_KEY:access,DYNASTY_TEST_SERVER:"1",PORT:"0"});
const bound=Promise.withResolvers();
process.send=({port})=>bound.resolve(port);
const clock=Date.now;
let elapsed=0;
Date.now=()=>clock()+elapsed;
await import("../../server.js");
const port=await bound.promise;
await new Promise(resolve=>setTimeout(resolve,100));
async function start(m,code){
 const c=new WebSocket("ws://127.0.0.1:"+port,{origin});
 await once(c,"open");
 c.send(JSON.stringify({protocol:51,...m}));
 if(code){
 assert.equal((await once(c,"close"))[0],code);
 return;
 }
 c.invite=JSON.parse((await once(c,"message"))[0]).id;
 return c;
}
const host=await start({mode:"coop",access});
const join=host.invite;
elapsed=590000;
const guest=await start({join});
elapsed=600001;
await start({join},4000);
host.terminate();guest.terminate();
const next=await start({mode:"race",access});
next.terminate();
await new Promise(resolve=>setTimeout(resolve,100));
await start({join:next.invite},4000);
console.log("Invite usable before expiry, rejected after 10 minutes, last disconnect deletes lobby.");
process.exit(0);
