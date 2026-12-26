// Stil 1 «Miniaturwelt»: Modellbau-Diorama mit durchgehendem Gelände, Feldern, Wäldern und Emailschildern.
STILE.mini = K => {
const {T,V,root,anim,LM,d,canvas}=K, rnd=K.rnd(11);
// Rauschen
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fbm=(x,y)=>ns(x,y)*.5+ns(x*2.1,y*2.1)*.27+ns(x*4.3,y*4.3)*.15+ns(x*8.7,y*8.7)*.08;
const ridge=(x,y)=>{let s=0,a=.55,f=1;for(let i=0;i<4;i++){s+=a*(1-Math.abs(2*ns(x*f+i*9,y*f)-1));a*=.5;f*=2.1}return s};
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// Material mit feiner Körnung
const GL=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const grain=(m,amt=.16,fr=7)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;'+GL).replace('#include <color_fragment>',`#include <color_fragment>\nfloat g=n3(vP*${fr.toFixed(1)})*.6+n3(vP*${(fr*3.1).toFixed(1)})*.4;diffuseColor.rgb*=${(1-amt).toFixed(2)}+${(amt*2).toFixed(2)}*g;`)};m.customProgramCacheKey=()=>'g'+amt+fr;return m};
const cache={},M=c=>typeof c!=='string'?c:cache[c]??=grain(new T.MeshStandardMaterial({color:c,roughness:.82}),.13,9);
const mesh=(g,c,x=0,y=0,z=0,p=root)=>{const m=new T.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const h={mesh,box:(w,hh,dd,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,hh,dd),c,x,y+hh/2,z,p),cyl:(a,b,hh,n,c,x,y,z,p)=>mesh(new T.CylinderGeometry(a,b,hh,Math.max(n,8)),c,x,y+hh/2,z,p),
  ball:(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,14,10),c,x,y,z,p),cone:(r,hh,n,c,x,y,z,p)=>mesh(new T.ConeGeometry(r,hh,n),c,x,y+hh/2,z,p),dome:(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,20,10,0,7,0,1.6),c,x,y,z,p),
  roof(w,hh,dd,c,x,y,z,p){const s=new T.Shape([[-w/2,0],[-w/2,.05],[0,hh],[w/2,.05],[w/2,0],[0,hh-.07]].map(a=>new T.Vector2(...a)));const g=new T.ExtrudeGeometry(s,{depth:dd,bevelEnabled:false});g.translate(0,0,-dd/2);const m=mesh(g,c,x,y,z,p);const f=mesh(new T.ExtrudeGeometry(new T.Shape([[-w*.42,0],[w*.42,0],[0,hh*.86]].map(a=>new T.Vector2(...a))),{depth:dd*.86,bevelEnabled:false}).translate(0,0,-dd*.43),'#e6d6b4',0,0,0,m);return m},
  mansard(w,hh,dd,c,x,y,z,p){const g=new T.BoxGeometry(w,hh,dd),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*.82);a.setZ(i,a.getZ(i)*.6)}g.computeVertexNormals();return mesh(g,c,x,y+hh/2,z,p)},
  mound:(r,hh,c,x,y,z,p)=>{const g=new T.SphereGeometry(r,28,12,0,7,0,1.6);g.scale(1,hh/r*1.25,1);return mesh(g,c,x,y,z,p)},
  rock(r,hh,c,x,y,z,p){const g=new T.IcosahedronGeometry(1,4),a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),n=.62+.36*ridge(X*1.4+r*7+Y,Z*1.4+Y*1.3);a.setXYZ(i,X*r*n,Math.max(0,Y)*hh*n,Z*r*n)}g.computeVertexNormals();return mesh(g,c,x,y,z,p)},
  wheel(g){mesh(new T.CylinderGeometry(1.05,1.05,.75,40,1,false,.5,5.6),'#e9b53c',0,.375,0,g);for(const a of[.5,.5+5.6]){const m=mesh(new T.PlaneGeometry(1.05,.75),new T.MeshStandardMaterial({color:'#ffe08a',side:T.DoubleSide,roughness:.7}),Math.sin(a)*.525,.375,Math.cos(a)*.525,g);m.rotation.y=a-Math.PI/2}for(const[x,z,r]of[[-.5,.3,.13],[-.3,-.5,.17],[.3,-.6,.1],[-.7,-.2,.09]])mesh(new T.CircleGeometry(r,18).rotateX(-Math.PI/2),'#b97f1c',x,.756,z,g)},
  spray:new T.MeshStandardMaterial({color:'#fff',emissive:'#cfe9f7',emissiveIntensity:.35,transparent:true,opacity:.78,roughness:.4}),foam:new T.MeshStandardMaterial({color:'#e4f4fb',roughness:.35})};
