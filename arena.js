'use strict';
/* The Upload Court: a stone fighting court in front of a Hanbit-dong gate, with rooftops and the city behind it. */
const LAMPS=[[-6.7,-4.3],[6.7,-4.3]]   // none at the front: phones look along the court from there
const TREES=[];
{const F=ID,B=(x,y,z,w,h,d,c,m=0,ry=0)=>put('box',xf(F,x,y,z,0,ry,0,w,h,d),c,m),C=(p,x,y,z,w,h,d,c,m=0,rx=0,ry=0,rz=0)=>put(p,xf(F,x,y,z,rx,ry,rz,w,h,d),c,m);
 // ground and court
 B(0,-1.12,0,150,.2,150,'#b9a58c',PAVE);B(0,-.55,0,16.4,1.06,11.4,'#a89c92',STONE);B(0,-.04,0,16,.08,11,'#d9cdb8',PAVE);
 for(const k of[-1,1]){B(0,.05,k*5.35,16.2,.1,.3,'#8c3b2e');B(k*7.95,.05,0,.3,.1,10.9,'#8c3b2e');for(let i=0;i<3;i++)B(k*(8.6+i*.45),-.25-i*.28,0,.5,.28,4.4,'#c4b7a4',STONE)}
 // painted court: a power symbol in the middle, a mark for each fighter
 C('cyl',0,.004,0,4.7,.012,4.7,'#f3ead8');C('cyl',0,.01,0,4.4,.014,4.4,'#c9452f');C('cyl',0,.016,0,4,.016,4,'#f3ead8');
 for(let i=0;i<70;i++){const a=.62+i/69*(2*PI-1.24);C('cyl',sin(a)*1.05,.024,-cos(a)*1.05,.28,.018,.28,'#1f4f9a')}B(0,.026,-.85,.3,.018,1.15,'#1f4f9a');
 for(const k of[-1,1]){C('cyl',k*3.3,.006,0,1.9,.014,1.9,k<0?'#1f4f9a':'#c9452f');C('cyl',k*3.3,.012,0,1.6,.016,1.6,'#e8dcc6')}
 // corner lanterns
 for(const[x,z]of LAMPS){B(x,.16,z,.9,.32,.9,'#a89c92',STONE);C('cyl',x,.8,z,.22,1.1,.22,'#8f857c');B(x,1.42,z,.62,.12,.62,'#8f857c');B(x,1.72,z,.42,.5,.42,'#ffd58a',GLOW);C('giwa',x,1.96,z,1.05,.34,1.05,'#4a5560')}
 // the gate at the back
 const G=-9.4;B(0,-.4,G,15,1.3,4,'#a89c92',STONE);for(let i=0;i<4;i++){const x=-5.4+i*3.6;C('cyl',x,2,G+1.2,.42,3.5,.42,'#a83c2b');C('cyl',x,2,G-1.2,.42,3.5,.42,'#a83c2b');C('cyl',x,.36,G+1.2,.6,.22,.6,'#cfc5b6')}
 B(0,3.85,G,12.6,.34,3.3,'#2f7d6d');B(0,4.15,G,12.9,.26,3.6,'#d9803f');for(let i=0;i<21;i++)B(-6.2+i*.62,4.4,G+1.75,.24,.24,.5,i%2?'#2f7d6d':'#e0a53a');
 C('giwa',0,4.45,G,16,1.9,6.6,'#46525e',TILE);B(0,6.36,G,8.4,.3,.36,'#e9e2d4');for(const k of[-1,1])C('rbox',k*4.25,6.5,G,.42,.6,.42,'#46525e');
 for(const k of[-1,1]){B(k*3.6,1.7,G-.2,3.1,2.9,.16,'#8c3b2e');for(let i=0;i<4;i++)for(let j=0;j<4;j++)C('ball',k*3.6-1.05+i*.7,.7+j*.66,G-.1,.16,.16,.1,'#e0a53a')}B(0,1.7,G-1.7,3.5,2.9,.1,'#ffb866',GLOW);
 put('face',xf(F,0,3.1,G+1.46,0,0,0,3.3,.82,1),'#fff',SIGN,[0,.5,.5,.125]);B(0,3.1,G+1.4,3.5,1,.08,'#22252e');
 // walls either side of the gate
 for(const k of[-1,1]){B(k*14.2,.3,G+.2,12.6,2.9,.7,'#c9b79c',STONE);C('giwa',k*14.2,1.75,G+.2,13.4,.6,1.7,'#46525e',TILE);
  B(k*20.6,.3,-1,.7,2.9,17,'#c9b79c',STONE);C('giwa',k*20.6,1.75,-1,1.7,.6,17.8,'#46525e',TILE);
  // banners
  for(const[x,i]of[[8.2,0],[10.4,1]]){C('cyl',k*x,2,G+2,.1,6,.1,'#5a3524');put('box',xf(F,k*x,3.5,G+2.09,0,0,0,.95,2.6,.04),k<0?'#1f4f9a':'#c9452f');put('face',xf(F,k*x,3.5,G+2.12,0,0,0,.8,2.4,1),'#fff',SIGN,[(k<0?0:.25)+i*.125,.625,.125,.375])}}
 // blossom trees
 for(const[x,z,s]of[[-11.4,-4.2,1.25],[12,-5,1.4],[-15,2.5,1.1],[15.5,1.5,1.2],[-9.9,7.8,.9],[-17.2,-6.5,1.5],[17.8,-6.8,1.35]]){TREES.push([x,z,s]);C('cyl',x,.4*s,z,.42*s,3*s,.42*s,'#5a3a30',0,0,0,.1);C('cyl',x+.35*s,2.1*s,z,.24*s,1.6*s,.24*s,'#5a3a30',0,0,0,-.55);
  for(const[a,b,c,r]of[[0,2.9,0,2.3],[-.95,2.4,.35,1.6],[1.05,2.55,-.2,1.7],[.35,3.6,.15,1.6],[-.35,2.6,-.8,1.7]])C('big',x+a*s,b*s,z+c*s,r*s,r*.8*s,r*s,sp(['#ffb3cf','#ff9dc4','#ffc6dc']),LEAF)}
 // neighbourhood: tiled houses near, blocks of flats further out, hills behind. Everywhere, because phones look along the court.
 const HOUSE=(x,z,w,d,h,ry)=>{put('box',xf(F,x,h/2-1,z,0,ry,0,w,h,d),sp(['#e8dcc6','#d9c7a8','#c9b79c','#efe6d3']));put('box',xf(F,x,h*.4-1,z,0,ry,0,w*.7,h*.45,d+.1),'#ffc877',GLOW);put('giwa',xf(F,x,h-1,z,0,ry,0,w+1.8,1.5,d+1.8),sp(['#46525e','#3d4854','#505c66']),TILE)};
 for(let i=0;i<30;i++){const a=i/30*2*PI+sr()*.1,r=26+sr()*5;if(cos(a)>.82)continue;HOUSE(sin(a)*r,cos(a)*r-2,5+sr()*3,4+sr()*2,3.4+sr()*1.6,a)}
 for(let i=0;i<64;i++){const a=i/64*2*PI+sr()*.06,r=40+sr()*28,h=9+sr()*sr()*26,w=5+sr()*5;B(sin(a)*r,h/2-1,cos(a)*r,w,h,w,sp(['#c9c2cf','#b9a9b8','#d8cfc4','#a9b4c4','#c7a796','#8f9ab0']),FLATS,a);if(sr()<.4)B(sin(a)*r,h-.2,cos(a)*r,w*.4,1.6,w*.4,'#8a8f9c',0,a)}
 for(let i=0;i<22;i++){const a=i/22*2*PI,r=108+sr()*14;C('big',sin(a)*r,-6,cos(a)*r,44+sr()*18,34+sr()*30,40,sp(['#6f86a8','#7d8fb0','#6a7fa0']))}
 // the hill with a mast
 C('cyl',-24,24,-96,1.2,18,1.2,'#e8e4ee');C('cyl',-24,27,-96,3.6,2.4,3.6,'#d9d4e2');C('cone',-24,38,-96,.7,12,.7,'#e23c26')}
{const c=document.createElement('canvas');c.width=c.height=2048;const g=c.getContext('2d'),KR='"Do Hyeon","Apple SD Gothic Neo","Malgun Gothic",sans-serif',box=(x,y,w,h,b)=>{g.fillStyle=b;g.fillRect(x,y,w,h)};paintFaces(g);g.save();g.translate(0,1024);g.textAlign='center';g.textBaseline='middle';
 box(0,0,1024,256,'#22252e');g.strokeStyle='#e0a53a';g.lineWidth=10;g.strokeRect(14,14,996,228);g.fillStyle='#ffd58a';g.font=`150px ${KR}`;g.fillText('한빛 결투장',512,136);
 ['한빛동','명령어','방화벽','리모컨'].forEach((s,i)=>{box(i*256,256,256,768,i<2?'#1f4f9a':'#c9452f');g.fillStyle='#fff6e6';g.font=`170px ${KR}`;[...s].forEach((q,j)=>g.fillText(q,i*256+128,410+j*220))});
 g.restore();bake(c)}
