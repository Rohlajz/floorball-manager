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
function rinkTexture(club,floor='#2b73b5'){
 return texture(W*2,H*2,g=>{
  g.scale(2,2);
  g.beginPath();outline().forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=floor;g.fill();
  g.save();g.clip();
  // club name painted on the floor
  g.fillStyle='#ffffff30';g.font='800 46px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(club.toUpperCase(),W*.27,GY,370);g.fillText('FLOORBALL LEAGUE',W*.73,GY,370);
  g.restore();
  g.strokeStyle='#fff';g.lineWidth=3;
  g.beginPath();g.moveTo(W/2,M);g.lineTo(W/2,H-M);g.stroke();
  g.beginPath();g.arc(W/2,GY,66,0,7);g.stroke();
  for(let t=0;t<2;t++){
   const d=t?-1:1,x=GX[t];
   g.strokeRect(Math.min(x-d*16,x+d*81),GY-61,97,122);   // goal area, 4 by 5 m
   g.strokeRect(Math.min(x,x+d*24),GY-30,24,60);          // goalkeeper area, 1 by 2.5 m
  }
  // face-off dots
  g.fillStyle='#fff';
  for(const x of[GX[0],W/2,GX[1]])for(const y of[M+CORNER,H-M-CORNER]){g.beginPath();g.arc(x,y,5,0,7);g.fill();}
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
   const panel=add(root,new THREE.BoxGeometry(len/n+.04,.55,.14),[white,white,white,white,face,face],x,.3,z);panel.rotation.y=angle;
   const top=add(root,new THREE.BoxGeometry(len/n+.1,.08,.2),rail,x,.6,z);top.rotation.y=angle;
  }
 });
 for(let t=0;t<2;t++)goalCage(root,t);
}
// a floorball goal: red steel tube, deeper at the floor than at the crossbar, with a netting all round
function goalCage(root,t){
 const[x]=to3(GX[t],GY),away=t?1:-1,half=GW/U,tall=1.4,low=GD/U,high=low*.62,tube=.05;
 const red=new THREE.MeshStandardMaterial({color:0xd8221c,roughness:.35,metalness:.35});
 const at=(back,y,z)=>new THREE.Vector3(x+away*back,y,z);
 const bar=(a,b,r=tube)=>{
  const d=b.clone().sub(a),m=add(root,new THREE.CylinderGeometry(r,r,d.length(),10),red,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  for(const p of[a,b])add(root,new THREE.SphereGeometry(r,8,6),red,p.x,p.y,p.z);
 };
 // the back of the cage, seen from the side: out along the top, then bulging down to the floor
 const side=[[0,tall],[high,tall],[low*.93,tall*.82],[low,tall*.55],[low,.06]];
 for(const z of[-half,half]){
  bar(at(0,0,z),at(0,tall,z),tube*1.3);
  for(let i=1;i<side.length;i++)bar(at(...side[i-1],z),at(...side[i],z),tube*.75);
  bar(at(low,.06,z),at(0,.06,z),tube*.75);
 }
 bar(at(0,tall,-half),at(0,tall,half),tube*1.3);
 for(const[back,y]of[[high,tall],[low,.06]])bar(at(back,y,-half),at(back,y,half),tube*.75);
 // netting: square mesh drawn once and laid over the back, the roof and the two sides
 const mesh=(w,h)=>{
  const map=texture(64,64,g=>{g.strokeStyle='#f4f7fb';g.lineWidth=5;g.strokeRect(0,0,64,64);});
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(w/.13,h/.13);
  return new THREE.MeshBasicMaterial({map,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false});
 };
 const sheet=(points,uv,mat)=>{
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>[p.x,p.y,p.z]),3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));
  add(root,geo,mat,0,0,0).castShadow=false;
 };
 const quad=(a,b,c,d,w,h)=>sheet([a,b,c,a,c,d],[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]],mesh(w,h));
 for(let i=1;i<side.length;i++){
  const a=side[i-1],b=side[i];
  quad(at(...a,-half),at(...a,half),at(...b,half),at(...b,-half),half*2,Math.hypot(b[0]-a[0],b[1]-a[1]));
 }
 for(const z of[-half,half]){
  const shape=[[0,.06],...side],points=[],uv=[];
  for(let i=1;i<shape.length-1;i++)for(const p of[shape[0],shape[i],shape[i+1]]){points.push(at(...p,z));uv.push([p[0]/low,p[1]/tall]);}
  sheet(points,uv,mesh(low,tall));
 }
 // the loose inner net that stops the ball dead
 quad(at(high,tall,-half*.96),at(high,tall,half*.96),at(low*.55,tall*.3,half*.96),at(low*.55,tall*.3,-half*.96),half*2,tall*.75);
}
// how many came to this match
let gate=0;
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
 const share=Math.min(1,gate/(people.length||1));
 const spots=people.sort(()=>Math.random()-.5).slice(0,Math.round(people.length*share)).map(([x,y,z])=>({x,y,z,yaw:Math.abs(x)>24?(x>0?Math.PI:0):(z>0?Math.PI/2:-Math.PI/2),stand:false}));
 fans(root,spots,['#ffc400','#e5342b'],1.3);
}
// several shapes drawn as one, so that a whole crowd costs a few draw calls
function joined(parts){
 const position=[],normal=[];
 for(const g of parts){const flat=g.index?g.toNonIndexed():g;position.push(...flat.attributes.position.array);normal.push(...flat.attributes.normal.array);}
 const out=new THREE.BufferGeometry();
 out.setAttribute('position',new THREE.Float32BufferAttribute(position,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
 return out;
}
// one spectator, facing +x, with his hips at the height 0: shirt, skin, hair and trousers
function fanShape(stand){
 const tube=(r0,r1,a,b)=>{
  const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),g=new THREE.CylinderGeometry(r1,r0,d.length(),6);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())));
  g.translate(a[0]+d.x/2,a[1]+d.y/2,a[2]+d.z/2);return g;
 };
 const ball=(r,x,y,z,sx=1,sy=1,sz=1,top=Math.PI)=>{const g=new THREE.SphereGeometry(r,8,6,0,Math.PI*2,0,top);g.scale(sx,sy,sz);g.translate(x,y,z);return g;};
 const shirt=[tube(.13,.17,[0,0,0],[0,.34,0]),ball(.175,0,.34,0,.8,.75,1.2)],skin=[tube(.055,.05,[0,.4,0],[.01,.52,0]),ball(.12,.015,.6,0,.95,1.12,.92)];
 const hair=[ball(.128,0,.615,0,1,1.12,.98,Math.PI*.46)],legs=[ball(.15,0,0,0,.85,.7,1.1)];
 for(const s of[-1,1]){
  const hand=stand?[.07,-.02,s*.24]:[.2,.08,s*.09];
  shirt.push(tube(.065,.052,[0,.36,s*.2],[.02,.16,s*.25]));skin.push(tube(.045,.035,[.02,.16,s*.25],hand),ball(.04,...hand));
  if(stand)legs.push(tube(.09,.06,[0,0,s*.09],[0,-.62,s*.11]),ball(.07,.04,-.63,s*.11,1.5,.7,1));
  else legs.push(tube(.09,.072,[0,0,s*.09],[.3,.02,s*.11]),tube(.07,.052,[.3,.02,s*.11],[.34,-.34,s*.11]),ball(.065,.37,-.35,s*.11,1.5,.7,1));
 }
 return[shirt,skin,hair,legs].map(joined);
}
// the crowd: each with his own build, clothes, skin and hair; many in the club colours
function fans(parent,spots,club,size){
 const tint=list=>list.map(c=>new THREE.Color(c));
 const own=tint(club),other=tint(['#e6ebf2','#3f7fc1','#2e3744','#3c8c5a','#8a2f3c','#6d5b8f','#d0742f','#1b1e24','#9aa4b0']);
 const skins=tint(['#f0c3a4','#e0ac89','#d9a98a','#b97f5c','#8a5b3f']),hairs=tint(['#1d1612','#4a3020','#7a5230','#c9a45c','#8d8f94','#5a2a18']),trousers=tint(['#1f2937','#31445e','#22252b','#5a5348','#3a4f7a']);
 const o=new THREE.Object3D(),one=l=>l[Math.random()*l.length|0];
 for(const stand of[false,true]){
  const list=spots.filter(p=>!!p.stand===stand);if(!list.length)continue;
  const meshes=fanShape(stand).map(g=>new THREE.InstancedMesh(g,paint(0xffffff),list.length));
  list.forEach((p,i)=>{
   const k=size*(.9+Math.random()*.18);
   o.position.set(p.x,p.y+(stand?.64:.2)*size,p.z);o.rotation.set(0,p.yaw+(Math.random()-.5)*.7,0);o.scale.set(k,k*(.95+Math.random()*.1),k);o.updateMatrix();
   meshes.forEach(m=>m.setMatrixAt(i,o.matrix));
   meshes[0].setColorAt(i,Math.random()<.5?one(own):one(other));meshes[1].setColorAt(i,one(skins));meshes[2].setColorAt(i,one(hairs));meshes[3].setColorAt(i,one(trousers));
  });
  meshes.forEach(m=>parent.add(m));
 }
}
// team benches with substitutes, and the officials' table, along the far boards
function benches(root,colours,z){
 const wood=paint(0x8a5a2b),black=paint(0x1c232c);
 const sit=(x,at,shirt,seed)=>{const p=human({pose:'sit',seed:nameHash('bench'+seed),jersey:shirt,sleeve:shirt,shorts:black,socks:shirt,shoes:black}).body;p.scale.setScalar(PLAYER);p.position.set(x,0,at);p.rotation.y=-Math.PI/2;root.add(p);};
 for(const[x,c]of[[-9,colours[0]],[9,colours[1]]]){
  add(root,new THREE.BoxGeometry(9,.45,.9),wood,x,.55,z);
  const shirt=paint(c);
  for(let i=0;i<6;i++)sit(x-3.7+i*1.45,z,shirt,(i+1)*7919+(x<0?0:331));
 }
 add(root,new THREE.BoxGeometry(4,1,1),paint(0xe8ecf1),0,.5,z);
 for(const x of[-1.2,1.2])sit(x,z-.85,paint(0x222a35),x<0?4111:9973);
}
// people on most of the seats of a hall model
// fill as much of the hall as the gate of this match
function seatCrowd(model,share,club){
 const seats=model.children.find(c=>c.isInstancedMesh),m=new THREE.Matrix4(),at=new THREE.Vector3(),q=new THREE.Quaternion(),size=new THREE.Vector3(),spots=[],none=new THREE.Matrix4().makeScale(0,0,0);
 // towards the rink: from behind a goal along it, from the sides across it
 const facing=(x,z)=>Math.abs(x)-20>Math.abs(z)-10?(x>0?Math.PI:0):(z>0?Math.PI/2:-Math.PI/2);
 for(let i=0;i<seats.count;i++){
  seats.getMatrixAt(i,m);m.decompose(at,q,size);
  if(!size.y)continue;
  // tall thin shapes stand for people on their feet: they become real ones
  const stand=size.y>1.5;
  if(stand)seats.setMatrixAt(i,none);
  spots.push({x:at.x,y:at.y-(stand?.25*size.y:0),z:at.z,yaw:facing(at.x,at.z),stand});
 }
 seats.instanceMatrix.needsUpdate=true;
 for(let i=spots.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[spots[i],spots[j]]=[spots[j],spots[i]];}
 fans(model,spots.slice(0,Math.round(spots.length*Math.min(1,share))),club,1);
}
// the home club's hall, the same model as on its team card, sized to the full rink
function homeHall(root,venue,colours){
 const c=G.clubs[venue],facts={...HALL_FACTS[hallName(venue)],match:true};
 const model=buildHall(clubCapacity(venue),hallColours(c.name),facts).children[0];
 model.position.set(0,0,0);model.scale.set(W/U/40,1.2,H/U/20);
 seatCrowd(model,gate/clubCapacity(venue),hallColours(c.name));root.add(model);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,160),paint(0x262b36));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.8;root.add(ground);
 benches(root,colours,-14.5);
 const end=Math.max(29,new THREE.Box3().setFromObject(model).max.x);
 scoreboards(root,end-.6,9.5);
 return facts.model==='dvur'?'#95989c':facts.floor==='wood'?'#c4915a':'#2f6fb3';
}
function hall(root,level,colours){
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
 benches(root,colours,-16);
}
// a scoreboard on the wall behind each goal
function scoreboards(root,x,y){
 const map=texture(512,192,()=>{});boardText='';
 board={map,ctx:map.image.getContext('2d')};
 const face=new THREE.MeshBasicMaterial({map});
 for(const t of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(10,3.75),face);m.position.set(t*x,y,0);m.rotation.y=-t*Math.PI/2;root.add(m);}
}
function updateScoreboard(){
 if(!board)return;
 // the same match clock as at the top of the screen
 const text=`${score[0]} - ${score[1]}|${gameClock()}`;
 if(text===boardText)return;
 boardText=text;const g=board.ctx,[goals,left]=text.split('|');
 g.fillStyle='#05080d';g.fillRect(0,0,512,192);g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#ffc400';g.font='800 92px monospace';g.fillText(goals,256,72);
 g.fillStyle='#ff5a4d';g.font='700 46px monospace';g.fillText(left,256,152);
 g.fillStyle='#fff';g.font='700 24px system-ui,sans-serif';g.fillText(names[0],90,152,160);g.fillText(names[1],422,152,160);
 board.map.needsUpdate=true;
}
// venue: the home club whose hall the match is in; none on neutral ground
function buildArena(scene,level,club,venue,colours){
 if(arena){scene.remove(arena);disposeAll(arena);}
 arena=new THREE.Group();scene.add(arena);
 let floor;
 if(venue===undefined){
  hall(arena,level,colours);stands(arena,level);
  const rows=STANDS[level-1];scoreboards(arena,30+Math.max(rows[2],3)*1.4+1.6,Math.max(6,rows[2]*.75+3.5));
 }else floor=homeHall(arena,venue,colours);
 const rink=new THREE.Mesh(new THREE.PlaneGeometry(W/U,H/U),new THREE.MeshLambertMaterial({map:rinkTexture(club,floor),transparent:true}));
 rink.rotation.x=-Math.PI/2;rink.receiveShadow=true;arena.add(rink);
 boardsAndGoals(arena);
}
