// Verbindung für das Online-Spiel. Es gibt keinen Spielserver: Wer den Raum eröffnet, führt das Spiel,
// die anderen Browser verbinden sich direkt (WebRTC). Der öffentliche PeerJS-Vermittler bringt sie nur zusammen.
const NET=(()=>{
const V=2,PRE='stutz-gipfeli-r1-',ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let peer=null,lines=new Map(),n=0,takt=0,h={},halt=()=>{};
const schlaf=ms=>new Promise(r=>setTimeout(r,ms));
const code=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(x=>ABC[x%ABC.length]).join('');
const sauber=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>{s.remove();no({type:'netz'})};document.head.append(s)});
// Beim Vermittler anmelden
const an=id=>new Promise((ok,no)=>{const o={debug:0,...(window.STUTZ_PEER||{})},p=id?new Peer(id,o):new Peer(o),t=setTimeout(()=>{p.destroy();no({type:'netz'})},15000);
  fe=e=>{clearTimeout(t);p.destroy();no(e)};
  p.on('error',fe);p.once('open',()=>{clearTimeout(t);p.off('error',fe);p.on('error',()=>{});ok(p)})});
function send(m,id){for(const[i,l]of lines)if((id==null||i===id)&&l.c.open)try{l.c.send(m)}catch{}}
// Lebenszeichen: Leitung gilt als tot, wenn 12 Sekunden nichts kommt
function puls(){clearInterval(takt);let vor=Date.now();takt=setInterval(()=>{const t=Date.now(),spaet=t-vor>8000;vor=t;for(const l of[...lines.values()]){if(spaet)l.da=t;if(t-l.da>12000)l.ende();else try{l.c.open&&l.c.send({k:'puls'})}catch{}}},3000)}
function zu(){halt();halt=()=>{};clearInterval(takt);for(const l of lines.values())try{l.c.close()}catch{}lines.clear();peer?.destroy();peer=null}
// h: {msg(id,m), weg(id)}. alt: Raum nach einem Neuladen wieder öffnen (der alte Name wird erst nach einer Weile frei)
async function host(c,hd,alt){await lib();zu();h=hd;let aus=false;halt=()=>{aus=true};
  for(let v=0;;v++)try{const p=await an(PRE+c);if(aus){p.destroy();throw{type:'aus'}}peer=p;break}catch(e){if(aus||e.type!=='unavailable-id'||!alt||v>18)throw e;await schlaf(4000)}
  const p=peer;p.on('connection',c2=>{const id=++n,l={c:c2,da:Date.now(),ende(){if(!lines.delete(id))return;try{c2.close()}catch{}h.weg(id)}};
    c2.on('open',()=>lines.set(id,l));c2.on('data',m=>{l.da=Date.now();if(m&&typeof m==='object'&&m.k!=='puls'&&lines.has(id))h.msg(id,m)});c2.on('close',l.ende);c2.on('error',l.ende)});
  p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},2500));puls()}
// h: {hallo():Begrüssung, msg(m), stand('da'|'weg'), aus(grund)}
async function join(c,hd){await lib();zu();h=hd;let aus=false,war=false,fehl=0;halt=()=>{aus=true};
  const naechste=g=>{if(aus)return;fehl++;if(!war&&(g==='raum'||fehl>2)){zu();return h.aus(g)}setTimeout(versuch,war?2000:1200)};
  const versuch=async()=>{if(aus)return;try{if(!peer||peer.destroyed||peer.disconnected){peer?.destroy();const p=await an();if(aus)return p.destroy();peer=p}}catch{return naechste('netz')}
    const c2=peer.connect(PRE+c,{reliable:true,serialization:'json'});let offen=false,fertig=false;
    const l={c:c2,da:Date.now(),ende:(g='weg')=>{if(fertig)return;fertig=true;clearTimeout(t);p.off('error',fe);lines.delete(1);try{c2.close()}catch{}if(aus)return;if(offen)h.stand('weg');naechste(typeof g==='string'?g:'weg')}},p=peer;
    const t=setTimeout(()=>l.ende('zeit'),14000),fe=e=>{if(e.type==='peer-unavailable')l.ende('raum')};p.on('error',fe);
    c2.on('open',()=>{offen=war=true;fehl=0;clearTimeout(t);l.da=Date.now();lines.set(1,l);c2.send(h.hallo());h.stand('da')});
    c2.on('data',m=>{l.da=Date.now();if(m&&typeof m==='object'&&m.k!=='puls'&&!fertig)h.msg(m)});c2.on('close',()=>l.ende());c2.on('error',()=>l.ende())};
  versuch();puls()}
return {V,code,sauber,host,join,send,zu,trenne:id=>lines.get(id)?.ende(),geht:()=>typeof RTCPeerConnection!=='undefined'&&!window.claude};
})();