// Rheinfall: Wasser mit senkrechten Strähnen, die nach unten laufen
{const t=K.canvas(256,256,x=>{const r=K.rnd(77);x.fillStyle='#8fcbe0';x.fillRect(0,0,256,256);for(let i=0;i<260;i++){const a=r()*256,b=r()*256,l=30+r()*110,w=1+r()*5;x.fillStyle=r()<.7?`rgba(255,255,255,${.25+r()*.6})`:`rgba(52,140,176,${.2+r()*.35})`;for(const o of[0,-256])x.fillRect(a,b+o,w,l)}});t.wrapS=t.wrapT=T.RepeatWrapping;h.water=new T.MeshStandardMaterial({map:t,roughness:.3,side:T.DoubleSide,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.18});anim.push(q=>{t.offset.y=q*.55%1})}
const vc=grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),.13,9),col=m=>{for(const c in cache)if(cache[c]===m)return m.color;return null};
h.bake=g=>K.bake(g,col,vc);h.pool=new T.MeshStandardMaterial({color:'#4cc3dd',roughness:.15});
const mo=modelle(h,T,anim);

// Licht und Tisch
root.add(new T.HemisphereLight('#dcecff','#7d6a4a',.55));K.lamp(root,'#ffedcf',3.15,-24,28,15,4);
const table=mesh(new T.PlaneGeometry(500,500).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#0e5c74',roughness:.95,envMapIntensity:.35}),0,-2.75,0);table.castShadow=false;

// Boden: gemalte Wiesen, Felder, Strassen, weiche Schatten
const trees=[],oaks=[],huts=[];
const wood=(x,z)=>fbm(x*.33+5,z*.33+2);
trees.push(...K.spots(980,.42,.9,21,(x,z)=>wood(x,z)>.5&&d.peak(x,z)>-.4));oaks.push(...K.spots(130,.9,.7,77,(x,z)=>wood(x,z)<.5&&d.peak(x,z)>.1&&trees.every(t=>Math.hypot(t[0]-x,t[1]-z)>.5)));
huts.push(...K.spots(105,.85,.7,5,(x,z)=>d.peak(x,z)>.15&&(d.road(x,z)<3||fbm(x*.21+31,z*.21+7)>.56)&&[...trees,...oaks].every(t=>Math.hypot(t[0]-x,t[1]-z)>.55)));
const [gg,gt]=K.ground(x=>{x.fillStyle='#7fa34a';x.fillRect(-36,-24,72,48);
  for(let i=0;i<8600;i++){const a=(rnd()-.5)*68,b=(rnd()-.5)*45,n=fbm(a*.4,b*.4);x.globalAlpha=.16;x.fillStyle=n>.55?'#54803a':n>.45?'#93b552':'#b3bf62';x.beginPath();x.ellipse(a,b,.2+rnd()*.7,.12+rnd()*.4,rnd()*3,0,7);x.fill()}x.globalAlpha=1;
  K.spots(74,2,0,9,(a,b)=>d.peak(a,b)>.8&&d.mark(a,b)>.7&&d.tile(a,b)>.7&&d.road(a,b)>1.4).forEach(([a,b,r],i)=>{x.save();x.translate(a,b);x.rotate(r*1.2-.5);const w=1.5+r*.9,q=1+r*.6;x.beginPath();x.rect(-w/2,-q/2,w,q);x.fillStyle=['#d9b94f','#a9c155','#6c9440','#c7a24a','#8d9f45'][i%5];x.fill();x.clip();x.globalAlpha=.3;x.strokeStyle=i%2?'#5d7a30':'#8f6f2a';x.lineWidth=.045;for(let y=-1;y<1;y+=.13){x.beginPath();x.moveTo(-2,y);x.lineTo(2,y);x.stroke()}x.restore()});
  const soft=(a,b,r,o,c='30,45,15')=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(${c},${o})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)};
  trees.forEach(t=>soft(t[0],t[1],.75,.42));oaks.forEach(t=>soft(t[0],t[1],.7,.35));huts.forEach(t=>soft(t[0],t[1],.6,.35));K.peaks.forEach(p=>soft(p[0],p[1],p[2]*2.1,.45));Object.entries(LM).forEach(([i,m])=>!['jet','bruecke','dampfer','ballon'].includes(i)&&soft(m[0],m[1],m[3]*m[2]*1.35,.4));K.pos.forEach(p=>soft(p.x,p.z,2.4,.4));
  K.lakes.forEach(l=>{K.line(x,l,1);x.lineJoin='round';x.strokeStyle='#d9c994';x.lineWidth=.42;x.stroke();x.strokeStyle='#8f9d58';x.lineWidth=.08;x.stroke()});
  // Flüsse mit Kiesbank
  x.lineCap='round';for(const r of K.rivers)for(const[w,c]of[[.95,'#cdbf90'],[.62,'#2c8fae'],[.3,'#4aa9c4']]){K.line(x,r);x.strokeStyle=c;x.lineWidth=w;x.stroke()}x.lineCap='butt';
  const lp=K.loop.getPoints(400),pp=K.pass.getPoints(120);
  for(const[p,c,w,a]of[[pp,1,.78,'#9c8a62'],[pp,1,.62,'#cdb98a'],[lp,0,1.3,'#d5cdb8'],[lp,0,1.12,'#6f7072']]){K.line(x,p,!c);x.strokeStyle=a;x.lineWidth=w;x.stroke()}
  K.line(x,lp,1);x.strokeStyle='#f2efe6';x.lineWidth=.05;x.setLineDash([.3,.3]);x.stroke();x.setLineDash([])});
