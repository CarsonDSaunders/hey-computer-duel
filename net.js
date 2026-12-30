'use strict';
/* Two devices. One hosts and runs the rules; the other sends key taps and is shown the host's state. On claude.ai it
   travels as live presence in the page's room; anywhere else over the direct link in rtc.js. Nothing is stored.
   Whatever arrives is checked against known names and numbers before it is used. */
const NET=(()=>{let lobby=null,room=null,role='',peer=null,seq=0,keys=[],got=0,lastE=0,H={},lastSnap=0,offs=[],gen=0,sentAt=0;
const num=(v,a,b,d=0)=>typeof v=='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):d,known=(v,o,d)=>typeof v=='string'&&Object.hasOwn(o,v)?v:d,r3=v=>Math.round(v*1000)/1000;
async function init(){if(lobby)return lobby;if(!window.claude?.use)return lobby=RTC.lobby;lobby=await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),20000))]);return lobby}
const opens=()=>lobby?lobby.peers().filter(p=>!p.sameTab&&typeof p.presence.open=='string'&&/^d[a-z0-9]{6}$/.test(p.presence.open)&&CAST[p.presence.f]).map(p=>({code:p.presence.open,f:p.presence.f})):[];
const watch=fn=>{const u=lobby.onPeers(()=>fn(opens()),()=>H.lost?.('The connection closed.'));offs.push(u);return u};
async function host(f,h){H=h;role='host';reset();const g=gen;if(lobby.rtc)for(let n=0;;n++){const c=RTC.code();try{const r=await lobby.join(c,true);if(g!=gen){r.leave();throw gone()}room=r;h.code(c);break}catch(e){if(g!=gen)throw gone();if(e.why!='taken'||n>3)throw e}}else{const code='d'+Math.random().toString(36).slice(2,8).padEnd(6,'0');room=await lobby.join(code);await lobby.presence({open:code,f})}
 offs.push(room.onPeers(c=>{if(c.broken){H.lost('The connection server dropped the code. Open a new duel.');return}for(const p of c.peers){if(p.sameTab)continue;if(!peer&&CAST[p.presence.f]){peer=p.peer;lobby.presence({open:null});H.start([f,p.presence.f])}if(p.peer==peer&&Array.isArray(p.presence.k))for(const k of p.presence.k.slice(-16)){if(!Array.isArray(k)||!(k[0]>got)||!/^[UDLRpcn]$/.test(k[1]))continue;got=k[0];k[1]=='n'?H.again?.(1):H.key(k[1])}}if(c.left.some(p=>p.peer==peer))H.lost('The other player left.')},()=>H.lost?.('The connection closed.')))}
async function join(code,f,h){H=h;role='guest';reset();const g=gen,r=await lobby.join(code).catch(e=>{throw g!=gen?gone():e});if(g!=gen){r.leave();throw gone()}room=r;await room.presence({f,k:[]});
 offs.push(room.onPeers(c=>{for(const p of c.peers){if(p.sameTab||!p.presence.s)continue;if(p.presence.s.to&&p.presence.s.to!=mine()){H.lost('That duel already has two players.');return}peer=p.peer;const s=p.presence.s;if(s.q===lastSnap)continue;lastSnap=s.q;H.heard=performance.now();try{H.state(open_(s),s.a|0)}catch(e){console.warn('Skipped a bad update')}}if(c.left.some(p=>p.peer==peer))H.lost('The other player left.')},()=>H.lost?.('The connection closed.')))}
