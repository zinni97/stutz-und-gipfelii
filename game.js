// Spielregeln und Oberfläche. Der ganze Spielstand steckt in G (reines JSON).
// Online führt der Gastgeber das Spiel und spiegelt jede Anzeige mit cast() an die Gäste; Gäste schicken nur Entscheide zurück.
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const KEY='stutz-gipfeli-1',WASHFEE=ECO.wash,LINE_RENT=ECO.line,MAXL=LVL.length-1;
let G=null,run=0,actx=null,sound=true;
let on=null; // {rolle:'host'|'gast', code, phase:'lobby'|'spiel', …}
const cast=(k,...a)=>{if(on?.rolle==='host'&&on.phase==='spiel')NET.send({k,a})};
const lager={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};

// ---------- Spielstand ----------
// Spielstände der ersten Fassung (34 Felder, kleinere Beträge) auf das neue Brett übertragen
const OLD=[0,1,2,3,4,5,7,8,9,11,12,13,14,15,16,17,18,20,21,22,23,24,26,27,28,30,31,29,33,35,36,37,39,41];
function modern(g){if(!g?.pl)return g;if(g.v!==2){const mv=o=>Object.fromEntries(Object.entries(o).map(([i,v])=>[OLD[i],v]));
    g={...g,v:2,max:g.max??20,cow:OLD[g.cow]??20,own:mv(g.own),lvl:Object.fromEntries(Object.entries(mv(g.lvl)).map(([i,l])=>[i,l>3?5:l])),pl:g.pl.map((p,i)=>({...p,k:p.k??p.s,s:i,cash:Math.round(p.cash*2.4),pos:OLD[p.pos]??0}))}}
  g.chaos=+g.chaos||0;g.pot??=0;g.z??={};g.ruhe??=0;g.js??=g.round||1;delete g.bo;delete g.orakel;if(g.jahr?.sperre)g.jahr=null;g.pl.forEach(p=>{p.f??=FIGS[p.k].m;p.hand??=[];p.ein??=0});return g}
const store={get(){try{return modern(JSON.parse(lager.get(KEY)))}catch{return null}},set(v){lager.set(KEY,v?JSON.stringify(on?.rolle==='host'?{...v,netz:{code:on.code,map:on.map,lob:on.lob}}:v):null)}};
// Nach einem Neustart laufen alte Abläufe ins Leere
const live=p=>{const r=run;return new Promise(ok=>p.then(v=>r===run&&ok(v)))};
const wait=ms=>live(new Promise(r=>setTimeout(r,(B.calm?ms*.7:ms)/(B.speed||1))));
function ton(f=620,n=1){if(!sound)return;try{actx??=new AudioContext();for(let i=0;i<n;i++)for(const[m,v]of[[1,.09],[1.51,.05],[2.7,.02]]){const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.13;o.type='triangle';o.frequency.value=f*m*(1+i*.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.5)}}catch{}}
// Dumpfes Rumpeln (tief) oder Rauschen von Wind und Wasser (hoch)
function krach(f=130,d=1.1){if(!sound)return;try{actx??=new AudioContext();const n=Math.floor(actx.sampleRate*d),b=actx.createBuffer(1,n,actx.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.sin(i/n*Math.PI)**.7;
  const o=actx.createBufferSource(),t=actx.createBiquadFilter(),g=actx.createGain();o.buffer=b;t.type='lowpass';t.frequency.value=f;g.gain.value=f<300?.9:.22;o.connect(t).connect(g).connect(actx.destination);o.start()}catch{}}
const bell=(f,n)=>{cast('bell',f,n);ton(f,n)};

// ---------- Zufall ohne Wiederholung ----------
const misch=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Zieht aus einem Stapel, der erst neu gemischt wird, wenn er leer ist
function zieh(sack,k,n){let b=sack[k];if(!Array.isArray(b)||!(b=b.filter(i=>i<n)).length){b=misch(n);if(n>1&&b[n-1]===sack[k+'_'])b.reverse()}const i=b.pop();sack[k]=b;sack[k+'_']=i;return i}
const mund={},karte=(k,l)=>l[zieh(G.bag??={},k,l.length)];
// Erfundene Reaktionen (Tilde am Anfang) entfallen je nach Einstellung, wenn es um echte Leute geht
const still=v=>{const r=am('reakt');return r==='aus'||r==='bots'&&Object.values(v).some(p=>p?.hand&&!p.bot)};
const spr=(k,v={},l=SPRUCH[k])=>{const s=still(v)&&l.filter(x=>x[0]!=='~');if(s?.length){l=s;k+='~'}return l[zieh(mund,k,l.length)].replace(/^~/,'').replace(/\{(\w)\}/g,(_,c)=>v[c]&&typeof v[c]==='object'?who(v[c]):v[c]??'')};

// ---------- Regeln ----------
const me=()=>G.pl[G.turn],alive=()=>G.pl.filter(p=>!p.out),who=p=>`<b>${esc(p.n)}</b>`;
const mine=s=>TILES.map((_,i)=>i).filter(i=>G.own[i]===s);
const inGroup=g=>TILES.map((t,i)=>t.g===g&&t.p?i:-1).filter(i=>i>=0);
let probe=null; // nur zum Durchrechnen in neigung()
const wirkt=()=>[G.jahr,G.law,G.ev,G.koffer,probe].filter(Boolean),law=k=>wirkt().find(w=>w[k]!=null)?.[k];
const LAGE={wasser:WASSER.flatMap(w=>w.t),berge:SCHNEE};
const rentText=t=>t.t==='line'?LINE_RENT[1]:ECO.werk[1]+' × Würfel';
function rent(i){const t=TILES[i],s=G.own[i];let r;const same=inGroup(t.g).filter(j=>G.own[j]===s).length;if(t.t==='line')r=LINE_RENT[same];else if(t.t==='werk')r=ECO.werk[same]*(G.dice||7);
  else{r=t.r[G.lvl[i]||0];if(!G.lvl[i]&&inGroup(t.g).every(j=>G.own[j]===s))r*=2}
  // Alles, was gerade gilt, multipliziert sich, aber höchstens bis zum Vierfachen
  let f=1;const l=G.lvl[i]||0;for(const w of wirkt()){if(w.miete){const[m,...g]=w.miete;if(!g.length||g.includes(t.g))f*=m}if(w.stufe&&t.r&&l>=w.stufe[0]&&l<=w.stufe[1])f*=w.stufe[2];if(w.orte&&LAGE[w.orte[0]].includes(i))f*=w.orte[1]}
  if(G.z?.[i])f*=ZUSTAND[G.z[i].a].m;return Math.round(r*Math.min(4,f)/5)*5}
const tens=x=>Math.round(x/10)*10,pick=a=>a[Math.floor(Math.random()*a.length)];
const cost=i=>GROUPS[TILES[i].g].b||0,baumal=()=>wirkt().reduce((a,w)=>a*(w.bau??1),1),preis=i=>tens(cost(i)*baumal());
const toll=()=>law('vignette')===0?0:ECO.toll,lohn=()=>ECO.pay+wirkt().reduce((a,w)=>a+(w.lohn||0),0),ampel=()=>wirkt().some(w=>w.ampel);
// Bauen: nur mit der ganzen Region und schön gleichmässig
const buildable=(p,gratis)=>mine(p.s).filter(i=>{if(!TILES[i].r)return false;const a=inGroup(TILES[i].g),h=a.filter(j=>G.own[j]===p.s),l=G.lvl[i]||0;
  return l<MAXL&&(gratis||p.cash>=preis(i))&&h.length>=(ECO.full?a.length:2)&&(!ECO.even||h.every(j=>(G.lvl[j]||0)>=l))});
const worth=p=>p.cash+mine(p.s).reduce((a,i)=>a+TILES[i].p+(G.lvl[i]||0)*cost(i),0);
const threat=p=>Math.max(0,...TILES.map((t,i)=>t.p&&G.own[i]!=null&&G.own[i]!==p.s?rent(i):0));
const reserve=p=>Math.min(ECO.pay*2.2,Math.max(ECO.pay*.6,threat(p)*.55));
const gain=i=>{const l=G.lvl[i]||0,r=TILES[i].r;return (r[l+1]-r[l])/cost(i)};
const next=(i,pass)=>i===FORK&&pass?OUT:i===TILES.length-1?JOIN:i===OUT-1?0:i+1;
const prev=i=>i===OUT?FORK:i===0?OUT-1:i-1;
function pathFrom(i,n,pass){const a=[];while(n--)a.push(i=next(i,pass));return a}
// Wer entscheidet wo? auto: Bot (oder Vertretung), here: an diesem Gerät, fern: an einem anderen Gerät
const auto=p=>!!(p.bot||p.away);
const here=p=>!p.bot&&(!on||(on.rolle==='host'?!on.map[p.s]:p.s===on.seat));
const fern=p=>!auto(p)&&on?.rolle==='host'&&!!on.map[p.s];

// ---------- Einstellungen für das Spiel am gleichen Tisch ----------
// Was niemand anfasst, richtet sich danach, wie viele Leute an diesem Gerät spielen
const tisch=(()=>{try{return JSON.parse(lager.get('stutz-tisch'))||{}}catch{return{}}})();
const leute=()=>G&&$('setup').hidden?G.pl.filter(here).length:$('setup').dataset.z==='host'&&on?.lob?on.lob.filter(x=>x.k==='h').length:SEATS.filter((_,i)=>$('k'+i)?.value==='h').length;
const VORGABE={reakt:n=>n>1?'bots':'alle',gemein:n=>n>1,geheim:n=>n>1,wuerfel:()=>false,halt:()=>true,spruch:()=>'selten',flach:()=>false};
const am=k=>tisch[k]??VORGABE[k](leute());
// Gerät liegt flach auf dem Tisch: Die zweite Hälfte der Leute sitzt gegenüber und sieht das Bild umgedreht
function drehe(p){const l=p&&am('flach')?G.pl.filter(here):[],v=l.length>1&&l.indexOf(p)>=Math.ceil(l.length/2);document.documentElement.classList.toggle('kopfstand',v);B.C.kopf=v}

// ---------- Oberfläche ----------
const kopf=p=>{let u='';try{u=B.portrait(p.f,SEATS[p.k].c)}catch{}return `<i class="kopf" style="background-color:${SEATS[p.k].c};background-image:url(${u})"></i>`};
function draw(){cast('G',{...G,bag:0,nei:0});maleSpiel()}
const GILT=[['jahr','Dieses Jahr'],['law','Gesetz'],['ev','Heute'],['koffer','Aus dem Koffer']];
function maleSpiel(){const l=GILT.filter(([k])=>G[k]),n=l.length+(G.hv?1:0)+(G.gen?1:0),e=$('round'),r=G.max?`Runde ${Math.min(G.round,G.max)} von ${G.max}`:`Runde ${G.round}`,z=a=>a.filter(Boolean).join(' | ');
  // Passt nicht alles auf eine Zeile, steht dort nur, wie viel gerade gilt. Ein Tipp zeigt die Einzelheiten
  const lang=z([r,...l.map(([k,t])=>`${t}: ${G[k].n}`),G.hv&&`Helvetia wartet: ${TILES[G.hv.i].n}`,G.gen&&'Genossenschaft',G.pot&&`Gemeindekasse: ${G.pot}`]);
  e.textContent=innerWidth>820&&lang.length<Math.min(92,(innerWidth-360)/7.6)?lang:z([r,G.pot&&`${innerWidth>820?'Gemeindekasse':'Kasse'}: ${G.pot}`,n&&`Was gilt? (${n})`]);e.classList.toggle('mehr',n>0);
  // Ändert sich das Geld, steht der Betrag ein paar Sekunden an der Karte
  const jetzt=performance.now();for(const p of G.pl){const a=geld[p.s],y=plus[p.s];if(a!=null&&a!==p.cash)plus[p.s]={x:(y&&jetzt-y.t<1200?y.x:0)+p.cash-a,t:jetzt};geld[p.s]=p.cash}
  const chip=p=>{const y=plus[p.s],a=y?jetzt-y.t:9e9;return y?.x&&a<4000?`<q class="${y.x>0?'plus':'minus'}" style="animation-delay:-${Math.round(a)}ms">${betrag(y.x)}</q>`:''};
  $('players').innerHTML=G.pl.map(p=>{const l=mine(p.s);return `<button class="pl ${p.s===G.turn?'on':''} ${p.out?'out':''} ${p.off?'off':''}" data-s="${p.s}" aria-pressed="${besitzt===p.s}">${kopf(p)}<b>${esc(p.n)}${on&&here(p)?' <u>du</u>':''}</b><em>${p.out?'pleite':+p.cash}</em>${chip(p)}<small>${p.away?'im Funkloch, Bot spielt':p.off?'im Funkloch':p.wash?'in der Waschküche':l.length?l.length+(l.length>1?' Orte':' Ort')+', Vermögen '+worth(p):FIGS.find(f=>f.m===p.f)?.n||''}</small></button>`}).join('');
  TILES.forEach((t,i)=>{if(!t.p)return;const z=G.z?.[i]?.a||null,k=G.own[i]+'/'+G.lvl[i];if(seen[i]!==k){seen[i]=k;B.setTile(i,G.own[i]==null?null:SEATS[G.pl[G.own[i]].k].c,G.lvl[i])}if(seen['z'+i]!==z){seen['z'+i]=z;B.zustand(i,z)}});
  if(besitzt!=null)maleBesitz()}
let seen={},geld={},plus={};const betrag=x=>`${x<0?'−':'+'}${Math.abs(x)}`;
// ---------- Meldungen ----------
// fakt(): läuft nebenher. Sprechblase bei der Figur, Betrag auf dem Brett, Zeile im Verlauf. Das Spiel wartet nur einen Augenblick
// blatt(): die Neuigkeiten einer Runde auf einem Blatt. halt(): einzelnes, wichtiges Ereignis. Beide bleiben, bis jemand tippt
let verlauf=[],seit={},redezeit=0,blasen={};
const zeile=([h,w])=>w==='r'?`<li class="r">${h}</li>`:`<li>${G?.pl[w]?`<i style="background:${SEATS[G.pl[w].k].c}"></i>`:''}<span>${h}</span></li>`;
function notiz(h,w=null){if(w==='r'&&verlauf[0]?.[1]==='r')verlauf.shift();verlauf.unshift([h,w]);verlauf.length=Math.min(verlauf.length,150);$('log').lastElementChild.innerHTML=verlauf.slice(0,60).map(zeile).join('');if(besitzt==='verlauf')maleVerlauf()}
const log=(h,w=null)=>{cast('log',h,w);notiz(h,w)};
// Sprechblase an der Karte der Figur. Bleibt nach Textlänge stehen, egal wie schnell das Spiel weitergeht
function blase(w,h){const o=$('blasen'),k=$('players').querySelector(`[data-s="${w}"]`);if(!k)return;const eng=innerWidth<821;weg(w);if(eng){const alt=Object.keys(blasen).sort((a,b)=>blasen[a][2]-blasen[b][2]);if(alt.length>1)weg(alt[0])} // auf dem Handy höchstens zwei, die neuste oben
  const e=document.createElement('div');e.className='blase';e.innerHTML=h;const p=$('players');if(eng)e.style.setProperty('--x',Math.round(k.offsetLeft+k.offsetWidth/2)+'px');else e.style.top=p.offsetTop+k.offsetTop+'px';e.onclick=()=>weg(w);o.prepend(e);
  blasen[w]=[e,setTimeout(()=>weg(w),Math.max(2800,lesezeit(h)*1.35)),performance.now()]}
function weg(w){const b=blasen[w];if(b){clearTimeout(b[1]);b[0].remove();delete blasen[w]}}
// Betrag, der bei einem Feld (Zahl) oder einer Figur ({s}) aufsteigt
function marke(o,t,k=''){if(document.hidden)return;const m=document.createElement('div'),t0=performance.now(),d=2000;m.className='marke '+k;m.textContent=t;const los=JSON.stringify(o),hoeher=[...$('marken').children].filter(x=>x.dataset.o===los||Math.abs((B.punkt(JSON.parse(x.dataset.o))||[1e4])[0]-(B.punkt(o)||[0])[0])<80).length*34;m.dataset.o=los;$('marken').append(m);setTimeout(()=>m.remove(),d+300);
  (function f(){const u=(performance.now()-t0)/d,q=B.punkt(o);if(u>=1||!q||!G)return m.remove();m.style.transform=`translate(${Math.round(Math.max(50,Math.min(innerWidth-50,q[0])))}px,${Math.round(Math.max(120,q[1]-hoeher)-(B.calm?20:u*46))}px) translate(-50%,-100%)`;m.style.opacity=u<.75?1:(1-u)*4;requestAnimationFrame(f)})()}
const zeigMarke=(o,t,k)=>{cast('marke',o,t,k);marke(o,t,k)},stutz=(w,x)=>{if(x)zeigMarke({s:w},betrag(x),x>0?'plus':'minus')};
// Sprüche: je nach Einstellung immer, jedes dritte Mal oder nie
const spruch=f=>{const w=am('spruch');if(!f||w==='nie'||w==='selten'&&++redezeit%3)return'';return f()};
const sagt=(p,h)=>{if(h){cast('blase',p.s,h);blase(p.s,h)}},gerede=(p,f)=>sagt(p,spruch(f));
// t: was passiert, ohne Namen («kauft Bern für 550»). f: Spruch dazu, b: fester Text für die Blase, x: Betrag, an: wen es sonst betrifft
function fakt(p,t,{f=null,b='',x=0,ms=600,an=[],stumm=false}={}){if(!stumm)sagt(p,b||spruch(f)||t[0].toUpperCase()+t.slice(1)+'.');log(`${who(p)} ${t}`,p.s);stutz(p.s,x);for(const q of new Set(an))if(!auto(q))(seit[q.s]??=[]).push(`${who(p)} ${t}`);return wait(ms)}
// Zu Beginn des eigenen Zuges: Was ist seither passiert, das mich betrifft?
function rueckblick(p){const l=seit[p.s]||[];seit[p.s]=[];return l.length?`<div class="seit"><small>Seit deinem letzten Zug</small>${l.slice(-4).map(h=>`<span>${h}</span>`).join('')}${l.length>4?`<small>und ${l.length-4} mehr im Verlauf</small>`:''}</div>`:''}
let gezeigt='',liest=false;
function zeig(h,l,ms=0,steht=false){gezeigt=h;liest=ms>0;$('bar').hidden=false;$('bar').className=ms?'lesen':'';$('msg').innerHTML=h;$('opts').innerHTML='';$('uhr').innerHTML=ms&&!steht?`<i style="animation-duration:${Math.round(ms)}ms"></i>`:'';if(l)notiz(h);inset()}
const say=(h,l=false)=>{cast('say',h,l,0);zeig(h,l)};
// Lesezeit nach Textlänge. Ein Klick geht weiter, online erst, wenn alle geklickt haben
const lesezeit=h=>Math.min(8500,Math.max(1700,900+h.replace(/<[^>]+>/g,'').length*44));
let los=null;
// Wichtiges bleibt stehen: nur an einem einzigen Gerät, und nur solange noch jemand davor mitspielt
const wartet=()=>!on&&am('halt')&&G.pl.some(p=>here(p)&&!p.out);
const leser=()=>{if(!on)return['ich'];const l=Object.keys(on.map).filter(s=>on.con[on.map[s]]!=null&&!G.pl[s]?.away&&!G.pl[s]?.out);if(G.pl.some(here)||!l.length)l.push('ich');return l};
function pause(ms){return live(new Promise(ok=>{const ja=new Set(),t=wartet()?0:setTimeout(fin,ms/(B.speed||1));function fin(){clearTimeout(t);if(los===klick)los=null;ok()}function klick(s){ja.add(String(s));if(leser().every(x=>ja.has(x)))fin()}los=klick}))}
function halt(h,l=false,zeit=0){const ms=(zeit||lesezeit(h)*1.25)+600;zug.weg();cast('say',h,l,ms/(B.speed||1));zeig(h,l,ms/(B.speed||1),wartet());return pause(ms)}
// n: Neuigkeiten [Rubrik, Titel, Text], fuss: ein Spruch zum Schluss
async function blatt(n,vorbei,fuss){const h=`<h2>Dorfblatt</h2><small class="datum">Runde ${G.round}</small>${n.map(([k,t,d])=>`<div class="neu"><small>${k}</small><b>${t}</b><p>${d}</p></div>`).join('')}${vorbei.length?`<p class="vorbei">Gilt nicht mehr: ${vorbei.join(', ')}</p>`:''}${fuss?`<p class="fuss">${fuss}</p>`:''}`;
  bell(520,3);cast('card','blatt',h);zeigKarte('blatt',h);if(on)on.card=['blatt',h];await halt(`Das Dorfblatt ist da: Runde ${G.round}.`,false,lesezeit(h)*1.3);cast('cardx');$('card').hidden=true;if(on)on.card=null}
function weiter(){if(!liest)return;liest=false;$('bar').className='';if(on?.rolle==='gast'){NET.send({k:'weiter'});if(G.pl.filter(p=>!p.bot).length>1)$('uhr').innerHTML='<span>Die anderen lesen noch …</span>'}else{los?.('ich');if(los)$('uhr').innerHTML='<span>Die anderen lesen noch …</span>'}}
$('bar').onclick=e=>{if(e.target.isConnected&&!e.target.closest('#opts,#mehr'))weiter()}; // ein eben gedrückter Knopf ist schon weg und darf den nächsten Text nicht wegklicken
addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&liest&&!e.target.closest?.('button:not(#weiter),input,select')){e.preventDefault();weiter()}});
// Antwortknöpfe. Kurze Sperre, damit ein Doppelklick auf «Weiter» nichts Falsches auslöst
function knoepfe(l,cb){const t0=performance.now();$('opts').innerHTML=l.map((t,i)=>`<button class="${i?'':'main'}">${esc(t)}</button>`).join('');inset();
  [...$('opts').children].forEach((b,i)=>b.onclick=()=>{if(performance.now()-t0<260)return;$('opts').innerHTML='';cb(i)});$('opts').firstChild.focus?.({preventScroll:true})}