const gm=mesh(gg,grain(new T.MeshStandardMaterial({map:gt,roughness:.95}),.12,14),0,.005,0);gm.castShadow=false;gm.userData.ground=1;
// Emmentaler mit Rinde
const ch=grain(new T.MeshStandardMaterial({color:'#f3cf6b',roughness:.55}),.1,4),body=mesh(K.slab(0,2.1,.22),ch,0,-2.36,0);body.userData.ground=1;
mesh(K.slab(.16,.34,.1),grain(new T.MeshStandardMaterial({color:'#c98b2e',roughness:.7}),.2,6),0,-2.72,0);
const hole=canvas(128,128,x=>{const g=x.createRadialGradient(64,86,6,64,58,62);g.addColorStop(0,'#e2ac42');g.addColorStop(.55,'#c0862a');g.addColorStop(.92,'#8a5a14');g.addColorStop(1,'#6e450c');x.fillStyle=g;x.beginPath();x.arc(64,64,62,0,7);x.fill()});
const hm=new T.MeshStandardMaterial({map:hole,transparent:true,roughness:.6});for(let i=0;i<K.edge.length;i++){if(rnd()<.35)continue;const r=.12+rnd()*rnd()*.55,[a,b]=K.edge[i],[n,m]=K.rim[i],q=mesh(new T.CircleGeometry(r,24),hm,a+n*.235,-.5-r-rnd()*(1.2-r),b+m*.235);q.scale.x=1.1;q.rotation.y=Math.atan2(n,m);q.castShadow=false}

