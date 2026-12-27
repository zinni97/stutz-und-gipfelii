// Stil 5 «Bijou»: die Schweiz als Schmuckstück in der Vitrine einer Privatbank.
// Der Emmentaler ist ein Goldbarren, die Alpen sind Bergkristall, die Tannen Smaragde, die Seen Saphire. Schwarzer Marmor, Goldschrift, Glitzern.
STILE.bijou = K => {
const {T,V,root,anim,LM,d,canvas}=K, rnd=K.rnd(41);
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fbm=(x,y)=>ns(x,y)*.5+ns(x*2.1,y*2.1)*.27+ns(x*4.3,y*4.3)*.15+ns(x*8.7,y*8.7)*.08;
const GOLD='#d9a441',HELL='#f0c96a',BRONZE='#9a6a32',PERL='#f6f1e7',ONYX='#1c1a20',RUBIN='#b3122d',SMARAGD='#0c7a4c',SAPHIR='#1a4bb3';

// Jede Farbe der Modelle wird zu einem edlen Werkstoff: Metall, Email und Edelstein, oder Licht
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),keep=new Set(SEATS.map(s=>s.c)),memo={};
const stoff=c=>keep.has(c)?[c,'gem']:memo[c]??=(()=>{const[r,g,b]=rgb(c),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx-mn<.01?0:(mx-mn)/(1-Math.abs(2*l-1)),e=mx-mn||1,hue=(mx===r?((g-b)/e+6)%6:mx===g?(b-r)/e+2:(r-g)/e+4)*60;
  if(c==='#39505f')return['#ffd98a','glow']; // Fenster leuchten
  if(s<.3||l>.9)return l>.8?[PERL,'gem']:l>.6?['#e9d6a6','metal']:l>.46?['#cfd3d8','metal']:[ONYX,'gem'];
  if(hue<18||hue>=320)return l>.62?['#e79ab0','gem']:[l<.33?'#6e0f1f':RUBIN,'gem'];
  if(hue<64)return[l>.62?HELL:l>.4?GOLD:BRONZE,'metal'];
  if(hue<170)return[l>.5?'#2fae74':SMARAGD,'gem'];
  if(hue<262)return[l>.62?'#8fc9ee':SAPHIR,'gem'];
  return['#6a3fa8','gem']})();
const ART={metal:{metalness:1,roughness:.3},gem:{metalness:.12,roughness:.13},glow:{}};
const std=o=>new T.MeshStandardMaterial(o),cache={};
const M=c=>{if(typeof c!=='string')return c;const[q,k]=stoff(c);return cache[k+q]??=Object.assign(k==='glow'?new T.MeshBasicMaterial({color:q}):std({color:q,...ART[k]}),{userData:{kind:k}})};
const mesh=(g,c,x=0,y=0,z=0,p=root)=>{const m=new T.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const h={mesh,box:(w,q,e,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,q,e),c,x,y+q/2,z,p),cyl:(a,b,q,n,c,x,y,z,p)=>mesh(new T.CylinderGeometry(a,b,q,n<7?n:Math.max(n,14)),c,x,y+q/2,z,p),
  ball:(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,14,10),c,x,y,z,p),cone:(r,q,n,c,x,y,z,p)=>mesh(new T.ConeGeometry(r,q,n),c,x,y+q/2,z,p),dome:(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,20,10,0,7,0,1.6),c,x,y,z,p),
  roof(w,q,e,c,x,y,z,p){const s=new T.Shape([[-w/2,0],[0,q],[w/2,0]].map(a=>new T.Vector2(...a))),g=new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:false});g.translate(0,0,-e/2);return mesh(g,c,x,y,z,p)},
  mansard(w,q,e,c,x,y,z,p){const g=new T.BoxGeometry(w,q,e),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*.82);a.setZ(i,a.getZ(i)*.6)}g.computeVertexNormals();return mesh(g,c,x,y+q/2,z,p)},
  mound:(r,q,c,x,y,z,p)=>{const g=new T.SphereGeometry(r,24,8,0,7,0,1.6);g.scale(1,q/r*1.25,1);return mesh(g,'#2fae74',x,y,z,p)},
  // Fels wird zum Rauchquarz
  rock(r,q,c,x,y,z,p){const g=new T.Group();g.position.set(x,y,z);p.add(g);for(const[a,b,k,t]of[[0,0,1,0],[.45,.2,.6,.3],[-.4,-.25,.55,-.35],[.1,-.45,.45,.2]]){const m=mesh(spitz(r*.5*k,q*k),'#8d8590',a*r,0,b*r,g);m.rotation.z=-t;m.rotation.y=a*7}return g},
  wheel(g){mesh(new T.CylinderGeometry(1.05,1.05,.75,40,1,false,.5,5.6),GOLD,0,.375,0,g);for(const a of[.5,.5+5.6]){const m=mesh(new T.PlaneGeometry(1.05,.75),std({color:HELL,metalness:1,roughness:.2,side:T.DoubleSide}),Math.sin(a)*.525,.375,Math.cos(a)*.525,g);m.rotation.y=a-Math.PI/2}
    for(const[x,z,r]of[[-.5,.3,.13],[-.3,-.5,.17],[.3,-.6,.1],[-.7,-.2,.09]])mesh(new T.CircleGeometry(r,18).rotateX(-Math.PI/2),BRONZE,x,.756,z,g)},
  spray:std({color:'#fff6d8',emissive:'#f3cf7a',emissiveIntensity:.55,transparent:true,opacity:.82,roughness:.3}),foam:std({color:'#eaf6ff',roughness:.1,metalness:.2}),pool:'#3f8be0'};
