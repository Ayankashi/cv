(async()=>{'use strict';
const boot=window.fieldnotesBoot; await boot.step(12,'Surveying the island','Preparing the original world geometry');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store={get(k){try{return localStorage.getItem('aks-v6-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('aks-v6-'+k,v)}catch{}}},CONTACT={github:'',linkedin:'',email:''};
const sectionRooms={home:0,about:1,projects:2,lab:6,contact:7,playground:8};const rooms=['Arrival','Profile','Relay','Pulse','Atlas','Prism','Lab','Contact','Playground'],coords=[[0,8],[-8,4],[-8,-4],[0,-8],[8,-4],[8,4],[0,0],[13.8,-.05]],names=['Arrival','Profile','Relay','Pulse','Atlas','Prism','Lab','Contact'];
const RADIUS=27.6, WALK_RADIUS=26.4;
const sites=[{x:0,z:9,c:'#e1b274',roof:'#a95e49',w:4,d:3,h:2.6},{x:-9,z:4,c:'#f2d9a3',roof:'#bd7454',w:4,d:3,h:3.3},{x:-9,z:-4,c:'#f3cd9e',roof:'#b95e4d',w:4,d:3,h:3.4},{x:0,z:-9,c:'#d1d9e5',roof:'#647d98',w:4,d:3,h:3.5},{x:9,z:-4,c:'#b6d2b2',roof:'#648d72',w:4,d:3,h:3.2},{x:9,z:4,c:'#e4c2aa',roof:'#a66a62',w:4,d:3,h:3.2},{x:0,z:0,c:'#faf7ed',roof:'#eeeae1',w:4.4,d:3.5,h:6.15},{x:13.8,z:-2.5,c:'#e8d8b4',roof:'#937a9f',w:3,d:2.4,h:2.2}];
// The four projects are playground installations, not buildings.
const rides=[{x:-4.7,z:-12.2,w:3.1,d:3.1,h:2.9,kind:'Slide'},{x:4.7,z:-12.2,w:3.2,d:2.9,h:1.4,kind:'Seesaw'},{x:-4.7,z:-16.5,w:3.0,d:3.0,h:1.25,kind:'Merry-go-round'},{x:4.7,z:-16.5,w:3.4,d:2.8,h:2.8,kind:'Swings'}];
rides.forEach((r,i)=>sites[i+2]={...r,c:'#e5ba81',roof:'#638c84'});
const isRide=i=>i>=2&&i<=5;
const guideIds=[0,1,8,6,7],guideId=i=>isRide(i)?8:i;
const GUIDE_TOTAL=guideIds.length;
const inPark=(x,z)=>Math.abs(x)<7.3&&z< -9.7&&z> -19;
const colliders=[];const lampPosts=[],doorLights=[];
const solid=(x,z,w,d)=>colliders.push({x,z,w,d});
// Front doors and equipment interaction points are clear of physical objects.
const doors=[[0,12.15],[-6.29,4],[-2.5,-12.2],[2.5,-12.2],[-2.5,-16.5],[2.5,-16.5],[0,3.2],[13.8,-.05],[0,-9.85]];
let canvas=$('#worldCanvas'),stage=$('#world'), reduced=matchMedia('(prefers-reduced-motion: reduce)');let motionOff=reduced.matches,theme=store.get('theme')==='night'?'night':'day',current=0,visited=new Set([0]),following=false,reader=false,angle=.63,elevation=.52,zoom=1,player={x:-4.3,z:7.4,a:0,step:0},target=null,route=[],destination=-1,keys=new Set(),last=0,raf=0,W=1,H=1,DPR=1,dirty=true;
let world=[],layer=0;let rng=1234567;function rnd(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
const rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];const tone=(c,k)=>c.map(x=>clamp(x*k,0,1));
function face(v,c,edge=false){world.push({v,c:typeof c==='string'?rgb(c):c,edge,layer})}
function box(x,y,z,w,h,d,c,edge=true){let a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,t=y+h;const C=typeof c==='string'?rgb(c):c;face([[a,t,f],[a,t,g],[b,t,g],[b,t,f]],tone(C,1.07),edge);face([[a,y,g],[b,y,g],[b,t,g],[a,t,g]],tone(C,.92),edge);face([[b,y,f],[a,y,f],[a,t,f],[b,t,f]],tone(C,.72),edge);face([[b,y,g],[b,y,f],[b,t,f],[b,t,g]],tone(C,.81),edge);face([[a,y,f],[a,y,g],[a,t,g],[a,t,f]],tone(C,.99),edge)}
function emissiveBox(x,y,z,w,h,d,c,edge,emission){const start=world.length;box(x,y,z,w,h,d,c,edge);for(let i=start;i<world.length;i++)world[i].emission=emission;}
function cyl(x,y,z,r,h,c,n=16,rt=r,edge=false){const C=typeof c==='string'?rgb(c):c,top=[];for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;const p=[x+r*Math.cos(a),y,z+r*Math.sin(a)],q=[x+r*Math.cos(b),y,z+r*Math.sin(b)],s=[x+rt*Math.cos(b),y+h,z+rt*Math.sin(b)],t=[x+rt*Math.cos(a),y+h,z+rt*Math.sin(a)];face([p,q,s,t],tone(C,.86+.14*Math.cos(a-.7)),edge);top.push(t)}if(rt>0)face(top,tone(C,1.07),edge)}
function roof(x,y,z,w,d,h,c){const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,C=rgb(c);face([[a,y,f],[a,y,g],[x,y+h,g],[x,y+h,f]],tone(C,1.05),true);face([[x,y+h,f],[x,y+h,g],[b,y,g],[b,y,f]],tone(C,.84),true);face([[a,y,g],[b,y,g],[x,y+h,g]],tone(C,.92),true);face([[b,y,f],[a,y,f],[x,y+h,f]],tone(C,.75),true);box(x,y+h-.025,z,.09,.09,d,'#715b4e',false)}
function line(x1,z1,x2,z2,width,y,c){const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz),a=-dz/l*width/2,b=dx/l*width/2;face([[x1+a,y,z1+b],[x2+a,y,z2+b],[x2-a,y,z2-b],[x1-a,y,z1-b]],c)}
function tree(x,z,s=1){cyl(x,.1,z,.12*s,1.25*s,'#8a7456',7,.085*s);cyl(x,.85*s,z,.75*s,.85*s,'#6d9877',9,.52*s,true);cyl(x,1.55*s,z,.52*s,.55*s,'#83ac83',9,.13*s,true)}
function shrub(x,z,s=1){cyl(x,.03,z,.34*s,.36*s,'#91ae83',8,.23*s)}
function lamp(x,z){box(x,.02,z,.12,1.45,.12,'#536b61',false);box(x,1.34,z,.20,.10,.20,'#415850',false);emissiveBox(x,1.45,z,.32,.28,.32,'#ffdf97',true,[1,.87,.54]);box(x,1.45,z,.18,.18,.18,'#fff2ba',false);box(x,1.73,z,.39,.07,.39,'#536b61')}
function bench(x,z){box(x,.03,z,.1,.35,.42,'#6d7967');box(x+.8,.03,z,.1,.35,.42,'#6d7967');box(x+.4,.38,z,1.05,.09,.54,'#c38e5e');box(x+.4,.55,z-.22,1.05,.25,.09,'#bd855b')}
// Original hand-built architectural details for the miniature world.
const CURVE=.006; const earth=(x,z)=>-CURVE*(x*x+z*z);
const oldFace=face;let buildingAnchor=null;
// Curve each small mesh element with the terrain. Larger ground polygons are tessellated separately.
face=function(v,c,edge=false){oldFace(layer>0?v.map(p=>[p[0],p[1]+(buildingAnchor?earth(buildingAnchor.x,buildingAnchor.z)-2*CURVE*(buildingAnchor.x*(p[0]-buildingAnchor.x)+buildingAnchor.z*(p[2]-buildingAnchor.z)):earth(p[0],p[2])),p[2]]):v,c,edge)};
const originalLine=line;
line=function(x,z,X,Z,width,y,c){const d=Math.hypot(X-x,Z-z),n=Math.max(1,Math.ceil(d/1.1));for(let i=0;i<n;i++)originalLine(x+(X-x)*i/n,z+(Z-z)*i/n,x+(X-x)*(i+1)/n,z+(Z-z)*(i+1)/n,width,y,c)};
function oval(x,z,rx,rz,y,c,n=20){const v=[];for(let i=0;i<n;i++){const t=i*Math.PI*2/n;v.push([x+Math.cos(t)*rx,y,z+Math.sin(t)*rz])}face(v,c)}
function globe(){const R=RADIUS,N=88;let top=[];const pal=['#a2b774','#a6bc79','#adc17e','#a8bd78'];function radial(r,t,y){return [Math.cos(t)*r,y,Math.sin(t)*r]}for(let j=0;j<16;j++){const r0=R*j/16,r1=R*(j+1)/16;for(let k=0;k<N;k++){const a=k*2*Math.PI/N,b=(k+1)*2*Math.PI/N;let v=[radial(r0,a,earth(r0,0)),radial(r1,a,earth(r1,0)),radial(r1,b,earth(r1,0)),radial(r0,b,earth(r0,0))];oldFace(v,pal[(j+Math.floor(k/8))%4])}}// layered rock shell; sea-green rim and sculpted rounded underside
const bands=[{r:14.7,y:earth(R,0),c:'#e2c58b'},{r:14.9,y:-5.02,c:'#d4b57d'},{r:14.6,y:-5.35,c:'#a6a87d'},{r:13.9,y:-6.24,c:'#789d91'},{r:12.4,y:-7.3,c:'#659486'},{r:10.0,y:-9.1,c:'#648a80'},{r:6.8,y:-10.5,c:'#587e76'},{r:3.5,y:-11.45,c:'#55776e'},{r:0,y:-11.8,c:'#55776e'}];for(let j=0;j<bands.length-1;j++){const A=bands[j],B=bands[j+1];for(let k=0;k<N;k++){const a=k*2*Math.PI/N,b=(k+1)*2*Math.PI/N;oldFace([radial(A.r*R/14.7,a,A.y),radial(B.r*R/14.7,a,B.y),radial(B.r*R/14.7,b,B.y),radial(A.r*R/14.7,b,A.y)],tone(rgb(A.c),.91+.09*Math.cos(a-.6)),j<3&&k%4===0)}}}
function inkLine(x,y,z,X,Y,Z,w,c){const dx=X-x,dz=Z-z,dy=Y-y;const l=Math.hypot(dx,dz,dy)||1;const a=-dz/l*w/2,b=dx/l*w/2;face([[x+a,y,z+b],[X+a,Y,Z+b],[X-a,Y,Z-b],[x-a,y,z-b]],c)}
function canopy(x,y,z,r,c){const C=rgb(c),n=10;for(let j=0;j<4;j++){const a=-Math.PI/2+j*Math.PI/4,b=a+Math.PI/4;for(let k=0;k<n;k++){const t=k*Math.PI*2/n,u=(k+1)*Math.PI*2/n;const p=(lat,lon)=>[x+Math.cos(lon)*Math.cos(lat)*r,y+Math.sin(lat)*r*.92,z+Math.sin(lon)*Math.cos(lat)*r];face([p(a,t),p(a,u),p(b,u),p(b,t)],tone(C,.83+.13*Math.cos(t-.8)+.12*j/3),false)}}}
tree=function(x,z,s=1){oval(x+.2,z+.17,.64*s,.4*s,.021,'#91a46f',12);cyl(x,.01,z,.12*s,1.4*s,'#795b43',7,.07*s);canopy(x-.33*s,1.35*s,z,.65*s,'#78965c');canopy(x+.31*s,1.52*s,z-.13*s,.67*s,'#8aab69');canopy(x,1.95*s,z,.69*s,'#a0b972');};
function pine(x,z,s=1){oval(x,z,.62*s,.4*s,.02,'#91a46f',12);cyl(x,.03,z,.1*s,1.3*s,'#86624b',7);for(let j=0;j<3;j++)cyl(x,(.52+j*.56)*s,z,(.76-j*.16)*s,.9*s,['#547b65','#6b9470','#91ae79'][j],9,.05,true)}
function flowers(x,z,s=1){for(let i=0;i<3;i++){const xx=x+(rnd()-.5)*.5,zz=z+(rnd()-.5)*.45;box(xx,.01,zz,.018,.17*s,.018,'#628255',false);cyl(xx,.15*s,zz,.085*s,.05*s,['#fff0b7','#e7a19b','#f9dfd3'][i],5,.05*s)}}
function fence(x,z,n,axis=0){const C='#d5c6a0';for(let i=0;i<=n;i++){const xx=x+(axis?0:i*.5),zz=z+(axis?i*.5:0);box(xx,.02,zz,.09,.46,.09,'#a68a65');if(i<n){box(xx+(axis?0:.25),.13,zz+(axis?.25:0),axis?.055:.5,.065,axis?.5:.055,C,false);box(xx+(axis?0:.25),.31,zz+(axis?.25:0),axis?.055:.5,.055,axis?.5:.055,C,false)}}}
function windowDetail(x,y,z,w=.67){box(x,y,z,w,.62,.075,'#f8e5b9');box(x,y+.075,z+.045,w-.13,.47,.05,'#527e81',false);box(x,y+.09,z+.079,.038,.45,.02,'#f5e3b8',false);box(x,y+.32,z+.079,w-.13,.038,.02,'#f5e3b8',false);box(x,y-.06,z+.08,w+.14,.08,.19,'#b69c7b');}
// Record physical props at construction time. Low flowers and paving are walkable.
const originalTree=tree,originalPine=pine,originalShrub=shrub,originalLamp=lamp,originalBench=bench,originalFence=fence,originalFlowers=flowers;
flowers=function(x,z,s=1){const at=world.length;originalFlowers(x,z,s);if(!roadClear(x,z,.5+.17*s,.45+.17*s))world.length=at;};
tree=function(x,z,s=1){if(inPark(x,z))return;keepRoadside('tree',x,z,1.85*s,1.6*s,()=>{solid(x,z,.35*s,.35*s);originalTree(x,z,s)})};
pine=function(x,z,s=1){if(inPark(x,z))return;keepRoadside('pine',x,z,1.55*s,1.55*s,()=>{solid(x,z,.85*s,.85*s);originalPine(x,z,s)})};
shrub=function(x,z,s=1){if(inPark(x,z))return;keepRoadside('shrub',x,z,.7*s,.7*s,()=>{solid(x,z,.55*s,.55*s);originalShrub(x,z,s)})};
lamp=function(x,z){keepRoadside('lamp',x,z,.42,.42,()=>{solid(x,z,.24,.24);lampPosts.push([x,z]);originalLamp(x,z)})};
bench=function(x,z){keepRoadside('bench',x+.4,z,1.12,.7,()=>{solid(x+.4,z,1.1,.65);originalBench(x,z)})};
fence=function(x,z,n,axis=0){if(Array.from({length:n*5+1},(_,i)=>roadDistance(x+(axis?0:i*.1),z+(axis?i*.1:0))).some(d=>d<.25))return;solid(x+(axis?0:n*.25),z+(axis?n*.25:0),axis?.16:n*.5+.12,axis?n*.5+.12:.16);originalFence(x,z,n,axis)};
// The island is a sculpted round diorama: layered rock, grass, a shoreline, and a surrounding water disk.
globe();
layer=1;
// Connected neighbourhood roads, curved around the buildings and public gardens.
const roadSegments=[];
function street(points,width=1.65,closed=false){
 const n=points.length, path=[];const get=i=>points[closed?(i+n)%n:clamp(i,0,n-1)];
 for(let i=0;i<(closed?n:n-1);i++){const p0=get(i-1),p1=get(i),p2=get(i+1),p3=get(i+2);const steps=Math.max(4,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/.52));for(let j=0;j<steps;j++){let t=j/steps,t2=t*t,t3=t2*t;path.push([0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)));}}
 path.push(closed?path[0]:points[n-1]);
 // Continuous curved ribbon, sampled across the road as well as along it. No overlapping
 // disks at joins, so the edges remain smooth and do not flicker on the curved terrain.
 const count=path.length-(closed?1:0);const normal=i=>{let prev=path[closed?(i-1+count)%count:Math.max(0,i-1)],next=path[closed?(i+1)%count:Math.min(count-1,i+1)];let dx=next[0]-prev[0],dz=next[1]-prev[1],l=Math.hypot(dx,dz)||1;return [-dz/l,dx/l]};
 const ribbon=(w,y,c)=>{const rows=Array.from({length:count},(_,i)=>{let n=normal(i);return Array.from({length:7},(_,k)=>{let off=(k/6-.5)*w;return [path[i][0]+n[0]*off,y,path[i][1]+n[1]*off]})});for(let i=0;i<(closed?count:count-1);i++){let j=(i+1)%count;for(let k=0;k<6;k++){face([rows[i][k],rows[j][k],rows[j][k+1]],c);face([rows[i][k],rows[j][k+1],rows[i][k+1]],c)}}if(!closed){for(const i of [0,count-1]){const p=path[i],n=normal(i),sign=i===0?-1:1;let tangent=[n[1]*sign,-n[0]*sign];for(let k=0;k<20;k++){const pt=a=>[p[0]+w/2*(Math.cos(a)*n[0]+Math.sin(a)*tangent[0]),y,p[1]+w/2*(Math.cos(a)*n[1]+Math.sin(a)*tangent[1])];face([[p[0],y,p[1]],pt(k*Math.PI/20),pt((k+1)*Math.PI/20)],c)}}}};
 for(let i=1;i<path.length;i++)roadSegments.push([path[i-1],path[i],width]);
 const path21=width===1.57||width===1.38;ribbon(width+.10,path21?.062:.074,path21?'#ad845a':'#858e8b');ribbon(width,path21?.091:.108,path21?'#dfb97d':'#a2aaa5');
}
function roadDistance(x,z){let best=Infinity;for(const [a,b,w] of roadSegments){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);best=Math.min(best,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)-w*.5)}return best}
const roadClear=(x,z,w=0,d=w,margin=.12)=>roadDistance(x,z)>Math.hypot(w,d)/2+margin;
const roadsideAudit=[];
function keepRoadside(kind,x,z,w,d,build){if(!roadClear(x,z,w,d))return false;roadsideAudit.push({kind,x,z,w,d});build();return true}
street([[-6.1,7.1],[-6.05,5.9],[-5.7,4.0],[-6.0,1.2],[-6.1,-2.1],[-5.25,-5.2],[-4.3,-7.0],[-1.6,-8.2],[1.2,-8.15],[3.05,-7.25],[3.72,-5.55],[3.95,-3.6],[4.25,-2.0],[5.1,-1.15],[6.55,-1.0],[8.55,-1.45],[10.7,-.3],[10.6,1.8],[10.2,4.45],[8.55,6.85],[7.0,8.1],[5.1,10.05],[3.1,12.1],[0.2,12.45],[-2.7,12.2],[-4.55,11.15],[-5.7,9.5]],2.15,true);
street([[-6.1,7.1],[-5,7.4],[-4.3,7.4]],1.55); // Arrival
street([[-5.7,4],[-6.35,4]],1.12); // Profile doorstep
street([[10.7,-.3],[12.1,.5],[13.8,-.05]],1.72); // Contact
street([[-1.6,-8.2],[-.65,-8.85],[0,-9.15]],1.55); // Access ends outside the playground


// Laterite footpaths are separate from the auto-rickshaw circuit.

street(Array.from({length:48},(_,i)=>{const a=i*Math.PI/24,r=21.2+.32*Math.sin(4*a);return [r*Math.cos(a),r*Math.sin(a)]}),1.57,true);
for(const p of [
 [[-6.1,-2.1],[-9,-2.4],[-13,-2.2],[-17,-1],[-21.2,0]],
 [[10.6,1.8],[13,1.95],[16.8,1.65],[21.2,0]],
 [[.2,12.45],[1.8,14.8],[1.55,17.8],[0,21.2],[0,23.7]],
 [[-5.25,-5.2],[-8,-7],[-9.3,-11.5],[-9.6,-15],[-8.2,-19.9]]
])street(p,1.38);

// Sand follows the curved surface in small triangles, not a single sinking polygon.
layer=1;
function sandPatch(){const rings=12,N=64,colors=['#dfc894','#e1ca96','#e3ce9b','#e2cb97'];function pt(r,k){const a=k*2*Math.PI/N;const irregular=1+.025*Math.sin(3*a)+.018*Math.cos(5*a);return [7.05*r*Math.cos(a)*irregular,.065,-14.25+4.6*r*Math.sin(a)*irregular]}for(let j=0;j<rings;j++)for(let k=0;k<N;k++){const a=pt(j/rings,k),b=pt((j+1)/rings,k),c=pt((j+1)/rings,k+1),d=pt(j/rings,k+1);face([a,b,c],colors[(j+Math.floor(k/8))%4]);if(j)face([a,c,d],colors[(j+Math.floor(k/8))%4]);}}
sandPatch();
layer=2;