// Wasser
const wn=(()=>{const n=128,a=new Uint8Array(n*n*4),f=(x,y)=>{const w=Math.PI*2/n;return Math.sin((x*3+y*2)*w)+Math.sin((x*-5+y*4)*w)*.6+Math.sin((x*7+y*9)*w)*.35+Math.sin((x*11-y*6)*w)*.25};for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;a[i]=128+(f(x+1,y)-f(x-1,y))*90;a[i+1]=128+(f(x,y+1)-f(x,y-1))*90;a[i+2]=255;a[i+3]=255}const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.45,.45);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const wm=new T.MeshStandardMaterial({color:'#1f86a8',roughness:.12,metalness:.05,normalMap:wn,normalScale:new T.Vector2(.35,.35)});
K.lakes.forEach(l=>{const m=mesh(new T.ShapeGeometry(K.shape(l)).rotateX(-Math.PI/2),wm,0,.03,0);m.castShadow=false});anim.push(t=>wn.offset.set(t*.012,t*.008));
for(const[x,z,r]of[[-19.6,7.2,.4],[-17.2,6.6,-.5],[-15.2,7.4,.2],[14.6,-11.8,.9],[16.2,-9.6,-.4],[7.6,11,.6]]){const g=new T.Group();g.position.set(x,.04,z);g.rotation.y=r;root.add(g);h.box(.42,.09,.15,'#f7f3ea',0,0,0,g);const s=mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(0,0),new T.Vector2(.26,0),new T.Vector2(0,.55)])),new T.MeshStandardMaterial({color:'#fff',side:T.DoubleSide}),-.03,.12,0,g)}

// Gelände: zusammenhängende Alpen
const X0=-20,X1=22,Z0=-7,Z1=15,st=.165,nx=Math.round((X1-X0)/st),nz=Math.round((Z1-Z0)/st);
const mask=(x,z)=>sm(0,1.25,Math.min(d.tile(x,z)-.15,d.road(x,z)-1,d.lake(x,z)-.25,d.mark(x,z,['matterhorn','sphinx','ballon','gletscher'])));
const all=[...K.peaks.map(p=>[...p,1]),...K.hills.map(p=>[...p,0]),[LM.sphinx[0],LM.sphinx[1],1.9,3.6,1],[LM.matterhorn[0],LM.matterhorn[1]-.6,2.9,1.9,1]];
const H=(x,z)=>{let a=0,near=9;for(const p of all){const q=Math.hypot(p[0]-x,p[1]-z)/(p[2]*1.75);if(q>=1)continue;const e=p[4]?Math.pow(1-q,1.45)*p[3]*1.28*(.62+.6*ridge(x*.62+p[0],z*.62)):Math.pow(1-q*q,2)*p[3];a=Math.max(a,e)+Math.min(a,e)*.22}return a<=0?0:a*mask(x,z)};
{const P=[],hh=[],C=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+i*st,z=Z0+j*st,y=H(x,z);P.push(x,y-.03,z);hh.push(y)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,e=c+1;if(Math.max(hh[a],hh[b],hh[c],hh[e])<.02)continue;ix.push(a,c,b,b,c,e)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();const nr=g.attributes.normal,c=new T.Color(),pal=['#7fa34a','#4e7336','#7b7466','#94908a','#ffffff'].map(q=>new T.Color(q));
  for(let i=0;i<hh.length;i++){const x=P[i*3],z=P[i*3+2],y=hh[i],s=nr.getY(i),n=fbm(x*1.6,z*1.6)-.5;c.copy(pal[0]).lerp(pal[1],sm(.15,.7,y+n));c.lerp(pal[2],sm(.75,1.5,y+n*1.4+(1-s)*.7));c.lerp(pal[3],sm(1.6,2.6,y+n*2));c.lerp(pal[4],sm(1.75,2.25,y+n*1.6)*sm(.3,.58,s+n*.35));C.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(C,3));mesh(g,grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.92}),.14,8))}
