import {serve} from "../../tests/server.js";
import {chromium} from "playwright";
import {once} from "node:events";
import {randomBytes} from "node:crypto";
import {execFileSync} from "node:child_process";
import tls from "node:tls";
import net from "node:net";
import assert from "node:assert/strict";
const pem=execFileSync("openssl",["req","-x509","-newkey","rsa:2048","-nodes","-days","1","-subj","/CN=localhost","-keyout","-","-out","-"],{stdio:["ignore","pipe","ignore"]});
let port;
const proxy=tls.createServer({key:pem,cert:pem},s=>{
 const remote=net.connect(port,"127.0.0.1");
 remote.on("error",()=>s.destroy());s.on("error",()=>remote.destroy());
 s.pipe(remote).pipe(s);
});
proxy.listen(0,"127.0.0.1");await once(proxy,"listening");
const origin="https://127.0.0.1:"+proxy.address().port;
const access=randomBytes(24).toString("hex");
Object.assign(process.env,{DYNASTY_ORIGIN:origin,DYNASTY_HOST_KEY:access});
try{
await serve(async url=>{
 port=Number(new URL(url).port);
 const b=await chromium.launch({executablePath:process.env.CHROME,args:["--enable-unsafe-swiftshader"]});
 try {
 const tab=async()=>b.newPage({ignoreHTTPSErrors:true,viewport:{width:960,height:720}});
 const a=await tab();await a.goto(origin);await a.click("#coop");
 await a.waitForSelector("#alphaKey[open]");
 await a.fill("#access",access);await a.click("#alphaKey button[value=host]");
 await a.waitForSelector("#invite");
 const link=await a.inputValue("#invite");
 assert(link.startsWith(origin+"/#room=")&&!link.includes(access));
 await a.waitForTimeout(6500); // A quiet lobby must survive the race snapshot timeout.
 assert(await a.isVisible("#invite"));
 const guest=await tab();await guest.goto(link);
 await guest.waitForSelector("#invite");
 assert.equal(guest.url(),origin+"/");
 assert(await guest.isDisabled("#start"));
 await a.click("#start");
 for(const page of [a,guest])await page.waitForSelector("#room",{state:"hidden"});
 await guest.close();
 await a.waitForTimeout(500);
 assert(!await a.isVisible("#options"));
 console.log("Loopback TLS browser test passed. Host key, fragment invite, guest permissions, start, departure.");
 }finally{await b.close()}
});
}finally{proxy.close()}