// A pond, bridge, and gardens in the four quadrants.

cyl(3.3,.035,3.3,1.85,.035,'#dac5a1',24);cyl(3.3,.08,3.3,1.59,.03,'#7bb8b1',28);for(let i=0;i<6;i++){let a=i*2.4;const x=3.3+Math.cos(a)*1.08,z=3.3+Math.sin(a)*1.08;cyl(x,.12,z,.19,.025,'#9cbb83',7);if(i%2===0)cyl(x,.15,z,.075,.08,'#f4c4aa',7)}
for(let i=0;i<48;i++){const a=rnd()*Math.PI*2,r=10.7+rnd()*2.2;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(sites.some(s=>Math.abs(x-s.x)<s.w/2+.5&&Math.abs(z-s.z)<s.d/2+.5))continue;cyl(x,.012,z,.11,.025,i%3===0?'#e5c0a3':'#e2d5a6',5)}
layer=2;
// Small timber dock and a boat, tucked into the coastal edge.
for(let k=0;k<7;k++)box(-12.7-k*.31,-.06,2.4,.29,.11,1.24,'#b49a72',false);
for(const z of [1.88,2.92])for(const x of [-13.1,-14.3])box(x,-.5,z,.11,.9,.11,'#796c56');
box(-14.1,-.67,4.2,.65,.16,1.5,'#a67d59');box(-14.1,-.49,4.2,.44,.08,.9,'#e0c28f');box(-14.1,-.4,4.2,.09,.74,.09,'#8c795e');face([[-14.1,.3,4.2],[-14.1,-.3,4.2],[-14.1,-.3,4.85]],'#f2e3b7',true);
for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const x=Math.cos(a)*12.4,z=Math.sin(a)*12.4;if(Math.abs(x)<2.5&&z>9)continue;(i%3===0?pine:tree)(x,z,.65+rnd()*.35)}
for(const [x,z] of [[-3.3,-3.6],[3.5,-3.4],[-3.5,3.4],[-10,0],[10,0],[-3.8,-10],[4,-10]]){tree(x,z,.72);shrub(x+.6,z+.5,.8);shrub(x-.5,z+.6,.7)}
for(const [x,z] of [[-5.1,6],[-5.1,-6],[5.1,6],[5.1,-6],[-5.1,0],[5.1,0],[1.1,8.2]])lamp(x,z);

for(let i=0;i<8;i++){let a=i*Math.PI/4+.2;let x=Math.cos(a)*11.6,z=Math.sin(a)*11.6;keepRoadside('planter',x,z,.42,.42,()=>{box(x,.04,z,.38,.2,.38,'#d0b58e');shrub(x,z,.6)})}
// Original India-inspired architecture, built entirely from resident 3D geometry.
// All dimensions are in world units. Four elevations, not camera-facing sprites.
const architectureLights=[];
const ivory='#faf7ed',marble='#eeeae1',stone='#d4cec2',recess='#b5b1a8',brass='#c4a15a';
function facade(s,side){const {x,z,w,d}=s;return (u,y,depth,ww,hh,dd,c,emit=null,edge=false)=>{let X,Z,W,D;if(side===0){X=x+u;Z=z+d/2+depth;W=ww;D=dd}else if(side===1){X=x+w/2+depth;Z=z-u;W=dd;D=ww}else if(side===2){X=x-u;Z=z-d/2-depth;W=ww;D=dd}else{X=x-w/2-depth;Z=z+u;W=dd;D=ww}if(emit)emissiveBox(X,y,Z,W,hh,D,c,edge,emit);else box(X,y,Z,W,hh,D,c,edge)}}
function archShape(x,y,z,w,h,c,depth=.03){ // semicircular head on rectangular opening, facing +z
 const r=w/2,base=y+h-r;face([[x-r,y,z],[x+r,y,z],[x+r,base,z],[x-r,base,z]],c);for(let j=0;j<16;j++){let a=j*Math.PI/16,b=(j+1)*Math.PI/16;face([[x,base,z],[x+r*Math.cos(a),base+r*Math.sin(a),z],[x+r*Math.cos(b),base+r*Math.sin(b),z]],c)}
}
function houseWindow(s,side,u,y,w=.65,h=.70,trim='#e6d8bb',paint='#4c746d',jali=false){const f=facade(s,side);f(u,y-.045,.035,w+.17,h+.13,.10,trim);f(u,y,.10,w,h,.046,paint,[1,.76,.40]);f(u,y-.08,.13,w+.24,.075,.26,trim);f(u,y+h+.045,.15,w+.28,.075,.36,trim);for(const a of [-1,1]){f(u+a*(w/2-.04),y,.135,.065,h,.045,paint);f(u+a*(w/2+.08),y+.02,.08,.10,h-.03,.10,trim)}f(u,y,.15,.045,h,.035,trim);f(u,y+h*.52,.15,w,.04,.035,trim);if(jali){for(let k=1;k<5;k++)f(u-w/2+w*k/5,y,.17,.027,h,.026,paint);for(let k=1;k<5;k++)f(u,y+h*k/5,.17,w,.026,.026,paint)}}
function rail(s,side,u,y,len,depth,paint){const f=facade(s,side);f(u,y,depth,len,.065,.09,paint);f(u,y+.39,depth,len,.075,.10,paint);for(let k=0;k<=Math.floor(len/.18);k++){let a=-len/2+len*k/Math.floor(len/.18);f(u+a,y+.06,depth,.037,.34,.055,paint)}for(const a of [-1,1])f(u+a*len/2,y-.035,depth,.10,.52,.13,paint)}
// House coordinates face +Z. Profile turns east while retaining its collision footprint.
function indianHouse(site,i){
 const east=i===1,goa=i===0,w=east?site.d:site.w,d=east?site.w:site.d,B=d/2;
 const local=(u,v)=>east?[site.x+v,site.z-u]:[site.x+u,site.z+v];
 const saved=face;
 face=(points,c,e)=>saved(points.map(([u,y,v])=>{const [x,z]=local(u,v);return [x,y,z]}),c,e);
 try{
 const s={x:0,z:0,w,d},f=facade(s,0),cream='#fff0cd',wood='#593325',jade='#195654',rose='#d87557',clay='#ae4930',wall=goa?'#efb53f':east?rose:'#67bfaf',H=goa?2.32:east?3.54:2.18;
 const pair=[-1,1];
 box(0,-.03,0,w+.18,.29,d+.18,'#997359',false);
 box(0,.26,0,w,H-.26,d,wall,false);
 for(const y of [.26,H-.14,H-.04])box(0,y,0,w+.13,.08,d+.13,cream,false);
 for(let j=0;j<4;j++){
   const a=facade(s,j),L=j%2?d:w;
   for(const k of pair){
     a(k*(L/2-.08),.33,.03,.14,H-.36,.09,cream);
     const u=k*(j===0?L*.315:L*.245);
     houseWindow(s,j,u,.67,.51,.79,cream,jade,east);
     if(goa)for(const t of pair){
       a(u+t*.36,.65,.16,.17,.82,.065,jade);
       for(let m=0;m<6;m++)a(u+t*.36,.71+.125*m,.2,.15,.027,.03,'#548575');
     }
     if(east&&j!==0)houseWindow(s,j,u,2.26,.65,.8,cream,wood,true);
   }
 }
 // Teak double door, inset panels, brass studs and a marigold toran.
 f(0,.26,.06,1.03,1.53,.14,cream);
 f(0,.27,.15,.86,1.42,.10,wood);
 for(const k of pair){
   for(let m=0;m<3;m++){
     f(k*.195,.34+m*.43,.216,.322,.365,.045,'#a55a30');
     f(k*.195,.38+m*.43,.244,.25,.28,.025,'#753c23');
     f(k*.195,.493+m*.43,.263,.06,.06,.024,brass);
   }
   f(k*.06,.89,.26,.04,.17,.05,'#ffc767');
   f(k*.565,1.28,.12,.11,.28,.14,wood);
   f(k*.565,1.32,.20,.105,.19,.12,'#ffcd68',[1,.74,.32]);
   doorLights.push(local(k*.565,B+.25));
 }
 for(let m=-8;m<=8;m++)f(m*.058,1.67+.095*Math.cos(m*Math.PI/4),.26,.057,m%2?.085:.12,.055,m%2?'#ffbf17':'#de5816');
 const reach=goa?.83:east?.34:.46;
 f(0,.03,reach/2,goa?w:1.23,.24,reach,'#bb714e');
 for(let m=0;m<3;m++)f(0,.015,reach+.08+m*.145,1.28+m*.12,.18-.063*m,.16,m%2?'#c69571':'#e5c7a1');
 if(goa){
   for(const k of pair){
     for(const X of [.72,1.84]){
       cyl(k*X,.28,B+.71,.076,1.88,cream,12);
       for(const y of [.27,.46,1.92,2.07])box(k*X,y,B+.71,.21,.11,.21,cream,false);
     }
     f(k*1.29,.27,.64,1.08,.29,.29,cream);
     f(k*1.29,.56,.64,1.13,.065,.34,clay);
     f(k*1.29,.61,.775,1.08,.29,.085,cream);
     f(k*1.29,.90,.775,1.16,.055,.12,clay);
   }
   // Four tiled slopes with raised hip caps and exposed fascia.
   const R=2.28,T=B+.64,C=.38,Y=2.19;
   box(0,Y-.09,C,R*2,.105,T*2,wood,false);
   for(const k of pair)for(const end of [false,true]){
     const n=28;
     const point=(u,t)=>end?[k*(R-1.43*t),Y+t*1.07,C+u*T*(1-t)]:[u*(R-1.43*t),Y+t*1.07,C+k*T*(1-t)];
     for(let l=0;l<n;l++){
       let a=l*2/n-1,b=a+2/n;
       face([point(a,0),point(b,0),point(b,1),point(a,1)],['#b74727','#bf502c','#cf6438','#b74b30'][l%4]);
       beam(point(a,0),point(a,1),.037,'#de7140');
     }
     if(!end)for(const v of pair)beam(point(v,0),point(v,1),.095,'#f18750');
   }
   box(0,3.225,C,1.82,.12,.14,'#ed7541',false);
   solid(site.x,site.z+B+.52,w,.68);
 }else{
   box(0,H,0,w+.31,.135,d+.31,cream,false);
   box(0,H+.135,0,w,.04,d,'#cb9475',false);
   for(let j=0;j<4;j++)rail(s,j,0,H+.15,j%2?d:w,-.05,east?cream:jade);
   if(east){
     box(0,1.88,0,w+.24,.12,d+.24,cream,false);
     for(const u of [-.93,0,.93]){
       f(u,2.03,.14,.81,1.14,.38,'#b84f3a');
       archShape(u,2.17,B+.345,.69,.98,cream);
       archShape(u,2.22,B+.36,.53,.86,wood);
       f(u,2.27,.374,.46,.55,.02,jade,[1,.72,.32]);
       for(let m=-2;m<=2;m++){
         f(u+.099*m,2.24,.398,.025,.60,.035,cream);
         f(u,2.55+.11*m,.401,.50,.022,.033,cream);
       }
       f(u,2.07,.26,.86,.14,.49,cream);
       f(u,3.16,.23,.91,.085,.61,cream);
       for(let m=0;m<4;m++)f(u,3.24+m*.065,.23,.86-.15*m,.07,.56-.095*m,rose);
       cyl(u,3.5,B+.23,.075,.17,brass,8,.01);
     }
     for(const k of pair){
       const X=k*1.05,Z=-1.49,Y=H+.17;
       for(const a of pair)for(const b of pair)cyl(X+a*.29,Y,Z+b*.29,.054,.61,cream,8);
       box(X,Y+.61,Z,.87,.09,.87,cream,false);
       cyl(X,Y+.70,Z,.43,.17,rose,16,.365);
       cyl(X,Y+.87,Z,.365,.14,rose,16,.21);
       cyl(X,Y+1.01,Z,.21,.075,cream,16,.08);
       cyl(X,Y+1.085,Z,.08,.17,brass,10,.01);
     }
   }else{
     f(0,1.86,.25,2.96,.11,.59,cream);
     for(let m=-8;m<=8;m++)f(.168*m,1.97,.25,.108,.045,.57,clay);
     const y=H+.17;
     box(-.8,y,-.54,.93,.84,.88,wall,false);
     box(-.8,y+.84,-.54,1.05,.105,1.04,cream,false);
     box(-.8,y,-.08,.51,.72,.06,jade,false);
     cyl(.75,y,-.48,.39,.77,'#354349',20);
     for(let j=0;j<5;j++)cyl(.75,y+.12+j*.15,-.48,.402,.038,'#536167',20);
     cyl(.75,y+.77,-.48,.4,.085,'#34434b',20,.25);
     beam([.75,y+.83,-.48],[1.59,y+.83,-.48],.055,cream);
     beam([1.59,y+.83,-.48],[1.59,.08,-.48],.055,cream);
     for(const k of pair)cyl(k*1.13,y,.54,.028,1.02,wood,8);
     beam([-1.13,y+.98,.54],[1.13,y+.98,.54],.018,wood);

   }
 }
 }finally{face=saved}
}
// Temple tower profile with projecting central rathas and articulated corner ribs.
function shikharaRing(x,z,y,r){const p=[[-.76,-.76],[-.32,-.76],[-.32,-.90],[.32,-.90],[.32,-.76],[.76,-.76],[.76,-.32],[.90,-.32],[.90,.32],[.76,.32],[.76,.76],[.32,.76],[.32,.90],[-.32,.90],[-.32,.76],[-.76,.76],[-.76,.32],[-.90,.32],[-.90,-.32],[-.76,-.32]];return p.map(([u,v])=>[x+u*r,y,z+v*r])}
function tower(x,z,y,r,h){let last=null;const N=19;for(let i=0;i<=N;i++){const t=i/N,rad=r*(.17+.83*Math.pow(1-t,.72));const yy=y+h*t;const ring=shikharaRing(x,z,yy,rad);if(last)for(let j=0;j<ring.length;j++){let k=(j+1)%ring.length;face([last[j],last[k],ring[k],ring[j]],j%5===2?'#fdfaf0':j%5===1||j%5===3?'#e4e0d6':'#f0ede4');}if(i%2===0){const out=shikharaRing(x,z,yy,rad+.036),top=shikharaRing(x,z,yy+.035,rad+.034);for(let j=0;j<ring.length;j++){let k=(j+1)%ring.length;face([ring[j],ring[k],out[k],out[j]],'#c7c2b8');face([out[j],out[k],top[k],top[j]],ivory)}}last=ring}
 const yy=y+h; // ribbed amalaka stone disc and kalash
 cyl(x,yy,z,r*.24,.08,marble,28,r*.28);for(let j=0;j<28;j++){const a=j*Math.PI/14;canopy(x+Math.cos(a)*r*.23,yy+.10,z+Math.sin(a)*r*.23,r*.063,'#ece7dc')}cyl(x,yy+.13,z,r*.24,.09,ivory,28,r*.14);cyl(x,yy+.22,z,r*.10,.15,brass,16,r*.13);cyl(x,yy+.37,z,r*.13,.12,'#e0bd70',16,r*.035)}
function carvedColumn(x,z,y,h){box(x,y,z,.33,.10,.33,stone,false);box(x,y+.10,z,.27,.10,.27,ivory,false);cyl(x,y+.20,z,.13,.13,marble,12,.10);cyl(x,y+.33,z,.105,h-.64,ivory,12,.105);for(let k=0;k<8;k++){const a=k*Math.PI/4;box(x+.102*Math.cos(a),y+.35,z+.102*Math.sin(a),.025,h-.68,.025,'#d1ccc0',false)}for(let j=0;j<3;j++)cyl(x,y+.30+j*.07,z,.125,.025,stone,12,.125);cyl(x,y+h-.32,z,.14,.11,marble,12,.19);box(x,y+h-.21,z,.30,.09,.30,ivory,false);box(x,y+h-.12,z,.37,.12,.37,marble,false)}
function temple(){const x=0,z=0; // compact white stone temple, original Nagara-inspired design
 // Jagati plinth and steps, within the existing Lab plot.
 box(x,.035,z,4.58,.13,3.82,stone,false);box(x,.165,z,4.42,.12,3.66,ivory,false);box(x,.285,z,4.18,.12,3.48,marble,false);box(x,.405,z,4.08,.09,3.38,ivory,false);
 for(let j=0;j<5;j++)box(0,.04+j*.09,2.20-j*.105,1.60,.09,.46-j*.055,j%2?ivory:marble,false);
 // Sanctum, four carved elevations and a pillared mandapa facing the original access point.
 const core={x:0,z:-.52,w:2.55,d:2.18};box(0,.495,-.52,2.55,1.82,2.18,ivory,false);
 for(let side=0;side<4;side++){const f=facade(core,side),len=side%2?core.d:core.w;f(0,.54,.035,len+.08,.105,.12,stone);f(0,.68,.06,len+.12,.07,.14,ivory);f(0,1.99,.05,len+.10,.095,.14,marble);f(0,2.10,.05,len+.15,.075,.18,ivory);for(const k of [-1,1]){f(k*(len/2-.15),.74,.06,.18,1.19,.17,marble);f(k*(len/2-.15),1.89,.10,.27,.12,.22,ivory)}for(let j=0;j<7;j++){let u=-len*.40+j*len*.80/6;f(u,.76,.08,.16,.11,.06,stone);f(u,2.19,.12,.17,.11,.12,ivory)}if(side!==0){f(0,.92,.05,.65,.85,.10,recess);f(0,.96,.12,.52,.75,.07,'#777c78',[.95,.79,.54]);for(let j=-2;j<=2;j++)f(j*.105,.96,.18,.043,.75,.045,marble);for(let j=1;j<5;j++)f(0,.96+j*.15,.18,.52,.035,.045,marble);f(0,1.75,.14,.82,.09,.24,ivory)}}
 // Recessed arch entrance with concentric carved voussoirs and a warm inner chamber.
 const front=.59;archShape(0,.51,front+.018,.94,1.47,'#85776a');let start=world.length;archShape(0,.57,front+.025,.71,1.34,'#6b5744');for(let k=start;k<world.length;k++)world[k].emission=[.97,.67,.31];for(let side of [-1,1]){box(side*.49,.51,front+.08,.15,1.00,.19,marble,false);box(side*.49,.51,front+.12,.22,.12,.24,ivory,false);box(side*.49,1.42,front+.12,.23,.12,.22,ivory,false)}for(let k=0;k<14;k++){let a=k*Math.PI/14,b=(k+1)*Math.PI/14;let p=(r,t)=>[r*Math.cos(t),1.51+r*Math.sin(t),front+.13];face([p(.46,a),p(.60,a),p(.60,b),p(.46,b)],k%2?ivory:marble)}
 for(const X of [-1.64,1.64])for(const Z of [.66,1.40])carvedColumn(X,Z,.495,1.72);
 for(const X of [-1.64,1.64]){box(X,2.20,1.02,.43,.20,1.24,ivory,false);for(let j=0;j<5;j++)box(X,2.23,.52+j*.22,.48,.11,.10,stone,false)}
 box(0,2.21,1.10,3.70,.13,1.57,marble,false);box(0,2.34,1.10,3.83,.10,1.68,ivory,false);box(0,2.44,1.10,3.55,.11,1.52,marble,false);
 for(let j=0;j<13;j++){let X=-1.65+j*.275;box(X,2.26,1.91,.15,.12,.07,stone,false);box(X,2.39,1.88,.21,.065,.08,ivory,false)}
 // Layered pyramidal mandapa roof, not a flat slab.
 for(let k=0;k<8;k++){let w=3.50-k*.34,d=1.48-k*.14,Y=2.55+k*.105;box(0,Y,1.10,w,.065,d,ivory,false);box(0,Y+.065,1.10,w-.08,.045,d-.06,marble,false)}cyl(0,3.40,1.10,.19,.10,marble,20,.12);cyl(0,3.50,1.10,.11,.14,brass,16,.04);
 // Main tower base and subsidiary miniature spires.
 box(0,2.31,-.52,2.68,.15,2.31,marble,false);box(0,2.46,-.52,2.76,.12,2.40,ivory,false);tower(0,-.52,2.58,1.30,2.65);
 for(const X of [-1.04,1.04])for(const Z of [-1.32,.17]){box(X,2.57,Z,.55,.10,.55,stone,false);tower(X,Z,2.67,.36,.83)}
 // Flag atop the kalash; separate geometry so the silhouette remains readable.
 box(0,5.62,-.52,.035,.55,.035,brass,false);face([[0,6.16,-.52],[.55,6.05,-.52],[.04,5.92,-.52]],'#d59149',false);
 // Brass oil lamps and concealed architectural uplights. No fixtures extend into the road.
 for(const X of [-1.10,1.10]){cyl(X,.50,1.57,.13,.06,brass,14);cyl(X,.56,1.57,.045,.28,brass,12,.055);cyl(X,.84,1.57,.15,.06,brass,16,.18);const a=world.length;cyl(X,.90,1.57,.045,.09,'#ffd68b',10,0);for(let i=a;i<world.length;i++)world[i].emission=[1,.76,.34];architectureLights.push({x:X,z:1.57,y:earth(X,1.57)+.98,r:2.4,power:.38})}
 for(const [X,Z] of [[-1.87,-.95],[1.87,-.95],[-1.75,1.38],[1.75,1.38]])architectureLights.push({x:X,z:Z,y:earth(X,Z)+1.15,r:4.7,power:.49});
 architectureLights.push({x:0,z:-.48,y:3.50,r:3.4,power:.32});
}