// Kristall: sechseckige Säule mit Spitze, hart facettiert
function spitz(r,q,stumpf){const a=new T.CylinderGeometry(r*.9,r,q*(stumpf?1:.78),6,1).translate(0,q*(stumpf?.5:.39),0).toNonIndexed(),P=[...a.attributes.position.array];if(!stumpf)P.push(...new T.ConeGeometry(r*.9,q*.22,6).translate(0,q*.89,0).toNonIndexed().attributes.position.array);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
// Rheinfall: Brillanten statt Wasser
{const t=canvas(256,256,x=>{const r=K.rnd(77);x.fillStyle='#bfe2f5';x.fillRect(0,0,256,256);for(let i=0;i<240;i++){const a=r()*256,b=r()*256,l=24+r()*90,w=1+r()*5;x.fillStyle=r()<.75?`rgba(255,255,255,${.3+r()*.6})`:`rgba(240,200,110,${.3+r()*.4})`;for(const o of[0,-256])x.fillRect(a,b+o,w,l)}});t.wrapS=t.wrapT=T.RepeatWrapping;h.water=std({map:t,roughness:.1,metalness:.3,side:T.DoubleSide,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.3});anim.push(q=>{t.offset.y=q*.55%1})}
const VC={metal:std({vertexColors:true,...ART.metal}),gem:std({vertexColors:true,...ART.gem}),glow:new T.MeshBasicMaterial({vertexColors:true})},mine=new Set();
h.bake=g=>{let a=null;for(const m of Object.values(cache))mine.add(m);for(const k in VC){const q=K.bake(g,m=>mine.has(m)&&m.userData.kind===k?m.color:null,VC[k]);if(q&&k==='glow')q.castShadow=q.receiveShadow=false;a??=q}return a};
const gold1=g=>K.bake(g,m=>mine.add(m)&&m.color,VC.metal); // alles in ein Stück Metall giessen
const mo=modelle(h,T,anim);
const facet=(P,ix,colOf,flip)=>{const a=[],c=[],A=V(),B=V(),D=V(),n=V(),m=V(),q=new T.Color();
  for(let i=0;i<ix.length;i+=3){A.fromArray(P,ix[i]*3);B.fromArray(P,ix[i+1]*3);D.fromArray(P,ix[i+2]*3);n.subVectors(B,A).cross(m.subVectors(D,A)).normalize();m.copy(A).add(B).add(D).divideScalar(3);const f=flip(m,n);if(f)n.negate();q.set(colOf(m,n,i/3));
    for(const v of f?[A,D,B]:[A,B,D]){a.push(v.x,v.y,v.z);c.push(q.r,q.g,q.b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g};

// Licht der Vitrine, schwarzer Marmor mit Goldadern
root.add(new T.HemisphereLight('#dfe4ff','#4a3524',.5));K.lamp(root,'#fff1dc',2.7,-20,30,14,4);
const adern=(x,r,n,w,h2,farben)=>{x.lineCap='round';for(let i=0;i<n;i++){let a=r()*w,b=r()*h2,q=r()*6.3;x.strokeStyle=farben[i%farben.length];x.lineWidth=(.3+r()*r()*2.2)*w/1024;x.beginPath();x.moveTo(a,b);for(let j=0;j<26;j++){q+=(r()-.5)*1.1;a+=Math.cos(q)*w/34;b+=Math.sin(q)*w/34;x.lineTo(a,b);if(r()<.08){x.stroke();x.beginPath();x.moveTo(a,b);q+=(r()-.5)*2}}x.stroke()}};
const marmor=canvas(1024,1024,x=>{x.fillStyle='#0b090d';x.fillRect(0,0,1024,1024);adern(x,K.rnd(9),70,1024,1024,['rgba(212,170,82,.38)','rgba(255,255,255,.08)','rgba(212,170,82,.18)','rgba(190,190,210,.1)'])});marmor.wrapS=marmor.wrapT=T.RepeatWrapping;marmor.repeat.set(8,8);
const table=mesh(new T.PlaneGeometry(420,420).rotateX(-Math.PI/2),std({map:marmor,roughness:.5,envMapIntensity:.14}),0,-2.75,0);table.castShadow=false;

// Boden: weisser Marmor, Strassen als Goldeinlage, Seen in Gold gefasst
const wood=(x,z)=>fbm(x*.3+5,z*.3+2);
const trees=K.spots(430,.55,.9,21,(x,z)=>wood(x,z)>.47&&d.peak(x,z)>.25),oaks=K.spots(70,1.1,.7,77,(x,z)=>wood(x,z)<.47&&d.peak(x,z)>.3&&trees.every(t=>Math.hypot(t[0]-x,t[1]-z)>.6));
const huts=K.spots(60,1,.7,5,(x,z)=>d.peak(x,z)>.3&&(d.road(x,z)<3||fbm(x*.21+31,z*.21+7)>.56)&&[...trees,...oaks].every(t=>Math.hypot(t[0]-x,t[1]-z)>.6));
const eis=new T.CatmullRomCurve3(K.ice.map(([x,z])=>V(x,0,z)));
const [gg,gt]=K.ground(x=>{x.fillStyle='#f3eee6';x.fillRect(-36,-24,72,48);x.save();x.translate(-36,-24);adern(x,K.rnd(5),150,72,48,['rgba(120,112,125,.28)','rgba(170,160,150,.3)','rgba(201,160,74,.4)','rgba(90,86,100,.16)']);x.restore();
  const gold=(w,f=1)=>{x.strokeStyle='#8d6a26';x.lineWidth=w+.12*f;x.stroke();x.strokeStyle='#e2bb62';x.lineWidth=w;x.stroke();x.strokeStyle='#f8e3a4';x.lineWidth=w*.3;x.stroke()};
  // Einlegearbeiten: Onyxrauten und Goldsterne
  K.spots(54,2.2,0,9,(a,b)=>d.peak(a,b)>.5&&d.mark(a,b)>.6&&d.tile(a,b)>.6&&d.road(a,b)>1.3&&d.lake(a,b)>.8).forEach(([a,b,r],i)=>{x.save();x.translate(a,b);const k=.42+r*.3;x.scale(k,k);x.lineJoin='miter';
    if(i%2){x.beginPath();x.moveTo(0,-1);x.lineTo(.62,0);x.lineTo(0,1);x.lineTo(-.62,0);x.closePath();x.fillStyle='#17141a';x.fill();x.strokeStyle='#d9b25a';x.lineWidth=.13;x.stroke();x.beginPath();x.moveTo(0,-.5);x.lineTo(.31,0);x.lineTo(0,.5);x.lineTo(-.31,0);x.closePath();x.lineWidth=.07;x.stroke()}
    else{x.fillStyle='#d9b25a';x.beginPath();for(let j=0;j<16;j++){const q=j*Math.PI/8,l=j%2?.24:j%4?.62:1;x.lineTo(Math.sin(q)*l,-Math.cos(q)*l)}x.closePath();x.fill();x.fillStyle='#17141a';x.beginPath();x.arc(0,0,.13,0,7);x.fill()}x.restore()});
  x.lineJoin=x.lineCap='round';
  // Gletscherbett, Flüsse, Seeufer
  K.line(x,eis.getPoints(60));gold(2.3);x.strokeStyle='#dcefff';x.lineWidth=1.9;x.stroke();
  for(const r of K.rivers){K.line(x,r);gold(.9);x.strokeStyle=SAPHIR;x.lineWidth=.56;x.stroke();x.strokeStyle='#5b8fe6';x.lineWidth=.16;x.stroke()}
  K.lakes.forEach(l=>{K.line(x,l,1);gold(.62)});
  // Strassen: Goldband mit Perlen, Passstrasse in Roségold
  const lp=K.loop.getPoints(400),pp=K.pass.getPoints(120);K.line(x,pp);x.strokeStyle='#8a5a44';x.lineWidth=.84;x.stroke();x.strokeStyle='#e0a585';x.lineWidth=.7;x.stroke();x.strokeStyle='#f6d2bd';x.lineWidth=.2;x.stroke();
  K.line(x,lp,1);gold(1.14);x.fillStyle='#fffaf0';for(let i=0;i<300;i++){const p=K.loop.getPointAt(i/300);x.beginPath();x.arc(p.x,p.z,.09,0,7);x.fill()}});
const gm=mesh(gg,std({map:gt,roughness:.28,envMapIntensity:.5}),0,.005,0);gm.castShadow=false;gm.userData.ground=1;
// Goldbarren mit Käselöchern und Punze
const body=mesh(K.slab(0,2.1,.22),std({color:GOLD,metalness:1,roughness:.34}),0,-2.36,0);body.userData.ground=1;mesh(K.slab(.2,.34,.1),std({color:HELL,metalness:1,roughness:.22}),0,-2.72,0);
const hole=canvas(128,128,x=>{const g=x.createRadialGradient(64,84,6,64,58,62);g.addColorStop(0,'#c08a2a');g.addColorStop(.6,'#8a5c14');g.addColorStop(.93,'#553608');g.addColorStop(1,'#f5d78a');x.fillStyle=g;x.beginPath();x.arc(64,64,62,0,7);x.fill()}),hm=std({map:hole,transparent:true,roughness:.4,metalness:.6});
let vorn=0;K.edge.forEach((e,i)=>{if(e[1]-Math.abs(e[0]+4)*.15>K.edge[vorn][1]-Math.abs(K.edge[vorn][0]+4)*.15)vorn=i});const NE=K.edge.length,frei=i=>{const q=((i-vorn)%NE+NE)%NE;return q>4&&q<NE-4};
{const P=[],N=[],U=[],o=new T.Object3D();for(let i=0;i<NE;i++){if(rnd()<.4||!frei(i))continue;const r=.12+rnd()*rnd()*.5,[a,b]=K.edge[i],[n,m]=K.rim[i],g=new T.CircleGeometry(r,20).toNonIndexed();o.position.set(a+n*.235,-.5-r-rnd()*(1.2-r),b+m*.235);o.rotation.y=Math.atan2(n,m);o.updateMatrix();g.applyMatrix4(o.matrix);
    P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));mesh(g,hm).castShadow=false}
{const P=[],U=[],ix=[],n=6;let dir=1;{const a=K.edge[(vorn+1)%NE],b=K.edge[(vorn-1+NE)%NE];if(a[0]<b[0])dir=-1}
  for(let j=0;j<=n;j++){const i=((vorn+(j-n/2)*dir)%NE+NE)%NE,[a,b]=K.edge[i],[p,q]=K.rim[i];for(const y of[-1.55,-.72]){P.push(a+p*.245,y,b+q*.245);U.push(j/n,y>-1?1:0)}}
  for(let j=0;j<n;j++){const o=j*2;ix.push(o,o+2,o+1,o+1,o+2,o+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(ix);g.computeVertexNormals();
  const c=document.createElement('canvas');c.width=1024;c.height=128;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const f='800 $px "Playfair Display",Georgia,serif';
  const mal=()=>{const x=c.getContext('2d');x.clearRect(0,0,1024,128);x.textAlign='center';x.textBaseline='middle';x.strokeStyle='#4a3006';x.lineWidth=6;x.strokeRect(14,12,996,104);x.fillStyle='#4a3006';x.font=f.replace('$',58);x.fillText('EMMENTALER  ·  999,9  ·  FEINKÄSE',512,68);t.needsUpdate=true};mal();document.fonts.load(f.replace('$',58)).then(mal).catch(()=>{});
  const m=mesh(g,std({map:t,transparent:true,roughness:.5,metalness:.5,side:T.DoubleSide}));m.castShadow=false}

// Seen: geschliffene Saphire
const schliff=canvas(256,256,x=>{const r=K.rnd(13);x.fillStyle='#ffffff';x.fillRect(0,0,256,256);for(let i=0;i<8;i++)for(let j=0;j<8;j++){for(const o of[0,1]){x.fillStyle=`hsl(215 30% ${80+r()*20}%)`;x.beginPath();if(o){x.moveTo(i*32,j*32);x.lineTo(i*32+32,j*32);x.lineTo(i*32,j*32+32)}else{x.moveTo(i*32+32,j*32+32);x.lineTo(i*32+32,j*32);x.lineTo(i*32,j*32+32)}x.fill()}}});schliff.wrapS=schliff.wrapT=T.RepeatWrapping;schliff.repeat.set(.4,.4);
const see=std({color:'#1a4fd0',map:schliff,roughness:.08,metalness:.75,envMapIntensity:1.3});K.lakes.forEach(l=>{const m=mesh(new T.ShapeGeometry(K.shape(l)).rotateX(-Math.PI/2),see,0,.03,0);m.castShadow=false});
{const g=new T.Group();root.add(g);for(const[x,z,r]of[[-19.6,7.2,.4],[-17.2,6.6,-.5],[-15.2,7.4,.2],[14.6,-11.8,.9],[16.2,-9.6,-.4],[7.6,11,.6]]){const b=new T.Group();b.position.set(x,.04,z);b.rotation.y=r;g.add(b);h.box(.46,.1,.16,GOLD,0,0,0,b);h.cone(.2,.62,4,PERL,.05,.12,0,b).scale.z=.1;h.box(.03,.64,.03,GOLD,-.03,.1,0,b)}h.bake(g)}

// Alpen: Drusen aus Bergkristall, Rauchquarz und Amethyst
const funken=[],KP=[],KC=[],kc=new T.Color(),o3=new T.Object3D(),up=V(0,1,0);
const kristall=(x,z,r,q,nx,nz,farbe,stumpf)=>{const g=spitz(r,q,stumpf);o3.position.set(x,-.02,z);o3.quaternion.setFromUnitVectors(up,V(nx,1,nz).normalize());o3.rotateY(hs(x,z)*6);o3.updateMatrix();g.applyMatrix4(o3.matrix);const a=g.attributes.position.array;const w=new T.Color('#ffffff'),t=new T.Color('#2f6fc0');for(let i=0;i<a.length;i+=3){if(i%18===0){const u=hs(i+x*3,z*5+q);kc.set(farbe);if(!stumpf&&i>=a.length-162&&i<a.length-108)kc.set('#ffffff');else if(u>.6)kc.lerp(w,(u-.6)*1.6);else if(u<.35)kc.lerp(t,(.35-u)*1.1)}KP.push(a[i],a[i+1],a[i+2]);KC.push(kc.r,kc.g,kc.b)}if(!stumpf)funken.push([x+nx*q,q,z+nz*q])};
const eng=(x,z)=>Math.min(d.tile(x,z)-.35,d.road(x,z)-.85,d.lake(x,z)-.3,d.mark(x,z,['matterhorn','sphinx','ballon','seilbahn']),d.land(x,z)-.4,Math.hypot(x-LM.matterhorn[0],z-LM.matterhorn[1])-3.4);
const QUARZ=['#e6f4ff','#a6d6f7','#c9e8fb','#86c0f0','#b9a0f0','#ffffff','#8a7f95','#a8d8f8'];
const druse=(x,z,r,q,seed,stumpf)=>{const rr=K.rnd(seed);let top=0;for(const k of[.46,.34,.24]){if(eng(x,z)>r*k*.9||k<.3&&eng(x,z)>0||stumpf){top=q*(k>.4?1.12:.9);kristall(x,z,r*k,top,(rr()-.5)*.1,(rr()-.5)*.1,stumpf?'#d6ecfb':QUARZ[seed%3],stumpf);break}}
  for(let k=0;k<11;k++){const a=k/11*6.283+rr()*.5,e=r*(.5+rr()*.55),px=x+Math.cos(a)*e,pz=z+Math.sin(a)*e,w=r*(.17+rr()*.13);if(eng(px,pz)<w*.8)continue;kristall(px,pz,w,q*(.36+rr()*.42)*(1.15-e/r*.45),Math.cos(a)*(.16+rr()*.25),Math.sin(a)*(.16+rr()*.25),QUARZ[Math.floor(rr()*QUARZ.length)])}return top};
const gipfel=K.peaks.map(([x,z,r,q],i)=>druse(x,z,r,q,i*31+7));const joch=druse(LM.sphinx[0],LM.sphinx[1],1.9,3.1,977,true);
const eisglanz=std({vertexColors:true,flatShading:true,roughness:.1,metalness:.6,envMapIntensity:1.2,emissive:'#4f86c4',emissiveIntensity:.16});
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(KP,3));g.setAttribute('color',new T.Float32BufferAttribute(KC,3));g.computeVertexNormals();mesh(g,eisglanz)}
// Hügel im Jura: Cabochons aus Jade
K.hills.forEach(([x,z,r,q])=>{const g=new T.SphereGeometry(r*.9,28,10,0,7,0,1.57);g.scale(1,q/r*.9,1);mesh(g,std({color:'#14895c',roughness:.12,metalness:.6}),x,0,z);mesh(new T.TorusGeometry(r*.9,.06,6,40).rotateX(Math.PI/2),GOLD,x,.04,z)});
// Matterhorn: ein einziger grosser Schliff, Ostwand klar, Nordwand Rauchquarz, auf goldenem Sockel
{const m=LM.matterhorn,g=new T.Group();g.position.set(m[0],0,m[1]);g.scale.setScalar(m[2]);g.userData.joke='matterhorn';root.add(g);const N=hornNetz(12,3,0,.8);
  mesh(facet(N.pos,N.ix,(c,n,i)=>{const a=N.info[N.ix[i*3]],b=N.info[N.ix[i*3+2]],f=a[0],t=(a[1]+b[1])/2,r=hs(i*.73,f*3.1);return t>.88?'#ffffff':f===3?r>.66?'#ffffff':r>.33?'#cfe6fa':'#eaf5ff':f===0?r>.66?'#3d3a55':r>.33?'#4b4766':'#2f2c45':'#8f9ab8'},
    (c,n)=>n.x*(c.x-.1-.8*c.y/6.5-.44*Math.pow(Math.min(1,Math.max(0,(c.y/6.5-.74)/.26)),1.5))+n.z*(c.z+.1)<0),eisglanz,0,0,0,g);
  // Absperrkordel: das Matterhorn ist nur für geladene Gäste
  const st=[[-1.5,2.75],[-.5,2.95],[.55,2.9],[1.5,2.6]];st.forEach(([x,z])=>{h.cyl(.045,.045,.5,8,GOLD,x,0,z,g);h.ball(.075,GOLD,x,.54,z,g);h.cyl(.11,.13,.05,12,GOLD,x,0,z,g)});
  for(let i=0;i<3;i++){const a=V(st[i][0],.48,st[i][1]),b=V(st[i+1][0],.48,st[i+1][1]);mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).setY(.26),b),10,.035,6),RUBIN,0,0,0,g)}
  funken.push([m[0]+1.75*m[2],6.6*m[2],m[1]])}