/* moving scenery: lantern strings, petals, glowing lamps */
function scenery(t,night,still){for(const s of[-1,1])for(let i=0;i<=12;i++){const q=i/12,x=lerp(-8.6,8.6,q),z=-6.4,y=5+(2*q-1)**2*1.5+s*.0,sw=still?0:sin(t*1.3+i*.7)*.07;if(s>0){dr('cyl',xf(ID,x,y-.2,z,0,0,sw,.02,.3,.02),'#22252e');dr('ball',xf(ID,x+sw,y-.52,z,0,0,sw,.44,.5,.44),i%2?'#ff7a4a':'#ffd24a',3);dr('cyl',xf(ID,x+sw,y-.3,z,0,0,sw,.18,.06,.18),'#5a3524');if(night>.3)glow(x+sw,y-.52,z,i%2?'#ff7a4a':'#ffd24a',.32*night,.9)}else if(i<12){const q2=(i+1)/12,y2=5+(2*q2-1)**2*1.5,dx=17.2/12;dr('cyl',xf(ID,x+dx/2,(y+y2)/2,z,0,0,PI/2+Math.atan2(y2-y,dx),.02,hyp(dx,y2-y),.02),'#22252e')}}
 if(night>.2)for(const[x,z]of LAMPS)glow(x,1.72,z,'#ffb866',.5*night,1.5);
 if(!still)for(let i=0;i<44;i++){const q=(t*.085+i*.137)%1,n=Math.floor(t*.085+i*.137),x=((i*17.3+n*7.7)%26)-13+sin(t*.8+i)*.7,z=((i*11.9+n*5.1)%16)-9+q*2;dr('ball',xf(ID,x,6.5*(1-q)+.05,z,t*1.7+i,i,t+i,.11,.02,.08),i%3?'#ffc2da':'#ff9dc4',2)}}
