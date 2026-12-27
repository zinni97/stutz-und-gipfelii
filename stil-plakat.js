// Stil 4 «Reiseplakat»: ein Tourismusplakat der Dreissigerjahre, räumlich gebaut.
// Wenige Druckfarben, kantige Flächen, Licht in drei Stufen, blaue Schatten, alles auf cremefarbenem Plakatpapier.
STILE.plakat = K => {
const {T,V,root,anim,LM,d,canvas}=K, rnd=K.rnd(23);
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fbm=(x,y)=>ns(x,y)*.5+ns(x*2.1,y*2.1)*.27+ns(x*4.3,y*4.3)*.15+ns(x*8.7,y*8.7)*.08;
const ridge=(x,y)=>{let s=0,a=.55,f=1;for(let i=0;i<4;i++){s+=a*(1-Math.abs(2*ns(x*f+i*9,y*f)-1));a*=.5;f*=2.1}return s};
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

// Druckfarben: jede Farbe der Modelle wird auf die nächste dieser Farben gesetzt
const C={cream:'#f6ecd2',white:'#fffaf0',navy:'#22335a',slate:'#5d7096',mist:'#aebfd6',ice:'#c4e6ec',turq:'#2fa3b5',deep:'#1c7d95',blue:'#3f6690',fir:'#2c6e56',leaf:'#5e9e52',meadow:'#a5cc6b',lime:'#d6dc78',
  yellow:'#f6c531',orange:'#ee8a3c',red:'#dc3b30',wine:'#9c2b34',brown:'#9a6645',umber:'#4f3729',pink:'#f3b1a3',sand:'#e4cf9f',grey:'#b9b6ae'};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),inks=Object.values(C).map(c=>[c,rgb(c)]),keep=new Set(SEATS.map(s=>s.c)),snapped={};
const snap=c=>keep.has(c)?c:snapped[c]??=(()=>{const[r,g,b]=rgb(c);let m=1e9,o=c;for(const[k,[x,y,z]]of inks){const q=2*(r-x)**2+4*(g-y)**2+3*(b-z)**2;if(q<m){m=q;o=k}}return o})();
// Licht in drei Stufen
const grad=new T.DataTexture(new Uint8Array([0,0,0,0,105,196,255,255]),8,1,T.RedFormat);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
const toon=o=>{const m=new T.MeshToonMaterial({gradientMap:grad,...o});m.flatShading=true;return m};
const cache={},M=c=>typeof c!=='string'?c:cache[snap(c)]??=toon({color:snap(c)});
const mesh=(g,c,x=0,y=0,z=0,p=root)=>{const m=new T.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const kl=(n,a,b)=>Math.min(b,Math.max(a,n));
const h={mesh,box:(w,q,e,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,q,e),c,x,y+q/2,z,p),cyl:(a,b,q,n,c,x,y,z,p)=>mesh(new T.CylinderGeometry(a,b,q,kl(n,6,12)),c,x,y+q/2,z,p),
  ball:(r,c,x,y,z,p)=>mesh(new T.IcosahedronGeometry(r,r>.12?1:0),c,x,y,z,p),cone:(r,q,n,c,x,y,z,p)=>mesh(new T.ConeGeometry(r,q,kl(n,4,8)),c,x,y+q/2,z,p),dome:(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,10,4,0,7,0,1.6),c,x,y,z,p),
  roof(w,q,e,c,x,y,z,p){const s=new T.Shape([[-w/2,0],[0,q],[w/2,0]].map(a=>new T.Vector2(...a))),g=new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:false});g.translate(0,0,-e/2);return mesh(g,c,x,y,z,p)},
  mansard(w,q,e,c,x,y,z,p){const g=new T.BoxGeometry(w,q,e),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*.82);a.setZ(i,a.getZ(i)*.6)}return mesh(g,c,x,y+q/2,z,p)},
  mound:(r,q,c,x,y,z,p)=>{const g=new T.SphereGeometry(r,9,3,0,7,0,1.6);g.scale(1,q/r*1.25,1);return mesh(g,C.leaf,x,y,z,p)},
  rock(r,q,c,x,y,z,p){const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),n=.7+.45*hs(Math.round(X*40)+r*9,Math.round(Z*40)+Math.round(Y*40));a.setXYZ(i,X*r*n,Math.max(0,Y)*q*n,Z*r*n)}return mesh(g,C.slate,x,y,z,p)},
  wheel(g){mesh(new T.CylinderGeometry(1.05,1.05,.75,14,1,false,.5,5.6),C.yellow,0,.375,0,g);for(const a of[.5,.5+5.6]){const m=mesh(new T.PlaneGeometry(1.05,.75),toon({color:'#fbdf8a',side:T.DoubleSide}),Math.sin(a)*.525,.375,Math.cos(a)*.525,g);m.rotation.y=a-Math.PI/2}
    for(const[x,z,r]of[[-.5,.3,.14],[-.3,-.5,.18],[.3,-.6,.11],[-.7,-.2,.1]])mesh(new T.CircleGeometry(r,8).rotateX(-Math.PI/2),C.orange,x,.756,z,g)},
  spray:toon({color:'#ffffff',emissive:'#9fd0de',emissiveIntensity:.35}),foam:toon({color:C.ice}),pool:C.turq};
