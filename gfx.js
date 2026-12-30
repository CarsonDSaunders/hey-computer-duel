'use strict';
/* Drawing: the cel-shaded WebGL2 renderer from Hey Computer, cut down to one arena. Shapes are queued with dr() each frame;
   the arena is baked once with put(). Adds point lights, so programs in flight light up the fighters. */
const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,min=Math.min,max=Math.max;
const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],ease=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
let seed=11;const sr=()=>((seed=seed*16807%2147483647)-1)/2147483646,sp=a=>a[sr()*a.length|0];
/* ---------- maths ---------- */
const sorry=t=>{const d=document.createElement('div');d.id='sorry';d.setAttribute('role','alert');d.innerHTML='<h2>Can’t draw the arena</h2><p></p><button type="button" class="go">Reload</button>';d.children[1].textContent=t;d.lastChild.onclick=()=>location.reload();document.body.append(d)};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();sorry('The graphics on this device stopped. Reload to start again.')});
if(!gl){sorry('This game needs WebGL 2. Try an up-to-date browser, or turn on hardware acceleration.');throw Error('WebGL2 unavailable')}
const ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function xf(p,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){const a=cos(ry),b=sin(ry),c=cos(rx),d=sin(rx),e=cos(rz),f=sin(rz);
 return mul(p,[(a*e+b*d*f)*sx,c*f*sx,(-b*e+a*d*f)*sx,0,(-a*f+b*d*e)*sy,c*e*sy,(b*f+a*d*e)*sy,0,b*c*sz,-d*sz,a*c*sz,0,x,y,z,1])}
function look(e,t){let fx=t[0]-e[0],fy=t[1]-e[1],fz=t[2]-e[2],l=hyp(fx,fy,fz);fx/=l;fy/=l;fz/=l;let rx=-fz,rz=fx;l=hyp(rx,rz)||1;rx/=l;rz/=l;
 const ux=-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy;
 return{m:new Float32Array([rx,ux,-fx,0,0,uy,-fy,0,rz,uz,-fz,0,-(rx*e[0]+rz*e[2]),-(ux*e[0]+uy*e[1]+uz*e[2]),fx*e[0]+fy*e[1]+fz*e[2],1]),r:[rx,0,rz],u:[ux,uy,uz],f:[fx,fy,fz]}}
const HEX={};const rgb=h=>HEX[h]||(HEX[h]=(h.length<5?[1,2,3].map(i=>h[i]+h[i]):[1,3,5].map(i=>h.substr(i,2))).map(q=>parseInt(q,16)/255));

/* ---------- shapes, all one unit across ---------- */
const P={};
function grid(nu,nv,f){const v=[],i=[];for(let a=0;a<=nv;a++)for(let b=0;b<=nu;b++)v.push(f(b/nu,a/nv));
 for(let a=0;a<nv;a++)for(let b=0;b<nu;b++){const k=a*(nu+1)+b;i.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}return{v,i}}
const sg=(v,e)=>Math.sign(v)*Math.pow(abs(v),e);
const orb=(e,cap=1)=>(u,v)=>{const t=u*2*PI,p=v*PI*cap,x=sin(p)*sin(t),y=cos(p),z=sin(p)*cos(t);
 const q=[sg(sin(p),e)*sg(sin(t),e)/2,sg(cos(p),e)/2,sg(sin(p),e)*sg(cos(t),e)/2],n=e==1?[x,y,z]:[sg(sin(p),2-e)*sg(sin(t),2-e),sg(y,2-e),sg(sin(p),2-e)*sg(cos(t),2-e)],l=hyp(...n)||1;return[...q,n[0]/l,n[1]/l,n[2]/l,u,v]};
