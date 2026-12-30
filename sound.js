'use strict';
/* All sound is made here: short synth effects and a battle loop that builds up when time runs short. */
const SOUND=(()=>{let ac=null,fx=null,mus=null,noise=null,next=0,step=0,mode='';const vol={music:.6,sound:.8};
const start=()=>{if(ac){ac.resume?.();return}try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}fx=ac.createGain();mus=ac.createGain();const c=ac.createDynamicsCompressor();fx.connect(c);mus.connect(c);c.connect(ac.destination);set();noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
const set=o=>{Object.assign(vol,o);if(ac){fx.gain.value=vol.sound;mus.gain.value=vol.music*.5}};
function tone(f,t,d,o={}){if(!ac)return;const s=(o.at||ac.currentTime)+t,a=ac.createOscillator(),g=ac.createGain();a.type=o.w||'triangle';a.frequency.setValueAtTime(f,s);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,s+d);const v=o.v??.12;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,s+d);let n=a;if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.Q.value=5;a.connect(l);n=l}n.connect(g).connect(o.m?mus:fx);a.start(s);a.stop(s+d+.02)}
function hiss(t,d,o={}){if(!ac)return;const s=(o.at||ac.currentTime)+t,a=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();a.buffer=noise;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1200,s);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,s+d);f.Q.value=o.q||1;g.gain.setValueAtTime(o.v??.2,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);a.connect(f).connect(g).connect(o.m?mus:fx);a.start(s,Math.random()*.1);a.stop(s+Math.min(d,.58))}
const N={U:784,D:392,L:523,R:659},F={
 sign:k=>{tone(N[k],0,.12,{w:'square',v:.05,lp:2600});hiss(0,.05,{f:3000,v:.1})},ready:()=>{tone(660,0,.1);tone(990,.05,.16)},
 typo:()=>{tone(196,0,.14,{w:'sawtooth',v:.09,lp:900});tone(147,.11,.24,{w:'sawtooth',v:.09,lp:900})},no:()=>{tone(220,0,.09,{w:'square',v:.05});tone(208,.09,.12,{w:'square',v:.05})},
 cast:h=>{tone(h?170:300,0,.34,{w:'sawtooth',to:h?900:1200,v:.07,lp:2400});hiss(0,.3,{f:500,to:4000,v:.16})},go:h=>{tone(h?500:900,0,.28,{w:'square',to:120,v:.09,lp:2000});hiss(0,.24,{f:3500,to:400,v:.25})},
 hit:h=>{tone(h?150:210,0,h?.4:.24,{to:45,v:.34,w:'sine'});hiss(0,h?.32:.16,{type:'lowpass',f:h?2600:1900,to:200,v:.42})},pop:()=>{tone(700+Math.random()*500,0,.07,{to:220,w:'square',v:.06});hiss(0,.05,{f:1800,v:.16})},
 block:()=>{tone(130,0,.22,{to:70,v:.3,w:'sine'});tone(523,0,.1,{w:'square',v:.05});hiss(0,.12,{f:900,v:.3})},wall:()=>{for(let i=0;i<4;i++)hiss(i*.035,.06,{f:700+i*260,v:.2});tone(262,0,.2,{to:524,v:.07})},
 mirror:()=>{tone(1568,0,.3,{v:.08});tone(2093,.04,.42,{v:.07})},bounce:()=>{tone(1047,0,.4,{v:.12,w:'sine'});tone(1568,.03,.5,{v:.1,w:'sine'});hiss(0,.2,{f:5000,v:.16})},
 break:()=>{for(let i=0;i<5;i++)hiss(i*.03,.1,{f:2400-i*300,v:.22})},clash:()=>{hiss(0,.35,{f:2600,to:300,v:.42});tone(1300,0,.18,{to:300,w:'square',v:.08})},
 please:on=>{tone(on?880:660,0,.12,{w:'sine',v:.1});tone(on?1319:440,.08,.22,{w:'sine',v:.1})},flow:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.055,.2,{v:.09})),
 ult:()=>{tone(80,0,1.1,{to:640,w:'sawtooth',v:.12,lp:1600});hiss(0,.58,{f:300,to:5000,v:.25});tone(1319,.72,.5,{v:.12})},count:n=>tone(n?523:1047,0,n?.16:.5,{w:'square',v:.08,lp:3000}),
 ko:()=>{tone(300,0,.9,{to:38,v:.4,w:'sine'});hiss(0,.58,{type:'lowpass',f:4000,to:120,v:.5});[392,523,659,784,1047].forEach((f,i)=>tone(f,.75+i*.1,.3,{v:.1}))},form:()=>{for(let i=0;i<9;i++)tone(400+Math.random()*1200,i*.03,.05,{w:'square',v:.05})},ui:()=>tone(880,0,.07,{w:'square',v:.04}),pick:()=>{tone(659,0,.09,{w:'square',v:.05});tone(988,.07,.16,{w:'square',v:.05})},hot:()=>{for(let i=0;i<3;i++){tone(880,i*.16,.12,{w:'square',v:.07});tone(660,i*.16+.08,.1,{w:'square',v:.07})}}};
// the loop: 16 steps a bar, four bars, own tune in A minor pentatonic with a borrowed chord
const BASS=[45,45,41,43],LEAD=['a..c..d.e..d.c.a','c..d..e.g...e...','f.e.c.a.c..d.e..','g..e.d.b.d.e.g.a'],MID={a:69,b:71,c:72,d:74,e:76,f:77,g:79},hz=m=>440*2**((m-69)/12);
function tick(){if(!ac||!mode||ac.state!='running')return;const hot=mode=='hot',menu=mode=='menu',sp=60/(hot?164:menu?112:146)/4;if(next<ac.currentTime)next=ac.currentTime+.05;
 while(next<ac.currentTime+.18){const s=step%16,b=(step>>4)%4,big=(step>>4)%8,at=next,m=1,root=BASS[b];
  if(!menu||s%8==0){if(s%4==0)tone(130,0,.16,{at,m,to:42,v:.36,w:'sine'});if(s%8==4)hiss(0,.13,{at,m,f:1700,v:.26});if(s%2==0||hot)hiss(0,.035,{at,m,type:'highpass',f:7000,v:s%4==2?.12:.06})}
  if([0,3,6,8,11,14].includes(s)&&!(menu&&s%8))tone(hz(root-(s==14?-7:12)+(s==6?12:0)),0,.16,{at,m,w:'sawtooth',v:.17,lp:700});
  if(s%8==0)for(const k of[0,7,b==1?16:15])tone(hz(root+12+k),0,sp*7,{at,m,w:'sawtooth',v:.028,lp:1300,a:.03});
  if(big>1||menu){const c=LEAD[b][s];if(MID[c]){tone(hz(MID[c]+(hot?12:0)),0,.24,{at,m,w:'square',v:.045,lp:3200});tone(hz(MID[c]),sp*3,.2,{at,m,w:'triangle',v:.028})}}
  next+=sp;step++}}
setInterval(tick,60);
return{start,set,play:(k,...a)=>{if(ac&&ac.state=='running')F[k]?.(...a)},music(m){if(m!=mode){mode=m;if(m!='hot')step=0}},suspend:v=>ac&&(v?ac.suspend():ac.resume()),get on(){return ac?.state=='running'}}})();
