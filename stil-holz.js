// Stil 2 «Holzspielzeug»: gedrechselt, gesägt und mit dem Pinsel bemalt.
STILE.holz = K => {
const {T,V,root,anim,LM,d,canvas}=K, rnd=K.rnd(5);
const GL=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const wood=(m,s=1,a=.2)=>{m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;'+GL).replace('#include <color_fragment>',`#include <color_fragment>\nvec3 w=vP*${s.toFixed(2)};float rg=length(w.yz*vec2(2.2,3.)+vec2(.7,.4)+n3(w*vec3(.8,2.,2.))*.5);float gr=.5+.5*sin(rg*17.);gr=gr*gr;float fb=n3(w*vec3(3.,46.,46.));diffuseColor.rgb*=1.06-${a.toFixed(2)}*(gr*.6+fb*.75);`)};m.customProgramCacheKey=()=>'w'+s+a;return m};
const cache={},M=c=>typeof c!=='string'?c:cache[c]??=wood(new T.MeshStandardMaterial({color:c,roughness:.58}));
const mesh=(g,c,x=0,y=0,z=0,p=root)=>{const m=new T.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
// Klötze mit gerundeten Kanten
const rr=(w,q,r)=>{const s=new T.Shape(),a=w/2,b=q/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);return s};
const block=(w,q,e)=>{const r=Math.min(.07,Math.min(w,q,e)*.28);if(Math.min(w,q,e)<.09)return new T.BoxGeometry(w,q,e);const g=new T.ExtrudeGeometry(rr(w-2*r,e-2*r,r*.9),{depth:q-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:3});g.rotateX(-Math.PI/2);g.translate(0,-q/2+r,0);return g};
const lathe=(p,n=28)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n);
const turned=(a,b,q)=>{const r=Math.min(.05,q*.25,Math.max(a,b)*.3);return lathe([[0,-q/2],[Math.max(0,b-r),-q/2],[b,-q/2+r],[a,q/2-r],[Math.max(0,a-r),q/2],[0,q/2]])};
const slabTri=(pts,e,r=.09)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(a=>new T.Vector2(...a))),{depth:e-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3});g.translate(0,0,-e/2+r);return g};
const h={mesh,box:(w,q,e,c,x,y,z,p)=>mesh(block(w,q,e),c,x,y+q/2,z,p),cyl:(a,b,q,n,c,x,y,z,p)=>mesh(q<.08||n===8&&a>.3?new T.CylinderGeometry(a,b,q,n===8?8:28):turned(a,b,q),c,x,y+q/2,z,p),ball:(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,20,14),c,x,y,z,p),
  cone:(r,q,n,c,x,y,z,p)=>mesh(n===4?new T.ConeGeometry(r,q,4):lathe([[0,-q/2],[r-.03,-q/2],[r,-q/2+.04],[.05,q/2-.05],[0,q/2]]),c,x,y+q/2,z,p),dome:(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,24,12,0,7,0,1.6),c,x,y,z,p),
  roof:(w,q,e,c,x,y,z,p)=>mesh(slabTri([[-w/2+.04,.03],[w/2-.04,.03],[0,q-.03]],e,.04),c,x,y,z,p),mansard:(w,q,e,c,x,y,z,p)=>mesh(block(w,q*.8,e),c,x,y+q*.4,z,p),mound:(r,q,c,x,y,z,p)=>mesh(turned(r*.82,r,q),'#6f9a52',x,y+q/2,z,p),
  rock:(r,q,c,x,y,z,p)=>mesh(lathe([[0,0],[r*.96,0],[r,.08],[r*.72,q*.55],[r*.3,q*.93],[0,q]],7),c,x,y,z,p),
  wheel(g){mesh(turned(1.05,1.05,.75),'#f2bd3a',0,.375,0,g);for(const[x,z,r]of[[-.6,.3,.15],[-.4,-.55,.18],[.45,-.55,.12],[.7,.1,.14],[.3,.7,.13],[-.2,.75,.08]])mesh(new T.CircleGeometry(r,20).rotateX(-Math.PI/2),'#a86f14',x,.756,z,g);for(let i=0;i<7;i++){const a=i*.9+.3,q=mesh(new T.CircleGeometry(.1+rnd()*.09,20),'#a86f14',Math.sin(a)*1.056,.36+(rnd()-.5)*.2,Math.cos(a)*1.056,g);q.rotation.y=a}},
  spray:wood(new T.MeshStandardMaterial({color:'#dff0f7',roughness:.5}),1,.08),foam:wood(new T.MeshStandardMaterial({color:'#bfe0ee',roughness:.5}),1,.12)};
