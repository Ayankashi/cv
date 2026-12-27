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

