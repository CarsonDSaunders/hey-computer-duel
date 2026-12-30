'use strict';
/* Faces are painted, like animation cels: one painter draws them small for the 3D heads and huge for the close-up panels. */
const CAST={
 juno:{name:'Juno',tag:'The street coder',line:'Try to keep up.',perk:'Bandwidth refills faster',skin:'#f3c49b',hair:'#1c2a4a',tip:'#19d3e0',eye:'#12b5c9',eye2:'#9cfff2',brow:'#1c2a4a',col:'#19d3e0',deep:'#0b6d86'},
 bea:{name:'Bea',tag:'The dawn baker',line:'Fresh out of patience!',perk:'Firewalls stay up longer',skin:'#ffd9bd',hair:'#f0563a',tip:'#ffb03a',eye:'#3fa04a',eye2:'#d6ff8a',brow:'#a8301c',col:'#ff5a4a',deep:'#9c1f2a'},
 max:{name:'Max',tag:'The arcade champ',line:'New high score, coming up!',perk:'Programs fly faster and hit harder',skin:'#a86a43',hair:'#ffd23a',tip:'#fff3b0',eye:'#e07a12',eye2:'#ffe27a',brow:'#8a5a10',col:'#ffc21f',deep:'#a35a00'},
 nari:{name:'Nari',tag:'The night librarian',line:'Quiet, please.',perk:'Saying please is free',skin:'#ffe6d6',hair:'#3a2468',tip:'#a06bff',eye:'#7a3cf0',eye2:'#e2b8ff',brow:'#2a1650',col:'#9b6bff',deep:'#4a2199'}};