const mo=modelle(h,T,anim);

// Licht und Tischplatte
root.add(new T.HemisphereLight('#fff4e2','#6b4a35',.6));K.lamp(root,'#ffebcd',2.45,-18,30,18,6);
const planks=canvas(1024,1024,x=>{const r=K.rnd(3);for(let i=0;i<8;i++){const l=23+r()*6;x.fillStyle=`hsl(${19+r()*5} 42% ${l}%)`;x.fillRect(0,i*128,1024,128);for(let j=0;j<70;j++){x.strokeStyle=r()>.5?'rgba(20,8,2,.16)':'rgba(255,190,130,.07)';x.lineWidth=.6+r()*2;const y=i*128+r()*128,a=r()*7;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(340,y+a,680,y-a,1024,y);x.stroke()}x.fillStyle='rgba(12,4,0,.75)';x.fillRect(0,i*128,1024,3);x.fillRect((i*389)%1024,i*128,3,128)}});planks.wrapS=planks.wrapT=T.RepeatWrapping;planks.repeat.set(9,9);
const table=mesh(new T.PlaneGeometry(260,260).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:planks,roughness:.62,envMapIntensity:.5}),0,-2.55,0);table.castShadow=false;

// Grundplatte
const [gg,gt]=K.ground(x=>{x.fillStyle='#8fb573';x.fillRect(-36,-24,72,48);x.lineWidth=.03;for(let i=0;i<820;i++){const y=-24+i*.06+rnd()*.06;x.strokeStyle=rnd()>.5?'rgba(45,80,30,.13)':'rgba(255,255,230,.12)';x.lineWidth=.015+rnd()*.05;x.beginPath();x.moveTo(-36,y);x.bezierCurveTo(-12,y+Math.sin(i*.09)*.8,12,y-Math.cos(i*.07)*.8,36,y);x.stroke()}
  for(let i=0;i<130;i++){const a=(rnd()-.5)*66,b=(rnd()-.5)*44;if(d.road(a,b)<1.2||d.tile(a,b)<.4||d.lake(a,b)<.3)continue;x.fillStyle=['#fff6dc','#f4c542','#e8705a'][i%3];for(let q=0;q<5;q++){x.beginPath();x.arc(a+Math.cos(q*1.257)*.1,b+Math.sin(q*1.257)*.1,.065,0,7);x.fill()}x.fillStyle='#8a5a1c';x.beginPath();x.arc(a,b,.05,0,7);x.fill()}
  const lp=K.loop.getPoints(400),pp=K.pass.getPoints(120);x.lineJoin='round';for(const[p,c,w,a]of[[pp,0,1.12,'#54713f'],[pp,0,1,'#f0c95c'],[lp,1,1.42,'#54713f'],[lp,1,1.28,'#ecd9b0']]){K.line(x,p,c);x.strokeStyle=a;x.lineWidth=w;x.stroke()}
  K.lakes.forEach(l=>{K.line(x,l,1);x.strokeStyle='#54713f';x.lineWidth=.16;x.stroke()})});
