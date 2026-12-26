// Brett-Kern: Route, Kamera, Figuren, Würfel, Stilwechsel. Das Aussehen steckt in stil-*.js.
const STILE = {};
const B = (() => {
const T = THREE, V = (x,y,z)=>new T.Vector3(x,y,z), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = document.getElementById('c');
const R = new T.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
const S = new T.Scene(), cam = new T.PerspectiveCamera(32,1,2,600);

// ---------- Route ----------
const raw=[[-19,8],[-17.5,2.5],[-13,-3],[-8.5,-8],[-3.5,-10.5],[1.5,-10],[6,-12],[11,-10.5],[15,-8],[16.8,-3],[20.5,-.5],[19.5,4.5],[14.5,6],[11.5,11],[6,11.2],[2.5,8],[-2,9.2],[-6.5,11.5],[-12,10.5],[-15.5,10.8]];
let loop=new T.CatmullRomCurve3(raw.map(([x,z])=>V(x,0,z)),true,'centripetal');
const GAP=4.4, TS=1.1, k=OUT*GAP/loop.getLength(); // Feldabstand und Schildgrösse
loop=new T.CatmullRomCurve3(raw.map(([x,z])=>V(x*k,0,z*k)),true,'centripetal'); loop.arcLengthDivisions=600;
const pos=[]; for(let i=0;i<OUT;i++)pos.push(loop.getPointAt(i/OUT));
const pass=new T.CatmullRomCurve3([pos[FORK],V(-8.57,0,-6.36),V(-4.15,0,-2.21),V(2.21,0,-3.87),V(5.8,0,.83),V(4.15,0,5.8),pos[JOIN]],false,'centripetal');
const PN=TILES.length-OUT; for(let i=1;i<=PN;i++)pos.push(pass.getPointAt(i/(PN+1)));
const N=150, edge=[], rim=[]; // edge: Landkante [x,z], rim: Normalen nach aussen
for(let i=0;i<N;i++){const p=loop.getPointAt(i/N),t=loop.getTangentAt(i/N);edge.push([p.x+t.z*3.1,p.z-t.x*3.1]);rim.push([t.z,-t.x])}
const smooth=p=>new T.CatmullRomCurve3(p.map(([x,z])=>V(x,0,z)),true).getPoints(60).map(q=>[q.x,q.z]);
const lakes=[[[-25.2,9.6],[-22.8,5.9],[-17.8,4.9],[-13.6,6.6],[-14.4,9.2],[-18.2,8.6],[-22.6,11.6]], // Genfersee
  [[-2.5,1.7],[-1.4,.1],[.8,-1],[2.9,-.4],[3.3,1.9],[1.5,3.8],[-1,3.4]], // Vierwaldstättersee
  [[12.3,-14],[14.2,-13.7],[16.8,-11],[17.3,-8.6],[15.9,-8.1],[13.6,-10.8]], // Zürichsee
  [[6.1,11.8],[7.3,9.6],[8.7,9.9],[8.6,12],[7.3,12.9]], // Luganersee
  [[14.1,11.6],[14.3,9.7],[16.2,9],[17.7,9.8],[17.5,11.6],[15.8,12.1]], // Stausee
  [[5.1,-10],[6.7,-10.4],[8.4,-9.9],[8.1,-8.6],[6.3,-8.4]]].map(smooth); // Rheinfallbecken
const flow=p=>new T.CatmullRomCurve3(p.map(([x,z])=>V(x,0,z))).getPoints(60).map(q=>[q.x,q.z]);
const rivers=[[[-9.7,12.6],[-11.6,12],[-13.3,10.6],[-14.6,8.4]],[[-1.8,1.6],[-4.6,.6],[-7.4,-1.4],[-11,-2.6],[-12.9,-5.4],[-13,-9.4],[-10.2,-11.6],[-9.75,-14],[-10.9,-17.5]]].map(flow);
const peaks=[[-11.8,7.4,2.1,3.5],[-8.6,5.4,2.4,4.2],[-5,4.8,1.9,2.6],[-6.6,3,1.7,2.7],[-1.4,6,1.8,3],[11.2,1.9,2.4,5.1],[13.9,4.9,2.2,4.4],[11.4,7.3,2,3.6],[14.8,-1,1.9,3.8],[17.9,2.6,2.1,4.4],[16.3,6.5,1.7,3.1]];
const hills=[[-14.6,-3.4,1.9,1.5],[-16.8,1.3,1.7,1.2],[-12.2,.4,1.8,1.3]];
// Wahrzeichen: id:[x,z,Massstab,Freiraum]
const LM={matterhorn:[-4.8,9.7,1.42,2],jet:[-23.1,9.3,1.05,.6],bundeshaus:[-10.6,-8.4,1.05,1.6],bruecke:[-.5,1,1.05,1.7],fall:[6.7,-11.2,1.2,1.6],muenster:[11,-9.6,1.2,1.3],kloster:[19.7,-8.4,1.15,1.3],burg:[11.1,12.7,1.05,1.7],
  sphinx:[-.1,7.9,1.15,1.2],chillon:[-20,11.3,1.1,1.2],kaese:[-3.6,-7.2,1.2,1.3],uhr:[-16.9,-1.6,1.15,1],turm:[pos[8].x-.2,pos[8].z-2.05,.95,1],hotel:[19.2,7.4,1.1,1.4],bunker:[.4,10.3,1,1.1],zug:[18.4,-3,1.2,2.7],
  dampfer:[1.2,2,1,.1],staumauer:[15.8,12,1.05,1.8],salz:[1.9,-10.9,1.05,1.6],badi:[25.6,2.3,1.1,2.1],kreisel:[-1.4,-11.4,1,1.5],seilbahn:[-13.4,3.5,1,.9],ballon:[-17.2,9.6,1.1,0],gletscher:[-9.6,10.6,1,1.2]};
const meadow=V(8.6,0,-5.6), ice=[[-6.7,6.3],[-7.1,7.2],[-7.7,8.1],[-8.6,9.2],[-9.4,10.3],[-9.75,11.4],[-9.7,12.5]];

// ---------- Abstände für Bäume, Berge, Häuschen ----------
const roadP=[];for(let i=0;i<320;i++)roadP.push(loop.getPointAt(i/320));for(let i=0;i<=90;i++)roadP.push(pass.getPointAt(i/90));
const roadXZ=roadP.map(p=>[p.x,p.z]);
const inside=(x,z,e)=>{let c=false;for(let i=0,j=e.length-1;i<e.length;j=i++)if((e[i][1]>z)!=(e[j][1]>z)&&x<(e[j][0]-e[i][0])*(z-e[i][1])/(e[j][1]-e[i][1])+e[i][0])c=!c;return c};
const toPts=(x,z,e)=>{let m=1e9;for(let i=0;i<e.length;i++){const a=e[i][0]-x,b=e[i][1]-z,q=a*a+b*b;if(q<m)m=q}return Math.sqrt(m)};
const d={
  tile:(x,z)=>Math.min(...pos.map(p=>Math.hypot(Math.max(0,Math.abs(p.x-x)-1.5*TS),Math.max(0,Math.abs(p.z-z)-1.25*TS)))),
  road:(x,z)=>toPts(x,z,roadXZ), lake:(x,z)=>Math.min(...lakes.map(l=>inside(x,z,l)?0:toPts(x,z,l)),...rivers.map(r=>Math.max(0,toPts(x,z,r)-.35))),
  land:(x,z)=>inside(x,z,edge)?toPts(x,z,edge):0, mark:(x,z,skip=[])=>Math.min(Math.hypot(x-meadow.x,z-meadow.z)-1.5,skip.includes('gletscher')?9:toPts(x,z,ice)-1.45,...Object.entries(LM).filter(([i])=>!skip.includes(i)).map(([,m])=>Math.hypot(m[0]-x,m[1]-z)-m[3]*m[2])),
  peak:(x,z)=>Math.min(...[...peaks,...hills].map(p=>Math.hypot(p[0]-x,p[1]-z)-p[2])),
  label:(x,z,h)=>pos.some(p=>Math.abs(p.x-x)<1.95&&z>p.z&&z-p.z<1.45+h) // Baum würde Schild verdecken
};
const spots=(n,gap,h,seed,ok=()=>true)=>{const r=dice0(seed),a=[];for(let i=0;i<n*30&&a.length<n;i++){const x=(r()-.5)*70,z=(r()-.5)*46;
  if(!inside(x,z,edge)||d.tile(x,z)<.4||d.label(x,z,h)||toPts(x,z,edge)<.45||d.road(x,z)<.95||d.lake(x,z)<.4||d.mark(x,z)<.1||!ok(x,z)||a.some(q=>Math.hypot(q[0]-x,q[1]-z)<gap))continue;a.push([x,z,r()])}return a};
function dice0(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}

// ---------- Bausatz für die Stile ----------
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),c);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const shape=p=>new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)));
// Boden: Zeichenfläche in Brettkoordinaten (x,z)
const GW=36,GH=24,PX=innerWidth<821?40:54;
const ground=paint=>{const t=canvas(GW*2*PX,GH*2*PX,x=>{x.setTransform(PX,0,0,PX,GW*PX,GH*PX);paint(x)});const g=new T.ShapeGeometry(shape(edge));g.rotateX(-Math.PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+GW)/(2*GW),1-(p.getZ(i)+GH)/(2*GH));return [g,t]};
const line=(x,pts,closed)=>{x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p.x??p[0],p.z??p[1]));if(closed)x.closePath()};
const slab=(off,h,bev)=>{const g=new T.ExtrudeGeometry(shape(edge.map(([x,z],i)=>[x+rim[i][0]*off,z+rim[i][1]*off])),{depth:h,bevelEnabled:!!bev,bevelSize:bev||0,bevelThickness:bev||0,bevelSegments:3});g.rotateX(-Math.PI/2);return g};
const plateGeo=(()=>{const w=2.95,h=2.4,r=.2,s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.absarc(w/2-r,-h/2+r,r,-Math.PI/2,0);s.lineTo(w/2,h/2-r);s.absarc(w/2-r,h/2-r,r,0,Math.PI/2);s.lineTo(-w/2+r,h/2);s.absarc(-w/2+r,h/2-r,r,Math.PI/2,Math.PI);s.lineTo(-w/2,-h/2+r);s.absarc(-w/2+r,-h/2+r,r,Math.PI,Math.PI*1.5);
  const top=new T.ShapeGeometry(s,6),p=top.attributes.position,u=top.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);top.rotateX(-Math.PI/2);
  const body=new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:2,curveSegments:6});body.rotateX(-Math.PI/2);return {top,body}})();