// Wahrzeichen
for(const i in mo.marks){const[x,z,s]=LM[i],g=new T.Group();g.position.set(x,i==='sphinx'?joch-.05:0,z);g.scale.setScalar(s);g.userData.joke=i;root.add(g);
  if(i==='seilbahn'){const p=K.peaks[1];mo.marks[i](g,V(p[0]-x-.35,Math.max(2,gipfel[1]*.8),p[1]-z))}else mo.marks[i](g);
  if(i==='jet'){h.cyl(.2,.26,.62,16,SMARAGD,0,.1,0,g);h.cyl(.08,.2,.3,16,SMARAGD,0,.72,0,g);h.cyl(.085,.085,.22,16,HELL,0,1,0,g);h.box(.3,.26,.02,PERL,0,.26,.255,g)} // Champagner statt Seewasser
  h.bake(g)}
// Aletschgletscher: ein Fluss aus Brillanten
{const n=330,g=new T.OctahedronGeometry(.2,0).scale(1,.62,1),m=new T.InstancedMesh(g,std({flatShading:true,roughness:.06,metalness:.9,envMapIntensity:1.5}),n),c=new T.Color();for(let i=0;i<n;i++){const t=Math.pow(rnd(),.8),p=eis.getPointAt(t),q=eis.getTangentAt(t),w=(.7+.7*Math.sin(Math.min(1,t*1.5)*1.57)-.42*t)*(t>.9?Math.sqrt((1-t)*10+.04):1),u=(rnd()*2-1)*.82;
    o3.position.set(p.x-q.z*u*w,.11+rnd()*.05,p.z+q.x*u*w);o3.rotation.set(0,rnd()*6,0);o3.scale.setScalar(.7+rnd()*.9);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);m.setColorAt(i,c.set(['#ffffff','#e6f4ff','#bfe0fa'][i%3]));if(i%40===0)funken.push([o3.position.x,.5,o3.position.z])}
  m.castShadow=true;m.userData.joke='gletscher';root.add(m)}