sites.forEach((site,i)=>{if(isRide(i))return;buildingAnchor=site;if(i===6)temple();else indianHouse(site,i);buildingAnchor=null});
// Detailed parked car moved to the roadside so the widened road stays clear.
const ink20='#27343b',milk20='#fff1cd',red20='#ba4432',mint20='#146c64',gold20='#ffb527',skin20='#b97145';
function parkedCar(x,z){
 const b=block20;
 place20(x,z,Math.PI/2,1,()=>{
  b(0,.16,0,.92,.315,1.82,'#285770');b(0,.457,0,.873,.086,1.73,'#427799');
  b(0,.538,-.083,.777,.347,.92,'#85b8c2');b(0,.883,-.08,.817,.072,.971,'#386686');
  for(const k of [-1,1]){
   for(const m of [-1,1]){
    wheel20(k*.432,.196,m*.573,.19,0);
    b(k*.383,.515,m*.443-.08,.054,.381,.056,'#234c63');
    b(k*.508,.177,m*.573,.02,.062,.06,milk20);
    b(k*.307,.342,m*.914,.188,.092,.044,m>0?'#ffde95':red20);
   }
   b(k*.402,.538,-.08,.048,.352,.069,ink20);
   b(k*.48,.602,.306,.137,.068,.097,'#2e576c');
   b(k*.462,.421,.059,.026,.036,.136,milk20);
   b(0,.206,k*.928,.9,.056,.053,'#bbc7c8');
   b(0,.306,k*.926,.257,.097,.033,gold20);
  }
  for(let j=0;j<3;j++)b(0,.39+j*.032,.917,.341,.018,.026,ink20);
 });
}
const carX=-9.05,carZ=1.22;keepRoadside('parked car',carX,carZ,1.65,1.0,()=>{parkedCar(carX,carZ);solid(carX,carZ,1.85,1.05)});for(let i=0;i<3;i++){const x=10.7+i*.45,z=6.4;keepRoadside('crate',x,z,.36,.39,()=>{box(x,.1,z,.34,.35,.37,'#b89165');solid(x,z,.36,.39)})}

// Small gardens and water features, handcrafted for the palette.
layer=1;
for(let i=0;i<28;i++){let a=i*2.399,rr=11.6+(i%3)*.46,x=Math.cos(a)*rr,z=Math.sin(a)*rr;if(sites.some(s=>Math.abs(x-s.x)<s.w/2+.8&&Math.abs(z-s.z)<s.d/2+.8))continue;oval(x,z,.31,.22,.025,'#92ac71',9)}
for(let i=0;i<8;i++){let a=i*Math.PI/4;let x=3.3+Math.cos(a)*1.35,z=3.3+Math.sin(a)*1.35;oval(x,z,.21,.09,.14,'#c4e3c2',10)}
layer=2;
for(const [x,z] of [[-3.9,2.9],[-3.7,-2.8],[3.4,-3.6],[4.1,5.1],[-10.9,1.0],[10.9,-1.1],[-3.3,10.7],[4.4,9.8],[-4,-10.3],[4.3,-10.3]])flowers(x,z,.9);
for(const [x,z] of [[-10.4,7.4],[-10.5,-7.2],[10.4,7.2],[10.4,-7.2]]){for(let j=0;j<2;j++)keepRoadside('rock',x+j*.45,z,.5,.5,()=>cyl(x+j*.45,.04,z,.24,.26,'#b0ae91',6,.13,true));}
fence(-4.6,-5.5,4,0);fence(2.7,-5.5,4,0);fence(-4.5,4.1,3,1);
// Courtyard fountain and compact flower planters.
cyl(-3.15,.04,-.1,.92,.22,'#cdbb98',16,.87,true);cyl(-3.15,.25,-.1,.72,.045,'#78b6b4',18);cyl(-3.15,.28,-.1,.15,.51,'#b5b5a0',10,.09);cyl(-3.15,.76,-.1,.33,.09,'#c9cfb4',12,.22);
for(const [x,z] of [[-4.1,-.9],[2.4,-1.2],[2.7,1.3],[-2.7,1.4]]){box(x,.02,z,.71,.24,.5,'#b38b62');box(x,.25,z,.60,.04,.42,'#917e51');flowers(x,z,.9)}
// Street signs, bollards, and an outdoor parcel drop.
// Street boards removed: the road is an unobstructed walking corridor.
// Wooden bollards removed; they previously appeared as cut stumps at road junctions.


// V17 original landmarks: terrain terraces, beacon, windmill, market and habitat details.
layer=1;
for(let i=0;i<34;i++){let a=i*2.39996,r=9.9+(i%5)*.65,x=Math.cos(a)*r,z=Math.sin(a)*r;if(sites.some(s=>Math.abs(x-s.x)<s.w/2+1&&Math.abs(z-s.z)<s.d/2+1)||Math.abs(Math.abs(x)-6)<1.2||Math.abs(Math.abs(z)-7)<1.2)continue;oval(x,z,.50+(i%3)*.18,.28,.024,['#90a86c','#b4c68a','#a1b779'][i%3],9)}
layer=2;
// Coastal beacon: alternating plaster bands, balcony, lantern and copper cap.
const bx=-11.8,bz=7.4;
cyl(bx,.04,bz,.88,.15,'#d3c09a',16,.82,true);cyl(bx,.19,bz,.59,.85,'#f0dfb6',16,.52,true);cyl(bx,1.04,bz,.52,.65,'#b96346',16,.46,true);cyl(bx,1.69,bz,.46,.76,'#f4e3c1',16,.40,true);cyl(bx,2.45,bz,.40,.38,'#bc694c',16,.38,true);cyl(bx,2.83,bz,.63,.15,'#e9d5a8',16,.63,true);cyl(bx,2.98,bz,.37,.47,'#edc77c',12,.37,true);for(let k=0;k<8;k++){let a=k*Math.PI/4;box(bx+.39*Math.cos(a),2.98,bz+.39*Math.sin(a),.055,.49,.055,'#506f65',false)}cyl(bx,3.45,bz,.52,.42,'#688e80',12,.08,true);cyl(bx,3.87,bz,.08,.17,'#e2b16b',8);box(bx,.24,bz+.56,.32,.58,.09,'#59766a');
// Small terraced gardens, striped canopy, produce baskets.
for(let i=0;i<3;i++){let x=-3.5+i*.65,z=-4.0;box(x,.03,z,.58,.24,.95,'#b49167');box(x,.27,z,.49,.04,.84,'#857b54');for(let k=0;k<3;k++)shrub(x,z-.28+k*.28,.42)}
const mx=3.1,mz=5.15;box(mx,.06,mz,1.25,.13,.75,'#c5a57a');for(let k of [-1,1]){box(mx+k*.57,.19,mz-.31,.075,1.18,.075,'#927052');box(mx+k*.57,.19,mz+.31,.075,1.18,.075,'#927052')}for(let k=0;k<6;k++)box(mx-.52+k*.21,1.37,mz,.21,.10,.85,k%2?'#fff0c9':'#ce845b',false);box(mx,.71,mz,1.08,.09,.62,'#a67b52');for(let k=0;k<3;k++)cyl(mx-.34+k*.34,.80,mz,.14,.12,['#e6a451','#b7c875','#c77761'][k],8,.12,true);
// A windmill, with sails kept in a small dynamic buffer on capable GPUs.
const millX=12.8,millZ=-10.8;cyl(millX,.03,millZ,.77,.15,'#c7ad81',12,.75,true);cyl(millX,.18,millZ,.60,1.85,'#ead7a6',12,.44,true);cyl(millX,2.03,millZ,.59,.70,'#a76550',12,.06,true);box(millX,.24,millZ+.55,.32,.62,.085,'#6e806b');box(millX,1.1,millZ+.46,.24,.32,.075,'#668f91');
function sails(t){const cx=millX,cy=1.93,cz=millZ+.61;for(let i=0;i<4;i++){const a=t+i*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,nz=dx;let p=(u,v)=>[cx+dx*u+nx*v,cy+dy*u+nz*v,cz];face([p(.09,-.045),p(1.15,-.045),p(1.15,.045),p(.09,.045)],'#876a4a',false);face([p(.28,.055),p(1.13,.055),p(1.13,.25),p(.28,.25)],'#f3e5ba',true);for(let j=0;j<3;j++)face([p(.36+j*.24,.06),p(.38+j*.24,.06),p(.38+j*.24,.25),p(.36+j*.24,.25)],'#b9a484',false)}box(cx,cy-.09,cz,.17,.17,.10,'#8f7353',true)}
// Original temple planters
{const q=sites[6];for(let k=0;k<4;k++){const x=q.x-q.w*.34+k*q.w*.22,z=q.z+q.d*.5+.25;cyl(x,.23,z,.13,.18,'#c48c5d',7,.11,true);if(k%2===0)shrub(x,z,.43)}}
// Coastal rocks, flower meadows and jetty lamps.
for(let i=0;i<18;i++){let a=i*2.39996,r=13.0+(i%3)*.28,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!roadClear(x,z,.65,.65)||sites.some(q=>Math.abs(x-q.x)<q.w*.5+.5&&Math.abs(z-q.z)<q.d*.5+.5))continue;cyl(x,.02,z,.18+(i%3)*.06,.15+(i%4)*.05,'#b7b69c',6,.09,true)}
for(const [x,z] of [[-12.3,3.1],[-13.0,1.1],[11.8,-5.8],[11.7,6.4],[1.7,-12.5]]){flowers(x,z,1.1);shrub(x+.38,z,.65)}

// New neighbourhood: a public playground, meadow trails and scenic perimeter.
layer=1;
// The playground is all sand; no separate paved pads or internal road.
// Playground border, entry paths, rubber safety surfaces and benches.
layer=2;
for(const x of [-7.4,7.4]){for(let j=0;j<16;j++){let z=-10.2-j*.52;box(x,.04,z,.10,.43,.10,'#9c8968');if(j<15){box(x,.15,z-.26,.07,.065,.52,'#e3d5b0');box(x,.31,z-.26,.07,.065,.52,'#e3d5b0')}}solid(x,-14.1,.15,8.0)}
for(const x of [-5.5,4.7])bench(x,-9.4);
for(const [x,z] of [[-8.4,-11.0],[8.4,-11],[-8.0,-16.1],[8.0,-16.1],[-1.7,-18.6],[1.7,-18.6]]){lamp(x,z);flowers(x+.35,z,.95)}
// A solid oriented beam; all sides have geometric depth, not billboard art.
function beam(A,B,w,c){const d=B.map((v,i)=>v-A[i]),len=Math.hypot(...d)||1;const u=d.map(v=>v/len);let q=Math.abs(u[1])>.9?[1,0,0]:[0,1,0];let v=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]],m=Math.hypot(...v)||1;v=v.map(x=>x/m*w/2);let t=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];let corners=P=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>P.map((x,k)=>x+i*v[k]+j*t[k]));let a=corners(A),b=corners(B),C=rgb(c);for(let i=0;i<4;i++)face([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],tone(C,.88+i*.04),true);face(a,C);face(b,C)}
const teal='#568b84',red='#bd6b55',gold='#d9ae62',cream='#f3e4bd';
// Slide with extra rails, access ladder detail and soft landing bed.
{const {x,z}=rides[0];buildingAnchor={x,z};for(let dx of [-.6,.6])for(let dz of [-1,-.18])box(x+dx,.13,z+dz,.14,2.12,.14,teal);box(x,2.17,z-.59,1.4,.15,1.13,cream);for(let i=0;i<7;i++){let t=i/6;box(x,.20+t*1.85,z-1.7+t*.76,1.08,.10,.24,cream);for(let sx of [-.43,.43])box(x+sx,.22+t*1.85,z-1.7+t*.76,.08,.18,.22,'#9b825e',false)}for(let dx of [-.63,.63]){beam([x+dx,.16,z-1.76],[x+dx,2.28,z-.93],.12,teal);beam([x+dx,.50,z-1.76],[x+dx,2.62,z-.93],.09,teal);box(x+dx,2.28,z-.59,.10,.48,1.16,teal)}box(x,2.56,z-.59,1.55,.10,1.16,red);const pts=[[z-.12,2.28],[z+.35,1.97],[z+.98,.81],[z+1.38,.29],[z+1.63,.25]];for(let i=0;i<pts.length-1;i++){let [a,y]=pts[i],[b,Y]=pts[i+1];face([[x-.48,y,a],[x+.48,y,a],[x+.48,Y,b],[x-.48,Y,b]],'#e4b95d',true);for(let dx of [-.49,.49]){beam([x+dx,y+.04,a],[x+dx,Y+.04,b],.12,red);face([[x+dx,y,a],[x+dx,Y,b],[x+dx,Y+.16,b],[x+dx,y+.16,a]],red,true)}}oval(x,z+1.92,.95,.62,.04,'#efd7a6',14);for(let i=0;i<5;i++)cyl(x-.5+i*.25,.05,z+1.86+((i%2)*.08),.06,.05,['#ef8b68','#67a77e','#6697c4','#efc15b','#ee9cb5'][i],8);buildingAnchor=null;solid(x,z,1.7,3.65)}
// Seesaw: pivot, foot supports, handles and sand patch.
{const {x,z}=rides[1];buildingAnchor={x,z};box(x,.14,z,.72,.12,1.0,cream);for(let dz of [-.25,.25]){beam([x-.36,.25,z+dz],[x,.85,z+dz],.15,teal);beam([x+.36,.25,z+dz],[x,.85,z+dz],.15,teal)}cyl(x,.18,z,.21,.46,'#8b8f93',10,.06);beam([x-1.55,.58,z],[x+1.55,1.03,z],.20,red);for(let s of [-1,1]){let xx=x+s*1.29,y=s<0?.72:1.08;box(xx,y,z,.58,.12,.66,gold);beam([xx-s*.28,y+.1,z],[xx-s*.28,y+.43,z],.08,teal);beam([xx-s*.28,y+.43,z-.22],[xx-s*.28,y+.43,z+.22],.08,teal);box(xx+s*.18,y-.08,z,.18,.08,.42,'#7d8c89')}buildingAnchor=null;solid(x,z,3.2,1.1)}
// Classic low merry-go-round with deck slats and hand grips.
{const {x,z}=rides[2];buildingAnchor={x,z};cyl(x,.12,z,.55,.20,'#9b8d72',14);cyl(x,.32,z,1.28,.16,red,24,1.28,true);cyl(x,.49,z,1.22,.05,gold,24);for(let i=0;i<12;i++){let a=i*Math.PI/6;beam([x+.15*Math.cos(a),.38,z+.15*Math.sin(a)],[x+1.1*Math.cos(a),.38,z+1.1*Math.sin(a)],.055,'#cfb27a')}cyl(x,.52,z,.13,.67,teal,12);for(let i=0;i<4;i++){let a=i*Math.PI/2;const p=[x+Math.cos(a)*.96,z+Math.sin(a)*.96];box(p[0],.54,p[1],.11,.65,.11,teal);beam([p[0],1.15,p[1]],[x,1.15,z],.09,teal)}for(let i=0;i<20;i++){let a=i*Math.PI/10,b=(i+1)*Math.PI/10;beam([x+.97*Math.cos(a),1.14,z+.97*Math.sin(a)],[x+.97*Math.cos(b),1.14,z+.97*Math.sin(b)],.075,teal)}buildingAnchor=null;solid(x,z,2.65,2.65)}
// A-frame double swing with braces, chains and deeper sandbox base.
{const {x,z}=rides[3];buildingAnchor={x,z};for(let dx of [-1.52,1.52])for(let dz of [-1.1,1.1])beam([x+dx,.14,z+dz],[x+dx,2.65,z],.14,teal);beam([x-1.66,2.65,z],[x+1.66,2.65,z],.19,red);for(let s of [-1,1])beam([x+s*1.52,.14,z-1.1],[x+s*1.08,.65,z],.08,'#6b7d74');for(let cx of [-.72,.72]){for(let dx of [-.30,.30])beam([x+cx+dx,2.57,z],[x+cx+dx,.68,z+.19],.035,'#777e78');box(x+cx,.64,z+.19,.72,.10,.48,gold);box(x+cx,.58,z+.19,.16,.08,.32,'#80654f',false)}buildingAnchor=null;solid(x,z,3.35,2.4)}
// Small sandbox toys; no internal edging across the walking area.
for(const [x,z,c] of [[-1.3,-15.7,'#5e95c3'],[-.65,-15.95,'#ef8b68'],[-1.0,-16.25,'#efc15b'],[1.45,-13.3,'#67a77e']]){cyl(x,.05,z,.12,.08,c,10);box(x+.18,.09,z,.22,.06,.08,'#d8b67f',false)}
// An ordinary park beyond the original neighbourhood: picnic spots and trees.
for(let i=0;i<22;i++){let a=i*2*Math.PI/22+.16,r=18.8,x=r*Math.cos(a),z=r*Math.sin(a);if(inPark(x,z)||z< -17&&Math.abs(x)<8)continue;(i%4===0?pine:tree)(x,z,.7+rnd()*.35);flowers(x+.6,z+.35,1.1)}
for(const [x,z] of [[-15,-5],[-15,5],[14.5,3],[12,11],[-10,13],[4,16]]){bench(x,z);lamp(x+1.6,z);flowers(x-.4,z+.7)}
for(const [x,z] of [[-13,-12],[12,-14],[15,-5],[-16,1],[11,12]]){box(x,.10,z,1.25,.13,.8,'#bca07a');box(x,.23,z,1.12,.07,.67,cream);solid(x,z,1.25,.8);flowers(x+.35,z,.85)}
// Mark the existing delivery van, crates, planter edges and larger landmarks solid.
// Car and crates register colliders only when their geometry is placed.
for(const [x,z] of [[-4.1,-.9],[2.4,-1.2],[2.7,1.3],[-2.7,1.4]])solid(x,z,.75,.55);
// Living India • the same local axes drive road traffic, riders and pets.
const teaX=3.69,teaZ=7.74,dogX=-3.28,dogZ=9.86;
let villageTime=0,teaInHand=false,birdFlight=0,dogLove=0;

