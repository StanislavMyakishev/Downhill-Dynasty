// Local ordered transport delay, not packet-loss emulation or display timing.
import {serve} from "../../tests/server.js";
import net from "node:net";
import WebSocket from "ws";
import {once} from "node:events";
import {randomBytes} from "node:crypto";
import assert from "node:assert/strict";
import {setTimeout as wait} from "node:timers/promises";
import {race,tick} from "../../public/sim.js";
for (const ticks of [1199,1200,1201]) {
 const g=race("coop",2);g.riders.length=2;g.t=50;
 Object.assign(g.riders[0],{s:g.end,finish:g.t+1/60-ticks/60});
 Object.assign(g.riders[1],{s:g.end-.01,v:20});
 tick(g,[0,4]);assert(g.riders[1].finish);assert.equal(g.bonus,ticks<=1200);
}
console.log("Team finish boundary passed at 1199 / 1200 / 1201");
const access=randomBytes(32).toString("base64"), origin="https://alpha.invalid";
Object.assign(process.env,{DYNASTY_ORIGIN:origin,DYNASTY_HOST_KEY:access});
async function measure(url,rtt,jitter){
 let blackout=0;
 const proxy=net.createServer(down=>{
 const up=net.connect(+new URL(url).port,"127.0.0.1");
 for(const [a,b] of [[up,down],[down,up]]){
 let due=0,i=0;
 a.on("data",buf=>{
 const now=performance.now();
 due=Math.max(due,blackout,now+rtt/2+jitter*Math.sin(++i));
 setTimeout(()=>{if(!b.destroyed)b.write(buf)},due-now);
 });
 a.on("error",()=>b.destroy());a.on("close",()=>b.destroy());
 }
 });
 proxy.listen(0,"127.0.0.1");await once(proxy,"listening");
 const sockets=[];
 try{
 let join;
 const samples=[],gaps=[],sent=new Map();
 for(let i=0;i<2;i++){
 const c=new WebSocket("ws://127.0.0.1:"+proxy.address().port,{origin});sockets.push(c);
 await once(c,"open");
 let prev;
 c.on("message",raw=>{
 const m=JSON.parse(raw);c.state=m;
 if(i||!m.g)return;
 const now=performance.now();
 if(prev)gaps.push(now-prev);
 prev=now;
 for(const [n,t] of sent)if(n<=m.ack){samples.push(now-t);sent.delete(n)}
 });
 c.send(JSON.stringify(join?{join,protocol:51}:{mode:"coop",end:2400,access,protocol:51}));
 await once(c,"message");join=c.state.id;
 }
 const [a,b]=sockets;
 a.send(JSON.stringify({start:true,generation:0}));
 await wait(4000);
 assert(a.state.g.t>0);
 for(let i=1;i<=100;i++){
 sent.set(i,performance.now());
 a.send(JSON.stringify({key:i%2?6:4,seq:i,generation:1}));
 await wait(100);
 }
 await wait(900);
 const p95=x=>Math.ceil([...x].sort((a,b)=>a-b)[Math.ceil(x.length*.95)-1]);
 assert.equal(samples.length,100);
 console.log({rtt,jitter,ackP95:p95(samples),gapP95:p95(gaps)});
 if(rtt<=120){
 assert(p95(samples)<=(rtt===40?180:300));
 assert(p95(gaps)<=(rtt===40?100:200));
 }
 blackout=performance.now()+3000;
 const time=a.state.g.t;
 await wait(500); const drained=a.state.g.t; await wait(1300);
 assert.equal(a.state.g.t,drained);
 await wait(2000);
 assert(a.state.g.t>time+3&&b.state.g.t>time+3);
 console.log(rtt,"stream recovered after 3s pause");
 }finally{for(const c of sockets)c.terminate();proxy.close()}
}
await serve(url=>Promise.all([[40,5],[120,20],[250,50]].map(([r,j])=>measure(url,r,j))));
