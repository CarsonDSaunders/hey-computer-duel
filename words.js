'use strict';
/* The dictionary: everything the remote understands. Typed text is only ever matched against these lists.
   Parts are "primitive x,y,z size colour [r=rotation] [m=mirrored] [g=glows] [u=unshaded]", separated by ; */
const WORDS=(()=>{
const lines=s=>s.trim().split('\n').map(l=>l.split('|').map(q=>q.trim()));
const PRIM={b:'ball',B:'big',r:'rbox',d:'dome',c:'cyl',n:'cone',x:'box',o:'ring',a:'arc'};
const parts=s=>(s||'').split(';').map(q=>q.trim()).filter(Boolean).flatMap(q=>{const[p,at,sz,col,...o]=q.split(/\s+/),z=sz.split(',').map(Number),P={p:PRIM[p],at:at.split(',').map(Number),s:z.length<3?[z[0],z[0],z[0]]:z,c:'#'+col,r:[0,0,0],g:0};
 for(const k of o){if(k[0]=='r')P.r=k.slice(1).split(',').map(Number).concat(0,0).slice(0,3);if(k=='g')P.g=3;if(k=='u')P.g=2}
 return o.includes('m')?[P,{...P,at:[-P.at[0],P.at[1],P.at[2]],r:[P.r[0],-P.r[1],-P.r[2]]}]:[P]});

/* ---------- things. tags: f food, i instrument, b bouncy, s seat, v drives, V flies, l light, D makes people dance, p too big to carry, A creature
   story helpers: t reaches a tree, m handles a mouse, w sails, c finds a coin, q settles nerves ---------- */
const OBJ={};for(const[n,syn,tags,pt]of lines(`
umbrella|parasol||c 0,.35,0 .03,.9,.03 5a4030; d 0,.62,0 1,.7,1 e23c26; n 0,1,0 .05,.12,.05 ffd24a
balloon||t|c 0,.35,0 .015,.8,.015 fff; b 0,.98,0 .42,.5,.42 e23c26; n 0,.72,0 .09 e23c26
foam sword|sword||r 0,.52,0 .1,.8,.05 cfd8e6; r 0,.13,0 .34,.07,.09 ffc933; c 0,0,0 .06,.22,.06 5a3524
magic wand|wand|tm|c 0,.2,0 .035,.45,.035 22252e; b 0,.47,0 .15 ffd24a g
flashlight|torch|lc|c 0,.15,0 .09,.3,.09 22252e; n 0,.34,0 .2,.14,.2 5d6b7a r3.14; b 0,.42,0 .16,.05,.16 fff3b0 g
lantern|paper lantern|l|b 0,.3,0 .38,.44,.38 ff6b5a g; c 0,.54,0 .18,.06,.18 5a3524; c 0,.07,0 .18,.06,.18 5a3524
candle||l|c 0,.18,0 .12,.34,.12 fff6e6; b 0,.42,0 .07,.14,.07 ffb02e g; c 0,.01,0 .26,.04,.26 ffc933
guitar|ukulele|i|b 0,.2,0 .42,.4,.13 c9762e; b 0,.45,0 .32,.3,.13 c9762e; r 0,.8,.02 .07,.6,.05 5a3524; r 0,1.12,.02 .13,.16,.05 5a3524; b 0,.3,.055 .13,.13,.04 22252e
trumpet|horn|i|c 0,.15,.1 .05,.6,.05 ffc933 r1.57; n 0,.15,.45 .28,.2,.28 ffc933 r-1.57; c 0,.24,.05 .04,.16,.04 ffc933; c 0,.24,.14 .04,.16,.04 ffc933
drum|bongo|iD|c 0,.25,0 .55,.45,.55 e23c26; c 0,.49,0 .5,.05,.5 fff6e6; c 0,.03,0 .58,.06,.58 ffc933; c .12,.56,0 .03,.4,.03 c9762e r0,0,1.2
violin|cello,fiddle|i|b 0,.16,0 .3,.28,.1 9a4a22; b 0,.36,0 .24,.24,.1 9a4a22; r 0,.62,.02 .05,.44,.04 22252e; c .24,.35,.08 .02,.7,.02 c9a26b r0,0,.4
piano|keyboard|ip|r 0,.55,0 1.5,1.1,.6 22252e; r 0,.6,.4 1.4,.1,.36 22252e; x 0,.66,.42 1.3,.03,.24 fff; x 0,.68,.36 1.2,.03,.1 22252e; c .6,.27,.5 .07,.55,.07 22252e m
microphone|mic|q|c 0,.1,0 .07,.28,.07 22252e; b 0,.3,0 .16,.17,.16 9aa7b4
speaker|boombox,stereo|Dp|r 0,.5,0 .8,1,.5 22252e; c 0,.32,.25 .5,.06,.5 5d6b7a r1.57; c 0,.75,.25 .26,.06,.26 5d6b7a r1.57; b 0,.32,.28 .2,.2,.06 ffd24a
disco ball|mirror ball,glitter ball|Dl|c 0,1.1,0 .02,.5,.02 9aa7b4; b 0,.6,0 .6 dff3ff g; o 0,.6,0 .62,.62,.2 7cc4ff r1.57 g; o 0,.6,0 .62,.62,.2 ff9dc4 g
bell||i|d 0,.12,0 .4,.7,.4 ffc933; c 0,.12,0 .46,.05,.46 ffc933; b 0,.08,0 .1 b98a1e; b 0,.5,0 .1 ffc933
gong||ip|c .55,.7,0 .08,1.4,.08 a5523f m; c 0,1.36,0 .08,1.3,.08 a5523f r0,0,1.57; c 0,.72,0 .85,.06,.85 ffc933 r1.57; b 0,.72,.04 .2,.2,.06 b98a1e
book|novel||r 0,.2,0 .3,.4,.07 3d6fc4; x .02,.2,0 .28,.36,.05 fff6e6; x 0,.26,.037 .18,.08,.01 ffd24a
camera||c|r 0,.14,0 .36,.24,.14 22252e; c 0,.14,.1 .17,.1,.17 5d6b7a r1.57; b 0,.14,.15 .12,.12,.04 7cc4ff; r .1,.28,0 .08,.05,.08 e23c26
telephone|phone||r 0,.12,0 .34,.2,.24 e23c26; c 0,.27,0 .07,.4,.07 22252e r0,0,1.57; b .18,.25,0 .12 22252e m; c 0,.14,.11 .16,.05,.16 fff r1.2
map|treasure map|c|r 0,.2,0 .44,.36,.02 f0dcae; x -.06,.24,.015 .16,.02,.01 c9762e r0,0,.5; x .1,.14,.015 .08,.02,.01 e23c26 r0,0,.8; x .1,.14,.015 .08,.02,.01 e23c26 r0,0,-.8
magnifying glass|magnifier|c|c 0,.05,0 .06,.3,.06 5a3524; o 0,.35,0 .36,.36,.3 ffc933; b 0,.35,0 .3,.3,.02 cfeeff
telescope|spyglass|w|c 0,.2,0 .14,.3,.14 b98a1e; c 0,.42,0 .11,.2,.11 5a3524; c 0,.02,0 .17,.1,.17 5a3524
ladder|stepladder|t|r .2,.9,0 .07,1.8,.07 e8a33f m; r 0,.3,0 .4,.06,.05 e8a33f; r 0,.7,0 .4,.06,.05 e8a33f; r 0,1.1,0 .4,.06,.05 e8a33f; r 0,1.5,0 .4,.06,.05 e8a33f
fishing rod||ct|c 0,.6,0 .03,1.3,.03 c9762e; b .04,.15,0 .12 22252e; x .16,1.05,0 .01,.45,.01 fff r0,0,.7; b .3,.86,0 .08 e23c26
net|butterfly net|mct|c 0,.35,0 .04,.8,.04 c9762e; o 0,.9,0 .4,.4,.25 5d6b7a; b 0,.9,-.08 .34,.34,.24 dfeee2
broom|mop|tm|c 0,.6,0 .04,1,.04 c9762e; n 0,.13,0 .3,.34,.2 e8c65f; c 0,.29,0 .12,.06,.1 e23c26
hammer|mallet||c 0,.2,0 .05,.45,.05 c9762e; r 0,.44,0 .3,.14,.14 5d6b7a
wrench|spanner||r 0,.2,0 .08,.42,.05 9aa7b4; o 0,.45,0 .18,.18,.4 9aa7b4; o 0,-.02,0 .14,.14,.4 9aa7b4
paintbrush|paint brush||c 0,.15,0 .05,.4,.05 c9762e; c 0,.36,0 .07,.08,.07 9aa7b4; b 0,.46,0 .09,.18,.06 26c6da
shovel|spade|c|c 0,.4,0 .05,.7,.05 c9762e; r 0,0,0 .24,.3,.04 9aa7b4; r 0,.76,0 .18,.06,.06 22252e
bucket|pail|cq|n 0,.2,0 .44,.8,.44 3d6fc4 r3.14; c 0,.32,0 .4,.05,.4 9be8f2; o 0,.36,0 .4,.4,.1 9aa7b4
kite||t|r 0,.75,0 .42,.42,.03 e23c26 r0,0,.785; x 0,.75,.02 .02,.6,.01 fff; x 0,.3,0 .01,.7,.01 fff; r 0,.38,0 .12,.05,.03 ffd24a r0,0,.4; r 0,.22,0 .12,.05,.03 26c6da r0,0,-.4
flag|banner||c 0,.55,0 .04,1.2,.04 c9762e; r .27,.92,0 .5,.36,.03 e23c26; b 0,1.17,0 .08 ffc933
present|gift||r 0,.2,0 .44,.4,.44 e23c26; x 0,.2,0 .1,.42,.46 ffd24a; x 0,.2,0 .46,.42,.1 ffd24a; b .08,.45,0 .16,.12,.08 ffd24a r0,0,.5 m
trophy|cup||c 0,.04,0 .24,.08,.24 5a3524; c 0,.14,0 .06,.16,.06 ffc933; n 0,.34,0 .36,.5,.36 ffc933 r3.14; o .18,.38,0 .16,.18,.3 ffc933 m
teddy bear|teddy,plushie,stuffed animal|q|b 0,.18,0 .34,.36,.3 b9763f; b 0,.45,0 .3 b9763f; b .12,.58,0 .12 b9763f m; b .19,.24,.03 .14,.22,.14 b9763f m; b .1,.04,.1 .15,.13,.24 b9763f m; b 0,.4,.13 .13,.11,.08 f0dcae; b 0,.43,.18 .04 22252e; b .06,.48,.135 .035 22252e m
rubber duck||cw|b 0,.18,0 .42,.32,.5 ffd24a; b 0,.44,.1 .3 ffd24a; b 0,.42,.27 .16,.07,.14 e8822c; b .08,.5,.21 .05 22252e m; b 0,.26,-.24 .16,.14,.16 ffd24a
beach ball|ball||b 0,.3,0 .6 fff; o 0,.3,0 .61,.61,.5 e23c26; o 0,.3,0 .61,.61,.5 3d6fc4 r0,1.57; b 0,.59,0 .12,.04,.12 ffd24a
skateboard|skate board|v|r 0,.12,0 .28,.05,.95 e23c26; c .11,.05,.3 .1,.05,.1 fff r0,0,1.57 m; c .11,.05,-.3 .1,.05,.1 fff r0,0,1.57 m
key|giant key|c|o 0,.42,0 .22,.22,.5 ffc933; c 0,.2,0 .05,.36,.05 ffc933; r .06,.06,0 .12,.05,.04 ffc933; r .05,.15,0 .1,.05,.04 ffc933
treasure chest|treasure,chest|cp|r 0,.22,0 .8,.44,.5 8d5a2b; c 0,.44,0 .5,.8,.5 a5682f r0,0,1.57; x 0,.42,0 .82,.05,.52 ffc933; r 0,.4,.26 .14,.16,.05 ffc933
clock|alarm clock||c 0,.25,0 .42,.12,.42 e23c26 r1.57; c 0,.25,.05 .34,.05,.34 fff r1.57; x 0,.32,.08 .025,.14,.01 22252e; x .05,.25,.08 .1,.025,.01 22252e; b .13,.48,0 .14 ffc933 m
ice cream|icecream,gelato|f|n 0,.16,0 .2,.36,.2 e0a85a r3.14; b 0,.38,0 .24 ff9dc4; b 0,.55,0 .2 fff6e6; b 0,.67,0 .07 e23c26
pizza||f|c 0,.03,0 .6,.05,.6 e8b56a; c 0,.06,0 .52,.03,.52 ffd24a; b .12,.08,.1 .12,.03,.12 d8402b; b -.13,.08,.06 .12,.03,.12 d8402b; b .02,.08,-.14 .12,.03,.12 d8402b
cake|birthday cake|fq|c 0,.15,0 .56,.28,.56 ff9dc4; c 0,.31,0 .58,.06,.58 fff; c 0,.42,0 .34,.18,.34 ff9dc4; c 0,.52,0 .36,.04,.36 fff; c 0,.62,0 .04,.16,.04 7cc4ff; b 0,.73,0 .06,.1,.06 ffb02e g
burger|hamburger|f|c 0,.08,0 .42,.12,.42 d98a3d; c 0,.16,0 .46,.05,.46 6fbf6a; c 0,.2,0 .42,.07,.42 5a3524; r 0,.25,0 .42,.03,.42 ffd24a r0,.6; d 0,.27,0 .44,.4,.44 d98a3d
hot dog|hotdog|f|r 0,.08,0 .2,.14,.56 e0a85a; b 0,.14,0 .11,.11,.66 c8452e; x 0,.2,0 .03,.02,.46 ffd24a
taco||f|b 0,.16,0 .5,.36,.16 f0c36a; b 0,.24,0 .42,.24,.1 6fbf6a; b .08,.3,0 .1 e23c26; b -.08,.31,0 .1 ffd24a
watermelon|melon|f|b 0,.24,0 .5,.48,.5 3f9e4a; o 0,.24,0 .51,.51,.3 2b6b34; o 0,.24,0 .51,.51,.3 2b6b34 r0,1.05; o 0,.24,0 .51,.51,.3 2b6b34 r0,2.1
banana||fm|b 0,.1,0 .13,.24,.13 ffdf4a r0,0,.35; b -.02,.26,0 .13,.26,.13 ffdf4a; b .02,.42,0 .11,.2,.11 ffdf4a r0,0,-.4; c .07,.51,0 .04,.08,.04 5a3524 r0,0,-.4
apple||f|b 0,.17,0 .34,.32,.34 e23c26; c 0,.35,0 .025,.1,.025 5a3524; b .06,.37,0 .12,.03,.07 4f9150 r0,0,.4
strawberry||f|n 0,.16,0 .3,.36,.3 e23c26 r3.14; b 0,.3,0 .3,.14,.3 e23c26; n 0,.37,0 .2,.06,.2 4f9150; b 0,.24,.12 .03 ffe27a; b .07,.17,.08 .03 ffe27a m
cheese||fm|r 0,.14,0 .44,.26,.34 ffcf3f; b .1,.2,.16 .1,.1,.05 e0a01e; b -.12,.12,.16 .08,.08,.05 e0a01e; b -.02,.22,.17 .06 e0a01e
carrot||f|n 0,.22,0 .16,.46,.16 f08a2c r3.14; n .03,.52,0 .06,.2,.06 4f9150 r0,0,-.3; n -.03,.52,0 .06,.2,.06 4f9150 r0,0,.3
popcorn||f|n 0,.2,0 .36,.6,.36 e23c26 r3.14; b 0,.32,0 .28,.14,.28 fff3c4; b .09,.38,.03 .13 fff3c4 m; b 0,.41,-.05 .14 fff
lollipop|candy,sweets,sweet|f|c 0,.15,0 .03,.36,.03 fff; b 0,.42,0 .28,.28,.09 ff6fc3; o 0,.42,0 .18,.18,.4 fff
coffee|cup of coffee,espresso|f|c 0,.12,0 .2,.22,.2 fff6e6; c 0,.235,0 .17,.02,.17 5a3524; o .12,.13,0 .12,.13,.3 fff6e6
bread|baguette,loaf,toast|f|b 0,.1,0 .2,.18,.66 d99a4a; x 0,.18,.12 .1,.02,.03 f7dda8 r0,.5; x 0,.19,0 .1,.02,.03 f7dda8 r0,.5; x 0,.18,-.12 .1,.02,.03 f7dda8 r0,.5
doughnut|donut|f|o 0,.24,0 .46,.46,1.3 e0a85a; o 0,.24,.03 .45,.45,1 ff9dc4; x .12,.34,.1 .05,.015,.015 7cc4ff; x -.14,.3,.1 .05,.015,.015 ffd24a r0,0,1; x .02,.08,.1 .05,.015,.015 fff
cupcake|muffin|f|n 0,.1,0 .3,.44,.3 7cc4ff r3.14; b 0,.27,0 .32,.2,.32 fff6e6; b 0,.37,0 .2,.16,.2 fff6e6; b 0,.46,0 .08 e23c26
sushi|kimbap,gimbap|f|c 0,.12,0 .34,.22,.34 22252e; c 0,.12,0 .28,.24,.28 fff; c 0,.12,0 .12,.25,.12 f08a2c
dumpling|mandu|f|b 0,.13,0 .42,.26,.3 fff1dc; b .1,.25,0 .1,.1,.08 fff1dc m; b 0,.27,0 .1,.12,.08 fff1dc
pumpkin||fp|b .13,.28,0 .4,.52,.5 f08a2c m; b 0,.28,0 .4,.56,.56 f59b3c; c 0,.6,0 .08,.16,.08 4f7a3a
mushroom|toadstool|bp|c 0,.3,0 .28,.6,.28 fff1dc; d 0,.52,0 1.1,1,1.1 e23c26; b .3,.8,.2 .2,.12,.2 fff; b -.28,.84,.12 .18,.1,.18 fff; b .02,1,-.05 .2,.1,.2 fff
cactus||p|b 0,.55,0 .36,1.1,.36 4f9e5a; b .3,.6,0 .2,.4,.2 4f9e5a m; c .2,.48,0 .14,.24,.14 4f9e5a r0,0,1.57 m; b 0,1.13,0 .18,.1,.18 ff8fb0; c 0,.05,0 .5,.14,.5 c9762e
tree|oak||c 0,.7,0 .26,1.4,.26 7d5638; b 0,1.9,0 1.5,1.3,1.5 5aa84f; b .5,1.6,.1 .8 4f9a48 m; b 0,2.4,0 .9 6fbf62
flower|sunflower,rose,tulip,daisy|q|c 0,.3,0 .04,.6,.04 4f9150; b .13,.66,0 .2,.14,.08 ff8fb0 m; b 0,.79,0 .14,.2,.08 ff8fb0; b 0,.53,0 .14,.2,.08 ff8fb0; b 0,.66,.03 .16,.16,.1 ffd24a; b .1,.24,0 .18,.05,.09 4f9150 r0,0,.5
bed|mattress|bsp|r 0,.28,0 1.3,.24,2 fff6e6; r 0,.4,.25 1.34,.12,1.5 7cc4ff; r 0,.45,-.75 .8,.16,.36 fff; r 0,.55,-1.02 1.4,1,.1 8d5a2b; r 0,.12,0 1.36,.16,2.04 8d5a2b
sofa|couch,armchair,settee|bsp|r 0,.28,.05 1.8,.34,.8 e2725b; r 0,.62,-.32 1.8,.7,.22 e2725b; r .9,.42,.02 .22,.6,.86 d2624b m; r .4,.48,.08 .76,.14,.66 f08d75 m
chair|stool,throne|s|r 0,.46,0 .5,.07,.5 c9762e; r 0,.8,-.22 .5,.6,.07 c9762e; c .2,.22,.2 .06,.44,.06 8d5a2b m; c .2,.22,-.2 .06,.44,.06 8d5a2b m
table|desk|p|r 0,.72,0 1.4,.08,.8 c9762e; c .58,.35,.3 .08,.7,.08 8d5a2b m; c .58,.35,-.3 .08,.7,.08 8d5a2b m
tent||p|n 0,.85,0 2,1.7,2 e8822c r0,.785; n 0,.5,.36 .8,1,.8 5a3524 r0,.785
campfire|bonfire,fire pit|lp|c 0,.1,0 .14,.8,.14 7d5638 r1.57,.5; c 0,.1,0 .14,.8,.14 7d5638 r1.57,-.7; n 0,.42,0 .42,.7,.42 ff8a2e g; n .06,.32,.08 .26,.46,.26 ffd24a g
trampoline||btp|c 0,.42,0 1.9,.06,1.9 22252e; o 0,.44,0 2.1,2.1,1.2 3d6fc4 r1.57; c .8,.2,.4 .07,.42,.07 9aa7b4 m; c .8,.2,-.4 .07,.42,.07 9aa7b4 m
car|taxi|vp|r 0,.42,0 1.1,.5,2.1 e23c26; r 0,.82,-.1 .95,.5,1.05 e23c26; r 0,.84,-.1 .98,.34,.85 bfe3f2; c .5,.2,.65 .42,.16,.42 22252e r0,0,1.57 m; c .5,.2,-.65 .42,.16,.42 22252e r0,0,1.57 m; b .35,.46,1.04 .2,.18,.08 fff3b0 g m
bicycle|bike|v|o 0,.32,.5 .62,.62,.5 22252e r0,1.57; o 0,.32,-.5 .62,.62,.5 22252e r0,1.57; c 0,.52,0 .05,.8,.05 3f9e8f r1.2; c 0,.62,-.25 .05,.5,.05 3f9e8f; r 0,.88,-.26 .16,.07,.3 22252e; c 0,.7,.42 .05,.7,.05 3f9e8f r-.2; c 0,1,.4 .04,.5,.04 22252e r0,0,1.57
scooter|moped,motorbike|v|r 0,.3,0 .3,.14,1.1 7cc4ff; r 0,.55,-.35 .34,.4,.6 7cc4ff; r 0,.6,.5 .36,.7,.12 7cc4ff r-.2; c 0,1,.45 .05,.6,.05 22252e r0,0,1.57; c 0,.2,.62 .4,.14,.4 22252e r0,0,1.57; c 0,.2,-.55 .4,.14,.4 22252e r0,0,1.57; r 0,.78,-.35 .32,.08,.6 5a3524
boat|ship,canoe,sailboat|wvp|b 0,.3,0 1,.7,2.2 c9762e; r 0,.5,0 .8,.12,1.7 f0dcae; c 0,1.2,.1 .07,1.6,.07 5a3524; r .02,1.35,-.25 .04,1,.75 fff6e6; r 0,1.95,.1 .04,.16,.3 e23c26
rocket|rocket ship,spaceship|Vtp|c 0,.95,0 .7,1.3,.7 f4f7fa; n 0,1.95,0 .7,.75,.7 e23c26; b 0,1.15,.32 .34,.34,.12 7cc4ff; o 0,1.15,.34 .38,.38,.5 9aa7b4; r .42,.42,0 .3,.6,.07 e23c26 m; r 0,.42,-.42 .07,.6,.3 e23c26; n 0,.14,0 .4,.34,.4 ffb02e r3.14 g
hot air balloon|hot-air balloon,air balloon|Vtp|r 0,.35,0 .8,.6,.8 b9763f; c .3,.9,.3 .03,.9,.03 5a3524 m; c .3,.9,-.3 .03,.9,.03 5a3524 m; B 0,2.2,0 2,2.2,2 e23c26; o 0,2.2,0 2.02,2.22,1.4 ffd24a; o 0,2.2,0 2.02,2.22,1.4 ffd24a r0,1.57
flying saucer|ufo,saucer|Vtp|b 0,.5,0 2.1,.55,2.1 9aa7b4; d 0,.62,0 1.05,1.1,1.05 9be8f2; b .8,.48,.3 .16 ffd24a g m; b .8,.48,-.3 .16 6fd08c g m; b 0,.46,.95 .16 ff6fc3 g; c 0,.24,0 .8,.12,.8 5d6b7a
snowman||p|b 0,.4,0 .9,.8,.9 f4fbff; b 0,1,0 .64 f4fbff; b 0,1.44,0 .46 f4fbff; n 0,1.44,.32 .1,.26,.1 f08a2c r1.57; b .09,1.52,.2 .05 22252e m; b 0,1.05,.32 .06 22252e; b 0,.86,.33 .06 22252e; c 0,1.68,0 .5,.05,.5 22252e; c 0,1.8,0 .32,.26,.32 22252e
statue|sculpture|p|r 0,.2,0 .8,.4,.8 b5ab97; b 0,.75,0 .5,.7,.4 cfc7b6; b 0,1.28,0 .42 cfc7b6; c .3,1.1,0 .12,.7,.12 cfc7b6 r0,0,-.6 m
teapot|kettle||b 0,.22,0 .46,.4,.46 5d8a7a; c 0,.42,0 .2,.05,.2 5d8a7a; b 0,.47,0 .08 ffc933; n .3,.3,0 .12,.32,.12 5d8a7a r0,0,-.9; o -.26,.24,0 .26,.28,.4 5d8a7a
lamp|lamp post,streetlight,street light|lp|c 0,.9,0 .1,1.8,.1 22252e; c 0,.05,0 .4,.1,.4 22252e; b 0,1.95,0 .42 ffe08a g; n 0,2.18,0 .4,.16,.4 22252e
door||p|r 0,1,0 1,2,.1 e23c26; r 0,1.42,.05 .6,.5,.04 bfe3f2; b .36,.95,.08 .1 ffc933; r 0,2.03,0 1.16,.12,.16 8d5a2b; r .54,1,0 .1,2,.16 8d5a2b m
toilet|loo||r 0,.62,-.22 .44,.44,.2 fff; b 0,.32,.08 .44,.34,.56 fff; c 0,.12,.02 .26,.26,.3 fff; o 0,.45,.1 .44,.5,.6 e6edf8 r1.57
toaster||m|r 0,.2,0 .5,.36,.3 9aa7b4; r .09,.42,0 .15,.24,.08 d99a4a m; r .27,.24,0 .05,.08,.08 22252e
television|tv,telly|p|r 0,.45,0 .9,.68,.4 5a3524; r -.08,.47,.19 .6,.5,.06 9be8f2 g; b .34,.6,.21 .09 ffd24a; b .34,.44,.21 .09 ffd24a; c .16,.95,0 .025,.5,.025 9aa7b4 r0,0,-.5 m
computer|laptop||r 0,.03,.05 .5,.05,.36 9aa7b4; r 0,.24,-.13 .5,.38,.04 9aa7b4 r-.2; r 0,.245,-.105 .44,.31,.03 26c6da r-.2 g
robot vacuum|vacuum|m|c 0,.08,0 .5,.14,.5 22252e; c 0,.16,0 .3,.03,.3 5d6b7a; b 0,.17,.12 .06 6fd08c g
traffic cone|cone||n 0,.34,0 .36,.62,.36 f0702c; r 0,.04,0 .46,.06,.46 f0702c; c 0,.32,0 .2,.1,.2 fff
crystal|diamond,gem,jewel|lc|n 0,.42,0 .4,.5,.4 9be8f2 g; n 0,.1,0 .4,.3,.4 7cc4ff r3.14 g
star|wishing star|lq|b 0,.4,0 .3,.3,.16 ffd24a g; n 0,.62,0 .16,.3,.1 ffd24a g; n .2,.46,0 .16,.3,.1 ffd24a r0,0,-1.25 g m; n .13,.2,0 .16,.3,.1 ffd24a r0,0,-2.5 g m
cloud||tbp|b 0,.5,0 1,.6,.7 fff; b .42,.42,0 .7,.46,.56 f4fbff m; b .15,.7,-.05 .6 fff m
confetti cannon|cannon|p|c 0,.5,.15 .4,1,.4 22252e r1; c .32,.3,0 .6,.1,.6 c9762e r0,0,1.57 m; b 0,.28,-.28 .42 22252e
bubble wand|bubble blower||c 0,.18,0 .04,.42,.04 ff6fc3; o 0,.48,0 .26,.26,.3 ff6fc3; b .16,.62,.1 .14 dff3ff; b -.12,.7,.05 .1 dff3ff
magnet||c|o 0,.24,0 .4,.44,1.1 e23c26; r .14,.44,0 .13,.12,.1 fff m; x 0,.5,0 .16,.24,.2 e6edf8
suitcase|briefcase,luggage||r 0,.25,0 .6,.44,.2 8d5a2b; o 0,.49,0 .18,.16,.5 5a3524; r .16,.25,.09 .05,.46,.05 ffc933 m
sock|socks||r 0,.3,0 .16,.44,.16 e23c26; b 0,.07,.08 .17,.16,.36 e23c26; c 0,.46,0 .19,.1,.19 fff
snowball||m|b 0,.18,0 .36 f4fbff; b .1,.26,.06 .16 fff
sandcastle|sand castle|p|r 0,.25,0 .9,.5,.9 ecc98a; c .4,.45,.4 .28,.8,.28 e4bd78 m; c .4,.45,-.4 .28,.8,.28 e4bd78 m; n .4,.95,.4 .32,.26,.32 e23c26 m; r 0,.18,.45 .24,.36,.06 8d5a2b
submarine||wcvp|b 0,.5,0 .9,.8,2 ffd24a; r 0,.98,0 .4,.4,.6 ffd24a; c 0,1.25,.1 .06,.4,.06 9aa7b4; b .4,.55,.4 .2,.24,.24 7cc4ff m; b .4,.55,-.2 .2,.24,.24 7cc4ff m
octopus|squid|Ac|b 0,.62,0 .7,.74,.66 c55a9e; b .24,.14,.24 .18,.34,.18 c55a9e m; b .3,.14,-.1 .18,.34,.18 c55a9e m; b .1,.14,-.3 .18,.34,.18 b84d90 m; b .09,.14,.34 .16,.32,.16 b84d90 m
crab|lobster|Ac|b 0,.3,0 .8,.44,.5 e2553c; b .52,.5,.2 .3,.24,.16 e2553c m; c .42,.36,.14 .08,.3,.08 e2553c r0,0,-.8 m; c .36,.1,.12 .06,.24,.06 c8432c r0,0,.5 m; c .36,.1,-.12 .06,.24,.06 c8432c r0,0,.5 m
bee|bumblebee,wasp|Atn|b 0,.5,0 .44,.44,.62 ffc933; o 0,.5,.08 .46,.46,.8 22252e; o 0,.5,-.12 .43,.43,.8 22252e; b .24,.78,0 .3,.06,.22 eafaff r0,0,.5 m; n 0,.5,-.36 .1,.16,.1 22252e r-1.57; c .08,.78,.24 .02,.2,.02 22252e m
butterfly|moth|Atn|b 0,.5,0 .12,.14,.5 5a3524; b .3,.6,.08 .5,.05,.42 ff9d3f r0,0,.5 m; b .26,.55,-.2 .36,.05,.3 ffc933 r0,0,.4 m; b .32,.63,.1 .2,.06,.18 22252e r0,0,.5 m
fish|goldfish,salmon|Acwn|b 0,.4,0 .3,.44,.74 f08a2c; r 0,.42,-.45 .05,.4,.24 f59b3c; r 0,.66,.02 .05,.2,.3 f59b3c; b .16,.34,.04 .1,.12,.2 f59b3c m; o 0,.4,.12 .32,.45,.5 fff
shark||Acwn|b 0,.45,0 .5,.5,1.5 7d93a6; b 0,.34,.1 .42,.34,1.2 f4f7fa; n 0,.82,-.05 .12,.44,.4 7d93a6; r 0,.55,-.8 .07,.6,.26 7d93a6; r .32,.34,.15 .4,.05,.26 7d93a6 r0,0,-.4 m
whale||Acwnp|b 0,.6,0 1,1,1.8 3d6fa8; b 0,.4,.12 .86,.7,1.4 e6f0f6; r .28,.72,-1.02 .5,.08,.34 3d6fa8 m; b .5,.4,.2 .4,.1,.3 3d6fa8 m; c 0,1.2,.1 .08,.3,.08 cfeeff; b 0,1.38,.1 .3,.14,.3 cfeeff
snail||Am|o 0,.4,-.06 .62,.62,1.6 c9762e; b 0,.4,-.06 .4,.4,.3 e0a85a; b 0,.1,.06 .26,.2,.9 f0d6a8; b 0,.3,.42 .22,.42,.22 f0d6a8; c .07,.58,.44 .03,.2,.03 f0d6a8 m
jellyfish||Acn|d 0,.55,0 .8,.9,.8 ff9dc4; c 0,.55,0 .76,.06,.76 ffc2da; b .18,.3,.12 .07,.5,.07 ffc2da m; b .12,.28,-.16 .07,.46,.07 ffc2da m; b 0,.26,.05 .07,.54,.07 ffc2da
caterpillar|worm,ladybird,ladybug|Am|b 0,.2,.4 .4 6fbf62; b 0,.18,.12 .36 5aa84f; b 0,.18,-.14 .34 6fbf62; b 0,.17,-.38 .3 5aa84f; c .08,.44,.42 .025,.2,.025 22252e m`)){
 const P=parts(pt),lo=[9,9,9],hi=[-9,-9,-9];for(const q of P){const k=max3(q.s)/2,e=q.r.some(v=>abs(v)>.7)?[k,k,k].map((v,i)=>min(v,max(...q.s)/2)):q.s.map(v=>v/2);for(let i=0;i<3;i++){lo[i]=min(lo[i],q.at[i]-e[i]);hi[i]=max(hi[i],q.at[i]+e[i])}}
 OBJ[n]={n,syn,tags,P,lo,hi,ext:max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])}}