const PALE=['#ffcc00','#ffffff','#7fb8d6','#e98a15'];
// Text in Zeilen, so gross wie möglich
function fit(x,t,font,w,h,max,cx,cy){const words=t.replace('St. ','St.\u00a0').replace('gletscher','- gletscher').replace(/-(?=Stau|de)/g,'- ').split(' ');let fs=max,L;
  for(;fs>20;fs-=2){x.font=font.replace('$',fs);L=[];for(const o of words){const l=L.at(-1),j=l&&(l.endsWith('-')?l+o:l+' '+o);if(l&&!(l.endsWith('-')&&o==='gletscher')&&x.measureText(j).width<=w)L[L.length-1]=j;else L.push(o)}
    if(Math.max(...L.map(l=>x.measureText(l).width))<=w&&L.length*fs*1.02<=h)break}
  x.textAlign='center';x.textBaseline='middle';L.forEach((l,j)=>x.fillText(l,cx,cy+(j-(L.length-1)/2)*fs*1.02))}
const env=(top,mid,low,f=1)=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({side:T.BackSide,color:new T.Color(f,f,f),map:canvas(8,128,x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,top);g.addColorStop(.5,mid);g.addColorStop(1,low);x.fillStyle=g;x.fillRect(0,0,8,128)})})));const p=new T.PMREMGenerator(R),t=p.fromScene(s,.03).texture;p.dispose();return t};
const lamp=(root,c,i,x,y,z,soft=3)=>{const s=new T.DirectionalLight(c,i);s.position.set(x*1.4,y*1.4,z*1.4);s.castShadow=true;s.shadow.mapSize.setScalar(innerWidth<821?2048:4096);s.shadow.normalBias=.04;s.shadow.radius=soft;Object.assign(s.shadow.camera,{left:-42,right:42,top:34,bottom:-34,near:1,far:120});root.add(s)};
// Unbewegte Bauteile eines Modells zu einem einzigen Netz verschmelzen (weniger Zeichenaufrufe)
function bake(g,colorOf,mat){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),P=[],Nn=[],C=[],gone=[],m4=new T.Matrix4();
  (function walk(o){if(o!==g&&o.userData.live)return;const c=o.isMesh&&!o.isInstancedMesh&&colorOf(o.material);if(c){const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld)),n=q.attributes.position.count;for(const v of q.attributes.position.array)P.push(v);for(const v of q.attributes.normal.array)Nn.push(v);for(let i=0;i<n;i++)C.push(c.r,c.g,c.b);gone.push(o)}o.children.forEach(walk)})(g);
  if(!P.length)return null;gone.forEach(o=>o.removeFromParent());const q=new T.BufferGeometry();for(const[n,a]of[['position',P],['normal',Nn],['color',C]])q.setAttribute(n,new T.Float32BufferAttribute(a,3));const m=new T.Mesh(q,mat);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const kit={ice,GW,GH,TS,rivers,bake,T,V,pos,loop,pass,edge,rim,lakes,peaks,hills,LM,meadow,d,spots,inside,rnd:dice0,canvas,shape,ground,line,slab,plateGeo,PALE,fit,env,lamp,calm};

