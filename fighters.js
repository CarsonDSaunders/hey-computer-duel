'use strict';
/* The fighters: joints are solved from where the hands and feet should be, so palms meet, feet stay planted and knees bend.
   Local space: x to their left, y up, z towards the opponent. Torso space starts at the hips. */
const mpt=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const v3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len:a=>hyp(...a),nrm:a=>{const l=hyp(...a)||1;return a.map(v=>v/l)},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
// frame at a, y axis pointing to b, z axis as near to fwd as possible
function aim(M,a,b,fwd=[0,0,1]){const y=v3.nrm(v3.sub(b,a));let x=v3.cross(y,fwd);if(v3.len(x)<.01)x=v3.cross(y,[1,0,0]);x=v3.nrm(x);const z=v3.cross(x,y);return mul(M,[...x,0,...y,0,...z,0,...a,1])}
function bone(M,a,b,w,d,c,g,p='limb',over=.03,fwd){const l=v3.len(v3.sub(b,a)),F=aim(M,a,b,fwd);dr(p,xf(F,0,l/2,0,0,0,0,w,l+over*2,d),c,g);return F}
function ik(a,b,l1,l2,hint){let d=v3.sub(b,a),l=v3.len(d);const m=l1+l2-.012;if(l>m){d=d.map(v=>v*m/l);b=v3.add(a,d);l=m}l=max(l,abs(l1-l2)+.02);const n=v3.nrm(d),k=(l1*l1-l2*l2+l*l)/(2*l),h=Math.sqrt(max(0,l1*l1-k*k)),s=v3.nrm(v3.add(hint,n,-v3.dot(hint,n)));return[v3.add(v3.add(a,n,k),s,h),b]}
/* poses: hip, torso [pitch,yaw,roll], head [pitch,yaw,roll], hands in torso space, feet in local space, face */
const PZ={
 idle:{hip:[0,.88,0],t:[.12,.3,0],h:[-.04,-.25,0],L:[.12,.42,.4],R:[-.3,.3,.26],fL:[.2,0,.3],fR:[-.24,0,-.26]},
 menu:{hip:[0,.95,0],t:[-.03,.12,.03],h:[.0,.05,-.05],L:[.33,.02,.12],R:[-.2,.56,.33],fL:[.16,0,.1],fR:[-.17,0,-.04]},
 U:{hip:[0,.95,0],t:[-.06,.1,0],h:[-.02,-.1,0],L:[.036,.36,.45],R:[-.036,.36,.45],fL:[.2,0,.24],fR:[-.24,0,-.22]},
 D:{hip:[0,.7,0],t:[.2,.1,0],h:[-.12,-.1,0],L:[.13,.27,.46],R:[-.13,.4,.46],fL:[.32,0,.3],fR:[-.36,0,-.24]},
 L:{hip:[.03,.84,-.05],t:[.04,.3,-.07],h:[0,-.3,.06],L:[.13,.36,.44],R:[-.09,.42,.46],fL:[.26,0,.26],fR:[-.26,0,-.26]},
 R:{hip:[0,.82,.1],t:[.2,.12,0],h:[-.16,-.12,0],L:[.09,.44,.47],R:[-.09,.4,.5],fL:[.2,0,.36],fR:[-.24,0,-.34]},
 wind:{hip:[0,.76,-.14],t:[-.02,-.75,.06],h:[0,.65,0],L:[.06,.5,.46],R:[-.42,.56,-.3],fL:[.2,0,.34],fR:[-.26,0,-.4]},
 cast:{hip:[0,.7,.26],t:[.34,.55,0],h:[-.24,-.5,0],L:[.4,.42,-.3],R:[-.1,.6,.58],fL:[.16,0,.62],fR:[-.28,0,-.46]},
 guard:{hip:[0,.76,-.04],t:[.14,.0,0],h:[.02,0,0],L:[.2,.6,.46],R:[-.2,.6,.46],fL:[.24,0,.34],fR:[-.28,0,-.36]},
 swipe:{hip:[0,.8,.06],t:[.05,-.6,0],h:[0,.5,0],L:[-.12,.54,.5],R:[-.4,.2,-.1],fL:[.2,0,.36],fR:[-.26,0,-.3]},
 hurt:{hip:[0,.82,-.24],t:[-.42,-.2,.1],h:[-.35,.1,.15],L:[.5,.72,.2],R:[-.52,.62,.24],fL:[.22,0,.3],fR:[-.26,0,-.42]},
 frozen:{hip:[0,.92,0],t:[-.12,.2,.08],h:[-.12,-.1,.12],L:[.42,.86,.24],R:[-.46,.72,.26],fL:[.28,.0,.16],fR:[-.3,0,-.18]},
 typo:{hip:[0,.93,0],t:[.05,0,.05],h:[.12,-.2,.25],L:[.34,.05,.14],R:[-.24,.98,.1],fL:[.18,0,.12],fR:[-.2,0,-.1]},
 win:{hip:[0,.98,0],t:[-.12,.05,0],h:[-.2,.1,0],L:[.34,.12,.1],R:[-.42,1.02,-.06],fL:[.26,0,.12],fR:[-.26,0,-.08]},
 down:{hip:[0,.5,-.1],t:[.45,.1,.1],h:[.4,.1,.2],L:[.26,-.1,.42],R:[-.3,-.05,.38],fL:[.28,0,.34],fR:[-.3,0,-.3]}};