P.ball=grid(14,9,orb(1));P.rbox=grid(16,10,orb(.4));P.dome=grid(16,6,orb(1,.5));P.big=grid(18,12,orb(1));
const tube=(half,r)=>grid(half?9:16,5,(u,v)=>{const a=half?PI+u*PI:u*2*PI,b=v*2*PI,R=.5+r*cos(b);return[cos(a)*R,sin(a)*R,sin(b)*r,cos(a)*cos(b),sin(a)*cos(b),sin(b),u,v]});
P.arc=tube(1,.09);P.ring=tube(0,.07);
function lathe(top){const v=[],i=[],n=26,k=(.5-top)||0;for(let a=0;a<=n;a++){const t=a/n*2*PI,s=sin(t),c=cos(t),l=hyp(1,k);v.push([s*.5,-.5,c*.5,s/l,k/l,c/l,a/n,0],[s*top,.5,c*top,s/l,k/l,c/l,a/n,1]);if(a<n){const q=a*2;i.push(q,q+2,q+1,q+1,q+2,q+3)}}
 for(const[y,r,d]of[[-.5,.5,-1],[.5,top,1]])if(r){const o=v.length;v.push([0,y,0,0,d,0,0,0]);for(let a=0;a<=n;a++){const t=a/n*2*PI;v.push([sin(t)*r,y,cos(t)*r,0,d,0,0,0]);if(a<n)d>0?i.push(o,o+1+a,o+2+a):i.push(o,o+2+a,o+1+a)}}return{v,i}}
P.cyl=lathe(.5);P.cone=lathe(0);
{const v=[],i=[];for(const[n,a,b]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]]){const o=v.length;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])v.push([0,1,2].map(k=>(n[k]+a[k]*s+b[k]*t)/2).concat(n,[(s+1)/2,(t+1)/2]));i.push(o,o+1,o+2,o,o+2,o+3)}P.box={v,i};P.face={v:v.slice(0,4).map(q=>[q[0],q[1],0,...q.slice(3)]),i:[0,1,2,0,2,3]}}

// a lock of hair: round at the root, pointed at the tip
P.lock=(()=>{const R=t=>.5*sin(PI*Math.pow(t,.55));return grid(7,6,(u,v)=>{const a=u*2*PI,k=(R(min(1,v+.01))-R(max(0,v-.01)))/.02,l=hyp(1,k)||1;return[sin(a)*R(v),v-.5,cos(a)*R(v),sin(a)/l,-k/l,cos(a)/l,u,v]})})();
// tiled roof: hipped, hollow slopes, corners that turn up
P.giwa=(()=>{const Y=(u,v)=>{const t=abs(2*v-1),e=abs(2*u-1),q=max(t,(e-.72)/.28);return Math.pow(1-clamp(q,0,1),1.4)+.2*Math.pow(e,5)*(.25+.75*t)},g=grid(28,14,(u,v)=>{const h=.004,a=(Y(min(1,u+h),v)-Y(max(0,u-h),v))/(min(1,u+h)-max(0,u-h)),b=(Y(u,min(1,v+h))-Y(u,max(0,v-h)))/(min(1,v+h)-max(0,v-h)),l=hyp(a,1,b);return[u-.5,Y(u,v),v-.5,-a/l,1/l,-b/l,u,v]});return g})();

// limb: a tapered capsule, thick end at the bottom of its axis (-.5) and slim at the top
const lath=(R,nu=12,nv=8,bend=()=>0)=>grid(nu,nv,(u,v)=>{const a=u*2*PI,e=.012,r=R(v),k=(R(min(1,v+e))-R(max(0,v-e)))/(min(1,v+e)-max(0,v-e)),l=hyp(1,k);return[sin(a)*r,v-.5,cos(a)*r+bend(v),sin(a)/l,-k/l,cos(a)/l,u,v]});
P.limb=lath(v=>v<.1?.5*Math.sqrt(1-(1-v/.1)**2):v>.92?.37*Math.sqrt(max(0,1-((v-.92)/.08)**2)):lerp(.5,.37,(v-.1)/.82),12,12);
// spike: one sharp clump of anime hair, curling forward (+z) at the tip
P.spike=lath(v=>.5*Math.pow(1-v,.72)*Math.sqrt(min(1,v*9+.02)),8,8,v=>v*v*.3);
// head: round skull, narrow chin. The face is a painted patch that follows the same surface
const HEADF=(th,p,s=1)=>{const y=cos(p),r=sin(p),k=y<0?1-.40*Math.pow(-y,1.25):1,n=[sin(th)*r,y*.8,cos(th)*r],l=hyp(...n)||1;return[sin(th)*r*.5*k*s,y*(y<0?.56:.5)*s,(cos(th)*r*.5*k+(y<0?.05*y*y:0))*s,n[0]/l,n[1]/l,n[2]/l]};
P.head=grid(20,14,(u,v)=>[...HEADF(u*2*PI,v*PI),u,v]);
P.mask=grid(14,12,(u,v)=>[...HEADF((u-.5)*2.3,.92+v*1.72,1.018),u,v]);P.card={v:P.face.v.map(q=>[...q.slice(0,7),1-q[7]]),i:P.face.i};
// which way each vertex moves when the ink outline is drawn: corners go diagonally so boxes stay closed
for(const k in P)P[k].o=P[k].v.map(q=>/box|cyl|cone/.test(k)&&k!='rbox'?[q[0]*2,q[1]*2,q[2]*2]:[q[3],q[4],q[5]]);