// Rheinfall: weisse und türkise Streifen, die abwärts laufen
{const t=canvas(64,64,x=>{x.fillStyle=C.white;x.fillRect(0,0,64,64);x.fillStyle='#63c0cf';for(const[a,b,l]of[[4,0,30],[20,34,26],[36,8,34],[52,40,20],[12,50,10],[44,52,8]])x.fillRect(a,b,7,l)});t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;h.water=new T.MeshBasicMaterial({map:t,side:T.DoubleSide});anim.push(q=>{t.offset.y=q*.5%1})}
const vc=toon({vertexColors:true}),col=m=>{for(const c in cache)if(cache[c]===m)return m.color;return null};
h.bake=g=>K.bake(g,col,vc);
const mo=modelle(h,T,anim);
// Facettennetz: jede Fläche bekommt genau eine Farbe
const facet=(P,ix,colOf,flip)=>{const a=[],c=[],A=V(),B=V(),D=V(),n=V(),m=V(),q=new T.Color();
  for(let i=0;i<ix.length;i+=3){A.fromArray(P,ix[i]*3);B.fromArray(P,ix[i+1]*3);D.fromArray(P,ix[i+2]*3);n.subVectors(B,A).cross(m.subVectors(D,A)).normalize();m.copy(A).add(B).add(D).divideScalar(3);const f=flip(m,n);if(f)n.negate();const k=colOf(m,n,i/3);if(!k)continue;q.set(k);
    for(const v of f?[A,D,B]:[A,B,D]){a.push(v.x,v.y,v.z);c.push(q.r,q.g,q.b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g};

// Licht: warme Sonne von links, Schatten in Plakatblau
root.add(new T.HemisphereLight('#a9b6f2','#8f9be0',1.75));K.lamp(root,'#fff1d6',2.25,-22,26,12,1.6);
// Plakatpapier: nur der Schatten liegt darauf, dahinter die Strahlen des Hintergrunds
const paper=new T.Mesh(new T.PlaneGeometry(500,500).rotateX(-Math.PI/2),new T.ShadowMaterial({color:'#3f52b0',opacity:.3}));paper.position.y=-2.75;paper.receiveShadow=true;paper.renderOrder=2;root.add(paper);
// Plakatschrift auf dem Papier
const titel='900 $px Jost,"Century Gothic",Futura,Arial,sans-serif';
{const w=2048,q=420,c=document.createElement('canvas');c.width=w;c.height=q;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const mal=()=>{const x=c.getContext('2d');x.clearRect(0,0,w,q);x.textAlign='center';x.textBaseline='middle';x.fillStyle=C.red;x.font=titel.replace('$',250);try{x.letterSpacing='34px'}catch(e){}x.fillText('DIE SCHWEIZ',w/2+17,150);
    x.fillStyle=C.navy;x.font=titel.replace('900','600').replace('$',92);try{x.letterSpacing='26px'}catch(e){}x.fillText('JETZT AUCH ZUM KAUFEN',w/2+13,350);t.needsUpdate=true};mal();document.fonts.load(titel.replace('$',60)).then(mal).catch(()=>{});
  const m=new T.Mesh(new T.PlaneGeometry(38,38*q/w).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(0,-2.74,-31);m.renderOrder=1;root.add(m)}

// Boden: flache Farbflächen wie im Steindruck
const wood=(x,z)=>fbm(x*.3+5,z*.3+2);
const trees=K.spots(620,.5,.9,21,(x,z)=>wood(x,z)>.5&&d.peak(x,z)>-.5),oaks=K.spots(120,1,.7,77,(x,z)=>wood(x,z)<.5&&d.peak(x,z)>.1&&trees.every(t=>Math.hypot(t[0]-x,t[1]-z)>.6));
const huts=K.spots(90,.9,.7,5,(x,z)=>d.peak(x,z)>.15&&(d.road(x,z)<3||fbm(x*.21+31,z*.21+7)>.56)&&[...trees,...oaks].every(t=>Math.hypot(t[0]-x,t[1]-z)>.6));
const [gg,gt]=K.ground(x=>{x.fillStyle=C.meadow;x.fillRect(-36,-24,72,48);
  for(let i=0;i<300;i++){const a=(rnd()-.5)*70,b=(rnd()-.5)*46;x.fillStyle=['#b4d578','#98c463','#aacf6e'][i%3];x.beginPath();x.ellipse(a,b,1+rnd()*2.6,.6+rnd()*1.3,rnd()*3,0,7);x.fill()}
  // Äcker
  K.spots(70,2.1,0,9,(a,b)=>d.peak(a,b)>.8&&d.mark(a,b)>.7&&d.tile(a,b)>.7&&d.road(a,b)>1.4).forEach(([a,b,r],i)=>{x.save();x.translate(a,b);x.rotate(r*1.2-.5);const w=1.6+r*.9,q=1+r*.6;x.beginPath();x.roundRect(-w/2,-q/2,w,q,.12);x.fillStyle=[C.yellow,C.lime,'#7fb35c','#ecd27a','#c9d96f'][i%5];x.fill();x.clip();x.strokeStyle=i%5===2?'#6aa24e':i%5?'#b9c75c':'#e2ae22';x.lineWidth=.07;for(let y=-1;y<1;y+=.2){x.beginPath();x.moveTo(-2,y);x.lineTo(2,y);x.stroke()}x.restore()});
  // Waldboden
  x.fillStyle='#7fb960';trees.forEach(t=>{x.beginPath();x.arc(t[0],t[1],.62,0,7);x.fill()});
  // Seen und Flüsse
  x.lineJoin=x.lineCap='round';K.lakes.forEach(l=>{K.line(x,l,1);x.strokeStyle=C.sand;x.lineWidth=.5;x.stroke()});for(const r of K.rivers){K.line(x,r);x.strokeStyle=C.sand;x.lineWidth=1;x.stroke()}
  for(const r of K.rivers){K.line(x,r);x.strokeStyle=C.turq;x.lineWidth=.62;x.stroke();x.strokeStyle='#63c0cf';x.lineWidth=.14;x.setLineDash([.5,.7]);x.stroke();x.setLineDash([])}
  K.lakes.forEach((l,i)=>{K.line(x,l,1);x.save();x.fillStyle=C.turq;x.fill();x.clip();x.strokeStyle='#63c0cf';x.lineWidth=1.1;x.stroke();x.strokeStyle=C.white;x.lineWidth=.075;const r=K.rnd(i*7+3);
    for(let j=0;j<70;j++){const a=l[0][0]+(r()-.5)*14,b=l[0][1]+(r()-.5)*10;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+.2,b-.16,a+.4,b);x.quadraticCurveTo(a+.6,b+.16,a+.8,b);x.stroke()}x.restore()});
  // Strassen
  const lp=K.loop.getPoints(400),pp=K.pass.getPoints(120);
  for(const[p,c,w,a]of[[pp,0,.86,C.navy],[pp,0,.66,C.yellow],[lp,1,1.34,C.navy],[lp,1,1.14,C.white]]){K.line(x,p,c);x.strokeStyle=a;x.lineWidth=w;x.stroke()}
  K.line(x,lp,1);x.strokeStyle=C.red;x.lineWidth=.07;x.lineCap='butt';x.setLineDash([.34,.34]);x.stroke();x.setLineDash([])});
const gm=mesh(gg,toon({map:gt}),0,.005,0);gm.castShadow=false;gm.userData.ground=1;
// Emmentaler: gelber Block, orange Rinde, flache Löcher
const body=mesh(K.slab(0,2.1,.22),toon({color:'#f8cb3e'}),0,-2.36,0);body.userData.ground=1;mesh(K.slab(.16,.34,.1),C.orange,0,-2.72,0);
const hole=canvas(96,96,x=>{x.fillStyle='#e39a1f';x.beginPath();x.arc(48,48,46,0,7);x.fill();x.fillStyle='#c97f16';x.beginPath();x.arc(48,40,38,0,7);x.fill()}),hm=toon({map:hole,transparent:true});hm.flatShading=false;
{const P=[],N=[],U=[],o=new T.Object3D();for(let i=0;i<K.edge.length;i++){if(rnd()<.4)continue;const r=.14+rnd()*rnd()*.5,[a,b]=K.edge[i],[n,m]=K.rim[i],g=new T.CircleGeometry(r,14).toNonIndexed();o.position.set(a+n*.235,-.5-r-rnd()*(1.2-r),b+m*.235);o.rotation.y=Math.atan2(n,m);o.updateMatrix();g.applyMatrix4(o.matrix);
    P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));mesh(g,hm).castShadow=false}
// Segelboote
{const g=new T.Group();root.add(g);for(const[x,z,r]of[[-19.6,7.2,.4],[-17.2,6.6,-.5],[-15.2,7.4,.2],[14.6,-11.8,.9],[16.2,-9.6,-.4],[7.6,11,.6]]){const b=new T.Group();b.position.set(x,.02,z);b.rotation.y=r;g.add(b);h.box(.46,.1,.17,C.red,0,0,0,b);h.cone(.2,.62,4,C.white,.05,.12,0,b).scale.z=.1;h.box(.03,.66,.03,C.umber,-.03,.1,0,b)}h.bake(g)}

// Gelände: kantige Alpen in Grün, Schieferblau und Weiss
const mask=(x,z)=>sm(0,1.25,Math.min(d.tile(x,z)-.15,d.road(x,z)-1,d.lake(x,z)-.25,d.mark(x,z,['matterhorn','sphinx','ballon','gletscher'])));
const all=[...K.peaks.map(p=>[...p,1]),...K.hills.map(p=>[...p,0]),[LM.sphinx[0],LM.sphinx[1],1.9,3.6,1],[LM.matterhorn[0],LM.matterhorn[1]-.6,2.9,1.9,1]];
const H=(x,z)=>{let a=0;for(const p of all){const q=Math.hypot(p[0]-x,p[1]-z)/(p[2]*1.75);if(q>=1)continue;const e=p[4]?Math.pow(1-q,1.45)*p[3]*1.3*(.62+.6*ridge(x*.62+p[0],z*.62)):Math.pow(1-q*q,2)*p[3];a=Math.max(a,e)+Math.min(a,e)*.22}return a<=0?0:a*mask(x,z)};
const oben=(m,n)=>n.y<0;
{const X0=-20,X1=22,Z0=-7,Z1=15,st=.4,nx=Math.round((X1-X0)/st),nz=Math.round((Z1-Z0)/st),P=[],ix=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+i*st+(hs(i,j)-.5)*st*.6,z=Z0+j*st+(hs(j+40,i)-.5)*st*.6;P.push(x,H(x,z)-.03,z)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,e=c+1;if(Math.max(P[a*3+1],P[b*3+1],P[c*3+1],P[e*3+1])<0)continue;if((i+j)%2)ix.push(a,c,b,b,c,e);else ix.push(a,c,e,a,e,b)}
  mesh(facet(P,ix,(m,n,i)=>{const r=hs(i*.37,7.1),y=m.y+(r-.5)*.55;return y>2.2?n.y<.52?'#d6e0ee':C.white:y>1.1||n.y<.5&&m.y>.9?r>.5?'#8a95b6':'#7783a8':y>.42?r>.5?'#5a9a5c':'#4c8d5a':r>.5?C.meadow:'#98c463'},oben),vc)}
// Matterhorn: helle Ostwand, dunkle Nordwand, Schulter und der krumme Kopf nach rechts
{const m=LM.matterhorn,g=new T.Group();g.position.set(m[0],0,m[1]);g.scale.setScalar(m[2]);g.userData.joke='matterhorn';root.add(g);const N=hornNetz(15,4,1,.6);
  mesh(facet(N.pos,N.ix,(c,n,i)=>{const a=N.info[N.ix[i*3]],b=N.info[N.ix[i*3+2]],f=a[0],t=(a[1]+b[1])/2,u=(a[2]+b[2])/2,r=hs(i*.73,f*3.1),j=Math.floor(t*15);
    if(t<.07)return r>.5?'#5a9a5c':'#7783a8';const ost=f===3,fels=ost?r>.5?'#c9b3a2':'#b79f90':f===0?r>.5?'#66719a':'#59648a':'#7783a8';
    if(t>.9)return r>.12?C.white:fels;if(ost)return t>.62&&t<.74||!(j%3===0&&r>.25||r>.76)?C.white:fels; // Ostwand: Firn mit Felsbändern
    return (j%4===1&&r>.3&&u>.12)||(t<.3&&r>.55)?'#dfe6f2':fels},
    (c,n)=>n.x*(c.x-.1-.8*c.y/6.5-.33*Math.pow(sm(.74,1,c.y/6.5),1.3))+n.z*(c.z+.1)<0),vc,0,0,0,g)}
// Wahrzeichen
for(const i in mo.marks){const[x,z,s]=LM[i],g=new T.Group();g.position.set(x,i==='sphinx'?H(x,z)-.06:0,z);g.scale.setScalar(s);g.userData.joke=i;root.add(g);
  if(i==='seilbahn'){const p=K.peaks[1];mo.marks[i](g,V(p[0]-x-.5,H(p[0]-.5,p[1])+.45,p[1]-z))}else mo.marks[i](g);h.bake(g)}
// Aletschgletscher: Eisband mit Spalten
{const c=new T.CatmullRomCurve3(K.ice.map(([x,z])=>V(x,0,z))),P=[],ix=[],n=30,m=4;for(let j=0;j<=n;j++){const t=j/n,p=c.getPointAt(t),q=c.getTangentAt(t),w=(.75+.75*Math.sin(Math.min(1,t*1.5)*1.57)-.45*t)*(t>.9?Math.sqrt((1-t)*10+.04):1);
    for(let i=0;i<=m;i++){const u=i/m*2-1,x=p.x-q.z*u*w,z=p.z+q.x*u*w;P.push(x,Math.max(0,H(x,z))+(Math.abs(u)>.9?-.08:.1+(1-u*u)*.45*(t>.9?.4+(1-t)*6:1)+(j%2?.07:0)),z)}}
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const p=j*(m+1)+i;ix.push(p,p+1,p+m+1,p+1,p+m+2,p+m+1)}
  const q=mesh(facet(P,ix,(c2,n2,i)=>{const j=Math.floor(i/(2*m)),k=Math.floor(i/2)%m;return (j+k)%3===0?'#9fd6e2':j%2?C.ice:C.white},oben),vc);q.userData.joke='gletscher'}

