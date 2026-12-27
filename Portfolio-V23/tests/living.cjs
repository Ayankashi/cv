// Run from any folder using Node. Evaluate the packaged geometry and navigation directly.
const fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../world.js'),'utf8');
const window={fieldnotesBoot:{step(){}}},document={querySelector:()=>({})},matchMedia=()=>({matches:true});
function check(){
 const assert=require('node:assert/strict');
 let routes=0;
 for(const [x,z] of Object.values(excursions)){
 assert(!blocked(x,z));assert(findPath(-4.3,7.4,x,z).length);assert(findPath(x,z,...doors[0]).length);
 }
 for(const a of doors)for(const b of doors)if(a!==b){
  let last=a;const steps=findPath(...a,...b);assert(steps.length);
  for(const next of steps){assert(clearSegment(...last,...next));last=next}
  routes++;
 }
 for(let i=0;i<600;i++){
  const p=travelPose(lapLength*i/600,false);
  for(const b of obstacles)if(!traffic.includes(b))assert(Math.abs(p.x-b.x)>=(p.w+b.w)/2||Math.abs(p.z-b.z)>=(p.d+b.d)/2);
  for(const [x,z] of doors)assert(Math.abs(p.x-x)>=p.w/2+PLAYER_RADIUS||Math.abs(p.z-z)>=p.d/2+PLAYER_RADIUS);
 }
 console.log(routes,'routes and 600 road samples passed');
let N=0;
for(let phase=0;phase<6;phase++){
 for(let j=0;j<9;j++){
 let i=(j+phase+1)%9;
 [player.x,player.z]=doors[j];
 route=findPath(player.x,player.z,...doors[i]);assert(route.length,[i,j]);target=route.shift();
 for(let k=0;k<500&&target;k++){
  neighbourhoodStep(.05);
  const l=Math.hypot(target[0]-player.x,target[1]-player.z),u=Math.min(1,.36/(l||.01));
  let x=player.x+u*(target[0]-player.x),z=player.z+u*(target[1]-player.z);
  assert(clearSegment(player.x,player.z,x,z),[i,j,k,phase]);player.x=x;player.z=z;
  if(u===1)target=route.shift();
 }
 assert(!target);N++;
 }}
console.log('walks',N)
}
eval(code.slice(0,code.indexOf('function maskCanvas'))+code.slice(code.indexOf('const PLAYER_RADIUS'),code.indexOf('function enableFollow'))+'('+check.toString()+')();})();');
