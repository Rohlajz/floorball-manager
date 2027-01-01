// the sports hall around the rink; bigger stadium levels get more stands
const ADS=['NORDIC SPORT','POLAR ENERGY','KVIK BANK','HALLA WATER','FJORD AIR','BLADE & CO','LUMO','TEAM MARKET'];
// rows of seats on each side: [far, near, left end, right end]
const STANDS=[[2,0,0,0],[4,3,0,0],[6,4,4,4],[9,6,6,6],[12,8,9,9]];
let arena=null,board=null,boardText='';
// floors of the halls built from photos
const PHOTO_FLOORS={dvur:'#95989c',dubina:'#8fc4d8',unyp:'#2673c9',amix:'#2b86d0'};

function disposeAll(root){
 root.traverse(o=>{
  if(o.geometry&&!o.isSprite)o.geometry.dispose();
  for(const m of[].concat(o.material||[])){if(m.map)m.map.dispose();m.dispose();}
  o.skeleton?.dispose();
 });
}
function rinkTexture(floor='#2b73b5',box='#fff',field){
 return texture(W*2,H*2,g=>{
  g.scale(2,2);
  g.beginPath();outline().forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=floor;g.fill();
  g.save();g.clip();
  // the coloured field of the hall's floor
  if(field){g.fillStyle=field;g.fillRect(W*.22,H*.24,W*.56,H*.52);}
  g.restore();
  g.strokeStyle='#fff';g.lineWidth=3;
  g.beginPath();g.moveTo(W/2,M);g.lineTo(W/2,H-M);g.stroke();
  g.beginPath();g.arc(W/2,GY,66,0,7);g.stroke();
  for(let t=0;t<2;t++){
   const d=t?-1:1,x=GX[t];
   g.strokeStyle=box;
   g.strokeRect(Math.min(x-d*16,x+d*81),GY-61,97,122);   // goal area, 4 by 5 m
   g.strokeRect(Math.min(x,x+d*24),GY-30,24,60);          // goalkeeper area, 1 by 2.5 m
   g.strokeStyle='#fff';
  }
  // face-off dots
  g.fillStyle='#fff';
  for(const x of[GX[0],GX[1]])for(const y of[M+CORNER,H-M-CORNER]){g.beginPath();g.arc(x,y,3,0,7);g.fill();}
  g.beginPath();g.arc(W/2,GY,5,0,7);g.fill();
 });
}
function adTexture(i,black){
 const colours=black?['#15171c','#ffffff']:[['#ffffff','#123a6b'],['#ffffff','#b5221b'],['#10233f','#ffd21f'],['#ffffff','#14633a']][i%4];
 return texture(256,48,g=>{
  g.fillStyle=colours[0];g.fillRect(0,0,256,48);g.fillStyle=colours[1];
  g.font='800 26px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ADS[i%ADS.length],128,25,236);
 });
}
function boardsAndGoals(root,black){
 const pts=outline(),white=paint(black?0x15171c:0xf4f6f8),rail=paint(black?0x0b0c0f:0x1b2a3d);
 const ads=ADS.map((_,i)=>new THREE.MeshLambertMaterial({map:adTexture(i,black)}));
 pts.forEach((a,i)=>{
  const b=pts[(i+1)%pts.length],[x1,z1]=to3(...a),[x2,z2]=to3(...b),len=Math.hypot(x2-x1,z2-z1),angle=-Math.atan2(z2-z1,x2-x1);
  // long straight boards are split into panels, each with its own advert
  const n=Math.max(1,Math.round(len/4.5));
  for(let k=0;k<n;k++){
   const f=(k+.5)/n,x=x1+(x2-x1)*f,z=z1+(z2-z1)*f;
   const panel=add(root,new THREE.BoxGeometry(len/n+.04,.55,.14),white,x,.3,z);panel.rotation.y=angle;
   // both faces of a panel can be seen, depending on the side of the rink
   if(len>3)for(const s of[-1,1]){const face=add(root,new THREE.PlaneGeometry(len/n,.55),ads[(i+k)%ads.length],x+Math.sin(angle)*.074*s,.3,z+Math.cos(angle)*.074*s);face.rotation.y=angle+(s<0?Math.PI:0);}
   const top=add(root,new THREE.BoxGeometry(len/n+.1,.08,.2),rail,x,.6,z);top.rotation.y=angle;
  }
 });
 for(let t=0;t<2;t++)goalCage(root,t);
}
// a floorball goal as used in matches: 160 x 115 cm, 65 cm deep on the floor and 40 cm at the top. A red
// tube frame, rounded at the front corners, with straight stays slanting down at the back, black netting,
// and a loose white catching net inside whose foot lies on the floor
function goalCage(root,t){
 const[x]=to3(GX[t],GY),away=t?1:-1,half=GW/U,tall=1.4,low=GD/U,high=low*.62,tube=.034,bend=.14,floor=.04;
 const red=new THREE.MeshStandardMaterial({color:0xc00d12,roughness:.25,metalness:.35}),tab=paint(0xe3242b);
 const at=(back,y,z)=>new THREE.Vector3(x+away*back,y,z);
 // one length of bent tube through these points, those marked being the turn of a bend
 const pipe=(points,r)=>{
  const path=new THREE.CurvePath();let from=points[0][0];
  for(let i=1;i<points.length;i++){
   const[p,turn]=points[i];
   if(turn){const to=points[++i][0];path.add(new THREE.QuadraticBezierCurve3(from,p,to));from=to;}
   else{path.add(new THREE.LineCurve3(from,p));from=p;}
  }
  add(root,new THREE.TubeGeometry(path,90,r,12),red,0,0,0);
 };
 // the posts and the crossbar, bent from one piece
 pipe([[at(0,0,-half)],[at(0,tall-bend,-half)],[at(0,tall,-half),1],[at(0,tall,-half+bend)],[at(0,tall,half-bend)],[at(0,tall,half),1],[at(0,tall-bend,half)],[at(0,0,half)]],tube*1.2);
 // the frame on the floor
 const b=bend*.8;
 pipe([[at(0,floor,-half)],[at(low-b,floor,-half)],[at(low,floor,-half),1],[at(low,floor,-half+b)],[at(low,floor,half-b)],[at(low,floor,half),1],[at(low-b,floor,half)],[at(0,floor,half)]],tube);
 // the bar at the back under the roof, the two running to it from the front, and the slanting stays
 const top=tall-.07,side=half-.035;
 pipe([[at(high,top,-side)],[at(high,top,side)]],tube*.9);
 for(const s of[-1,1]){
  pipe([[at(0,tall-.035,s*(half-.07))],[at(high,top,s*side)]],tube*.85);
  pipe([[at(high,top,s*side)],[at(low-.02,floor,s*(half-.04))]],tube*.9);
  // the little red flags that hold the inner net at the top corners
  const flag=add(root,new THREE.ConeGeometry(.04,.085,3),tab,x+away*.05,tall-.11,s*(half-.11));flag.rotation.x=Math.PI;
 }
 // netting: one square of the mesh with slightly crooked cords, repeated over the cloth
 const cord=(colour,opacity,width)=>{
  const map=texture(64,64,g=>{
   g.strokeStyle=colour;g.lineWidth=width;g.lineCap='round';
   for(const flat of[true,false])for(const edge of[0,64]){
    g.beginPath();
    if(flat){g.moveTo(0,edge);g.bezierCurveTo(20,edge+(edge?-6:6),44,edge+(edge?-6:6),64,edge);}
    else{g.moveTo(edge,0);g.bezierCurveTo(edge+(edge?-5:5),20,edge+(edge?-5:5),44,edge,64);}
    g.stroke();
   }
  });
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
  return new THREE.MeshBasicMaterial({map,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false});
 };
 const black=cord('#07090c',.9,7),white=cord('#f7f8f4',.82,6),cell=.08;
 // a cloth stretched between rows of points
 const cloth=(rows,mat)=>{
  const n=rows[0].length,pos=[],uv=[],along=rows.map(r=>r.reduce((a,p,i)=>(a.push(i?a[i-1]+p.distanceTo(r[i-1]):0),a),[]));
  const down=rows.map(()=>Array(n).fill(0));
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)down[j][i]=down[j-1][i]+rows[j][i].distanceTo(rows[j-1][i]);
  for(let j=1;j<rows.length;j++)for(let i=1;i<n;i++)
   for(const[a,c]of[[j-1,i-1],[j-1,i],[j,i],[j-1,i-1],[j,i],[j,i-1]]){const p=rows[a][c];pos.push(p.x,p.y,p.z);uv.push((along[a][c]-along[a][n-1]/2)/cell,down[a][c]/cell);}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  add(root,geo,mat,0,0,0).castShadow=false;
 };
 // a flat panel between four corners, hanging a little slack
 const panel=(a,b2,c,d,sag)=>{
  const rows=[];
  for(let j=0;j<=6;j++){
   const l=a.clone().lerp(d,j/6),r=b2.clone().lerp(c,j/6),row=[];
   for(let i=0;i<=10;i++){const p=l.clone().lerp(r,i/10);p.x-=away*sag*Math.sin(Math.PI*i/10)*Math.sin(Math.PI*j/6);row.push(p);}
   rows.push(row);
  }
  cloth(rows,black);
 };
 // the back, the roof and the two sides
 panel(at(high,top,-side),at(high,top,side),at(low,floor,half-.04),at(low,floor,-half+.04),.035);
 panel(at(0,tall,-half+.03),at(0,tall,half-.03),at(high,top,side),at(high,top,-side),0);
 for(const s of[-1,1])panel(at(0,tall-.02,s*half),at(high,top,s*side),at(low-.02,floor,s*(half-.02)),at(0,floor,s*half),0);
 // the catching net: down from just behind the bar, and its foot spread forward on the floor
 const inner=half*.9,drop=[];
 // depth and height down the middle of the cloth
 const fall=[[.09,tall-.07],[.17,tall-.2],[.23,tall*.66],[.28,tall*.44],[.32,tall*.24],[.36,.13],[.37,.035],[.27,.022],[.17,.03],[.08,.015]];
 fall.forEach(([back,y],j)=>{
  const k=j/(fall.length-1),row=[];
  for(let i=0;i<=24;i++){
   const u=i/24,wave=Math.sin(i*1.9+j*.7),edge=Math.abs(u-.5)*2;
   row.push(at(back+wave*.022*k+(y>.1?edge*edge*.05*(1-k):0),y<.1?y+Math.max(0,wave)*.02:y,(u*2-1)*inner*(1+(y<.1?.04:0))+Math.sin(j*2.3+i)*.008));
  }
  drop.push(row);
 });
 cloth(drop,white);
 for(const row of[drop[0],drop[drop.length-1]])add(root,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(row),48,.008,5),paint(0xe8ebe6),0,0,0);
}
// how many came to this match
let gate=0;
function stands(root,level){
 const rows=STANDS[level-1],concrete=paint(0x6b7787),seat=[paint(0x1f4f8f),paint(0xc99a10)],rail=paint(0xd7dde5);
 const sides=[[0,-15.6,56,true,-1],[0,15.6,56,true,1],[-28,0,30,false,-1],[28,0,30,false,1]],people=[];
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
 const seats=people.sort(()=>Math.random()-.5).map(([x,y,z])=>({x,y,z,yaw:Math.abs(x)>24?(x>0?Math.PI:0):(z>0?Math.PI/2:-Math.PI/2),stand:false}));
 const count=Math.round(seats.length*share),taken=supporters(root,seats,count,1.3,{x:1,z:1});
 fans(root,seats.filter(p=>!taken.has(p)).slice(0,Math.max(0,count-taken.size)),['#ffc400','#e5342b'],1.3);
}
// several shapes drawn as one, so that a whole crowd costs a few draw calls
function joined(parts){
 const position=[],normal=[],uv=[];
 for(const g of parts){const flat=g.index?g.toNonIndexed():g;position.push(...flat.attributes.position.array);normal.push(...flat.attributes.normal.array);uv.push(...flat.attributes.uv.array);}
 const out=new THREE.BufferGeometry();
 out.setAttribute('position',new THREE.Float32BufferAttribute(position,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 return out;
}
// one spectator, facing +x, with his hips at the height 0, built like the players: shirt, skin, hair,
// trousers, and the dark things (shoes, eyes and mouth)
function fanShape(stand,raised){
 const V=(a)=>new THREE.Vector3(...a);
 const tube=(r0,r1,a,b,open=true)=>{
  const d=V(b).sub(V(a)),g=new THREE.CylinderGeometry(r1,r0,d.length(),seg(7,5),1,open);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())));
  g.translate(a[0]+d.x/2,a[1]+d.y/2,a[2]+d.z/2);return g;
 };
 const ball=(r,x,y,z,sx=1,sy=1,sz=1,top=Math.PI,w=seg(8,6),h=seg(6,4))=>{const g=new THREE.SphereGeometry(r,w,h,0,Math.PI*2,0,top);g.scale(sx,sy,sz);g.translate(x,y,z);return g;};
 // the trunk: waist, chest and wide shoulders sloping into the neck, flatter from front to back
 const trunk=new THREE.LatheGeometry([[.118,0],[.112,.08],[.132,.17],[.162,.27],[.17,.34],[.14,.4],[.06,.435]].map(([r,y])=>new THREE.Vector2(r,y)),seg(10,7));
 trunk.scale(.72,1,1.12);
 const shirt=[trunk],skin=[tube(.052,.046,[0,.41,0],[.008,.52,0]),ball(.094,.014,.6,0,.95,1.14,.9),
  ball(.062,.04,.562,0,.95,.8,1.05,Math.PI,6,4),ball(.022,.108,.592,0,.9,1.2,.75,Math.PI,5,3)];
 const hair=[ball(.104,-.004,.622,0,1.02,1.08,.98,Math.PI*.47),ball(.09,-.028,.6,0,.85,1,1.02,Math.PI,seg(8,6),4)];
 const legs=[ball(.125,0,0,0,.82,.72,1.08)],dark=[];
 for(const s of[-1,1]){
  skin.push(ball(.024,0,.598,s*.088,.7,1.2,.6,Math.PI,5,3));
  dark.push(ball(.011,.099,.618,s*.033,.6,1,1,Math.PI,5,3),ball(.01,.097,.548,s*.014,.5,.6,1.6,Math.PI,5,3));
  const at=[0,.36,s*.185],hand=raised?[.07,.9,s*.34]:stand?[.05,-.03,s*.245]:[.23,.075,s*.085],elbow=raised?[.04,.62,s*.34]:stand?[-.01,.17,s*.245]:[.02,.14,s*.235];
  // a short sleeve, then the bare arm to a hand
  const cuff=at.map((v,i)=>v+(elbow[i]-v)*.7);
  shirt.push(ball(.06,...at),tube(.059,.05,at,cuff));
  skin.push(tube(.044,.038,cuff,elbow),ball(.038,...elbow,1,1,1,Math.PI,5,3),tube(.038,.024,elbow,hand),ball(.033,...hand,1,1.15,.75,Math.PI,6,4));
  const hip=[0,-.01,s*.078],knee=stand?[.012,-.31,s*.095]:[.29,.005,s*.105],foot=stand?[0,-.6,s*.105]:[.32,-.33,s*.11];
  legs.push(tube(.082,.056,hip,knee),ball(.056,...knee,1,1,1,Math.PI,6,4),tube(.058,.036,knee,foot));
  dark.push(ball(.052,foot[0]+.04,foot[1]-.025,foot[2],1.65,.68,.95,Math.PI,6,4));
 }
 return[shirt,skin,hair,legs,dark].map(joined);
}
// the crowd: each with his own build, clothes, skin and hair; many in the club colours
// every supporter jumps in his own time; the graphics card does the work
const crowdCheer={amp:{value:0},time:{value:0},kit:[{value:0},{value:0}]};
function jumpy(material,amp=crowdCheer.amp){
 material.onBeforeCompile=shader=>{
  shader.uniforms.cheerAmp=amp;shader.uniforms.cheerTime=crowdCheer.time;
  shader.vertexShader='uniform float cheerAmp,cheerTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 float seat=fract(sin(instanceMatrix[3].x*12.9898+instanceMatrix[3].z*78.233)*43758.5453);
 transformed.y+=cheerAmp*step(.12,seat)*abs(sin(cheerTime*(7.+seat*3.)+seat*40.))*.4;
#endif`);
 };
 return material;
}
// About one in twenty wears a team shirt. Each side's supporters take a block of their own on
// the far side, by the end their team attacks: the home side's is the big one, its ultras.
function supporters(parent,seats,count,size,scale){
 const home=matchKits.home,taken=new Set(),blocks=[];
 for(const t of[home,1-home]){
  const ax=t?-18.5:18.5,cost=p=>{const x=p.x*scale.x,z=p.z*scale.z;return Math.hypot(x-ax,(z+17)*1.6)+(z>-13?1000:0);};
  const block=seats.filter(p=>!taken.has(p)).sort((a,b)=>cost(a)-cost(b)).slice(0,Math.max(t===home?8:4,Math.round(count*(t===home?.04:.012))));
  block.forEach(p=>taken.add(p));blocks[t]=block;
  if(!block.length)continue;
  // where players come to celebrate with them: in front of the block
  const mid=block.reduce((n,p)=>n+p.x*scale.x,0)/block.length,front=Math.max(...block.map(p=>p.z*scale.z));
  const turn=arena.userData.flip?-1:1;
  (arena.userData.fanSpot??=[])[t]={x:turn*Math.max(-19,Math.min(19,mid)),z:turn*Math.max(-16,Math.min(-13.6,front+1.6))};
 }
 blocks.forEach(block=>countCrowd(parent,block));
 const kit=new THREE.Group();parent.add(kit);
 arena.userData.dress=()=>{
  for(const o of[...kit.children]){kit.remove(o);o.geometry.dispose();o.material.dispose();}
  blocks.forEach((block,t)=>{
   const out=matchKits.sides[t].out,body=out.body;
   let trim=out.colours?.[1]||out.shorts;
   if(!trim||trim.toLowerCase()===body.toLowerCase())trim=body.toLowerCase()==='#ffffff'?'#1b1e24':'#ffffff';
   // some hold their scarves over their heads, others wear them round the neck
   const held=block.filter((p,i)=>i%5<(t===home?3:2));
   kitFans(kit,held,true,body,trim,size,crowdCheer.kit[t],matchKits.sides[t].name);
   kitFans(kit,block.filter(p=>!held.includes(p)),false,body,trim,size,crowdCheer.kit[t],matchKits.sides[t].name);
  });
 };
 arena.userData.dress();
 return taken;
}
// clubs whose supporters have a scarf of their own: woven in blocks, with fringes at the ends
const SCARVES={'1. SC Vítkovice':{colour:'#1b2fb4',pale:'#eeeeea',text:'1992',file:'kits/superliga/1-sc-vitkovice/scarf.png'}};
const scarfCloths=new Map();
// on the website every other club has one too, in its own colours, from kits/<league>/<team>/scarf.png
function scarfOf(name,body,trim){
 if(SCARVES[name])return SCARVES[name];
 if(window.claude||!location.protocol.startsWith('http')||typeof G==='undefined'||!G.clubs.some(c=>c.name===name))return null;
 return{colour:body,pale:trim,text:name,wide:true,file:kitBase(name,'scarf')+'.png'};
}
// the drawn scarf: blocks in turn, with a short word in the pale ones or the club's name along the middle
function drawScarf(x,w,h,s){
 x.textAlign='center';x.textBaseline='middle';
 for(let i=0;i<5;i++){
  const part=w/5,left=i*part;x.fillStyle=i%2?s.colour:s.pale;x.fillRect(left,0,part+1,h);
  if(i%2||s.wide)continue;
  x.save();x.translate(left+part/2,h/2);x.rotate(Math.PI/2);x.font='900 56px Inter,"Segoe UI",sans-serif';x.fillStyle=s.colour;x.fillText(s.text,0,0,h-14);x.restore();
 }
 if(!s.wide)return;
 x.fillStyle=s.pale;x.fillRect(0,h*.24,w,h*.52);x.fillStyle=s.colour;x.fillRect(0,h*.2,w,h*.04);x.fillRect(0,h*.76,w,h*.04);
 // a colour too pale to read is written in black
 const c=new THREE.Color(s.colour),p=new THREE.Color(s.pale),lum=v=>.3*v.r+.59*v.g+.11*v.b;
 x.fillStyle=Math.abs(lum(c)-lum(p))<.25?(lum(p)>.5?'#111111':'#ffffff'):s.colour;
 x.font='900 54px Inter,"Segoe UI",sans-serif';x.fillText(s.text.toUpperCase(),w/2,h/2+2,w-24);
}
function scarfCloth(name,s){
 const key=name+s.colour+s.pale;
 if(scarfCloths.has(key))return scarfCloths.get(key);
 const c=document.createElement('canvas');c.width=768;c.height=128;
 const x=c.getContext('2d');drawScarf(x,c.width,c.height,s);
 const map=new THREE.CanvasTexture(c);scarfCloths.set(key,map);
 // the website has a picture of the club's scarf, which may be a changed one
 if(!window.claude&&location.protocol.startsWith('http')){const img=new Image();img.onload=()=>{x.drawImage(img,0,0,c.width,c.height);map.needsUpdate=true;};img.src=s.file;}
 return map;
}
// a flat piece of the scarf, showing the part of it from "from" to "to"
function scarfPiece(long,wide,from,to,upright,at){
 const g=new THREE.PlaneGeometry(long,wide),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setX(i,from+uv.getX(i)*(to-from));
 if(upright)g.rotateZ(Math.PI/2);
 g.rotateY(Math.PI/2);g.translate(...at);return g;
}
function kitFans(parent,list,raised,body,trim,size,amp,own){
 const scarf=scarfOf(own,body,trim);
 if(!list.length)return;
 const[shirt,skin,hair,legs,dark]=fanShape(true,raised);
 const box=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return g;};
 const band=new THREE.CylinderGeometry(.162,.156,.09,8,1,true);band.translate(0,.22,0);
 const a=[],b=[];
 // a scarf in stripes of both colours
 const cloth=[],fringe=[];
 if(raised&&scarf){
  cloth.push(scarfPiece(.86,.17,0,1,false,[.09,.92,0]));
  for(const s of[-1,1])for(let i=0;i<4;i++)fringe.push(box(.012,.024,.07,.09,.862+i*.038,s*.462));
 }
 else if(raised)for(let i=0;i<6;i++)(i%2?a:b).push(box(.035,.13,.13,.07,.92,-.325+i*.13));
 else if(scarf){
  const ring=new THREE.TorusGeometry(.085,.032,6,10);ring.rotateX(Math.PI/2);ring.translate(.01,.43,0);fringe.push(ring);
  for(const s of[-1,1]){
   cloth.push(scarfPiece(.34,.095,s<0?0:.6,s<0?.4:1,true,[.18,.24,s*.07]));
   for(let i=0;i<4;i++)fringe.push(box(.012,.06,.014,.18,.045,s*.07-.036+i*.024));
  }
 }
 else{
  const ring=new THREE.TorusGeometry(.085,.032,6,10);ring.rotateX(Math.PI/2);ring.translate(.01,.43,0);b.push(ring);
  for(const s of[-1,1])for(let i=0;i<3;i++)(i%2?b:a).push(box(.03,.09,.075,.165,.37-i*.09,s*.065));
 }
 const parts=[[shirt,body],[skin,'#e0ac89'],[hair,'#4a3020'],[legs,'#22252b'],[dark,'#15171b'],[joined([band,...a]),trim]];
 if(b.length)parts.push([joined(b),body]);
 if(fringe.length)parts.push([joined(fringe),scarf.colour]);
 if(cloth.length)parts.push([joined(cloth),scarf]);
 // everything in a plain colour becomes one shape with its colours in the corners
 const plain=parts.filter(([,c])=>c!==scarf),all=joined(plain.map(([g])=>g)),tints=[];
 for(const[g,c]of plain){const t=new THREE.Color(c),n=(g.index?g.index.count:g.attributes.position.count);for(let k=0;k<n;k++)tints.push(t.r,t.g,t.b);}
 all.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
 parts.splice(0,parts.length,[all,null],...parts.filter(([,c])=>c===scarf&&scarf));
 const o=new THREE.Object3D();
 for(const[geo,colour]of parts){
  const look=colour&&colour===scarf?new THREE.MeshLambertMaterial({map:scarfCloth(own,scarf),side:THREE.DoubleSide}):colour===null?new THREE.MeshLambertMaterial({vertexColors:true}):paint(colour);
  const mesh=new THREE.InstancedMesh(geo,jumpy(look,amp),list.length);
  list.forEach((p,i)=>{
   const k=size*(.95+(i*37%10)/80);
   o.position.set(p.x,p.y+(p.stand?.64:.6)*size,p.z);o.rotation.set(0,p.yaw,0);o.scale.set(k,k,k);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
  });
  parent.add(mesh);
 }
}
// how many people there are along each long side of the rink and behind the goals: [the benches' side, the side
// across from them, the ends]. A goal is celebrated where the people are.
function countCrowd(parent,spots){
 const crowd=arena.userData.crowd??=[0,0,0],v=new THREE.Vector3();
 parent.updateWorldMatrix(true,false);
 for(const p of spots){v.set(p.x,p.y,p.z).applyMatrix4(parent.matrixWorld);crowd[Math.abs(v.z)<H/U/2?2:v.z<0?0:1]++;}
}
function fans(parent,spots,club,size){
 countCrowd(parent,spots);
 const tint=list=>list.map(c=>new THREE.Color(c));
 const other=tint(['#e6ebf2','#3f7fc1','#2e3744','#3c8c5a','#8a2f3c','#6d5b8f','#d0742f','#1b1e24','#9aa4b0']);
 const skins=tint(['#f0c3a4','#e0ac89','#d9a98a','#b97f5c','#8a5b3f']),hairs=tint(['#1d1612','#4a3020','#7a5230','#c9a45c','#8d8f94','#5a2a18']),trousers=tint(['#1f2937','#31445e','#22252b','#5a5348','#3a4f7a']);
 const o=new THREE.Object3D(),one=l=>l[Math.random()*l.length|0],shoeTint=new THREE.Color('#1a1d22');
 for(const stand of[false,true]){
  const list=spots.filter(p=>!!p.stand===stand);if(!list.length)continue;
  const meshes=fanShape(stand).map(g=>new THREE.InstancedMesh(g,jumpy(paint(0xffffff)),list.length));
  list.forEach((p,i)=>{
   const k=size*(.9+Math.random()*.18);
   o.position.set(p.x,p.y+(stand?.64:.2)*size,p.z);o.rotation.set(0,p.yaw+(Math.random()-.5)*.7,0);o.scale.set(k,k*(.95+Math.random()*.1),k);o.updateMatrix();
   meshes.forEach(m=>m.setMatrixAt(i,o.matrix));
   meshes[0].setColorAt(i,one(other));meshes[1].setColorAt(i,one(skins));meshes[2].setColorAt(i,one(hairs));meshes[3].setColorAt(i,one(trousers));meshes[4].setColorAt(i,shoeTint);
  });
  meshes.forEach(m=>parent.add(m));
 }
}
// the coach stands behind his bench in the club's tracksuit, his tactics board in hand
function coach(root,x,z,colour,seed){
 const top=paint(0x1d222b),trim=paint(colour),white=paint(0xf4f6f8);
 smallFace=true;
 const coachFigure=human({pose:'stand',long:true,seed:nameHash('coach'+seed),jersey:top,sleeve:top,shorts:top,socks:top,shoes:white,cuff:[trim]}),man=coachFigure.body;
 smallFace=false;
 // standing upright
 coachFigure.legs.forEach(l=>l.rotation.z=.04);coachFigure.knees.forEach(k=>k.rotation.z=-.06);
 // a stripe across the chest in the club colour, and the board
 add(man,new THREE.BoxGeometry(.04,.12,.34),trim,.17,1.92,0);
 add(man,new THREE.BoxGeometry(.05,.34,.46),white,.34,1.56,.22).rotation.z=-.5;
 man.scale.setScalar(PLAYER);man.position.set(x,0,z);man.rotation.y=-Math.PI/2;root.add(man);
 atlas(man,.25);weldScenery(man);
}
// team benches with substitutes, and the officials' table, along the far boards
function benches(root,colours,z){
 const wood=paint(0xb4763c),steel=paint(0x9aa3ad),black=paint(0x1c232c);
 const sit=(x,at,shirt,seed,into=root,stick=false)=>{rough=true;smallFace=true;const p=human({pose:'sit',bench:stick,side:seed%2?1:-1,seed:nameHash('bench'+seed),jersey:shirt,sleeve:shirt,shorts:black,socks:shirt,shoes:black}).body;rough=false;smallFace=false;p.scale.setScalar(PLAYER);p.position.set(x,0,at);p.rotation.y=-Math.PI/2;into.add(p);};
 const part=(w,h,d,mat,x,y,at)=>add(root,new THREE.BoxGeometry(w,h,d),mat,x,y,at);
 root.userData.benches=[];
 for(const[x,c]of[[-11,colours[0]],[11,colours[1]]]){
  const out=Math.sign(x);
  // the players sit in a group of their own, so that they can get up for a goal
  const row=new THREE.Group();row.userData={keep:true,x,z};root.add(row);root.userData.benches.push(row);
  // a real bench: wooden slats and a back rail on a steel frame, long enough at the outer end
  // for a goalkeeper who has been taken off
  const mid=x+out*1.2,long=9.4,seat=i=>mid-out*4.3+out*i*.73;
  for(const dz of[-.2,0,.2])part(long,.07,.17,wood,mid,.7,z-.06+dz);
  for(const y of[1.12,1.32])part(long,.13,.05,wood,mid,y,z-.43);
  for(const k of[-.485,-.243,0,.243,.485]){
   const px=mid+k*long;
   part(.08,.66,.08,steel,px,.33,z+.17);part(.08,1.38,.08,steel,px,.69,z-.39);
   part(.08,.07,.6,steel,px,.63,z-.11);part(.16,.04,.7,steel,px,.02,z-.11);
  }
  // a drink bottle behind every player
  for(let i=0;i<11;i++){
   const px=seat(i)+out*.12,tint=paint(['#1fa3c9','#f4f6f8',c,'#c8f03a'][(i+(x<0?0:2))%4]);
   add(root,new THREE.CylinderGeometry(.1,.11,.4,10),tint,px,.2,z-.75);
   add(root,new THREE.CylinderGeometry(.045,.06,.09,8),black,px,.445,z-.75);
   add(root,new THREE.CylinderGeometry(.018,.018,.11,6),paint(0xf4f6f8),px,.54,z-.75);
  }
  // called again when the shirts of the match arrive
  row.userData.pulled=seat(11);
  row.userData.seat=(colour,keeper=x<0?'#35a35c':'#e8702a')=>{
   for(const o of[...row.children]){disposeAll(o);row.remove(o);}
   const shirt=paint(colour);
   for(let i=0;i<10;i++)sit(seat(i),z,shirt,(i+1)*7919+(x<0?0:331),row,true);
   // and the second goalkeeper at the outer end, in his pads
   const top=paint(keeper),gear=paint(0x14171c);
   smallFace=true;
   const man=human({pose:'keepersit',seed:nameHash('reserve'+x),jersey:top,sleeve:top,shorts:gear,socks:gear,shoes:gear,glove:gear,pad:gear,helmet:paint(0xf4f6f8)}).body;
   smallFace=false;
   man.scale.setScalar(PLAYER);man.position.set(seat(10),0,z);man.rotation.y=-Math.PI/2;row.add(man);
   atlas(row,.25);weldScenery(row);
  };
  row.userData.seat(c);
  coach(root,mid-out*5.5,z-.15,c,x<0?5:12);
 }
 add(root,new THREE.BoxGeometry(4,1,1),paint(0xe8ecf1),0,.5,z);
 const crew=new THREE.Group();root.add(crew);for(const x of[-1.2,1.2])sit(x,z-.85,paint(0x222a35),x<0?4111:9973,crew);atlas(crew,.25);
}
// people on most of the seats of a hall model
// fill as much of the hall as the gate of this match
function seatCrowd(model,share,club,plain){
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
 const count=Math.round(spots.length*Math.min(1,share));
 const taken=plain?new Set():supporters(model,spots,count,1,model.scale);
 fans(model,spots.filter(p=>!taken.has(p)).slice(0,Math.max(0,count-taken.size)),club,1);
}
// the home club's hall, the same model as on its team card, sized to the full rink
function homeHall(root,venue,colours){
 venue=venue?hallClub(venue):0;
 const c=G.clubs[venue],facts={...HALL_FACTS[hallName(venue)],match:true};
 const holder=hallModel(venue,clubCapacity(venue),{match:true}),model=holder.children[0];
 model.position.set(0,0,0);model.scale.set(W/U/40,1.2,H/U/20);
 const grown=holder.userData.grown||0;
 if(!grown&&PHOTO_HALLS[facts.model]?.flip){model.rotation.y=Math.PI;arena.userData.flip=true;}
 seatCrowd(model,gate/clubCapacity(venue),hallColours(c.name));root.add(model);
 const nearest=model.children.find(x=>x.name==='near');if(nearest?.children.length)seatCrowd(nearest,gate/clubCapacity(venue),hallColours(c.name),true);
 // the camera behind the goal looks over the heads of those on a gallery
 arena.userData.gallery=!!holder.userData.gallery;
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,160),paint(0x262b36));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.8;root.add(ground);
 benches(root,colours,-13.5);
 const end=Math.max(29,new THREE.Box3().setFromObject(model).max.x);
 scoreboards(root,end-.6,Math.max(9.5,grown*1.2-3));
 return PHOTO_FLOORS[facts.model]||PHOTO_HALLS[facts.model]?.floor||(facts.floor==='wood'?'#c4915a':'#2f6fb3');
}
function hall(root,level,colours){
 const rows=STANDS[level-1],glow=new THREE.MeshBasicMaterial({color:0xfff6d8});
 const back=15.6+rows[0]*1.4+1.5,end=28+Math.max(rows[2],3)*1.4+2.5;
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,140),paint(level>2?0x3a2f36:0x9a7748));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.05;ground.receiveShadow=true;root.add(ground);
 const front=15.6+rows[1]*1.4+1.5,walls=level>3?'#2b3648':'#8d8578';
 walling(root,-end,end,-back,Math.max(front,24),0,16,walls);
 // the roof on its beams, far above the floor
 const cut=root.children.length;
 ceiling(root,-end,end,-back,Math.max(front,24),16,'#3b4252');
 for(let x=-end+5;x<end-3;x+=8){
  add(root,new THREE.BoxGeometry(.5,.6,back+Math.max(front,24)),paint(0x39465a),x+4,15.6,(Math.max(front,24)-back)/2).castShadow=false;
  for(const z of[-8,8])add(root,new THREE.BoxGeometry(1.6,.15,.8),glow,x,15.5,z).castShadow=false;
 }
 roofed(root,cut,true,15);
 // windows or floodlights high on the far wall, and pillars up to the roof
 for(let x=-end+5;x<end-3;x+=8){
  add(root,new THREE.BoxGeometry(3.4,1.1,.2),glow,x,rows[0]*.75+4,-back+.4).castShadow=false;
  add(root,new THREE.BoxGeometry(.5,16,.5),paint(0x39465a),x+4,8,-back+.5).castShadow=false;
 }
 benches(root,colours,-13.5);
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
 const text=`${score[0]} - ${score[1]}|${inTimeout()?'T '+timeoutClock():gameClock()}`;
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
 const model=venue===undefined?'':HALL_FACTS[hallName(venue)]?.model||'';
 if(venue===undefined){
  hall(arena,level,colours);stands(arena,level);
  const rows=STANDS[level-1];scoreboards(arena,28+Math.max(rows[2],3)*1.4+1.6,Math.max(6,rows[2]*.75+3.5));
 }else floor=homeHall(arena,venue,colours);
 // the roofs of this hall and the height each may be seen from
 arena.userData.roofs=[];arena.userData.nears=[];arena.traverse(m=>{if(m.name==='near')arena.userData.nears.push(m);if(m.name==='roof')arena.userData.roofs.push({roof:m,low:m.userData.low*(venue===undefined?1:1.2)});});
 const rink=new THREE.Mesh(new THREE.PlaneGeometry(W/U,H/U),new THREE.MeshLambertMaterial({map:rinkTexture(floor,model==='dubina'?'#f2c531':'#fff',PHOTO_HALLS[model]?.field),transparent:true}));
 rink.rotation.x=-Math.PI/2;rink.receiveShadow=true;arena.add(rink);
 rink.material.map.anisotropy=8;
 boardsAndGoals(arena,['dubina','unyp','amix'].includes(model)||!!PHOTO_HALLS[model]?.black);
}