// ---------- Stilwechsel ----------
// Ein Stil liefert {root,bg,env,anim[],bills[],tile(i,mesh…),deco(l,farbe),piece(k),cow(),die}
const built={},state=TILES.map(()=>({c:null,l:0}));let st=null,name='';
const LAY=(m,g)=>m.position.set(g[0],0,g[1]);
function build(n){const s=built[n]={anim:[],bills:[],root:new T.Group(),...{}};const o=STILE[n]({...kit,root:s.root,anim:s.anim,bills:s.bills});Object.assign(s,o);
  s.plates=TILES.map((t,i)=>{const g=new T.Group();g.position.set(pos[i].x,.03,pos[i].z);g.scale.setScalar(TS);g.userData.tile=i;const tx=canvas(640,520,()=>{}),c=tx.image,paint=()=>{const x=c.getContext('2d');x.clearRect(0,0,640,520);s.paint(x,t,i);tx.needsUpdate=true};paint();
    Promise.all([s.font,s.font2||s.font].map(f=>document.fonts.load(f.replace('$',60)))).then(paint).catch(()=>{});
    const side=s.side(),b=new T.Mesh(plateGeo.body,side),p=new T.Mesh(plateGeo.top,s.top(tx));p.position.y=.245;b.castShadow=b.receiveShadow=p.receiveShadow=true;const deco=new T.Group();deco.position.set(0,.25,-.16);g.add(b,p,deco);g.userData.side=side;g.userData.deco=deco;s.root.add(g);return g});
  state.forEach((_,i)=>apply(s,i));return s}