function place20(x,z,a,scale,draw,y=0){
 const emit=face,co=Math.cos(a)*scale,si=Math.sin(a)*scale;
 face=(v,c,e)=>emit(v.map(([u,h,w])=>[x+co*u+si*w,y+scale*h,z-si*u+co*w]),c,e);
 try{draw()}finally{face=emit}
}
function block20(x,y,z,w,h,d,c){box(x,y,z,w,h,d,c,false)}
// V22 • procedural character meshes. Curved surfaces share their ring vertices.
const umber22='#30212a',skin22='#da8d5a',coat22='#e37731',teal22='#186059',denim22='#334859',cream22='#ffedcb';
let density22=1;
function loft22(x,y,z,rows,hex,n=16){
 n=Math.max(6,Math.round(n*density22));const base=rgb(hex);
 let prev;
 for(let i=0;i<rows.length;i++){
  const [h,w,d,offset=0]=rows[i],ring=[];
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n;ring.push([x+w*Math.sin(a),y+h,z+offset+d*Math.cos(a)]);
  }
  if(prev){
   const p=rows[i-1],dy=h-p[0],slope=(p[1]+p[2]-w-d)*.5,mag=Math.hypot(dy,slope)||1;
   for(let j=0;j<n;j++){
    const k=(j+1)%n,a=(j+.5)*2*Math.PI/n;
    const lit=.835+(.247*slope+dy*(.148*Math.cos(a)-.155*Math.sin(a)))/mag;
    const v=!w?[prev[j],prev[k],ring[j]]:!p[1]?[prev[j],ring[k],ring[j]]:[prev[j],prev[k],ring[k],ring[j]];
    face(v,tone(base,lit),false);
   }
  }
  prev=ring;
 }
}
function round22(x,y,z,w,h,d,c,n=12){
 const rows=[],m=Math.max(4,Math.ceil(n*density22*.58));
 for(let i=0;i<=m;i++){const a=Math.PI*(i/m-.5),r=i===0||i===m?0:Math.cos(a);rows.push([h*Math.sin(a),w*r,d*r])}
 loft22(x,y,z,rows,c,n);
}
function pipe22(A,B,r,c,R=r,n=10){
 const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-z,h=Math.hypot(dx,dz),l=Math.hypot(h,dy)||1;
 const ux=h?dz/h:1,uz=h?-dx/h:0,vx=dy*uz/l,vy=h/l,vz=-dy*ux/l;
 const a=[],b=[],color=rgb(c);n=Math.max(5,Math.round(n*density22));
 for(let j=0;j<n;j++){
  const t=j*Math.PI*2/n,u=Math.cos(t),v=Math.sin(t),X=ux*u+vx*v,Y=vy*v,Z=uz*u+vz*v;
  a.push([x+r*X,y+r*Y,z+r*Z]);b.push([B[0]+R*X,B[1]+R*Y,B[2]+R*Z]);
 }
 for(let j=0;j<n;j++){const k=(j+1)%n;face([a[j],a[k],b[k],b[j]],tone(color,.88+.17*Math.cos(j*2*Math.PI/n)))}
 face(a,tone(color,.84));face(b,color);
}
function portrait22(cap,skin,hero=false,adult=false){
 const hair=umber22;
 loft22(0,0,0,[[-.269,0,0,.04],[-.256,.098,.11,.05],[-.227,.161,.167,.038],[-.18,.217,.209,.023],[-.115,.252,.235,.014],[-.053,.266,.247,.004],[.04,.269,.244],[.12,.257,.23],[.19,.217,.19],[.24,.133,.15],[.26,0,0]],skin,32);
 round22(0,.053,-.055,.279,.217,.217,hair,22);
 for(const k of [-1,1]){
  round22(k*.262,-.063,-.009,.055,.078,.047,skin,14);
  round22(k*.289,-.06,.025,.023,.046,.016,'#ac5534',10);
  round22(k*.246,.05,.049,.028,.088,.056,hair);
  pipe22([k*.055,.052,.242],[k*.12,.062,.219],.013,hair,.017);
  pipe22([k*.12,.062,.219],[k*.163,.045,.194],.017,hair,.006);
  if(!hero){
   round22(k*.104,-.026,.23,.027,.044,.018,hair);
   round22(k*.104-.006,-.009,.247,.008,.009,.006,'#fff4d4',8);
  }
 }
 round22(0,-.082,.246,.035,.028,.031,'#c87549',14);
 for(let k of [-1,1]){
  pipe22([0,-.157,.24],[k*.044,-.151,.237],.009,'#6a302a',.008);
  pipe22([k*.044,-.151,.237],[k*.07,-.14,.23],.008,'#6a302a',.004);
  if(adult)round22(.044*k,-.125,.245,.056,.022,.023,hair);
 }
 for(let j=-3;j<=3;j++)round22(.059*j,.138+.014*Math.cos(j*1.8),.191-.009*j*j,.071,.052,.054,hair,12);
 if(!cap)return;
 loft22(0,0,0,[[.109,.293,.273],[.134,.299,.282],[.196,.29,.267],[.253,.254,.236],[.299,.185,.17],[.322,.098,.094],[.329,0,0]],cap,32);
 round22(0,.327,0,.033,.019,.032,gold20);
 round22(0,.122,.226,.278,.025,.186,cap,26);
 round22(0,.126,.235,.27,.014,.182,'#468979',24);
 if(hero){
  round22(0,.211,.266,.061,.054,.014,cream22,18);
  face([[-.044,.189,.283],[0,.249,.283],[.044,.189,.283]],teal22);
  for(let j=-2;j<=2;j++){
   const a=j*1.25;
   let prev;
   for(const [h,r] of [[.133,.3],[.196,.292],[.253,.257],[.299,.188],[.328,.012]]){
    const p=[r*Math.sin(a),h,.95*r*Math.cos(a)];if(prev)pipe22(prev,p,.003,'#459181',.003,6);prev=p
   }
  }
 }
}
function head20(cap,skin=skin20,adult=false){
 const saved=density22;density22=.47;
 place20(0,0,0,.86,()=>portrait22(cap,skin,false,adult),1.255);
 density22=saved;
}
function person20(shirt,cap,pose=0){
 const adult=pose>.15&&pose<.26,skin=adult?'#be7444':skin22;
 head20(cap,skin,adult);
 density22=.59;
 round22(0,1.013,0,.098,.131,.095,skin);
 loft22(0,0,0,[[.465,0,0],[.47,.246,.17],[.59,.231,.157],[.84,.248,.162],[.934,.23,.151],[.981,.119,.105],[.99,0,0]],shirt,18);
 pipe22([0,.78,.171],[0,.967,.12],.016,adult?red20:milk20);
 for(const k of [-1,1]){
  const hip=[k*.116,.51,0],ankle=[k*.14,.112,.018],elbow=[k*.293,.675,.062],hand=[k*.218,.58+pose,.17+pose];
  pipe22(hip,ankle,.108,denim22,.072);
  round22(ankle[0],.083,.062,.096,.081,.154,ink20);
  round22(ankle[0],.043,.062,.102,.034,.157,milk20);
  round22(k*.215,.87,0,.091,.095,.102,shirt);
  pipe22([k*.215,.88,0],elbow,.098,shirt,.071);
  pipe22(elbow,hand,.061,skin,.045);
  round22(...hand,.06,.066,.066,skin);
 }
 density22=1;
}

function chaiStall(){
 const b=block20;
 b(0,.015,0,2.49,.11,1.57,'#b08258');
 for(const k of [-1,1]){
  for(const j of [-1,1])b(1.09*k,.1,.6*j,.082,2.03,.082,mint20);
  b(k*.85,.19,-.62,.43,1.66,.08,'#dd9853');
  for(let i=0;i<3;i++) b(k*.85,.61+.35*i,-.47,.45,.054,.28,'#855035');
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)cyl(k*.85+j*.2-.1,.67+i*.35,-.46,.08,.21,[red20,milk20,mint20][(j+i)%3],8);
 }
 b(0,.12,.47,2.16,.64,.48,mint20);
 for(let k=-7;k<=7;k++)b(k*.139,.14,.721,.115,.54,.024,k%2?'#237e73':'#257267');
 b(0,.17,.748,2.18,.054,.04,gold20);
 b(0,.76,.48,2.4,.102,.64,'#75462d');
 b(0,.862,.48,2.43,.038,.65,'#e5b36d');
 place20(-.13,-.13,.17,.99,()=>person20(milk20,red20,.23),.12);
 // Aluminium kettle on the stove, kulhads and biscuit jars.
 b(.66,.9,.48,.51,.13,.44,ink20);
 cyl(.66,1.03,.48,.15,.24,'#bcc7c4',12,.125);
 cyl(.66,1.27,.48,.15,.06,'#e6e1c9',12,.06);
 beam([.56,1.1,.48],[.37,1.31,.48],.074,'#babfb4');
 for(const k of [-1,1])beam([.79,1.17+k*.08,.48],[.91,1.17+k*.065,.48],.04,ink20);
 b(.91,1.1,.48,.04,.14,.04,ink20);
 for(let j=0;j<4;j++){cyl(-.42+j*.18,.9,.63,.048,.15,'#ce7041',8,.077);cyl(-.42+j*.18,1.049,.63,.067,.006,'#6d3823',8)}
 for(let j=0;j<2;j++){cyl(-.94+j*.24,.9,.5,.10,.31,'#edb65c',10);cyl(-.94+j*.24,1.21,.5,.11,.06,red20,10)}
 b(0,2.04,0,2.79,.13,1.85,mint20);
 for(let k=-7;k<=7;k++){
  const c=k%2?red20:milk20;
  beam([k*.185,2.23,-.86],[k*.185,2.13,.95],.184,c);
  b(k*.185,1.87,.94,.184,.23,.06,c);
 }
 // Painted enamel sign, hand-lettered in world geometry.
 b(0,2.18,.64,1.8,.57,.105,'#16675e');
 b(0,2.215,.703,1.72,.492,.024,'#ffbd40');
 const letters=['111100100100111','101101111101101','010101111101101','111010010010111'];
 letters.forEach((s,i)=>[...s].forEach((v,j)=>{if(v==='1')b((i-1.5)*.355+(j%3-1)*.081,2.59-Math.floor(j/3)*.086,.73,.085,.09,.026,'#842e21')}));
 for(let k of [-1,1]){b(k*.95,1.78,.83,.055,.29,.05,ink20);emissiveBox(k*.95,1.67,.83,.135,.145,.135,'#ffdc7c',false,[1,.88,.52])}
}
place20(teaX,teaZ,0,1,chaiStall);
solid(teaX,teaZ,2.5,1.56);
architectureLights.push({x:teaX,z:teaZ+.98,y:earth(teaX,teaZ)+1.61,r:3.65,power:1.32});
solid(dogX,dogZ,.58,.76);
// Arc length keeps speeds constant through the Catmull-Rom bends.
const circuit=[];let lapLength=0;
for(const [a,b,w] of roadSegments){
 if(w!==2.15)continue;
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 circuit.push({a,b,start:lapLength,len});lapLength+=len;
}
function lanePoint(s){
 s=(s%lapLength+lapLength)%lapLength;
 const {a,b,start,len}=circuit.find(e=>e.start+e.len>s)||circuit[0],u=(s-start)/len;
 return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
}
function travelPose(s,bike){
 const [x,z]=lanePoint(s),a=lanePoint(s-.51),b=lanePoint(s+.51),angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
 const ca=Math.cos(angle),sa=Math.sin(angle);
 // Leave the Profile and Arrival approaches clear.
 const offset=-.49*Math.min(1,Math.max(0,(-x-3)/1.1))+.565*clamp((z-8)/2,0,1)-.12*clamp(x/3,0,1);
 const w=bike?.48:.91,d=bike?1.42:1.57;
 return {x:x+ca*offset,z:z-sa*offset,angle,w:Math.abs(ca)*w+Math.abs(sa)*d,d:Math.abs(sa)*w+Math.abs(ca)*d};
}
const traffic=[{s:lapLength-7,bike:false},{s:lapLength*.32,bike:false},{s:lapLength*.62,bike:true}];
for(const t of traffic){Object.assign(t,travelPose(t.s,t.bike));colliders.push(t)}
function wheel20(x,y,z,r,phase,bike=false){
 const n=bike?12:10,P=(a,R,h)=>[x+h,y+R*Math.cos(a),z+R*Math.sin(a)];
 for(let j=0;j<n;j++){
  const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n,h=bike?.032:.075;
  face([P(a,r,-h),P(a,r,h),P(b,r,h),P(b,r,-h)],ink20);
  for(const k of [-h,h]){
   const rr=bike?r-.047:r*.47;
   face([P(a,r,k),P(b,r,k),P(b,rr,k),P(a,rr,k)],'#232830');
   if(!bike)face([P(a,rr,k),P(b,rr,k),[x,y,z]],'#b1c3b8');
  }
  if(j%3===0)beam([x,y,z],P(a+phase,r*.92,0),.014,'#d9d4b3');
 }
}
function rickshaw20(s,paint){
 const b=block20;
 for(const k of [-1,1]){
  b(.439*k,.68,.2,.05,.063,.58,'#fac440');
  b(.449*k,.497,-.24,.038,.028,.49,milk20);
  b(.27*k,.689,.704,.075,.047,.05,marigold);
  beam([k*.162,.827,.16],[k*.18,.691,.372],.072,skin20);
 }
 for(let j=0;j<4;j++)b(0,.55+.062*j,-.716,.442,.025,.039,'#526268');
 b(0,1.309,.22,.37,.128,.156,gold20);
 b(0,1.34,.306,.269,.054,.018,ink20);
 oval(0,0,.46,.77,.015,'#626d66',12);
 for(const k of [-1,1])wheel20(k*.427,.194,-.435,.19,s*5);
 wheel20(0,.194,.57,.19,s*5);
 b(0,.235,-.08,.91,.23,1.26,paint);
 b(0,.382,-.19,.96,.13,1.12,gold20);
 b(0,.5,-.56,.88,.69,.24,ink20);
 b(0,.55,-.345,.79,.31,.19,'#754030');
 b(0,.4,.53,.84,.36,.28,paint);
 b(0,.73,.53,.87,.09,.3,gold20);
 b(0,.82,.55,.78,.37,.052,'#77bac5');
 b(0,.86,.581,.039,.32,.035,ink20);
 beam([-.33,.837,.596],[.01,1.03,.596],.025,ink20);
 b(0,.86,-.70,.58,.24,.035,'#779fa1');
 for(const k of [-1,1]){
  b(k*.419,.71,.535,.062,.52,.08,gold20);
  b(k*.419,.48,-.43,.067,.76,.066,ink20);
  b(k*.415,.49,-.16,.048,.17,.55,paint);
  b(k*.49,.88,.54,.18,.027,.04,ink20);
  b(k*.57,.88,.54,.09,.14,.048,ink20);
  emissiveBox(.29*k,.52,.688,.145,.125,.052,milk20,false,[1,.89,.56]);
  emissiveBox(.32*k,.39,-.733,.115,.09,.04,red20,false,[1,.19,.055]);
 }
 b(0,.32,-.735,.32,.116,.035,gold20);
 b(0,.33,.702,.35,.102,.04,ink20);
 b(0,1.16,-.052,.99,.108,1.43,ink20);
 b(0,1.26,-.052,.87,.062,1.28,'#374044');
 b(0,1.146,.564,.953,.078,.158,gold20);
 place20(0,.19,0,.72,()=>{head20(null);round22(0,.813,0,.256,.27,.191,'#d8aa67',11)},.062);
}
function cycle20(s){
 const spin=s/.298,b=block20;
 oval(0,0,.16,.65,.012,'#65736f',9);
 for(const z of [-.45,.45])wheel20(0,.306,z,.298,spin,true);
 const A=[0,.306,-.45],B=[0,.3,0],C=[0,.72,-.16],D=[0,.72,.29];
 for(const [p,q] of [[A,B],[B,C],[C,A],[C,D],[D,B],[D,[0,.306,.45]],[D,[0,.94,.25]]])beam(p,q,.049,red20);
 b(0,.746,-.16,.20,.064,.25,ink20);b(0,.931,.25,.52,.05,.06,ink20);
 place20(0,-.065,0,.9,()=>head20(gold20),.25);
 round22(0,.986,-.095,.217,.284,.16,mint20,12);
 for(const k of [-1,1]){
  const pedal=[k*.146,.333+.132*k*Math.cos(spin),k*.132*Math.sin(spin)],knee=[k*.146,.565+.081*k*Math.cos(spin),.176+pedal[2]*.55];
  pipe22([k*.1,.797,-.15],knee,.083,ink20,.064);pipe22(knee,pedal,.061,ink20,.042);
  b(pedal[0],pedal[1],pedal[2],.11,.06,.19,milk20);
  pipe22([k*.18,1.11,-.085],[k*.22,.958,.25],.064,skin20,.044);
 }
}
function trafficStep(dt){
 for(const t of traffic){
  const next=t.s+dt*2.08,p=travelPose(next,t.bike);
  const touches=(x,z,pad=.255)=>Math.abs(x-p.x)<p.w/2+pad&&Math.abs(z-p.z)<p.d/2+pad;
  if(touches(player.x,player.z)||traffic.some(o=>o!==t&&Math.hypot(p.x-o.x,p.z-o.z)<2.02))continue;
  // Yield to the walker's entire planned corridor, including between waypoints.
  if(target){
   let a=[player.x,player.z],wait=false;
   for(const b of [target,...route]){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.09);
    for(let j=1;j<=n;j++)if(touches(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,.28)){wait=true;break}
    if(wait)break;a=b;
   }
   if(wait)continue;
  }
  t.s=next%lapLength;Object.assign(t,p);
 }
}
// The cricket patch is beside the pond, clear of the project playground.
for(const z of [1.16,5.25]){
 solid(7,z,.48,.17);
 for(let k=-1;k<=1;k++)cyl(7+k*.12,.02,z,.028,.49,'#efc585',6);
 block20(7,.512,z,.338,.033,.052,red20);
}
solid(6.72,1.69,.55,.47);solid(7.25,4.79,.54,.47);
place20(6.72,1.69,0,.78,()=>person20('#4285aa',gold20,.13));
place20(7.25,4.79,Math.PI,.73,()=>person20(red20,milk20,.13));
for(let j=0;j<9;j++)block20(7,.028,1.45+j*.44,1.54,.012,.439,['#c4b079','#c7b67d','#cbb87e'][j%3]);
for(const z of [1.95,4.51])block20(7,.05,z,1.5,.01,.045,milk20);
// Ceramic insulators and sagging paired service wires along the north lane.
const poles20=[[-8,-1.2],[-7,-6.38],[-2.6,-9.65],[2.75,-9.51]];
poles20.forEach(([x,z],j)=>{
 solid(x,z,.19,.19);block20(x,.02,z,.132,3.25,.132,'#83765e');
 block20(x,3.05,z,.79,.095,.085,ink20);
 for(const k of [-.29,.29]){
  cyl(x+k,3.14,z,.06,.16,'#d1ddd1',7);
  if(!j)continue;
  const [X,Z]=poles20[j-1],p=u=>[x+k+(X-x)*u,3.27-1.27*u*(1-u),z+(Z-z)*u];
  for(let m=0;m<10;m++)beam(p(m/10),p((m+1)/10),.024,'#474943');
 }
});
function dog20(t,near){
 const fur='#b55e2e',cream='#ffe6bb',dark='#522d23',eye='#231c21';
 density22=.81;
 round22(0,.286,-.077,.214,.256,.306,fur,16);
 round22(0,.415,.082,.19,.24,.169,cream,16);
 for(let k of [-1,1]){
  round22(k*.162,.18,-.154,.115,.149,.175,fur);
  pipe22([k*.12,.35,.116],[k*.14,.085,.193],.074,fur,.051);
  round22(k*.14,.079,.212,.075,.061,.113,cream);
  for(let j=-1;j<=1;j++)round22(k*.14+j*.036,.064,.302,.019,.021,.027,cream,8);
  round22(k*.181,.073,-.024,.084,.054,.122,cream);
 }
 cyl(0,.514,.098,.192,.075,red20,20);
 round22(0,.493,.297,.044,.056,.021,gold20);
 const y=.739+(near?.021*Math.sin(t*5):0);
 round22(0,y,.136,.229,.221,.219,fur,22);
 round22(0,y+.009,.34,.061,.137,.032,cream);
 for(let k of [-1,1]){
  const twitch=.023*Math.sin(t*3+k);
  pipe22([k*.134,y+.122,.127],[k*(.217+twitch),y+.322,.127],.091,fur,.016,14);
  face([[k*.098,y+.169,.195],[k*.206,y+.159,.196],[k*(.213+twitch),y+.291,.157]],'#8a4938');
  round22(.097*k,y+.026,.331,.037,.045,.031,eye,14);
  round22(.097*k-.008,y+.043,.356,.011,.012,.007,milk20,8);
  round22(.112*k,y+.093,.299,.039,.015,.022,cream);
  round22(.052*k,y-.057,.342,.083,.071,.088,cream);
 }
 round22(0,y-.025,.423,.055,.036,.031,eye);
 round22(0,y-.121,.351,.076,.027,.052,dark);
 if(near)round22(0,y-.149,.392,.043,.057,.021,'#ee787b');
 let p=[0,.222,-.301];
 for(let j=1;j<=9;j++){
  const v=j/9,q=[.28*v*Math.sin(t*(near?12:4)-v),.222+.39*v,-.301-.231*Math.sin(v*2.87)];
  pipe22(p,q,.054-.017*v,j>6?cream:fur,.051-.017*v);p=q;
 }
 if(dogLove>0){for(const k of [-1,1])round22(k*.052,1.268,.12,.069,.068,.042,red20);face([[-.112,1.25,.12],[0,1.124,.12],[.112,1.25,.12]],red20)}
 density22=1
}