// Smaragdtannen, Perlenbäume, Goldhäuschen
const inst=(geo,mat,list,f)=>{const m=new T.InstancedMesh(geo,mat,list.length),c=new T.Color();list.forEach((s,i)=>{o3.position.set(s[0],0,s[1]);o3.rotation.set(0,s[2]*6.3,0);o3.scale.setScalar(1);f(o3,s,c.set('#ffffff'),i);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);m.setColorAt(i,c)});m.castShadow=m.receiveShadow=true;root.add(m);return m};
const stein=()=>std({color:'#ffffff',flatShading:true,roughness:.12,metalness:.7,envMapIntensity:1.3}),gelb=()=>std({color:'#ffffff',metalness:1,roughness:.3});
inst(new T.OctahedronGeometry(.25,0).scale(1,2,1).translate(0,.62,0),stein(),trees,(o,s,c,i)=>{const k=.72+s[2]*.5;o.scale.set(k,k*(1+s[2]*.3),k);c.set(['#0c7a4c','#10915a','#0a6a48','#2fae74'][i%4]);if(i%23===0)funken.push([s[0],1.2*k,s[1]])});
inst(new T.CylinderGeometry(.03,.03,.2,5).translate(0,.1,0),gelb(),trees,(o,s,c)=>c.set(GOLD));
inst(new T.IcosahedronGeometry(.26,0).translate(0,.52,0),stein(),oaks,(o,s,c,i)=>{o.scale.setScalar(.85+s[2]*.5);c.set(['#f6f1e7','#e79ab0','#f0c96a'][i%3])});inst(new T.CylinderGeometry(.03,.04,.3,5).translate(0,.15,0),gelb(),oaks,(o,s,c)=>c.set(GOLD));
const rot=(o,s)=>{o.rotation.y=(s[2]-.5)*1.1};
inst(new T.BoxGeometry(.42,.26,.34).translate(0,.13,0),gelb(),huts,(o,s,c)=>{rot(o,s);c.set(s[2]>.5?HELL:GOLD)});
inst(new T.ConeGeometry(.42,.24,4,1).rotateY(Math.PI/4).scale(1,1,.86).translate(0,.38,0),stein(),huts,(o,s,c)=>{rot(o,s);c.set(s[2]>.35?RUBIN:ONYX)});
// Goldene Kälber auf der Weide
const near=(x,z,l,r)=>l.every(t=>Math.hypot(t[0]-x,t[1]-z)>r);
{const g=new T.Group();mo.cow(g);inst(gold1(g).geometry,VC.metal,K.spots(18,1.2,.4,83,(x,z)=>d.peak(x,z)>.6&&near(x,z,[...trees,...oaks,...huts],.6)),o=>o.scale.setScalar(.32))}
// Glitzern
{const stern=canvas(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,250,225,.8)');g.addColorStop(.4,'rgba(255,240,190,.12)');g.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='rgba(255,255,255,.95)';for(const[a,b]of[[30,2],[2,1.6]]){x.beginPath();x.ellipse(32,32,a,b,0,0,7);x.fill();x.beginPath();x.ellipse(32,32,b,a,0,0,7);x.fill()}});
  [0,1,2].forEach(k=>{const P=[];funken.forEach((f,i)=>{if(i%3===k)P.push(f[0],f[1]+.12,f[2])});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.PointsMaterial({map:stern,size:1.5,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending});root.add(new T.Points(g,m));anim.push(t=>{m.opacity=.15+.85*Math.pow(Math.abs(Math.sin(t*.9+k*2.1)),3)})})}