function apply(s,i){const g=s.plates[i],a=state[i],dc=g.userData.deco;g.userData.side.color.set(a.c||s.rimColor);dc.traverse(o=>{const b=s.bills.indexOf(o);if(b>=0)s.bills.splice(b,1)});dc.clear();if(a.c)s.flag(dc,a.c);if(a.l)s.house(dc,a.l)}
function setTile(i,c,l){state[i]={c:c||null,l:l||0};for(const n in built)apply(built[n],i)}
function setStyle(n){name=n;snap2=5;st=built[n]||build(n);if(!st.root.parent)S.add(st.root);for(const m in built)built[m].root.visible=m===n;S.background=st.bg;S.environment=st.env||null;R.toneMapping=st.tone||T.NoToneMapping;R.toneMappingExposure=st.exposure||1;pieces.forEach(p=>p&&dress(p));dress(berta);dice.forEach(q=>q.material.forEach(m=>m.color.set(st.die||'#ffffff')))}
function dress(g){g.userData.sets??={};for(const m in g.userData.sets)g.userData.sets[m].visible=m===name;if(!g.userData.sets[name]){const x=new T.Group(),nb=st.bills.length;g.userData.k==null?st.cow(x):st.piece(x,g.userData.k,g.userData.c);g.userData.sets[name]=x;g.userData.bills=(g.userData.bills||[]).concat(st.bills.slice(nb));g.add(x)}}