function pigeon20(flap){
 const b=block20;
 b(0,.049,0,.165,.14,.266,'#738494');b(0,.16,.087,.13,.13,.14,'#414e60');
 b(0,.19,.181,.049,.042,.083,gold20);
 for(const k of [-1,1]){
  if(flap===null)b(k*.08,.085,-.045,.055,.093,.23,'#465a65');
  else face([[0,.14,.08],[k*.34,.17+.26*flap,.056],[k*.27,.14+.2*flap,-.163],[0,.095,-.11]],'#929da4');
 }
}
function neighbourhoodStep(dt){
 villageTime+=dt;trafficStep(dt);
 dogLove=Math.max(0,dogLove-dt);
 const close=Math.hypot(player.x-13.8,player.z+2.5)<4.05;
 birdFlight=clamp(birdFlight+(close?dt:-dt)*.55,0,1);
}
function neighbourhood(){
 const t=villageTime,first=world.length;
 for(const [j,p] of traffic.entries()){
  place20(p.x,p.z,p.angle,1,()=>p.bike?cycle20(p.s):rickshaw20(p.s,j?mint20:'#28343e'),.116);
 }
 const near=Math.hypot(player.x-dogX,player.z-dogZ)<2.05;
 place20(dogX,dogZ,near?Math.atan2(player.x-dogX,player.z-dogZ):-.44,1,()=>{oval(0,0,.33,.39,.044,'#788d56',12);dog20(t,near)});
 for(let j=0;j<3;j++){
  const v=(t*.83+j/3)%1;
  cyl(teaX+.37+.095*Math.sin(5*v),1.34+v*.56,teaZ+.48,.039+v*.038,.055,'#f3e5ca',6);
  const f=birdFlight;
  place20(13.8+(j-1)*(.48+f*.86)+f*1.42, -1.35-f*(1.74+j*.35),j*2+f,1.23,()=>pigeon20(f>0?Math.sin(t*15+j):null),2.795+f*(1.3+.22*j)+Math.sin(f*Math.PI)*.58);
 }
 ['#ffaf26','#fff0cc','#b73354','#367597'].forEach((c,j)=>{
   const x=13.8-.82+j*.53,z=-1.96,top=3.33,h=j%2?.44:.66;
   function P(u,v){return [x+u,top-h*v,z+.105*v*Math.sin(t*2+j+u*5)+.022*Math.cos(u*38)]}
   for(let i=0;i<6;i++){
     let a=-.21+i*.07,b=a+.07;
     for(const [v,w,tint] of [[0,.85,c],[.85,.91,'#ffdb87'],[.91,1,c]])face([P(a,v),P(b,v),P(b,w),P(a,w)],tone(rgb(tint),i%2?.93:1));
   }
 });
 const u=(t*.42+.14)%1,travel=u<.5?u*2:2-u*2;
 const lift=Math.max(0,1-9*Math.min(u,1-u));
 const ballZ=2.02+2.35*travel;
 cyl(7,.62+.22*Math.sin(travel*Math.PI)-.32*Math.sin(2*Math.PI*travel),ballZ,.076,.125,'#b53022',8);
 beam([6.9,.68,1.95],[7,.28+.71*lift,2.13+.49*lift],.135,'#ebbb70');
 beam([7.07,.69,4.65],[7.03,.7+.43*Math.sin(travel*Math.PI),4.36],.09,skin20);
 if(teaInHand)place20(player.x,player.z,player.a,1,()=>{
 for(let i=0;i<2;i++){const v=(t+i*.5)%1;cyl(.346+.021*v,.84+.153*v-.09*stride22*Math.sin(phase22)**2,.285,.017,.024,milk20,6)}
 });
 // Small clusters of new leaves flutter at the canopy edges.
 for(const o of roadsideAudit)if(o.kind==='tree'){
  const r=o.w/1.85;
  for(let j=0;j<6;j++){
   const a=j*1.047,dx=Math.sin(a),dz=Math.cos(a),x=o.x+.49*r*dx,z=o.z+.49*r*dz,y=r*(2.21+.08*Math.cos(a*3));
   const sway=.11*Math.sin(t*2+x+z+j);
   face([[x-.14*dz,y,z+.14*dx],[x+.33*dx+sway,y+.09+sway,z+.33*dz],[x+.14*dz,y,z-.14*dx]],j%2?'#c4d477':'#9ec05f');
  }
 }
 coastalLife(t);
 // One lighting sample per small moving face, keeping static geometry cached.
 for(let i=first;i<world.length;i++){
  const f=world[i],p=f.v[0];
  let strength=0;
  for(const l of nightLightSources){
   const q=(p[0]-l.x)**2+(p[2]-l.z)**2+(p[1]-l.y)**2;
   if(q<l.r*l.r)strength+=l.power*(1-q/(l.r*l.r))**2;
  }
  const c=f.c,L=Math.min(strength,.95);
  f.night=Array(f.v.length).fill(f.emission||[.035+c[0]*.48+L*(.22+c[0]*.43),.04+c[1]*.56+L*(.11+c[1]*.34),.05+c[2]*.74+L*.09]);
 }
}
let cricketUrl;
function openCricket(){
 keys.clear();
 const data=document.getElementById('gullySource');
 if(!cricketUrl)cricketUrl=data?URL.createObjectURL(new Blob([Uint8Array.from(atob(data.textContent.trim()),c=>c.charCodeAt(0))],{type:'text/html;charset=utf-8'})):'projects/cricket.html';
 const gameTab=window.open(cricketUrl,'_blank');
 if(gameTab){try{gameTab.opener=null}catch{}return}
 const t=$('#arrivalToast');t.textContent='Allow pop-ups and tap Play Cricket again';t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true},4500)
}
function smallStop(){
 const along=clamp(((player.x-6.72)*.53+(player.z-1.69)*3.1)/9.8909,0,1);
 if(Math.hypot(player.x-6.72-.53*along,player.z-1.69-3.1*along)<1.84)return 'cricket';
 for(const [key,[x,z]] of Object.entries(excursions))if(Math.hypot(player.x-x,player.z-z)<(key==='ghat'?2.95:1.92))return key;
 if(Math.hypot(player.x-dogX,player.z-dogZ)<1.56)return 'dog';
 if(player.z>teaZ+.69&&Math.hypot(player.x-teaX,player.z-teaZ)<2.06)return 'tea';
 return '';
}
function greet20(){
 const which=smallStop();if(!which)return;
 if(which==='cricket'){openCricket();return}
 if(excursions[which]){
  if(which==='bazaar')scarf21=scarf21===2?-1:scarf21+1;
  if(which==='ridge')kite21=!kite21;
  if(which==='ghat')diya21=!diya21;
  if(which==='jetty'){coastCamera=null;sunset21=!sunset21;angle=sunset21?Math.PI+.14:.63;elevation=sunset21?.48:.52;zoom=sunset21?2.08:1.45}
  request();return;
 }
 if(which==='dog')dogLove=2.1;else teaInHand=!teaInHand;
 const el=$('#arrivalToast');
 el.textContent=which==='dog'?'Moti wags his tail!':teaInHand?'Garam chai, Ashish!':'Kulhad returned. Shukriya!';
 clearTimeout(toastTimer);el.hidden=false;toastTimer=setTimeout(()=>{el.hidden=true;dogLove=0;request()},2100);request();
}

// Konkan coast. Sea and vessels use a level datum independent of terrain curvature.
const tide=earth(RADIUS,0)-.09, tau21=Math.PI*2;
const trades=['#b82e46','#087975','#315b99'],marigold='#f89018',sandstone='#cd8055';
let scarf21=-1,kite21=false,sunset21=false,diya21=false;
const excursions={
 bazaar:[-21.65,0,'Kapda bazaar','Try a scarf'],
 ridge:[0,-21.5,'Harvest ridge','Fly a kite'],
 ghat:[21.6,0,'Sunset chhatri','Light the lamps'],
 jetty:[0,25,'Fishing jetty','Watch the boats']
};
function float21(x,z,angle,draw,height=0){
 const base=face; face=(pts,c,e)=>oldFace(pts.map(([u,v,w])=>[u,tide+v+height,w]),c,e);
 try{place20(x,z,angle,1,draw)}finally{face=base}
}
layer=1;
for(let k=0;k<144;k++){
 const point=(i,r,h)=>[Math.cos(i*tau21/144)*r,tide+h,Math.sin(i*tau21/144)*r];
 const rings=[27.13,27.92+.11*Math.sin(k*.7),28.08+.11*Math.sin(k*.7),29.65,31.15,31.4];
 for(let j=0;j<5;j++){
  const P=(i,m)=>point(i,rings[m]+(m===1||m===2?.11*(Math.sin(i*.7)-Math.sin(k*.7)):0),m===5?-.24:0);
  oldFace([P(k,j),P(k+1,j),P(k+1,j+1),P(k,j+1)],['#70c7be','#e4f3dc','#50afa9','#399997','#277679'][j]);
 }
}
layer=2;
function coastLamp(x,z,h,r,power){
 architectureLights.push({x,z,y:earth(x,z)+h,r,power});
}
function palm21(x,z,s,a){
 solid(x,z,.37*s,.37*s);
 place20(x,z,a,s,()=>{
  for(let j=0;j<9;j++)cyl(.004*j*j,j*.335,0,.17-j*.007,.35,j%2?'#976c49':'#ae8055',8,.14-j*.006);
  for(let j=0;j<11;j++){
   const t=j*2.4,H=j%2?.87:.46,L=j%2?1.35:1.76;
   const P=(v,w)=>[.29+v*L*Math.cos(t)-w*Math.sin(t),3+H*Math.sin(v*2.94)-v*v*.59-Math.abs(w)*.53,v*L*Math.sin(t)+w*Math.cos(t)];
   for(let i=0;i<6;i++){
    const v=i/6,u=(i+1)/6;
    for(const k of [-1,1])face([P(v,0),P(u,0),P(Math.min(1,u+.085),k*.32*Math.sin(u*Math.PI)),P(v+.1,k*.32*Math.sin(v*Math.PI))],(j+i)%3===0?'#719953':k>0?'#477b4d':'#35684b');
   }
  }
  for(let j=0;j<3;j++)canopy(.27+.18*Math.sin(j*2),2.87,.18*Math.cos(j*2),.147,'#8c7138');
 });
}
for(let i=0;i<27;i++){
 const a=i*tau21/27+.07,x=25.4*Math.cos(a),z=25.4*Math.sin(a);
 if(Math.abs(x)<7.8||Math.abs(z)<6.8)continue;
 palm21(x,z,.75+.24*Math.sin(i*2)**2,a);
 if(i%2) palm21(x-1.31*Math.sin(a),z+1.31*Math.cos(a),.66,a+.4);
}
for(const [x,z] of [[-4,24],[4,23.8],[-23,-6.4],[-23,6.4],[22.9,-4.7],[23.4,4.65],[-14,-9],[15,8],[-5,15],[9,-14]])palm21(x,z,.91,x);
// Textile, fruit and garland stalls. Each has its own inventory.
for(let j=0;j<3;j++){
 const z=(j-1)*3.22,x=-23.86;
 solid(x,z,1.98,2.93);
 place20(x,z,Math.PI/2,1,()=>{
  const b=block20,c=trades[j],wood='#724631';
  b(0,.03,0,2.94,.12,1.98,wood);
  b(0,.14,-.86,2.8,1.93,.12,'#c19060');
  for(const k of [-1,1])for(const l of [-1,1])b(k*1.32,.13,l*.83,.1,2.1,.1,wood);
  b(0,.15,.57,2.69,.68,.74,c);b(0,.82,.57,2.84,.087,.83,'#f7bf74');
  for(let k=-6;k<=6;k++){
   const tint=k%2?c:milk20;
   beam([k*.229,2.52,-1],[k*.229,2.13,1.24],.229,tint);
   b(k*.229,1.86,1.24,.229,.26,.08,tint);
   cyl(k*.229,1.79,1.24,.066,.09,gold20,6);
  }
  for(let k=-3;k<=3;k++){
   const col=[gold20,red20,'#73a452',milk20,'#683859',marigold,mint20][k+3];
   b(k*.35,.79,-.76,.327,1.23,.08,col);
   for(const h of [1,1.12,1.86])b(k*.35,h,-.709,.328,.052,.024,gold20);
   if(j===1){
    for(let i=0;i<4;i++)b(k*.363,.917+.095*i,.62,.337,.086,.61,trades[(i+k+3)%3]);
    b(k*.36,.36,.961,.32,.46,.034,col);b(k*.36,.43,.986,.32,.05,.02,milk20);
   }else if(!j){
    cyl(k*.36,.91,.62,.13,.14,'#ac6135',8,.174);
    for(let m=0;m<4;m++)cyl(k*.36+.078*Math.sin(m*2),1.05+(m===3?.096:0),.62+.078*Math.cos(m*2),.086,.119,[marigold,'#889e36',red20][(k+3)%3],7,.067);
   }else{
    cyl(k*.365,.91,.62,.125,.22,'#a45e42',8,.151);
    for(let m=0;m<6;m++)cyl(k*.37,1.77-.125*m,.9,.085,.123,m%3?marigold:milk20,7);
   }
  }
  place20(-.55,-.24,0,1,()=>person20(milk20,c,.18),.14);
  for(const k of [-1,1])emissiveBox(k*1.18,1.63,1,.134,.23,.145,gold20,false,[1,.77,.28]);
 });
 coastLamp(x+1.45,z,1.68,3.7,1.24);
}
// Open sandstone belvedere with scalloped stonework, ribs and a brass finial.
{
 const X=24,Z=0;
 for(let j=0;j<3;j++)cyl(X,.016+j*.048,Z,2.14-j*.09,.05,j===1?sandstone:milk20,24);
 for(let j=0;j<8;j++){
  const a=j*tau21/8+Math.PI/8,x=X+1.72*Math.cos(a),z=1.72*Math.sin(a);
  carvedColumn(x,z,.16,2.22);solid(x,z,.34,.34);
  const p=t=>[X+1.72*(Math.cos(a)*(1-t)+Math.cos(a+Math.PI/4)*t),1.88+.47*Math.sin(t*Math.PI)**.54+.046*Math.sin(t*Math.PI*7),1.72*(Math.sin(a)*(1-t)+Math.sin(a+Math.PI/4)*t)];
  for(let k=0;k<14;k++){
   const u=p(k/14),v=p((k+1)/14);
   face([u,v,[v[0],2.46,v[2]],[u[0],2.46,u[2]]],sandstone);
   beam(u,v,.061,milk20);
  }
 }
 cyl(X,2.365,0,2.2,.16,sandstone,24,2.28);cyl(X,2.525,0,2.3,.12,milk20,24,2.12);
 const p=(a,v)=>[X+1.68*Math.cos(v)*Math.cos(a),2.63+1.32*Math.sin(v),1.68*Math.cos(v)*Math.sin(a)];
 for(let j=0;j<32;j++)for(let k=0;k<8;k++){
  const a=j*tau21/32,b=(j+1)*tau21/32,u=k*Math.PI/16,v=(k+1)*Math.PI/16;
  face([p(a,u),p(b,u),p(b,v),p(a,v)],j%2?'#c95935':'#e07943');
  if(j%2===0)beam(p(a,u),p(a,v),.052,'#fbbe77');
 }
 cyl(X,3.94,0,.25,.19,brass,12,.105);cyl(X,4.13,0,.12,.31,gold20,12,.01);
 coastLamp(24,0,1.84,4.65,1.25);
}
// A pier built down the beach and two moored fishing boats.
for(let j=0;j<20;j++)block20(0,.025,23.63+j*.203,2.56,.095,.19,j%3?'#b17c51':'#c08d64');
for(const k of [-1,1]){
 solid(k*1.17,25.5,.15,4);
 for(let i=0;i<=4;i++){
  const z=23.62+i*.96;
  cyl(k*1.17,-.14,z,.097,1,'#744838',9);
  cyl(k*1.17,.75,z,.11,.08,milk20,9);
  if(i<4)for(let m=0;m<4;m++){
   const P=v=>[k*1.17,.68-.16*Math.sin(v*Math.PI),z+.96*v];
   beam(P(m/4),P((m+1)/4),.036,'#e5bc76');
  }
 }
}
coastLamp(0,25.6,1.42,3.6,.89);
// Paddy beds, irrigation furrows and tied hay sheaves.
for(const side of [-1,1])for(let j=0;j<3;j++){
 const x=side*(2.98+j*4.56),z=-23.63+.016*x*x;
 for(let m=0;m<8;m++){
  const X=x+(m-3.5)*.51;
  block20(X,.018,z,.515,.048,2.9,'#70a99b');
  block20(X,.063,z,.373,.19,2.87,['#a4b947','#c6bd46','#9fb64d'][j]);
  for(let k=0;k<12;k++){
   const Z=z-1.29+.23*k;
   face([[X-.19,.24,Z],[X+.02,.49+.087*Math.sin(k*5),Z+.09],[X+.14,.24,Z]],k%2?'#d6ce57':'#95ae46');
  }
 }
 for(const k of [-1,1])block20(x,.01,z+k*1.48,4.36,.22,.14,'#996f44');
 solid(x,z,4.18,3.03);
 for(let i=0;i<3;i++){
  const X=x+i*.59-.6;
  cyl(X,.02,z-2,.3,.94,'#d59c36',10,.17);
  cyl(X,.89,z-2,.18,.32,'#f4c85b',10,.31);
  cyl(X,.78,z-2,.209,.091,'#99623a',10);
 }
 solid(x,z-2,1.83,.63);
}
place20(.48,-23.75,-.42,.87,()=>person20('#4685b4',red20,.3));
solid(.48,-23.75,.55,.46);
for(let j=0;j<40;j++){
 const a=j*tau21/40+.04,x=19.68*Math.cos(a),z=19.68*Math.sin(a);
 if(roadDistance(x,z)<.66||inPark(x,z))continue;
 flowers(x,z,1.25);
 if(j%3===0){
  cyl(x,0,z,.098,.82,ink20,8,.072);emissiveBox(x,.82,z,.25,.29,.25,milk20,false,[1,.76,.32]);cyl(x,1.11,z,.22,.18,mint20,8,.04);solid(x,z,.22,.22);
 }
}
function trawler21(k){
 const blue=k===1?'#1e6682':'#be5031';
 for(let i=0;i<14;i++){
  const a=i/14,b=(i+1)/14;
  for(let side of [-1,1]){
   const p=(v,h)=>[(v-.5)*4.4,h+.19*Math.pow(2*v-1,4),side*(.46+h*.52)*Math.sin(v*Math.PI)**.53];
   for(const [u,v,c] of [[-.18,.22,blue],[.22,.28,milk20],[.28,.375,red20]])face([p(a,u),p(b,u),p(b,v),p(a,v)],c);
  }
 }
 block20(0,.034,0,3.67,.09,.65,'#956444');
 for(let j=-2;j<=2;j++)block20(j*.61,.244,0,.2,.067,1.07-.09*Math.abs(j),milk20);
 cyl(-.48,.07,0,.055,3.22,'#775039',9,.035);
 face([[-.41,.69,0],[-.41,3.12,0],[1.76,.69,0]],milk20);
 face([[-.54,.69,0],[-.54,2.79,0],[-1.81,.69,0]],blue);
 face([[-.47,3.29,0],[-.47,3,0],[.16,3.1,0]],marigold);
 for(let j=0;j<3;j++)cyl(-1.24,.28+j*.094,0,.217,.088,j%2?milk20:marigold,12);
}
function coastalLife(t){
 if(theme==='night'){
  for(let j=0;j<48;j++){
   const pulse=.5+.5*Math.sin(1.84*t+3.71*j);
   if(pulse<.23)continue;
   const a=2.4*j,r=18.11+1.35*Math.sin(j)+.46*Math.cos(t+a);
   const x=r*Math.cos(a)+.24*Math.sin(t+j),z=r*Math.sin(a),h=.48+.33*Math.sin(.92*t+j);
   const size=.028+.052*pulse;
   emissiveBox(x,h,z,size,size,size,'#e9e98d',false,[.94*pulse+.06,.8*pulse+.2,.24]);
  }
 }else{
  for(let j=0;j<5;j++){
   const p=t*.36+j*.43,x=6*Math.sin(p),z=27.62+1.7*Math.cos(p),h=3.93+j*.27+.16*Math.sin(p*3);
   float21(x,z,Math.atan2(6*Math.cos(p),-1.7*Math.sin(p)),()=>{
    const wing=.18*Math.sin(t*4.3+j);
    block20(0,0,0,.085,.078,.31,'#f8eed3');
    for(const k of [-1,1]){
     face([[0,.036,.092],[.22*k,.12,.065],[.22*k,.12,-.102],[0,.04,-.084]],'#fff5d9');
     face([[.22*k,.12,.065],[.54*k,wing,-.065],[.22*k,.12,-.102]],'#536779');
    }
   },h);
  }
 }

 for(const k of [-1,1])float21(k*3.95,28.72+.14*Math.sin(t+k),k*.34,()=>trawler21(k),.08*Math.sin(t*1.62+k));
 for(let i=0;i<108;i++){
  const a=i*2.4,r=28.56+(i%7)*.32+.14*Math.sin(t+i);
  float21(r*Math.cos(a),r*Math.sin(a),Math.PI/2-a,()=>oval(0,0,.23+.13*Math.sin(t*1.25+i),.029,.027,i%3?'#84d5cb':'#caede3',6));
 }
 for(let i=0;i<4;i++){
  const X=.48+Math.sin(t*.57+i)*.78+(i-1.5)*2.34,H=4.86+Math.cos(t*.91+i)*.39+(i===1&&kite21?2.48:i*.38),Z=-24.15-.34*i;
  const cord=u=>[.48+u*(X-.48),.9+(H-.9)*u-1.04*u*(1-u),-23.46+u*(Z+23.46)];
  for(let j=0;j<6;j++)beam(cord(j/6),cord((j+1)/6),.015,'#877450');
  place20(X,Z,.57*Math.sin(i+t*.71),1,()=>{
   for(const k of [-1,1])face([[0,.76,0],[k*.62,.11,0],[0,-.66,0],[0,.02,.14]],k>0?[red20,gold20,mint20,'#7b4fa3'][i]:milk20);
   for(let j=0;j<5;j++){const x=.14*Math.sin(t*2+j*.7);face([[x-.12,-.66-j*.21,0],[x+.12,-.66-j*.21,0],[x,-.88-j*.21,0]],j%2?red20:gold20)}
  },H);
 }

 if(diya21)for(let i=0;i<24;i++){
  const x=24+1.83*Math.cos(i*tau21/24),z=1.83*Math.sin(i*tau21/24);
  cyl(x,.17,z,.093,.064,sandstone,7,.125);
  emissiveBox(x,.235,z,.068,.13+.035*Math.sin(i+t*6),.069,gold20,false,[1,.81,.2]);
 }
}