function max3(s){return Math.max(...s)}

/* ---------- worn things. head frame for h and f, torso frame for b and n ---------- */
const WEAR={};for(const[n,syn,slot,pt]of lines(`
top hat|hat|hat|c 0,.26,-.02 .74,.04,.74 22252e; c 0,.46,-.02 .46,.4,.46 22252e; c 0,.31,-.02 .48,.08,.48 e23c26
crown|tiara|hat|c 0,.3,-.02 .44,.14,.44 ffc933; n .17,.44,.08 .12,.18,.12 ffc933 m; n .17,.44,-.14 .12,.18,.12 ffc933 m; n 0,.44,.18 .12,.18,.12 ffc933; b 0,.32,.22 .09 e23c26
party hat||hat|n 0,.5,-.02 .36,.56,.36 ff6fc3; b 0,.79,-.02 .13 ffd24a; o 0,.4,-.02 .27,.27,.6 7cc4ff r1.57
baseball cap|cap,baseball hat|hat|d 0,.14,-.02 .64,.6,.62 3d6fc4; r 0,.17,.32 .42,.05,.36 3d6fc4 r.12; b 0,.44,-.02 .08 fff
beanie|woolly hat,wooly hat,bobble hat|hat|d 0,.12,-.02 .65,.72,.63 3f9e8f; c 0,.15,-.02 .66,.12,.64 fff6e6; b 0,.5,-.02 .18 fff6e6
cowboy hat|stetson|hat|b 0,.22,-.02 1,.08,.8 a5682f; b .42,.27,-.02 .22,.14,.6 a5682f r0,0,.5 m; r 0,.36,-.02 .46,.34,.5 a5682f; c 0,.25,-.02 .5,.07,.54 5a3524
hard hat|helmet,builder's hat|hat|d 0,.14,-.02 .68,.66,.68 ffc933; b 0,.16,.06 .76,.06,.8 ffc933; r 0,.38,-.02 .12,.16,.5 ffd96a
chef hat|chef's hat,chefs hat|hat|c 0,.28,-.02 .5,.22,.5 fff; b .14,.48,.06 .36,.3,.34 fff m; b .1,.5,-.14 .36,.3,.34 fff m
flower crown||hat|b .26,.22,.06 .15 ff8fb0 m; b .15,.27,.2 .15 ffd24a m; b 0,.28,.25 .16 fff; b .24,.22,-.16 .15 b99cff m
propeller hat|propeller cap|hat|d 0,.14,-.02 .64,.62,.62 e23c26; r .16,.17,.02 .3,.05,.5 ffd24a; c 0,.48,-.02 .04,.12,.04 22252e; r 0,.54,-.02 .56,.03,.1 26c6da
bunny ears|rabbit ears|hat|r .11,.5,-.02 .13,.5,.08 fff r0,0,-.12 m; r .11,.5,.025 .07,.38,.05 f3a6b5 r0,0,-.12 m
cat ears||hat|n .17,.32,-.02 .2,.26,.12 22252e r0,0,-.3 m; n .17,.31,.03 .11,.16,.06 f3a6b5 r0,0,-.3 m
headphones|headset|hat|o 0,.04,-.02 .72,.68,.9 22252e; b .32,-.02,-.02 .14,.26,.26 e23c26 m
wizard hat|witch hat,pointy hat|hat|c 0,.22,-.02 .86,.04,.86 3d3a8c; n 0,.58,-.02 .54,.74,.54 3d3a8c; c 0,.27,-.02 .53,.08,.53 ffd24a
pirate hat||hat|d 0,.24,-.02 .6,.5,.56 20222b; r 0,.34,.22 .74,.26,.07 20222b r.1; b 0,.36,.27 .13 fff
viking helmet||hat|d 0,.14,-.02 .66,.66,.66 9aa7b4; c 0,.17,-.02 .67,.07,.67 b98a1e; n .36,.36,-.02 .13,.36,.13 fff6e6 r0,0,-.5 m
sunglasses|shades,cool glasses|face|r .12,0,.27 .2,.13,.05 22252e r0,.25 m; r 0,.03,.28 .14,.03,.04 22252e; b .16,.03,.3 .05,.03,.02 9be8f2 m
glasses|spectacles|face|o .12,0,.275 .205,.215,.1 1c1426 r0,.3 m; r 0,.02,.28 .06,.02,.02 1c1426
moustache|mustache|face|b .07,-.115,.26 .16,.06,.06 3a2320 r0,0,-.25 m
beard|big beard|face|b 0,-.21,.1 .42,.28,.34 6b4a30; n 0,-.4,.12 .3,.34,.2 6b4a30 r3.14
clown nose|red nose|face|b 0,-.08,.28 .13 e23c26
eye patch|eyepatch|face|c .115,.02,.25 .15,.05,.17 20222b r1.57,.3; x 0,.13,.25 .5,.025,.02 20222b r0,0,-.25
monocle||face|o .12,0,.275 .21,.21,.2 ffc933 r0,.3; x .2,-.16,.24 .012,.26,.012 ffc933
hero mask|mask|face|r .11,0,.245 .24,.15,.07 3d6fc4 r0,.4 m; b .115,-.002,.285 .1,.07,.02 fff r0,.4 u m
goggles|snorkel|face|r 0,.01,.25 .46,.22,.08 26c6da; r 0,.01,.28 .38,.15,.05 dff3ff; c .3,.14,.12 .05,.5,.05 ffd24a
cape|cloak|back|r 0,.1,-.24 .64,1.05,.06 e23c26 r.12; r 0,.55,-.06 .5,.1,.3 e23c26
wings|angel wings,feathered wings|back|b .42,.42,-.26 .56,.26,.08 fff r0,.3,.5 m; b .5,.22,-.26 .44,.2,.07 f4fbff r0,.3,.1 m; b .4,.06,-.24 .34,.16,.06 fff r0,.3,-.3 m
butterfly wings|fairy wings|back|b .42,.5,-.24 .6,.5,.05 ff9dc4 r0,.3,.4 m; b .34,.08,-.24 .42,.36,.05 b99cff r0,.3,-.3 m; b .46,.54,-.21 .24,.2,.05 fff r0,.3,.4 m
backpack|rucksack|back|r 0,.3,-.26 .42,.52,.24 e8822c; r 0,.18,-.39 .3,.24,.08 f59b3c; r .15,.36,.16 .06,.44,.03 5a3524 m
jetpack|jet pack,rocket pack|back|c .13,.3,-.27 .2,.56,.2 9aa7b4 m; n .13,.62,-.27 .2,.16,.2 e23c26 m; n .13,-.06,-.27 .16,.24,.16 ffb02e r3.14 g m
turtle shell|shell|back|b 0,.28,-.2 .66,.8,.36 4f9e5a; b 0,.3,-.37 .24,.26,.06 6fbf62; b .18,.12,-.33 .16,.18,.06 6fbf62 m; b .18,.48,-.33 .16,.18,.06 6fbf62 m
scarf||back|o 0,.6,.01 .38,.36,1.2 e23c26 r1.57; r .1,.36,.18 .13,.46,.05 e23c26; x .1,.18,.19 .13,.05,.05 ffd24a
bow tie|bowtie|back|n .08,.52,.17 .14,.14,.07 e23c26 r0,0,1.57 m; b 0,.52,.19 .06 b3243a
apron||back|r 0,.14,.13 .42,.72,.06 fff; r 0,.02,.16 .24,.16,.03 e6edf8
life jacket|life vest|back|r .14,.32,.13 .19,.5,.12 f0702c m; r 0,.3,-.14 .46,.5,.1 f0702c; x 0,.26,.2 .44,.06,.03 22252e
medal|gold medal|back|c 0,.26,.18 .16,.03,.16 ffc933 r1.57; x .05,.42,.17 .04,.3,.02 3d6fc4 r0,0,-.3 m`))WEAR[n]={n,syn,slot,P:parts(pt)};