// Tafel für alle an diesem Gerät. z: Zeilen {n:Name, c:Farbe, o:[[Text, gewählt, gesperrt]]}, f: [Text, gesperrt] für den Knopf am Schluss
function feld(z,f,cb){const t0=performance.now(),d=document.createElement('div');d.className='tafel';
  d.innerHTML=z.map((r,i)=>`<b>${r.c?`<i style="background:${r.c}"></i>`:''}${esc(r.n)}</b><span role="group" aria-label="${esc(r.n)}">${r.o.map((o,j)=>`<button type="button" data-z="${i}" data-o="${j}" ${o[1]!=null?`aria-pressed="${!!o[1]}"`:''} ${o[2]?'disabled':''}>${esc(o[0])}</button>`).join('')}</span>`).join('')+`<button type="button" class="main" data-z="-1" ${f[1]?'disabled':''}>${esc(f[0])}</button>`;
  d.onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()-t0<180)return;cb(+b.dataset.z,+b.dataset.o)};$('opts').replaceChildren(d);inset()}
// Pro Zeile eine Wahl, dann abschliessen. z: [{n,c,o:[[Text,Wert]]}]. Ergibt die gewählten Werte
function tafel(h,z,fertig){say(h,false);return live(new Promise(ok=>{const v=z.map(()=>-1);(function male(){feld(z.map((r,i)=>({...r,o:r.o.map((o,j)=>[o[0],v[i]===j])})),[fertig,v.includes(-1)],(i,j)=>{if(i<0){$('opts').innerHTML='';return ok(v.map((x,k)=>z[k].o[x][1]))}v[i]=j;male()})})()}))}
let askId=0;
const breit=()=>innerWidth>820;
// Entscheid einholen: von Bots per ai(), sonst dort, wo die Person sitzt. o.deed zeigt dazu die Besitzurkunde
function ask(p,h,opts,ai,o={}){if(p.s!=null&&!auto(p)&&here(p))drehe(p);if(auto(p)){if(o.bot)say(o.bot,false);return wait(o.ms||350).then(()=>ai?ai():opts[0][1])}
  const id=++askId,frage={id,s:p.s??-1,h,o:opts.map(x=>x[0]),deed:o.deed??null};cast('ask',frage);
  return live(new Promise(ok=>{const fin=v=>{if(!fern(p))licht();if(on)on.offen=null;cast('unask',id);if(o.deed!=null)$('deed').hidden=true;$('opts').innerHTML='';document.title=TITEL;if(p.s!=null)say(`${who(me())} ist am Zug.`);ok(v)}; // die beantwortete Frage soll nicht stehen bleiben
    if(on?.rolle==='host')on.offen={...frage,frage,fin:i=>fin(opts[i][1]),bot:()=>fin(ai?ai():opts[0][1])};
    zeig(h+(fern(p)?`<small class="eff">Wir warten auf ${who(p)}.</small>`:''),false);
    if(!fern(p)){if(o.deed!=null&&breit())deed(o.deed);knoepfe(opts.map(x=>x[0]),i=>fin(opts[i][1]))}
    else setTimeout(()=>{if(on?.offen?.id===id)knoepfe([`Bot für ${p.n} spielen lassen`],()=>{const q=on?.offen;if(q?.id===id){log(`Ein Bot springt für ${who(p)} ein`,p.s);q.bot()}})},60000)}))}
function deed(i){const t=TILES[i],d=$('deed'),o=G?.own[i],l=G?.lvl[i]||0,g=t.p&&GROUPS[t.g],pale=['#ffcc00','#ffffff','#7fb8d6','#e98a15'].includes(t.c);
  const rows=!t.p?'':'<dl>'+(t.t==='line'?[1,2,3,4].map(n=>[n+(n>1?' Linien':' Linie'),LINE_RENT[n],0]):t.t==='werk'?[1,2].map(n=>[n+(n>1?' Werke':' Werk'),`${ECO.werk[n]} × Würfel`,0]):LVL.map((n,j)=>[n,t.r[j],o!=null&&j===l])).map(([a,b,c])=>`<dt class="${c?'now':''}">Miete ${a}</dt><dd class="${c?'now':''}">${b}</dd>`).join('')+(!t.r?'':`<dt>Ausbau je Stufe</dt><dd>${cost(i)}</dd>`)+'</dl>'+(t.r&&ECO.full?`<p>Bauen darf, wem die ganze Region gehört (${inGroup(t.g).length} Orte).</p>`:'');
  d.innerHTML=`<header style="background:${g?g.c:t.c};color:${pale?'#231314':'#fff'}"><small>${g?g.n:t.s}</small><h2>${t.n}</h2></header><div class="in"><p>${t.f}</p>${rows}${G?.z?.[i]?`<p class="zu">${ZUSTAND[G.z[i].a].n}: ${ZUSTAND[G.z[i].a].d} bis Ende Runde ${+G.z[i].u-1}</p>`:''}${t.p?`<p>${o!=null?'Gehört '+who(G.pl[o]):'Zu haben für <b>'+t.p+' Stutz</b>'}</p>`:''}<button>Schliessen</button></div>`;
  d.hidden=false;d.querySelector('button').onclick=()=>d.hidden=true}
let jt=0;function joke(h){const c=$('card');if(!c.hidden&&!jt)return;clearTimeout(jt);c.className='';c.innerHTML=`<p style="margin:0">${h}</p>`;c.hidden=false;jt=setTimeout(()=>{c.hidden=true;jt=0},lesezeit(h)+800)}
function zeigKarte(art,h){clearTimeout(jt);jt=0;const c=$('card');c.className=art;c.innerHTML=h;c.hidden=false}
$('card').onclick=()=>{if(jt){clearTimeout(jt);jt=0;$('card').hidden=true}else weiter()};
B.pick(u=>{if(u.joke){if(u.joke==='berta')ton(480,2);const l=[JOKES[u.joke],...(WITZE[u.joke]||[])];joke(l[zieh(mund,'w'+u.joke,l.length)])}else if(!document.body.classList.contains('setup')){if(u.sitz!=null)licht(besitzt===u.sitz?null:u.sitz);else deed(u.tile)}});
function inset(){const n=innerWidth<821,s=!$('setup').hidden;const bz=!$('besitz').hidden;if(n)B.setInset(0,s?70:bz?$('besitz').offsetTop+$('besitz').offsetHeight:120,0,s?$('setup').offsetHeight+16:($('bar').offsetHeight||90)+70);else B.setInset(s?430:bz&&innerWidth>1300?330:innerWidth>1100?230:120,20,s?70:bz&&innerWidth<1301?300:innerWidth>1100?120:0,s?10:100)}
addEventListener('resize',inset);
const TITEL=document.title;

// ---------- Brett: Bewegungen laufen überall mit ----------
const zug={hop:(s,a)=>{cast('hop',s,a);return live(B.hop(s,a))},fly:(s,i)=>{cast('fly',s,i);return live(B.fly(s,i))},roll:(s,d)=>{cast('roll',s,d);return live(B.roll(s,d))},cow:i=>{cast('cow',i);return live(B.setCow(i))},weg:()=>{cast('dice');B.hideDice()},
  blick:o=>{cast('blick',o);B.C.ort=o},los:f=>{cast('los',f);return lauf(f)},helvetia:(i,m)=>{cast('helvetia',i,m);return live(B.setHelvetia(i,m))},effekt:(a,i,x)=>{cast('effekt',a,i,x);const k={flut:900,boe:900,lawine:160,riss:140,beben:110,koffer:240}[a];if(k)krach(k,a==='beben'?1.6:1.2);return live(B.effekt(a,i,x))}};

// ---------- Geld ----------
const verdient=(p,x)=>{p.cash+=x;p.ein=(p.ein||0)+x}; // zählt als Einkommen, siehe Genossenschaft
async function pay(p,n,to){ // Notverkauf an die Bank zum halben Preis, bis es reicht
  let sold=[];while(p.cash<n){const l=mine(p.s).sort((a,b)=>TILES[a].p-TILES[b].p),h=l.filter(i=>G.lvl[i]).sort((a,b)=>G.lvl[b]-G.lvl[a])[0];if(!l.length)break;
    if(h!=null){G.lvl[h]--;p.cash+=cost(h)/2;sold.push('Ausbau '+TILES[h].n)}else{const i=l[0];delete G.own[i];delete G.lvl[i];p.cash+=TILES[i].p/2;sold.push(TILES[i].n)}}
  if(sold.length){draw();const x=[...new Set(sold)].join(', ');if(auto(p))await fakt(p,`verkauft aus Not: ${x}`,{f:()=>spr('not',{p,x}),ms:900});else{log(`${who(p)} verkauft aus Not: ${x}`,p.s);await halt(spr('not',{p,x}))}}
  const x=Math.min(p.cash,n);p.cash-=x;if(to)verdient(to,x);
  if(x<n){p.out=true;p.cash=0;p.hand=[];for(const i of mine(p.s)){delete G.own[i];delete G.lvl[i]}bell(200,2);draw();log(`${who(p)} ist pleite`,p.s);await halt(spr('pleite',{p}))}
  draw();return x}
const topf=x=>{if(G.chaos)G.pot+=x}; // Gemeindekasse: Steuern und Gebühren, wer in der Badi landet, bekommt sie
function zahltag(p){p.jahr=1;verdient(p,lohn());bell(760,2);log(`${who(p)} hat Zahltag: <b>+${lohn()}</b>`,p.s);stutz(p.s,lohn());draw()}

// ---------- Züge ----------
async function toWash(p,n=3){p.wash=n;await zug.fly(p.s,WASH);p.pos=WASH;bell(260);draw()}
async function walk(p,path){let stop=false;for(const i of path){await zug.hop(p.s,[i]);p.pos=i;if(i===0)zahltag(p);if(G.chaos&&G.cow===i){stop=true;break}}
  if(stop){bell(480,3);const t=TILES[p.pos].n;await fakt(p,`bleibt wegen Berta in ${t} stecken`,{f:()=>spr('berta',{p,t}),ms:900});moveCow()}}
async function moveCow(i){if(i==null)do i=Math.floor(Math.random()*TILES.length);while(G.pl.some(p=>p.pos===i)||i===G.cow);G.cow=i;await zug.cow(i)}
// Bots: lieber über den Pass, wenn es aussen herum teuer wird
const abkuerzen=(p,x)=>{const m=(a,b)=>{let y=0;for(let i=a;i<b;i++)if(TILES[i].p&&G.own[i]!=null&&G.own[i]!==p.s)y+=rent(i);return y/7};return Math.max(.15,Math.min(.9,.45+(m(FORK+1,JOIN)-m(OUT,TILES.length)-x)/1200))};
async function move(p,n){const weg=pathFrom(p.pos,n-1,false);let pass=false;const x=toll();
  if(n>0&&[p.pos,...weg].includes(FORK))if(ampel()&&n%2)await fakt(p,`würfelt ${n} und muss aussen herum, die Ampel am Pass ist rot`,{ms:800});else{pass=p.cash>=x&&await ask(p,`${who(p)} fährt durch Härkingen. Über die Passstrasse geht es schneller zum Gotthard, ${x?`aber die Vignette kostet ${x} Stutz`:'und die Vignette ist gerade gratis'}.`,[['Aussen herum',false],[x?`Passstrasse (−${x})`:'Passstrasse',true]],()=>Math.random()<abkuerzen(p,x));
    if(pass&&x){p.cash-=x;topf(x);log(`${who(p)} nimmt die Passstrasse für ${x}`,p.s);stutz(p.s,-x);draw()}}
  await walk(p,pathFrom(p.pos,n,pass))}