// Leuchtkästen der Vitrine: sie spiegeln sich in Gold und Kristall
const licht=s=>{const kasten=(w,q,x,y,z,k,c='#fff4de')=>{const m=new T.Mesh(new T.PlaneGeometry(w,q),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  kasten(14,9,-7,15,5,7);kasten(3,16,11,10,9,5);kasten(16,2.2,0,9,-14,6);kasten(2.2,12,-15,5,-6,4.5,'#ffe2b0');kasten(9,1.6,3,3,16,3.5);kasten(1.4,8,15,3,-8,4,'#dfe8ff');kasten(24,1,0,-2.5,15,1.6,'#ffd9a0')};
// Tafeln: schwarzer Lack, Goldschrift
const font='800 $px "Playfair Display",Georgia,"Times New Roman",serif';
const bg=canvas(256,256,x=>{const g=x.createRadialGradient(128,120,10,128,128,190);g.addColorStop(0,'#33283a');g.addColorStop(.55,'#17121c');g.addColorStop(1,'#07060a');x.fillStyle=g;x.fillRect(0,0,256,256)});
const goldtext=x=>{const g=x.createLinearGradient(0,60,0,330);g.addColorStop(0,'#fbe9ae');g.addColorStop(.5,'#e0b250');g.addColorStop(1,'#f6dc92');return g};
return {...mo,font,bg,env:K.env('#d6cdbf','#b3a696','#3f342a',1,licht),tone:T.ACESFilmicToneMapping,exposure:1.12,foto:[.45,1.3],die:'#f8ecc8',rimColor:'#d9b25a',
  side:()=>std({color:'#d9b25a',metalness:.9,roughness:.3}),top:m=>std({map:m,roughness:.22,envMapIntensity:.35}),
  paint(x,t){const c=t.p?GROUPS[t.g].c:t.c,dk=K.PALE.includes(c);x.fillStyle='#131116';x.fillRect(0,0,640,520);
    if(t.p){x.fillStyle=c;x.fillRect(0,352,640,168);x.fillStyle='#e0b250';x.fillRect(0,346,640,8);x.strokeStyle='#e0b250';x.lineWidth=5;x.strokeRect(20,20,600,308);x.fillStyle=c;x.fillRect(20,20,600,26);x.strokeRect(20,20,600,26)}
    else{x.strokeStyle=c;x.lineWidth=26;x.strokeRect(13,13,614,494);x.strokeStyle='#e0b250';x.lineWidth=4;x.strokeRect(36,36,568,448)}
    x.fillStyle=goldtext(x);K.fit(x,t.n,font,540,t.p?250:250,134,320,t.p?192:196);x.fillStyle=t.p?'#ffffff':'#f6efdf';K.fit(x,t.p?t.p+'.–':t.s.replace(/ /g,'\u00a0'),font,540,130,t.p?118:74,320,t.p?440:404)},
  piece:(g,k,c)=>{keep.add(c);mo.piece(g,k,c)},
  helvetia:g=>{mo.helvetia(g);h.ball(.045,RUBIN,0,1.86,.19,g);for(let i=0;i<7;i++){const a=(i-3)*.42;h.ball(.035,PERL,Math.sin(a)*.2,1.5-Math.cos(a)*.06,Math.cos(a)*.2,g)}h.bake(g)},
  // Berta trägt Sonnenbrille, Perlen und ein Krönchen
  cow(g){mo.cow(g);h.box(.05,.13,.42,'#111111',.855,.9,0,g);for(const z of[-.19,.19])h.box(.24,.13,.03,'#111111',.75,.9,z,g);for(let i=0;i<9;i++){const a=(i-4)*.36;h.ball(.06,PERL,.46+Math.cos(a)*.02,.6-Math.cos(a)*.2,Math.sin(a)*.3,g)}
    h.cyl(.13,.11,.09,12,HELL,.6,1.08,0,g);for(let i=0;i<5;i++)h.cone(.035,.1,4,HELL,.6+Math.cos(i*1.257)*.1,1.17,Math.sin(i*1.257)*.1,g);h.ball(.035,RUBIN,.6,1.2,0,g);h.bake(g)},
  house:(p,l)=>h.bake(mo.house(p,l)),flag:(p,c)=>{keep.add(c);const g=new T.Group();p.add(g);mo.flag(g,c);h.bake(g)}};
};