const scenery=world;world=[];await boot.step(48,'Assembling the island',scenery.length.toLocaleString()+' model faces prepared');const obstacles=[...sites.filter((s,i)=>!isRide(i)).map(s=>({...s,w:s.w+.55,d:s.d+.55})),...colliders,{x:0,z:2.08,w:1.65,d:.62},{x:bx,z:bz,w:1.8,d:1.8},{x:millX,z:millZ,w:1.6,d:1.6},{x:mx,z:mz,w:1.4,d:.9},{x:3.3,z:3.3,w:3.0,d:3.0},{x:-3.15,z:-.1,w:1.8,d:1.8}];
// V18.8: one shared night-light bake for the GPU and depth-buffered software renderer.
// Point lights use smooth distance falloff. Approximate blockers cast soft world-space shadows.
const nightLightSources=[...lampPosts.map(([x,z])=>({x,z,y:earth(x,z)+1.58,r:4.6,power:1.42})),...doorLights.map(([x,z])=>({x,z,y:earth(x,z)+1.5,r:2.7,power:.48})),...architectureLights];
// Refine only the original topsoil triangles, retaining their original planes and materials.
// This gives the baked light field finer samples without changing the layout or terrain silhouette.
const groundFaces=scenery.splice(0,16*88),refinedGround=[];
for(const f of groundFaces){for(let i=1;i<f.v.length-1;i++){const a=f.v[0],b=f.v[i],c=f.v[i+1];const mid=(p,q)=>p.map((v,k)=>(v+q[k])*.5),ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);for(const v of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])refinedGround.push({...f,v});}}
scenery.unshift(...refinedGround);
const shadeBodies=[...[-3.22,0,3.22].map(z=>({x:-23.86,z,w:1.92,d:2.9,h:2.34})),{x:teaX,z:teaZ,w:2.45,d:1.5,h:2.2},...sites.filter((_,i)=>!isRide(i)&&i!==6).map(o=>({x:o.x,z:o.z,w:o.w,d:o.d,h:o.h+.25})),{x:0,z:-.52,w:2.76,d:2.40,h:5.65},{x:0,z:1.10,w:3.8,d:1.65,h:2.50},...roadsideAudit.filter(o=>['tree','pine','bench','parked car','shrub'].includes(o.kind)).map(o=>({...o,h:o.kind==='tree'?2.15:o.kind==='pine'?2.4:o.kind==='bench'?.65:o.kind==='parked car'?.8:.42,w:o.kind==='tree'?o.w*.60:o.w,d:o.kind==='tree'?o.d*.60:o.d})),...rides.map(o=>({...o,h:o.h*.65,w:o.w*.7,d:o.d*.7}))];
const smooth01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// V18.9: terrain-receiving cast shadows, independent of the camera and lighting mesh density.
// The static mask is baked from the actual elevated world mesh and soft local occluders.
const SHADOW_SIZE=1152, SHADOW_EXTENT=32, shadowScale=SHADOW_SIZE/(2*SHADOW_EXTENT);
function maskCanvas(){const c=document.createElement('canvas');c.width=c.height=SHADOW_SIZE;return c}
function shadowPolygon(c,pts){if(pts.length<3)return;c.beginPath();c.moveTo((pts[0][0]+SHADOW_EXTENT)*shadowScale,(pts[0][1]+SHADOW_EXTENT)*shadowScale);for(let i=1;i<pts.length;i++)c.lineTo((pts[i][0]+SHADOW_EXTENT)*shadowScale,(pts[i][1]+SHADOW_EXTENT)*shadowScale);c.closePath();c.fill()}
function hull(points){const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const a=[],b=[];for(const q of p){while(a.length>1&&cross(a[a.length-2],a[a.length-1],q)<=0)a.pop();a.push(q)}for(const q of p.slice().reverse()){while(b.length>1&&cross(b[b.length-2],b[b.length-1],q)<=0)b.pop();b.push(q)}return a.slice(0,-1).concat(b.slice(0,-1))}
const sunDirection=[.83,.57],moonDirection=[.72,-.58];
function directionalMask(dir,blur){const raw=maskCanvas(),c=raw.getContext('2d');c.fillStyle='#fff';for(const f of scenery){if(f.layer!==2||f.emission)continue;const heights=f.v.map(p=>p[1]-earth(p[0],p[2]));if(Math.max(...heights)<.19||Math.min(...heights)<-.8)continue;shadowPolygon(c,f.v.map((p,i)=>{const h=clamp(heights[i],0,7);return [p[0]+h*dir[0],p[2]+h*dir[1]]}))}const out=maskCanvas(),g=out.getContext('2d');g.filter=`blur(${blur}px)`;g.drawImage(raw,0,0);return out}
const dayMask=directionalMask(sunDirection,2.4),moonMask=directionalMask(moonDirection,3.1),nightMask=maskCanvas(),ng=nightMask.getContext('2d');ng.globalAlpha=.67;ng.drawImage(moonMask,0,0);ng.globalAlpha=1;
// Local street-lamp shadows: project each nearby blocker away from the actual light.
for(const l of nightLightSources){const raw=maskCanvas(),c=raw.getContext('2d');c.fillStyle='#fff';for(const b of shadeBodies){const dx=b.x-l.x,dz=b.z-l.z,dist=Math.hypot(dx,dz);if(dist<.3||dist>l.r+b.w*.5)continue;const h=Math.max(.1,l.y-earth(b.x,b.z));const length=Math.min(3.8,dist*Math.min(3,b.h/Math.max(.35,h-b.h)));const ex=dx/dist*length,ez=dz/dist*length;const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,d])=>[b.x+a*b.w*.48,b.z+d*b.d*.48]);shadowPolygon(c,hull([...corners,...corners.map(([x,z])=>[x+ex,z+ez])]))}const soft=maskCanvas(),g=soft.getContext('2d');g.filter='blur(2.7px)';g.drawImage(raw,0,0);g.filter='none';g.globalCompositeOperation='destination-in';const X=(l.x+SHADOW_EXTENT)*shadowScale,Z=(l.z+SHADOW_EXTENT)*shadowScale,R=l.r*shadowScale,fade=g.createRadialGradient(X,Z,0,X,Z,R);fade.addColorStop(0,'rgba(255,255,255,.95)');fade.addColorStop(.55,'rgba(255,255,255,.90)');fade.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=fade;g.fillRect(0,0,SHADOW_SIZE,SHADOW_SIZE);ng.globalAlpha=.85;ng.drawImage(soft,0,0)}ng.globalAlpha=1;
const dayAlpha=dayMask.getContext('2d').getImageData(0,0,SHADOW_SIZE,SHADOW_SIZE).data,nightAlpha=ng.getImageData(0,0,SHADOW_SIZE,SHADOW_SIZE).data,shadowPixels=new Uint8Array(SHADOW_SIZE*SHADOW_SIZE*4);
for(let i=0;i<shadowPixels.length;i+=4){shadowPixels[i]=dayAlpha[i+3];shadowPixels[i+1]=nightAlpha[i+3];shadowPixels[i+3]=255}
function avatarCast(){let dx=sunDirection[0]*1.45,dz=sunDirection[1]*1.45;if(theme==='night'){let nearest=null,dist=Infinity;for(const l of nightLightSources){const d=Math.hypot(player.x-l.x,player.z-l.z);if(d<l.r&&d<dist){dist=d;nearest=l}}if(nearest&&dist>.18){let len=clamp(dist*.75,.65,2.25);dx=(player.x-nearest.x)/dist*len;dz=(player.z-nearest.z)/dist*len}else{dx=moonDirection[0]*1.6;dz=moonDirection[1]*1.6}}return [player.x,player.z,player.x+dx,player.z+dz]}
function avatarShade(x,z,a){const dx=a[2]-a[0],dz=a[3]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),r=.19+.13*t;return (1-smooth01((d-r*.62)/.17))*(1-.24*t)}
function receiveShadow(h){return h<-.17||h>.29?0:1-smooth01((h-.16)/.13)}
function darkenPixel(c,m){const k=1-m;return (0xff000000|(Math.round(((c>>>16)&255)*(1-m*.88))<<16)|(Math.round(((c>>>8)&255)*(1-m*.97))<<8)|Math.round((c&255)*k))>>>0}
// Software path: recover world-space ground positions from the existing per-pixel depth buffer.
// Static shadow pass is cached alongside static color/depth; moving avatar is a small local pass.
function cpuShadowPass(buf,depth,w,h,avatarOnly=false){const {ca,sa,se,ce,ox,oy,scale}=view,inv=1/(scale*DPR),x0=-ox/scale,y0=-oy/scale;let left=0,right=w-1,top=0,bottom=h-1;const a=avatarOnly?avatarCast():null,night=theme==='night',strength=night?.70:.48;if(a){const ps=[[a[0],a[1]],[a[2],a[3]]].map(([x,z])=>project([x,earth(x,z),z]));const pad=scale*DPR*1.1;left=Math.max(0,Math.floor(Math.min(ps[0][0],ps[1][0])*DPR-pad));right=Math.min(w-1,Math.ceil(Math.max(ps[0][0],ps[1][0])*DPR+pad));top=Math.max(0,Math.floor(Math.min(ps[0][1],ps[1][1])*DPR-pad));bottom=Math.min(h-1,Math.ceil(Math.max(ps[0][1],ps[1][1])*DPR+pad))}for(let py=top;py<=bottom;py++){const v=(py+.5)*inv+y0;for(let px=left,i=py*w+left;px<=right;px++,i++){const d=depth[i];if(!Number.isFinite(d))continue;const u=(px+.5)*inv+x0,along=v*se+d*ce,Y=d*se-v*ce,x=ca*u+sa*along,z=-sa*u+ca*along,receive=receiveShadow(Y-earth(x,z));if(!receive)continue;let m=0;if(a)m=avatarShade(x,z,a)*(night?.70:.57);else{const ix=Math.floor((x+SHADOW_EXTENT)*shadowScale),iz=Math.floor((z+SHADOW_EXTENT)*shadowScale);if(ix>=0&&iz>=0&&ix<SHADOW_SIZE&&iz<SHADOW_SIZE)m=shadowPixels[(iz*SHADOW_SIZE+ix)*4+(night?1:0)]/255*strength}if(m>.006)buf[i]=darkenPixel(buf[i],m*receive)}}}

