// the sports hall around the rink; bigger stadium levels get more stands
const ADS=['NORDIC SPORT','POLAR ENERGY','KVIK BANK','HALLA WATER','FJORD AIR','BLADE & CO','LUMO','TEAM MARKET'];
// rows of seats on each side: [far, near, left end, right end]
const STANDS=[[2,0,0,0],[4,3,0,0],[6,4,4,4],[9,6,6,6],[12,8,9,9]];
let arena=null,board=null,boardText='';

function disposeAll(root){
 root.traverse(o=>{
  if(o.geometry&&!o.isSprite)o.geometry.dispose();
  for(const m of[].concat(o.material||[])){if(m.map)m.map.dispose();m.dispose();}
 });
}
function rinkTexture(club){
 return texture(W*2,H*2,g=>{
  g.scale(2,2);
  g.beginPath();outline().forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle='#2b73b5';g.fill();
  g.save();g.clip();
  // club name painted on the floor
  g.fillStyle='#ffffff30';g.font='800 46px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(club.toUpperCase(),W*.3,GY);g.fillText('FLOORBALL LEAGUE',W*.7,GY);
  g.restore();
  g.strokeStyle='#fff';g.lineWidth=3;
  g.beginPath();g.moveTo(W/2,M);g.lineTo(W/2,H-M);g.stroke();
  g.beginPath();g.arc(W/2,GY,66,0,7);g.stroke();
  for(let t=0;t<2;t++){
   const d=t?-1:1,x=GX[t];
   g.strokeRect(Math.min(x-d*12,x+d*100),GY-105,112,210);   // goal area
   g.strokeRect(Math.min(x,x+d*32),GY-66,32,132);           // goalkeeper area
  }
  // face-off dots
  g.fillStyle='#fff';
  for(const x of[GX[0],W/2,GX[1]])for(const y of[M+38,H-M-38]){g.beginPath();g.arc(x,y,5,0,7);g.fill();}
  g.beginPath();g.arc(W/2,GY,5,0,7);g.fill();
 });
}
function adTexture(i){
 const colours=[['#ffffff','#123a6b'],['#ffffff','#b5221b'],['#10233f','#ffd21f'],['#ffffff','#14633a']][i%4];
 return texture(256,48,g=>{
  g.fillStyle=colours[0];g.fillRect(0,0,256,48);g.fillStyle=colours[1];
  g.font='800 26px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ADS[i%ADS.length],128,25,236);
 });
}
function boardsAndGoals(root){
 const pts=outline(),white=paint(0xf4f6f8),rail=paint(0x1b2a3d);
 const ads=ADS.map((_,i)=>new THREE.MeshLambertMaterial({map:adTexture(i)}));
 pts.forEach((a,i)=>{
  const b=pts[(i+1)%pts.length],[x1,z1]=to3(...a),[x2,z2]=to3(...b),len=Math.hypot(x2-x1,z2-z1),angle=-Math.atan2(z2-z1,x2-x1);
  // long straight boards are split into panels, each with its own advert
  const n=Math.max(1,Math.round(len/4.5));
  for(let k=0;k<n;k++){
   const f=(k+.5)/n,x=x1+(x2-x1)*f,z=z1+(z2-z1)*f;
   const face=len>3?ads[(i+k)%ads.length]:white;
   // both faces of a panel can be seen, depending on the side of the rink
   const panel=add(root,new THREE.BoxGeometry(len/n+.04,.75,.16),[white,white,white,white,face,face],x,.4,z);panel.rotation.y=angle;
   const top=add(root,new THREE.BoxGeometry(len/n+.1,.1,.24),rail,x,.83,z);top.rotation.y=angle;
  }
 });
 const red=paint(0xe5342b),net=new THREE.MeshBasicMaterial({color:0xdfe8f0,wireframe:true,transparent:true,opacity:.35});
 for(let t=0;t<2;t++){
  const[x]=to3(GX[t],GY),back=x+(t?1:-1)*GD/U,half=GW/U,tall=2.4;
  for(const z of[-half,half]){
   add(root,new THREE.CylinderGeometry(.11,.11,tall,8),red,x,tall/2,z);
   add(root,new THREE.CylinderGeometry(.08,.08,tall,8),red,back,tall/2,z);
   add(root,new THREE.BoxGeometry(GD/U,.12,.12),red,(x+back)/2,tall,z);
  }
  add(root,new THREE.BoxGeometry(.18,.18,half*2),red,x,tall,0);
  add(root,new THREE.BoxGeometry(GD/U,tall,half*2,3,8,14),net,(x+back)/2,tall/2,0).castShadow=false;
 }
}
function stands(root,level){
 const rows=STANDS[level-1],concrete=paint(0x6b7787),seat=[paint(0x1f4f8f),paint(0xc99a10)],rail=paint(0xd7dde5);
 const sides=[[0,-18,56,true,-1],[0,18,56,true,1],[-30,0,30,false,-1],[30,0,30,false,1]],people=[];
 sides.forEach(([x,z,length,alongX,out],s)=>{
  const n=rows[s];if(!n)return;
  for(let row=0;row<n;row++){
   const px=alongX?x:x+out*row*1.4,pz=alongX?z+out*row*1.4:z,y=.5+row*.75;
   add(root,new THREE.BoxGeometry(alongX?length:1.4,y,alongX?1.4:length),concrete,px,y/2,pz).castShadow=false;
   add(root,new THREE.BoxGeometry(alongX?length:.5,.22,alongX?.5:length),seat[row%6<3?0:1],px,y+.11,pz).castShadow=false;
   for(let d=-length/2+.7;d<length/2-.5;d+=1){
    // gaps for the stairways, and a few empty seats
    if(Math.abs((d+length/2)%13-6.5)<.8||Math.random()<.18)continue;
    people.push([alongX?px+d:px,y,alongX?pz:pz+d]);
   }
  }
  // railing in front of the first row
  add(root,new THREE.BoxGeometry(alongX?length:.1,.1,alongX?.1:length),rail,alongX?x:x-out*.9,1.2,alongX?z-out*.9:z);
 });
 // one draw call for all shirts and one for all heads
 const colours=[0xffc400,0xffc400,0xe5342b,0xe6ebf2,0x3f7fc1,0x2e3744,0x3c8c5a].map(c=>new THREE.Color(c));
 const bodies=new THREE.InstancedMesh(new THREE.BoxGeometry(.6,.75,.45),paint(0xffffff),people.length);
 const heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.27,6,5),paint(0xd9a98a),people.length);
 const m=new THREE.Matrix4();
 people.forEach(([x,y,z],i)=>{
  m.setPosition(x,y+.55,z);bodies.setMatrixAt(i,m);bodies.setColorAt(i,pick(colours));
  m.setPosition(x,y+1.15,z);heads.setMatrixAt(i,m);
 });
 root.add(bodies,heads);
}
function hall(root,level){
 const rows=STANDS[level-1],wall=paint(level>3?0x2b3648:0x8d8578),glow=new THREE.MeshBasicMaterial({color:0xfff6d8});
 const back=18+rows[0]*1.4+1.5,end=30+Math.max(rows[2],3)*1.4+2.5;
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,140),paint(level>2?0x3a2f36:0x9a7748));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.05;ground.receiveShadow=true;root.add(ground);
 add(root,new THREE.BoxGeometry(end*2,16,.6),wall,0,8,-back).castShadow=false;
 for(const x of[-end,end]){
  // end walls stay low so that they never hide the play
  add(root,new THREE.BoxGeometry(.6,9,back+20),wall,x,4.5,(20-back)/2).castShadow=false;
 }
 // windows or floodlights high on the far wall, and pillars up to the roof
 for(let x=-end+5;x<end-3;x+=8){
  add(root,new THREE.BoxGeometry(3.4,1.1,.2),glow,x,rows[0]*.75+4,-back+.4).castShadow=false;
  add(root,new THREE.BoxGeometry(.5,16,.5),paint(0x39465a),x+4,8,-back+.5).castShadow=false;
 }
 // team benches with substitutes, and the officials' table
 const wood=paint(0x8a5a2b),skin=paint(0xd9a98a);
 for(const[x,c]of[[-9,0xffc400],[9,0xe5342b]]){
  add(root,new THREE.BoxGeometry(9,.45,.9),wood,x,.55,-16);
  const shirt=paint(c);
  for(let i=0;i<6;i++){
   add(root,new THREE.CylinderGeometry(.36,.3,.9,8),shirt,x-3.7+i*1.45,1.2,-16);
   add(root,new THREE.SphereGeometry(.28,10,8),skin,x-3.7+i*1.45,1.93,-16);
  }
 }
 add(root,new THREE.BoxGeometry(4,1,1),paint(0xe8ecf1),0,.5,-16);
 for(const x of[-1.2,1.2]){add(root,new THREE.SphereGeometry(.3,10,8),skin,x,1.75,-16.7);add(root,new THREE.BoxGeometry(.7,.8,.4),paint(0x222a35),x,1.15,-16.7);}
}
// a scoreboard on the wall behind each goal
function scoreboard(root,level){
 const end=30+Math.max(STANDS[level-1][2],3)*1.4+2;
 const map=texture(512,192,()=>{});boardText='';
 board={map,ctx:map.image.getContext('2d')};
 const face=new THREE.MeshBasicMaterial({map});
 for(const t of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(10,3.75),face);m.position.set(t*(end-.4),Math.max(6,STANDS[level-1][2]*.75+3.5),0);m.rotation.y=-t*Math.PI/2;root.add(m);}
}
function updateScoreboard(){
 if(!board)return;
 const s=Math.ceil(time),text=`${score[0]} - ${score[1]}|${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
 if(text===boardText)return;
 boardText=text;const g=board.ctx,[goals,left]=text.split('|');
 g.fillStyle='#05080d';g.fillRect(0,0,512,192);g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#ffc400';g.font='800 92px monospace';g.fillText(goals,256,72);
 g.fillStyle='#ff5a4d';g.font='700 46px monospace';g.fillText(left,256,152);
 g.fillStyle='#fff';g.font='700 24px system-ui,sans-serif';g.fillText(names[0],90,152,160);g.fillText(names[1],422,152,160);
 board.map.needsUpdate=true;
}
function buildArena(scene,level,club){
 if(arena){scene.remove(arena);disposeAll(arena);}
 arena=new THREE.Group();scene.add(arena);
 hall(arena,level);
 const rink=new THREE.Mesh(new THREE.PlaneGeometry(W/U,H/U),new THREE.MeshLambertMaterial({map:rinkTexture(club),transparent:true}));
 rink.rotation.x=-Math.PI/2;rink.receiveShadow=true;arena.add(rink);
 boardsAndGoals(arena);stands(arena,level);scoreboard(arena,level);
}
