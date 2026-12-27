// 3D view of the match, drawn with three.js
const CAMERAS=['TV','Behind goal','Overhead'];
let camera=0,three=null,figures=[],referees=[],ballMesh,focus=0;
const U=20,to3=(x,y)=>[(x-W/2)/U,(y-GY)/U];

const paint=color=>new THREE.MeshLambertMaterial({color});
function add(parent,geo,mat,x,y,z){
 const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
function texture(w,h,drawIt){
 const c=document.createElement('canvas');c.width=w;c.height=h;drawIt(c.getContext('2d'));
 return new THREE.CanvasTexture(c);
}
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
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a1018);
 scene.add(new THREE.HemisphereLight(0xffffff,0x304050,.75));
 const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(8,30,14);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-30,right:30,top:20,bottom:-20});scene.add(sun);
 ballMesh=add(scene,new THREE.SphereGeometry(.28,14,10),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x777777}),0,.28,0);
 three={renderer,scene,cam:new THREE.PerspectiveCamera(45,16/9,.5,300),players:new THREE.Group()};
 scene.add(three.players);
 referees=[-1,1].map(referee);
 return true;
}
function figure(p){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);
 const shirt=paint(p.t?(p.gk?0x8f1f1a:0xe5342b):(p.gk?0xb07d00:0xffc400)),skin=paint(0xd9a98a),black=paint(0x1c232c);
 const legs=[-.25,.25].map(z=>{
  const hip=new THREE.Group();hip.position.set(0,p.gk?.65:1.05,z);body.add(hip);
  add(hip,new THREE.CylinderGeometry(.16,.13,p.gk?.6:1,8),black,0,p.gk?-.3:-.5,0);return hip;
 });
 const top=p.gk?1.25:1.7;
 add(body,new THREE.CylinderGeometry(p.gk?.55:.45,p.gk?.45:.34,1.15,10),shirt,0,top,0);
 add(body,new THREE.SphereGeometry(.33,14,10),skin,0,top+.92,0);
 for(const z of[-.55,.55]){const arm=add(body,new THREE.CylinderGeometry(.11,.11,.85,6),shirt,.3,top+.1,z);arm.rotation.z=.8;}
 if(!p.gk){
  // the figure faces +x, so the stick reaches forward, on the side it is held
  const side=p.hand==='R'?.35:-.35;
  const shaft=add(body,new THREE.CylinderGeometry(.05,.05,1.75,6),black,.72,.78,side);shaft.rotation.z=.75;
  add(body,new THREE.BoxGeometry(.42,.16,.08),paint(0xffffff),1.4,.12,side);
 }
 const tag=texture(256,64,g=>{
  g.font='600 34px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=7;g.strokeStyle='#0b1420';const w=p.name.split(' '),n=w[0]+' '+w.pop();g.strokeText(n,128,32);g.fillStyle='#fff';g.fillText(n,128,32);
 });
 const label=new THREE.Sprite(new THREE.SpriteMaterial({map:tag,depthTest:false}));
 label.scale.set(3.2,.8,1);label.position.y=top+1.75;root.add(label);
 const ring=add(root,new THREE.RingGeometry(.75,.95,28),new THREE.MeshBasicMaterial({color:0xffffff}),0,.04,0);ring.rotation.x=-Math.PI/2;ring.castShadow=false;
 three.players.add(root);
 return{id:p.id,root,body,legs,ring,angle:p.t?Math.PI:0,stride:0};
}
function referee(side){
 const root=new THREE.Group(),shirt=paint(0x2fb457),black=paint(0x1c232c);
 for(const z of[-.22,.22])add(root,new THREE.CylinderGeometry(.14,.12,1,8),black,0,.5,z);
 add(root,new THREE.CylinderGeometry(.38,.3,1.1,10),shirt,0,1.55,0);
 add(root,new THREE.SphereGeometry(.3,12,8),paint(0xd9a98a),0,2.35,0);
 three.scene.add(root);return{root,side,x:side*6};
}
function startView(level,club){
 const ok=initView();
 $('stage').classList.toggle('flat',!ok);
 if(!ok){$('feed').innerHTML='<li>3D graphics could not start. Use Skip to result.</li>';return;}
 buildArena(three.scene,level,club);
 // free the previous match's figures
 disposeAll(three.players);three.players.clear();
 figures=players.map(figure);focus=0;
}
function drawView(dt){
 if(!three)return;
 const moving=state==='play';
 players.forEach((p,i)=>{
  // a line change brings a new player to this place
  if(figures[i].id!==p.id){const old=figures[i];disposeAll(old.root);three.players.remove(old.root);figures[i]=Object.assign(figure(p),{angle:old.angle});}
  const f=figures[i],[x,z]=to3(p.x,p.y),v=moving?Math.hypot(p.vx,p.vy):0;
  f.root.position.set(x,0,z);
  // turn smoothly towards the running direction
  const want=-Math.atan2(p.fy,p.fx),diff=Math.atan2(Math.sin(want-f.angle),Math.cos(want-f.angle));
  f.angle+=diff*Math.min(1,dt*12);f.body.rotation.y=f.angle;
  f.stride+=v*dt*.06*(speed>1?.6:1);
  const swing=Math.sin(f.stride)*Math.min(.8,v/220);
  f.legs[0].rotation.z=swing;f.legs[1].rotation.z=-swing;
  f.ring.visible=ball.owner===p;
 });
 const[bx,bz]=to3(ball.x,ball.y);ballMesh.position.set(bx,.28,bz);
 // the two referees follow play along opposite sides
 for(const r of referees){
  if(moving)r.x+=(clamp(bx+r.side*5,-19,19)-r.x)*Math.min(1,dt*1.5*speed);
  r.root.position.set(r.x,0,r.side*12.4);
 }
 updateScoreboard();
 const{renderer,scene,cam}=three,el=$('c'),w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 const size=renderer.getSize(new THREE.Vector2());
 if(size.x!==w||size.y!==h){renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
 focus+=(bx-focus)*Math.min(1,dt*3*speed);
 // narrow screens need a wider angle to keep the play in frame
 const fov=Math.max(38,2*Math.atan(.62/cam.aspect)*180/Math.PI);
 if(Math.abs(cam.fov-fov)>.1){cam.fov=fov;cam.updateProjectionMatrix();}
 if(camera===0){cam.position.set(focus*.7,17,27);cam.lookAt(focus*.8,0,.6);}
 else if(camera===1){cam.position.set(-38+focus*.35,13,0);cam.lookAt(focus*.5+4,0,bz*.2);}
 else{const k=Math.max(1,1.75/cam.aspect);cam.position.set(0,44*k,6);cam.lookAt(0,0,.5);}
 renderer.render(scene,cam);
}