const KEYS=['hip','t','h','L','R','fL','fR'];
/* hands: shape, where the fingers point and where the palm faces, in torso space. A missing direction follows the forearm.
   The four signs: Spire (up), Root (down), Loop (left), Fork (right). */
const SHAPES={ // curl of index, middle, ring, little; spread; thumb middle and tip (x towards the thumb side, y along the fingers, z out of the palm)
 relax:[.3,.38,.45,.5,.05,[.085,.06,.03],[.095,.11,.045]],fist:[1,1,1,1,0,[.06,.07,.075],[.0,.1,.098]],open:[.04,.02,.05,.1,.13,[.1,.05,.02],[.135,.1,.02]],
 spire:[0,0,1,1,.0,[.06,.07,.06],[.0,.09,.09]],fork:[0,0,1,1,.3,[.06,.07,.06],[-.01,.09,.09]],ring:[.62,.16,.1,.08,.2,[.085,.075,.07],[.045,.14,.115]],grip:[.78,.8,.82,.84,0,[.06,.08,.07],[.02,.12,.085]],root:[1,1,1,1,0,[.06,.09,.03],[.066,.165,.0]]};
const HP={U:[['spire',[0,1,.12],[-1,0,0]],['spire',[0,1,.12],[1,0,0]]],D:[['fist',[-1,0,.1],[0,0,-1]],['fist',[1,0,.1],[0,0,-1]]],L:[['ring',[-.2,1,.25],[-.75,0,.65]],['ring',[.2,1,.25],[.75,0,.65]]],R:[['fork',[-.42,.3,1],[-.6,-.8,0]],['fork',[.42,.3,1],[.6,-.8,0]]],
 guard:[['open',[.12,1,.12],[0,0,1]],['open',[-.12,1,.12],[0,0,1]]],cast:[['fist'],['open',[0,1,.15],[0,0,1]]],wind:[['spire',[-.1,1,.1],[-1,0,.2]],['fist']],swipe:[['open',[-.5,.8,.2],[0,0,1]],['fist']],hurt:[['open'],['open']],frozen:[['open'],['open']],down:[['open',[0,-.2,1],[0,-1,0]],['open',[0,-.2,1],[0,-1,0]]],win:[['fist'],['grip']],menu:[['relax'],['grip']],idle:[['relax',[-.1,.7,.7],[-.7,-.2,.5]],['grip']],dance:[['open'],['grip']],moon:[['relax'],['grip']],typo:[['relax'],['relax']]};
function drawHand(n,H,i,el,wr,Z,s,skin,g,k){const[shape,dir,nrm]=(HP[Z]||HP.idle)[i],T=SHAPES[shape],fore=v3.nrm(v3.sub(wr,el)),W=[...T.slice(0,5),...T[5],...T[6],...(dir?v3.nrm(dir):fore),...(nrm||[-s*.8,-.4,.25])],
 h=n.hand||(n.hand=[null,null]);if(!h[i])h[i]=W;else for(let j=0;j<W.length;j++)h[i][j]+=(W[j]-h[i][j])*min(1,k*1.5);const v=h[i],t=-s,K=1.22;
 const F=xf(aim(H,wr,v3.add(wr,v.slice(11,14)),v.slice(14,17)),0,0,0,0,0,0,K);
 dr('rbox',xf(F,0,.045,0,0,0,0,.115,.14,.062),skin,g);dr('ball',xf(F,t*.036,.035,.016,0,0,0,.062,.09,.055),skin,g);
 for(let f=0;f<4;f++){const c=v[f],a1=c*1.45,a2=a1+c*1.6,sx=t*(1.4-f)*v[4]*(1-c),L1=[.05,.056,.052,.042][f],L2=L1*.95,p=[t*(.04-f*.0267),.1-abs(f-1.2)*.005,.0],w=[.034,.035,.034,.03][f],
   q=v3.add(p,[sin(sx)*cos(a1)*L1*1.25,cos(sx)*cos(a1)*L1*1.25,sin(a1)*L1]),r=v3.add(q,[sin(sx)*cos(a2)*L2,cos(sx)*cos(a2)*L2,sin(a2)*L2]);bone(F,p,q,w,w,skin,g,'limb',.014);bone(F,q,r,w*.95,w*.95,skin,g,'limb',.012)}
 const m=[t*v[5],v[6],v[7]],e=[t*v[8],v[9],v[10]];bone(F,[t*.04,.015,.012],m,.04,.04,skin,g,'limb',.012);bone(F,m,e,.036,.036,skin,g,'limb',.014);return F}