// Eine Karte vom Stapel. In Chaos und Föhnsturm liegen wilde Karten dabei; was gerade nichts bewirken könnte, wird übersprungen
function nimm(p,post){const c=CHAOS[G.chaos],l=post?WILDE_POST:WILDE_IDEEN,f=c?.karten||1;
  let k=null;if(c&&Math.random()<c.wild)for(let v=0;v<l.length&&!k;v++){const x=karte(post?'wpost':'widee',l);if(!x[1].u||UNTAT[x[1].u][0](p).length)k=x}
  const[txt,e]=k||(post?karte('post',POSTS):karte('idee',IDEAS)),y={...e};for(const g of['m','each','all','per'])if(y[g])y[g]*=f;return[txt,y]}
let anlass=''; // Karte eines Bots, die gleich einen Zwischenfall auslöst
async function card(p,post){const[txt,e]=nimm(p,post);
  const ziel=e.near?(()=>{let i=p.pos;do i=(i+1)%TILES.length;while(TILES[i].g!==e.near);return i})():e.to;
  const fx=e.u?UNFUG[e.u].r:e.m?`${e.m>0?'+':'−'}${Math.abs(e.m)} Stutz`:e.per?`−${e.per} Stutz pro Ausbaustufe`:e.each?(e.each>0?`Alle zahlen dir ${e.each} Stutz.`:`Du zahlst allen ${-e.each} Stutz.`):e.all?`Alle erhalten ${e.all} Stutz.`:ziel!=null?`Weiter nach: ${TILES[ziel].n}`:e.back?`${e.back} Felder zurück.`:e.skip?'Einmal aussetzen.':e.key?'Behalten: öffnet einmal die Waschküche.':'Ab in die Waschküche!';
  const h=`<h2>${post?'Gmeindspost':'Schnapsidee'}</h2><p>${txt}</p><strong>${fx}</strong>`,art=post?'post':'idea';if(!auto(p)){cast('card',art,h);zeigKarte(art,h);if(on)on.card=[art,h];bell(540);await ask(p,`${who(p)} zieht eine Karte.`,[['Isch guet',1]]);cast('cardx');$('card').hidden=true;if(on)on.card=null}
  anlass=auto(p)&&e.u?`<small class="wer">${who(p)} zieht ${post?'Gmeindspost':'eine Schnapsidee'}: ${txt}</small>`:'';
  const rest=alive().filter(q=>q!==p);if(e.u)log(`${who(p)} zieht ${post?'Gmeindspost':'eine Schnapsidee'}: ${txt}`,p.s);
  // Karten der Bots stehen in der Sprechblase und halten nichts auf
  else await fakt(p,`zieht ${post?'Gmeindspost':'eine Schnapsidee'}: ${txt} <b>${fx}</b>`,{b:`<small>${post?'Gmeindspost':'Schnapsidee'}</small>${txt} <b>${fx}</b>`,stumm:!auto(p),ms:auto(p)?900+txt.length*12:0,an:e.each||e.all?rest:[]});
  if(e.kiste)await zug.effekt('kiste',p.s);if(e.m){stutz(p.s,e.m);if(e.m>0)verdient(p,e.m)}if(e.m<0)await pay(p,-e.m);if(e.per)await pay(p,e.per*mine(p.s).reduce((a,i)=>a+(G.lvl[i]||0),0));if(e.all)alive().forEach(q=>verdient(q,e.all));
  if(e.each>0)for(const q of rest)await pay(q,e.each,p);if(e.each<0)for(const q of rest)if(!p.out)await pay(p,-e.each,q);
  if(e.skip)p.skip=1;if(e.key)p.key=(p.key||0)+1;if(e.wash)await toWash(p);draw();if(e.u)return unheil(p,e.u);
  if(ziel!=null){const from=p.pos;await zug.fly(p.s,ziel);p.pos=ziel;if(ziel===0||(ziel<OUT&&from<OUT&&ziel<from))zahltag(p);draw();await land(p)}
  if(e.back){const a=[];let i=p.pos;for(let k=0;k<e.back;k++)a.push(i=prev(i));for(const j of a){await zug.hop(p.s,[j]);p.pos=j}await land(p)}}
async function land(p){if(p.out)return;const i=p.pos,t=TILES[i];
  if(t.p){const o=G.own[i];
    if(o==null){if(p.cash<t.p){await fakt(p,`hat zu wenig Geld für ${t.n}`,{f:()=>spr('knapp',{p,t:t.n,x:t.p})});return gant(i,p)}
      const ok=await ask(p,`${t.n} ist frei. <i>${t.f}</i><small class="eff">${GROUPS[t.g].n}, Miete ${t.r?t.r[0]:rentText(t)}. Dir gehören ${inGroup(t.g).filter(j=>G.own[j]===p.s).length} von ${inGroup(t.g).length} Orten der Region.</small>`,[[`Kaufen für ${t.p}`,true],['Versteigern lassen',false]],()=>p.cash-t.p>=(t.r&&inGroup(t.g).some(j=>G.own[j]===p.s)?.2*ECO.pay:reserve(p)*.6)+Math.random()*.3*ECO.pay,{deed:i});
      if(!ok)return gant(i,p);p.cash-=t.p;G.own[i]=p.s;bell(660,2);draw();return fakt(p,`kauft ${t.n} für ${t.p}`,{f:()=>spr('kauf',{p,t:t.n,x:t.p}),x:-t.p})}
    if(o===p.s){gerede(p,()=>spr('daheim',{p,t:t.n}));return wait(300)}
    const w=G.pl[o];
    const r=rent(i);if(!r){const z=G.z[i];return fakt(p,`zahlt ${who(w)} nichts in ${t.n}${z&&ZUSTAND[z.a].s?': '+ZUSTAND[z.a].n:''}`,{f:()=>z&&ZUSTAND[z.a].s?spr('z'+z.a,{p,w,t:t.n},ZUSTAND[z.a].s):spr('nullmiete',{p,w,t:t.n}),an:[w]})}
    if(p.gut){p.gut--;draw();return fakt(p,`spart mit dem Gutschein <b>${r}</b> Miete in ${t.n}`,{f:()=>`${who(p)} legt den Gutschein auf den Tresen und spart in ${t.n} <b>${r} Stutz</b>. ${who(w)} liest das Kleingedruckte.`,an:[w]})}
    bell(330);stutz(w.s,r);await fakt(p,`zahlt ${who(w)} <b>${r}</b> Miete für ${t.n}`,{f:()=>spr(w.wash?'waschmiete':r>=700?'teuer':'miete',{p,w,t:t.n,x:r})+(Math.random()<.5&&ORTE[t.n]?' '+spr('o'+t.n,{},ORTE[t.n]):''),x:-r,ms:r>=700?1100:700,an:[w,p]});return pay(p,r,w)}
  if(t.t==='idea'||t.t==='post')return card(p,t.t==='post');
  if(t.t==='tax'){bell(260);await fakt(p,`zahlt <b>${t.a}</b> ${t.a<400?'für die Serafe':'Steuern'}`,{f:()=>spr(t.a<400?'serafe':'steuer',{p,x:t.a}),x:-t.a});return topf(await pay(p,t.a))}
  if(t.t==='free'){if(G.pot){const x=G.pot;G.pot=0;verdient(p,x);bell(700,4);draw();return fakt(p,`findet in der Badi die Gemeindekasse: <b>+${x}</b>`,{b:`${who(p)} findet in der Badi unter dem Tüechli die Gemeindekasse: <b>${x} Stutz</b>! Der Bademeister pfeift anerkennend.`,x,ms:1200})}return gerede(p,()=>spr('badi',{p}))}
  if(t.t==='jam'){p.skip=1;return fakt(p,'steht im Gotthard-Stau und setzt einmal aus',{f:()=>spr('jam',{p})})}
  if(t.t==='go'){await fakt(p,'muss in die Waschküche',{f:()=>spr('go',{p})});return toWash(p)}
  return gerede(p,()=>spr(t.t==='pay'?'zahltag':t.t==='wash'?'besuch':'gabel',{p}))}

// ---------- Was ist ein Ort wem wert? ----------
function groupVal(g,s,own){const a=inGroup(g),h=a.filter(i=>own[i]===s),n=h.length;if(!n)return 0;
  return h.reduce((x,i)=>x+TILES[i].p,0)*(g==='linie'?[0,1,1.15,1.35,1.6][n]:g==='werk'?[0,1,1.35][n]:n===a.length?1.9:n>1?1.25:1)}
const extra=(i,s)=>groupVal(TILES[i].g,s,{...G.own,[i]:s})-groupVal(TILES[i].g,s,G.own);

// ---------- Gant: offene Versteigerung, reihum ----------
async function gant(i,first){const t=TILES[i],st=Math.max(10,Math.round(t.p/200)*10),min=Math.max(20,tens(t.p*.3)),n=G.pl.length;
  const q=G.pl.map((_,k)=>G.pl[(first.s+k)%n]).filter(p=>!p.out),inn=new Set(q),said={},lim={};
  const limit=p=>{const steal=Math.max(0,...q.filter(r=>r!==p).map(r=>extra(i,r.s)-t.p));return lim[p.s]??=Math.min(p.cash-reserve(p)*.45,t.p*2.2,(extra(i,p.s)+steal*.25)*(.78+Math.random()*.3))};
  let hi=null,bid=0;const human=()=>[...inn].some(p=>!auto(p));
  const html=x=>`<b>Gant: ${t.n}</b> <small>${GROUPS[t.g].n}, Ladenpreis ${t.p}</small><div class="gant">${q.map(p=>`<span class="${p===hi?'hi':inn.has(p)?'':'weg'}"><i style="background:${SEATS[p.k].c}"></i>${esc(p.n)} <b>${inn.has(p)?said[p.s]||'…':'raus'}</b></span>`).join('')}</div>${x}`;
  bell(300,3);log(`Gant für ${t.n}`);say(html(''));await wait(700);
  const hier=q.filter(here),saal=am('gemein')&&hier.length>1&&!q.some(fern);
  // Am gleichen Tisch: Alle bieten auf demselben Bild, wer zuerst tippt. Bots bieten dazwischen
  if(saal){if(breit())deed(i);for(;;){const m=hi?bid+st:min;for(const p of[...inn])if(p!==hi&&(p.cash<m||auto(p)&&limit(p)<m))inn.delete(p);
      const bots=[...inn].filter(p=>auto(p)&&p!==hi),da=[...inn].filter(p=>!auto(p));
      if(bots.length&&(hi&&!auto(hi)||!da.length)){const p=pick(bots);say(html(''));await wait(da.length?700:320);hi=p;bid=said[p.s]=Math.max(m,Math.min(m+st*Math.floor(Math.random()*4),tens(limit(p)-4),p.cash));bell(420);continue}
      if(!da.some(p=>p!==hi)){if(bots.length)continue;break}
      say(html(`<small>Bieten darf, wer zuerst tippt.</small>`));
      const c=await live(new Promise(ok=>feld(da.map(p=>({n:`${p.n} (${p.cash})`,c:SEATS[p.k].c,o:[m,m+st*2,m+st*6].map(x=>[x,null,p===hi||x>p.cash])})),[bots.length?hi?'Niemand sonst am Tisch':'Niemand am Tisch bietet':hi?`Zuschlag an ${hi.n} für ${bid}`:'Niemand bietet'],(z,o)=>ok(z<0?null:[da[z],[m,m+st*2,m+st*6][o]]))));
      $('opts').innerHTML='';if(c){hi=c[0];bid=said[hi.s]=c[1];bell(440)}else da.forEach(p=>p!==hi&&inn.delete(p))}
    $('deed').hidden=true}
  else   for(let k=0;inn.size&&!(inn.size===1&&hi);k++){const p=q[k%q.length];if(!inn.has(p)||p===hi)continue;
    const m=hi?bid+st:min;if(p.cash<m){inn.delete(p);continue}
    const own=inGroup(t.g).filter(j=>G.own[j]===p.s).length,o=[...new Set([m,m+st*2,m+st*6])].filter(x=>x<=p.cash);
    const c=await ask(p,html(`${who(p)}, was bietest du? <small>Du hast ${p.cash} Stutz und ${own} von ${inGroup(t.g).length} Orten der Region.</small>`),[...o.map(x=>[`${x} bieten`,x]),['Passen',0]],
      ()=>{const l=limit(p);return m>l?0:Math.min(m+st*Math.floor(Math.random()*Math.min(5,(l-m)/st/2+1)),tens(l-4))||0},{ms:human()?750:320,bot:html(''),deed:i});
    if(c>=m){hi=p;bid=said[p.s]=c;bell(420+k*12)}else inn.delete(p)}
  if(hi){hi.cash-=bid;G.own[i]=hi.s;bell(240,3);draw();say(html(`${who(hi)} ersteigert ${t.n} für <b>${bid}</b>.`));return fakt(hi,`ersteigert ${t.n} für <b>${bid}</b>`,{f:()=>spr('zuschlag',{p:hi,t:t.n,x:bid})+(bid<t.p*.7?spr('billig',{p:first}):bid>t.p*1.4?spr('liebe',{p:hi}):'.'),x:-bid,ms:1000})}
  log(`Niemand will ${t.n}`);say(html(`Niemand will ${t.n}.`));return wait(900)}

// ---------- Kuhhandel ----------
// d: {from,to,give:[Felder von from],get:[Felder von to],cash: from zahlt an to (negativ: umgekehrt)}
const tradable=i=>inGroup(TILES[i].g).every(j=>!G.lvl[j]); // Regionen mit Häusern bleiben, wo sie sind
const goods=s=>mine(s).filter(tradable);
const canDeal=()=>alive().length>1&&alive().some(q=>goods(q.s).length);
const volume=d=>[...d.give,...d.get].reduce((a,i)=>a+TILES[i].p,0);
function gains(d){const own={...G.own};d.give.forEach(i=>own[i]=d.to);d.get.forEach(i=>own[i]=d.from);const gs=[...new Set([...d.give,...d.get].map(i=>TILES[i].g))];
  return [d.from,d.to].map(s=>gs.reduce((a,g)=>a+groupVal(g,s,own)-groupVal(g,s,G.own),0))}
// Betrag, ab dem d.to einschlägt: eigener Nutzen plus ein Anteil am Gewinn der Gegenseite
function need(d){const [a,b]=gains(d),m=20+volume(d)*.05,c=(m+.35*Math.max(0,a)-b)/1.35;return Math.ceil((a>0&&a-c>0?c:m-b)/10)*10}
const listing=(l,c)=>[...l.map(i=>`<b>${TILES[i].n}</b>`),...(c>0?[`<b>${c} Stutz</b>`]:[])].join(' und ')||'nichts';
const dealText=d=>`${who(G.pl[d.from])} gibt ${listing(d.give,d.cash)} und bekommt ${listing(d.get,-d.cash)}`;
function effect(d){const own={...G.own};d.give.forEach(i=>own[i]=d.to);d.get.forEach(i=>own[i]=d.from);
  return [[d.from,d.get],[d.to,d.give]].flatMap(([s,l])=>[...new Set(l.map(i=>TILES[i].g))].map(g=>{const a=inGroup(g),n=a.filter(i=>own[i]===s).length;return `${esc(G.pl[s].n)}: ${GROUPS[g].n} ${n===a.length?'komplett!':`${n} von ${a.length}`}`})).join(' · ')}