// ---------- Figuren ----------
const pieces=[],slot=s=>V([-.92,.92,-.92,.92][s],.31,[.17,.17,.92,.92][s]);
function addPiece(s,i,kind,col){const g=new T.Group();g.userData.k=kind;g.userData.c=col;S.add(g);pieces[s]=g;dress(g);place(s,i)}
function place(s,i){pieces[s].position.copy(pos[i]).add(slot(s))}
function clearPieces(){pieces.forEach(p=>{if(!p)return;S.remove(p);for(const n in built)built[n].bills=built[n].bills.filter(b=>!p.userData.bills?.includes(b))});pieces.length=0}
const berta=new T.Group();berta.userData.joke='berta';berta.position.copy(meadow);S.add(berta);
function setCow(i){const to=i==null?meadow:pos[i].clone().add(V(0,.28,.3));return tween(900,(t,f)=>{berta.position.lerpVectors(f,to,t);berta.position.y+=Math.sin(t*Math.PI)*2.5},berta.position.clone())}

// Porträt einer Figur im aktuellen Kunststil, als kleines Bild für die Auswahl
const bilder={};
function portrait(k,c){const id=name+k+c;if(bilder[id])return bilder[id];const n=112,s2=new T.Scene(),g=new T.Group(),nb=st.bills.length;s2.environment=st.env||null;st.piece(g,k,c);const eigen=st.bills.splice(nb);eigen.forEach(b=>b.rotation.set(-.2,0,0));s2.add(g,new T.HemisphereLight('#ffffff','#8d8470',name==='papier'?2.6:1.5));const l=new T.DirectionalLight('#fff4e2',name==='papier'?.6:2.2);l.position.set(-3,5,5);s2.add(l);g.rotation.y=name==='papier'?0:-.45;
  const bx=new T.Box3().setFromObject(g),m=bx.getCenter(new T.Vector3()),r=bx.getSize(new T.Vector3()).length()*.5,k2=new T.PerspectiveCamera(24,1,.1,50);k2.position.set(m.x,m.y+r*1.5,m.z+r*4.3);k2.lookAt(m);
  const rt=new T.WebGLRenderTarget(n*2,n*2),px=new Uint8Array(n*n*16),su=R.shadowMap.enabled,cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(s2,k2);R.readRenderTargetPixels(rt,0,0,n*2,n*2,px);R.setRenderTarget(null);R.setClearColor(cc,ca);rt.dispose();
  const cv2=document.createElement('canvas');cv2.width=cv2.height=n;const x=cv2.getContext('2d'),d2=x.createImageData(n,n),gm=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let q=[0,0,0,0];for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const o=((2*n-1-(j*2+b))*2*n+i*2+a)*4,al=px[o+3];for(let h=0;h<3;h++)q[h]+=px[o+h]*al;q[3]+=al}const o=(j*n+i)*4;for(let h=0;h<3;h++)d2.data[o+h]=q[3]?gm(q[h]/q[3]/255)*255:0;d2.data[o+3]=q[3]/4}
  x.putImageData(d2,0,0);return bilder[id]=cv2.toDataURL()}