const remote=(M,C,g)=>{dr('rbox',xf(M,0,.08,0,0,0,0,.09,.34,.06),'#241a44',g);dr('ball',xf(M,0,.2,.035,0,0,0,.05,.05,.03),'#ff2e74',3);for(let i=0;i<3;i++)dr('rbox',xf(M,0,.12-i*.05,.034,0,0,0,.05,.025,.015),i?'#fff7e8':C.col,3)};
const CROWDCOSTUMES=['knight','astronaut','superhero','chef','clown','viking','cowboy','witch','firefighter','jester','pilot','diver','snow queen','beekeeper','explorer','sailor','elf','scarecrow'],FORMS=['rubber duck','teapot','disco ball','cake','cactus','traffic cone','pumpkin','snowman','mushroom','toaster','popcorn','cupcake'];
const rgbDim=(c,k)=>rgb(c).map(v=>v*k),GOLD=c=>{const k=.5+.75*(.3*c[0]+.59*c[1]+.11*c[2]);return[min(1,k),min(1,k*.78),min(1,k*.22)]};
const put3=(M,L,g=0)=>{for(const q of L)dr(q.p,xf(M,...q.at,...q.r,...q.s),q.c,q.g||g)};
function newFighter(id,side){return{id,side,x:side?3.3:-3.3,z:0,act:'idle',at:0,sign:'',face:'set',faceT:0,pose:null,sz:1,glitch:0,costume:null,form:null,tails:{},shake:0,push:0,pops:0,home:side?3.3:-3.3,aura:0}}
// cloth and long hair: a chain that hangs, trails and settles
function tail(n,key,a,back,N,len,dt,draw){let T=n.tails[key];if(!T||v3.len(v3.sub(T[0].p,a))>2)T=n.tails[key]=Array.from({length:N},(_,i)=>({p:v3.add(a,back,i*len),o:v3.add(a,back,i*len)}));const t=VIEW.time,dd=min(dt,.033);
 for(let i=1;i<N;i++){const q=T[i],v=v3.sub(q.p,q.o).map(k=>k*.9);q.o=q.p;q.p=[q.p[0]+v[0]+(back[0]*2.6+sin(t*3+i*.8+n.side)*.8)*dd*dd*9,q.p[1]+v[1]-6*dd*dd*(.6+.4*sin(t*2.3+i)),q.p[2]+v[2]+(back[2]*2.6+cos(t*2.6+i*.7)*.7)*dd*dd*9]}
 T[0].p=T[0].o=a;for(let k=0;k<3;k++)for(let i=1;i<N;i++){const p=T[i-1].p,q=T[i],d=v3.sub(q.p,p),l=v3.len(d)||.01;q.p=v3.add(p,d,len/l);if(q.p[1]<.05)q.p[1]=.05}
 for(let i=1;i<N;i++)draw(T[i-1].p,T[i].p,i/(N-1))}