const gone=()=>Object.assign(Error('cancelled'),{why:'cancelled'});
const mine=()=>{const p=room?.peers().find(p=>p.sameTab);return p?.peer||''};
const reset=()=>{peer=null;seq=0;keys=[];got=0;lastE=0;lastSnap=-1;sentAt=0};
const send=k=>{keys.push([++seq,k]);if(keys.length>14)keys.shift();room?.presence({k:keys}).catch(()=>{});return seq};
/* the host's state, small enough for one message */
let q=0;const FXN=['freeze','slow','tiny','mixed'],PH=['intro','fight','ko','over'],MK=Object.keys(DUEL.PROGS),WK=Object.keys(DUEL.WALLS),log=[];
function share(S,ev,now){for(const e of ev)log.push(e);while(log.length>26)log.shift();if(now-sentAt<45||!room)return;sentAt=now;
 const s={q:++q,to:peer,a:got,h:[PH.indexOf(S.phase),r3(S.pt),S.round,r3(S.clock),S.winner,S.eid],p:S.P.map(p=>[r3(p.hp),r3(p.bw),r3(p.flow),p.buf,r3(p.lock),p.why,p.wall?[WK.indexOf(p.wall.k),r3(p.wall.t),p.wall.hp]:0,r3(p.mir),+p.please,FXN.map(k=>r3(p.fx[k]||0)),p.wins,p.id]),
  k:S.packs.slice(0,26).map(p=>[p.id,p.g,p.from,p.type,MK.indexOf(p.m),r3(p.x),r3(p.sp),+p.pl,p.v,p.ref]),c:S.casts.map(c=>[c.p,MK.indexOf(c.k),r3(c.t),+c.pl,c.v]),e:log.slice(-26)};
 while(JSON.stringify(s).length>3800&&s.e.length)s.e.shift();room.presence({s}).catch(()=>{})}
const id=v=>known(v,CAST,'juno');
function open_(s){const h=s.h,ev=(Array.isArray(s.e)?s.e:[]).filter(e=>e&&e.i>lastE&&/^[a-z]{2,9}$/.test(e.k)).map(e=>({...e,p:e.p==null?undefined:num(e.p,0,1)|0,m:e.m==null?undefined:known(e.m,{...DUEL.PROGS,...DUEL.WALLS},'costume')}));if(ev.length)lastE=ev[ev.length-1].i;
 return{ev,S:{phase:PH[num(h[0],0,3)|0],pt:num(h[1],0,1e6),round:num(h[2],1,99)|0,clock:num(h[3],0,DUEL.ROUND),winner:num(h[4],-1,1,-1)|0,
  P:s.p.slice(0,2).map(p=>({hp:num(p[0],0,100),bw:num(p[1],0,100),flow:num(p[2],0,100),buf:String(p[3]).replace(/[^UDLR]/g,'').slice(0,4),lock:num(p[4],0,9),why:known(p[5],{typo:1,freeze:1,miss:1},''),wall:Array.isArray(p[6])?{k:WK[num(p[6][0],0,3)|0],t:num(p[6][1],0,9),hp:num(p[6][2],0,3)}:null,mir:num(p[7],0,2),please:!!p[8],fx:Object.fromEntries(FXN.map((k,i)=>[k,num(p[9]?.[i],0,9)]).filter(q=>q[1]>0)),wins:num(p[10],0,9)|0,id:id(p[11])})),
  packs:s.k.slice(0,40).map(k=>({id:num(k[0],0,1e9),g:num(k[1],0,1e9),from:num(k[2],0,1)|0,type:known(k[3],DUEL.TYPES,'F'),m:MK[num(k[4],0,MK.length-1)|0],x:num(k[5],-3,1.2),sp:num(k[6],0,4),pl:!!k[7],v:num(k[8],0,1e4),ref:num(k[9],0,99)})),
  casts:s.c.slice(0,6).map(c=>({p:num(c[0],0,1)|0,k:MK[num(c[1],0,MK.length-1)|0],t:num(c[2],0,3),pl:!!c[3],v:num(c[4],0,1e4)}))}}}
function leave(){gen++;lobby?.abort?.();for(const u of offs.splice(0))try{u()}catch{}lobby?.presence({open:null}).catch(()=>{});room?.leave().catch(()=>{});room=null;role='';peer=null;log.length=0;H={}}
return{init,opens,watch,host,join,send,share,leave,get rtc(){return!!lobby?.rtc},get role(){return role},get ready(){return!!lobby},get heard(){return H.heard||0},get up(){return!!lobby?.connected()}}})();