// Matterhorn, von Zermatt aus gesehen: vier Grate mit flachen Wänden dazwischen, krummer Gipfelkopf nach rechts
{const m=LM.matterhorn,g=new T.Group();g.position.set(m[0],0,m[1]);g.scale.setScalar(m[2]);g.userData.joke='matterhorn';root.add(g);
  // Je Grat [Höhe, x, z] von unten nach oben
  const G4=[[[0,.1,2.45],[.15,.14,1.98],[.35,.22,1.46],[.55,.32,1.02],[.68,.4,.78],[.76,.46,.69],[.8,.54,.62],[.88,.72,.36],[1,.92,.1]], // Hörnligrat, zum Betrachter
    [[0,3,-.8],[.12,2.45,-.7],[.25,1.98,-.6],[.35,1.74,-.54],[.4,1.68,-.5],[.5,1.36,-.42],[.62,1.16,-.34],[.74,1.06,-.27],[.82,1.13,-.22],[.89,1.27,-.18],[.95,1.32,-.12],[.985,1.27,-.07],[1,1.14,-.03]], // Zmuttgrat mit Nase
    [[0,.1,-2.2],[.3,.2,-1.45],[.6,.4,-.8],[.85,.68,-.36],[1,.9,-.1]], // Liongrat
    [[0,-2.9,-.3],[.15,-2.2,-.26],[.3,-1.6,-.22],[.45,-1.08,-.18],[.6,-.62,-.14],[.7,-.34,-.1],[.77,-.2,-.09],[.8,.04,-.08],[.83,.2,-.07],[.92,.46,-.04],[.98,.68,-.02],[1,.78,0]]]; // Furggengrat mit Schulter
  const at=(l,t)=>{let k=1;while(k<l.length-1&&l[k][0]<t)k++;const a=l[k-1],b=l[k],u=(t-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]};
  const HH=6.5,l=100,w=30,a=[],c=[],ix=[],col=new T.Color(),warm=new T.Color('#a59686'),grey=new T.Color('#75737a'),dk=new T.Color('#55525a'),snow=new T.Color('#ffffff'),foot=new T.Color('#6f7a52');
  for(let f=0;f<4;f++){const o=a.length/3,A=G4[f],B2=G4[(f+1)%4],north=f===0;
    for(let j=0;j<=l;j++)for(let i=0;i<=w;i++){const t=j/l,u=i/w,[x1,z1]=at(A,t),[x2,z2]=at(B2,t),e=Math.sin(u*Math.PI),cx=.8*t+.1,cz=-.1;let x=x1+(x2-x1)*u,z=z1+(z2-z1)*u;
      const gul=ridge(u*2.6+f*7,t*1.1+f),n=fbm(u*8+f*5,t*12),led=fbm(u*3+f*9,t*22+u*(north?1.5:-1.2)),edge=.05*(fbm(t*24+f*3,1.5)-.5)*(1-e);
      const k=1-e*(.05+.09*gul)*(1-t*.5)+(n-.5)*.1*Math.min(1,e*3)+(led-.5)*.07*e+edge;x=cx+(x-cx)*k;z=cz+(z-cz)*k;a.push(x,t*HH-.05,z);
      // Fels, in Bändern liegen gebliebener Schnee, unten Firnfelder, oben das verschneite Dach
      col.copy(f===3?warm:grey).lerp(dk,sm(.35,.75,gul*.6+(1-led)*.5)*.75*Math.min(1,e*2.5));
      const viel=t<.34?.2*(1-t/.34)+.05:t>.78?.14:0;let sn=sm(.57,.65,led*.62+n*.38+viel+(north?.02:0)-gul*.05);
      if(e<.16)sn*=.25+e*3;col.lerp(snow,sn*.96);col.lerp(foot,sm(.1,.0,t+(n-.5)*.08));c.push(col.r,col.g,col.b)}
    for(let j=0;j<l;j++)for(let i=0;i<w;i++){const q=o+j*(w+1)+i;ix.push(q,q+1,q+w+1,q+1,q+w+2,q+w+1)}}
  {const o=a.length/3;a.push(.94,HH+.05,0);c.push(1,1,1);for(let f=0;f<4;f++){const r=f*(l+1)*(w+1)+l*(w+1);for(let i=0;i<w;i++)ix.push(o,r+i,r+i+1)}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(a,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);q.computeVertexNormals();mesh(q,grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}),.14,10),0,0,0,g)}