function drawFighter(n,dt,still){const C=CAST[n.id],t=VIEW.time+n.side*1.7,k=1-Math.exp(-dt*(n.act=='cast'||n.act=='hurt'?26:15));n.at+=dt;n.faceT-=dt;n.shake=max(0,n.shake-dt*3);n.glitch=max(0,n.glitch-dt*1.7);n.push*=Math.exp(-dt*5);n.sz+=((n.tiny?.52:1)-n.sz)*(1-Math.exp(-dt*7));
 const g=still?0:min(.9,n.glitch),dir=n.side?-1:1,frozen=n.act=='frozen';TN=frozen?GOLD:null;
 const face0=n.side?-PI/2:PI/2,A=face0+(n.turn??(n.side?.5:-.5));
 if(n.form){drawForm(n,A,t,g);TN=null;return}
 let Z=PZ[n.act]?n.act:'idle';if(n.act=='sign')Z=n.sign||'U';const S=PZ[Z],W={};for(const q of KEYS)W[q]=[...S[q]];
 // life on top of the pose
 if(n.act=='sign'){const q=Math.exp(-n.at*11)*.13;W.L[2]+=q;W.R[2]+=q;W.hip[1]-=q*.35}   // every sign lands with a snap
 if(Z=='idle'||Z=='guard'||n.act=='sign'){const b=sin(t*3.6);W.hip[1]+=b*.018;W.L[1]+=b*.014;W.R[1]-=b*.014;W.t[0]+=b*.014}
 if(Z=='menu'){W.hip[1]+=sin(t*1.8)*.008;W.t[2]+=sin(t*.9)*.02;W.R[1]+=sin(t*1.8)*.015}
 if(Z=='win'){W.hip[1]+=abs(sin(t*5))*.03;W.R[1]+=sin(t*10)*.04}
 let lift=0,spin=0;
 if(n.act=='dance'){const q=t*6.4,s=sin(q),c=cos(q*2);W.hip=[s*.13,.84+c*.05,0];W.t=[.04,s*.3,-s*.16];W.h=[c*.08,-s*.2,s*.2];const up=sin(q/4)>0;W.L=up?[.3+s*.1,.98+c*.06,.18]:[.26,.36+s*.16,.36];W.R=up?[-.3,.4-s*.16,.36]:[-.3+s*.1,.98+c*.06,.18];W.fL=[.24,max(0,s)*.12,.1];W.fR=[-.24,max(0,-s)*.12,-.04]}
 if(n.act=='moon'){const q=t*5,s=sin(q),c=cos(q);W.hip=[0,.88,.02];W.t=[.14,.1,0];W.h=[.1,0,0];W.L=[.34,.1+s*.05,.16-s*.16];W.R=[-.34,.1-s*.05,.16+s*.16];W.fL=[.13,max(0,c)*.13,s*.26];W.fR=[-.13,max(0,-c)*.13,-s*.26];spin=0}
 if(n.act=='win'&&n.at<.45)lift=sin(n.at/.45*PI)*.35;
 if(!n.pose){n.pose={};for(const q of KEYS)n.pose[q]=[...W[q]]}for(const q of KEYS)for(let i=0;i<3;i++)n.pose[q][i]+=(W[q][i]-n.pose[q][i])*(frozen?1:/dance|moon/.test(n.act)?min(1,k*1.6):k);
 const Q=n.pose,sh=n.shake&&!still?sin(t*70)*.05*n.shake:0;n.x=n.home-dir*n.push;
 const R=xf(ID,n.x+sh,lift,n.z,0,A+spin,0,n.sz),Hl=xf(ID,...Q.hip,...Q.t),H=mul(R,Hl);
 const cos_=n.costume&&WORDS.CH[n.costume],skin=C.skin,shoe=OUT[n.id].shoe;
 const top=cos_?cos_.top:OUT[n.id].top,bot=cos_?cos_.bot:OUT[n.id].bot,slv=cos_?cos_.top:OUT[n.id].sleeve;
 // legs
 for(const s of[1,-1]){const hj=mpt(Hl,[s*.115,-.03,0]),ft=s>0?Q.fL:Q.fR,ank=[ft[0],ft[1]+.1,ft[2]],[kn,an]=ik(hj,ank,.45,.45,[s*.22,.1,1]),wide=!cos_&&OUT[n.id].wide;
  bone(R,kn,hj,.2*(wide||1),.21*(wide||1),bot,g);bone(R,an,kn,.165*(wide||1),.175*(wide||1),!cos_&&OUT[n.id].shin||bot,g);
  const F=xf(R,an[0],an[1],an[2],min(.7,ft[1]*3),s*.22);dr('rbox',xf(F,0,-.045,.07,0,0,0,.17,.13,.36),shoe,g);dr('rbox',xf(F,0,-.095,.07,0,0,0,.185,.05,.38),'#fff7e8',g);dr('limb',xf(F,0,.03,-.01,0,0,0,.17,.14,.18),shoe,g);
  if(!cos_)OUT[n.id].leg?.(R,F,kn,an,hj,s,g)}
 // torso: wedge shoulders, narrow waist
 dr('rbox',xf(H,0,.0,0,0,0,0,.36,.2,.25),bot,g);dr('limb',xf(H,0,.29,0,PI,0,0,.5,.6,.3),top,g);dr('rbox',xf(H,0,.47,0,0,0,0,.5,.2,.27),top,g);
 dr('cyl',xf(H,0,.6,.0,.06,0,0,.13,.16,.13),skin,g);
 // arms
 const hands=[];for(const s of[1,-1]){const sj=[s*.27,.5,0],hd=s>0?Q.L:Q.R,[el,wr]=ik(sj,hd,.29,.31,[s*.75,-1,-.25]);
  dr('ball',xf(H,...sj,0,0,0,.2,.2,.2),slv,g);bone(H,el,sj,.15,.15,slv,g);const bare=!cos_&&OUT[n.id].bare,E=bone(H,wr,el,.125,.125,bare?skin:slv,g);
  const Zh=n.act=='dance'?'dance':n.act=='moon'?'moon':Z,Fh=drawHand(n,H,s>0?0:1,el,wr,Zh,s,skin,g,k);
  if(!cos_)OUT[n.id].arm?.(H,sj,el,wr,E,s,g,skin);hands[s>0?0:1]=mpt(H,v3.add(wr,v3.nrm(v3.sub(wr,el)),.1));
  // the remote sits in the right hand, or clips to the belt when both hands are busy
  if(s<0)HP[Zh]?.[1][0]=='grip'?remote(xf(Fh,0,.075,.05,-.15,0,PI/2,.82),C,g):remote(xf(H,-.235,-.03,.03,0,-PI/2,.12,.8),C,g)}
 n.hands=hands;
 // head
 const N=xf(H,0,.66,.01,...Q.h),h=xf(N,0,.27,.02);n.headM=h;n.top=mpt(R,[0,2.5,0]);dr('head',xf(h,0,0,0,0,0,0,.52,.52,.53),skin,g>0?g:-2);for(const s of[-1,1])dr('ball',xf(h,s*.255,-.03,-.01,0,s*.3,0,.06,.13,.09),skin,g);
 const bl=(t*.31+n.side*.4)%1<.035,ex=n.faceT>0?n.face:n.act=='dance'?'shock':n.act=='moon'?'smug':n.base||'set';dr('mask',xf(h,0,0,0,0,0,0,.52,.52,.53),faceUV(n.id,bl&&/set|smug|grin/.test(ex)?'blink':ex));
 const back=[-dir*.9,-.25,-.35];hairdo(n,h,H,C,t,dt,back,!!(cos_&&(cos_.hat||cos_.hp.length)),g);
 if(cos_){for(const s of['hat','face'])if(cos_[s])put3(xf(h,0,.02,0,0,0,0,.96),WORDS.WEAR[cos_[s]].P,g);if(cos_.back)put3(H,WORDS.WEAR[cos_.back].P,g);put3(xf(h,0,0,0,0,0,0,.96),cos_.hp,g);put3(H,cos_.bp,g)}
 else OUT[n.id].body(n,H,R,h,t,dt,back,g);
 // pop-ups stuck to them
 for(let i=0;i<min(6,Math.ceil(n.pops));i++){const a=i*2.1+t*.5,M=xf(H,sin(a)*.42,.1+i*.14,cos(a)*.34+.05,sin(t*2+i)*.2,a,.2*sin(i*3));popup(M,.62,i)}
 TN=null}
