// A small turning model of a club's hall on the team card. One seat is drawn for every place in the
// capacity; the layout of the stands is made up by the game and is not the real building.
let mini=null;
const hall3d=i=>`<figure class="hall3d" data-hall="${i}"><figcaption>3D model in the colours of the club logo, one seat for each place. The layout is illustrative, not the real building.</figcaption></figure>`;
// The two main colours of a picture, from its RGBA pixels. Strong colours count for more than
// white, black and grey, so a white background does not win.
function mainColours(px){
 const found=new Map(),white=i=>px[i+3]>=128&&px[i]>235&&px[i+1]>235&&px[i+2]>235;
 // a white corner means a white background, which is not one of the club's colours
 const paper=white(0);
 for(let i=0;i<px.length;i+=4){
  if(px[i+3]<128||paper&&white(i))continue;
  const key=(px[i]>>5)<<6|(px[i+1]>>5)<<3|(px[i+2]>>5),f=found.get(key)||[0,0,0,0];
  f[0]++;f[1]+=px[i];f[2]+=px[i+1];f[3]+=px[i+2];found.set(key,f);
 }
 const list=[...found.values()].map(([n,r,g,b])=>{const c=[r/n,g/n,b/n],hi=Math.max(...c),sat=hi?(hi-Math.min(...c))/hi:0;return{c,n,score:n*(.12+(hi>60?sat:0))};}).sort((x,y)=>y.score-x.score);
 if(!list.length)return null;
 const total=list.reduce((s,x)=>s+x.n,0),a=list[0].c,far=x=>Math.hypot(x.c[0]-a[0],x.c[1]-a[1],x.c[2]-a[2])>110;
 const b=list.find(x=>x.n>total*.04&&far(x))?.c||(a[0]+a[1]+a[2]>480?[34,42,58]:[255,255,255]);
 return[a,b].map(c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''));
}
// a club with a logo takes its colours from it; the others keep the colours of their drawn crest
const LOGO_COLOURS=new Map();
function hallColours(name){
 const drawn=CREST_COLORS[nameHash(name)%CREST_COLORS.length],url=LOGOS.get(name);
 if(!url)return drawn;
 if(!LOGO_COLOURS.has(url)){
  LOGO_COLOURS.set(url,null);
  const img=new Image();
  img.onload=()=>{
   try{
    const c=document.createElement('canvas');c.width=c.height=64;
    const x=c.getContext('2d');x.drawImage(img,0,0,64,64);
    LOGO_COLOURS.set(url,mainColours(x.getImageData(0,0,64,64).data));mountHall();
   }catch(e){/* a page opened from a file may not read the picture */}
  };
  img.src=url;
 }
 return LOGO_COLOURS.get(url)||drawn;
}
// small halls have one stand, bigger ones two, the biggest all four
function standPlan(cap){
 const sides=cap<600?[[0,-1,48]]:cap<1100?[[0,-1,48],[0,1,48]]:[[0,-1,48],[0,1,48],[-1,0,24],[1,0,24]];
 const per=sides.reduce((s,x)=>s+x[2],0);
 return{sides,rows:Math.max(1,Math.ceil(cap/per))};
}
function buildHall(cap,[a,b]){
 const g=new THREE.Group();
 const mat=color=>new THREE.MeshLambertMaterial({color});
 const box=(w,h,d,color,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);g.add(m);return m;};
 const{sides,rows}=standPlan(cap),deep=rows*.95+2;
 const has=(sx,sz)=>sides.some(s=>s[0]===sx&&s[1]===sz);
 const left=has(-1,0)?20+deep:23,right=has(1,0)?20+deep:23,back=has(0,-1)?10+deep:13,front=has(0,1)?10+deep:13;
 box(left+right,.6,back+front,'#3a4558',(right-left)/2,-.35,(front-back)/2);
 // rink, boards, lines and goals
 box(40,.1,20,'#2f6fb3',0,0,0);
 for(const s of[-1,1]){box(40.4,.7,.25,'#f2f4f8',0,.35,s*10.1);box(.25,.7,20.4,'#f2f4f8',s*20.1,.35,0);
  box(4,.04,5,'#f2f4f8',s*15,.07,0);box(3.2,.05,4.2,'#2f6fb3',s*15,.08,0);box(1,1.1,1.8,'#d9352b',s*17,.6,0);}
 box(.18,.04,20,'#f2f4f8',0,.07,0);
 // stands: steps, a wall behind them and the seats
 const seats=new THREE.InstancedMesh(new THREE.BoxGeometry(.55,.55,.55),mat('#ffffff'),cap),o=new THREE.Object3D(),colour=[new THREE.Color(a),new THREE.Color(b)];
 let n=0;
 for(let r=0;r<rows;r++)for(const[sx,sz,count]of sides){
  const out=(sz?11.4:21.4)+r*.95,y=.25+r*.5,len=count*.82;
  if(sz)box(len,y,.95,'#77839a',0,y/2,sz*out);else box(.95,y,len,'#77839a',sx*out,y/2,0);
  for(let k=0;k<count&&n<cap;k++,n++){
   const along=(k-(count-1)/2)*.82;
   o.position.set(sz?along:sx*out,y+.28,sz?sz*out:along);o.updateMatrix();
   seats.setMatrixAt(n,o.matrix);seats.setColorAt(n,colour[Math.floor(k/6)%4===3?1:0]);
  }
 }
 seats.count=n;g.add(seats);
 const top=rows*.5+1.4;
 for(const[sx,sz,count]of sides){const out=(sz?11.4:21.4)+rows*.95;
  if(sz)box(count*.82+1,top,.4,a,0,top/2,sz*out);else box(.4,top,count*.82+1,a,sx*out,top/2,0);}
 // turn around the middle of the building
 const holder=new THREE.Group();g.position.set(-(right-left)/2,0,-(front-back)/2);holder.add(g);
 holder.userData={radius:Math.hypot(left+right,back+front)/2,seats:n};
 return holder;
}
function mountHall(){
 const at=document.querySelector?.('.teamcard .hall3d');
 if(!at||typeof THREE==='undefined')return;
 const c=G.clubs[+at.dataset.hall],name=c.name,cap=clubCapacity(+at.dataset.hall);
 if(!mini){
  try{mini={renderer:new THREE.WebGLRenderer({antialias:true,alpha:true})};}catch(e){return;}
  mini.renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
  mini.cam=new THREE.PerspectiveCamera(30,2,1,600);mini.angle=.6;
 }
 const colours=hallColours(name),key=name+'|'+cap+'|'+colours;
 if(mini.key!==key){
  mini.scene?.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
  mini.scene=new THREE.Scene();mini.hall=buildHall(cap,colours);mini.scene.add(mini.hall);
  mini.scene.add(new THREE.HemisphereLight(0xffffff,0x39455c,.85));
  const sun=new THREE.DirectionalLight(0xffffff,.5);sun.position.set(20,40,15);mini.scene.add(sun);
  mini.key=key;
 }
 const canvas=mini.renderer.domElement;
 at.prepend(canvas);
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let width=0,last=0;
 cancelAnimationFrame(mini.frame);
 const draw=time=>{
  if(!canvas.isConnected)return;
  if(at.clientWidth&&at.clientWidth!==width){
   width=at.clientWidth;const w=Math.min(520,width),h=Math.round(w*.5);
   mini.renderer.setSize(w,h);mini.cam.aspect=w/h;
  }
  if(!still&&last)mini.angle+=Math.min(50,time-last)*.00035;
  last=time;
  const d=mini.hall.userData.radius*(mini.cam.aspect<1.6?3:2.75);
  mini.hall.rotation.y=mini.angle;
  mini.cam.position.set(0,d*.55,d*.83);mini.cam.lookAt(0,-1,0);mini.cam.updateProjectionMatrix();
  mini.renderer.render(mini.scene,mini.cam);
  mini.frame=requestAnimationFrame(draw);
 };
 mini.frame=requestAnimationFrame(draw);
}