// Wahrzeichen
for(const i in mo.marks){const[x,z,s]=LM[i],g=new T.Group();g.position.set(x,i==='sphinx'?H(x,z)-.06:0,z);g.scale.setScalar(s);g.userData.joke=i;root.add(g);
  if(i==='seilbahn'){const p=K.peaks[1];mo.marks[i](g,V(p[0]-x-.5,H(p[0]-.5,p[1])+.45,p[1]-z))}else mo.marks[i](g);h.bake(g)}
// Aletschgletscher: Eiszunge mit Mittelmoränen
{const c=new T.CatmullRomCurve3(K.ice.map(([x,z])=>V(x,0,z))),P=[],C=[],ix=[],n=90,m=20,a=new T.Color(),ice=new T.Color('#eef8fc'),bl=new T.Color('#7fc0da'),mo2=new T.Color('#77736d');for(let j=0;j<=n;j++){const t=j/n,p=c.getPointAt(t),q=c.getTangentAt(t),w=(.75+.75*Math.sin(Math.min(1,t*1.5)*1.57)-.45*t)*(t>.9?Math.sqrt((1-t)*10+.04):1);for(let i=0;i<=m;i++){const u=i/m*2-1,x=p.x-q.z*u*w,z=p.z+q.x*u*w,cr=Math.pow(ns(x*2+4,z*9),2);
  P.push(x,Math.max(0,H(x,z))+(u*u>.98?-.06:.06+(1-u*u)*.5*(t>.9?.4+(1-t)*6:1)-cr*.12),z);a.copy(ice).lerp(bl,Math.min(1,cr*1.3));if(Math.abs(Math.abs(u)-.34)<.06)a.lerp(mo2,.85);C.push(a.r,a.g,a.b)}}
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const p=j*(m+1)+i;ix.push(p,p+1,p+m+1,p+1,p+m+2,p+m+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();const q=mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.35,side:T.DoubleSide}));q.userData.joke='gletscher'}