function popup(M,s,i){const c=['#ff2e74','#19d3e0','#ffc21f','#9b6bff'][i%4];dr('rbox',xf(M,0,0,0,0,0,0,.46*s,.34*s,.05*s),'#fff7e8',2);dr('box',xf(M,0,.115*s,.012*s,0,0,0,.42*s,.075*s,.05*s),c,2);dr('ball',xf(M,.165*s,.115*s,.045*s,0,0,0,.045*s),'#fff7e8',2);if(i%2){dr('box',xf(M,0,-.01*s,.028*s,0,0,0,.3*s,.03*s,.01*s),'#241a44',2);dr('rbox',xf(M,0,-.09*s,.03*s,0,0,0,.18*s,.07*s,.02*s),c,2)}else{dr('cone',xf(M,0,-.045*s,.03*s,0,0,0,.15*s,.16*s,.03*s),'#ffc21f',2);dr('box',xf(M,0,-.045*s,.045*s,0,0,0,.02*s,.07*s,.01*s),'#241a44',2)}}
/* turned into a thing: the thing, with their own face, two feet and somewhere to be */
function drawForm(n,A,t,g){const o=WORDS.OBJ[n.form],k=1.55/o.ext,j=abs(sin(t*6)),q=1-.13*(1-j)**3,R=xf(ID,n.x=n.home-(n.side?-1:1)*n.push,.13+j*.24,n.z,0,A+(n.side?.25:-.25)+sin(t*3)*.3,sin(t*6)*.13,1.05/q,q,1.05/q);put3(xf(R,0,-o.lo[1]*k,0,0,0,0,k),o.P,g);const topY=(o.hi[1]-o.lo[1])*k,fz=/disco|mushroom/.test(n.form)?o.hi[2]*k:o.hi[2]*k,y=topY*(/snowman/.test(n.form)?.82:/disco/.test(n.form)?.42:/mushroom/.test(n.form)?.3:.46);
 for(const s of[-1,1])dr('ball',xf(R,s*.2,-.05+max(0,sin(t*6+s*1.5))*.08,.1,0,0,0,.24,.17,.36),'#241a44',g);dr('card',xf(R,0,y,fz+.03,0,0,0,.74,.74,1),faceUV(n.id,sin(t*2)>.2?'dizzy':'shock'));n.top=mpt(R,[0,topY+.5,0]);n.hands=[mpt(R,[.4,.6,.2]),mpt(R,[-.4,.6,.2])];n.headM=xf(R,0,y,0)}