function shadowAt(x,y,z,body,dx,dz,dy){ // sample a soft occluder along the light ray in XZ
 const l2=dx*dx+dz*dz;if(l2<.0001)return 0;
 const t=((body.x-x)*dx+(body.z-z)*dz)/l2;if(t<=.035||t>=.96)return 0;
 const qx=x+dx*t,qz=z+dz*t,rayY=y+dy*t;
 const d=Math.max(Math.abs(qx-body.x)-body.w*.5,Math.abs(qz-body.z)-body.d*.5);
 const h=rayY-(earth(body.x,body.z)+body.h);
 if(rayY<earth(body.x,body.z)-.12)return 0;
 return (1-smooth01((d+.08)/.42))*(1-smooth01((h+.05)/.34));
}
function nightIrradiance(p,n){const [x,y,z]=p,ground=y-earth(x,z),up=Math.abs(n[1]);let contact=0,moon=0,light=0;
 if(ground>-.5&&ground<.28){for(const b of shadeBodies){const d=Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w*.5),Math.max(0,Math.abs(z-b.z)-b.d*.5));if(d<.85)contact=Math.max(contact,(1-smooth01(d/.85))*.29); // ambient contact shadow
 const tx=b.x+b.h*.53,tz=b.z+b.h*.32;const d2=Math.hypot(Math.max(0,Math.abs(x-tx)-b.w*.50),Math.max(0,Math.abs(z-tz)-b.d*.50));if(d2<.6)moon=Math.max(moon,(1-smooth01(d2/.6))*.18);
 }}
 for(const l of nightLightSources){const dx=l.x-x,dz=l.z-z,dy=l.y-y,dist=Math.hypot(dx,dy,dz);if(dist>=l.r||dist<.0001)continue;
 const fade=1-smooth01(dist/l.r),lambert=.35+.65*Math.abs((dx*n[0]+dy*n[1]+dz*n[2])/dist);let transmission=1;
 for(const b of shadeBodies){if(Math.abs(b.x-x)>l.r+b.w||Math.abs(b.z-z)>l.r+b.d)continue; // avoid self-shadowing surface samples
 if(Math.abs(x-b.x)<b.w*.5+.13&&Math.abs(z-b.z)<b.d*.5+.13&&ground>.15)continue;
 const shadow=shadowAt(x,y,z,b,dx,dz,dy);if(shadow>0)transmission=Math.min(transmission,1-.81*shadow);if(transmission<.22)break;}
 light+=fade*l.power*lambert*transmission;
 }
 return [Math.min(1.35,light),Math.min(.48,contact+moon)];
}
function faceNormal(f){const a=f.v[0];for(let i=1;i<f.v.length-1;i++){const b=f.v[i],c=f.v[i+1],u=b.map((q,j)=>q-a[j]),v=c.map((q,j)=>q-a[j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l>1e-8)return n.map(q=>q/l);}return [0,1,0]}
function nightColors(f){if(f.night)return f.night;if(f.emission)return f.v.map(()=>f.emission);const n=faceNormal(f);return f.v.map(p=>{const [l,ao]=nightIrradiance(p,n),a=1-ao,c=f.c;return [clamp(c[0]*.43*a+.035+l*(c[0]*.60+.21),0,1),clamp(c[1]*.56*a+.04+l*(c[1]*.40+.11),0,1),clamp(c[2]*.76*a+.055+l*(c[2]*.16+.035),0,1)]})}
// Bake once at startup, yielding to the existing loading animation between chunks.
for(let i=0;i<scenery.length;i++){const f=scenery[i];f.night=nightColors(f);if(i&&i%2200===0)await new Promise(r=>setTimeout(r,0));}
const emissiveFaceCount=scenery.filter(f=>f.emission).length;
await boot.step(60,'Lighting the neighbourhood','Preparing warm windows, street lighting and ambient shadows');

// Bind each rigid piece once. Re-pose only the unique vertices at runtime.
const parts22=new Map();
let stride22=0,phase22=0;
function part22(id,draw,x,y,z,yaw=0,pitch=0,roll=0){
 let mesh=parts22.get(id);
 if(!mesh){
  const bind=new Map(),faces=[],save=face;
  face=(points,color)=>{
   const c=typeof color==='string'?rgb(color):color;
   const v=points.map(p=>{if(!bind.has(p))bind.set(p,p.slice());return bind.get(p)});
   const dark=[0,0,0];faces.push({v,c,night:Array(v.length).fill(dark),layer:2,edge:false});
  };
  try{draw()}finally{face=save}
  mesh={pairs:[...bind],faces};parts22.set(id,mesh);
 }
 const a=player.a,ca=Math.cos(a),sa=Math.sin(a),u=Math.cos(yaw),v=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 const px=player.x,pz=player.z,base=earth(px,pz);
 for(const [[i,j,k],p] of mesh.pairs){
  const I=i*cr-j*sr,J=i*sr+j*cr,K=J*sp+k*cp;
  const X=x+I*u+K*v,Z=z-I*v+K*u,dx=X*ca+Z*sa,dz=Z*ca-X*sa;
  p[0]=px+dx;p[2]=pz+dz;p[1]=base+y+J*cp-k*sp-2*CURVE*(px*dx+pz*dz);
 }
 for(const f of mesh.faces)world.push(f);
}
function traveller22(){
 const b=block20;
 loft22(0,0,0,[[.552,0,0],[.564,.231,.15],[.593,.246,.166],[.655,.232,.164],[.816,.253,.171],[.915,.25,.156],[.974,.202,.148],[1.014,.135,.113],[1.02,0,0]],coat22,28);
 round22(0,1.021,0,.105,.112,.108,skin22);
 round22(0,.569,0,.245,.08,.165,denim22);
 pipe22([0,.592,.167],[0,.94,.162],.012,cream22);
 for(let k of [-1,1]){
  pipe22([k*.15,.952,.122],[k*.054,.882,.191],.043,'#ffae57',.02);
  pipe22([k*.175,.657,.131],[k*.19,.948,.102],.034,'#513127');
  pipe22([k*.19,.948,.102],[k*.182,.961,-.221],.034,'#513127');
  b(k*.18,.726,.153,.066,.047,.024,brass);
  b(k*.173,.659,-.381,.044,.25,.023,'#422f24');
  b(k*.173,.798,-.4,.053,.051,.021,brass);
 }
 // Waxed canvas pack, contrasting flap, side flask and rolled blanket.
 loft22(0,0,-.225,[[.539,0,0],[.551,.192,.117],[.599,.238,.154],[.911,.238,.152],[.975,.195,.126],[.99,0,0]],'#92522d',22);
 round22(0,.693,-.363,.161,.105,.046,'#bf7944',18);
 round22(0,.898,-.322,.224,.097,.097,'#cd884e',18);
 pipe22([-.265,1.013,-.275],[.265,1.013,-.275],.077,'#487f75',.077,20);
 for(let k of [-1,1])pipe22([k*.15,1.013,-.275],[k*.188,1.013,-.275],.081,'#603e2c');
 cyl(-.244,.628,-.247,.061,.221,teal22,16);cyl(-.244,.849,-.247,.037,.049,cream22,12);
 // Rangefinder with stepped lens and neck strap.
 for(let k of [-1,1])pipe22([k*.173,.947,.161],[k*.106,.785,.243],.012,umber22);
 b(0,.655,.219,.309,.166,.11,ink20);b(0,.801,.221,.303,.032,.116,'#ccd2bd');
 b(.1,.83,.225,.051,.018,.057,red20);
 for(const [h,r,c] of [[.28,.08,'#66747a'],[.3,.074,ink20],[.324,.062,brass],[.332,.055,'#143848']])pipe22([0,.738,h-.022],[0,.738,h],r,c,r,20);
 round22(-.019,.753,.335,.015,.013,.006,'#95c7ce');
}
function avatar(){
 world=[];layer=2;
 const t=villageTime,step=phase22,move=stride22,stance=.62*move*Math.sin(step),bob=.479*(Math.cos(stance)-1)+-.003*(1+Math.sin(t*2.35))*(1-move);
 const glance=.105*Math.sin(t*.96)*(1-move),nod=.035*Math.sin(2*t),blink=t%4.7>4.55;
 part22('body',traveller22,0,bob,0);
 part22('head',()=>portrait22(teal22,skin22,true),0,1.29+bob,0,glance,nod);
 part22(blink?'blink':'eyes',()=>{
  for(let k of [-1,1]){
   round22(k*.104,-.023,.23,.028,blink?.005:.046,.019,umber22,16);
   if(!blink)round22(k*.104-.007,-.008,.248,.009,.01,.004,'#fffaf0');
  }
 },0,1.29+bob,0,glance,nod);
 if(scarf21>=0)part22('scarf'+scarf21,()=>{
  round22(0,.998,0,.24,.066,.184,trades[scarf21],22);
  pipe22([-.158,1,.154],[-.193,.607,.205],.055,trades[scarf21]);
  pipe22([-.193,.63,.205],[-.194,.605,.206],.057,gold20);
 },0,bob,0);
 for(const k of [-1,1]){
  const phase=step+(k<0?Math.PI:0),swing=move*Math.max(0,-Math.cos(phase));
  const x=.122*k,hip=.588+bob,ankle=.109+.107*swing,az=-.479*Math.sin(k*stance);
  const reach=Math.min(.479,Math.hypot(hip-ankle,az));
  const a=Math.atan2(-az,hip-ankle)-Math.acos(clamp((reach*reach+.246**2-.233**2)/(.492*reach),-1,1));
  const knee=hip-.246*Math.cos(a),kz=-.246*Math.sin(a),b=Math.atan2(kz-az,knee-ankle);
  part22('thigh'+k,()=>{pipe22([0,0,0],[0,-.246,0],.115,denim22,.088,20);round22(0,-.245,0,.09,.094,.092,denim22,16)},x,hip,0,0,a);
  part22('shin'+k,()=>{pipe22([0,0,0],[0,-.237,0],.086,denim22,.069,18);cyl(0,-.22,0,.078,.042,'#536b77',16)},x,knee,kz,0,b);
  part22('shoe'+k,()=>{
   round22(0,-.057,.041,.109,.045,.166,cream22,20);
   round22(0,-.013,.039,.104,.078,.156,teal22,20);
   round22(0,-.033,.143,.088,.044,.064,cream22);
   for(let j=0;j<3;j++)pipe22([-.05,.055-j*.007,.051+j*.025],[.05,.055-j*.007,.051+j*.025],.007,cream22);
  },x,ankle,az,0,.18*b*swing);
  const hold=k===1&&teaInHand,arm=hold?-.15:-.49*Math.sin(phase)*move,lower=hold?-1.59:arm-.32;
  const sy=.91+bob,ey=sy-.215*Math.cos(arm),ez=-.215*Math.sin(arm),wy=ey-.189*Math.cos(lower),wz=ez-.189*Math.sin(lower);
  part22('sleeve'+k,()=>{round22(0,0,0,.098,.089,.111,coat22,18);pipe22([0,0,0],[0,-.215,0],.098,coat22,.079,18);cyl(0,-.211,0,.086,.049,'#ffb465',18)},k*.264,sy,0,0,arm);
  part22('hand'+k,()=>{
   pipe22([0,0,0],[0,-.18,0],.066,skin22,.047,16);
   round22(0,-.189,0,.061,.077,.064,skin22,16);
   round22(-k*.034,-.168,.047,.03,.042,.033,skin22);
   if(k<0){cyl(0,-.131,0,.061,.043,ink20,16);round22(-.058,-.11,0,.017,.034,.034,brass)}
  },k*.286,ey,ez,0,lower);
  if(hold)part22('cup',()=>{cyl(0,-.066,0,.052,.166,'#b65028',22,.088);cyl(0,.096,0,.091,.014,'#ec985c',22);cyl(0,.111,0,.08,.004,'#6d361c',22)},.346,wy,wz+.067);
 }
 let L=.08;
 for(const l of nightLightSources)L+=l.power*Math.max(0,1-((player.x-l.x)**2+(player.z-l.z)**2)/(l.r*l.r))**2;
 L=Math.min(1,L);
 for(const f of world){
  const d=f.night[0],c=f.c;
  d[0]=Math.min(1,.042+c[0]*(.53+.49*L)+L*.14);d[1]=Math.min(1,.046+c[1]*(.62+.33*L)+L*.085);d[2]=Math.min(1,.06+c[2]*(.77+.15*L));
 }
 return world
}

// Projection shared by WebGL and software renderer. Orthographic camera orbits a real 3D scene.
let camera={x:0,z:0},goalCam={x:0,z:0},view={};
// Complete scene extents, reduced to directional support points once at startup.
const support=[];for(let a=0;a<32;a++){const theta=a*Math.PI/16;for(const e of [-1,-.65,-.3,0,.3,.65,1]){const x=Math.cos(theta)*Math.sqrt(Math.max(0,1-e*e)),z=Math.sin(theta)*Math.sqrt(Math.max(0,1-e*e));let best=-Infinity,v=null;for(const f of scenery)for(const p of f.v){const q=p[0]*x+p[1]*e+p[2]*z;if(q>best){best=q;v=p}}if(v)support.push(v)}}
let boundsKey='',bounds=null;function worldUnit(p){const {ca,sa,se,ce}=view,x=p[0],z=p[2],along=sa*x+ca*z;return [ca*x-sa*z,along*se-p[1]*ce,along*ce+p[1]*se]}
function cameraView(){const ca=Math.cos(angle),sa=Math.sin(angle),se=Math.sin(elevation),ce=Math.cos(elevation),mobile=W<800;view={ca,sa,se,ce};const key=angle+'/'+elevation;if(key!==boundsKey){let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;for(const v of support){const p=worldUnit(v);l=Math.min(l,p[0]);r=Math.max(r,p[0]);t=Math.min(t,p[1]);b=Math.max(b,p[1])}bounds={l:l-.22,r:r+.22,t:t-.22,b:b+.22};boundsKey=key}
// Fit every object in overview, reserving the original title/panel area.
const safe=mobile?{l:18,r:W-18,t:H*.48,b:H*.84}:{l:Math.max(W*.30,Math.min(425,W*.36)),r:W-42,t:Math.max(44,H*.08),b:H*.87};const availableW=Math.max(40,safe.r-safe.l),availableH=Math.max(40,safe.b-safe.t);const fit=Math.min(availableW/(bounds.r-bounds.l),availableH/(bounds.b-bounds.t));const base=worldUnit([camera.x,following?earth(camera.x,camera.z):0,camera.z]);const scale=fit*zoom;
if(!following){view.scale=scale;view.cx=(safe.l+safe.r)/2-(bounds.l+bounds.r)*scale/2+base[0]*scale;view.cy=(safe.t+safe.b)/2-(bounds.t+bounds.b)*scale/2+base[1]*scale;}else{view.scale=Math.min(W/(mobile?24:30),H/(mobile?24:21))*zoom;view.cx=W*(mobile?.5:.64);view.cy=H*(mobile?.64:.46)+Math.max(0,zoom-2.1)*H*.039;}
view.ox=view.cx-base[0]*view.scale;view.oy=view.cy-base[1]*view.scale;}
function project(p){const q=worldUnit(p);return [view.ox+q[0]*view.scale,view.oy+q[1]*view.scale,q[2]]}
// Native WebGL uses one static vertex buffer, plus one tiny dynamic avatar buffer.
let gl=null,ctx=null,program=null,staticBuf=null,dynamicBuf=null,staticCount=0,edgeCount=0,edgeBuf=null,attrs=null;let renderName='Canvas / depth-buffered 3D';
let stream22=new Float32Array(0);
function pack(faces){
 let count=0;for(const f of faces)count+=27*(f.v.length-2);
 const fixed=faces===scenery;
 if(!fixed&&stream22.length<count)stream22=new Float32Array(count+65536);
 const v=fixed?new Float32Array(count):stream22.subarray(0,count);
 let pos=0;
 for(const f of faces){
  const nc=nightColors(f),c=f.c;
  for(let i=1;i<f.v.length-1;i++)for(let k=0;k<3;k++){
   const j=k?i+k-1:0,p=f.v[j],n=nc[j];
   v[pos++]=p[0];v[pos++]=p[1];v[pos++]=p[2];v[pos++]=c[0];v[pos++]=c[1];v[pos++]=c[2];v[pos++]=n[0];v[pos++]=n[1];v[pos++]=n[2];
  }
 }
 return v
}
try{gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'high-performance'});if(gl){function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 c;attribute vec3 nc;uniform float night;uniform vec4 basis;uniform vec4 frameLayout;uniform vec2 center;uniform vec2 size;uniform float edgeBias;varying vec3 col;varying vec3 wp;void main(){wp=p;float x=p.x-center.x;float z=p.z-center.y;float u=basis.x*x-basis.y*z;float a=basis.y*x+basis.x*z;float px=frameLayout.x+u*frameLayout.z;float py=frameLayout.y+(a*basis.z-p.y*basis.w)*frameLayout.z;gl_Position=vec4(px/size.x*2.0-1.0,1.0-py/size.y*2.0,-(a*basis.w+p.y*basis.z)/128.0-edgeBias,1.0);col=mix(c,nc,night);}'));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 col;varying vec3 wp;uniform sampler2D shadowMap;uniform float night;uniform vec4 avatarShadow;void main(){float h=wp.y+.006*dot(wp.xz,wp.xz);float receive=step(-.17,h)*(1.0-smoothstep(.16,.29,h));vec2 uv=(wp.xz+32.0)/64.0;vec2 masks=texture2D(shadowMap,uv).rg;float m=mix(masks.r*.48,masks.g*.70,night);vec2 ab=avatarShadow.zw-avatarShadow.xy;float t=clamp(dot(wp.xz-avatarShadow.xy,ab)/max(dot(ab,ab),.0001),0.0,1.0);float d=length(wp.xz-avatarShadow.xy-ab*t);float r=.19+.13*t;float av=(1.0-smoothstep(r*.62,r*.62+.17,d))*(1.0-.24*t)*mix(.57,.70,night);m=(1.0-(1.0-m)*(1.0-av))*receive;gl_FragColor=vec4(col*(1.0-m*vec3(1.0,.97,.88)),1.0);}'));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');gl.useProgram(program);const shadowTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SHADOW_SIZE,SHADOW_SIZE,0,gl.RGBA,gl.UNSIGNED_BYTE,shadowPixels);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,'shadowMap'),0);attrs={p:gl.getAttribLocation(program,'p'),c:gl.getAttribLocation(program,'c'),nc:gl.getAttribLocation(program,'nc')};for(const a of Object.values(attrs))gl.enableVertexAttribArray(a);staticBuf=gl.createBuffer();dynamicBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);const data=pack(scenery);staticCount=data.length/9;gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);edgeBuf=gl.createBuffer();const ev=[];for(const f of scenery){if(!f.edge)continue;const C=tone(f.c,.82),nc=nightColors(f);for(let j=0;j<f.v.length;j++){let k=(j+1)%f.v.length;ev.push(...f.v[j],...C,...tone(nc[j],.87),...f.v[k],...C,...tone(nc[k],.87))}}edgeCount=ev.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,edgeBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ev),gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);renderName='WebGL / live 3D';}}catch(e){gl=null;const fresh=canvas.cloneNode();canvas.replaceWith(fresh);canvas=fresh}
if(!gl){if(!ctx)ctx=canvas.getContext('2d',{alpha:true});}
await boot.step(72,gl?'Uploading the entire world':'Preparing depth-buffered world',gl?staticCount.toLocaleString()+' vertices uploaded':'All model faces retained in memory');
function renderResolution(interactive=false){const native=devicePixelRatio||1;const pixels=Math.max(1,W*H);const scale=gl?Math.min(Math.max(native,1.65),2.5,Math.sqrt(6500000/pixels)):interactive?Math.min(Math.max(native,1.25),1.5,Math.sqrt(2100000/pixels)):Math.min(Math.max(native,2),2.5,Math.sqrt(4600000/pixels));const w=Math.max(1,Math.round(W*scale)),h=Math.max(1,Math.round(H*scale));if(canvas.width===w&&canvas.height===h&&DPR===scale)return false;DPR=scale;canvas.width=w;canvas.height=h;if(gl)gl.viewport(0,0,w,h);else if(ctx){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'}return true}
function resize(){W=stage.clientWidth;H=stage.clientHeight;renderResolution(false);request()}

// Orthographic software rasterizer. Nearer fragments have larger camera depth.
// Every face is resident; screen bounds clip pixels only, not the underlying geometry.
let cpuCache={key:null,w:0,h:0,image:null,pixels:null,depth:null,staticPixels:null,staticDepth:null};
function cpuColor(c,edge=false){const k=edge?.87:1,r=Math.round(clamp(c[0]*k,0,1)*255),g=Math.round(clamp(c[1]*k,0,1)*255),b=Math.round(clamp(c[2]*k,0,1)*255);return (0xff000000|(b<<16)|(g<<8)|r)>>>0;}
function cpuProject(p){const q=worldUnit(p);return [(view.ox+q[0]*view.scale)*DPR,(view.oy+q[1]*view.scale)*DPR,q[2]];}
function cpuTriangle(a,b,c,color,buf,zbuf,width,height,colors){
 const minX=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),maxX=Math.min(width-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),minY=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),maxY=Math.min(height-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));if(minX>maxX||minY>maxY)return;
 const ax=a[0],ay=a[1],bx=b[0]-ax,by=b[1]-ay,cx=c[0]-ax,cy=c[1]-ay,det=bx*cy-by*cx;if(Math.abs(det)<1e-9)return;
 const inv=1/det,du=cy*inv,dv=-by*inv,uy=-cx*inv,vy=bx*inv,zb=b[2]-a[2],zc=c[2]-a[2],dz=du*zb+dv*zc;
 for(let y=minY;y<=maxY;y++){let u=(minX+.5-ax)*du+(y+.5-ay)*uy,v=(minX+.5-ax)*dv+(y+.5-ay)*vy,z=a[2]+u*zb+v*zc,i=y*width+minX;for(let x=minX;x<=maxX;x++,i++,u+=du,v+=dv,z+=dz){if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001&&z>=zbuf[i]){zbuf[i]=z;if(colors){const [A,B,C]=colors;const r=Math.round((A[0]+u*(B[0]-A[0])+v*(C[0]-A[0]))*255),g=Math.round((A[1]+u*(B[1]-A[1])+v*(C[1]-A[1]))*255),b=Math.round((A[2]+u*(B[2]-A[2])+v*(C[2]-A[2]))*255);buf[i]=(0xff000000|(b<<16)|(g<<8)|r)>>>0;}else buf[i]=color;}}}
}
function cpuLine(a,b,color,buf,zbuf,width,height){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));for(let j=0;j<=n;j++){const t=j/n,x=Math.floor(a[0]+dx*t),y=Math.floor(a[1]+dy*t);if(x<0||x>=width||y<0||y>=height)continue;const i=y*width+x,z=a[2]+dz*t; // small half-pixel tolerance, never paint through a nearer roof/wall
 const bias=Math.min(.035,.25/(view.scale*DPR));if(z+bias>=zbuf[i]){buf[i]=color;if(z>zbuf[i])zbuf[i]=z;}}}
function cpuFaces(faces,buf,zbuf,width,height){const projected=[];for(const f of faces){const p=f.v.map(cpuProject),nc=theme==='night'?nightColors(f):null,color=cpuColor(nc?nc[0]:f.c);for(let i=1;i<p.length-1;i++)cpuTriangle(p[0],p[i],p[i+1],color,buf,zbuf,width,height,nc&&!f.emission?[nc[0],nc[i],nc[i+1]]:null);if(f.edge)projected.push([p,cpuColor(nc?nc[0].map((_,k)=>nc.reduce((a,c)=>a+c[k],0)/nc.length):f.c,true)]);}for(const [p,c] of projected)for(let j=0;j<p.length;j++)cpuLine(p[j],p[(j+1)%p.length],c,buf,zbuf,width,height);}
function drawCPU(dynamic){const w=canvas.width,h=canvas.height;if(!w||!h)return;let C=cpuCache;if(C.w!==w||C.h!==h){const image=ctx.createImageData(w,h);C=cpuCache={w,h,key:null,image,pixels:new Uint32Array(image.data.buffer),depth:new Float32Array(w*h),staticPixels:new Uint32Array(w*h),staticDepth:new Float32Array(w*h)};}
 const key=[angle,elevation,view.ox,view.oy,view.scale,DPR,theme].join('/');if(C.key!==key){C.staticPixels.fill(0);C.staticDepth.fill(-Infinity);cpuFaces(scenery,C.staticPixels,C.staticDepth,w,h);cpuShadowPass(C.staticPixels,C.staticDepth,w,h);C.key=key;}
 C.pixels.set(C.staticPixels);C.depth.set(C.staticDepth);cpuShadowPass(C.pixels,C.depth,w,h,true);cpuFaces(dynamic,C.pixels,C.depth,w,h);ctx.putImageData(C.image,0,0);
 // Preserve the original soft island shadow beneath the depth-tested scene.
 ctx.save();ctx.globalCompositeOperation='destination-over';const shadow=ctx.createRadialGradient(view.cx,view.cy+view.scale*5,0,view.cx,view.cy+view.scale*5,view.scale*14);shadow.addColorStop(0,theme==='night'?'#07132080':'#385f5340');shadow.addColorStop(1,theme==='night'?'#07132000':'#385f5300');ctx.fillStyle=shadow;ctx.fillRect(0,0,W,H);ctx.restore();
}

const uniforms=Object.create(null);function draw(){cameraView();stage.classList.toggle('exploring',following||zoom>1.15);let dynamic=avatar();world=dynamic;layer=2;sails(motionOff?.42:windPhase);neighbourhood();if(target&&!motionOff){let points=[[player.x,player.z],target,...route];for(let i=1;i<points.length;i++){const [x,z]=points[i-1],[X,Z]=points[i],d=Math.hypot(X-x,Z-z),n=Math.min(35,Math.ceil(d/.55));for(let j=1;j<n;j++){const t=j/n;oval(x+(X-x)*t,z+(Z-z)*t,.065,.065,.095,'#f6d48b',6)}}}if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const u=(n)=>uniforms[n]??(uniforms[n]=gl.getUniformLocation(program,n));gl.uniform4f(u('basis'),view.ca,view.sa,view.se,view.ce);gl.uniform4f(u('frameLayout'),view.cx,view.cy+(following?earth(camera.x,camera.z)*view.ce*view.scale:0),view.scale,0);gl.uniform2f(u('center'),camera.x,camera.z);gl.uniform2f(u('size'),W,H);gl.uniform1f(u('night'),theme==='night'?1:0);gl.uniform4fv(u('avatarShadow'),avatarCast());function batch(b,count,mode=gl.TRIANGLES){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(attrs.p,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(attrs.c,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(attrs.nc,3,gl.FLOAT,false,36,24);gl.drawArrays(mode,0,count)}gl.uniform1f(u('edgeBias'),0);batch(staticBuf,staticCount);gl.uniform1f(u('edgeBias'),.00012);batch(edgeBuf,edgeCount,gl.LINES);gl.uniform1f(u('edgeBias'),0);const data=pack(dynamic);gl.bindBuffer(gl.ARRAY_BUFFER,dynamicBuf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);batch(dynamicBuf,data.length/9)}else if(ctx){drawCPU(dynamic);}

// First-frame and resident geometry diagnostics. No distance or LOD filter.
window.fieldnotesWorld={edition:23,localTime:villageTime,traffic:traffic.map(({x,z})=>[x,z]),faces:scenery.length,prepared:scenery.length,depthTest:true,facades:4,renderer:renderName,zoom,following,frameBounds:bounds?{left:view.ox+bounds.l*view.scale,right:view.ox+bounds.r*view.scale,top:view.oy+bounds.t*view.scale,bottom:view.oy+bounds.b*view.scale}:null,viewport:{width:W,height:H}};
const marker=$('#avatarMarker'),ap=project([player.x,1.75+earth(player.x,player.z),player.z]);marker.style.left=ap[0]+'px';marker.style.top=ap[1]+'px';marker.hidden=ap[0]<0||ap[0]>W||ap[1]<0||ap[1]>H;
 let near=-1,dist=2.15;for(let i=0;i<doors.length;i++){let d=Math.hypot(player.x-doors[i][0],player.z-doors[i][1]);if(d<dist){near=i;dist=d}}
 const extra=near<0&&following?smallStop():'';
 const prompt=$('#ridePrompt');prompt.hidden=(!extra&&near<0)||!$('#panel').hidden||!!target||reader||(!following&&near===0&&current===0&&!started);if(near>=0||extra){prompt.dataset.ride=extra||near;
 const stop=excursions[extra],label=extra==='cricket'?'Gully Cricket':stop?stop[2]:extra==='dog'?'Moti':extra?'Chai tapri':rooms[near],action=extra==='cricket'?'Play Cricket ↗':stop?(extra==='ridge'&&kite21?'Reel it in':extra==='ghat'&&diya21?'Put out lamps':extra==='bazaar'&&scarf21>=0?(scarf21===2?'Return scarf':'Change colour'):extra==='jetty'&&sunset21?'Face the village':stop[3]):extra==='dog'?'Pet Moti ♡':extra?(teaInHand?'Return kulhad':'Take a chai'):'Open details ↗';
 for(const [tag,value] of [['strong',label],['span',action]]){const el=prompt.querySelector(tag);if(el.textContent!==value)el.textContent=value}
 const p=project([player.x,earth(player.x,player.z)+2.15,player.z]);prompt.style.left=clamp(p[0],90,W-90)+'px';prompt.style.top=clamp(p[1]-12,55,H-85)+'px';}
 window.fieldnotesWorld.player={x:player.x,z:player.z};window.fieldnotesWorld.colliders=obstacles.length;window.fieldnotesWorld.resolution={width:canvas.width,height:canvas.height,scale:DPR};window.fieldnotesWorld.roadsideProps=roadsideAudit.length;window.fieldnotesWorld.lighting={mode:theme,streetLamps:lampPosts.length,activeLamps:theme==='night'?lampPosts.length:0,windowAndLampFaces:emissiveFaceCount,architecturalLights:architectureLights.length,shadowBodies:shadeBodies.length,castShadowMap:SHADOW_SIZE,avatarCast:true};window.fieldnotesWorld.near=near;}

let started=false;
const nav=guideIds.map((i,j)=>{const b=document.createElement('button');b.className='dest';b.innerHTML=`<small>${String(j+1).padStart(2,'0')} / STOP</small>${rooms[i]}`;b.dataset.stop=i;b.onclick=()=>go(i);$('#destinations').append(b);return b});
$('#ridePrompt').onclick=()=>{const i=+$('#ridePrompt').dataset.ride;if(Number.isNaN(i)){greet20();return}if(Number.isInteger(i)&&i>=0&&i<rooms.length){select(i);request()}};
let toastTimer=0;
function updateVisitProgress(){const n=visited.size;$('#journeyProgress i').style.width=n/GUIDE_TOTAL*100+'%';nav.forEach((b,j)=>b.classList.toggle('is-visited',visited.has(guideIds[j])))}
function showArrival(i){const t=$('#arrivalToast');t.textContent=visited.size===GUIDE_TOTAL?'Expedition complete · '+GUIDE_TOTAL+' / '+GUIDE_TOTAL+' places':'Discovered · '+rooms[i];t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true},2400)}
function recordVisit(i){const id=guideId(i),first=!visited.has(id);visited.add(id);updateVisitProgress();if(first)showArrival(id)}
function highlight(i){nav.forEach((b,j)=>{const active=guideIds[j]===guideId(i);b.classList.toggle('active',active);b.setAttribute('aria-current',String(active))})}
$('#directWork').onclick=()=>{go(8,true);select(8)};
function select(i){current=i;recordVisit(i);highlight(i);$('#panelName').textContent=rooms[i].toUpperCase()+' / '+String(guideIds.indexOf(guideId(i))+1).padStart(2,'0');$$('#panelBody>section').forEach((s,j)=>s.hidden=i!==j);if(i!==0||reader)openPanel();else closePanel();}
function openPanel(){$('#ridePrompt').hidden=true;$('#panel').hidden=false;$('#intro').hidden=true;$('#panelBody').scrollTop=0;request()}
function closePanel(){if(reader)return;$('#panel').hidden=true;$('#intro').hidden=false;request()}
// Safe routes via central roads. Building collision checks apply to free movement.
const PLAYER_RADIUS=.22,terrainCost=new Map();
function blocked(x,z,pad=PLAYER_RADIUS){return Math.hypot(x,z)>WALK_RADIUS-pad||obstacles.some(s=>Math.abs(x-s.x)<s.w/2+pad&&Math.abs(z-s.z)<s.d/2+pad)}
function clearSegment(x,z,X,Z,pad=PLAYER_RADIUS){const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/.10));for(let i=1;i<=n;i++)if(blocked(x+(X-x)*i/n,z+(Z-z)*i/n,pad))return false;return true}
function findPath(sx,sz,ex,ez){if(blocked(ex,ez))return [];if(Math.hypot(ex-sx,ez-sz)<1.2&&clearSegment(sx,sz,ex,ez))return [[ex,ez]];
 const step=.4,N=135,offset=26.8,ix=x=>clamp(Math.round((x+offset)/step),0,N-1),pos=i=>i*step-offset,key=(x,z)=>z*N+x;
 function nearest(x,z){let best=-1,d=Infinity;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){let X=ix(x)+i,Z=ix(z)+j;if(X<0||Z<0||X>=N||Z>=N)continue;let xx=pos(X),zz=pos(Z),dd=Math.hypot(xx-x,zz-z);if(dd<d&&!blocked(xx,zz)&&clearSegment(x,z,xx,zz)){best=key(X,Z);d=dd}}return best}
 const a=nearest(sx,sz),b=nearest(ex,ez);if(a<0||b<0)return [];const open=[a],g=new Map([[a,0]]),prev=new Map(),closed=new Set(),roadCost=terrainCost;const heuristic=k=>Math.abs(k%N-b%N)+Math.abs(Math.floor(k/N)-Math.floor(b/N));let found=false;
 while(open.length){let at=0;for(let i=1;i<open.length;i++)if(g.get(open[i])+heuristic(open[i])<g.get(open[at])+heuristic(open[at]))at=i;let k=open.splice(at,1)[0];if(k===b){found=true;break}if(closed.has(k))continue;closed.add(k);let x=k%N,z=Math.floor(k/N);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let X=x+dx,Z=z+dz;if(X<0||Z<0||X>=N||Z>=N)continue;let n=key(X,Z);if(closed.has(n)||!clearSegment(pos(x),pos(z),pos(X),pos(Z),PLAYER_RADIUS+.035))continue;let cost=roadCost.get(n);if(cost===undefined){cost=roadDistance(pos(X),pos(Z))<=.05?1:3.2;roadCost.set(n,cost)}let ng=g.get(k)+cost;if(ng<(g.get(n)??Infinity)){g.set(n,ng);prev.set(n,k);open.push(n)}}}
 if(!found)return [];let path=[];for(let k=b;;k=prev.get(k)){path.push([pos(k%N),pos(Math.floor(k/N))]);if(k===a)break}path.reverse();path.push([ex,ez]);const out=[];let x=sx,z=sz;while(path.length){let last=0;for(let i=1;i<path.length;i++){if(clearSegment(x,z,...path[i])&&Math.hypot(path[i][0]-x,path[i][1]-z)<1.7)last=i;else break}let p=path[last];if(!clearSegment(x,z,...p))return [];out.push(p);[x,z]=p;path.splice(0,last+1)}return out}
