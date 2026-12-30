'use strict';
/* Two devices away from claude.ai: a direct browser-to-browser link, made with PeerJS (loaded only when it is needed).
   PeerJS's free server introduces the two browsers by join code; after that the match goes straight between them, or
   through its relay if their networks refuse a direct link. It looks like a claude.ai room to net.js: each side keeps
   one presence object and the other side sees its latest version. */
const RTC=(()=>{const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PRE='hey-computer-duel-v1-',QUIET=10000;let loading=null,cur=null;
const load=()=>window.Peer?Promise.resolve():loading||(loading=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/peerjs-1.5.5.min.js';s.onload=ok;s.onerror=()=>{loading=null;s.remove();no(Error('load'))};document.head.append(s)}));
const clean=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),valid=c=>c.length==5&&[...c].every(k=>ABC.includes(k));
const code=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(v=>ABC[v%ABC.length]).join('');
const fail=(why,m)=>Object.assign(Error(m||why),{why});
/* why: taken, nocode, server (cannot reach the introduction server), blocked (found them, but no link), browser */
const reason=e=>({'unavailable-id':'taken','peer-unavailable':'nocode','browser-incompatible':'browser',webrtc:'blocked','negotiation-failed':'blocked'})[e.type]||'server';
function open(c,host){return new Promise((ok,no)=>{if(!window.RTCPeerConnection)return no(fail('browser'));const o={debug:0,...window.DUEL_PEER},peer=host?new Peer(PRE+c,o):new Peer(o);
 const me={peer:host?'host':'guest',sameTab:true,presence:{}},all=[me],subs=new Set();let conn=null,v=0,seen=0,dirty=false,over=false,heard=0,up=false,settled=false,timer=0,tries=0,retry=0;
 const limit=setTimeout(()=>stop(fail(up?'blocked':'server')),20000);
 const tell=(joined,left)=>{for(const f of[...subs])f({peers:[...all],joined,left,updated:[]})};
 const end=()=>{if(over)return;over=true;clearInterval(timer);clearTimeout(retry);document.removeEventListener('visibilitychange',wake);clearTimeout(limit);removeEventListener('pagehide',bye);if(cur==room)cur=null;try{conn?.close()}catch{}try{peer.destroy()}catch{}};
 const stop=e=>{end();if(!settled){settled=true;no(e)}};
 const gone=()=>{if(over)return;const p=all.splice(1);end();if(p.length)tell([],p);else for(const f of[...subs])f({peers:[me],joined:[],left:[],updated:[],broken:true})};
 const bye=()=>{try{conn?.send({bye:1})}catch{}end()};
 const push=()=>{const d=conn?.dataChannel;if(!conn?.open||!d||d.bufferedAmount>32768)return;dirty=false;try{conn.send({v:++v,p:me.presence})}catch{}};
 /* a phone that switches apps to send the code can lose the introduction server: keep the same code and go back to it */
 const again=()=>{clearTimeout(retry);if(over||conn||!peer.disconnected||peer.destroyed)return;if(!document.hidden&&++tries>12)return gone();try{peer.reconnect()}catch{}retry=setTimeout(again,3000)};
 const wake=()=>{if(host&&settled&&!document.hidden){tries=0;again()}};document.addEventListener('visibilitychange',wake);
 const link=n=>{conn=n;let live=false;const drop=()=>{if(live||conn!=n||over)return;conn=null;n.close();if(peer.disconnected)again()};if(host)setTimeout(drop,20000);
  const ready=()=>{if(over||conn!=n)return n.close();live=true;clearTimeout(limit);clearTimeout(retry);heard=performance.now();let beat=0;push();timer=setInterval(()=>{if(over)return;if(++beat%25==0)dirty=true;if(dirty)push();if(performance.now()-heard>QUIET)gone()},33);if(host)peer.disconnect();else if(!settled){settled=true;ok(room)}};
  n.on('open',ready);n.on('close',()=>host&&!live?drop():settled?conn==n&&gone():stop(fail('taken')));n.on('error',()=>host&&!live?drop():settled?conn==n&&gone():stop(fail('blocked')));
  n.on('data',m=>{if(over||!m||typeof m!='object')return;heard=performance.now();if(m.bye)return gone();if(m.full)return stop(fail('full'));if(!(m.v>seen)||!m.p||typeof m.p!='object')return;seen=m.v;const nu=all.length<2,p={peer:host?'guest':'host',sameTab:false,presence:m.p};all[1]=p;tell(nu?[p]:[],[])})};
 const room={code:c,peers:()=>[...all],onPeers(f){subs.add(f);queueMicrotask(()=>subs.has(f)&&f({peers:[...all],joined:[...all],left:[],updated:[]}));return()=>subs.delete(f)},
  async presence(patch){for(const k in patch)patch[k]===null?delete me.presence[k]:me.presence[k]=patch[k];dirty=true},async leave(){subs.clear();if(conn?.open){try{conn.send({bye:1})}catch{}over||setTimeout(end,150)}else stop(fail('cancelled'))}};cur=room;
 addEventListener('pagehide',bye);
 peer.on('open',()=>{up=true;tries=0;clearTimeout(retry);if(over||settled)return;if(host){clearTimeout(limit);settled=true;ok(room)}else link(peer.connect(PRE+c,{serialization:'json',reliable:false}))});
 peer.on('disconnected',()=>{if(host&&settled&&!conn&&!over){clearTimeout(retry);retry=setTimeout(again,800)}});
 peer.on('connection',n=>{if(!host||over)return n.close();if(conn){n.on('open',()=>{n.send({full:1});setTimeout(()=>n.close(),500)});return}link(n)});
 peer.on('error',e=>{if(settled)return;stop(fail(reason(e)))})})}
/* the lobby net.js expects; there is no list of open duels here, only codes */
const lobby={rtc:true,peers:()=>[],onPeers:()=>()=>{},presence:async()=>{},connected:()=>true,async join(c,host){await load();return open(c,host)},abort(){cur?.leave()}};
return{lobby,code,clean,valid,load}})();