function tausche(d){const a=G.pl[d.from],b=G.pl[d.to];d.give.forEach(i=>G.own[i]=b.s);d.get.forEach(i=>G.own[i]=a.s);a.cash-=d.cash;b.cash+=d.cash;letzter=d;bell(560,3);draw()}
let letzter=null;// Ein Handel betrifft beide: Blase, Verlauf und etwas Zeit zum Hinschauen
const handelt=async d=>{const a=G.pl[d.from],b=G.pl[d.to],t=dealText(d);log(`Kuhhandel: ${t}`,d.from);sagt(a,`<small>Kuhhandel</small>${t}.`);if(!auto(b)&&auto(a))(seit[b.s]??=[]).push(t);if(d.cash){stutz(a.s,-d.cash);stutz(b.s,d.cash)}for(const[l,w]of[[d.give,b],[d.get,a]])for(const i of l)zeigMarke(i,w.n);return wait(1300)};
const doDeal=d=>{tausche(d);return handelt(d)};
const fits=d=>G.pl[d.from].cash>=d.cash&&G.pl[d.to].cash>=-d.cash;
// Angebote kommen online von aussen: alles nachprüfen
function gueltig(p,d){const q=G.pl[d?.to],ok=(l,s)=>Array.isArray(l)&&new Set(l).size===l.length&&l.every(i=>Number.isInteger(i)&&TILES[i]?.p&&G.own[i]===s&&tradable(i));return !!q&&d.from===p.s&&q!==p&&!q.out&&Number.isInteger(d.cash)&&ok(d.give,p.s)&&ok(d.get,q.s)}
let tries={};
// Bots suchen selber nach Geschäften, die beiden Seiten etwas bringen
async function botDeal(p){if(Math.random()<.45||!canDeal())return;G.nei??={};let best=null,top=0;
  for(const q of alive()){if(q===p||(!auto(q)&&G.round<Math.max(G.nei['von'+p.s]||0,G.nei['an'+q.s]||0)))continue;
    for(const j of[null,...goods(q.s)])for(const k of[null,...goods(p.s)]){if(j==null&&k==null||j!=null&&k!=null&&TILES[j].g===TILES[k].g)continue;
      const d={from:p.s,to:q.s,give:k==null?[]:[k],get:j==null?[]:[j],cash:0},[a]=gains(d),v=volume(d),lo=need(d),hi=a-v*.08;if(lo>hi)continue;
      // Den Gewinn teilen: Mitte zwischen beiden Schmerzgrenzen, soweit das Bargeld reicht
      const c=Math.min(p.cash-reserve(p)*.6,Math.max(-q.cash+(auto(q)?reserve(q)*.6:0),(lo+hi)/2));d.cash=Math.floor(c/10)*10;
      if(!auto(q)&&G.round<(G.nei[p.s+':'+k+':'+j]||0))continue;
      if(d.cash<lo||d.cash>hi||!fits(d))continue;
      const g=hi-d.cash;if(g>top){top=g;best=d}}}
  if(!best)return;const d=best,q=G.pl[d.to];
  if(auto(q))return doDeal(d);
  G.nei['von'+p.s]=G.round+4;G.nei['an'+q.s]=G.round+2; // Menschen nicht dauernd belästigen
  bell(520,2);
  const c=await ask(q,`${who(q)}, ${who(p)} schlägt dir einen Kuhhandel vor. ${dealText(d)}.<small class="eff">${effect(d)}</small>`,[['Abgemacht',1],['Gegenangebot',2],['Nei, merci',0]],()=>0);
  if(c===1)return doDeal(d);
  if(c===2&&await handel(q,{from:q.s,to:p.s,give:d.get,get:d.give,cash:-d.cash}))return;
  G.nei[p.s+':'+(d.give[0]??null)+':'+(d.get[0]??null)]=G.round+9;sagt(p,spruch(()=>spr('korb',{p})));return wait(300)}
// Angebot von p beantworten. Läuft immer dort, wo das Spiel geführt wird. Ergibt {ok} oder {a:Antwort, mehr:Betrag}
async function offer(p,d){if(!gueltig(p,d))return{a:'«Das geht so nicht.»'};const q=G.pl[d.to];
  if(!d.give.length&&!d.get.length)return{a:'«Das ist kein Handel, das ist Smalltalk.»'};
  if(!fits(d))return{a:'«Und womit willst du das zahlen?»'};
  if(handschlag(p,q)){tausche(d);return{ok:1}}
  if(!auto(q)){const y=await ask(q,`${who(q)}, einverstanden? ${dealText(d)}.<small class="eff">${effect(d)}</small>`,[['Abgemacht',1],['Nei, merci',0]],()=>0);if(!y||!gueltig(p,d)||!fits(d))return{a:'«Nei, merci.»'};tausche(d);return{ok:1}}
  if((tries[q.s]||0)>=3)return{a:SATT};
  const c=need(d);if(d.cash>=c){tausche(d);return{ok:1}}
  tries[q.s]=(tries[q.s]||0)+1;if(tries[q.s]>=3)return{a:SATT};
  const mehr=Math.ceil((c-d.cash)*1.08/10)*10;
  return fits({...d,cash:d.cash+mehr})?{a:spr('mehr',{x:mehr}),mehr}:{a:spr('nein')}}
// Sitzen beide am selben Gerät, gilt der Handschlag ohne Rückfrage
const handschlag=(p,q)=>am('gemein')&&!auto(p)&&!auto(q)&&here(p)&&here(q);
async function handel(p,pre){const ok=await verhandeln(p,pre);if(ok&&letzter)await handelt(letzter);return ok}
function verhandeln(p,pre){if(!fern(p))return dialog(p,pre,d=>offer(p,d));
  say(`${who(p)} verhandelt …`);return live(new Promise(ok=>{on.dlg={s:p.s,pre,ok:v=>{if(on)on.dlg=null;NET.send({k:'handelx',a:[]},on?.con[on.map[p.s]]);ok(v)}};NET.send({k:'handel',a:[pre]},on.con[on.map[p.s]])}))}
// Dialog für Menschen. sende(d) liefert die Antwort. Ergibt true, wenn gehandelt wurde
let schliess=null;
function dialog(p,pre,sende){const el=$('handel'),others=alive().filter(x=>x!==p);let q=pre?G.pl[pre.to]:others.find(x=>goods(x.s).length)||others[0],more=0,busy=false;$('bar').hidden=true;drehe(p);licht();
  return live(new Promise(ok=>{
    const end=schliess=v=>{schliess=null;el.hidden=true;$('bar').hidden=false;ok(v)};
    const num=k=>{const x=el.querySelector('#'+k),w=k==='h-a'?p:q;return Math.max(0,Math.min(w.cash,Math.round(+x.value||0)))};
    const deal=()=>({from:p.s,to:q.s,give:[...el.querySelectorAll('[name=give]:checked')].map(x=>+x.value),get:[...el.querySelectorAll('[name=get]:checked')].map(x=>+x.value),cash:num('h-a')-num('h-b')});
    const answer=(h,m=0)=>{more=m;el.querySelector('.ans').innerHTML=h?`${who(q)}: ${esc(h)}${m?` <button type="button" data-x="mehr">Gut, ${+m} mehr</button>`:''}`:''};
    const hint=()=>{el.querySelector('.eff').innerHTML=effect(deal())||'Wähle Orte und lege Stutz dazu.';answer('')};
    const col=(s,name,title,id,sel,cash)=>`<fieldset><legend>${title}</legend><div class="orte">${mine(s).sort((a,b)=>TILES[a].p-TILES[b].p).map(i=>{const x=tradable(i);return `<label class="${x?'':'zu'}"><input type="checkbox" name="${name}" value="${i}" ${sel.includes(i)?'checked':''} ${x?'':'disabled'}><i style="background:${GROUPS[TILES[i].g].c}"></i><span>${TILES[i].n}<small>${x?TILES[i].p:'Region bebaut'}</small></span></label>`}).join('')||'<p>Noch keine Orte.</p>'}</div>
      <div class="stutz"><label for="${id}">Stutz dazu <small>(hat ${+G.pl[s].cash})</small></label><button type="button" data-n="${id}" data-d="-50" aria-label="50 weniger">−</button><input id="${id}" type="number" inputmode="numeric" min="0" max="${+G.pl[s].cash}" step="10" value="${+cash}"><button type="button" data-n="${id}" data-d="50" aria-label="50 mehr">+</button></div></fieldset>`;
    const paint=o=>{el.innerHTML=`<h2>Kuhhandel</h2><p class="unter">Alles ist verhandelbar. Ausser Berta.</p>${others.length>1&&!pre?`<div class="mit" role="group" aria-label="Mit wem?">${others.map(x=>`<button type="button" data-q="${x.s}" aria-pressed="${x===q}"><i style="background:${SEATS[x.k].c}"></i>${esc(x.n)}</button>`).join('')}</div>`:''}
      <div class="zwei">${col(p.s,'give',`${esc(p.n)} gibt`,'h-a',o?.give||[],Math.max(0,o?.cash||0))}${col(q.s,'get',`${esc(q.n)} gibt`,'h-b',o?.get||[],Math.max(0,-(o?.cash||0)))}</div>
      <p class="eff"></p><p class="ans" aria-live="polite"></p><div class="row"><button type="button" class="main" data-x="ok">${on?.rolle!=='gast'&&handschlag(p,q)?'Handschlag!':'Anbieten'}</button><button type="button" data-x="no">Abbrechen</button></div>`;el.hidden=false;hint()};
    el.oninput=hint;el.onchange=e=>{if(e.target.type==='number')e.target.value=num(e.target.id)};
    el.onclick=async e=>{const b=e.target.closest('button');if(!b||busy)return;
      if(b.dataset.q){q=G.pl[+b.dataset.q];const d=deal();return paint({give:d.give,cash:Math.max(0,d.cash)})}
      if(b.dataset.n){const x=el.querySelector('#'+b.dataset.n);x.value=Math.max(0,(+x.value||0)+ +b.dataset.d);x.value=num(x.id);return hint()}
      if(b.dataset.x==='no')return end(false);
      const d=deal();if(b.dataset.x==='mehr')d.cash+=more;
      busy=true;if(!auto(q)){el.hidden=true;$('bar').hidden=false}const r=await live(sende(d));busy=false;if(schliess!==end)return;drehe(p);
      if(r.ok)return end(true);$('bar').hidden=true;el.hidden=false;answer(r.a,r.mehr)};
    el.onkeydown=e=>{if(e.key==='Escape')end(false)};paint(pre);el.tabIndex=-1;el.scrollTop=0;el.focus({preventScroll:true})}))}

async function build(p){const neu={};let summe=0;
  // Bots bauen in einem Rutsch und melden sich einmal
  const fertig=()=>{const l=Object.keys(neu);if(!l.length)return;const t=l.map(i=>`${TILES[i].n} (${LVL[neu[i]]})`).join(', ');return fakt(p,`baut aus: ${t}`,{f:l.length===1?()=>spr('bau',{p,t:TILES[l[0]].n,x:LVL[neu[l[0]]]}):null,x:-summe,ms:700})};
  for(;;){const l=buildable(p);if(!l.length)return fertig();
  const c=await ask(p,'Was wird ausgebaut?',[...l.slice(0,6).map(i=>[`${TILES[i].n}: ${LVL[(G.lvl[i]||0)+1]} (${preis(i)})`,i]),['Fertig',-1]],()=>{const o=l.filter(i=>p.cash-preis(i)>=reserve(p)).sort((a,b)=>gain(b)-gain(a));return o.length&&baumal()<=1.2?o[0]:-1});
  if(c<0)return fertig();p.cash-=preis(c);G.lvl[c]=(G.lvl[c]||0)+1;zug.effekt('bau',c);bell(700);draw();if(auto(p)){neu[c]=G.lvl[c];summe+=preis(c);await wait(150)}else await fakt(p,`baut in ${TILES[c].n}: ${LVL[G.lvl[c]]}`,{f:()=>spr('bau',{p,t:TILES[c].n,x:LVL[G.lvl[c]]}),x:-preis(c),ms:500})}}

// ---------- Streiche: Handkarten im Chaos ----------
function streich(p){const c=CHAOS[G.chaos];if(!c||p.hand.length>=c.max)return false;p.hand.push(Object.keys(STREICHE)[zieh(G.bag??={},'streich',Object.keys(STREICHE).length)]);return true}
const opfer=(p,id)=>alive().filter(q=>q!==p&&(id==='wasch'?!q.wash:id==='znueni'?!q.skip&&!q.wash:id==='einsprache'?mine(q.s).some(i=>G.lvl[i]):id==='tausch'?q.pos!==p.pos&&!q.wash&&!p.wash:id==='pfiff'?!q.wash:true));
const spielbar=(p,id)=>STREICHE[id].ziel?opfer(p,id).length>0:id==='schwarzbau'?buildable(p,1).length>0:id==='tunnel'?!p.wash:id==='gutschein'?!p.gut:id==='espresso'?!p.nochmal:true;
const warumNicht=id=>({schwarzbau:'Du kannst gerade nirgends bauen.',tunnel:'Geht nicht aus der Waschküche.',gutschein:'Du hast schon einen.',espresso:'Einer pro Zug reicht.',einsprache:'Sonst hat noch niemand gebaut.'})[id]||'Passt gerade bei niemandem.';
// Was auf dem Knopf steht: spielbare Streiche, und wenn nicht alle passen, auch wie viele auf der Hand sind
const zahlStreiche=p=>{const n=p.hand.filter(id=>spielbar(p,id)).length;return n===p.hand.length?n:`${n} von ${p.hand.length}`};
async function streiche(p){if(!auto(p)&&here(p)&&am('geheim')&&leute()>1&&!await ask(p,`Nur für ${who(p)}: Alle anderen schauen kurz aus dem Fenster.`,[['Streiche aufdecken',1],['Lieber nicht',0]]))return;
  const alle=[...new Set(p.hand)],l=alle.filter(id=>spielbar(p,id)),zu=alle.filter(id=>!l.includes(id)),mal=id=>{const n=p.hand.filter(x=>x===id).length;return n>1?` (${n}×)`:''},max=CHAOS[G.chaos]?.max||0;if(auto(p)&&!l.length)return;
  const id=await ask(p,`${l.length?'Welcher Streich darf es sein?':'Gerade passt keiner deiner Streiche.'}<div class="hand">${[...l,...zu].map(k=>`<span${l.includes(k)?'':' class="zu"'}><b>${STREICHE[k].n}${mal(k)}</b> ${STREICHE[k].d}${l.includes(k)?'':` <i>${warumNicht(k)}</i>`}</span>`).join('')}</div>${p.hand.length>=max?`<small class="eff">Deine Hand ist voll (${p.hand.length}). Neue Streiche gibt es erst wieder, wenn du einen spielst.</small>`:''}`,[...l.map(k=>[STREICHE[k].n+mal(k),k]),['Lieber nicht',null]],()=>pick(l));if(!id)return;
  let q=null;const S=STREICHE[id];
  if(S.ziel){const o=opfer(p,id);q=o.length===1&&auto(p)?o[0]:await ask(p,`${S.n}: Wen trifft es?`,[...o.map(x=>[x.n,x]),['Niemanden',null]],()=>[...o].sort((a,b)=>worth(b)-worth(a))[Math.random()<.35?0:Math.floor(Math.random()*o.length)]);if(!q)return}
  p.hand.splice(p.hand.indexOf(id),1);bell(620,3);let t='';
  if(id==='einsprache'){const i=haus(q)[0];zug.blick(i);await zug.effekt('riss',i);G.lvl[i]--;q.cash+=cost(i)/2;t=TILES[i].n}
  if(id==='schwarzbau'){const o=buildable(p,1),i=o.sort((a,b)=>gain(b)-gain(a))[0];zug.blick(i);await zug.effekt('bau',i);G.lvl[i]=(G.lvl[i]||0)+1;t=TILES[i].n}
  if(id==='znueni')q.skip=1;if(id==='gutschein')p.gut=1;if(id==='espresso')p.nochmal=1;draw();
  if(q)zeigMarke({s:q.s},S.n);await fakt(p,`spielt «${S.n}»${q?` gegen ${who(q)}`:''}`,{b:am('spruch')==='nie'?'':spr('s'+id,{p,q,t},S.s),ms:1200,an:q?[q]:[]});zug.blick(null);
  if(id==='kollekte')await pay(q,S.x,p);
  if(id==='pfiff'){let i=q.pos;const k=2+Math.floor(Math.random()*5);for(let j=0;j<k;j++)i=next(i,false);await moveCow(i)}
  if(id==='wasch')await toWash(q,2);
  if(id==='tunnel'){await zug.fly(p.s,0);p.pos=0;zahltag(p)}
  if(id==='tausch'){const a=p.pos,b=q.pos;await Promise.all([zug.fly(p.s,b),zug.fly(q.s,a)]);p.pos=b;q.pos=a}
  draw()}

