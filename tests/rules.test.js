/* node tests/rules.test.js : every program against every firewall, and the special rules */
const A=require('assert'),D=require('../engine.js');let n=0;const ok=(t,f)=>{f();n++;console.log('ok',t)};
const G=(o={})=>{const g=D.create({fighters:['juno','juno'],...o});while(g.S.phase!='fight')g.tick(1/60);g.S.P.forEach(p=>{p.bw=100;p.flow=100});g.drain();return g};
const type=(g,i,c)=>[...c].forEach(k=>g.press(i,k)),run=(g,s,E=[])=>{for(let i=0;i<s*60;i++){g.tick(1/60);E.push(...g.drain())}return E};
const codes=Object.keys(D.CODES);ok('no code begins another code',()=>codes.forEach(a=>codes.forEach(b=>a==b||A(!b.startsWith(a)))));
const fight=(prog,wall,pre)=>{const g=G();if(pre)g.please(0);type(g,0,D.PROGS[prog].code);const E=run(g,.5);if(wall)type(g,1,D.WALLS[wall].code);run(g,4,E);return{g,E,lost:100-g.S.P[1].hp,back:100-g.S.P[0].hp}};
for(const p of['costume','statue','bubbles','dance','shrink','moonwalk'])for(const w of['brick','filter','gate'])ok(`${p} into ${w}`,()=>{const P=D.PROGS[p],W=D.WALLS[w],full=P.dmg*P.n,r=fight(p,w);
 if(W.stops==P.type){A.equal(r.lost,0);if(w=='gate')A(r.back>0,'gate returns it')}else if(W.weak==P.type)A(Math.abs(r.lost-full)<.01,`${r.lost} of ${full}`);else A(r.lost>0&&r.lost<full,`${r.lost} of ${full}`)});
ok('please opens the gate',()=>A.equal(fight('shrink','gate',1).lost,10));
ok('mirror returns a program when timed, punishes when early',()=>{let g=G();type(g,0,'RUR');let E=[];while(!g.S.packs.some(q=>q.x>.7))E.push(...run(g,1/60));type(g,1,'DD');run(g,3,E);A(E.some(e=>e.k=='bounce'));A(g.S.P[0].hp<100);g=G();type(g,1,'DD');A(run(g,.6).some(e=>e.k=='miss'));A(g.S.P[1].lock>0)});
ok('sending drops your own firewall',()=>{const g=G();type(g,0,'DR');A(g.S.P[0].wall);type(g,0,'RUR');A(!g.S.P[0].wall)});
ok('same kinds cancel in the middle',()=>{const g=G();type(g,0,'RUR');type(g,1,'RUR');A(run(g,3).some(e=>e.k=='clash'));A.equal(g.S.P[0].hp+g.S.P[1].hp,200)});
ok('no bandwidth or no flow: nothing is sent',()=>{const g=G();g.S.P[0].bw=5;type(g,0,'RUR');A(g.drain().some(e=>e.k=='nobw'));g.S.P[0].bw=100;g.S.P[0].flow=50;type(g,0,'ULDR');A(g.drain().some(e=>e.k=='noflow'));A.equal(g.S.casts.length,0)});
ok('typo locks briefly',()=>{const g=G();type(g,0,'RR');A(g.S.P[0].lock>0);A(!g.press(0,'U'));run(g,.6);A(g.press(0,'U'))});
ok('time up: healthier wins, level replays',()=>{let g=G();g.S.P[1].hp=50;g.S.clock=.01;run(g,.1);A.equal(g.S.P[0].wins,1);g=G();g.S.clock=.01;run(g,6);A.equal(g.S.round,1);A.deepEqual(g.S.P.map(p=>p.wins),[0,0])});
ok('two rounds win the match, rematch resets it',()=>{const g=G();for(let r=0;r<2;r++){while(g.S.phase!='fight')g.tick(1/60);g.S.P[1].hp=1;g.S.P[0].bw=100;g.S.P[0].lock=0;type(g,0,'RUR');run(g,5)}run(g,3);A.equal(g.S.phase,'over');g.rematch();A.equal(g.S.P[0].wins,0);A.equal(g.S.phase,'intro')});
console.log(n+' passed');