// Bäume und Weiler als Instanzen
const inst=(geo,mat,list,f)=>{const m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D(),c=new T.Color();list.forEach((s,i)=>{o.position.set(s[0],0,s[1]);o.rotation.set(0,s[2]*6.3,0);o.scale.setScalar(1);f(o,s,c.set('#ffffff'));o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c)});m.castShadow=m.receiveShadow=true;root.add(m);return m};
const lay=(y,r,q)=>new T.ConeGeometry(r,q,9).translate(0,y,0),fir=(gs=>{const p=[],n=[];gs.forEach(g=>{g=g.toNonIndexed();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g})([lay(.32,.25,.4),lay(.54,.2,.36),lay(.76,.14,.36),new T.CylinderGeometry(.04,.05,.16,5).translate(0,.08,0)]);
const wh=()=>grain(new T.MeshStandardMaterial({color:'#ffffff',roughness:.95}),.22,16);
inst(fir,wh(),trees,(o,s,c)=>{const k=.62+s[2]*.5;o.scale.set(k,k*(1+s[2]*.25),k);c.setHSL(.29+s[2]*.06,.4,.17+s[2]*.09)});
const blob=new T.IcosahedronGeometry(.27,2);{const a=blob.attributes.position;for(let i=0;i<a.count;i++){const n=.8+.45*ns(a.getX(i)*9+3,a.getY(i)*9+a.getZ(i)*7);a.setXYZ(i,a.getX(i)*n,a.getY(i)*n+.38,a.getZ(i)*n)}blob.computeVertexNormals()}
inst(blob,wh(),oaks,(o,s,c)=>{o.scale.setScalar(.8+s[2]*.5);c.setHSL(.2+s[2]*.08,.5,.32)});inst(new T.CylinderGeometry(.035,.05,.3,5).translate(0,.13,0),M('#5b4128'),oaks,()=>{});
const rot=(o,s)=>{o.rotation.y=(s[2]-.5)*1.1};
inst(new T.BoxGeometry(.42,.18,.34).translate(0,.09,0),wh(),huts,(o,s,c)=>{rot(o,s);c.set('#efe5d0')});inst(new T.BoxGeometry(.42,.14,.34).translate(0,.25,0),wh(),huts,(o,s,c)=>{rot(o,s);c.set(s[2]>.5?'#8a5631':'#6e4326')});
inst(new T.ConeGeometry(.42,.2,4,1).rotateY(Math.PI/4).scale(1,1,.86).translate(0,.42,0),wh(),huts,(o,s,c)=>{rot(o,s);c.set(s[2]>.6?'#a5432f':s[2]>.3?'#8e3b2c':'#6d6a68')});

// Dorfkirchen und weidende Kühe
const near=(x,z,l,r)=>l.every(t=>Math.hypot(t[0]-x,t[1]-z)>r);
{const g=new T.Group();h.box(.42,.42,.75,'#f7f1e2',0,0,-.1,g);h.roof(.52,.3,.85,'#7a4a3a',0,.42,-.1,g);h.box(.3,.95,.3,'#f7f1e2',0,0,.42,g);h.cone(.25,.75,4,'#7a4a3a',0,.95,.42,g).rotation.y=.785;h.box(.12,.2,.02,'#39505f',0,.6,.58,g);h.ball(.04,'#e8c34a',0,1.72,.42,g);inst(h.bake(g).geometry,vc,K.spots(9,7,1.6,61,(x,z)=>d.peak(x,z)>.5&&d.road(x,z)>1.5&&near(x,z,[...trees,...oaks,...huts],.62)),(o,s)=>{o.rotation.y=(s[2]-.5)*.8})}
{const g=new T.Group();mo.cow(g);inst(h.bake(g).geometry,vc,K.spots(26,.9,.4,83,(x,z)=>d.peak(x,z)>.6&&near(x,z,[...trees,...oaks,...huts],.55)),o=>o.scale.setScalar(.3))}
// Emailschilder
const font='800 $px Overpass,Arial,sans-serif';
return {...mo,font,bg:canvas(16,512,x=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#0a465a');g.addColorStop(1,'#13708c');x.fillStyle=g;x.fillRect(0,0,16,512)}),env:K.env('#a9d2ee','#f7efe0','#5d6a52',.3),rimColor:'#dfe3e2',
  side:()=>new T.MeshStandardMaterial({color:'#dfe3e2',roughness:.35,metalness:.15}),top:m=>new T.MeshStandardMaterial({map:m,roughness:.3}),
  paint(x,t){const c=t.p?GROUPS[t.g].c:t.c,dk=K.PALE.includes(c);x.fillStyle=t.p?'#fbfaf5':c;x.fillRect(0,0,640,520);if(t.p){x.fillStyle=c;x.fillRect(0,0,640,350)}
    const g=x.createLinearGradient(0,0,0,520);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.1)');x.fillStyle=g;x.fillRect(0,0,640,520);
    x.strokeStyle=dk?'#231314':'#fff';x.lineWidth=9;x.beginPath();x.roundRect(22,22,596,t.p?318:476,26);x.stroke();x.fillStyle=dk?'#1d1a1a':'#fff';K.fit(x,t.n,font,540,t.p?260:270,132,320,t.p?186:200);x.fillStyle=t.p||dk?'#1d1a1a':'#fff';K.fit(x,t.p?t.p+'.–':t.s.replace(/ /g,'\u00a0'),font,540,130,t.p?118:78,320,t.p?442:412)},
  house:(p,l)=>h.bake(mo.house(p,l)),flag:(p,c)=>{const g=new T.Group();p.add(g);mo.flag(g,c);h.bake(g)}};
};