// ---------- Ein Zug ----------
async function throwDice(p){const d=!auto(p)&&here(p)&&am('wuerfel')?await tafel(`${who(p)}, was zeigen die Würfel auf dem Tisch?`,[1,2].map(n=>({n:`${n}. Würfel`,o:[1,2,3,4,5,6].map(x=>[x,x])})),'Ziehen'):[1,2].map(()=>1+Math.floor(Math.random()*6));say(`${who(p)} ist am Zug.`);await zug.roll(p.s,d);bell(420);return d}
// Miete kommt auch in der Waschküche an. Ist fast alles verkauft und das Brett teuer, bleiben Bots gern noch etwas sitzen
const warmBleiben=p=>TILES.filter((t,i)=>t.p&&G.own[i]==null).length<5&&threat(p)>p.cash*.3;
async function turn(p){B.C.fs=p.s;cast('fs',p.s);tries={};const seither=rueckblick(p);if(auto(p)||!here(p))say(`${who(p)} ist am Zug.`);
  if(auto(p)){await botDeal(p);if(p.hand.length&&Math.random()<(G.chaos>1?.6:.4))await streiche(p);if(p.out||alive().length<2)return}
  if(p.skip){p.skip=0;return fakt(p,'setzt einmal aus',{f:()=>spr('aus',{p}),ms:800,an:[p]})}
  const mehr=(...o)=>[...o,...(buildable(p).length?[['Ausbauen',2]]:[]),...(canDeal()?[['Handeln',3]]:[]),...(p.hand.length?[[`Streich spielen (${zahlStreiche(p)})`,4]]:[])],tu=c=>c===2?build(p):c===3?handel(p):streiche(p);
  let doubles=0;
  for(;;){
    let d;
    if(p.wash){let c;for(;;){const can=p.cash>=WASHFEE;c=await ask(p,`${who(p)} sitzt in der Waschküche. Ein Pasch öffnet die Tür, der Schlüssel kostet ${WASHFEE} Stutz.${seither}`,mehr(['Auf Pasch würfeln',0],...(p.key?[['Eigenen Schlüssel brauchen',5]]:[]),...(can?[[`Schlüssel kaufen (−${WASHFEE})`,1]]:[])),()=>warmBleiben(p)?0:p.key?5:can&&p.cash>ECO.start*.2?1:0);if(c<2||c===5)break;await tu(c);if(p.out||alive().length<2)return}
      if(c===5){p.key--;p.wash=0;draw()}if(c===1){p.cash-=WASHFEE;topf(WASHFEE);p.wash=0;draw()}
      d=await throwDice(p);
      if(p.wash){if(d[0]===d[1]){p.wash=0;await fakt(p,'kommt mit einem Pasch aus der Waschküche',{f:()=>spr('waschpasch',{p})})}
        else if(--p.wash){await fakt(p,'bleibt in der Waschküche',{f:()=>spr('waschbleib',{p}),ms:800});zug.weg();return}
        else await fakt(p,'darf aus der Waschküche',{f:()=>spr('waschraus',{p})})}
      doubles=9;draw()
    }else{
      if(auto(p))await wait(200);else for(;;){const c=await ask(p,`${who(p)} ist dran${doubles?' und darf nach dem Pasch nochmals':''}.${doubles?'':seither}`,mehr(['Würfeln',1]));if(c===1)break;await tu(c);if(p.out||alive().length<2)return;if(!doubles)store.set(G)}
      d=await throwDice(p)}
    if(doubles<9&&d[0]===d[1]&&++doubles===3){await fakt(p,'würfelt den dritten Pasch und muss in die Waschküche',{f:()=>spr('dreipasch',{p}),ms:900});zug.weg();return toWash(p)}
    const zwei=d[0]===d[1]&&doubles<9,t30=law('t30'),n=G.dice=t30?Math.max(...d):d[0]+d[1];if(t30)zeigMarke({s:p.s},`Es zählt nur die ${n}`);if(zwei)gerede(p,()=>spr('pasch',{p,x:`${d[0]} und ${d[1]}`}));
    if(zwei&&G.chaos){log(streich(p)?`${who(p)} bekommt für den Pasch einen Streich`:`Kein Streich für den Pasch: ${who(p)} hat die Hand voll`,p.s);draw()}
    await wait(550);zug.weg();
    await move(p,n);await land(p);if(G.hv&&p.pos===G.hv.i&&!p.out&&!p.wash&&alive().length>1)await beiHelvetia(p);
    if(p.out||p.wash||p.skip||doubles===9||d[0]!==d[1]||alive().length<2)break}
  if(!p.out&&!p.wash&&alive().length>1&&buildable(p).length){if(auto(p))await build(p);else for(;;){const c=await ask(p,'Noch etwas, bevor du abgibst?',mehr(['Zug beenden',0]));if(!c)break;await tu(c);if(p.out||alive().length<2)return}}
  if(p.nochmal&&!p.out&&!p.wash&&!p.skip&&alive().length>1){p.nochmal=0;await fakt(p,'ist dank Espresso gleich nochmals dran');return turn(p)}}

// ---------- Rundenwechsel ----------
async function vote(){const v=karte('gesetz',VOTES);let yes=0,no=0;bell(500,2);
  const hier=am('gemein')?alive().filter(here):[],hand=new Map();
  if(hier.length>1)(await tafel(`Abstimmungssonntag! <b>${v.n}</b>: ${v.d} Wer ist dafür?`,hier.map(p=>({n:p.n,c:SEATS[p.k].c,o:[['Ja',1],['Nein',0]]})),'Auszählen')).forEach((y,i)=>hand.set(hier[i],y));
  for(const p of alive()){const y=hand.has(p)?hand.get(p):auto(p)?Math.random()<.55:await ask(p,`Abstimmungssonntag! <b>${v.n}</b>: ${v.d} Was stimmt ${who(p)}?`,[['Ja',1],['Nein',0]],()=>Math.random()<.55?1:0);y?yes++:no++}
  if(yes>no)G.law={...v,until:G.round+3};bell(500,3);draw();
  log(`Abstimmung: ${v.n} ${yes>no?'angenommen':'abgelehnt'}, ${yes} zu ${no}`);
  return['Abstimmung',`${v.n}: ${yes>no?'ja':'nein'}, ${yes} zu ${no}`,yes>no?`${v.d} Gilt drei Runden.`:yes===no?'Das Ständemehr war dagegen.':'Es bleibt alles, wie es immer war.']}
async function ereignis(){const e=sanft('ereignis',EVENTS,'ev'),n=CHAOS[G.chaos].dauer;bell(560,2);
  log(`${e.n}: ${e.d}`);if(!e.jetzt){G.ev={...e,until:G.round+n};draw();return[n>1?'Diese und nächste Runde':'Diese Runde',e.n,e.d]}
  if(e.jetzt==='geld'){if(e.x>0)alive().forEach(p=>verdient(p,e.x));else for(const p of alive())topf(await pay(p,-e.x))}
  if(e.jetzt==='zuegeln'){zug.blick(-1);const l=alive().filter(p=>!p.wash),z=l.map(p=>p.pos);if(l.length>1){await Promise.all(l.map((p,i)=>zug.fly(p.s,z[(i+1)%l.length])));l.forEach((p,i)=>p.pos=z[(i+1)%l.length])}zug.blick(null)}
  draw();return['Heute',e.n,e.d]}
// Zwischenfälle von wilden Karten: [Was könnte es treffen? (leer: Karte wird nicht gezogen), Ausführung]
// Alle Möglichkeiten haben die gleiche Chance. Wer vorne oder hinten liegt, spielt keine Rolle
const haus=p=>mine(p.s).filter(i=>G.lvl[i]).sort((a,b)=>G.lvl[b]-G.lvl[a]||TILES[b].p-TILES[a].p);
const gebaut=()=>TILES.map((_,i)=>i).filter(i=>G.lvl[i]>0&&G.own[i]!=null),offen=l=>l.filter(i=>G.own[i]!=null&&!G.z[i]);
const neben=i=>TILES.map((_,j)=>j).filter(j=>[next(i,false),next(i,true)].includes(j)||[next(j,false),next(j,true)].includes(i)),umkreis=i=>[...new Set([i,...neben(i),...neben(i).flatMap(neben)])];
const ort=i=>`<b>${TILES[i].n}</b> (${who(G.pl[G.own[i]])})`;
// Das Los läuft sichtbar über die möglichen Orte. l: Liste von Feldgruppen, ergibt die gezogene
async function ziehung(l){const z=pick(l),f=[];if(l.length>1)for(let k=0;k<8;k++)f.push(pick(l.filter(x=>x!==f.at(-1))));if(f.at(-1)===z)f.pop();f.push(z);if(f.length>1)say('Das Los entscheidet …');await zug.los(f);return z}
async function lauf(f){licht();B.C.ort=-1;const n=f.length-1;for(let k=B.calm?n:0;k<=n;k++){B.leuchte(f[k],k<n?'#ffffff':'#ffcc00');bell(k<n?440+k*20:880);await wait(k<n?90+k*k*5:850)}B.leuchte(null)}
async function meldung(k,v,eff){const u=UNFUG[k];log(`<b>${u.n}</b> ${eff}`);const a=anlass;anlass='';await halt(`${a}<b>${u.n}</b> ${spr('u'+k,v,u.s)}<small class="eff">${eff}</small>`)}
const UNTAT={
  riss:[()=>gebaut().map(i=>[i]),async(p,l)=>{const[i]=await ziehung(l),w=G.pl[G.own[i]];zug.blick(i);await zug.effekt('riss',i);G.lvl[i]--;draw();
    await meldung('riss',{t:TILES[i].n},`${who(w)} verliert in <b>${TILES[i].n}</b> eine Stufe. Es steht noch: ${LVL[G.lvl[i]]}.`)}],
  flut:[()=>WASSER.map(w=>offen(w.t)).filter(o=>o.length),async(p,l)=>{const o=await ziehung(l),w=WASSER.find(w=>w.t.includes(o[0]));zug.blick(o[0]);o.forEach(i=>G.z[i]={a:'flut',u:G.round+2});draw();await zug.effekt('flut',o);
    const h=o.filter(i=>G.lvl[i]),i=h.length?pick(h):null;if(i!=null){G.lvl[i]--;draw()}
    await meldung('flut',{t:w.n},`Keine Miete in ${o.map(ort).join(' und ')} bis Ende Runde ${G.round+1}.${i!=null?` In ${TILES[i].n} schwimmt eine Ausbaustufe davon.`:''}`)}],
  lawine:[()=>offen(SCHNEE).map(i=>[i]),async(p,l)=>{const[i]=await ziehung(l),fest=alive().filter(q=>q.pos===i&&!q.skip);zug.blick(i);await zug.effekt('lawine',i);G.z[i]={a:'schnee',u:G.round+3};fest.forEach(q=>q.skip=1);draw();
    await meldung('lawine',{t:TILES[i].n},`Keine Miete in ${ort(i)} bis Ende Runde ${G.round+2}.${fest.length?` ${fest.map(who).join(' und ')} ${fest.length>1?'müssen':'muss'} schaufeln und ${fest.length>1?'setzen':'setzt'} einmal aus.`:''}`)}],
  beben:[()=>gebaut().map(i=>[i]),async(p,l)=>{const[i]=await ziehung(l),h=umkreis(i).filter(j=>gebaut().includes(j));zug.blick(i);await zug.effekt('beben',h);h.forEach(j=>G.lvl[j]--);draw();await meldung('beben',{t:TILES[i].n},`Eine Stufe weniger in ${h.map(ort).join(', ')}.`)}],
  boe:[()=>{const l=alive().filter(q=>!q.wash);return l.length>1?l:[]},async(p,l)=>{const n=1+Math.floor(Math.random()*3),vor=Math.random()<.5;zug.blick(-1);zug.effekt('boe',vor?1:-1);
    const z=l.map(q=>{let i=q.pos,geld=false;for(let k=0;k<n;k++){i=vor?next(i,false):prev(i);if(vor&&i===0)geld=true}return[q,i,geld]});await Promise.all(z.map(([q,i])=>zug.fly(q.s,i)));for(const[q,i,g]of z){q.pos=i;if(g)zahltag(q)}draw();
    await meldung('boe',{},`Alle Figuren landen ${n} ${n>1?'Felder':'Feld'} weiter ${vor?'vorne':'hinten'}.`)}],
  akten:[p=>goods(p.s).flatMap(i=>alive().filter(w=>w!==p).flatMap(w=>goods(w.s).filter(j=>TILES[i].g!==TILES[j].g&&TILES[i].p/TILES[j].p>.6&&TILES[j].p/TILES[i].p>.6).map(j=>[i,j]))),async(p,l)=>{const[i,j]=await ziehung(l),w=G.pl[G.own[j]];
    zug.blick(-1);await zug.effekt('akten',i,j);G.own[i]=w.s;G.own[j]=p.s;draw();await meldung('akten',{},`<b>${TILES[i].n}</b> gehört jetzt ${who(w)}, <b>${TILES[j].n}</b> gehört jetzt ${who(p)}.`)}],
  strasse:[p=>{const a=goods(p.s).filter(i=>TILES[i].r);return a.length>1?a.map(i=>[i]):[]},async(p,l)=>{const[i]=await ziehung(l),t=TILES[i];zug.blick(i);await zug.effekt('riss',i);delete G.own[i];p.cash+=t.p;draw();
    await meldung('strasse',{t:t.n},`${who(p)} erhält den Kaufpreis von ${t.p} Stutz zurück. <b>${t.n}</b> kommt unter den Hammer.`);await gant(i,p)}],
  ausgleich:[()=>{const l=alive();return l.reduce((a,q)=>a+q.cash,0)>=400?l:[]},async(p,l)=>{const gibt=l.map(q=>Math.floor(q.cash/50)*10),x=Math.floor(gibt.reduce((a,b)=>a+b,0)/l.length/10)*10,d=gibt.map(g=>x-g);zug.blick(-1);
    if(Math.max(...d)>0)await zug.effekt('geld',l[d.indexOf(Math.min(...d))].s,l[d.indexOf(Math.max(...d))].s);l.forEach((q,i)=>q.cash+=d[i]);topf(-d.reduce((a,b)=>a+b,0));bell(640,3);draw();
    await meldung('ausgleich',{},`Alle bekommen ${x} Stutz aus dem Topf. Unter dem Strich: ${l.map((q,i)=>`${who(q)} ${d[i]<0?'−':d[i]?'+':'±'}${Math.abs(d[i])}`).join(', ')}.`)}],
  fest:[()=>offen(TILES.map((_,i)=>i)).map(i=>[i]),async(p,l)=>{const[i]=await ziehung(l);G.z[i]={a:'fest',u:G.round+3};zug.blick(i);draw();bell(700,4);await zug.effekt('fest',i);
    await meldung('fest',{t:TILES[i].n},`Dreifache Miete in ${ort(i)} bis Ende Runde ${G.round+2}.`)}],
  fron:[p=>buildable(p,1),async(p,l)=>{const i=l.length>1?await ask(p,'Wo packt das Dorf an?',l.slice(0,6).map(i=>[`${TILES[i].n}: ${LVL[(G.lvl[i]||0)+1]}`,i]),()=>[...l].sort((a,b)=>gain(b)-gain(a))[0]):l[0];
    zug.blick(i);await zug.effekt('bau',i);G.lvl[i]=(G.lvl[i]||0)+1;bell(700,3);draw();await meldung('fron',{t:TILES[i].n},`${who(p)} bekommt in <b>${TILES[i].n}</b> gratis: ${LVL[G.lvl[i]]}.`)}]
};
async function unheil(p,k){G.ruhe=0;const l=UNTAT[k][0](p);if(l.length)await UNTAT[k][1](p,l);zug.blick(null);draw()}
// ---------- Neujahr, Helvetia und Steuern ----------
// Was bringt eine Regel wem? Miete pro Ort mal Chance, dass dort jemand landet, dazu Lohn und Baukosten. Grob, aber für alle gleich gerechnet
function ertrag(p){const q=(toll()?.45:.75)*(ampel()?.5:1);return mine(p.s).reduce((a,i)=>a+rent(i)*(i>=OUT?q:i>FORK&&i<JOIN?1-q:1),0)/7+lohn()/6+Math.min(p.cash*.4,buildable(p,1).reduce((a,i)=>a+cost(i),0))*(1-baumal())*.3}
// Positiv, wenn die Regel den anderen mehr bringt als der Person an der Spitze
function neigung(e,alt){const l=[...alive()].sort((a,b)=>worth(b)-worth(a)),weg=alt&&G[alt];if(alt)G[alt]=null;const vor=l.map(ertrag);probe=e;const d=l.map((p,i)=>ertrag(p)-vor[i]);probe=null;if(alt)G[alt]=weg;
  return(d.slice(1).reduce((a,b)=>a+b,0)/(l.length-1)-d[0])/(vor.reduce((a,b)=>a+b,0)/l.length+40)}
// Zieht drei Möglichkeiten vom Stapel und nimmt eine davon. Je grösser der Vorsprung, desto eher eine, die das Feld zusammenhält. Zufall bleibt es immer
const SANFT=1.6,KAFI=100;
function sanft(k,l,alt=null){const i=[];for(let v=0;v<6&&i.length<Math.min(3,l.length);v++){const x=zieh(G.bag??={},k,l.length);if(!i.includes(x))i.push(x)}
  const w=alive().map(worth).sort((a,b)=>b-a),vorn=Math.max(0,Math.min(1,w[0]/(w.slice(1).reduce((a,b)=>a+b,0)/(w.length-1)||1)-1.2)),g=i.map(j=>Math.exp(SANFT*vorn*Math.max(-1,Math.min(1,neigung(l[j],alt)*4))));
  let x=Math.random()*g.reduce((a,b)=>a+b,0),n=g.findIndex(y=>(x-=y)<0);if(n<0)n=0;G.bag[k]=[...i.filter((_,j)=>j!==n),...G.bag[k].filter(j=>!i.includes(j))];return l[i[n]]}
