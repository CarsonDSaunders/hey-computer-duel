'use strict';
/* The computer opponent. It sees what a person sees (signs, programs in the air, the other fighter's firewall),
   after a reaction delay, and it plays by tapping the same keys at a human pace. */
const BOT=(()=>{
const LEVELS={
 chill:{name:'Chill',tap:.36,react:.8,read:.5,think:[1.5,3],heavy:.15,mirror:0,slip:.09,bluff:0,polite:.1,err:.2},
 sharp:{name:'Sharp',tap:.21,react:.45,read:.76,think:[.7,1.7],heavy:.35,mirror:.12,slip:.04,bluff:.06,polite:.5,err:.1},
 fierce:{name:'Fierce',tap:.125,react:.27,read:.93,think:[.25,.9],heavy:.5,mirror:.3,slip:.012,bluff:.14,polite:.85,err:.045}};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function create(D,me,level){const L=LEVELS[level]||LEVELS.sharp,S=D.S,{PROGS,WALLS,SWAP,WALLAT}=DUEL,foe=1-me;
 let keys=[],wait=rnd(.4,1),next=0,seen=new Map(),habit={brick:1,filter:1,gate:1,mirror:.4},lastWall=null,plan='';
 const eta=q=>(WALLAT-q.x)/q.sp;
 const type=(code,why)=>{plan=why;keys=[...code];if(Math.random()<L.slip*code.length&&why!='bluff')keys[keys.length-1]=pick(['U','D','L','R'])};
 const ANSWER={F:'brick',S:'filter',T:'gate'};
 return{level,tick(dt){const p=S.P[me],f=S.P[foe];if(S.phase!='fight'){keys=[];seen.clear();wait=rnd(L.think[0],L.think[1]);return}
  for(const s of seen.values())s.t+=dt;
  const w=f.wall?.k;if(w&&w!=lastWall)habit[w]+=1;lastWall=w;if(f.mir>0&&!f.mc){habit.mirror+=.6}f.mc=f.mir>0;for(const k in habit)habit[k]=Math.max(.3,habit[k]*(1-dt*.03));
  // what is coming at me: casts being wound up show their signs, packets show their shape
  const threats=[];for(const c of S.casts)if(c.p==foe)threats.push({k:'c'+c.v,ty:PROGS[c.k].ult?'F':PROGS[c.k].type,eta:c.t+PROGS[c.k].time*.86,pl:c.pl});
  const groups={};for(const q of S.packs)if(q.from==foe&&!q.met){const k=(q.ref?'r':'c')+q.v+(q.m=='makeover'?q.type:'')+(q.ref||'');if(!groups[k]||eta(q)<groups[k].eta)groups[k]={k:k.replace(/F$/,q.m=='makeover'?'':'F'),ty:q.type,eta:eta(q),pl:q.pl}}
  threats.push(...Object.values(groups));threats.sort((a,b)=>a.eta-b.eta);
  for(const t of threats)if(!seen.has(t.k))seen.set(t.k,{t:0,done:0,react:L.react*rnd(.8,1.3)});if(seen.size>40)seen.clear();
  if(p.lock>0){keys=[];next=L.tap;return}
  // defend first
  const T=threats.find(t=>{const s=seen.get(t.k);return s&&!s.done&&s.t>s.react});
  if(T&&plan!='wall'){const s=seen.get(T.k),need=ANSWER[T.ty],up=p.wall?.k;
   if(up==need&&p.wall.t>T.eta+.1&&!(up=='gate'&&T.pl))s.done=1;
   else if(T.eta<2.2){if(s.go==null){const good=Math.random()<L.read;s.go=!good?Math.random()<.45?pick(['brick','filter','gate'].filter(k=>k!=need)):'none':Math.random()<L.mirror||T.pl&&T.ty=='T'&&L.mirror?'mirror':need}
    if(s.go=='none')s.done=1;
    else if(s.go=='mirror'){const lead=L.tap*1.1+.14;if(T.eta<=lead+rnd(-L.err,L.err)*.5){s.done=1;if(p.buf)D.clear(me);type(WALLS.mirror.code,'wall');next=0}}
    else if(p.bw>=WALLS[s.go].cost){s.done=1;if(p.buf)D.clear(me);type(WALLS[s.go].code,'wall');next=Math.min(next,L.tap*.5)}}}
  // then think about attacking
  if(!keys.length){plan='';if((wait-=dt)<=0){wait=rnd(L.think[0],L.think[1]);const soon=threats[0]&&threats[0].eta<1.3&&L!=LEVELS.chill;
    if(!soon&&!(p.wall&&threats.length)){const k=choose(p,f);if(k){if(Math.random()<L.bluff&&!PROGS[k].ult){type(PROGS[k].code.slice(0,-1)+'x','bluff')}else{
      const gatey=f.wall?.k=='gate'||habit.gate>habit.brick&&habit.gate>habit.filter;if(PROGS[k].type=='T'&&gatey&&Math.random()<L.polite&&!p.please&&p.bw>=PROGS[k].cost+8)D.please(me);type(PROGS[k].code,'cast')}}}}}
  if(keys.length&&(next-=dt)<=0){next=L.tap*rnd(.8,1.3);let k=keys.shift();if(k=='x'){D.clear(me);return}if(p.fx.mixed>0&&Math.random()<.4+L.read*.6)k=SWAP[k];if(!D.press(me,k))keys=[]}},
 get plan(){return plan}};
 function choose(p,f){if(D.can(me,'makeover')&&Math.random()<.8)return'makeover';const up=f.wall?.k,save=level=='chill'?0:12,
   score={F:1/(habit.brick+habit.mirror*.3),S:1/(habit.filter+habit.mirror*.1),T:1/(habit.gate+habit.mirror*.3)};
  if(up){score[WALLS[up].stops]*=level=='chill'?.7:.12;score[WALLS[up].weak]*=level=='chill'?1.2:2.6}
  const list=Object.keys(PROGS).filter(k=>!PROGS[k].ult&&p.bw>=PROGS[k].cost+save).map(k=>[k,score[PROGS[k].type]*(PROGS[k].heavy?p.bw>45?L.heavy*1.6:.05:1)]);
  let r=Math.random()*list.reduce((a,b)=>a+b[1],0);for(const[k,s]of list)if((r-=s)<=0)return k;return null}}
return{create,LEVELS}})();
if(typeof module!='undefined')module.exports=BOT;
