'use strict';
/* The rules of the duel. No drawing, no sound, no page: it runs the same in the browser and in Node, for people and for the computer.
   Every fighter acts only through press(), please() and clear(). */
const DUEL=(()=>{
const START=.06,WALLAT=.86;                       // where a program leaves its caster and where a firewall stands, along a 0..1 lane
const TYPES={F:{key:'R',name:'Force'},S:{key:'L',name:'Swarm'},T:{key:'U',name:'Trojan'}};
/* n packets, gap seconds apart, dmg each, time to cross, wind-up before launch */
const PROGS={
 costume:{type:'F',code:'RUR',name:'Costume Swap',cost:16,dmg:10,n:1,time:1.2,wind:.3,note:'Stops their typing'},
 statue:{type:'F',code:'RDUR',name:'Gold Statue',cost:30,dmg:18,n:1,time:1.35,wind:.45,heavy:1,fx:'freeze',note:'Freezes them for a second'},
 bubbles:{type:'S',code:'LUL',name:'Pop-up Storm',cost:16,dmg:2.4,n:5,gap:.12,time:1.35,wind:.3,note:'Five hits, drains bandwidth'},
 dance:{type:'S',code:'LDUL',name:'Dance Party',cost:30,dmg:2.8,n:7,gap:.11,time:1.45,wind:.45,heavy:1,fx:'slow',note:'Seven hits, slows their bandwidth'},
 shrink:{type:'T',code:'URU',name:'Shrink Gift',cost:16,dmg:10,n:1,time:1.6,wind:.3,fx:'tiny',note:'Shrinks them, so they hit softer'},
 moonwalk:{type:'T',code:'UDRU',name:'Moonwalk',cost:30,dmg:16,n:1,time:1.7,wind:.45,heavy:1,fx:'mixed',note:'Swaps their left and right'},
 makeover:{type:'X',code:'ULDR',name:'Total Makeover',cost:20,dmg:11,n:6,time:1.45,wind:.7,heavy:1,ult:1,note:'Force, then swarm, then Trojan'}};
const WALLS={
 brick:{code:'DR',name:'Brick Wall',cost:12,stops:'F',some:'S',weak:'T',life:3.2},
 filter:{code:'DL',name:'Spam Filter',cost:12,stops:'S',some:'T',weak:'F',life:3.2},
 gate:{code:'DU',name:'Password Gate',cost:12,stops:'T',some:'F',weak:'S',life:3.2},
 mirror:{code:'DD',name:'Mirror',cost:10,life:.42}};
const CODES={};for(const k in PROGS)CODES[PROGS[k].code]=k;for(const k in WALLS)CODES[WALLS[k].code]=k;
const starts=b=>Object.keys(CODES).some(c=>c.startsWith(b));
const PERKS={juno:{regen:1.12},bea:{life:1},max:{speed:1.12,dmg:1.1},nari:{please:0}};
const PLEASE=6,FLOWMAX=100,ROUND=80,HOT=25,SWAP={L:'R',R:'L',U:'U',D:'D'};
const FX={freeze:1,slow:5,tiny:6,mixed:5};

function create(o={}){
 const S={t:0,phase:'intro',pt:0,round:1,clock:ROUND,need:o.need||2,eid:0,pid:0,winner:-1,training:!!o.training,mirror:o.mirror||WALLS.mirror.life,P:[0,1].map(i=>({id:(o.fighters||['juno','bea'])[i],wins:0}))};
 const E=[];                                     // events since the last drain, for sound, pictures and words
 const ev=(k,d={})=>{E.push({i:++S.eid,k,...d})};
 const perk=p=>PERKS[p.id]||{};
 function fresh(){S.packs=[];S.casts=[];S.clock=ROUND;for(const p of S.P)Object.assign(p,{hp:100,bw:60,flow:p.flow||0,buf:'',bt:0,lock:0,why:'',wall:null,mg:'',mir:0,mhit:0,please:false,fx:{},immune:0,hits:0})}
 fresh();
 const other=i=>1-i;
 const hot=()=>S.clock<=HOT&&!S.training;
 const cost=(i,k)=>PROGS[k]?PROGS[k].cost+(S.P[i].please?perk(S.P[i]).please??PLEASE:0):WALLS[k].cost;
 const can=(i,k)=>S.P[i].bw>=cost(i,k)&&(!PROGS[k]?.ult||S.P[i].flow>=FLOWMAX);
 function press(i,raw){const p=S.P[i];if(S.phase!='fight'||!SWAP[raw])return false;if(p.lock>0){ev('locked',{p:i});return false}
  const key=p.fx.mixed>0?SWAP[raw]:raw,b=p.buf+key;p.bt=2.4;
  if(!starts(b)){p.buf='';p.lock=.5;p.why='typo';ev('typo',{p:i});return false}
  p.buf=b;ev('sign',{p:i,s:key,n:b.length});const k=CODES[b];if(k)run(i,k);return true}
 function please(i){const p=S.P[i];if(S.phase!='fight')return;p.please=!p.please;ev('please',{p:i,on:p.please})}
 function clear(i){const p=S.P[i];if(S.phase!='fight'||!p.buf)return;p.buf='';ev('clear',{p:i})}
 function run(i,k){const p=S.P[i];p.buf='';
  if(PROGS[k]?.ult&&p.flow<FLOWMAX){ev('noflow',{p:i});return}
  if(p.bw<cost(i,k)){ev('nobw',{p:i,m:k});return}
  p.bw-=cost(i,k);
  if(WALLS[k]){if(p.wall)ev('walldown',{p:i,m:p.wall.k,why:'swap'});p.wall=null;
   if(k=='mirror'){p.mir=S.mirror;p.mhit=0}else p.wall={k,t:WALLS[k].life+(perk(p).life||0),hp:3};ev('wall',{p:i,m:k});return}
  // sending anything out switches your own firewall off
  if(p.wall){ev('walldown',{p:i,m:p.wall.k,why:'cast'});p.wall=null}
  if(PROGS[k].ult)p.flow=0;const v=Math.random()*1e4|0;S.casts.push({p:i,k,t:PROGS[k].wind,pl:p.please,v});ev('cast',{p:i,m:k,v,pl:p.please});p.please=false}
 function launch(c){const g=PROGS[c.k],p=S.P[c.p],sp=(1-START)/g.time*(perk(p).speed||1)*(c.pl?.88:1),mul=(p.fx.tiny>0?.65:1)*(perk(p).dmg||1),grp=++S.pid;
  const add=(type,dmg,delay,last,fx)=>S.packs.push({id:++S.pid,g:grp,from:c.p,by:c.p,type,m:c.k,dmg:dmg*mul,x:START-delay*sp,sp,pl:!!c.pl,v:c.v,last,fx,ref:0});
  if(g.ult){add('F',g.dmg,0,0);for(let i=0;i<4;i++)add('S',g.dmg/4,.75+i*.1,0);add('T',g.dmg,1.75,1)}
  else for(let i=0;i<g.n;i++)add(g.type,g.dmg,i*(g.gap||0),i==g.n-1,g.fx);
  ev('launch',{p:c.p,m:c.k})}
 const gain=(i,n)=>{const p=S.P[i],f=p.flow;p.flow=Math.min(FLOWMAX,p.flow+n);if(f<FLOWMAX&&p.flow>=FLOWMAX)ev('flow',{p:i})};
 function hit(q,part,how){const d=other(q.from),p=S.P[d],dmg=q.dmg*part*(hot()?1.4:1);p.hp=Math.max(S.training?1:0,p.hp-dmg);p.hits++;
  gain(q.from,q.type=='S'?2.5:11);if(q.type=='S')p.bw=Math.max(0,p.bw-1.5);
  if(q.type=='F'&&part>=1&&p.buf){p.buf='';ev('cut',{p:d})}
  let fx='';if(part>=1&&q.fx&&(q.type!='S'||q.last)){fx=q.fx;if(fx=='freeze'){if(p.immune>0)fx='';else{p.lock=Math.max(p.lock,FX.freeze);p.why='freeze';p.immune=5;p.buf=''}}if(fx)p.fx[fx]=FX[fx]}
  ev('hit',{p:d,m:q.m,ty:q.type,d:Math.round(dmg*10)/10,how,fx,v:q.v,last:q.last,ref:q.ref})}
 function bounce(q,why){const d=other(q.from);q.from=d;q.x=1-q.x;q.sp*=1.18;q.dmg*=1.1;q.ref++;q.pl=false;ev('bounce',{p:d,m:q.m,ty:q.type,why})}
 const drop=(i,why)=>{const p=S.P[i];if(p.wall){ev('walldown',{p:i,m:p.wall.k,why});p.wall=null}};
 // a packet meets whatever the defender has up. Returns true when the packet is finished.
 function meet(q){const d=other(q.from),p=S.P[d],w=p.wall,T0=q.type+q.ref;   // a mirror that catches the first pop-up catches the whole storm
  if(p.mir>0||p.mg==q.g+T0){p.mg=q.g+T0;if(!p.mhit){p.mhit=1;p.bw=Math.min(100,p.bw+WALLS.mirror.cost)}gain(d,q.type=='S'?5:24);bounce(q,'mirror');return false}
  q.met=1;if(!w)return false;const W=WALLS[w.k],T=q.type;
  if(w.k=='gate'&&q.pl){ev('open',{p:d,m:q.m});drop(d,'polite');q.how='polite';return false}
  if(W.stops==T){gain(d,T=='S'?4:18);
   if(w.k=='gate'){bounce(q,'gate');q.met=0;return false}
   if(w.k=='filter')p.bw=Math.min(100,p.bw+2.5);
   ev('block',{p:d,m:q.m,ty:T,w:w.k,last:q.last});if(w.k=='brick'&&PROGS[q.m].heavy)drop(d,'spent');return true}
  if(W.some==T){
   if(w.k=='brick'){w.hp--;ev('chip',{p:d,left:w.hp,w:w.k});if(w.hp<=0)drop(d,'broken');return true}   // three pop-ups, then it falls
   q.part=.5;q.how='half';ev('part',{p:d,m:q.m,ty:T,w:w.k});drop(d,'broken');return false}
  q.how='weak';ev('weak',{p:d,m:q.m,ty:T,w:w.k,last:q.last});if(w.k!='brick')drop(d,'broken');return false}
 function end(w,why){S.phase='ko';S.pt=0;S.winner=w;S.why=why;for(const p of S.P){p.buf='';p.wall=null;p.mir=0}S.casts=[];S.packs=[];if(w>=0)S.P[w].wins++;ev('ko',{w,why,perfect:w>=0&&S.P[w].hp>=100})}
 function tick(dt){S.t+=dt;S.pt+=dt;
  if(S.phase=='intro'){if(S.pt>=(S.training?1:2.4)){S.phase='fight';S.pt=0;ev('go')}return}
  if(S.phase=='ko'){if(S.pt>=4.2){if(S.P.some(p=>p.wins>=S.need)){S.phase='over';S.pt=0;ev('over',{w:S.winner})}else{if(S.winner>=0)S.round++;fresh();S.phase='intro';S.pt=0;S.winner=-1;ev('round',{n:S.round})}}return}
  if(S.phase!='fight')return;
  const h0=hot();if(!S.training)S.clock-=dt;if(!h0&&hot())ev('hot');
  S.P.forEach((p,i)=>{p.bw=Math.min(100,p.bw+11*dt*(perk(p).regen||1)*(p.fx.slow>0?.5:1)*(hot()?1.4:1));p.lock=Math.max(0,p.lock-dt);if(!p.lock)p.why='';p.immune=Math.max(0,p.immune-dt);
   for(const k in p.fx)if((p.fx[k]-=dt)<=0){delete p.fx[k];ev('fxend',{p:i,fx:k})}
   if(p.buf&&(p.bt-=dt)<=0){p.buf='';ev('clear',{p:i,slow:1})}
   if(p.wall&&(p.wall.t-=dt)<=0)drop(i,'time');
   if(p.mir>0&&(p.mir-=dt)<=0){p.mir=0;if(!p.mhit){p.lock=Math.max(p.lock,.6);p.why='miss';p.buf='';ev('miss',{p:i})}}});
  for(const c of S.casts)c.t-=dt;for(const c of S.casts.filter(c=>c.t<=0))launch(c);S.casts=S.casts.filter(c=>c.t>0);
  for(const q of S.packs)q.x+=q.sp*dt;
  // two programs of the same kind cannot pass each other: a merge conflict
  for(const a of S.packs)if(a.from==0&&!a.gone&&a.x>START)for(const b of S.packs)if(b.from==1&&!b.gone&&b.type==a.type&&b.g!=a.g&&b.x>START&&a.x+b.x>=1&&!a.gone&&a.x<WALLAT+.08&&b.x<WALLAT+.08){
   const at=a.x,k=a.dmg-b.dmg;if(k>5){a.dmg=k;b.gone=1}else if(k<-5){b.dmg=-k;a.gone=1}else a.gone=b.gone=1;ev('clash',{x:at,ty:a.type})}
  for(const q of S.packs){if(q.gone)continue;if(!q.met&&q.x>=WALLAT)if(meet(q)){q.gone=1;continue}if(q.x>=1){hit(q,q.part||1,q.how||'');q.gone=1}}
  S.packs=S.packs.filter(q=>!q.gone);
  const[a,b]=S.P;if(a.hp<=0||b.hp<=0)end(a.hp<=0&&b.hp<=0?-1:a.hp<=0?1:0,'ko');
  else if(S.clock<=0)end(Math.abs(a.hp-b.hp)<.5?-1:a.hp>b.hp?0:1,'time')}
 function rematch(){for(const p of S.P){p.wins=0;p.flow=0}S.round=1;S.winner=-1;fresh();S.phase='intro';S.pt=0;ev('round',{n:1})}
 return{S,E,press,please,clear,tick,rematch,can,cost,hot,drain(){return E.splice(0)}}}
return{create,PROGS,WALLS,CODES,TYPES,PERKS,PLEASE,START,WALLAT,ROUND,HOT,SWAP,FLOWMAX}})();
if(typeof module!='undefined')module.exports=DUEL;