async function neujahr(){alive().forEach(p=>p.jahr=0);G.js=G.round;const e=sanft('jahr',JAHRE,'jahr');G.jahr={...e};bell(520,5);zug.blick(-1);draw();
  zug.blick(null);log(`Dieses Jahr: <b>${e.n}</b>. ${e.d}`);return['Neues Jahr, neues Gesetz',e.n,`${e.d} Gilt, bis wieder alle am Zahltag vorbei sind.`]}
const launeGut=()=>G.hv.n<=alive().length; // eine Runde lang wartet sie gern
async function helvetiaKommt(){const i=pick(TILES.map((_,j)=>j).filter(j=>TILES[j].r&&j!==G.cow&&!G.pl.some(p=>!p.out&&p.pos===j)));G.hv={i,n:0,t:2+Math.floor(Math.random()*(alive().length+1))};
  draw();zug.blick(i);bell(520,3);await zug.helvetia(i);zug.blick(null);log(`Helvetia wartet in <b>${TILES[i].n}</b>`);return['Helvetia auf Reisen',`Halt in ${TILES[i].n}`,'Packt sie den Koffer bald aus, hat sie gute Laune. Wartet sie länger als eine Runde, wird sie muff. Wer bei ihr landet, darf ihr einen Kafi spendieren oder den Koffer tragen.']}
async function beiHelvetia(p){const i=G.hv.i,meins=G.lvl[i]&&G.own[i]===p.s,gut=launeGut(),k=await ask(p,`Helvetia steht neben ihrem Koffer und ist ${gut?'guter Laune':'muff'}. Was macht ${who(p)}?${p.cash>=KAFI?'<small class="eff">Nach einem Kafi hat sie immer gute Laune und packt gleich aus.</small>':''}`,[...(p.cash>=KAFI?[[`Kafi spendieren (−${KAFI})`,1]]:[]),['Koffer weitertragen',2],['Grüezi sagen und gehen',0]],()=>{const r=Math.random();return p.cash>KAFI*6&&r<(gut?.35:meins?.8:.45)?1:r<(meins&&!gut?1:.7)?2:0},{ms:600});
  if(k===1){p.cash-=KAFI;topf(KAFI);draw();await fakt(p,`spendiert Helvetia einen Kafi`,{f:()=>spr('helkafi',{p}),x:-KAFI,ms:900});return auspacken(true)}
  if(k===2){let j=i;for(let v=0;v<3||!TILES[j].r||j===G.cow;v++)j=next(j,false);G.hv.i=j;draw();await zug.helvetia(j,!gut);await fakt(p,`trägt Helvetia den Koffer nach ${TILES[j].n}`,{f:()=>spr('heltragen',{p,t:`<b>${TILES[j].n}</b>`}),ms:900})}}
// Nach jedem Zug: Sie wartet, wird vielleicht muff und packt irgendwann aus
async function warten(){const vor=launeGut();G.hv.n++;if(--G.hv.t<=0)return auspacken(launeGut());if(vor&&!launeGut()){draw();await zug.helvetia(G.hv.i,true);log(spr('helmuff',{t:`<b>${TILES[G.hv.i].n}</b>`}));zeigMarke(G.hv.i,'Helvetia ist muff')}}
async function auspacken(gut){const{i}=G.hv;zug.blick(i);await zug.effekt('koffer',i,gut);
  // Region: die nächste, in der man etwas kaufen und bebauen kann
  let g=null;for(let l=[i],v=0;!g&&v<8;v++,l=l.flatMap(neben))g=TILES[l.find(j=>TILES[j].r)]?.g;
  const fertig=e=>e.region==null?e:{...e,miete:[e.region,g],d:e.d.replace('{g}',GROUPS[g].n)},k=gut?'gut':'muff',e=fertig(sanft('koffer-'+k,KOFFER[k].map(fertig),'koffer'));
  const h=!gut&&G.lvl[i]>0,nah=umkreis(i),fl=alive().filter(p=>!p.wash&&nah.includes(p.pos)).map(p=>[p,3+Math.floor(Math.random()*5)]);
  G.hv=null;G.ruhe=0;if(h)G.lvl[i]--;G.koffer={...e,until:G.round+3};zug.helvetia(null);
  if(fl.length){zug.blick(-1);await Promise.all(fl.map(([p,x])=>{let j=p.pos,geld=false;while(x--){j=next(j,false);geld||=j===0}p.pos=j;return zug.fly(p.s,j).then(()=>geld&&zahltag(p))}))}draw();
  await halt(`${spr('helauf',{t:`<b>${TILES[i].n}</b>`})} Sie ist ${gut?'guter Laune':'muff'}: <b>${e.n}!</b> ${e.d}<small class="eff">${h?`Ihr Schild lehnte am Haus in ${TILES[i].n}, dort fehlt jetzt eine Stufe. `:''}${fl.length?`${fl.map(([p,x])=>`${who(p)} reist ${x} Felder mit`).join(', ')}. `:''}Gilt bis Ende Runde ${G.koffer.until-1}.</small>`);zug.blick(null);log(`<b>${e.n}!</b> ${e.d}`)}
// Genossenschaft: alle fünf Runden Einkommenssteuer für alle, danach Rückvergütung zu gleichen Teilen
const steuer=x=>tens(.2*Math.max(0,Math.min(x,1500)-500)+.4*Math.max(0,x-1500));
async function steuern(){const l=alive(),z=l.map(p=>Math.min(Math.floor(p.cash/10)*10,steuer(p.ein||0))),x=Math.floor(z.reduce((a,b)=>a+b,0)/l.length/10)*10;l.forEach((p,i)=>{p.cash+=x-z[i];p.ein=0});bell(440,3);draw();
  const d=l.map((p,i)=>x-z[i]);if(x)log(`Rückvergütung der Genossenschaft: ${x} für alle`);return['Genossenschaft',x?`Rückvergütung: ${x} Stutz für alle`:'Niemand hat genug verdient',`Steuern: 20 % auf Einkommen über 500, 40 % über 1500.${x?` Unter dem Strich: ${l.map((p,i)=>`${who(p)} ${d[i]?betrag(d[i]):'±0'}`).join(', ')}.`:''}`]}

async function runde(){const n=[],vorbei=[];let fuss='';log(`Runde ${G.round}`,'r');
  for(const k of['law','ev','koffer'])if(G[k]&&G.round>=G[k].until){vorbei.push(G[k].n);G[k]=null}
  for(const i in G.z)if(G.round>=G.z[i].u)delete G.z[i];
  draw();const c=CHAOS[G.chaos],an=t=>{if(!fuss&&am('spruch')!=='nie')fuss=t()};
  if(G.gen&&G.round%5===0){n.push(await steuern());an(()=>spr('abrechnung'))}
  if(c&&alive().length>1){moveCow();if(G.round%c.nach===0){const l=alive().filter(streich);draw();if(l.length)log(`Neue Streiche für ${l.map(who).join(', ')}`);const voll=alive().filter(p=>!l.includes(p));if(voll.length)log(`Hand voll, kein neuer Streich: ${voll.map(who).join(', ')}`)}
    // Je länger keine wilde Karte kam, desto eher schaut Helvetia vorbei
    G.ruhe++;const neu=alive().every(p=>p.jahr)||G.round-G.js>=10;
    if(neu){n.push(await neujahr());an(()=>spr('neujahr'))}else if(G.round%c.vote===0)n.push(await vote());else if(G.round%c.ev===0)n.push(await ereignis());
    if(!neu&&!G.hv&&!G.koffer&&alive().length>1&&Math.random()<c.helvetia*G.ruhe){n.push(await helvetiaKommt());const t=`<b>${TILES[G.hv.i].n}</b>`;an(()=>spr('helda',{t}))}}
  // Klatsch steht unten auf dem Dorfblatt oder, wenn sonst nichts los ist, im Verlauf
  const k=G.round%2===0||n.length?karte('klatsch',KLATSCH):'';if(n.length)await blatt(n,vorbei,fuss||k);else if(k)log(`<b>Dorfklatsch:</b> ${k}`)}
// Neues Spiel: Das Los bestimmt, wer beginnt. Beim Schnellstart steht auf dem Dorfblatt, wer was bekommen hat
async function eroeffnung(){delete G.frisch;const p=me();log(`Das Los hat entschieden: ${who(p)} beginnt`,p.s);
  if(G.schnell){for(const q of G.pl){const l=mine(q.s);log(`${who(q)} startet mit ${l.map(i=>TILES[i].n).join(' und ')}`,q.s);l.forEach(i=>zeigMarke(i,q.n))}
    return blatt([['Schnellstart','Zwei Orte für alle',G.pl.map(q=>`${who(q)}: ${mine(q.s).map(i=>TILES[i].n).join(' und ')}`).join('<br>')],['Das Los hat entschieden',`${esc(p.n)} beginnt`,'Alle starten mit gleich viel Geld.']],[],'')}
  zeigMarke({s:p.s},'beginnt');sagt(p,'<b>Beginnt.</b> So will es das Los.');await wait(1500)}
async function play(){if(G.frisch)await eroeffnung();for(;;){
  if(alive().length<2||(G.max&&G.round>G.max))return finish();
  const p=me();if(!p.out){draw();store.set(G);await turn(p);zug.weg();if(G.hv&&alive().length>1)await warten()}
  do{G.turn=(G.turn+1)%G.pl.length;if(G.turn===(G.erst||0)){G.round++; // eine Runde endet dort, wo sie begonnen hat
    if(!(G.max&&G.round>G.max)&&alive().length>1)await runde()}}while(me().out&&alive().length>1)}}
async function finish(){store.set(null);const r=[...G.pl].sort((a,b)=>b.out-a.out?a.out-b.out:worth(b)-worth(a));G.turn=r[0].s;B.C.fs=r[0].s;cast('fs',r[0].s);draw();bell(520,5);
  const h=`Feierabend! ${who(r[0])} gewinnt mit einem Vermögen von <b>${worth(r[0])} Stutz</b> und wird zum Gemeindepräsidium gedrängt. ${r.slice(1).map((p,i)=>`${i+2}. ${esc(p.n)} (${p.out?'pleite':worth(p)})`).join(', ')}.`;
  await ask({bot:false},h,[['Nomol!',1]]);on?.rolle==='host'?lobbyAuf():menu()}

// ---------- Kunststil und Ansicht ----------
const NAMES={mini:'Miniaturwelt',holz:'Holzspielzeug',papier:'Scherenschnitt',plakat:'Reiseplakat',bijou:'Bijou'};
$('stile').insertAdjacentHTML('beforeend',Object.entries(NAMES).map(([k,n])=>`<label><input type="radio" name="stil" id="s-${k}" value="${k}"><span style="background-image:url(bild-${k}.jpg)"></span>${n}</label>`).join(''));
function stil(k){if(!NAMES[k])k='mini';document.documentElement.dataset.stil=k;B.setStyle(k);const r=$('s-'+k);if(r)r.checked=true;lager.set('stutz-gipfeli-stil',k);figuren();if(G&&$('setup').hidden)maleSpiel();inset()}
$('stile').onchange=e=>stil(e.target.value);
$('stil').onclick=()=>{const l=Object.keys(NAMES),k=l[(l.indexOf(B.style())+1)%l.length];stil(k);joke(`Kunststil: <b>${NAMES[k]}</b>`)};
const tempo=v=>{B.speed=v;$('tempo').innerHTML=`<span>Tempo </span>${v}×`};
$('tempo').onclick=()=>{if(on?.rolle==='gast')return joke('Das Tempo bestimmt, wer den Raum eröffnet hat.');tempo(B.speed===1?2:B.speed===2?4:1);cast('tempo',B.speed)};
const tog=(b,v)=>$(b).setAttribute('aria-pressed',v);
function setFollow(v){B.C.follow=v;tog('follow',v)}
$('follow').onclick=()=>setFollow(!B.C.follow);
$('v2d').onclick=()=>{B.C.flat=!B.C.flat;tog('v2d',B.C.flat)};
$('zin').onclick=()=>B.zoom(1.25);$('zout').onclick=()=>B.zoom(.8);
$('snd').onclick=()=>{sound=!sound;tog('snd',sound);ton()};
// Figur in der Leiste antippen: alles, was ihr gehört, leuchtet auf dem Brett
let besitzt=null;
function licht(k=null){if(besitzt===k)return;besitzt=k;$('besitz').hidden=k==null;$('besitz').className=k==='verlauf'?'hoch':'';document.body.classList.toggle('schaut',k!=null);if(typeof k!=='number')B.leuchte(null);if(G&&$('setup').hidden){if(k!=null)maleBesitz();[...$('players').children].forEach?.(b=>b.setAttribute('aria-pressed',+b.dataset.s===k))}inset()}
// Tipp auf die Kopfzeile: alles, was gerade gilt
function maleGilt(){const l=GILT.filter(([k])=>G[k]).map(([k,t])=>[t+(k==='jahr'?', bis alle am Zahltag vorbei sind':`, bis Ende Runde ${G[k].until-1}`),G[k].n,G[k].d]);if(G.hv)l.push([!launeGut()?'Sie ist muff':'Sie hat gute Laune','Helvetia wartet: '+TILES[G.hv.i].n,'Wer dort landet, darf ihr einen Kafi spendieren oder den Koffer tragen.']);
  if(G.gen)l.push(['Genossenschaft','Einkommenssteuer','Alle fünf Runden: 20 % auf Einkommen über 500, 40 % über 1500. Der Topf geht zu gleichen Teilen an alle.']);
  $('besitz').innerHTML=`<header><h2>Was gilt gerade?</h2><button type="button" aria-label="Schliessen">×</button></header>${l.length?`<ul>${l.map(([t,n,d])=>`<li><i style="background:var(--main)"></i><span><b>${esc(n)}</b><small>${esc(t)}</small><small class="was">${esc(d)}</small></span></li>`).join('')}</ul>`:'<p>Im Moment nur die normalen Regeln.</p>'}`}
function maleVerlauf(){const o=$('besitz').querySelector('ol'),y=o?.scrollTop||0;$('besitz').innerHTML=`<header><h2>Verlauf</h2><button type="button" aria-label="Schliessen">×</button></header><ol>${verlauf.map(zeile).join('')}</ol>`;const q=$('besitz').querySelector('ol');if(q)q.scrollTop=y}
function maleBesitz(){if(besitzt==='gilt')return maleGilt();if(besitzt==='verlauf')return maleVerlauf();const p=G.pl[besitzt];if(!p)return licht();const l=mine(p.s),c=SEATS[p.k].c,gs=[...new Set(l.map(i=>TILES[i].g))].sort((a,b)=>Object.keys(GROUPS).indexOf(a)-Object.keys(GROUPS).indexOf(b));B.leuchte(l,c,p.out?null:p.s);
  $('besitz').innerHTML=`<header><i style="background:${c}"></i><h2>${esc(p.n)}</h2><button type="button" aria-label="Schliessen">×</button></header><p>${+p.cash} Stutz bar, Vermögen ${worth(p)}${G.gen?`, Einkommen seit der letzten Steuer ${+p.ein||0} (Steuer: ${steuer(+p.ein||0)})`:''}${p.key?', Waschküchenschlüssel':''}${p.gut?', Übernachtungsgutschein':''}${p.hand?.length?`, ${p.hand.length} ${p.hand.length>1?'Streiche':'Streich'} auf der Hand`:''}</p>`+
    (l.length?`<ul>${gs.map(g=>{const a=inGroup(g),h=l.filter(i=>TILES[i].g===g);return `<li class="${h.length===a.length?'voll':''}"><i style="background:${GROUPS[g].c}"></i><span><b>${h.map(i=>TILES[i].n+(G.lvl[i]?` (${LVL[G.lvl[i]]})`:'')).join(', ')}</b><small>${GROUPS[g].n}, ${h.length===a.length?'komplett':`${h.length} von ${a.length}`}</small></span></li>`}).join('')}</ul>`:'<p>Noch kein einziger Ort. Dafür auch keine Heizkosten.</p>')}
$('besitz').onclick=e=>{if(e.target.closest('button'))licht()};
$('mehr').onclick=()=>licht(besitzt==='verlauf'?null:'verlauf');
$('round').onclick=()=>{if(G&&$('setup').hidden)licht(besitzt==='gilt'?null:'gilt')};$('round').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('round').onclick()}};
$('players').onclick=e=>{const b=e.target.closest('[data-s]');if(b&&G)licht(+b.dataset.s===besitzt?null:+b.dataset.s)};