/* ---------- characters: tags | top,bottom | hat,face,back | item | skin | head parts | body parts | lines ---------- */
const CH={};for(const[n,syn,tags,c,wear,item,skin,hp,bp,ln]of lines(`
ninja||t|22252e,22252e||||r 0,-.12,.03 .56,.34,.54 22252e; r 0,.19,.02 .58,.2,.56 22252e; x 0,.16,-.3 .1,.05,.3 e23c26 r.4|r 0,.05,0 .52,.1,.36 e23c26|You did not see me./I was never here. Hello./Silence is my second language.
knight|paladin||9aa7b4,7d8a98||foam sword||d 0,.02,-.01 .66,.86,.66 9aa7b4; r 0,-.2,-.02 .6,.24,.56 9aa7b4; n 0,.5,-.1 .14,.4,.3 e23c26 r-.5|r .3,.52,0 .22,.16,.3 b8c4d0 m; r 0,.3,.15 .2,.3,.05 e23c26|Halt! And good afternoon./I shall protect this crossing./My armour squeaks heroically.
astronaut|spaceman,cosmonaut|tc|f4f7fa,f4f7fa||flag||o 0,0,0 .76,.76,1.4 f4f7fa r1.57; d 0,.12,-.08 .74,.74,.66 f4f7fa; c .36,0,0 .2,.08,.2 9aa7b4 r0,0,1.57 m|r 0,.3,-.27 .5,.7,.22 e6edf8; r 0,.32,.17 .24,.16,.05 3d6fc4; b .06,.2,.18 .06 e23c26|One small step. One big pavement./The gravity here is excellent./Houston, I can see a bakery.
superhero|super hero,hero|t|3d6fc4,3d6fc4|,hero mask,cape||||r 0,.38,.16 .22,.18,.03 ffd24a; r 0,.02,0 .5,.1,.34 ffd24a|Fear not, citizen!/I heard a jar needed opening./Up, up and across the road!
chef|cook,baker||fff,5d6b7a|chef hat,,apron|pizza||||Order up!/It needs more garlic./Taste this. Taste everything.
clown||q|ffd24a,3f9e8f|,clown nose,||fff|b .3,.12,-.05 .36 e23c26 m; b .13,-.14,.19 .1,.07,.04 ff8f9e m|b 0,.4,.18 .1 e23c26; b 0,.22,.18 .1 3d6fc4; o 0,.6,0 .56,.52,1.6 fff r1.57|Honk honk!/I can fit in a very small car./Pick a card. I lost the others.
jester|fool||e23c26,b07bff||||n .24,.36,0 .2,.44,.2 e23c26 r0,0,-1 m; d 0,.12,-.02 .62,.6,.6 b07bff; b .42,.4,0 .1 ffc933 m|o 0,.6,0 .6,.56,1.6 ffc933 r1.57|I jest. Constantly./A riddle! No, two riddles!/The King laughed once.
cowboy|cowgirl||a5523f,3d5a8c|cowboy hat,,||||b 0,.55,.1 .36,.18,.2 e23c26; r 0,.03,0 .46,.09,.34 5a3524; b 0,.03,.17 .1,.09,.04 ffc933|Howdy!/This town is big enough for everyone./I lost my horse at the station.
viking||w|8d5a2b,5a3524|viking helmet,beard,|||| r 0,.5,0 .62,.2,.42 d9cbb6|To the ferry! To glory!/I have rowed very far for lunch./A fine hall! It is a bus shelter./
vampire|dracula,count||22252e,22252e|||eceaf2||r 0,.1,-.24 .68,1.1,.06 22252e r.12; r .2,.62,-.12 .2,.24,.06 b3243a r.2,.5 m; b 0,.48,.17 .08 e23c26|Good evening. Is it evening?/I only drink tomato juice./The sun is a bit much, no?
zombie|undead||6b7a5a,5b5560|||9fbf7a||x .1,.2,.16 .14,.04,.02 4a5568 r0,0,.4; x -.08,.36,.16 .12,.04,.02 4a5568 r0,0,-.5|Braaaains... or a sandwich./I am not a morning person./Uuuurgh. Nice weather.
ghost|spirit|tm|fff,fff|||fff|d 0,-.1,0 .76,1,.74 fff|n 0,.12,0 .95,1.7,.95 fff; b 0,.5,0 .6,.5,.5 fff|Boo! Sorry. Boo?/I walk through walls. Politely./I have been here for ages.
mummy|||f0e8d2,f0e8d2|||f0e8d2|r 0,.17,0 .58,.12,.56 e2d6b8; r 0,-.2,0 .5,.1,.5 e2d6b8; r 0,.29,0 .44,.1,.44 f0e8d2|x 0,.42,0 .5,.05,.34 d6c8a4 r0,0,.1; x 0,.22,0 .5,.05,.34 d6c8a4 r0,0,-.1|I just woke up. What century?/Has anyone seen my other bandage?/Mind the unravelling.
witch|sorceress|tm|5a3f7a,22252e|wizard hat,,|broom||||A little newt, a little thyme./My broom is parked outside./Double, double, soup and trouble.
fairy|pixie,sprite|tm|ff9dc4,b99cff|flower crown,,butterfly wings|magic wand|||n 0,0,0 .9,.5,.9 ff9dc4|One wish each. Queue nicely!/Sparkles are free today./I live in that flowerpot.
elf|gnome,goblin|m|4f9150,a5682f||||n .3,.02,0 .1,.26,.12 f0c6a5 r0,0,-1.3 m; n 0,.5,-.04 .5,.7,.5 e23c26 r-.15|r 0,.03,0 .5,.1,.34 5a3524; b 0,.03,.17 .1 ffc933|I made this pavement. By hand./Pointy ears, excellent hearing./I am tall on the inside.
firefighter|fireman,firewoman|tq|e8a33f,3b3f52|hard hat,,|bucket|||x 0,.18,0 .5,.06,.34 e6edf8; x 0,.4,0 .5,.06,.34 e6edf8|Stand back! Oh, it is a candle./Any cats up any trees?/Stop, drop and say hello.
doctor|nurse,medic|q|fff,7fb3c8||||o 0,.12,.12 .5,.5,.5 9aa7b4 r1.2; c 0,.19,.27 .13,.04,.13 9aa7b4 r1.57|r 0,.1,0 .52,.8,.38 fff; r .12,.3,.18 .12,.03,.03 e23c26; r .12,.3,.18 .03,.12,.03 e23c26|You look very well. Next!/Two hugs and call me tomorrow./Say ahh. Lovely.
scientist|professor,inventor|c|fff,5d6b7a|,goggles,|crystal|||r 0,.08,0 .52,.86,.38 fff|Eureka! Again!/In theory, that is a lamp post./My hypothesis is lunch.
artist|painter||7cc4ff,5a3524||paintbrush||c .06,.3,-.02 .6,.09,.56 e23c26 r0,0,-.2; b .06,.37,-.02 .08 e23c26||I see this street in purple./Hold still. You are art now./It is not a mess, it is a style.
rock star|rockstar,singer,pop star,musician|q|22252e,3b3f52|,sunglasses,|guitar||n 0,.4,-.04 .16,.4,.6 ff6fc3|b 0,.4,.17 .1,.14,.04 ffc933|Hello, Hanbit!/This one is about soup./Thank you, you have been a kerb!
ballerina|ballet dancer|D|ff9dc4,ffc2da||||b 0,.34,-.1 .24 3a2320; o 0,.27,-.1 .2,.2,.7 ffd24a r1.57|c 0,.03,0 1.05,.07,1.05 ffc2da; c 0,.07,0 .85,.07,.85 fff|And one, and two!/My toes are very strong./The pavement is my stage.
footballer|soccer player,athlete,goalkeeper||e23c26,fff|||||x 0,.3,.16 .16,.2,.02 fff; r 0,.3,-.16 .3,.3,.02 fff|Goal!/We take it one kerb at a time./Has anyone seen the ball?
lumberjack|woodcutter|t|d8402b,3d5a8c|beanie,beard,||||x .1,.3,.155 .05,.6,.02 22252e m; x 0,.2,.156 .47,.05,.02 22252e; x 0,.42,.156 .47,.05,.02 22252e|I like trees. From the outside./Flannel is a lifestyle./Timber! No? Fine.
sailor|captain|w|fff,24457f||||c 0,.3,-.02 .5,.12,.5 fff; c 0,.36,-.02 .56,.05,.56 fff|r 0,.5,-.16 .5,.24,.05 3d6fc4; n 0,.44,.17 .16,.2,.06 e23c26 r3.14|Ahoy!/All hands on kerb!/I can smell the tide. It is noodles.
diver|scuba diver,frogman|cw|22252e,22252e|,goggles,||||c .1,.3,-.26 .18,.6,.18 ffd24a m|Blub./The fountain is deeper than it looks./I came up for snacks.
beekeeper||t|fff,fff||net||b 0,.24,-.02 1,.07,1 f0dcae; b 0,.36,-.02 .54,.3,.54 f0dcae; c 0,.02,0 .7,.42,.7 e6edf8||The bees say hi./Bzz is a full sentence./Honey? Always.
farmer|gardener|m|e23c26,3d5a8c||carrot||b 0,.24,-.02 .96,.07,.9 e8c65f; b 0,.34,-.02 .5,.32,.5 e8c65f|r 0,.16,.15 .34,.44,.04 3d5a8c; r .13,.42,.15 .07,.3,.04 3d5a8c m|These cobbles need watering./Early start, me./That is a prize turnip, that is.
scarecrow||m|c9762e,5d6b7a|||e8c98a|n 0,.44,-.02 .6,.5,.6 8d5a2b; b 0,.22,-.02 .9,.06,.9 8d5a2b|n .4,.5,0 .2,.24,.16 ffd24a r0,0,1.57 m; o 0,.6,0 .4,.38,1.2 ffd24a r1.57|The pigeons respect me. Slightly./I am outstanding in my field./Just hanging about.
mime|||fff,22252e|||fff|c -.04,.3,-.02 .54,.08,.5 22252e|x 0,.44,.156 .47,.06,.02 22252e; x 0,.3,.156 .47,.06,.02 22252e; x 0,.16,.156 .47,.06,.02 22252e|.../(There is a wall here.)/(Very windy. Very.)
spy|secret agent,agent|c|22252e,22252e|,sunglasses,|briefcase|||n 0,.4,.165 .2,.34,.03 fff r3.14; n 0,.38,.18 .07,.3,.03 e23c26 r3.14|The pigeon flies at midnight./I am definitely a florist./This message will tidy itself up.
teacher|librarian||3f9e8f,5a4030|,glasses,|book|||r 0,.36,.155 .1,.3,.03 ffd24a|Indoor voices, please./Who can tell me about volcanoes?/That is a gold star from me.
builder|engineer,mechanic|t|ffd24a,3d5a8c|hard hat,,|hammer|||x .12,.3,.156 .07,.64,.02 e6edf8 m|We will have this done by Tuesday./Measure twice, snack once./That is load-bearing, that lantern.
pilot|aviator|tw|5a3524,c9a26b|,goggles,scarf|||d 0,.1,-.02 .64,.66,.62 5a3524; b .3,-.06,0 .12,.26,.24 5a3524 m||Cruising altitude: pavement./Tea, coffee, or turbulence?/Prepare for landing. We landed.
explorer|adventurer,archaeologist|ct|c9a26b,8b6b45|,,backpack|map||b 0,.2,-.02 .84,.07,.8 c9a26b; d 0,.2,-.02 .58,.6,.56 c9a26b|r 0,.03,0 .48,.09,.34 5a3524|Uncharted! A side street!/X marks the soup./I discovered this bench.
caveman|cavewoman,caveperson,neanderthal||a5682f,a5682f||||||Ug. Nice rock./Fire good. Lantern better./Me invent wheel. You welcome.
time traveller|time traveler|c|9aa7b4,5a3f7a|,goggles,|clock||||What year is it? Lovely./I have already had this conversation./In the future, this is a bakery.
merfolk|mermaid,merman|cw|26c6da,3f9e8f|flower crown,,||||n 0,-.05,0 .5,.6,.46 3fd6a0 r3.14; r .2,-.6,.02 .3,.3,.05 3fd6a0 r0,0,.5 m|The current is lovely today./I am mostly here for the fountain./Legs. What an idea.
gladiator|spartan,roman||b3243a,c9a26b||foam sword||d 0,.06,-.01 .64,.76,.64 b98a1e; r 0,.42,-.06 .1,.26,.7 e23c26|r 0,.36,.13 .44,.4,.1 b98a1e|Are you not entertained?/I salute this fine kerb./Two thumbs up!
snow queen|ice queen,snow king|q|bfe3f2,e6f4fb|crown,,cape|||||Let us keep it cool./I made this breeze myself./Frosty, but fair.
genie||tcq|7cc4ff,ffd24a|||7cc4ff|b 0,.33,-.1 .16 22252e; n 0,.55,-.14 .12,.4,.12 22252e r-.4|b 0,-.1,0 .55,.4,.5 7cc4ff; n 0,-.42,0 .44,.6,.4 7cc4ff r3.14|Three wishes. No refunds./That lamp was a bit cramped./Your wish is my hobby.`))CH[n]={n,syn,tags,top:'#'+c.split(',')[0],bot:'#'+c.split(',')[1],hat:wear.split(',')[0]||'',face:wear.split(',')[1]||'',back:wear.split(',')[2]||'',item:item=='briefcase'?'suitcase':item,skin:skin&&'#'+skin,hp:parts(hp),bp:parts(bp),ln:ln.split('/').filter(Boolean),bare:/ghost|genie|merfolk/.test(n)};