const CASTS=Object.keys(CAST),EXPR=['set','grin','shout','hurt','dizzy','smug','shock','blink'];
function paintFace(g,s,id,ex,wide){const C=CAST[id],I='#170d2c',girl=id=='bea'||id=='nari'?1:0;g.save();g.lineCap='round';g.lineJoin='round';
 const L=(w,c,f)=>{g.beginPath();f();g.lineWidth=w*s;g.strokeStyle=c;g.stroke()},A=(c,f)=>{g.beginPath();f();g.fillStyle=c;g.fill()},m=(x,y)=>g.moveTo(x*s,y*s),l=(x,y)=>g.lineTo(x*s,y*s),q=(a,b,x,y)=>g.quadraticCurveTo(a*s,b*s,x*s,y*s);
 const angry=ex=='set'||ex=='shout'||ex=='smug',tall=ex=='shock'?1.12:ex=='smug'?.66:ex=='set'?.86:1;
 for(const k of[-1,1]){g.save();g.scale(k,1);const x=.43,y=-.02;
  if(ex=='hurt'){L(.075,I,()=>{m(x-.2,y-.14);l(x+.1,y+.02);l(x-.2,y+.16)});L(.07,C.brow,()=>{m(x-.2,y-.3);l(x+.2,y-.36)})}
  else if(ex=='dizzy'){L(.045,I,()=>{for(let i=0;i<=40;i++){const a=i/40*PI*5,r=.03+i/40*.17;(i?l:m)(x+cos(a)*r,y+sin(a)*r)}});L(.06,C.brow,()=>{m(x-.18,y-.36);q(x,y-.42,x+.18,y-.3)})}
  else if(ex=='blink'||ex=='grin'&&id=='bea'){L(.08,I,()=>{m(x-.21,y+.05);q(x,y-.16,x+.24,y+.05)});L(.06,C.brow,()=>{m(x-.18,y-.3);q(x,y-.38,x+.22,y-.28)})}
  else{const h=.25*tall,w=.185,top=y-h*(angry?.7:.95);
   A('#fff',()=>{m(x-w,y-h*.35);q(x-w*.6,top-.02,x,top);q(x+w,top-.02,x+w*1.18,y-h*.45);q(x+w*1.05,y+h*.8,x+.02,y+h*.92);q(x-w*.95,y+h*.75,x-w,y-h*.35)});
   g.save();g.beginPath();m(x-w,y-h*.35);q(x-w*.6,top-.02,x,top);q(x+w,top-.02,x+w*1.18,y-h*.45);q(x+w*1.05,y+h*.8,x+.02,y+h*.92);q(x-w*.95,y+h*.75,x-w,y-h*.35);g.clip();
   const iw=ex=='shock'?.085:.135,ih=ex=='shock'?.13:.225*Math.max(.86,tall),gr=g.createLinearGradient(0,(y-ih)*s,0,(y+ih)*s);gr.addColorStop(0,I);gr.addColorStop(.32,C.eye);gr.addColorStop(1,C.eye2);
   A(gr,()=>g.ellipse((x-.01)*s,(y+.01)*s,iw*s,ih*s,0,0,7));L(.02,I,()=>g.ellipse((x-.01)*s,(y+.01)*s,iw*s,ih*s,0,0,7));A(I,()=>g.ellipse((x-.01)*s,(y-.005)*s,iw*.45*s,ih*.5*s,0,0,7));
   A('rgba(23,13,44,.34)',()=>g.rect((x-.3)*s,(top-.04)*s,.7*s,(h*.42+.04)*s));g.scale(k,1);A('#fff',()=>g.ellipse((k*x-.055)*s,(y-ih*.42)*s,.046*s,.062*s,-.3,0,7));A('#fff',()=>g.ellipse((k*x+.05)*s,(y+ih*.45)*s,.022*s,.028*s,0,0,7));g.restore();
   // heavy upper lid with a flick, thin lower line
   A(I,()=>{m(x-w-.02,y-h*.3);q(x-w*.6,top-.075,x+.02,top-.055);q(x+w+.02,top-.05,x+w*1.2+(girl?.1:.06),y-h*.62-(girl?.05:0));q(x+w*.9,top+.035,x+.02,top+.012);q(x-w*.5,top,x-w-.02,y-h*.3)});if(girl)L(.022,I,()=>{m(x+w*1.05,y-h*.2);l(x+w*1.5,y-h*.42)});
   L(.018,I,()=>{m(x-w*.35,y+h*.95);q(x+w*.4,y+h*1.02,x+w*.95,y+h*.5)});
   const by=top-.13-(ex=='shock'?.1:0);A(C.brow,()=>{if(angry){m(x-.24,by+.1);l(x+.2,by-.09);l(x+.29,by-.03);l(x-.22,by+.17)}else{m(x-.2,by+.03);q(x,by-.09,x+.26,by+.02);q(x,by-.01,x-.2,by+.085)}})}
  if(ex=='grin'||ex=='dizzy'||girl&&ex!='set')L(.02,'rgba(240,70,90,.75)',()=>{for(let i=0;i<3;i++){m(x+.0+i*.075,y+.36);l(x-.05+i*.075,y+.43)}});g.restore()}
 if(wide){g.restore();return}
 if(id=='juno')A('#fff',()=>g.rect(-.09*s,.19*s,.2*s,.055*s));L(.022,'rgba(90,35,40,.75)',()=>{m(.015,.27);l(-.015,.335)});
 const my=.56;if(ex=='shout'||ex=='shock'){const r=ex=='shock'?.09:.17;A('#7a1230',()=>{m(-r,my-.05);q(0,my-.12,r,my-.05);q(r*.8,my+.2,0,my+.2);q(-r*.8,my+.2,-r,my-.05)});A('#fff',()=>{m(-r*.8,my-.065);q(0,my-.11,r*.8,my-.065);l(r*.66,my-.01);l(-r*.66,my-.01)});A('#ff7a8c',()=>g.ellipse(0,(my+.13)*s,r*.5*s,.05*s,0,0,7));L(.024,I,()=>{m(-r,my-.05);q(0,my-.12,r,my-.05);q(r*.8,my+.2,0,my+.2);q(-r*.8,my+.2,-r,my-.05)})}
 else if(ex=='grin'){A('#fff',()=>{m(-.2,my-.05);q(0,my+.0,.2,my-.07);q(.12,my+.13,0,my+.13);q(-.13,my+.12,-.2,my-.05)});L(.024,I,()=>{m(-.21,my-.05);q(0,my+.0,.21,my-.07);q(.12,my+.13,0,my+.13);q(-.13,my+.12,-.21,my-.05)})}
 else if(ex=='smug')L(.03,I,()=>{m(-.1,my+.02);q(.05,my+.05,.17,my-.06)});else if(ex=='hurt')L(.032,I,()=>{m(-.14,my+.05);l(-.07,my-.02);l(0,my+.05);l(.07,my-.02);l(.14,my+.05)});
 else if(ex=='dizzy')A('#7a1230',()=>g.ellipse(0,my*s,.08*s,.06*s,0,0,7));else L(.03,I,()=>{m(-.09,my);q(0,my-.025,.1,my-.005)});
 g.restore()}
function paintFaces(g){CASTS.forEach((id,r)=>EXPR.forEach((ex,c)=>{g.save();g.beginPath();g.rect(c*256+2,r*256+2,252,252);g.clip();g.translate(c*256+128,r*256+118);paintFace(g,128,id,ex);g.restore()}))}
const faceUV=(id,ex)=>[EXPR.indexOf(ex)/8,CASTS.indexOf(id)/8,0];