// ---------- Startbildschirm: Plätze und Figuren ----------
const sitz=SEATS.map((s,i)=>({f:FIGS[i].m}));
const figKnopf=(i,f,zu)=>`<button type="button" class="figur" data-f="${i}" ${zu?'disabled':''} style="border-color:${SEATS[i].c};background-image:url(${B.portrait(f,SEATS[i].c)})" aria-label="Figur: ${FIGS.find(x=>x.m===f)?.n}${zu?'':', ändern'}"></button>`;
$('seats').innerHTML='<p class="seats-info">Wer spielt? <small>Figur antippen zum Wechseln</small></p>'+SEATS.map((s,i)=>`<div class="seat"><span id="f${i}"></span><input id="n${i}" maxlength="14" value="${s.n}" aria-label="Name ${i+1}" autocomplete="off"><select id="k${i}" aria-label="Wer spielt auf Platz ${i+1}?">${i?'<option value="b">Bot</option>':''}<option value="h">Mensch</option>${i?`<option value="" ${i>2?'selected':''}>leer</option>`:'<option value="b">Bot</option>'}</select></div>`).join('');
function figuren(){SEATS.forEach((_,i)=>{const e=$('f'+i);if(e)e.innerHTML=figKnopf(i,sitz[i].f)});if(on?.phase==='lobby')maleLobby()}
// Auswahl der Figur. weg: schon vergeben
function waehle(i,jetzt,weg,cb){const d=$('wahl');d.innerHTML=`<h2>Wer willst du sein?</h2><div>${FIGS.map(f=>`<button type="button" data-m="${f.m}" ${weg.includes(f.m)&&f.m!==jetzt?'disabled':''} aria-pressed="${f.m===jetzt}"><img src="${B.portrait(f.m,SEATS[i].c)}" alt="">${f.n}</button>`).join('')}</div>`;d.hidden=false;
  d.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;d.hidden=true;cb(b.dataset.m)};d.onkeydown=e=>{if(e.key==='Escape')d.hidden=true};d.querySelector('[aria-pressed=true]')?.focus()}
$('seats').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const i=+b.dataset.f;waehle(i,sitz[i].f,[],m=>{const j=sitz.findIndex((s,k)=>k!==i&&s.f===m);if(j>=0)sitz[j].f=sitz[i].f;sitz[i].f=m;figuren()})};
const ARTEN=['Würfeln, kaufen, ersteigern, handeln, bauen, kassieren. Ohne Überraschungen, ausser den Karten.','Berta blockiert Strassen, jeder Pasch bringt einen Streich, und jedes neue Jahr bringt ein neues Gesetz. Manche Karte löst ein Hochwasser aus, und ab und zu kommt Helvetia mit dem Koffer vorbei.','Die meisten Karten sind wild: Hochwasser, Lawinen, Erdbeben, Amtspannen. Beträge auf Karten zählen doppelt. Dazu neue Gesetze, Streiche ohne Ende und Helvetia, die mit dem Koffer durchs Land reist.'];
const artinfo=()=>{$('artinfo').textContent=ARTEN[modus()]};
const modus=()=>$('m3').checked?2:$('m2').checked?1:0;
// Schnellstart: alle bekommen zwei zufällige Orte, nie zwei aus derselben Region und zusammen ungefähr gleich viel wert
function verteile(g){const o=TILES.map((_,i)=>i).filter(i=>TILES[i].p);let best=null;
  for(let v=0;v<400&&!(best?.d<=150);v++){const m=misch(o.length),l=g.pl.map((_,s)=>[o[m[2*s]],o[m[2*s+1]]]);if(l.some(([a,b])=>TILES[a].g===TILES[b].g))continue;
    const w=l.map(([a,b])=>TILES[a].p+TILES[b].p),d=Math.max(...w)-Math.min(...w);if(!best||d<best.d)best={d,l}}
  best.l.forEach((l,s)=>l.forEach(i=>g.own[i]=s))}
const neu=(pl)=>{const c=CHAOS[modus()],g={pl:pl.map((x,s)=>({s,k:x.i,f:x.f,n:x.n,bot:x.k==='b',cash:ECO.start,pos:0,skip:0,wash:0,out:false,ein:0,hand:[]})),own:{},lvl:{},turn:0,round:1,law:null,ev:null,pot:0,z:{},v:2,max:+$('len').value,chaos:modus(),cow:20,gen:$('gen').checked?1:0,jahr:null,koffer:null,hv:null,ruhe:0,js:1,frisch:1,schnell:$('schnell').checked?1:0};g.turn=g.erst=Math.floor(Math.random()*g.pl.length);if(g.schnell)verteile(g);G=g;if(c)for(let k=0;k<c.hand;k++)g.pl.forEach(streich);return g};
function schirm(z){$('setup').dataset.z=z;tischinfo();const o=$('wo');if(o)[...o.children].forEach?.(b=>b.setAttribute('aria-pressed',(b.dataset.w==='hier')===(z==='hier')))}
function menu(z='hier'){run++;if(!on)wach(false);los=null;schliess=null;liest=false;B.C.wide=true;$('setup').hidden=false;document.body.classList.add('setup');document.body.classList.remove('gast');$('bar').hidden=$('deed').hidden=$('card').hidden=$('handel').hidden=$('wahl').hidden=$('tisch').hidden=true;licht();drehe();B.C.ort=null;B.hideDice();B.C.follow=false;document.title=TITEL;const s=store.get();$('resume').hidden=!s?.pl;$('resume').textContent=s?.netz?`Raum ${s.netz.code} fortsetzen`:'Weiterspielen';$('round').textContent='';schirm(z);if(z!=='hier')maleNetz();inset()}
function buehne(g){run++;schliess=null;B.C.wide=false;G=g;seen={};geld={};plus={};verlauf=[];seit={};redezeit=Math.floor(Math.random()*3);for(const w in blasen)weg(w);$('marken').innerHTML='';$('setup').hidden=true;document.body.classList.remove('setup');notiz(`Runde ${g.round}`,'r');$('card').hidden=$('handel').hidden=$('deed').hidden=$('wahl').hidden=true;B.hideDice();
  licht();B.C.ort=null;TILES.forEach((t,i)=>{if(t.p){B.setTile(i);B.zustand(i,null)}});B.clearPieces();G.pl.forEach(p=>B.addPiece(p.s,p.pos,p.f,SEATS[p.k].c));B.setCow(G.chaos?G.cow:null);B.setHelvetia(null);if(G.hv)B.setHelvetia(G.hv.i,G.hv.n>alive().length);setFollow(true)}
function begin(g){buehne(g);wach(true);draw();say('Hopp Schwiiz! Wer zuletzt pleite ist, gewinnt.');play()}
$('setup').onsubmit=e=>{e.preventDefault();const z=$('setup').dataset.z;if(z==='frei')return $('code')?.value?beitreten():eroeffnen();if(z==='gast')return;if(z==='host')return startOnline();
  const pl=SEATS.map((s,i)=>({i,k:$('k'+i).value,n:$('n'+i).value.trim()||s.n,f:sitz[i].f})).filter(x=>x.k);
  if(pl.length<2){$('k1').value='b';pl.push({i:1,k:'b',n:$('n1').value||'Vreni',f:sitz[1].f})}
  ton();begin(neu(pl))};
$('resume').onclick=()=>{const s=store.get();if(!s?.pl)return;if(s.netz&&NET.geht())return fortsetzen(s);delete s.netz;s.pl.forEach(p=>{p.off=p.away=false});begin(s)};

// ---------- Einstellungen (Startbildschirm und «Menü» im Spiel) ----------
const REGLER=[['gemein','Gemeinsam bieten und abstimmen','Gant und Abstimmung auf einem Bild für alle, Kuhhandel gilt per Handschlag.'],['geheim','Streiche verdeckt halten','Vor dem Aufdecken schauen die anderen kurz weg.'],['wuerfel','Echte Würfel','Ihr würfelt auf dem Tisch und tippt die Augen ein.'],['halt','Wichtiges bleibt stehen','Dorfblatt, Unwetter und Helvetias Koffer warten, bis jemand tippt.'],['flach','Gerät liegt flach auf dem Tisch','Das Bild dreht sich zu der Person, die dran ist. Wer in der Liste weiter unten steht, sitzt gegenüber.']];
function maleTisch(){const e=$('tisch'),sp=$('setup').hidden,gast=on?.rolle==='gast',n=leute();
  e.innerHTML=`<h2>${sp?'Menü':'Einstellungen'}</h2>`+(gast?'<p>Wie gespielt wird, bestimmt, wer den Raum eröffnet hat.</p>':`<p>${n>1?`${n} Leute an diesem Gerät: Was dazu passt, ist schon eingeschaltet.`:'Für Runden, bei denen mehrere Leute an diesem Gerät sitzen.'}</p>
    <label class="wahl"><span><b>Sprüche</b><small>In den Sprechblasen der Figuren. Sie halten das Spiel nie auf.</small></span><select data-k="spruch">${[['oft','oft'],['selten','ab und zu'],['nie','nie']].map(([v,t])=>`<option value="${v}" ${am('spruch')===v?'selected':''}>${t}</option>`).join('')}</select></label>
    <label class="wahl"><span><b>Erfundene Reaktionen</b><small>Sätze wie «Vreni kichert» oder «Ueli nickt zufrieden»</small></span><select data-k="reakt">${[['alle','bei allen'],['bots','nur bei Bots'],['aus','keine']].map(([v,t])=>`<option value="${v}" ${am('reakt')===v?'selected':''}>${t}</option>`).join('')}</select></label>
    ${REGLER.filter(r=>r[0]!=='halt'||!on).map(([k,t,d])=>`<label class="wahl"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-k="${k}" ${am(k)?'checked':''}></label>`).join('')}`)+
    `<div class="row"><button type="button" class="main" data-a="zu">${sp?'Weiterspielen':'Fertig'}</button>${sp?`<button type="button" data-a="raus">${on?.rolle==='host'?'Raum schliessen':'Spiel verlassen'}</button>`:''}</div>${sp?`<p class="fuss">${on?.rolle==='host'?'Mit demselben Code könnt ihr später weitermachen.':gast?'Mit dem Code kommst du zurück.':'Der Stand vom letzten Zug bleibt gespeichert.'}</p>`:''}`;tischinfo()}
const tischinfo=()=>{const n=leute(),e=$('tischinfo');if(e)e.textContent=n>1?`${n} Leute an diesem Gerät`:'Mehrere Leute an einem Gerät?'};
function tischAuf(){licht();maleTisch();$('tisch').hidden=false;$('tisch').scrollTop=0;$('tisch').querySelector('.main')?.focus({preventScroll:true})}
$('tisch').onchange=e=>{const k=e.target.dataset.k;if(!k)return;tisch[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;lager.set('stutz-tisch',JSON.stringify(tisch));if(k==='flach'&&$('setup').hidden)drehe(me())};
$('tisch').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;$('tisch').hidden=true;if(a==='raus')verlassen();else $('menu').focus?.({preventScroll:true})};
$('tisch').onkeydown=e=>{if(e.key==='Escape')$('tisch').hidden=true};
$('tischauf').onclick=tischAuf;$('menu').onclick=()=>{if($('setup').hidden)$('tisch').hidden?tischAuf():$('tisch').hidden=true};