// Wald, Weiler, Kirchen, Kühe als Instanzen
const inst=(geo,mat,list,f)=>{const m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D(),c=new T.Color();list.forEach((s,i)=>{o.position.set(s[0],Math.min(1.5,H(s[0],s[1])),s[1]);o.rotation.set(0,s[2]*6.3,0);o.scale.setScalar(1);f(o,s,c.set('#ffffff'),i);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c)});m.castShadow=m.receiveShadow=true;root.add(m);return m};
const join=gs=>{const p=[],n=[];gs.forEach(g=>{g=g.toNonIndexed();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
const wh=()=>toon({color:'#ffffff'});
inst(join([new T.ConeGeometry(.3,.5,6).translate(0,.37,0),new T.ConeGeometry(.21,.5,6).translate(0,.72,0)]),wh(),trees,(o,s,c,i)=>{const k=.7+s[2]*.5;o.scale.set(k,k*(1+s[2]*.3),k);c.set(['#2c6e56','#3a8160','#25604f','#4c8d5a'][i%4])});
inst(new T.IcosahedronGeometry(.3,1).scale(1,1.15,1).translate(0,.5,0),wh(),oaks,(o,s,c,i)=>{o.scale.setScalar(.85+s[2]*.5);c.set(['#5e9e52','#7fb35c','#e8a43a'][i%7?i%2:2])});inst(new T.CylinderGeometry(.04,.055,.3,5).translate(0,.13,0),M(C.umber),oaks,()=>{});
const rot=(o,s)=>{o.rotation.y=(s[2]-.5)*1.1};
inst(new T.BoxGeometry(.44,.26,.36).translate(0,.13,0),wh(),huts,(o,s,c)=>{rot(o,s);c.set(s[2]>.45?C.white:C.brown)});
inst(new T.ConeGeometry(.42,.24,4,1).rotateY(Math.PI/4).scale(1,1,.86).translate(0,.38,0),wh(),huts,(o,s,c)=>{rot(o,s);c.set(s[2]>.3?C.red:C.umber)});
const near=(x,z,l,r)=>l.every(t=>Math.hypot(t[0]-x,t[1]-z)>r);
{const g=new T.Group();h.box(.42,.42,.75,C.white,0,0,-.1,g);h.roof(.52,.3,.85,C.red,0,.42,-.1,g);h.box(.3,.95,.3,C.white,0,0,.42,g);h.cone(.25,.75,4,C.red,0,.95,.42,g).rotation.y=.785;h.box(.12,.2,.02,C.navy,0,.6,.58,g);inst(h.bake(g).geometry,vc,K.spots(9,7,1.6,61,(x,z)=>d.peak(x,z)>.5&&d.road(x,z)>1.5&&near(x,z,[...trees,...oaks,...huts],.62)),(o,s)=>{o.rotation.y=(s[2]-.5)*.8})}
{const g=new T.Group();mo.cow(g);inst(h.bake(g).geometry,vc,K.spots(26,.9,.4,83,(x,z)=>d.peak(x,z)>.6&&near(x,z,[...trees,...oaks,...huts],.6)),o=>o.scale.setScalar(.32))}
// Plakatwolken am Nord- und Ostrand; ihre Schatten fallen aufs Papier
for(const[x,y,z,k]of[[-31,6,-12,1.2],[27,7.5,-20,1.4],[34,6,-4,1],[33,7,10,.9]]){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(k);root.add(g);
  for(const[a,b,c,r]of[[0,0,0,1.5],[1.7,-.15,.2,1.1],[-1.6,-.2,-.1,1],[.7,.7,-.2,1.05],[-.7,.5,.3,.9],[2.8,-.45,0,.6],[-2.6,-.5,.1,.55]]){const q=h.ball(r,C.white,a,b,c,g);q.scale.y=.72}
  h.bake(g);const x0=x;anim.push(t=>{g.position.x=x0+Math.sin(t*.05+x0)*1.6})}

// Tafeln: Plakatfarben, klare Schrift
const font='800 $px Jost,"Century Gothic",Futura,Arial,sans-serif';
const bgTex=canvas(512,512,x=>{x.fillStyle='#f4e8ca';x.fillRect(0,0,512,512);x.fillStyle='#f8efd8';for(let i=0;i<14;i+=2){x.beginPath();x.moveTo(-60,-80);const a=i*.118+.02,b=a+.118;x.lineTo(-60+Math.cos(a)*1200,-80+Math.sin(a)*1200);x.lineTo(-60+Math.cos(b)*1200,-80+Math.sin(b)*1200);x.fill()}});
return {...mo,font,bg:bgTex,die:C.white,rimColor:C.cream,
  side:()=>toon({color:C.cream}),top:m=>{const q=new T.MeshToonMaterial({map:m,gradientMap:grad});return q},
  paint(x,t){const c=t.p?GROUPS[t.g].c:t.c,dk=K.PALE.includes(c);x.fillStyle=t.p?C.cream:c;x.fillRect(0,0,640,520);if(t.p){x.fillStyle=c;x.fillRect(0,0,640,352);x.fillStyle=C.navy;x.fillRect(0,352,640,10)}
    x.strokeStyle=dk?C.navy:C.cream;x.lineWidth=8;if(!t.p)x.strokeRect(26,26,588,468);x.fillStyle=dk?C.navy:C.white;K.fit(x,t.n,font,560,t.p?290:270,140,320,t.p?182:200);
    x.fillStyle=t.p||dk?C.navy:C.white;K.fit(x,t.p?t.p+'.–':t.s.replace(/ /g,'\u00a0'),font,540,130,t.p?124:80,320,t.p?446:412)},
  piece:(g,k,c)=>{keep.add(c);mo.piece(g,k,c)},cow:g=>{mo.cow(g);h.bake(g)},helvetia:g=>{mo.helvetia(g);h.bake(g)},house:(p,l)=>h.bake(mo.house(p,l)),flag:(p,c)=>{keep.add(c);const g=new T.Group();p.add(g);mo.flag(g,c);h.bake(g)}};
};