/* ---------- four legs and two wings. scale | fur,belly | pattern s o | ears c r f l | tail l p b s c | extras | lines ----------
   extras: H one horn, h two horns, A antlers, M mane, T trunk, N long neck, W wings, S shell, K spines, G flat snout, Z back spikes, B long muzzle */
const QUAD={cat:{n:'cat',s:1,ear:'c',tail:'l',x:''}};for(const[n,syn,tags,s,c,pat,ear,tail,x,ln]of lines(`
dog|puppy,doggy|mc|1.05|d9a05b,fff3e2||f|c|B|Woof! Is that a stick?/Best street ever. Best you ever./I have smelled everything here.
fox||m|1|e07b34,fff||c|b|B|Yip. I was just leaving./That bin had potential./Clever? Me? Always.
wolf||m|1.2|7d8794,e6edf2||c|b|B|Awoo. Quietly./The moon and I are close./I am a very good boy, actually.
bear|grizzly||1.6|8a5a34,d9b48a||r|p|B|Is that honey?/I hug professionally./I woke up early for this.
polar bear|||1.65|f1f4f6,fff||r|p|B|It is a bit warm, no?/Brr is a compliment./I am looking for the fish aisle.
panda|||1.45|f6f6f2,fff|k|r|p||Do you have any bamboo?/I am resting between rests./Roll with it.
red panda|||.95|c2552e,3a2b2b|s|r|b||I am small but fancy./I stood up once. Everyone cheered./Bamboo, please.
tiger||m|1.45|f08a2c,fff3e2|s|r|l||Rrr. Good afternoon./Stripes are slimming./I am the paper tiger’s cousin.
lion||m|1.5|e0a94f,f6e2b8||r|l|M|Roar! Excuse me./The mane took all morning./I nap for twenty hours a day.
leopard|cheetah,jaguar|tm|1.3|e8b45a,fff3e2|o|r|l||Spotted me, did you?/I could run. I will not./Fast food is my thing.
rabbit|bunny,hare||.85|cbb7a2,fff||l|p||Hop, hop, late, late./Carrots are a myth. Bring some./My nose does this all day.
mouse|rat,hamster,guinea pig|m|.55|a59aa8,f3d6dc||r|l||Squeak!/Cheese? Where?/I know a shortcut.
squirrel|chipmunk|tm|.7|b5622e,fff3e2||c|b||I buried something here. Somewhere./Nuts! Literally./Up a tree in two seconds.
pig|piglet,hog||1.15|f3a6b5,ffc9d2||f|c|G|Oink. Charming place./Mud is skincare./I think that is a truffle.
cow|bull||1.55|fbfbf7,f3c9c0|o|f|l|hG|Moo./Is that grass? No. Shame./I have four stomachs and one dream.
sheep|lamb|q|1.15|f6f1e4,3a3542||f|p|w|Baa. Lovely jumper./I follow trends./Count me in.
goat|||1.1|e6ddcf,fff||f|s|hB|I ate your map. Sorry./Meh-eh-eh./I climb. It is a lifestyle.
horse|pony,donkey||1.6|9a5f36,c98f5e||c|b|MNB|Neigh! That is a yes./I am not a taxi./Clip clop, coming through.
zebra|||1.55|f4f4f0,fff|s|c|l|MNB|Is that crossing a relative of mine?/Black with white? White with black?/Stripes never go out of style.
unicorn|||1.6|fff,ffd9ec||c|b|MNBH|I am extremely real./Sparkles are a side effect./I am very good at piercing tickets.
elephant|||1.95|9aa3b2,b7becb||e|s|T|I never forget a face. Hello again./Toot!/Mind the peanuts.
giraffe||t|1.7|f0b95a,fff3e2|o|c|s|NLB|The view is wonderful./I can see my house from here./Weather report: cloudy. I am in it.
deer|stag,moose,reindeer||1.35|b5794a,fff3e2||f|p|ANB|I am frozen. Headlights./These antlers are load-bearing./Shh. Leaves.
turtle|tortoise|cw|.95|7faf5a,e8d9a0||-|s|S|No... rush.../I brought my house./I will be there by Thursday.
frog|toad|cw|.8|6fbf4a,e6f0b0||-|-|G|Ribbit!/That fountain is prime property./I had flies. They were fine.
dinosaur|t-rex,trex,t rex,brontosaurus,stegosaurus|t|2|5fa86a,d9e6a0||-|l|ZB|Rawr. Extinct? Me?/I missed you. For millions of years./My arms are fine, thank you.
dragon||tm|1.8|c2402e,ffc96a||c|l|ZWBh|I hoard teaspoons./I only breathe steam. For dumplings./Fear me. Then tea.
hedgehog|porcupine|m|.65|c9a07a,f3dfc4||r|-|K|Careful. Hugs are spiky./Snuffle./I roll away from my problems.
koala||t|1|9aa3ad,e6e9ee||r|-||Five more minutes./Is that tree taken?/Eucalyptus latte, please.
raccoon|racoon||.9|7d7f88,d9dbe0|k|r|b||I am just looking in the bin./This is my good mask./Finders, keepers.
otter|beaver|cw|.9|8a5f42,e0c3a0||r|l||I keep my favourite pebble here./Splash time?/Hold my paw.
monkey|gorilla,ape,chimp|tc|1.05|8a5636,f0cda6||r|l||Ooh ooh! Banana?/I can climb that. And that./Swinging by.
crocodile|alligator|cw|1.4|4f8f4a,d9e6a0||-|l|ZB|See you later./That is my friendly smile./Snap! Just kidding.
hippo|hippopotamus|cw|1.7|9a8aa6,e0c0cc||r|s|G|Is the fountain free?/I am mostly bath./Yawning is my hobby.
haechi|haetae|tmq|1.3|7fc0a8,fff3e2|o|r|b|MG|I guard this street./A little luck for you./The statues are my cousins.`))QUAD[n]={n,syn,tags,s:+s,f:'#'+c.split(',')[0],b:'#'+c.split(',')[1],pat,ear,tail,x,ln:ln.split('/')};
/* birds: scale | body,wing,head,beak | extras: U upright, C comb, D wide bill, O owl face, L long legs, P crest */
const BIRD={pigeon:{n:'pigeon',s:1,x:''}};for(const[n,syn,tags,s,c,x,ln]of lines(`
duck|duckling,goose|cwt|.95|fff6e6,e6dcc6,3f9a5a,f0a02c|D|Quack./I own that fountain./Bread is a conversation starter.
chicken|hen,rooster,cockerel|t|.95|fbf6ec,e0d3bd,fbf6ec,f0a02c|C|Cluck. Why did I cross? Lunch./Buk buk./I was up before the sun.
penguin||cw|1.05|22303f,22303f,22303f,f0a02c|U|Waddle waddle. Lovely ice./I am dressed for the opera./Is there a fish counter?
owl||tm|1|9a7248,7d5a36,b98d5e,e0a01e|O|Hoo. No, you first./I read every sign. Twice./I am up far too early.
parrot|macaw,budgie|tw|.95|e23c26,3d6fc4,e23c26,22252e|P|Pretty bird! That is me./I repeat: I repeat!/Pieces of cake! Pieces of cake!
flamingo||cw|1.15|ff9dc4,ff7fb0,ff9dc4,22252e|L|One leg is plenty./Pink is a full-time job./I am posing. You may look.
crow|raven,magpie|tc|1|2b2d38,1c1e28,2b2d38,3a3a44||Caw. Shiny?/I remember faces./I solved that puzzle already.
swan||cwt|1.15|fff,f1f4f6,fff,f0702c|LD|I glide. You walk./Paddling furiously underneath./Good afternoon, commoners.
eagle|hawk,falcon|tm|1.25|6b4a30,54381f,fff,f0b02c||Screee! Hello./I can read your phone from here./Majestic is my resting face.
toucan||t|1|22252e,1c1e28,fff,f0902c|T|My nose arrives first./Fruit loops around here./Big beak, bigger opinions.`)){const k=c.split(',').map(q=>'#'+q);BIRD[n]={n,syn,tags,s:+s,f:k[0],w:k[1],h:k[2],k:k[3],x,ln:ln.split('/')}}