/* ---------- the arena, baked into one mesh ---------- */
const SV=[],SI=[],SO=[],BRICK=1,PAVE=2,GLASS=4,SIGN=6,LEAF=8,TILE=9,GLOW=10,STONE=12,FLATS=13;
function put(p,m,col,mat=0,uv){const o=SV.length/12,c=typeof col=='string'?rgb(col):col,s=[0,4,8].map(k=>m[k]**2+m[k+1]**2+m[k+2]**2||1);
 const L=s.map(Math.sqrt),thin=mat==PAVE?0:min(1,min(...L)/.3);for(const q of P[p].o)SO.push(...[0,1,2].map(k=>(m[k]*q[0]/L[0]+m[4+k]*q[1]/L[1]+m[8+k]*q[2]/L[2])*thin));
 for(const q of P[p].v){const[x,y,z,a,b,d,u,v]=q,n=[0,1,2].map(k=>m[k]*a/s[0]+m[4+k]*b/s[1]+m[8+k]*d/s[2]),l=hyp(...n)||1;
  SV.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],n[0]/l,n[1]/l,n[2]/l,...c,uv?uv[0]+u*uv[2]:u,uv?uv[1]+(1-v)*uv[3]:v,mat)}
 for(const k of P[p].i)SI.push(k+o)}
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec3 u;layout(location=4)in mat4 M;layout(location=8)in vec4 k;layout(location=9)in vec3 ol;
uniform mat4 VP,LP;uniform float T,OL;uniform vec3 E;out vec3 W,N,C;out vec3 U;out vec4 S;flat out float G;
void main(){vec4 w=M*vec4(p,1.);G=k.w;if(G>0.&&G<1.5)w.x+=sin(floor(w.y*14.)*7.+floor(T*22.)*3.)*.22*G;
if(OL>0.){vec3 l=vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz));float f=G>1.5?0.:min(1.,min(l.x,min(l.y,l.z))/.3);w.xyz+=(M[0].xyz/l.x*ol.x+M[1].xyz/l.y*ol.y+M[2].xyz/l.z*ol.z)*f*OL*clamp(distance(E,w.xyz),2.,30.);}
W=w.xyz;N=M[0].xyz*n.x/dot(M[0].xyz,M[0].xyz)+M[1].xyz*n.y/dot(M[1].xyz,M[1].xyz)+M[2].xyz*n.z/dot(M[2].xyz,M[2].xyz);C=c*k.rgb;U=u;S=LP*vec4(W+normalize(N)*.045,1.);gl_Position=VP*w;}`;
const SKY=`uniform float NT;const vec3 BIG=vec3(-.30,.235,-.925);vec3 sky(vec3 d){float dk=smoothstep(0.,.5,NT),nt=smoothstep(.5,1.,NT),h=max(d.y,0.);
vec3 s=mix(vec3(.80,.96,.95),vec3(.22,.74,.96),smoothstep(0.,.25,h));s=mix(s,vec3(.10,.30,.86),smoothstep(.2,.85,h));
vec3 e=mix(vec3(1.,.80,.36),vec3(1.,.42,.36),smoothstep(0.,.16,h));e=mix(e,vec3(.80,.20,.56),smoothstep(.12,.36,h));e=mix(e,vec3(.24,.12,.52),smoothstep(.32,.9,h));s=mix(s,e,dk);
vec3 b=mix(vec3(.36,.20,.62),vec3(.12,.11,.42),smoothstep(0.,.3,h));b=mix(b,vec3(.03,.03,.17),smoothstep(.25,.9,h));s=mix(s,b,nt);
float a=acos(clamp(dot(d,normalize(BIG)),-1.,1.)),R=mix(.10,.17,dk);R=mix(R,.15,nt);vec3 hc=mix(mix(vec3(1.,1.,.9),vec3(1.,.62,.24),dk),vec3(.50,.52,1.),nt);
s=mix(s,hc,.10*step(a,R*3.3)+.14*step(a,R*2.3)+.18*step(a,R*1.55));s=mix(s,mix(mix(vec3(1.,1.,.94),vec3(1.,.93,.62),dk),vec3(.96,.95,1.),nt),smoothstep(R+.002,R-.002,a));return s;}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 tone(vec3 c){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.05);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 W,N,C;in vec3 U;in vec4 S;flat in float G;uniform vec3 E,L,FL;uniform vec4 PL[8];uniform vec3 PC[8];uniform float T,OL,HT;uniform sampler2DShadow SM;uniform sampler2D TX;out vec4 o;
${SKY}
void main(){vec3 n=normalize(N),c=C,v=normalize(E-W);float d=distance(E,W);if(OL>0.){if(dot(n,v)>0.)discard;vec3 k=mix(vec3(.075,.045,.17),C*.22,.22);o=vec4(mix(k,sky(normalize(vec3(-v.x,.03,-v.z))),smoothstep(25.,110.,d)),1.);return;}float fine=smoothstep(45.,12.,d);int m=int(U.z+.5);float gloss=0.;
if(m==1){float x=abs(n.x)>.5?W.z:W.x;vec2 b=vec2(x*2.2,W.y*5.);float r=floor(b.y);b.x+=mod(r,2.)*.5;vec2 f=fract(b);float line=max(step(f.x,.05),step(f.y,.12));c=mix(c,mix(c*(.88+.2*h2(floor(b))),c*.7+.22,line),(.35+.65*fine)*step(abs(n.y),.5));}
else if(m==2){vec2 b=W.xz/1.1,f=fract(b);float line=max(step(f.x,.03),step(f.y,.03));c*=.93+.11*h2(floor(b));c=mix(c,c*.72,line*fine);}
else if(m==3){c*=.88+.2*ns(W.xz*.6)+.12*h2(floor(W.xz*22.))*fine;}
else if(m==4){vec3 r=reflect(-v,n);r.y=abs(r.y);c=mix(c*.5,sky(normalize(r+vec3(0,.12,0))),.55);c+=.14*step(.62,fract((W.x+W.z+W.y)*.28));gloss=.5;}
else if(m==6){vec4 t=texture(TX,U.xy);c=t.rgb;}
else if(m==14){vec4 t=texture(TX,(C.xy*8.+U.xy)/8.*vec2(1.));if(t.a<.5)discard;c=t.rgb/t.a;}
else if(m==7){float w=ns(W.xz*3.+T*.8)+ns(W.xz*5.-T);c=mix(c,vec3(.85,.97,1.),smoothstep(1.15,1.4,w));gloss=.6;}
else if(m==8){float q=d>70.?.12:1.;c*=.78+.45*ns((W.xz*4.+W.y*5.)*q);}
else if(m==9){float q=abs(fract(U.x)-.5)*2.;c*=mix(1.,mix(.62,1.18,smoothstep(.25,.6,q)),max(fine,.35));c*=1.-.18*step(.86,fract(U.y*16.))*fine;}
else if(m==11){float w=ns(vec2(W.x*.5,W.z*.16)+T*.25)+ns(vec2(W.x*.23-T*.2,W.z*.3));c=mix(c*(.9+.12*w),vec3(.86,.96,1.),smoothstep(1.28,1.42,w)*.8);gloss=.4;}
else if(m==12){float x=abs(n.x)>.5?W.z:W.x;vec2 b=vec2(x*.62,W.y*1.25);float r=floor(b.y);b.x+=mod(r,2.)*.5;vec2 f=fract(b);c*=.88+.2*h2(floor(b));c=mix(c,c*.62,max(step(f.x,.03),step(f.y,.06))*fine*step(abs(n.y),.5));}
vec3 em=vec3(0.);
if(m==13&&abs(n.y)<.5){float x=abs(n.x)>.5?W.z:W.x;vec2 b=vec2(x*.42,W.y*.36),f=fract(b);float k=step(.2,f.x)*step(f.x,.8)*step(.3,f.y)*step(f.y,.78);c=mix(c,vec3(.45,.60,.70),k*.75);em=vec3(1.,.72,.36)*k*step(.55,h2(floor(b)))*smoothstep(.25,.9,NT);}
const bool ind=false;
float dk=smoothstep(0.,.5,NT),nt=smoothstep(.5,1.,NT);if(G>1.5&&m!=14){o=vec4(G>2.5||ind?c:c*mix(vec3(1.),vec3(.60,.60,.82),nt),1.);return;}
c=pow(c,vec3(2.2));float nl=dot(n,L),sh=0.;vec3 q=S.xyz*.5+.5;
if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)sh+=texture(SM,vec3(q.xy+vec2(i,j)/1900.,q.z-.0012));sh/=9.;}else sh=1.;
sh=smoothstep(.3,.7,sh);float nz=m==8?(ns(W.xz*3.5+W.y*4.)-.5)*.7:0.;
bool fc=m==14||G<-1.5;float lit=smoothstep(.08,.13,nl+nz)*sh;if(fc)lit=max(lit,.82);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);
vec3 r=c*mix(mix(mix(vec3(.50,.46,.86),vec3(.52,.30,.66),dk),vec3(.20,.18,.52),nt),mix(mix(vec3(1.20,1.12,1.0),vec3(1.28,.92,.70),dk),vec3(.52,.50,.95),nt),lit);
if(!fc&&(m==0||G<0.)&&d<30.){vec2 hq=mat2(.707,.707,-.707,.707)*gl_FragCoord.xy/HT;float dt=step(length(fract(hq)-.5),.46*smoothstep(-.55,.10,nl)*(1.-lit)*step(-.55,nl));r=mix(r,r*1.55,dt*.75);}
r+=c*vec3(1.,.72,.40)*exp(-(W.x*W.x*.5+W.z*W.z)/70.)*(.25*dk+.55*nt);
for(int i=0;i<8;i++){vec3 pl=PL[i].xyz-W;float d2=dot(pl,pl);r+=c*PC[i]*exp(-d2/PL[i].w)*(.35+.65*smoothstep(-.1,.25,dot(n,normalize(pl))));}
if(!ind)r+=c*FL*(.35+.65*max(0.,dot(n,vec3(0.,.75,-.66))));if(m==10)r=mix(r,c*1.5+.12,ind?.9:max(dk*.35,nt));if(m==6)r=mix(r,c*1.15,max(nt*.92,ind?.5:0.));r+=em;
if(m==8)r=mix(r,r*1.35+vec3(.03),step(.72,nl+nz)*sh);
if(m==0||G<0.||m==14){float rim=1.-max(dot(n,v),0.),bk=smoothstep(.0,.25,dot(n,normalize(vec3(-.45,.35,-.8))));r+=(c*.6+.12)*mix(vec3(.9,.95,1.),mix(vec3(1.5,.62,.25),vec3(.45,.6,1.5),nt),max(dk,nt))*step(.62,rim)*bk*step(d,30.);}
if(G<0.&&!fc){float y=n.y+sin(atan(n.x,n.z)*13.)*.045;r=mix(r,r*1.5+vec3(.10,.09,.13),step(.56,y)*step(y,.70)*step(0.,dot(n,v)-.15));}
r+=vec3(.9,.95,1.)*step(.985,dot(n,normalize(L+v)))*gloss*sh;
if(G>0.){float b=step(.5,fract(W.y*9.-T*5.));r=mix(r,vec3(.15,.9,1.)*(.35+b),min(G,1.)*.75);}
r=mix(r,pow(sky(normalize(vec3(-v.x,.03,-v.z))),vec3(2.2)),1.-exp(-max(d-22.,0.)*.0062));o=vec4(tone(r),1.);}`;
const SFS=`#version 300 es
precision highp float;in vec2 q;uniform vec3 R,V,F,L,FL;uniform vec4 A;uniform float T;out vec4 o;${SKY}
void main(){vec3 d=normalize(F+R*(q.x+A.z)*A.x+V*(q.y+A.w)*A.y),c=sky(d);if(d.y>.02){vec2 p=d.xz/(d.y+.12)*1.5+T*.008;float f=ns(p)*.5+ns(p*2.1)*.28+ns(p*4.3)*.15+ns(p*9.)*.07;float k=smoothstep(.535,.555,f)*smoothstep(.02,.1,d.y);float u=ns(p+vec2(.10,.13))*.5+ns((p+vec2(.10,.13))*2.1)*.28+ns((p+.1)*4.3)*.15;float hi=smoothstep(.55,.57,u),dk=smoothstep(0.,.5,NT),nt=smoothstep(.5,1.,NT);vec3 ca=mix(mix(vec3(1.),vec3(1.,.72,.46),dk),vec3(.42,.38,.80),nt),cb=mix(mix(vec3(.60,.80,.98),vec3(.74,.24,.52),dk),vec3(.16,.13,.42),nt);c=mix(c,mix(ca,cb,hi),k*.96);vec2 s=floor(d.xz/(d.y+.3)*110.);c+=(1.-k)*smoothstep(.7,1.,NT)*step(.9965,h2(s))*.8;}c+=FL*.10;o=vec4(tone(pow(c,vec3(2.2))),1.);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
/* ---------- GPU ---------- */
const main=prog(VS,FS),dep=prog(VS,`#version 300 es
precision highp float;void main(){}`),skyp=prog(`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,.99999,1.);}`,SFS);
const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
const attrs=(st,l)=>l.forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,o*4)});
const CAP=1400,D={};for(const k in P){const g=P[k],a=gl.createVertexArray();gl.bindVertexArray(a);buf(new Float32Array(g.v.flat()));{const pt=k=='mask'||k=='card';attrs(8,[[0,3,0],[1,3,3]]);if(pt){buf(new Float32Array(g.v.flatMap(q=>[q[6],q[7],14])));attrs(3,[[3,3,0]])}}buf(new Float32Array(g.o.flat()));attrs(3,[[9,3,0]]);buf(new Uint16Array(g.i),gl.ELEMENT_ARRAY_BUFFER);
 const d=D[k]={a,c:g.i.length,n:0,f:new Float32Array(20*CAP),b:gl.createBuffer()};gl.bindBuffer(gl.ARRAY_BUFFER,d.b);gl.bufferData(gl.ARRAY_BUFFER,d.f.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<5;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(4+i,1)}}