/* ---------- hair ---------- */
const SPK=(h,x,y,z,rx,ry,rz,w,l,c,g,d=w*.62)=>dr('spike',xf(xf(h,x,y,z,rx,ry,rz),0,l*.42,0,0,0,0,w,l,d),c,g>0?g:-1);
function hairdo(n,h,H,C,t,dt,back,hat,g){const c=C.hair,q=g>0?g:-1,sw=sin(t*2.1)*.05;
 dr('dome',xf(h,0,.035,-.03,-.26,0,0,.585,.52,.585),c,q);dr('ball',xf(h,0,.0,-.085,0,0,0,.56,.5,.42),c,q);
 // fringe: big swept clumps that leave the eyes clear
 const F={juno:[[-.95,.3,.17,.3],[-.55,.27,.2,.34],[-.12,.24,.19,.32],[.3,.2,.17,.2],[.66,.24,.16,.05],[1.02,.32,.14,-.1]],bea:[[-1,.34,.15,.1],[-.6,.2,.2,-.3],[-.2,.21,.2,-.25],[.2,.21,.2,.25],[.6,.2,.2,.3],[1,.34,.15,-.1]],max:[[-.95,.24,.18,.5],[-.5,.22,.2,.4],[0,.25,.2,.05],[.5,.22,.2,-.4],[.95,.24,.18,-.5]],nari:[[-1.02,.42,.14,.04],[-.66,.2,.17,0],[-.33,.21,.18,0],[0,.21,.18,0],[.33,.21,.18,0],[.66,.2,.17,0],[1.02,.42,.14,-.04]]}[n.id];
 for(const[a,l,w,r]of F)SPK(h,sin(a)*.225,.215,cos(a)*.235,PI-.36,a,a*.1+r,w,l,n.id=='juno'&&a<-.5?C.tip:c,g,.1);
 if(n.id=='juno'){if(!hat)for(const[x,z,rx,rz,l,k]of[[.02,.12,.25,.1,.36],[-.14,.03,-.1,.6,.38,1],[.15,.03,-.15,-.55,.36],[0,-.06,-.6,.05,.42],[-.18,-.1,-.8,.85,.36],[.18,-.1,-.8,-.85,.36,1],[-.08,-.18,-1.25,.35,.4],[.1,-.18,-1.25,-.35,.4],[0,-.22,-1.8,0,.34]])SPK(h,x,.18,z,rx+sw,0,rz,.24,l,k?C.tip:c,g);for(const s of[-1,1])SPK(h,s*.13,-.1,-.2,-2.7,0,s*.25,.2,.3,c,g);
  for(const s of[-1,1]){dr('cyl',xf(h,s*.29,-.02,-.02,0,0,PI/2,.23,.1,.23),'#fff7e8',g);dr('cyl',xf(h,s*.345,-.02,-.02,0,0,PI/2,.15,.03,.15),C.col,3)}if(!hat)dr('arc',xf(h,0,.03,-.05,PI,0,0,.62,.66,.34),'#fff7e8',g)}
 if(n.id=='bea'){for(const s of[-1,1]){if(!hat){dr('ball',xf(h,s*.24,.28,-.1,0,0,0,.29),c,q);SPK(h,s*.24,.38,-.1,-.4,0,-s*.7,.14,.24,C.tip,g);SPK(h,s*.3,.3,-.12,-1,0,-s*1.1,.14,.24,C.tip,g);dr('ring',xf(h,s*.21,.22,-.09,PI/2,0,s*.5,.2,.2,.6),'#fff7e8',g)}SPK(h,s*.25,.1,.06,PI,0,s*-.04,.13,.5,c,g);SPK(h,s*.12,-.1,-.2,-2.8,0,s*.2,.22,.3,c,g)}}
 if(n.id=='max'){if(!hat)for(const[x,z,rx,rz,l,w]of[[0,.14,.5,0,.5,.26],[-.15,.1,.3,.5,.46,.25],[.15,.1,.3,-.5,.46,.25],[-.08,0,-.15,.2,.58,.28],[.1,0,-.15,-.25,.56,.28],[-.2,-.05,-.4,.95,.46,.26],[.2,-.05,-.4,-.95,.46,.26],[0,-.12,-.75,0,.56,.28],[-.16,-.16,-1.1,.6,.44,.25],[.16,-.16,-1.1,-.6,.44,.25],[0,-.22,-1.6,0,.42,.26]])SPK(h,x,.17,z,rx+sw,0,rz,w,l,c,g);for(const s of[-1,1])SPK(h,s*.14,-.08,-.2,-2.5,0,s*.4,.22,.3,c,g);
  dr('ring',xf(h,0,.13,-.01,PI/2-.12,0,0,.585,.585,1.25),'#e2263f',g);const a=mpt(h,[0,.12,-.32]);for(const s of[0,1])tail(n,'band'+s,a,back,7,.13,dt,(p,q2,u)=>bone(ID,p,q2,.03,.1*(1-u*.35),'#e2263f',g,'box',.01,[0,1,0]))}
 if(n.id=='nari'){dr('rbox',xf(h,0,-.14,-.19,.08,0,0,.5,.5,.2),c,q);for(let i=0;i<4;i++){const a=mpt(h,[-.17+i*.113,-.22,-.24]);tail(n,'hair'+i,a,[back[0]*.55,-.6,back[2]*.6],7,.15,dt,(p,q2,u)=>bone(ID,p,q2,.2*(1-u*.72)+.03,.13*(1-u*.7)+.02,u>.8?C.tip:c,g>0?g:-1,'limb',.05))}
  if(!hat){dr('ball',xf(h,.2,.24,-.12,0,0,0,.16),'#ffc21f',g);for(const s of[-1,1])SPK(h,.2+s*.02,.25,-.12,0,0,-s*1.2,.12,.26,'#ff5fa8',g)}}}