const gm=mesh(gg,new T.MeshStandardMaterial({map:gt,roughness:.6}),0,.005,0);gm.castShadow=false;gm.userData.ground=1;
const b=mesh(K.slab(0,1.9,.28),wood(new T.MeshStandardMaterial({color:'#f5c446',roughness:.5}),.5,.16),0,-2.22,0);b.userData.ground=1;
const dr=canvas(128,128,x=>{x.fillStyle='#7a4c0c';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.fillStyle='#b67a1f';x.beginPath();x.arc(64,76,50,0,7);x.fill()}),dm=new T.MeshStandardMaterial({map:dr,transparent:true,roughness:.7});
for(let i=0;i<K.edge.length;i++){if(rnd()<.45)continue;const r=.13+rnd()*.32,[a,c]=K.edge[i],[n,m]=K.rim[i],q=mesh(new T.CircleGeometry(r,26),dm,a+n*.3,-.45-r-rnd()*(1.15-r),c+m*.3);q.rotation.y=Math.atan2(n,m);q.castShadow=false}
// Seen: blau lackierte Einlagen mit Wellenlinien
const wt=canvas(256,256,x=>{x.fillStyle='#4a9cc4';x.fillRect(0,0,256,256);x.strokeStyle='#cbe6f2';x.lineWidth=7;x.lineCap='round';for(const[a,c]of[[30,60],[150,120],[40,190],[170,230],[160,30]]){x.beginPath();x.moveTo(a,c);x.quadraticCurveTo(a+15,c-20,a+30,c);x.quadraticCurveTo(a+45,c+20,a+60,c);x.stroke()}});wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(.42,.42);
K.lakes.forEach(l=>{const g=new T.ExtrudeGeometry(K.shape(l),{depth:.03,bevelEnabled:true,bevelSize:.04,bevelThickness:.03,bevelSegments:2}).rotateX(-Math.PI/2);mesh(g,new T.MeshStandardMaterial({map:wt,roughness:.22}),0,.02,0).castShadow=false});

// Berge: gesägte Scheiben mit weisser Kappe
function alp(g,r,q,c,e=.62,tip=0){const P=[[-r,0],[-r*.62,q*.42],[-r*.44,q*.4],[tip-.16,q*.93],[tip,q],[tip+.17,q*.9],[r*.36,q*.5],[r*.52,q*.52],[r,0]],y=q*.6,L=(t,a,b)=>a+(b-a)*t;
  mesh(slabTri(P,e),c,0,.05,0,g);const lx=L((y-q*.4)/(q*.53),-r*.44,tip-.16),rx=L((q*.9-y)/(q*.4),tip+.17,r*.36),n=5,Z=[];for(let i=0;i<=n;i++)Z.push([L(i/n,rx,lx),y+(i%2?-.14:.16)*Math.min(1,q/3)]);mesh(slabTri([[tip-.16,q*.93],[tip,q],[tip+.17,q*.9],...Z].reverse(),e+.07),'#fdfaf0',0,.06,0,g)}
K.peaks.forEach(([x,z,r,q],i)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=(rnd()-.5)*.5;root.add(g);alp(g,r*1.05,q,['#8d99a6','#75838f','#a3a9a8'][i%3]);const s=new T.Group();s.position.set((i%2?-.75:.75)*r*.7,0,.62);g.add(s);alp(s,r*.62,q*.55,['#75838f','#a3a9a8','#8d99a6'][i%3],.46)});
K.hills.forEach(([x,z,r,q])=>{const g=new T.ExtrudeGeometry(new T.Shape().absarc(0,0,r*.95,0,Math.PI),{depth:.5,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:3,curveSegments:24});g.scale(1,q/r,1);mesh(g,'#5f8f4c',x,0,z-.3);const f=g.clone();f.scale(.6,.6,.7);mesh(f,'#7aa75c',x+r*.55,0,z+.35)});
{const[x,z,sc]=LM.matterhorn,g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(sc*.9);g.userData.joke='matterhorn';root.add(g);
  // Von Zermatt aus: Schulter links, krummer Gipfelkopf rechts, helle Ostwand und dunkle Nordwand
  const P=[[-2.4,0],[-1.85,.95],[-1.25,2.1],[-.8,3.2],[-.48,4],[-.12,4.2],[.02,4.4],[.32,5.3],[.62,5.95],[.86,6.2],[1.12,6.14],[1.32,5.84],[1.24,5.45],[1.04,5],[1.08,4.4],[1.26,3.5],[1.55,2.4],[1.98,1.25],[2.5,0]],q=(l,e,c)=>mesh(slabTri([...l].reverse(),e,.07),c,0,.08,0,g);
  mesh(slabTri(P,1,.1),'#5f6c79',0,.08,0,g);
  q([[-2.3,.02],[-1.8,.95],[-1.2,2.1],[-.75,3.2],[-.45,3.95],[-.08,4.15],[.1,4.4],[.4,5.2],[.72,5.7],[.62,4.7],[.5,4],[.66,3.2],[.36,2.1],[.5,1],[.3,.02]],1.4,'#9aa6b0');
  q([[.04,4.42],[.32,5.3],[.62,5.95],[.86,6.2],[1.12,6.14],[1.32,5.84],[1.24,5.45],[1.08,5.12],[.94,5.42],[.76,4.9],[.52,5.12],[.34,4.62]],1.56,'#fdfaf0');
  for(const l of[[[-.72,3.3],[-.2,3.5],[.5,3.32],[.1,3.2],[-.3,3.22]],[[-1.18,2.3],[-.5,2.52],[.3,2.3],[-.2,2.16],[-.6,2.2]],[[-1.75,1.12],[-.9,1.4],[.2,1.2],[-.3,1],[-1,1.05]]])q(l,1.5,'#fdfaf0');
  for(const l of[[[.7,4.05],[1.06,4.3],[1.1,3.95]],[[.85,2.95],[1.3,3.2],[1.4,2.8]],[[.75,1.7],[1.6,2],[1.75,1.55]]])q(l,1.12,'#fdfaf0')}