let TN=null; // tint: recolours everything a fighter is made of (gold)
/* g: 0 lit, below 0 hair sheen, up to 1 glitching, 2 flat colour, 3 flat and bright at night */
function dr(p,m,col,g=0){const d=D[p];if(d.n>=CAP)return;let c=typeof col=='string'?rgb(col):col;if(TN&&g<2)c=TN(c);const o=d.n++*20;d.f.set(m,o);d.f[o+16]=c[0];d.f[o+17]=c[1];d.f[o+18]=c[2];d.f[o+19]=g}
const SZ=2048,sm=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sm,0);gl.drawBuffers([gl.NONE]);
const tx=gl.createTexture();let sv=null,sn=0;
function bake(canvas){sv=gl.createVertexArray();gl.bindVertexArray(sv);buf(new Float32Array(SV));attrs(12,[[0,3,0],[1,3,3],[2,3,6],[3,3,9]]);buf(new Float32Array(SO));attrs(3,[[9,3,0]]);buf(new Uint32Array(SI),gl.ELEMENT_ARRAY_BUFFER);sn=SI.length;SV.length=SI.length=SO.length=0;gl.bindVertexArray(null);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
/* what the camera sees, set by the game each frame */
const VIEW={cam:[0,2,9],at:[0,1.2,0],fov:.47,lens:[0,0],night:.3,flash:[0,0,0],time:0,lights:[],q:1.5,ink:.0031,still:false};
let VPm=ID;const Ld=(()=>{const v=[-.42,.72,.62],l=hyp(...v);return v.map(q=>q/l)})();
const sparks=[]; // {x,y,z,vx,vy,vz,t,T,c,s,k drag,g gravity,l streak}
const spark=(x,y,z,vx,vy,vz,t,c,s=.12,o)=>{if(sparks.length<FXN-60)sparks.push({x,y,z,vx,vy,vz,t,T:t,c:typeof c=='string'?rgb(c):c,s,k:2,g:2,l:.03,...o})};
const glows=[]; // one-frame soft lights: x,y,z,colour,strength,size, optional tail point
const glow=(x,y,z,c,v=.5,s=.6,tail)=>glows.push([x,y,z,typeof c=='string'?rgb(c):c,v,s,tail]);
const FXN=2600,fxd=new Float32Array(FXN*10),fxp=prog(`#version 300 es
precision highp float;layout(location=0)in vec3 h;layout(location=1)in vec3 q;layout(location=2)in vec4 c;uniform mat4 VP;uniform vec3 E;out vec3 C;out vec2 P;out float A;
void main(){vec3 d=h-q;float l=length(d);d=l>.01?d/l:vec3(0,1,0);vec3 s=cross(d,E-h);s=length(s)>.001?normalize(s):vec3(1,0,0);float e=float(gl_VertexID>>1),k=float(gl_VertexID&1)*2.-1.,z=max(c.w,distance(E,h)*.0016);P=vec2(k,(e*(l+2.*z)-z)/z);A=l/z;C=c.rgb;gl_Position=VP*vec4(mix(q-d*z,h+d*z,e)+s*k*z,1.);}`,`#version 300 es
precision highp float;in vec3 C;in vec2 P;in float A;out vec4 o;void main(){float y=P.y<0.?-P.y:P.y>A?P.y-A:0.,r=P.x*P.x+y*y,g=max(0.,exp(-r*4.5)-.011),f=A>.02?mix(.06,1.,pow(clamp(P.y/A,0.,1.),1.6)):1.,m=max(C.r,max(C.g,C.b));o=vec4((C*C*g*1.75+vec3(m)*exp(-r*30.)*.34)*f,1.);}`),fxv=gl.createVertexArray();gl.bindVertexArray(fxv);const fxb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,fxb);gl.bufferData(gl.ARRAY_BUFFER,fxd.byteLength,gl.DYNAMIC_DRAW);attrs(10,[[0,3,0],[1,3,3],[2,4,6]]);for(let i=0;i<3;i++)gl.vertexAttribDivisor(i,1);gl.bindVertexArray(null);
function sparkTick(dt){for(let i=sparks.length;i--;){const p=sparks[i];if((p.t-=dt)<=0){sparks[i]=sparks[sparks.length-1];sparks.pop();continue}const k=Math.exp(-p.k*dt);p.vx*=k;p.vz*=k;p.vy=p.vy*k-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03){p.y=.03;p.vy=abs(p.vy)*.4}}}
function drawFx(){let n=0;const add=(x,y,z,a,b,c,col,v,s)=>{if(n<FXN)fxd.set([x,y,z,a,b,c,col[0]*v,col[1]*v,col[2]*v,s],n++*10)};
 for(const p of sparks){const v=min(1,p.t/p.T*2.2);add(p.x,p.y,p.z,p.x-p.vx*p.l,p.y-p.vy*p.l,p.z-p.vz*p.l,p.c,v,p.s)}
 for(const[x,y,z,c,v,s,t]of glows)add(x,y,z,...(t||[x,y,z]),c,v,s);glows.length=0;
 if(!n)return;gl.bindVertexArray(fxv);gl.bindBuffer(gl.ARRAY_BUFFER,fxb);gl.bufferSubData(gl.ARRAY_BUFFER,0,fxd,0,n*10);gl.useProgram(fxp.p);gl.uniformMatrix4fv(fxp.u.VP,false,VPm);gl.uniform3fv(fxp.u.E,VIEW.cam);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
const begin=()=>{for(const k in D)D[k].n=0};
function render(){const Q=VIEW,dpr=min(devicePixelRatio||1,Q.q),w=innerWidth*dpr|0,h=innerHeight*dpr|0;if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 const as=w/h,fv=Q.fov,f=1/fv,n=.1,z=260,V=look(Q.cam,Q.at),Pm=new Float32Array([f/as,0,0,0,0,f,0,0,Q.lens[0],Q.lens[1],-(z+n)/(z-n),-1,0,0,-2*z*n/(z-n),0]);VPm=mul(Pm,V.m);
 for(const k in D){const d=D[k];if(d.n){gl.bindBuffer(gl.ARRAY_BUFFER,d.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.f,0,d.n*20)}}
 const S=15,lv=look([Ld[0]*60,Ld[1]*60,Ld[2]*60],[0,0,-1]),LP=mul([1/S,0,0,0,0,1/S,0,0,0,0,-2/119,0,0,0,-121/119,1],lv.m),pl=new Float32Array(32),pc=new Float32Array(24);
 Q.lights.slice(0,8).forEach((l,i)=>{pl.set(l.slice(0,4),i*4);pc.set(l[4],i*3)});for(let i=Q.lights.length;i<8;i++)pl[i*4+3]=1;
 const scn=(p,vp,ol=0)=>{gl.useProgram(p.p);const u=p.u;u.OL&&gl.uniform1f(u.OL,ol);u.HT&&gl.uniform1f(u.HT,max(4,h/170));gl.uniformMatrix4fv(u.VP,false,vp);u.T&&gl.uniform1f(u.T,Q.time);u.NT&&gl.uniform1f(u.NT,Q.night);u.FL&&gl.uniform3fv(u.FL,Q.flash);u.E&&gl.uniform3fv(u.E,Q.cam);if(p==main){gl.uniformMatrix4fv(u.LP,false,LP);gl.uniform3fv(u.L,Ld);gl.uniform1i(u.SM,0);gl.uniform1i(u.TX,1);gl.uniform4fv(u['PL[0]'],pl);gl.uniform3fv(u['PC[0]'],pc)}
  gl.bindVertexArray(sv);for(let i=0;i<4;i++)gl.vertexAttrib4f(4+i,+(i==0),+(i==1),+(i==2),+(i==3));gl.vertexAttrib4f(8,1,1,1,0);gl.drawElements(gl.TRIANGLES,sn,gl.UNSIGNED_INT,0);
  gl.vertexAttrib3f(2,1,1,1);gl.vertexAttrib3f(3,0,0,0);for(const k in D)if(D[k].n&&!((ol||p==dep)&&(k=='mask'||k=='card'))){gl.bindVertexArray(D[k].a);gl.drawElementsInstanced(gl.TRIANGLES,D[k].c,gl.UNSIGNED_SHORT,0,D[k].n)}};
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);scn(dep,LP);gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindTexture(gl.TEXTURE_2D,sm);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scn(main,VPm);scn(main,VPm,Q.ink);
 gl.useProgram(skyp.p);const u=skyp.u;gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(null);gl.uniform3fv(u.R,V.r);gl.uniform3fv(u.V,V.u);gl.uniform3fv(u.F,V.f);gl.uniform3fv(u.L,Ld);gl.uniform4f(u.A,fv*as,fv,Q.lens[0],Q.lens[1]);gl.uniform1f(u.T,Q.still?0:Q.time);gl.uniform1f(u.NT,Q.night);gl.uniform3fv(u.FL,Q.flash);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);drawFx()}
const proj=(x,y,z)=>{const m=VPm,w=m[3]*x+m[7]*y+m[11]*z+m[15];return w<.2?null:[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5,.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5,w]};
