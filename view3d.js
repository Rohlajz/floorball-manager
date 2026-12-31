// 3D view of the match, drawn with three.js
const CAMERAS=['TV','Behind goal','Overhead','Close-up'];
// how sharp the picture is drawn, and how slow the last frames have been
let sharp=1,slow=0,pace=16,lastDraw=0,owed=0,paintedAt=0,halved=false;
let camera=0,three=null,figures=[],referees=[],ballMesh,ballRing,focus=0,focusZ=0;
// PLAYER: a figure as tall as 1.82 m on this rink
const BALL=.045,PLAYER=.8,U=20,to3=(x,y)=>[(x-W/2)/U,(y-GY)/U];

const paint=color=>new THREE.MeshLambertMaterial({color});
function add(parent,geo,mat,x,y,z){
 const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
function texture(w,h,drawIt){
 const c=document.createElement('canvas');c.width=w;c.height=h;drawIt(c.getContext('2d'));
 return new THREE.CanvasTexture(c);
}
// A model is built from many small parts, and each one costs a draw call. Parts that never move
// against each other are welded into one: plain colours go into the vertices and share a material,
// painted surfaces stay together by their picture.
const plainPaint=new THREE.MeshLambertMaterial({vertexColors:true});
const weldable=o=>o.isMesh&&!o.isInstancedMesh&&!o.children.length&&o.visible&&!Array.isArray(o.material)
 &&(o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial)&&!o.material.transparent&&!o.material.emissive.getHex();
function weld(parent,meshes,matrixOf){
 const groups=new Map();
 for(const m of meshes){
  const k=(m.material.map?m.material.map.uuid+m.material.color.getHex():'')+':'+m.material.side;
  groups.has(k)?groups.get(k).push(m):groups.set(k,[m]);
 }
 for(const list of groups.values()){
  const{map,side,color,alphaTest,vertexColors}=list[0].material,tinted=!map||vertexColors;
  let total=0;for(const m of list)total+=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count;
  const pos=new Float32Array(total*3),nor=new Float32Array(total*3),uv=map?new Float32Array(total*2):null,col=tinted?new Float32Array(total*3):null;
  let v=0;const turn=new THREE.Matrix3();
  for(const m of list){
   const g=m.geometry,index=g.index?.array,P=g.attributes.position.array,N=g.attributes.normal.array,T=map&&g.attributes.uv.array,C=map&&vertexColors&&g.attributes.color.array,c=m.material.color,M=matrixOf(m),e=M.elements,q=turn.getNormalMatrix(M).elements,n=index?index.length:P.length/3;
   for(let k=0;k<n;k++,v++){
    const i=index?index[k]:k,x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=N[i*3],b=N[i*3+1],d=N[i*3+2],o=v*3;
    pos[o]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
    const nx=q[0]*a+q[3]*b+q[6]*d,ny=q[1]*a+q[4]*b+q[7]*d,nz=q[2]*a+q[5]*b+q[8]*d,l=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    nor[o]=nx*l;nor[o+1]=ny*l;nor[o+2]=nz*l;
    if(uv){uv[v*2]=T[i*2];uv[v*2+1]=T[i*2+1];}
    if(C){col[o]=C[i*3];col[o+1]=C[i*3+1];col[o+2]=C[i*3+2];}else if(col){col[o]=c.r;col[o+1]=c.g;col[o+2]=c.b;}
   }
   g.dispose();m.parent.remove(m);
  }
  const geo=new THREE.BufferGeometry(),attr=(name,data,size)=>geo.setAttribute(name,new THREE.BufferAttribute(data,size));
  attr('position',pos,3);attr('normal',nor,3);
  let mat;
  if(map&&vertexColors){attr('uv',uv,2);attr('color',col,3);mat=list[0].material;}
  else if(map){attr('uv',uv,2);mat=new THREE.MeshLambertMaterial({map,color,side,alphaTest});}
  else{attr('color',col,3);mat=side===THREE.FrontSide?plainPaint:new THREE.MeshLambertMaterial({vertexColors:true,side});}
  parent.add(new THREE.Mesh(geo,mat));
 }
}
// All the pictures a figure wears (face, hair, shirt, shorts, stick) go side by side on one sheet, and
// plain colours use a white corner of it. Then everything on a joint can be drawn in one go.
function atlas(root,scale=1){
 const meshes=[],maps=new Map();
 root.traverse(o=>{if(!weldable(o))return;meshes.push(o);const m=o.material.map;if(m&&!maps.has(m))maps.set(m,null);});
 const most=(LITE?512:768)*scale,W=LITE||scale<1?512:1024,tiles=[...maps.keys()].map(map=>{
  const i=map.image,k=Math.min(scale,most/i.width);return{map,w:Math.max(8,Math.round(i.width*k)),h:Math.max(8,Math.round(i.height*k))};
 }).sort((a,b)=>b.h-a.h);
 // row by row, tallest first, with a gap between them; the white corner comes first
 let x=16,y=0,row=16;
 for(const t of tiles){if(x+t.w+4>W){x=0;y+=row+4;row=0;}t.x=x;t.y=y;x+=t.w+4;row=Math.max(row,t.h);maps.set(t.map,t);}
 const H=y+row,c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,14,14);
 for(const t of tiles)g.drawImage(t.map.image,t.x,t.y,t.w,t.h);
 const map=new THREE.CanvasTexture(c);map.anisotropy=4;map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;
 const mat=new THREE.MeshLambertMaterial({map,vertexColors:true,alphaTest:.4,side:THREE.DoubleSide});
 for(const m of meshes){
  const t=m.material.map&&maps.get(m.material.map),n=m.geometry.attributes.position.count,old=m.geometry.attributes.uv,uv=new Float32Array(n*2),col=new Float32Array(n*3),{r,g:gr,b}=m.material.color;
  for(let i=0;i<n;i++){
   if(t){uv[i*2]=(t.x+.5+Math.min(1,Math.max(0,old.getX(i)))*(t.w-1))/W;uv[i*2+1]=1-(t.y+.5+(1-Math.min(1,Math.max(0,old.getY(i))))*(t.h-1))/H;}
   else{uv[i*2]=7/W;uv[i*2+1]=1-7/H;}
   col[i*3]=r;col[i*3+1]=gr;col[i*3+2]=b;
  }
  m.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));m.geometry.setAttribute('color',new THREE.BufferAttribute(col,3));m.material=mat;
 }
}
// joint by joint, so that legs, arms and heads still move
function weldModel(root){
 for(const c of[...root.children])weldModel(c);
 const meshes=root.children.filter(weldable);
 if(meshes.length>1)weld(root,meshes,m=>{m.updateMatrix();return m.matrix;});
}
// scenery never moves: everything alike becomes one piece
function weldScenery(root){
 root.updateMatrixWorld(true);
 const meshes=[],walk=o=>{if(!o.visible||o!==root&&o.userData.keep)return;if(weldable(o))meshes.push(o);else o.children.forEach(walk);};
 walk(root);
 const back=new THREE.Matrix4().copy(root.matrixWorld).invert();
 weld(root,meshes,m=>new THREE.Matrix4().multiplyMatrices(back,m.matrixWorld));
}
// a soft round shadow under a figure, far cheaper than a real one
const blobGeo=new THREE.CircleGeometry(.42,20),blobMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false});
function blob(root){const m=new THREE.Mesh(blobGeo.clone(),blobMat);m.rotation.x=-Math.PI/2;m.position.y=.015;root.add(m);}
// outline of the rink: straight boards and rounded corners, as points in engine units
function outline(){
 const pts=[],r=RC;
 for(const[cx,cy,a]of[[W-M-r,H-M-r,0],[M+r,H-M-r,1],[M+r,M+r,2],[W-M-r,M+r,3]])
  for(let i=0;i<=10;i++){const t=(a+i/10)*Math.PI/2;pts.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r]);}
 return pts;
}
function initView(){
 if(three)return true;
 if(typeof THREE==='undefined')return false;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});}catch(e){return false;}
 renderer.setPixelRatio(sharp=LITE?Math.min(2.5,devicePixelRatio||1):Math.min(2,Math.max(1.6,devicePixelRatio||1)));
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a1018);
 scene.add(new THREE.HemisphereLight(0xffffff,0x6b7683,.75));
 const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(8,30,14);scene.add(sun);
 ballMesh=add(scene,new THREE.SphereGeometry(BALL,14,10),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xaaaaaa}),0,BALL,0);
 // a small ring on the floor makes the ball easy to find
 ballRing=add(scene,new THREE.RingGeometry(.17,.24,28),new THREE.MeshBasicMaterial({color:0xffffff}),0,.03,0);ballRing.rotation.x=-Math.PI/2;ballRing.castShadow=false;
 three={renderer,scene,cam:new THREE.PerspectiveCamera(45,16/9,.5,300),players:new THREE.Group()};
 scene.add(three.players);
 referees=[];
 return true;
}
// one texture for each painted cloth, shared by everyone who wears it
const CLOTHS=new WeakMap();
function clothTexture(c,back){
 if(!CLOTHS.has(c)){const g=c.getContext('2d');g.globalCompositeOperation='destination-over';g.fillStyle=back;g.fillRect(0,0,c.width,c.height);const map=new THREE.CanvasTexture(c);map.anisotropy=4;CLOTHS.set(c,map);}
 return CLOTHS.get(c);
}
// shoes: the upper and the sole
const SHOES=[[0xf4f6f8,0xe0402f],[0x1fa3c9,0xf4f6f8],[0x1c232c,0xc8f03a],[0x23408f,0xf4f6f8],[0x2a2f3d,0xff6a2b],[0xf4f6f8,0x2a6fd0]];
function figure(p){
 const root=new THREE.Group();
 const kit=kitFor(p),shirt=soft(kit.body);
 // the torso carries the picture of the shirt: its front faces the way the player does
 let jersey=shirt;
 if(kit.canvas){const map=new THREE.CanvasTexture(kit.canvas);map.anisotropy=4;jersey=soft(0xffffff,.82,map);}
 const look={side:p.hand==='R'?1:-1,seed:nameHash(p.name),jersey,sleeve:soft(kit.sleeve),shorts:soft(kit.shorts),
  socks:soft(p.gk?kit.shorts:0xf4f6f8,.95),shoes:soft(SHOES[nameHash(p.name)%SHOES.length][0],.5),sole:soft(SHOES[nameHash(p.name)%SHOES.length][1],.6),helmet:soft([0xf4f6f8,0x1b1e24,kit.body][nameHash(p.name)%3],.3),pad:soft(0x2b313c),glove:soft(0x1c232c,.6)};
 const side=matchKits.sides[p.t],wear=WEAR[side.name]?.[p.gk?'Goalie':side.label]||{};
 for(const key of['shoulder','socks','helmet','glove','stripe'])if(wear[key])look[key]=soft(wear[key],.8);
 if(wear.cuff)look.cuff=wear.cuff.map(c=>soft(c,.8));
 if(!p.gk&&kit.legs)look.legCloth=kit.legs.map(c=>soft(0xffffff,.85,clothTexture(c,kit.shorts)));
 const h=human({pose:p.sitting?'keepersit':p.gk?'keeper':'stick',...look});
 const body=h.body;root.add(body);body.scale.setScalar(PLAYER);
 // the goalkeeper also has a standing self, for when he has the ball in his hands
 let up=null;
 if(p.gk&&!p.sitting){const standing=human({pose:'keeperup',...look});up=standing;up.body.scale.setScalar(PLAYER);up.body.visible=false;root.add(up.body);}
 const tag=texture(256,64,g=>{
  g.font='600 34px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=7;g.strokeStyle='#0b1420';const w=p.name.split(' '),n=w[0]+' '+w.pop();g.strokeText(n,128,32);g.fillStyle='#fff';g.fillText(n,128,32);
 });
 const label=new THREE.Sprite(new THREE.SpriteMaterial({map:tag,depthTest:false}));
 label.scale.set(2.8,.7,1);
 // drawn after everything else, so nothing on the floor can be painted over a name
 label.renderOrder=10;label.position.y=p.gk?2.3:2.9;root.add(label);
 three.players.add(root);
 // turn first, then lean and dive in the player's own directions
 body.rotation.order='YXZ';
 atlas(root);weldModel(root);blob(root);
 return{id:p.id,worn:kitVersion,root,label,body,up,upper:h.upper,legs:h.legs,knees:h.knees,limbs:h.limbs,stick:h.swing,hold:h.hold,poses:h.poses,side:p.hand==='R'?1:-1,neck:h.neck,turn:0,lean:0,dive:0,high:0,jump:0,angle:p.t?Math.PI:0,stride:0};
}
// two referees in one colour, the one that differs most from every shirt on the floor
const REF_KITS={green:'#a6ca45',yellow:'#fbbf60',purple:'#75498f',black:'#222327',blue:'#a3dcf8'};
// the colour of the other stripe on each of the shirts
const REF_PALE={green:'#d8e288',yellow:'#e6e2de',purple:'#e4e1e9',black:'#f2f2f4',blue:'#d9dbdf'};
const REF_PICS=new Map();
function refColour(){
 const worn=matchKits.sides.flatMap(s=>[s.out.body,s.keeper.body]);
 // blue counts for a little less, as the floor is blue too
 return Object.keys(REF_KITS).map(n=>[n,Math.min(...worn.map(c=>kitGap(REF_KITS[n],c)))*(n==='blue'?.75:1)]).sort((x,y)=>y[1]-x[1])[0][0];
}
// the shirt as drawn here: upright stripes, with a band across the chest on the front
function refStripes(name){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d');g.fillStyle=REF_KITS[name];g.fillRect(0,0,512,256);
 g.fillStyle=REF_PALE[name];
 for(let x=14;x<512;x+=48)g.fillRect(x,0,22,256);
 g.fillRect(34,72,188,42);
 return c;
}
// the website copy takes the shirt from kits/referees/<colour>.png, front on the left
function refPicture(name){
 if(REF_PICS.has(name))return REF_PICS.get(name);
 REF_PICS.set(name,refStripes(name));
 if(!window.claude&&location.protocol.startsWith('http'))picture(`kits/referees/${name}.png`).then(img=>{
  if(!img)return;
  const w=img.naturalWidth,h=img.naturalHeight,view=w*100/206;
  REF_PICS.set(name,shirtCanvas([img,0,view,h],[img,w-view,view,h],REF_KITS[name]));kitVersion++;
 });
 return REF_PICS.get(name);
}
function referee(side){
 const name=refColour(),canvas=refPicture(name),root=new THREE.Group(),shirt=soft(REF_KITS[name]),black=soft(0x1c232c);
 let jersey=shirt;
 if(canvas){const map=new THREE.CanvasTexture(canvas);map.anisotropy=4;jersey=soft(0xffffff,.82,map);}
 const h=human({pose:'stand',seed:side>0?913:5311,jersey,sleeve:shirt,shorts:black,socks:black,shoes:black,signals:true});
 h.body.scale.setScalar(PLAYER);root.add(h.body);h.upper.rotation.z=0;
 atlas(root);weldModel(root);blob(root);
 three.scene.add(root);return{root,side,legs:h.legs,knees:h.knees,arms:h.limbs.arms,worn:kitVersion,x:side*7,z:side*10.6,stride:0,out:false,wait:0,hit:null};
}
// the two referees move with the play along the whole floor, always diagonally across from each other.
// When the play comes at one of them he hops over the boards, and for a free hit the nearer one
// marks the spot and steps aside before it is played
const REF={END:23,HOP:12.9,SPOT_LEAVE:.6};
function moveReferees(dt,bx,bz){
 const taking=freeHit&&ball.owner===freeHit,step=state==='pause'?0:dt*speed;
 // the referee who goes to the spot is chosen once for each free hit
 let spot=null;
 if(taking){
  const[sx,sz]=to3(freeHit.x+freeHit.fx*21,freeHit.y+freeHit.fy*21);
  spot={x:sx,z:sz,dx:freeHit.fx,dz:freeHit.fy};
  if(!referees.some(r=>r.hit===freeHit)){
   const near=referees.reduce((a,b)=>Math.hypot(a.x-sx,a.z-sz)<=Math.hypot(b.x-sx,b.z-sz)?a:b);
   for(const r of referees)r.hit=r===near?freeHit:null;
  }
 }else for(const r of referees)r.hit=null;
 referees.forEach((r,k)=>{
  if(r.worn!==kitVersion){disposeAll(r.root);three.scene.remove(r.root);r=referees[k]=Object.assign(referee(r.side),{x:r.x,z:r.z,stride:r.stride,out:r.out,wait:r.wait,hit:r.hit});}
  const side=r.side;
  // his usual place: ahead of or behind the ball, in his own half of the width
  let tx=clamp(bx+side*7,-REF.END,REF.END),tz=side*clamp(9.5+side*bz*.35,6,11.2),pace=9;
  // after a goal they keep out of the celebrations and head back towards the centre
  if(partying()){tx=side*2;tz=side*9;pace=7;}
  const marking=spot&&r.hit===freeHit,onSpot=marking&&freeHit.hold<REF.SPOT_LEAVE;
  if(onSpot){tx=spot.x+spot.dx*.45;tz=spot.z+spot.dz*.45;pace=24;r.out=false;}
  else{
   // stepping off the spot, to the side of the way the ball is to be played
   if(marking){
    const turn=(spot.dx*side>0?1:-1),x=spot.x+spot.dz*turn*-2.8,z=spot.z+spot.dx*turn*2.8;
    tx=clamp(x,-REF.END,REF.END);tz=clamp(z,-11.3,11.3);pace=10;
   }
   const ballNear=Math.hypot(r.x-bx,r.z-bz);
   const manNear=Math.min(99,...players.filter(p=>!p.hide&&!p.out&&!p.idle).map(p=>{const[px,pz]=to3(p.x,p.y);return Math.hypot(r.x-px,r.z-pz);}));
   // once over, he stays there for a moment, so that he does not hop to and fro
   if(ballNear<2.8||manNear<1.3){r.out=true;r.wait=1.5;}else if((r.wait-=step)<=0&&ballNear>4.5&&manNear>2.5)r.out=false;
   // over the nearer long side; the corners are rounded, so he stays clear of them
   if(r.out){const over=Math.abs(r.z)>4?Math.sign(r.z):side;tz=over*REF.HOP;tx=clamp(r.x,-20,20);pace=11;}
  }
  // at a penalty shot one watches the goal line, to see the ball cross it, and the other
  // goes along beside the taker, watching that neither he nor the ball goes back
  if(state==='shot'&&shot){
   const[gx,gz]=to3(GX[endsChanged()?shot.t:1-shot.t],GY),[px]=to3(shot.p.x,shot.p.y),near=referees.reduce((a,b)=>Math.abs(a.x-gx)<=Math.abs(b.x-gx)?a:b)===r;
   if(near){tx=gx;tz=side*4.6;}else{tx=clamp(px,-REF.END,REF.END);tz=side*6.2;}
   pace=16;r.out=false;r.wait=0;
  }
  const dx=tx-r.x,dz=tz-r.z,gap=Math.hypot(dx,dz),go=Math.min(gap,pace*step*Math.min(1,.25+gap/2));
  if(gap>.001){r.x+=dx/gap*go;r.z+=dz/gap*go;}
  r.stride+=go*2.2;
  // in the air while he crosses the boards
  const air=Math.max(0,Math.sin(clamp((Math.abs(r.z)-11.3)/1.6,0,1)*Math.PI));
  const swing=Math.sin(r.stride)*Math.min(.6,go/Math.max(step,.001)/8);
  // standing tall: straight legs, the knee folding only as it swings through or clears the boards
  r.legs.forEach((leg,n)=>{const s=n?-1:1;leg.rotation.z=air>.05?air*(n?.5:.9):swing*s;r.knees[n].rotation.z=air>.05?-air*.9:-Math.max(0,Math.cos(r.stride)*s)*Math.min(.7,Math.abs(swing)*1.4);});
  r.root.position.set(r.x,air*1.1,r.z);
  // advantage: the nearer one holds his arm out towards the goal the fouled side attacks
  const signal=state==='play'&&(adv||dl)&&referees.every(q=>q===r||Math.hypot(r.x-bx,r.z-bz)<=Math.hypot(q.x-bx,q.z-bz));
  r.arms.forEach((g,n)=>{g.rotation.z+=((signal&&n===0?(dl?3:1.75):0)-g.rotation.z)*Math.min(1,step*10);});
  // he keeps his eyes on the ball
  r.root.rotation.y=-Math.atan2(bz-r.z,bx-r.x);
 });
}
// every player's model is built once a match: building it anew at each line change made the picture stall
const made=new Map(),manKey=p=>[p.t,p.gk?1:0,p.name,p.num,p.sitting?'sits':''].join('|'),figureKey=p=>manKey(p)+'|'+kitVersion+(shirtReady(p)?'|own':'');
// a model nobody will need again
const scrap=f=>{three.players.remove(f.root);disposeAll(f.root);made.delete(f.key);};
function figureFor(p){
 const k=figureKey(p);
 if(!made.has(k))made.set(k,Object.assign(figure(p),{key:k,man:manKey(p)}));
 return made.get(k);
}
// The rest of the two teams is made ready while the ball is not in play, or one man at a time every
// now and then, so that nothing has to be built when a line comes over the boards.
let toBuild=[],builtFor=-1;
function buildAhead(){
 const now=performance.now();
 if(builtFor!==kitVersion){
  builtFor=kitVersion;const on=players.find(p=>!p.gk);
  toBuild=lineups.flatMap((l,t)=>l.slice(0,15).filter(Boolean).map(p=>({...on,...p,t,gk:0})));paintedAt=now+400;
  for(const f of[...made.values()])if(!f.key.replace('|own','').endsWith('|'+kitVersion)&&!figures.includes(f))scrap(f);
 }
 if(!toBuild.length||now-paintedAt<(state==='play'?700:60))return;
 // first his shirt is drawn, which takes a moment, and then he is built once, wearing it
 let p,tries=toBuild.length;
 while(tries--&&(p=toBuild.shift())){
  if(made.has(figureKey(p)))continue;
  if(shirtReady(p)){
   if(faceReady(p.name))three.players.remove(figureFor(p).root);else toBuild.unshift(p);
   break;
  }
  kitFor(p);toBuild.push(p);
 }
 paintedAt=performance.now();
}
function startView(level,club,venue){
 const ok=initView();
 if(ok){tidyFaces();builtFor=-1;}
 $('stage').classList.toggle('flat',!ok);
 if(!ok){$('banner').textContent='3D graphics could not start. Use Skip to result.';$('banner').className='show';return;}
 buildArena(three.scene,level,club,venue,matchKits.sides.map(s=>s.out.body));
 weldScenery(arena);
 // free the previous match's figures
 for(const f of made.values())disposeAll(f.root);made.clear();three.players.clear();
 figures=players.map(figureFor);for(const f of figures)three.players.add(f.root);focus=0;focusZ=0;
 for(const r of referees){disposeAll(r.root);three.scene.remove(r.root);}
 referees=[-1,1].map(referee);
 crewOut=[];benchShirts=0;keeperOut=[];
}
// the rest of the team comes off the bench for a goal, with models of its own on the floor
let crewOut=[],benchShirts=0;
function benchParty(pose){
 const rows=arena.userData.benches||[];
 // new shirts: the bench changes too
 if(rows.length&&benchShirts!==kitVersion){
  benchShirts=kitVersion;
  rows.forEach((row,t)=>{row.userData.seat(matchKits.sides[t].out.body,kitFor({...lineups[t][15],t,gk:true}).body);});
  arena.userData.dress?.();
 }
 const up=!replay&&partying()&&!!party;
 rows.forEach((row,t)=>{row.visible=!(up&&party.team===t&&party.t>1.4);row.position.x=endsChanged()&&rows.length>1?rows[1-t].userData.x-row.userData.x:0;});
 const crew=up&&party.t>1.4?[...party.crew,...party.t>CLAPS+3?party.others:[]].map(p=>{
  const f=figureFor(p);
  // fresh on the floor: facing the rink
  if(!crewOut.includes(f)){f.angle=-Math.PI/2;three.players.add(f.root);}
  pose(p,f);return f;
 }):[];
 for(const f of crewOut)if(!crew.includes(f)){f.label.visible=true;if(!figures.includes(f))three.players.remove(f.root);}
 crewOut=crew;
}
// a goalkeeper taken off for an extra skater sits on his team's bench until he goes back
let keeperOut=[];
function pulledKeepers(){
 const rows=arena.userData.benches||[];
 for(let t=0;t<2;t++){
  const man=!players.some(p=>p.t===t&&p.gk)&&rows[t]&&lineups[t]?.[15];
  const f=man?figureFor({...man,t,i:5,gk:true,sitting:true}):null,old=keeperOut[t];
  if(old&&old!==f)three.players.remove(old.root);
  if(f){
   // at the outer end of the bench, in line with the others
   const{z}=rows[t].userData;
   f.root.position.set(rows[t].userData.pulled+rows[t].position.x,0,z);f.body.rotation.y=-Math.PI/2;f.label.position.y=2.3;
   if(!f.root.parent)three.players.add(f.root);
  }
  keeperOut[t]=f;
 }
}
// the hall gets to its feet when the home side scores
function cheerCrowd(dt){
 const home=partying()&&!replay&&!!party&&party.team===homeOrder()[0];
 crowdCheer.amp.value+=((home?1:0)-crowdCheer.amp.value)*Math.min(1,dt*4);
 // the ultras never quite stand still; each block goes wild for its own side's goals
 crowdCheer.kit.forEach((amp,t)=>{
  const scored=partying()&&!replay&&!!party&&party.team===t,rest=t===matchKits.home?.3:0;
  amp.value+=((scored?1:rest)-amp.value)*Math.min(1,dt*4);
 });
 crowdCheer.time.value+=dt;
}
// a device that cannot keep up gets a slightly softer picture instead of a jerky one
function keepSmooth(){
 const now=performance.now(),gap=now-lastDraw;lastDraw=now;
 if(gap>200)return;
 pace+=(gap-pace)*.05;slow=pace>(halved?44:LITE?21:24)?slow+1:0;
 if(LITE&&!halved&&slow>75){halved=true;slow=0;pace=33;return;}
 const least=LITE?1.5:Math.min(1,devicePixelRatio||1);
 if(slow>90&&sharp>least){sharp=Math.max(least,sharp-.2);three.renderer.setPixelRatio(sharp);three.renderer.setSize($('c').clientWidth,$('c').clientHeight,false);slow=0;pace=16;}
}
// in the second period the teams are at the other ends: everything is drawn mirrored from left to
// right (the benches stay on their side of the hall), then put back as it was
const endsChanged=()=>changeEnds&&period===2&&!shootout;
function mirrorPlay(){
 const undo=[],set=(o,k,v)=>{undo.push([o,k,o[k]]);o[k]=v;};
 const turn=o=>{set(o,'x',W-o.x);set(o,'vx',-(o.vx||0));set(o,'fx',-(o.fx||0));};
 const people=new Set([...players,...party?.crew||[],...party?.others||[]]);
 for(const p of people){
  turn(p);set(p,'side',-(p.side||0));
  if(p.look!==undefined)set(p,'look',Math.PI-p.look);
  if(p.deke)set(p,'deke',{...p.deke,lean:-p.deke.lean});
  if(p.save)set(p,'save',{...p.save,side:-p.save.side});
 }
 set(ball,'x',W-ball.x);set(ball,'vx',-ball.vx);
 if(party?.spot)set(party,'spot',{...party.spot,x:W-party.spot.x});
 if(party?.side)set(party,'side',-party.side);
 return()=>{for(let i=undo.length-1;i>=0;i--){const[o,k,v]=undo[i];o[k]=v;}};
}
function drawView(dt){
 if(!endsChanged())return drawScene(dt);
 const undo=mirrorPlay();
 try{drawScene(dt);}finally{undo();}
}
// the stick is turned until its blade points at where the ball really is, in a deke as well
function aimStick(f,p){
 if(p.swing>0||partying())return;
 const spot=Object.values(f.poses).find(g=>g.visible).userData.spot,at=new THREE.Vector3(),pivot=new THREE.Vector3();
 spot.getWorldPosition(at);f.hold.getWorldPosition(pivot);
 const[bx,bz]=to3(ball.x,ball.y);
 if(Math.hypot(bx-pivot.x,bz-pivot.z)<.3)return;
 const off=Math.atan2(at.z-pivot.z,at.x-pivot.x)-Math.atan2(bz-pivot.z,bx-pivot.x);
 f.turn=clamp(f.turn+Math.atan2(Math.sin(off),Math.cos(off)),-1.9,1.9);
 f.stick.rotation.y=f.turn;f.upper.rotation.y=f.turn*.6;f.root.updateMatrixWorld(true);
}
function drawScene(dt){
 if(!three)return;
 buildAhead();
 // a phone that cannot keep up sixty frames a second draws thirty even ones instead
 owed+=dt;
 if(halved&&performance.now()-lastDraw<30)return;
 dt=owed;owed=0;
 const moving=state==='play'||state==='shot'||state==='timeout'||partying();
 const pose=(p,f)=>{
  const[x,z]=to3(p.x,p.y),v=moving?Math.hypot(p.vx,p.vy):0;
  // while a goal is celebrated only the scorer keeps his name: the others would cover each other
  f.label.visible=!(!replay&&partying()&&party&&(party.type==='fans'||p.t===party.team&&(p!==party.line[0]||party.t>HUDDLE&&!party.lap)));
  // up and over the boards at a change
  const cheer=partying()&&!p.gk&&p.cheer;
  f.root.position.set(x,p.hop?Math.sin(Math.PI*p.hop.k)*1.1:cheer>1?Math.abs(Math.sin(cheer))*.24:0,z);// those a side does not use at three against three sit it out on the bench, out of the picture
  f.root.visible=!p.hide&&!p.idle;if(p.idle)f.label.visible=false;
  // turn smoothly towards the running direction
  const want=-Math.atan2(p.fy,p.fx),diff=Math.atan2(Math.sin(want-f.angle),Math.cos(want-f.angle));
  f.angle+=diff*Math.min(1,dt*12);f.body.rotation.y=f.angle;
  f.stride+=v*dt*.06*(speed>1?.6:1);
  const swing=Math.sin(f.stride)*Math.min(.7,v/230),lift=Math.min(1,v/170);
  // thighs swing, and the knee folds as the leg comes forward again
  f.legs.forEach((leg,k)=>{const s=k?-1:1;leg.rotation.z=.35+swing*s;f.knees[k].rotation.z=-.7-Math.max(0,Math.cos(f.stride)*s)*.9*lift;});
  // a foot put to the ball
  if(p.kick>0){f.legs[0].rotation.z=1.05;f.knees[0].rotation.z=-.25;}
  // lean into a sprint, bob with each stride
  f.lean+=((p.gk?0:-Math.min(.26,v/900))-f.lean)*Math.min(1,dt*8);f.body.rotation.z=f.lean;
  // he leans into the curve he is running
  if(!p.gk){const into=v>70?clamp(-diff*Math.min(1,dt*12)/Math.max(dt,.004)*v/1500,-.3,.3):0;f.bank=(f.bank||0)+(into-(f.bank||0))*Math.min(1,dt*6);f.body.rotation.order='YXZ';f.body.rotation.x=f.bank;}
  f.body.position.y=PLAYER*Math.abs(Math.cos(f.stride))*Math.min(.09,v/2500);
  // with the ball he lifts his head and looks from one side to the other
  if(f.neck){
   let turn=0;
   if(ball.owner===p&&p.look!==undefined){const d=-p.look-f.angle;turn=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-1.35,1.35);}
   // past the stands he looks up at them
   if(p.pump&&partying()){const d=Math.PI/2-f.angle;turn=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-1.2,1.2);}
   f.neck.rotation.y+=(turn-f.neck.rotation.y)*Math.min(1,dt*9*Math.max(1,speed));
   f.neck.rotation.z=p.sad&&partying()?-.55:f.neck.userData.tilt||0;
  }
  // the stick sweeps through a pass or a shot
  if(f.stick){
   const holds=ball.owner===p,k=p.swing>0?1-p.swing/.3:1,hand=p.hand==='R'?1:-1;
   // the blade stays on the ball, so the arms turn with it when the carrier shields
   let want=p.swing>0?hand*(Math.sin(k*Math.PI*2)*.55):Math.sin(f.stride*.5)*.04;
   if(holds&&!(p.swing>0))want=-((p.side||0)-f.side*.4)+Math.sin(f.stride*.5)*.06;
   if(cheer)want=0;
   f.turn+=(want-f.turn)*Math.min(1,dt*16*Math.max(1,speed));
   f.stick.rotation.y=f.turn;f.upper.rotation.y=f.turn*.6;
   const stance=partying()&&p.pose?p.pose:cheer?'cheer':p.swing>0?'two':!holds&&p.one>0?'reach':holds&&p.deke?.wide?'reach':holds&&p.guard?'guard':'two';
   for(const[name,g]of Object.entries(f.poses))g.visible=name===stance;
   // body low over the ball when protecting it, stretched forward when reaching
   f.upper.rotation.z=partying()&&p.sad?-.5:partying()&&p.pose==='hug'?-.22:cheer||partying()&&p.pose?-.04:stance==='reach'?(holds?-.34:-.55):stance==='guard'?-.42:-.24;
   f.hold.rotation.set(-f.body.rotation.x,0,-f.body.rotation.z);
   // leaning lowers the shoulders a little: raise the arms by as much
   f.hold.position.y=f.hold.userData.y+.015+2.25*(1-Math.cos(f.body.rotation.z))+(p.slap?.14:0)+(p.pump&&partying()?Math.sin(performance.now()/85)*.13:0);
  }
  // a small movement of the body goes with a deke: first to the side he shows, then across
  if(!p.gk){
   const dk=p.deke&&ball.owner===p?p.deke.lean*(p.t?-1:1):0;
   f.sway=(f.sway||0)+(dk-(f.sway||0))*Math.min(1,dt*11*Math.max(1,speed));
   f.body.rotation.x=(f.bank||0)+f.sway*.09;
   if(dk)f.knees.forEach((k,n)=>{if((n?-1:1)*f.sway>0)k.rotation.z-=Math.abs(f.sway)*.15;});
  }
  // the goalkeeper throws himself towards a shot coming his way
  if(p.gk){
   // a shot on its way: he slides across on his knees and puts a hand or a leg to it
   const coming=ball.shot===1-p.t&&!ball.owner&&dist(p,ball)<170;
   // he goes by where the ball will pass him, not by where it is now
   const when=coming&&Math.abs(ball.vx)>60?(p.x-ball.x)/ball.vx:-1,need=when>0?ball.y+ball.vy*when-p.y:0;
   const aim=p.save?p.save.side*(p.save.reach??.7):when>0?clamp(need*p.fx/55,-1,1):0;
   const high=p.save?p.save.high:coming&&(ball.h||0)+(ball.vh||0)*.1>.55;
   // down fast, up again more slowly
   const quick=Math.min(1,dt*(aim?13:4.5)*Math.max(1,speed));
   f.dive+=(aim-f.dive)*quick;f.high+=((high?1:0)-f.high)*quick;
   const out=Math.abs(f.dive),way=f.dive<0?0:1;
   // how fast he is moving across his goal, and which way
   const across=p.hide?0:clamp((p.vy*p.fx-p.vx*p.fy)/130,-1,1);
   f.slide=(f.slide||0)+((Math.abs(across)<.12?0:across)-(f.slide||0))*Math.min(1,dt*9*Math.max(1,speed));
   f.body.rotation.x=f.dive*.24+f.slide*.09;
   // off the floor when he has to jump for it
   f.jump+=((p.save?.jump?.45:0)-f.jump)*Math.min(1,dt*10*Math.max(1,speed));
   if(p.save?.jump)f.body.rotation.x=f.dive*.55;
   // with a man bearing down on him he crouches forward, hands ready
   const set=!coming&&!p.save&&ball.owner&&ball.owner.t!==p.t&&dist(p,ball)<230;
   f.set=(f.set||0)+((set?1:0)-(f.set||0))*Math.min(1,dt*7*Math.max(1,speed));
   // trunk and head go after the ball: up for a high one, over it for a low one
   if(f.upper){f.upper.rotation.z=-.16*f.set-(1-f.high)*out*.24+f.high*out*.08;f.upper.rotation.x=f.dive*.22;f.upper.rotation.y=-f.dive*.28;}
   if(f.neck){const d=-Math.atan2(ball.y-p.y,ball.x-p.x)-f.angle,look=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-1,1);f.neck.rotation.y+=(look-f.neck.rotation.y)*Math.min(1,dt*10*Math.max(1,speed));}
   f.body.position.set(Math.sin(f.angle)*f.dive*(.34+f.jump*.4),f.high*out*.26+f.jump+Math.sin(performance.now()/420+p.t*2)*.012,Math.cos(f.angle)*f.dive*(.34+f.jump*.4));
   f.limbs.arms.forEach((g,k)=>{
    const s=k?1:-1,near=k===way?out:0,other=k===way?0:out;
    // the near hand goes to the ball, up or down; the other one comes across to help
    g.rotation.set(-s*near*(f.high*1.45-(1-f.high)*.6)-s*f.set*.22,-s*near*.8+s*other*.5,near*f.high*.45+f.set*.12);
    g.scale.setScalar(1+near*.2);
   });
   f.limbs.legs.forEach((g,k)=>{
    const s=k?1:-1,near=k===way?out*(1-f.high*.7):0;
    // for a low ball the leg on that side shoots out along the floor
    // sliding across on his knees, he drives with the leg on the far side
    const push=out<.2&&k===(f.slide<0?1:0)?Math.abs(f.slide):0;
    g.rotation.set(0,-s*(near*1.1+push*.55),0);g.scale.set(1+near*.14+push*.06,1,1+near*.4+push*.3);
   });
   // on his feet with the ball, and while he walks off to the bench or back to his goal
   // in a timeout he comes to the bench with the others and stands there
   const running=p.leaving||p.coming||(partying()||state==='timeout')&&Math.hypot(p.vx,p.vy)>20,upright=(partying()&&!!p.upright)||inTimeout(),stands=running||upright||!!p.pose||ball.owner===p&&p.hold>.45||p.swing>0;
   f.up.legs.forEach((leg,k)=>{const s=k?-1:1,go=running?lift:0;leg.rotation.z=.35+swing*s*go;f.up.knees[k].rotation.z=-.7-Math.max(0,Math.cos(f.stride)*s)*.9*go;
    // standing tall in the line after a goal
    if(upright&&!running){leg.rotation.z=.04;f.up.knees[k].rotation.z=-.08;}});
   if(partying()&&p.sad){if(f.upper)f.upper.rotation.z=-.34;if(f.neck)f.neck.rotation.z=-.5;}else if(f.neck)f.neck.rotation.z=f.neck.userData.tilt||0;
   if(running){f.body.position.set(0,0,0);f.up.body.position.y=PLAYER*Math.abs(Math.cos(f.stride))*Math.min(.09,v/2500);}else f.up.body.position.y=0;
   f.body.visible=!stands;f.up.body.visible=stands;f.label.position.y=stands?2.9:2.3;f.up.body.rotation.y=f.angle;
   const offer=!!p.pose&&!running;
   for(const n of['fiveL','fiveR'])f.up.poses[n].visible=offer&&p.pose===n;
   f.up.poses.throw.visible=!running&&!offer&&p.swing>0;f.up.poses.run.visible=!!running||upright&&!offer;f.up.poses.hold.visible=!running&&!upright&&!offer&&!(p.swing>0);
  }
 };
 let rebuilt=0;
 players.forEach((p,i)=>{
  // a line change brings a new player to this place; when only the shirt is new, one man a frame changes
  if(figures[i].key!==figureKey(p)&&(figures[i].man!==manKey(p)||!rebuilt++)){
   const old=figures[i];
   // the model may already be in use in another place
   if(!figures.some((f,j)=>j!==i&&f===old))three.players.remove(old.root);
   const next=figures[i]=Object.assign(figureFor(p),{angle:old.angle,stride:old.stride,lean:old.lean,dive:old.dive,high:old.high,jump:old.jump});
   three.players.add(next.root);
   if(old.man===next.man&&old!==next&&!figures.includes(old))scrap(old);
  }
  pose(p,figures[i]);
 });
 benchParty(pose);
 pulledKeepers();
 const[bx,bz]=to3(ball.x,ball.y);ballMesh.position.set(bx,BALL+(ball.h||0),bz);
 // a ball being carried lies on the blade of the stick
 const carrier=figures[players.indexOf(ball.owner)];
 if(carrier){
  // on the blade of a stick, or in the goalkeeper's hands
  carrier.root.updateMatrixWorld(true);
  if(carrier.stick){aimStick(carrier,ball.owner);Object.values(carrier.poses).find(g=>g.visible).userData.spot.getWorldPosition(ballMesh.position);ballMesh.position.y=BALL;}
  else if(carrier.up.body.visible)carrier.up.poses.hold.userData.spot.getWorldPosition(ballMesh.position);
  else carrier.body.localToWorld(ballMesh.position.set(.62,.95,0));
 }
 // however the stick is drawn, the ball on it stays outside the netting
 if(carrier){
  const at={x:ball.x,y:ball.y,vx:ball.vx,vy:ball.vy,shot:ball.shot,h:ball.h};
  ball.x=ballMesh.position.x*U+W/2;ball.y=ballMesh.position.z*U+GY;ball.h=0;netBall(ball.owner.x,ball.owner.y);
  ballMesh.position.x=(ball.x-W/2)/U;ballMesh.position.z=(ball.y-GY)/U;Object.assign(ball,at);
 }
 ballRing.position.set(ballMesh.position.x,.03,ballMesh.position.z);
 moveReferees(dt,bx,bz);
 cheerCrowd(dt);
 updateScoreboard();
 const{renderer,scene,cam}=three,el=$('c'),w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 const size=renderer.getSize(new THREE.Vector2());
 if(size.x!==w||size.y!==h){renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
 keepSmooth();
 const star=!replay&&partying()&&party&&party.line[0];
 const atFans=star&&party.type==='fans'&&party.t>1.2;
 const lined=star&&!atFans&&!party.lap&&party.type!=='fans'&&party.t>HUDDLE;
 const[lx,lz]=atFans?to3(party.spot.x,party.spot.y):lined?to3(W/2+party.side*215,LINE_Y):star?to3(star.x,star.y):[bx,bz];
 focus+=(lx-focus)*Math.min(1,dt*3*speed);focusZ+=(lz-focusZ)*Math.min(1,dt*2*speed);
 // narrow screens need a wider angle to keep the play in frame
 const fov=Math.max(38,2*Math.atan(.62/cam.aspect)*180/Math.PI);
 if(Math.abs(cam.fov-fov)>.1){cam.fov=fov;cam.updateProjectionMatrix();}
 // in a hall seen from the bench side everything is mirrored from one side of the floor to the other
 const flip=arena.userData.flip?-1:1,fz=focusZ*flip,bb=bz*flip,aim=(from,to)=>{cam.position.set(from[0],from[1],from[2]*flip);cam.lookAt(to[0],to[1],to[2]*flip);};
 if(atFans){const k=Math.max(1,1.6/cam.aspect);aim([focus*.82,7.5*k,fz+13*k],[focus,1.3,fz-1]);}
 else if(lined){const k=Math.max(1,1.7/cam.aspect);aim([focus*.96,10.5*k,fz+15.5*k],[focus,.6,fz+.6]);}
 else if(star){
  // a low camera that closes in and drifts round the huddle
  const near=Math.min(1,party.t/2.4);
  aim([focus*.92-party.side*(1-near)*3,6.2-near*1.8,fz+11.5-near*3],[focus,1.2,fz]);
 }
 else if(camera===0){aim([focus*.75,14.5,22.8+fz*.25],[focus*.85,0,.6+fz*.35]);}
 else if(camera===1){aim([-38+focus*.35,13,0],[focus*.5+4,0,bb*.2]);}
 else if(camera===3){aim([focus,5.2,bb*.5+10.5],[focus,1.3,bb*.6]);}
 else{const k=Math.max(1,1.75/cam.aspect);aim([0,44*k,6],[0,0,.5]);}
 for(const r of arena.userData.roofs||[])r.roof.visible=camera!==0&&cam.position.y<r.low;
 renderer.render(scene,cam);
}