// ---------- Animation ----------
const tw=[],api={speed:1};function tween(ms,fn,from){return new Promise(r=>tw.push({t0:performance.now(),ms:calm?60:ms/api.speed,fn,from,r}))}
async function hop(s,path){const p=pieces[s];for(const i of path){const to=pos[i].clone().add(slot(s));await tween(230,(t,f)=>{p.position.lerpVectors(f,to,t);p.position.y+=Math.sin(t*Math.PI)*.9},p.position.clone())}}
function fly(s,i){const p=pieces[s],to=pos[i].clone().add(slot(s));return tween(1000,(t,f)=>{const e=t*t*(3-2*t);p.position.lerpVectors(f,to,e);p.position.y+=Math.sin(e*Math.PI)*6},p.position.clone())}
const pip={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]};
const dieM=[3,4,1,6,2,5].map(n=>new T.MeshStandardMaterial({roughness:.4,map:canvas(128,128,x=>{x.fillStyle=n===1?'#d8232a':'#fff';x.fillRect(0,0,128,128);x.fillStyle=n===1?'#fff':'#231314';for(const[a,b]of pip[n]){if(n===1){x.fillRect(48,24,32,80);x.fillRect(24,48,80,32)}else{x.beginPath();x.arc(64+a*32,64+b*32,13,0,7);x.fill()}}})}));
const dice=[0,1].map(()=>{const m=new T.Mesh(new T.BoxGeometry(1.1,1.1,1.1),dieM);m.castShadow=true;m.visible=false;S.add(m);return m});
const upRot={1:[0,0,0],6:[Math.PI,0,0],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2]},Q=(...a)=>new T.Quaternion().setFromEuler(new T.Euler(...a));
async function roll(s,a){const o=pieces[s].position.clone();dice.forEach((q,i)=>{q.visible=true;q.userData.q=Q(.35,0,0).multiply(Q(...upRot[a[i]]))});
  await tween(950,t=>{const e=1-(1-t)**3;dice.forEach((q,i)=>{q.position.set(o.x+(i?.85:-.85)*(.3+.7*e),o.y+2.6+Math.sin(e*Math.PI)*2.6,o.z-.2);q.quaternion.copy(Q((1-e)*13,(1-e)*(i?9:-11),(1-e)*7)).multiply(q.userData.q)})})}
const hideDice=()=>dice.forEach(q=>q.visible=false);