function enableFollow(){if(!following){following=true;zoom=1.45}}
function arrive(i,immediate=false){destination=-1;target=null;route=[];current=i;recordVisit(i);highlight(i);closePanel();request()}
function go(i,immediate=false){coastCamera=null;i=clamp(i,0,rooms.length-1);started=true;$('#ridePrompt').hidden=true;if(reader){select(i);$('#panelBody').children[i].scrollIntoView({block:'start',behavior:motionOff?'instant':'smooth'});return}closePanel();keys.clear();enableFollow();destination=i;const [x,z]=doors[i];if(motionOff||immediate){if(!blocked(x,z)){player.x=x;player.z=z;arrive(i,true)}request();return}route=findPath(player.x,player.z,x,z);if(!route.length){destination=-1;target=null;const t=$('#arrivalToast');t.textContent='No clear route. Try another destination.';t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2300);request();return}target=route.shift();request()}
function walk(dx,dz,dt){const l=Math.hypot(dx,dz);if(!l)return false;let x=player.x+dx/l*dt,z=player.z+dz/l*dt;let moved=false;if(clearSegment(player.x,player.z,x,z)){player.x=x;player.z=z;moved=true}else{if(clearSegment(player.x,player.z,x,player.z)&&Math.abs(x-player.x)>1e-6){player.x=x;moved=true}if(clearSegment(player.x,player.z,player.x,z)&&Math.abs(z-player.z)>1e-6){player.z=z;moved=true}}if(moved){player.a=Math.atan2(dx,dz);player.step+=dt*8}return moved}
function request(){dirty=true;if(!raf&&!document.hidden&&!reader&&!document.body.classList.contains('app-open'))raf=requestAnimationFrame(tick)}
let lastPaint=0,windPhase=.42;function tick(now){raf=0;if(document.hidden||reader||document.body.classList.contains('app-open'))return;let dt=last?Math.min(.10,(now-last)/1000):.016;last=now;if(!motionOff){windPhase=(windPhase+dt*.75)%(Math.PI*2);neighbourhoodStep(dt)}const oldX=player.x,oldZ=player.z;let moving=false;if(keys.size){coastCamera=null;target=null;route=[];destination=-1;let a=0,b=0;if(keys.has('w')||keys.has('arrowup'))b--;if(keys.has('s')||keys.has('arrowdown'))b++;if(keys.has('a')||keys.has('arrowleft'))a--;if(keys.has('d')||keys.has('arrowright'))a++;enableFollow();started=true;moving=walk(a*Math.cos(angle)+b*Math.sin(angle),-a*Math.sin(angle)+b*Math.cos(angle),dt*5);}else if(target){const dx=target[0]-player.x,dz=target[1]-player.z,l=Math.hypot(dx,dz);const travel=Math.min(l,dt*7.2);if(l<.045||travel>=l){if(clearSegment(player.x,player.z,...target)){player.x=target[0];player.z=target[1];target=route.shift()||null;moving=true;if(!target&&destination>=0)arrive(destination)}else{target=null;route=[];destination=-1;}}else{let x=player.x+dx/l*travel,z=player.z+dz/l*travel;if(clearSegment(player.x,player.z,x,z)){player.x=x;player.z=z;player.a=Math.atan2(dx,dz);player.step+=dt*24;moving=true}else{target=null;route=[];destination=-1}}}{
 const walked=Math.hypot(player.x-oldX,player.z-oldZ);
 phase22+=Math.min(.36,walked)*4.1;
 stride22=motionOff?0:stride22+((walked>.0001?1:0)-stride22)*(1-Math.exp(-dt*18));
 }if(coastCamera){
  let [A,E]=coastCamera,da=Math.atan2(Math.sin(A-angle),Math.cos(A-angle)),k=motionOff?1:1-Math.exp(-dt*5);
  angle+=da*k;elevation+=(E-elevation)*k;zoom+=(1.95-zoom)*k;moving=true;
  if(motionOff||Math.abs(da)+Math.abs(E-elevation)+Math.abs(1.95-zoom)<.006)coastCamera=null
 }if(following){goalCam={x:player.x,z:player.z}}else goalCam={x:0,z:0};const delta=Math.hypot(goalCam.x-camera.x,goalCam.z-camera.z);if(delta>.01){const k=motionOff?1:Math.min(1,dt*9);camera.x+=(goalCam.x-camera.x)*k;camera.z+=(goalCam.z-camera.z)*k;moving=true}const active=!!(moving||target||keys.size||drag);if(renderResolution(active))dirty=true;const live=!motionOff&&!!(gl||ctx);if((dirty||moving||target||live&&now-lastPaint>=(gl?32:84))&&(gl||!lastPaint||now-lastPaint>=42||!moving)){draw();lastPaint=now;dirty=false}if(live||moving||target||keys.size)raf=requestAnimationFrame(tick);else last=0}
function tapWalk(e){
 if(!drag||drag.moved||reader||!view.scale||e.button!==0)return;
 const rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;
 const {ox,oy,scale,se,ce,ca,sa}=view,u=(px-ox)/scale,v=(py-oy)/scale;
 if(following){
   const [cx,cy]=project([player.x,earth(player.x,player.z)+.87,player.z]);
   if(Math.abs(px-cx)<Math.max(14,scale*.387)&&Math.abs(py-cy)<Math.max(18,scale*.8)){
    coastCamera=null;zoom=zoom>2.8?1.45:4.65;request();return
   }
 }
 let chosen='';
 for(const [key,[X,Z]] of Object.entries(excursions)){
  const point=project([X,earth(X,Z)+.34,Z]);
  if(Math.hypot(point[0]-px,point[1]-py)<Math.max(16,scale*2.35))chosen=key;
 }
 const q=se*se-4*ce*CURVE*(ce*CURVE*u*u-v);if(q<0&&!chosen)return;
 const along=(Math.sqrt(Math.max(q,0))-se)/(2*ce*CURVE);
 let x=ca*u+sa*along,z=-sa*u+ca*along;
 for(const [key,[X,Z]] of Object.entries(excursions))if(chosen?chosen===key:Math.hypot(X-x,Z-z)<3.55){x=X;z=Z;chosen=key;break}
 if(Math.hypot(x,z)>WALK_RADIUS+.5)return;
 if(blocked(x,z)){
  let point;
  for(let r=.35;r<3.6&&!point;r+=.35)for(let j=0;j<20;j++){
   let X=x+r*Math.cos(j*tau21/20),Z=z+r*Math.sin(j*tau21/20);
   if(!blocked(X,Z,.27)){point=[X,Z];break}
  }
  if(!point)return;[x,z]=point;
 }
 const walkPath=findPath(player.x,player.z,x,z);
 if(!walkPath.length)return;
 closePanel();started=true;keys.clear();enableFollow();destination=-1;
 if(chosen){const pose={bazaar:[1.45,.69],ghat:[-1.32,.61],ridge:[.1,.6],jetty:[.36,.61]}[chosen];coastCamera=pose;sunset21=false}
 else coastCamera=null;
 if(motionOff){player.x=x;player.z=z;route=[];target=null}
 else{route=walkPath;target=route.shift()}
 request();
}
canvas.addEventListener('pointerup',tapWalk);

let coastCamera=null,drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5)return;coastCamera=null;drag.moved=true;angle+=(e.clientX-drag.x)*.008;elevation=clamp(elevation+(e.clientY-drag.y)*.004,.32,1.2);drag.x=e.clientX;drag.y=e.clientY;request()});for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>{drag=null;request()});canvas.addEventListener('wheel',e=>{e.preventDefault();coastCamera=null;zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.67,following?5:2.1);request()},{passive:false});
const keyset=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,dialog,iframe,[contenteditable]')||reader||document.body.classList.contains('app-open'))return;let k=e.key.toLowerCase();if(keyset.includes(k)){e.preventDefault();keys.add(k);closePanel();request()}if(k==='e'&&!e.repeat){if(smallStop()){greet20();return}let best=0,dist=Infinity;doors.forEach((p,i)=>{let d=Math.hypot(player.x-p[0],player.z-p[1]);if(d<dist){best=i;dist=d}});if(dist<2.6)select(best);}});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());$$('[data-move]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.move);closePanel();request()};for(const e of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(e,()=>keys.delete(b.dataset.move))});
$('#reset').onclick=()=>{coastCamera=null;following=false;angle=.63;elevation=.52;zoom=1;request()};$('#start').onclick=()=>go(1);$('#closePanel').onclick=closePanel;$('#homeButton').onclick=()=>go(0);$$('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));$('#theme').onclick=()=>{theme=theme==='day'?'night':'day';document.body.dataset.theme=theme;store.set('theme',theme);request()};document.body.dataset.theme=theme;document.body.classList.toggle('motion-off',motionOff);reduced.addEventListener('change',e=>{motionOff=e.matches;document.body.classList.toggle('motion-off',motionOff);if(motionOff&&destination>=0)go(destination);request()});$('#reader').onclick=()=>{reader=!reader;document.body.classList.toggle('reader',reader);$('#reader').textContent=reader?'3D world':'Reader';if(reader){target=null;route=[];destination=-1;openPanel();keys.clear();if(raf)cancelAnimationFrame(raf);raf=0}else{select(current);resize()}};
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;keys.clear()}else request()});new MutationObserver(()=>{if(!document.body.classList.contains('app-open'))request();else{keys.clear();if(raf)cancelAnimationFrame(raf);raf=0}}).observe(document.body,{attributes:true,attributeFilter:['class']});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;if(!reader)$('#reader').click();});select(0);if(!gl&&!ctx){$('#reader').click()}resize();

const apps=[{name:'Relay',path:'projects/relay.html',text:'A REST-backed issue board. SQLite persists issues, and Server-Sent Events broadcast current snapshots to connected browser tabs. Static mode uses browser storage; no authentication is included in the local development server.',stack:['Python','SQLite','REST','SSE']},{name:'Pulse',path:'projects/pulse.html',text:'A monitoring console that measures server-side processing times, calculates p95 latency and records error events. Static mode measures local browser workloads rather than pretending to monitor a remote service.',stack:['Python','Canvas','SSE','Percentiles']},{name:'Atlas',path:'projects/atlas.html',text:'Editable weighted grid with A*, Dijkstra and BFS. A binary min-heap prioritizes search candidates; BFS minimizes steps, while A* and Dijkstra account for terrain costs.',stack:['Graph search','Binary heap','Canvas']},{name:'Prism',path:'projects/prism.html',text:'CSV parsing, sorting, filtering and grouping in the browser. Web Workers offload parsing when served over HTTP. File-mode fallback parses locally on the main thread; data is never uploaded.',stack:['Web Workers','CSV','Aggregation']}];

const notes=$('#notes');$$('[data-details]').forEach(btn=>btn.onclick=()=>{const app=apps[+btn.dataset.details];$('#noteTitle').textContent=app.name+'.';$('#noteText').textContent=app.text;$('#noteStack').replaceChildren(...app.stack.map(s=>{const el=document.createElement('span');el.className='note-chip';el.textContent=s;return el}));$('#noteLink').href=app.path;notes.showModal()});
$$('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
const mapData=[['Portfolio layer','Semantic HTML, responsive CSS, a real-time 3D island and interactive destinations connect the four applications.'],['Browser applications','Four standalone interfaces implement issue tracking, telemetry, graph search and CSV exploration.'],['Local API','Python serves REST endpoints and a Server-Sent Events stream for Relay and Pulse. The server is for local development.'],['Data layer','SQLite persists issues in server mode. Browser storage and local file parsing support standalone use.']];
$$('[data-node]').forEach(btn=>btn.onclick=()=>{$$('[data-node]').forEach(n=>{n.classList.toggle('selected',n===btn);n.setAttribute('aria-pressed',String(n===btn))});const [title,desc]=mapData[+btn.dataset.node],b=document.createElement('b'),p=document.createElement('p');b.textContent=title;p.textContent=desc;$('#nodeInfo').replaceChildren(b,p)});

const terminal=$('#terminalOutput'),input=$('#terminalInput');terminal.textContent='AKS / shell 18.0\nType help to discover commands.';let history=[],historyIndex=0;function log(str){terminal.append(document.createTextNode('\n'+str));terminal.scrollTop=terminal.scrollHeight;}
const replies={help:'help | about | stack | projects | open <name> | go <room> | theme | clear',about:'Ashish Kumar Singh — independent learning, college coursework not completed.',stack:'HTML · CSS · JavaScript · Python · SQLite · Canvas · Web Workers · WebGL',projects:apps.map(a=>a.name+' — '+a.path).join('\n')};
$('#terminalForm').onsubmit=e=>{e.preventDefault();const cmd=input.value.trim().toLowerCase();if(!cmd)return;history.push(cmd);historyIndex=history.length;input.value='';log('$ '+cmd);if(cmd==='clear'){terminal.textContent='';return}if(replies[cmd])log(replies[cmd]);else if(cmd==='theme')$('#theme').click();else if(cmd.startsWith('open ')){const app=apps.find(a=>a.name.toLowerCase()===cmd.slice(5));if(app)window.openPortfolioApp(app.path);else log('Unknown application. Type projects.')}else if(cmd.startsWith('go ')){const dest=cmd.slice(3),idx=sectionRooms[dest]??rooms.findIndex(r=>r.toLowerCase()===dest);if(idx>=0)go(idx);else log('Unknown room.')}else log('Unknown command. Type help.');};input.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();historyIndex=clamp(historyIndex+(e.key==='ArrowUp'?-1:1),0,history.length);input.value=history[historyIndex]||''}});$('#clearTerminal').onclick=()=>terminal.textContent='';
// Contact cards use only supplied, validated personal links.
const contactFields={github:$('#contactGithub'),linkedin:$('#contactLinkedin'),email:$('#contactEmail')};
let contactValues={...CONTACT};try{const saved=JSON.parse(store.get('contact')||'{}');for(const key of Object.keys(contactFields))if(typeof saved[key]==='string')contactValues[key]=saved[key]}catch{}
function contactHref(key,value){if(!value)return '';if(key==='email')return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)?'mailto:'+value:'';try{const u=new URL(value);const host=key==='github'?'github.com':'linkedin.com';return u.protocol==='https:'&&(u.hostname===host||u.hostname==='www.'+host)&&u.pathname.length>1?u.href:''}catch{return ''}}
function refreshContacts(){const list=$('#personalLinks');list.replaceChildren();for(const key of Object.keys(contactFields)){const href=contactHref(key,contactValues[key]);document.querySelector('[data-contact-status="'+key+'"]').textContent=href?(key==='email'?'SEND EMAIL ↗':'OPEN PROFILE ↗'):'ADD LINK ↗';if(href){const a=document.createElement('a');a.textContent=key==='email'?'Email':key==='github'?'GitHub':'LinkedIn';a.className='project-link';a.href=href;if(key!=='email'){a.target='_blank';a.rel='noopener noreferrer'}list.append(a)}}}
function openContact(key){for(const k of Object.keys(contactFields))contactFields[k].value=contactValues[k]||'';$('#contactNotice').textContent='';refreshContacts();$('#contactDialog').showModal();if(key)contactFields[key].focus()}
$('#contactOpen').onclick=()=>openContact();$$('[data-contact]').forEach(card=>card.onclick=()=>{const key=card.dataset.contact,href=contactHref(key,contactValues[key]);if(!href){openContact(key);return}if(key==='email')location.href=href;else window.open(href,'_blank','noopener,noreferrer')});
$('#contactConfig').onsubmit=e=>{e.preventDefault();const next={};for(const key of Object.keys(contactFields)){const value=contactFields[key].value.trim();if(value&&!contactHref(key,value)){$('#contactNotice').textContent='Enter a valid '+key+' profile URL or email address.';contactFields[key].focus();return}next[key]=value}contactValues=next;store.set('contact',JSON.stringify(next));refreshContacts();$('#contactDialog').close()};refreshContacts();

await boot.step(90,'Opening the expedition','Rendering the entire island before entry');
if(gl||ctx){draw();if(gl)gl.finish();await boot.finish(scenery.length,renderName);}else{await boot.finish(0,'Reader mode');}
})().catch(error=>{console.error(error);window.fieldnotesBoot.fail(error);});