/* ---------- colours and materials ---------- */
const HUE={red:'e23c26',orange:'f08a2c',yellow:'ffd24a',green:'4fae5a',blue:'3d7fe0',purple:'9a5fd6',pink:'ff8fc0',black:'2b2d38',white:'fbfbf7',brown:'8d5a2b',turquoise:'2fc4bd',grey:'9aa0aa',gold:'ffc933',silver:'cdd6e0'};
const row=(g,slot,s,vb)=>lines(s).map(([label,syn,v])=>({g,slot,label,syn:syn||'',v:v||label,vb}));
const VOC=[
 ...[['pirate','buccaneer,arr+'],['royalty','royal,king,queen,prince,princess','royal'],['robot','android,droid,cyborg'],['wizard','magic,magician,sorcerer'],['alien','martian,extraterrestrial'],['detective','sleuth,sherlock']].map(([label,syn,v])=>({g:'People',slot:'being',label,syn,v:v||label,noun:1})),
 ...Object.values(CH).map(o=>({g:'People',slot:'being',label:o.n,syn:o.syn,v:o.n,noun:1})),
 {g:'Animals',slot:'being',label:'cat',syn:'kitty,kitten,meow',v:'cat',noun:1},{g:'Animals',slot:'being',label:'pigeon',syn:'bird,dove',v:'pigeon',noun:1},
 ...Object.values(QUAD).slice(1).map(o=>({g:'Animals',slot:'being',label:o.n,syn:o.syn,v:o.n,noun:1})),...Object.values(BIRD).slice(1).map(o=>({g:'Animals',slot:'being',label:o.n,syn:o.syn,v:o.n,noun:1})),
 ...Object.values(OBJ).map(o=>({g:o.tags.includes('A')?'Animals':'Things',slot:'being',label:o.n,syn:o.syn,v:o.n,noun:1,obj:1})),
 ...Object.values(WEAR).map(o=>({g:'Wear',slot:o.slot,label:'wear a '+o.n,nm:o.n,syn:o.syn,v:o.n,vb:1})),
 ...Object.keys(HUE).filter(k=>!/gold|silver/.test(k)).map(k=>({g:'Looks',slot:'look',label:k,syn:{purple:'violet',turquoise:'teal,cyan',grey:'gray'}[k]||'',v:k,adj:1})),
 ...row('Looks','look',`golden|gold,made of gold|gold
silver|made of silver,chrome,metal|silver
rainbow|rainbow coloured,rainbow colored,multicoloured,colourful,colorful|rainbow
stone|made of stone,made of rock,marble|stone
icy|made of ice,frozen,ice|ice
wooden|made of wood,wood|wood
invisible|see-through,see through,transparent|invisible
holographic|hologram,made of light|holo`).map(c=>({...c,adj:1})),
 ...row('Looks','size',`giant|huge,enormous,gigantic,massive,big,large|giant
colossal|gargantuan,titanic,humongous|colossal
pocket-sized|pocket,tiny,mini,small,little,teeny|tiny`).map(c=>({...c,adj:1})),
 ...row('Looks','shape',`flat|paper-thin,paper thin,pancake flat,squashed|flat
stretched|tall,stretchy,long,lanky|tall
big-headed|big headed,huge head,giant head,big head|head
round|spherical,chubby cheeked|round`).map(c=>({...c,adj:1})),
 ...row('Moods','mood',`have a wonderful day|wonderful,great day,good day,happy,cheerful,cheery,cheer up,smile,joyful,joy|happy
confident|brave,bold,fearless|bold
calm|zen,relaxed,relax,peaceful,peace,chill|calm
grumpy|grump,cranky,cross,moody|grumpy
dramatic|drama,theatrical|drama
sleepy|tired,drowsy,yawning|sleepy
excited|thrilled,hyped,pumped|excited
scared|afraid,frightened,nervous,jumpy|scared
silly|goofy,wacky,daft|silly
hungry|peckish,starving|hungry
curious|nosy,inquisitive|curious
heroic|noble,gallant|heroic
proud|smug,fancy,posh|proud
mysterious|secretive,spooky,cryptic|mystery
polite|well-mannered,courteous|polite
in love with everything|lovestruck,smitten,in love|love`),
 ...row('Moves','move',`moonwalk|moonwalks,moonwalking|moon
dance|dances,dancing,boogie,groove|boogie
skip|skips,skipping|skip
tiptoe|tiptoes,tip-toe,tip toe,sneak,sneaks,sneaking,sneaky|tiptoe
go hyperspeed|hyperspeed,hyper,speedy,super fast,fast,zoom,zooms,sprint|fast
twirl|twirls,twirling,spin,spins,spinning,pirouette|twirl
fly|flies,flying,soar|fly
float|floats,floating,hover,levitate|float
hop everywhere|hop,hops,hopping,bounce,bounces,bouncing,bouncy,jump,jumps,jumping|hop
march|marches,marching,parade|march
stomp|stomps,stomping|stomp
shuffle like a zombie|shuffle,shuffles,lurch,shamble|shuffle
glide|glides,skate,skates,skating,slide,slides,sliding|glide
do cartwheels|cartwheel,cartwheels,roll,rolls,rolling,tumble|wheel
walk backwards|backwards,backward,reverse|back
walk sideways|sideways,like a crab|side
move in slow motion|slow motion,slow-motion,slowly,slow,slo-mo|slow
freeze|freezes,stand still,statue still,not move|freeze
crawl|crawls,crawling,on all fours|prowl
swim through the air|swim,swims,swimming|swim`,1),
 ...row('Habits','greet',`wave at everyone|wave,waves,waving|wave
bow to everyone|bow,bows,bowing|bow
give compliments|compliment,compliments,nice,kind|praise
start dance parties|dance party,dance parties,party,parties|dance
follow people|follow,follows,conga|follow
run away|runs away,flee,flees,shy|flee
sing to people|sing,sings,singing,serenade|sing
tell jokes|joke,jokes,funny|joke
ask riddles|riddle,riddles|riddle
give out presents|give presents,gives presents,generous|gift
give high fives|high five,high fives,high-five,high-fives|five
salute|salutes,saluting|salute
roar at people|roar,roars,roaring|roar
throw confetti|confetti,celebrate|confetti
clap for everyone|clap,claps,applaud,applause|clap
copy people|copy,copies,copycat,imitate,mimic|copy
swap clothes|swap clothes with people,swaps clothes|swap
fall asleep mid-chat|nap,naps,fall asleep,falls asleep|nap
turn people into frogs|into frogs,frog curse|frog
make people float|make others float,make people fly|lift`,1),
 ...row('Effects','fx',`glow|glows,glowing,shine,shiny,luminous|glow
sparkle|sparkles,sparkling,sparkly,glittery,glitter|sparkle
leave a rainbow trail|rainbow trail|trail
have their own rain cloud|rain cloud,raincloud,rained on|rain
be surrounded by butterflies|surrounded by butterflies,butterflies everywhere|flutter
blow bubbles|bubbles,bubbly|bubble
have hearts floating around|hearts,heart|heart
be followed by music notes|music notes,musical notes,music,musical|music
have their own snowstorm|snowstorm,snowing on them,snowy|snow
crackle with electricity|electricity,electric,lightning,zappy|zap
see stars|dizzy,stars circling|stars
smell of flowers|smell nice,smells nice,petals|petal
steam|steams,steaming,smoke,smoking,boiling|steam`,1),
 ...row('Extras','topic',`obsessed with soup|soup|soup
obsessed with the moon|moon|the moon
obsessed with tiny spoons|spoons,spoon|tiny spoons`),
 {g:'Extras',slot:'pal',label:'best friends with someone',syn:'best friend,friend,friends,buddies,buddy,pal,pals',v:'pal'},{g:'Extras',slot:'viral',label:'contagious',syn:'contagion,viral,spreading,spread',v:'viral'},{g:'Extras',slot:'reset',label:'normal again',syn:'normal,back to normal,original,undo,reset,themself,themselves,myself,start over',v:'reset'}];