/* ---------- outfits ---------- */
const seam=(H,x,y,z,w,h,d,c,g,rz=0,rx=0)=>dr('rbox',xf(H,x,y,z,rx,0,rz,w,h,d),c,g);
const OUT={
 juno:{top:'#1d1838',bot:'#2c3357',sleeve:'#f4f7ff',shoe:'#19d3e0',wide:1.12,
  leg(R,F,kn,an,hj,s,g){bone(R,v3.add(an,[0,.03,0]),v3.add(an,[0,.12,0]),.2,.21,'#1d1838',g,'cyl',0);const K=aim(R,kn,hj);seam(K,s*.1,.18,0,.07,.18,.15,'#3d4674',g);seam(K,0,.12,0,.235,.03,.245,'#ff2e74',g)},
  arm(H,sj,el,wr,E,s,g){bone(H,v3.add(wr,v3.sub(el,wr),.02),v3.add(wr,v3.sub(el,wr),.3),.17,.17,'#19d3e0',g,'cyl',0);bone(H,el,v3.add(el,v3.sub(sj,el),.45),.185,.185,'#f4f7ff',g);const U=aim(H,el,sj);seam(U,s*.085,.18,0,.03,.16,.1,'#ff2e74',g)},
  body(n,H,R,h,t,dt,back,g){for(const s of[-1,1]){seam(H,s*.165,.36,.055,.2,.46,.27,'#f4f7ff',g,s*-.07);seam(H,s*.09,.37,.185,.03,.4,.03,'#19d3e0',g,s*-.12);seam(H,s*.13,.6,-.02,.12,.17,.24,'#f4f7ff',g,s*-.45);seam(H,s*.2,.24,.19,.09,.1,.02,'#1d1838',g)}seam(H,0,.36,-.12,.5,.46,.1,'#f4f7ff',g);seam(H,0,.4,-.175,.26,.22,.02,'#19d3e0',g);seam(H,0,.09,0,.4,.07,.29,'#ffc21f',g);seam(H,0,.09,.15,.1,.09,.03,'#fff7e8',g);
   const a=mpt(H,[.17,.06,-.12]),b=mpt(H,[-.17,.06,-.12]);for(const[q,k]of[[a,0],[b,1]])tail(n,'strap'+k,q,back,6,.13,dt,(p,r,u)=>bone(ID,p,r,.07,.02,u>.85?'#ff2e74':'#19d3e0',g,'box',.01))}},
 bea:{top:'#fff7e8',bot:'#7a2230',sleeve:'#fff7e8',shoe:'#8a4a26',shin:'#fff7e8',bare:1,
  leg(R,F,kn,an,hj,s,g){bone(R,an,v3.add(an,v3.sub(kn,an),.62),.205,.215,'#8a4a26',g,'limb',.02);const K=aim(R,an,kn);seam(K,0,.27,0,.225,.05,.235,'#ffc21f',g);bone(R,kn,v3.add(kn,v3.sub(hj,kn),.6),.23,.24,'#7a2230',g)},
  arm(H,sj,el,wr,E,s,g){bone(H,el,v3.add(el,v3.sub(sj,el),.35),.185,.185,'#ff5a4a',g,'cyl',0);bone(H,wr,v3.add(wr,v3.sub(el,wr),.42),.16,.16,'#ff5a4a',g);seam(aim(H,wr,el),0,.14,0,.18,.035,.18,'#ffc21f',g)},
  body(n,H,R,h,t,dt,back,g){for(const s of[-1,1]){for(let i=0;i<3;i++)dr('ball',xf(H,s*.085,.24+i*.12,.158,0,0,0,.05,.05,.03),'#ffc21f',g);seam(H,s*.08,.555,.1,.13,.1,.12,'#fff7e8',g,s*-.6)}seam(H,0,.35,.14,.03,.42,.03,'#ff5a4a',g);seam(H,0,.1,0,.4,.1,.29,'#ff5a4a',g);seam(H,0,-.13,.155,.34,.4,.03,'#fff7e8',g,0,-.14);seam(H,0,-.28,.185,.34,.05,.035,'#ff5a4a',g,0,-.14);seam(H,.07,-.12,.178,.13,.11,.02,'#ffc21f',g,0,-.14);
   dr('ring',xf(H,0,.59,.02,PI/2,0,0,.29,.27,1.7),'#ff5a4a',g);const a=mpt(H,[.05,.56,-.15]);for(const k of[0,1])tail(n,'scarf'+k,a,back,8,.14,dt,(p,q,u)=>bone(ID,p,q,.045,.15*(1-u*.3),u>.86?'#ffc21f':'#ff5a4a',g,'box',.015,[0,1,0]))}},
 max:{top:'#ffc21f',bot:'#1f2d6b',sleeve:'#fff7e8',shoe:'#e2263f',shin:'#a86a43',wide:1.02,
  leg(R,F,kn,an,hj,s,g){bone(R,an,v3.add(an,v3.sub(kn,an),.55),.185,.195,'#fff7e8',g,'limb',.02);const K=aim(R,an,kn);for(const y of[.17,.215])seam(K,0,y,0,.2,.028,.21,'#e2263f',g);bone(R,v3.add(kn,v3.sub(hj,kn),.12),hj,.27,.28,'#1f2d6b',g);seam(aim(R,kn,hj),s*.12,.24,0,.03,.34,.08,'#ffc21f',g)},
  arm(H,sj,el,wr,E,s,g){const U=aim(H,wr,el);seam(U,0,.05,0,.17,.07,.17,'#1f2d6b',g);seam(U,0,.05,0,.175,.02,.175,'#ffc21f',g);const V=aim(H,el,sj);for(const y of[.1,.15])seam(V,0,y,0,.165,.025,.165,'#e2263f',g)},
  body(n,H,R,h,t,dt,back,g){seam(H,0,.36,.12,.17,.46,.09,'#fff7e8',g);for(const s of[-1,1]){seam(H,s*.17,.34,.1,.17,.48,.16,'#ffc21f',g,s*-.05);seam(H,s*.1,.36,.175,.025,.46,.03,'#1f2d6b',g,s*-.1);dr('ball',xf(H,s*.11,.2,.19,0,0,0,.035),'#fff7e8',g)}seam(H,.17,.44,.185,.11,.12,.02,'#e2263f',g);seam(H,.17,.44,.197,.05,.06,.015,'#fff7e8',g);dr('ring',xf(H,0,.57,.01,PI/2,0,0,.27,.25,1.3),'#1f2d6b',g);seam(H,0,.1,0,.43,.09,.3,'#1f2d6b',g);seam(H,0,.1,0,.435,.025,.305,'#ffc21f',g);dr('spike',xf(H,0,.36,-.165,0,0,0,.2,.32,.02),'#e2263f',g);dr('spike',xf(H,0,.34,-.17,PI,0,0,.2,.3,.02),'#e2263f',g)}},
 nari:{top:'#7a4fe0',bot:'#2a1a52',sleeve:'#7a4fe0',shoe:'#f4e9ff',
  leg(R,F,kn,an,hj,s,g){bone(R,v3.add(an,[0,.02,0]),v3.add(an,v3.sub(kn,an),.3),.18,.19,'#f4e9ff',g,'limb',.02)},
  arm(H,sj,el,wr,E,s,g){bone(H,v3.add(wr,v3.sub(el,wr),.12),el,.24,.2,'#7a4fe0',g);const U=aim(H,wr,el);seam(U,0,.05,0,.23,.06,.2,'#fff7e8',g);seam(U,0,.1,0,.235,.03,.205,'#ff5fa8',g)},
  body(n,H,R,h,t,dt,back,g){for(const s of[-1,1])seam(H,s*.075,.46,.13,.07,.34,.08,'#fff7e8',g,s*.42);seam(H,0,.21,.0,.46,.09,.32,'#fff7e8',g);seam(H,0,.12,0,.42,.13,.3,'#ff5fa8',g);
   // skirt panels swing with the hips
   for(let i=0;i<8;i++){const a=i/8*2*PI+.39,w=sin(t*2.4+i)*.05+.42,M=xf(H,sin(a)*.17,.08,cos(a)*.12,0,a);dr('limb',xf(xf(M,0,0,0,-w),0,-.27,0,0,0,0,.24,.6,.09),i%2?'#5a34b8':'#7a4fe0',g)}
   const a=mpt(H,[.06,.33,.19]);for(const k of[0,1])tail(n,'rib'+k,a,[back[0]*.4,-.8,.1],6-k,.12,dt,(p,q,u)=>bone(ID,p,q,.075,.02,u>.86?'#ffc21f':'#ff5fa8',g,'box',.01));dr('ball',xf(H,.06,.34,.19,0,0,0,.09,.08,.06),'#ff5fa8',g);
   for(const s of[-1,1]){dr('ring',xf(h,s*.115,-.03,.238,0,s*.5,0,.2,.19,.07),'#ffc21f',2)}dr('box',xf(h,0,-.02,.268,0,0,0,.05,.012,.012),'#ffc21f',2)}}};