for(const i in mo.marks){const[x,z,s]=LM[i],g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.userData.joke=i;root.add(g);if(i==='sphinx'){alp(g,1.35,3,'#8d99a6',.8);const q=new T.Group();q.position.set(0,2.85,0);g.add(q);mo.marks[i](q)}else mo.marks[i](g)}

// Gedrechselte Bäume auf Dübeln
const inst=(geo,c,list,f)=>{const m=new T.InstancedMesh(geo,wood(new T.MeshStandardMaterial({color:'#fff',roughness:.55}),1.6,.22),list.length),o=new T.Object3D(),q=new T.Color();list.forEach((s,i)=>{o.position.set(s[0],0,s[1]);const k=.8+s[2]*.45;o.scale.set(k,k*(1+(s[2]*7%1)*.3),k);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,q.set(f(s,i)))});m.castShadow=m.receiveShadow=true;root.add(m)};
const tr=K.spots(190,1,1.2,31,(x,z)=>d.peak(x,z)>.1),fi=tr.filter((_,i)=>i%5),ap=tr.filter((_,i)=>!(i%5));
inst(lathe([[0,.2],[.36,.2],[.4,.25],[.38,.3],[.06,1.12],[0,1.16]],24),0,fi,(s,i)=>['#2f6b45','#478253','#7a9c47'][i%3]);inst(new T.SphereGeometry(.36,20,14).translate(0,.62,0),0,ap,(s,i)=>['#e0793c','#c9a13a','#d0553f'][i%3]);inst(new T.CylinderGeometry(.075,.075,.4,12).translate(0,.2,0),0,tr,()=>'#c79a63');

const font='700 $px "Baloo 2",Arial,sans-serif';
return {...mo,font,bg:new T.Color('#3a2117'),env:K.env('#fff6e6','#ffeccd','#5b3a28',.3),exposure:1,die:'#fbe6bd',rimColor:'#e6c894',
  side:()=>wood(new T.MeshStandardMaterial({color:'#e6c894',roughness:.55}),1,.2),top:m=>new T.MeshStandardMaterial({map:m,roughness:.5}),
  paint(x,t,i){const c=t.p?GROUPS[t.g].c:t.c,dk=K.PALE.includes(t.c),r=K.rnd(i*77+5);x.fillStyle='#ecd2a0';x.fillRect(0,0,640,520);x.fillStyle=c;x.beginPath();if(t.p)x.roundRect(20,20,600,325,34);else x.roundRect(20,20,600,480,34);x.fill();
    for(let j=0;j<75;j++){x.strokeStyle=r()>.45?'rgba(60,25,0,.11)':'rgba(255,255,255,.1)';x.lineWidth=1+r()*4;const y=r()*520,a=(r()-.5)*40;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(200,y+a,430,y-a,640,y+a*.4);x.stroke()}
    x.fillStyle=t.p?'#fff8e6':dk?'#4a2810':'#fff8e6';K.fit(x,t.n,font,560,t.p?290:290,148,320,t.p?196:215);x.fillStyle=t.p||dk?'#4a2810':'#fff8e6';K.fit(x,t.p?t.p+'.–':t.s.replace(/ /g,'\u00a0'),font,540,150,t.p?138:88,320,t.p?442:412)}};
};