const WORLD=[...row('World','world',`make it snow|snow,snowfall,snows,winter
make it rain|rain,rains,storm
make it rain petals|rain petals,spring,cherry blossom,blossoms
make it rain cats and dogs|cats and dogs
make it rain candy|rain candy,rain sweets,candy rain
clear the sky|clear sky,sunny,clear weather,stop the rain,stop the snow
make it night|night,nighttime,dark,midnight
make it day|daytime,day,morning,noon
make it sunset|sunset,evening,dusk
lower the gravity|low gravity,no gravity,less gravity,moon gravity
normal gravity|gravity back,restore gravity
slow down time|slow time,slow motion,bullet time
normal time|speed up time,restore time
start a street party|street party,party,everybody dance,everyone dance
make everyone jump|everyone jump,everybody jump,earthquake
set off fireworks|fireworks,firework
tidy up|clear everything,remove everything,clean up,make everything disappear,vanish,disappear,delete everything`)];
const PLAIN={being:'self',mood:'calm',move:'walk',greet:'ignore',size:'normal',topic:'the weather',look:'',shape:'',fx:'',hat:'',face:'',back:'',item:''};
return{OBJ,WEAR,CH,QUAD,BIRD,HUE,VOC,WORLD,PLAIN};
function abs(v){return Math.abs(v)}function min(...a){return Math.min(...a)}function max(...a){return Math.max(...a)}
})();