// ---------- Kamera ----------
const C={az:0,pol:.78,tx:0,tz:0,flat:false,follow:false,fs:null,zoom:1},cur={pol:.78,dist:60,tx:0,tz:0,az:0};
let W=1,H=1,inset=[0,0,0,0];
function size(){W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.aspect=W/H}
addEventListener('resize',size);size();
function setInset(l,t,r,b){inset=[l,t,r,b]}
function fitD(){const w=Math.max(120,W-inset[0]-inset[2]),h=Math.max(120,H-inset[1]-inset[3]),t=Math.tan(cam.fov/2*Math.PI/180)*2;return Math.max((C.wide?75:66)/(t*w/H),(C.flat?46:40)/(t*h/H))}
let snap=true,snap2=5,fr=0;
function step(now){for(let i=tw.length-1;i>=0;i--){const a=tw[i],u=Math.min(1,(now-a.t0)/a.ms);a.fn(Math.max(0,u),a.from);if(u>=1){tw.splice(i,1);a.r()}}}
// Im Hintergrund ruht requestAnimationFrame. Bewegungen trotzdem abschliessen, sonst steht das Online-Spiel für alle
setInterval(()=>{if(document.hidden)step(performance.now())},120);
function frame(now){const t=now/1000;step(now);
  let tx=C.tx,tz=C.tz,dist=fitD()/C.zoom;if(C.follow&&pieces[C.fs]){tx=pieces[C.fs].position.x*.92;tz=pieces[C.fs].position.z;dist=Math.min(dist,(W<821?48:42)/C.zoom)}
  const e=calm||snap?1:.07;snap=false;for(const[k2,v]of[['tx',tx],['tz',tz],['dist',dist],['pol',C.flat?.001:C.pol],['az',C.flat?0:C.az]])cur[k2]+=(v-cur[k2])*e;
  if(tw.length||snap2-->0||++fr%4===0)R.shadowMap.needsUpdate=true;
  if(st){
    // Von oben gesehen würden hohe Häuser über die Ortsnamen kippen
    if(!st.bills.length){const f=Math.min(1,Math.max(0,1-cur.pol/.3));for(const g of st.plates){const q=g.userData.deco;q.scale.y=1-.75*f;q.position.z=-.16-.22*f}}
    if(st.bills.length){const f=Math.min(1,Math.max(0,1-cur.pol/.3)),lean=((Math.PI/2-cur.pol)*.5)*(1-f)+1.5*f;for(const b of st.bills){b.rotation.set(-lean,cur.az,0,'YXZ');b.scale.setScalar((b.userData.s||1)*(1-.42*f))}berta.rotation.y=0}else berta.rotation.y=calm?0:Math.sin(t*.5)*.5;if(!calm)st.anim.forEach(f=>f(t))}
  const s=Math.sin(cur.pol);cam.position.set(cur.tx+Math.sin(cur.az)*s*cur.dist,Math.cos(cur.pol)*cur.dist,cur.tz+Math.cos(cur.az)*s*cur.dist);cam.up.set(0,1,0);cam.lookAt(cur.tx,0,cur.tz);
  cam.setViewOffset(W,H,-(inset[0]-inset[2])/2,-(inset[1]-inset[3])/2,W,H);R.render(S,cam);requestAnimationFrame(frame)}
const ptr=new Map();let moved=0,pinch=0,onPick=()=>{};
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),zoom=f=>C.zoom=lim(C.zoom*f,.7,4);
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);
  if(ptr.size===2){ptr.set(e.pointerId,[e.clientX,e.clientY]);const[a,b]=[...ptr.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(q/pinch);pinch=q;pan(dx/2,dy/2);return}
  if(C.flat||e.buttons===2||e.shiftKey)pan(dx,dy);else{C.az=lim(C.az-dx*.005,-1.1,1.1);C.pol=lim(C.pol-dy*.004,.35,1.25)}ptr.set(e.pointerId,[e.clientX,e.clientY])});
function pan(dx,dy){const f=cur.dist*.6/H;if(C.follow)return;C.tx=lim(C.tx-dx*f,-30,30);C.tz=lim(C.tz-dy*f,-20,20)}
const ray=new T.Raycaster();
function up(e){if(ptr.delete(e.pointerId)&&e.type==='pointerup'&&moved<8&&!ptr.size&&st){ray.setFromCamera(new T.Vector2(e.clientX/W*2-1,1-e.clientY/H*2),cam);
  for(const h of ray.intersectObjects([st.root,berta,...pieces.filter(Boolean)],true)){let o=h.object;while(o&&o.userData.tile==null&&!o.userData.joke)o=o.parent;if(o){onPick(o.userData);break}if(h.object.userData.ground)break}}pinch=0}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))},{passive:false});
requestAnimationFrame(frame);
return Object.assign(api,{C,zoom,setInset,setTile,setStyle,addPiece,clearPieces,place,hop,fly,roll,hideDice,setCow,calm,portrait,pick:f=>onPick=f,pos,info:R.info,style:()=>name});
})();