// ---------- Online ----------
const geheim=(()=>{let t=null;try{t=sessionStorage.getItem('stutz-ich')}catch{}if(!t){t=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');try{sessionStorage.setItem('stutz-ich',t)}catch{}}return t})();
const zettel=()=>{try{return JSON.parse(lager.get('stutz-raum'))||{}}catch{return{}}};
const FEHLER={raum:'Diesen Raum gibt es gerade nicht. Stimmt der Code?',netz:'Keine Verbindung zum Vermittler. Bist du online?',zeit:'Die Verbindung klappt nicht. Oft hilft: WLAN statt Mobilnetz (oder umgekehrt), VPN ausschalten.',weg:'Die Verbindung ist abgebrochen.',version:'Nicht dieselbe Spielversion. Bitte alle die Seite neu laden.'};
let netzMsg='';
function verlassen(){if(on?.rolle==='gast')NET.send({k:'tschuess'});on=null;NET.zu();wach(false);menu()}
// Bildschirm wach halten, sonst reisst auf dem Handy die Verbindung ab
let wl=null,munter=false;async function wach(v){munter=v;try{if(v)wl=await navigator.wakeLock?.request('screen');else{await wl?.release();wl=null}}catch{}}
document.addEventListener?.('visibilitychange',()=>{if(!document.hidden&&munter)wach(true)});
addEventListener('beforeunload',e=>{if(on?.rolle==='host'&&on.phase==='spiel')e.preventDefault()});

const lobbyBild=()=>({s:on.lob.map(x=>({k:x.k,n:x.n,f:x.f,da:x.k!=='o'||on.con[x.t]!=null})),modus:modus(),gen:$('gen').checked,schnell:$('schnell').checked,len:$('len').value});
function lobbyAn(){for(const[t,id]of Object.entries(on.con))NET.send({k:'lobby',a:[lobbyBild(),on.lob.findIndex(x=>x.t===t),on.code]},id)}
function maleNetz(){const z=$('setup').dataset.z,e=$('netz');if(z==='hier')return;
  if(z==='frei'){const v=zettel();e.innerHTML=`<label class="feld" for="ich"><b>Dein Name</b><input id="ich" maxlength="14" autocomplete="off" value="${esc(lager.get('stutz-name')||'')}" placeholder="Heidi"></label>
      <div class="oder"><label class="feld" for="code"><b>Code von Freunden</b><input id="code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="z. B. K7RMQ" value="${esc(raumLink()||v.code||'')}"></label><button type="button" data-a="bei">Mitspielen</button></div>
      <button type="button" class="main breit" data-a="auf">Neuen Raum eröffnen</button><p class="melde" aria-live="polite">${esc(netzMsg)}</p>`}
  else maleLobby()}
function maleLobby(){const z=$('setup').dataset.z;if(z!=='host'&&z!=='gast')return;const h=z==='host',l=h?lobbyBild():on.lob,ich=h?0:on.seat,e=$('netz');if(!l)return;
  const f=document.activeElement,fid=f?.dataset?.n!=null&&e.contains(f)?[f.dataset.n,f.selectionStart]:null;
  e.innerHTML=(h?`<div class="raum"><span>Raumcode<b>${on.code}</b></span><button type="button" class="main" data-a="teilen">Link teilen</button></div><p>Schick den Link an deine Freunde. Sobald alle da sind, gehts los. Lass diese Seite offen: Hier läuft das Spiel.</p>`:`<div class="raum"><span>Raumcode<b>${esc(on.code)}</b></span></div><p>${on.da===false?'Verbindung weg, wir versuchen es weiter …':ich>=0?'Du bist drin! Tippe auf deine Figur, um sie zu wechseln. Sobald der Gastgeber startet, gehts los.':'Der Tisch ist voll. Du kannst zuschauen.'}</p>`)+
    l.s.map((x,i)=>x.k===''&&!h?'':`<div class="seat">${figKnopf(i,x.f,!(i===ich||h&&x.k!=='o'))}${h&&(i===0||x.k==='h')?`<input data-n="${i}" maxlength="14" value="${esc(x.n)}" aria-label="Name" autocomplete="off">`:`<span class="wer ${x.k==='o'&&!x.da||!x.k?'leer':''}">${x.k==='o'?x.n?esc(x.n)+(x.da?'':' (weg)'):'noch frei':x.k?esc(x.n):'bleibt leer'}${i===ich&&!h?' (du)':''}</span>`}${h&&i?`<select data-k="${i}" aria-label="Platz ${i+1}">${[['o','Online'],['h','Hier'],['b','Bot'],['','leer']].map(([v,n])=>`<option value="${v}" ${x.k===v?'selected':''}>${n}</option>`).join('')}</select>`:`<small>${x.k==='b'?'Bot':i===0?'Gastgeber':''}</small>`}</div>`).join('')+
    (h?'':`<p>${['Klassisches Spiel','Spiel mit Chaos','Spiel im Föhnsturm'][l.modus]||''}${l.gen?' mit Genossenschaft':''}${l.schnell?', Schnellstart':''}, ${+l.len?`${+l.len} Runden`:'bis nur noch jemand übrig ist'}.</p><button type="button" data-a="raus">Raum verlassen</button>`)+`<p class="melde" aria-live="polite">${esc(netzMsg)}</p>`;
  if(fid){const x=e.querySelector(`[data-n="${fid[0]}"]`);x?.focus();x?.setSelectionRange(fid[1],fid[1])}}
const raumLink=()=>{const m=/^#([A-Za-z0-9]{5})$/.exec(location.hash||'');return m?NET.sauber(m[1]):''};
const melde=t=>{netzMsg=t;const e=document.querySelector('#netz .melde');if(e)e.textContent=t};
const meinName=()=>{const n=($('ich')?.value||'').trim().slice(0,14);lager.set('stutz-name',n);return n};
async function eroeffnen(){const n=meinName()||'Heidi';melde('Raum wird eröffnet …');
  for(let v=0;v<4;v++){const code=NET.code();try{await NET.host(code,HOST);on={rolle:'host',code,phase:'lobby',map:{},con:{},lob:SEATS.map((s,i)=>({k:i?'o':'h',n:i?'':n,f:sitz[i].f,t:null}))};netzMsg='';wach(true);schirm('host');maleNetz();$('setup').scrollTop=0;inset();return}catch(e){if(e?.type!=='unavailable-id'){on=null;return melde(FEHLER.netz)}}}melde(FEHLER.netz)}
function beitreten(){const code=NET.sauber($('code').value),n=meinName();if(code.length!==5)return melde('Der Code hat fünf Zeichen.');const alt=zettel();melde('Wir klopfen an …');
  on={rolle:'gast',code,seat:-1,phase:'lobby',n,alt:alt.code===code?alt.t:null};lager.set('stutz-raum',JSON.stringify({code,t:geheim}));
  NET.join(code,{hallo:()=>({k:'hallo',v:NET.V,t:geheim,alt:on?.alt,n}),msg:vomHost,stand:s=>{if(!on)return;on.da=s==='da';if(on.phase==='spiel'){if(s==='weg'){zeig('Verbindung weg. Wir klopfen weiter an …',false)}}else maleNetz()},aus:g=>{on=null;netzMsg=FEHLER[g]||FEHLER.weg;menu('frei')}}).catch(()=>{on=null;melde(FEHLER.netz)})}
function lobbyAuf(){on.phase='lobby';on.map={};on.offen=on.dlg=null;on.lob.forEach(x=>{if(x.k==='o'&&on.con[x.t]==null){x.t=null;x.n=''}});menu('host');lobbyAn()}
function startOnline(){const l=on.lob.map((x,i)=>({...x,i})).filter(x=>x.k&&(x.k!=='o'||on.con[x.t]!=null));if(l.length<2)return melde('Noch ist niemand da. Warte auf Freunde oder setz einen Bot dazu.');
  const pl=l.map(x=>({...x,n:x.n.trim()||SEATS[x.i].n}));on.map={};pl.forEach((x,s)=>{if(x.k==='o')on.map[s]=x.t});netzMsg='';ton();on.phase='spiel';const g=neu(pl);starte(g)}
function starte(g){buehne(g);G.pl.forEach(p=>{p.off=!!on.map[p.s]&&on.con[on.map[p.s]]==null;p.away=false;if(p.off)verschwunden(p)});for(const[t,id]of Object.entries(on.con))bild(t,id);maleSpiel();say('Hopp Schwiiz! Wer zuletzt pleite ist, gewinnt.');play()}
async function fortsetzen(s){schirm('frei');maleNetz();melde(`Raum ${s.netz.code} wird wieder geöffnet. Das kann nach einem Neuladen eine Minute dauern …`);
  try{await NET.host(s.netz.code,HOST,true)}catch{on=null;return melde(FEHLER.netz)}
  on={rolle:'host',code:s.netz.code,phase:'spiel',map:s.netz.map,con:{},lob:s.netz.lob};netzMsg='';wach(true);delete s.netz;starte(s)}
// Ganzer Stand für eine neue oder wiederkehrende Leitung
function bild(t,id){const s=Object.keys(on.map).find(x=>on.map[x]===t);NET.send({k:'start',a:[{G:{...G,bag:0,nei:0},seat:s==null?-1:+s,code:on.code,h:gezeigt,fs:B.C.fs,tempo:B.speed||1,card:on.card||null,frage:on.offen?.frage||null}]},id);if(s!=null&&on.dlg?.s===+s)NET.send({k:'handel',a:[on.dlg.pre]},id)}
const uhr={};
function verschwunden(p){clearTimeout(uhr[p.s]);uhr[p.s]=setTimeout(()=>{if(on?.phase==='spiel'&&p.off&&G.pl[p.s]===p)vertreten(p)},30000)}
function vertreten(p){p.away=true;log(spr('bot',{p}));draw();if(on.offen?.s===p.s)on.offen.bot();if(on.dlg?.s===p.s){if(on.dlg.busy)on.dlg.weg=true;else on.dlg.ok(false)}}
const HOST={
  weg(id){if(on?.rolle!=='host')return;const t=Object.keys(on.con).find(x=>on.con[x]===id);if(!t)return;delete on.con[t];
    if(on.phase==='lobby'){maleNetz();lobbyAn();setTimeout(()=>{if(on?.phase==='lobby'&&on.con[t]==null){const x=on.lob.find(y=>y.t===t);if(x){x.t=null;x.n='';maleNetz();lobbyAn()}}},12000);return}
    const s=Object.keys(on.map).find(x=>on.map[x]===t);if(s==null)return;const p=G.pl[s];if(p.out||p.off)return;p.off=true;log(spr('funkloch',{p}));draw();verschwunden(p);los?.('')},
  msg(id,m){if(on?.rolle!=='host')return;if(m.k==='hallo')return this.hallo(id,m);
    const t=Object.keys(on.con).find(x=>on.con[x]===id);if(!t)return;
    if(m.k==='tschuess'){const s=Object.keys(on.map).find(x=>on.map[x]===t);NET.trenne(id);if(s!=null&&on.phase==='spiel'&&!G.pl[s].out){clearTimeout(uhr[s]);vertreten(G.pl[s])}return}
    if(on.phase==='lobby'){const i=on.lob.findIndex(x=>x.t===t);if(m.k==='figur'&&i>=0&&FIGS.some(f=>f.m===m.f)&&!on.lob.some((x,j)=>j!==i&&x.k&&x.f===m.f)){on.lob[i].f=m.f;maleNetz();lobbyAn()}return}
    const s=Object.keys(on.map).find(x=>on.map[x]===t);if(s==null)return;const p=G.pl[s];
    if(m.k==='weiter')los?.(s);
    if(m.k==='ans'&&on.offen?.id===m.id&&on.offen.s===+s&&Number.isInteger(m.i)&&m.i>=0&&m.i<on.offen.o.length)on.offen.fin(m.i);
    if(m.k==='offer'&&on.dlg?.s===+s&&!on.dlg.busy){const D=on.dlg;D.busy=true;offer(p,m.d).then(r=>{D.busy=false;NET.send({k:'antwort',a:[m.n,r]},id);if((r.ok||D.weg)&&on?.dlg===D)D.ok(!!r.ok)})}
    if(m.k==='schluss'&&on.dlg?.s===+s&&!on.dlg.busy)on.dlg.ok(false)},
  hallo(id,m){if(m.v!==NET.V)return NET.send({k:'nein',a:['version']},id);const t=String(m.t||'').slice(0,40),n=String(m.n||'').replace(/\s+/g,' ').trim().slice(0,14);if(!t)return;
    const frei=x=>on.con[x]==null;if(on.con[t]!=null&&on.con[t]!==id){const a=on.con[t];delete on.con[t];NET.trenne(a)}
    if(on.phase==='lobby'){let x=on.lob.find(y=>y.t===t)||on.lob.find(y=>m.alt&&y.t===m.alt&&frei(m.alt))||on.lob.find(y=>y.k==='o'&&!y.t);on.con[t]=id;if(x){x.t=t;x.n=n||x.n||SEATS[on.lob.indexOf(x)].n;ton(660,2)}maleNetz();return lobbyAn()}
    // Laufendes Spiel: eigener Platz, sonst freier Platz mit demselben Namen, sonst zuschauen
    const k=Object.keys(on.map),s=k.find(x=>on.map[x]===t)??k.find(x=>m.alt&&on.map[x]===m.alt&&frei(m.alt))??k.find(x=>frei(on.map[x])&&n&&G.pl[x].n===n);on.con[t]=id;
    if(s!=null){on.map[s]=t;const p=G.pl[s];clearTimeout(uhr[s]);if(p.off||p.away){p.off=p.away=false;log(spr('zurueck',{p}))}}
    bild(t,id);draw()}};
$('netz').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
  if(a==='auf')return eroeffnen();if(a==='bei')return beitreten();if(a==='raus')return verlassen();
  if(a==='teilen'){const url=location.href.split('#')[0]+'#'+on.code;(navigator.share&&matchMedia('(pointer:coarse)').matches?navigator.share({title:'Stutz & Gipfeli',text:`Spiel mit! Raumcode ${on.code}`,url}):navigator.clipboard.writeText(url).then(()=>melde('Link kopiert. Jetzt in den Chat damit.'))).catch(e2=>{if(e2?.name!=='AbortError')melde(url)});return}
  if(b.dataset.f!=null){const i=+b.dataset.f,l=on.rolle==='host'?on.lob:on.lob.s;waehle(i,l[i].f,l.filter(x=>x.k).map(x=>x.f),m=>{if(!on)return;if(on.rolle==='gast')return NET.send({k:'figur',f:m});if(on.lob.some((x,j)=>j!==i&&x.k&&x.f===m))return;const leer=on.lob.find((x,j)=>j!==i&&x.f===m);if(leer)leer.f=on.lob[i].f;on.lob[i].f=m;maleLobby();lobbyAn()})}};
$('netz').oninput=e=>{if(e.target.dataset.n!=null&&on?.rolle==='host'){on.lob[+e.target.dataset.n].n=e.target.value;lobbyAn()}};
$('netz').onchange=e=>{if(e.target.dataset.k==null||on?.rolle!=='host')return;const i=+e.target.dataset.k,x=on.lob[i];x.k=e.target.value;x.t=null;x.n=x.k==='b'||x.k==='h'?SEATS[i].n:'';maleLobby();lobbyAn();tischinfo()};
$('setup').onchange=e=>{artinfo();tischinfo();if(on?.rolle==='host'&&on.phase==='lobby'&&(e.target.name==='mode'||['len','gen','schnell'].includes(e.target.id)))lobbyAn()};
if($('wo'))$('wo').onclick=e=>{const w=e.target.closest('[data-w]')?.dataset.w;if(!w)return;if(w==='hier'){if(on)verlassen();else menu()}else if(!on){netzMsg='';menu('frei')}};

// ---------- Gast: spielt ab, was der Gastgeber schickt ----------
// Texte kommen von einem anderen Gerät: nur harmlose Auszeichnung durchlassen
function rein(h){const d=new DOMParser().parseFromString(String(h),'text/html');(function w(n){for(const c of[...n.childNodes]){if(c.nodeType===3)continue;if(c.nodeType!==1||!/^(B|I|SMALL|DIV|SPAN|BR|H2|P|STRONG)$/.test(c.tagName)){c.remove();continue}for(const a of[...c.attributes])if(!(a.name==='class'||a.name==='style'&&/^background:#[0-9a-f]{6}$/i.test(a.value)))c.removeAttribute(a.name);w(c)}})(d.body);return d.body.innerHTML}
const stand=g=>{g.pl.forEach(p=>{for(const k of['s','k','cash','pos','wash','skip'])p[k]=+p[k]||0;if(!FIGS.some(f=>f.m===p.f))p.f=FIGS[0].m;p.k%=SEATS.length});g.z=Object.fromEntries(Object.entries(g.z||{}).filter(([i,z])=>TILES[i]?.p&&ZUSTAND[z?.a]).map(([i,z])=>[i,{a:z.a,u:+z.u||0}]));if(g.hv)g.hv=TILES[g.hv.i]?{i:+g.hv.i,n:+g.hv.n||0}:null;for(const k of['jahr','law','ev','koffer'])if(g[k]&&typeof g[k]!=='object')g[k]=null;return g};
const reihe=[];let dran=false,antw={},an=0;
function vomHost(m){if(on?.rolle!=='gast')return;if(m.k==='antwort'){antw[m.a[0]]?.(m.a[1]);delete antw[m.a[0]];return}
  if(m.k==='start'||m.k==='lobby'||m.k==='nein')reihe.length=0;reihe.push(m);pumpe()}
async function pumpe(){if(dran)return;dran=true;while(reihe.length&&on){const m=reihe.shift();const v=on.tempo||1;B.speed=reihe.length>12?v*6:reihe.length>5?v*2:v; // aufholen, wenn das Gerät hinterherhinkt
    try{await SPIEL[m.k]?.(...(m.a||[]))}catch(e){console.error(e)}}dran=false}
const SPIEL={
  nein(g){NET.zu();on=null;netzMsg=FEHLER[g]||FEHLER.weg;menu('frei')},
  lobby(l,seat,code){on.lob=l;on.seat=seat;on.code=code;if(on.phase!=='lobby'||$('setup').hidden||$('setup').dataset.z!=='gast'){on.phase='lobby';netzMsg='';menu('gast');wach(true)}else maleNetz()},
  start(x){on.phase='spiel';on.seat=x.seat;on.tempo=x.tempo;tempo(x.tempo);buehne(stand(x.G));document.body.classList.add('gast');B.C.fs=x.fs;maleSpiel();wach(true);zeig(rein(x.h||''),false);if(x.card)SPIEL.card(...x.card);if(x.frage)SPIEL.ask(x.frage);if(x.seat<0)joke('Du schaust zu. Popcorn nicht vergessen.')},
  G(g){G=stand(g);maleSpiel()},say(h,l,ms){zeig(rein(h),l,ms)},log(h,w){notiz(rein(h),w)},bell:ton,blase(w,h){if(G?.pl[w])blase(+w,rein(h))},marke(o,t,k){marke(typeof o==='number'?o:{s:+o?.s},String(t).slice(0,40),k==='plus'||k==='minus'?k:'')},
  hop(s,a){G.pl[s].pos=a[a.length-1];return B.hop(s,a)},fly(s,i){G.pl[s].pos=i;B.fly(s,i)},roll:(s,d)=>B.roll(s,d),cow:i=>{B.setCow(i)},dice(){B.hideDice()},fs(s){B.C.fs=s},blick(o){B.C.ort=o==null?null:+o},helvetia(i,m){B.setHelvetia(i==null||!TILES[i]?null:+i,!!m)},los(f){lauf(f.slice(0,12).map(l=>l.map(Number).filter(i=>TILES[i])))},effekt(a,i,x){const k={flut:900,boe:900,lawine:160,riss:140,beben:110,koffer:240}[a];if(k)krach(k,a==='beben'?1.6:1.2);return B.effekt(a,i,x)},tempo(v){on.tempo=v;tempo(v)},
  card(a,h){zeigKarte(['post','blatt'].includes(a)?a:'idea',rein(h))},cardx(){$('card').hidden=true},
  ask(f){on.frage=f.id;const ich=f.s===on.seat,p=G.pl[f.s];zeig(rein(f.h)+(!ich&&p?`<small class="eff">Wir warten auf ${who(p)}.</small>`:!p?'<small class="eff">Wir warten auf den Gastgeber.</small>':''),false);if(!ich)return;
    if(f.deed!=null&&breit()&&TILES[f.deed])deed(f.deed);if(document.hidden)document.title='● Du bist dran!';ton(560,2);knoepfe(f.o,i=>{licht();document.title=TITEL;$('deed').hidden=true;NET.send({k:'ans',id:f.id,i})})},
  unask(id){if(on.frage===id){$('opts').innerHTML='';$('deed').hidden=true;document.title=TITEL}},
  handel(pre){const p=G.pl[on.seat];ton(520,2);dialog(p,pre||undefined,d=>new Promise(ok=>{const n=++an;antw[n]=ok;NET.send({k:'offer',n,d})})).then(ok=>{if(!ok)NET.send({k:'schluss'})})},
  handelx(){schliess?.(true)}
};

// ---------- Los ----------
stil(lager.get('stutz-gipfeli-stil')||'mini');
$('load').remove();if(!NET.geht()&&$('wo'))$('wo').hidden=true;
artinfo();menu(NET.geht()&&raumLink()?'frei':'hier');
addEventListener('hashchange',()=>{if(!on&&NET.geht()&&raumLink()&&!$('setup').hidden)menu('frei')});
// Spielstand über einen Seiten-Reload retten
const hot=window.claude?.hot,start=d=>{if(d?.G?.pl)begin(modern(d.G))};
hot?.snapshot?.(()=>({G:document.body.classList.contains('setup')?null:store.get()}));
hot?.ready?hot.ready(start):start(hot?.data);
window.__G=()=>G;
}
