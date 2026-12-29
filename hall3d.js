// A small turning model of a club's hall on the team card. One place is drawn for every spectator in the
// capacity. HALL_FACTS holds what could be read about the real hall (not seen in pictures); whatever is
// missing there, above all which sides have stands, is made up by the game.
let mini=null;
const hall3d=i=>`<figure class="hall3d" data-hall="${i}"></figure>`;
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
 name=mainName(name);const drawn=CREST_COLORS[nameHash(name)%CREST_COLORS.length],url=LOGOS.get(name);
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
// seated: seats in the capacity (the rest stand); floor: 'wood' or artificial; sides: [x, z, places in a row,
// share of the capacity]; arch: arched roof. Český florbal hall pages and Wikipedia, December 2026.
const HALL_FACTS={
 // 1. liga
 'TJ Sokol Vinohrady':{seated:406},
 'Slavia VŠ Plzeň':{seated:300},
 'SH ZŠ Palachova Brandýs n. L.':{floor:'wood'},
 'MSH Havířov':{seated:360},
 'SH VOŠ SOŠ SOU Kopřivnice':{seated:300, floor:'wood'},
 'SH ZŠ Kunratice':{seated:120},
 'SH VŠE':{seated:110, floor:'wood'},
 'SH SPŠ Zlín':{floor:'wood'},
 'SH Čajkaréna Olomouc':{seated:124, floor:'wood'},
 'SH Kbely':{seated:205},
 'SH Gymnázium Šumperk':{seated:150, floor:'wood'},
 'GAPA Arena (SH Třebeš)':{seated:400, floor:'wood'},
 'SH Štěrkoviště Otrokovice':{seated:450, floor:'wood'},
 'SH TJ Znojmo':{seated:388},
 // Národní liga
 'SH TJ Kobylisy':{seated:80},
 'SH Krupka':{seated:250},
 'SH Kutná Hora Klimeška':{seated:402, floor:'wood'},
 'SH Písek - oblouková':{seated:200, arch:true},
 'SH Kralupy nad Vltavou':{seated:100, floor:'wood'},
 'SH Milevsko':{seated:300},
 'SH SK Start Přerov':{seated:1500},
 'SH TJ Náchod':{seated:452, floor:'wood'},
 'SH ZŠ Osvobození Pelhřimov':{seated:250, floor:'wood', sides:[[1,0,20,200],[0,-1,40,50]]},
 'SH Domova mládeže Vysoké Mýto':{seated:400, floor:'wood'},
 'SH Stars Třinec':{seated:429, sides:[[0,-1,48,1]]},
 'MSH Litomyšl':{seated:200, floor:'wood'},
 'SH Gymnázium Orlová':{seated:100, floor:'wood'},
 'SH Spartak Hluk':{floor:'wood'},
 'ZŠ Palachova Brandýs n. L.':{floor:'wood'},
 // Divize, and the rest of Národní liga
 'ZŠ Rudná':{seated:200},
 'Tělocvična Gymnázia Říčany':{seated:332},
 'VUT CESA Brno':{seated:200},
 'SH Moravany u Brna':{seated:320},
 'SH Tatran Bohunice':{seated:280, floor:'wood'},
 'Bublina Arena':{seated:50},
 'SH Slaný - Háje':{seated:250},
 'SH Kadaň':{seated:500, floor:'wood'},
 'Lokomotiva D-Produkt Aréna':{seated:478, floor:'wood'},
 'Hala míčových sportů Liberec':{seated:0},
 'MSH Jablonec n. N.':{seated:300, floor:'wood'},
 'SC Železný Brod':{seated:95, floor:'wood'},
 'SH TJ Turnov':{floor:'wood'},
 'SH Jindřichův Hradec':{seated:750, floor:'wood'},
 'Marsch Arena':{seated:50},
 'SH České Budějovice':{floor:'wood'},
 'SH Strakonice':{seated:200},
 'SH ZŠ Rudná':{seated:200},
 'ZŠ Jiráskova Benešov':{seated:0},
 'SH TJ Spartak Soběslav':{seated:130},
 'SH Králův Dvůr':{seated:288},
 'TJ Lokomotiva České Budějovice':{seated:200, floor:'wood'},
 'SH Orlovna Rtyně v Podkrkonoší':{seated:120},
 'SH Předměřice n. L.':{seated:100, floor:'wood'},
 'HAGA Aréna':{floor:'wood'},
 'SH Gymnázium Trutnov':{seated:100, floor:'wood'},
 'SH ZŠ Strž Dvůr Králové n. L.':{seated:223,model:'dvur'},
 'Hala Borky':{floor:'wood'},
 'Sportovní areál Jičín':{seated:600, floor:'wood'},
 'ASVA Jaroměř':{seated:210},
 'SH Pulická Dobruška':{seated:210, floor:'wood'},
 'SH Blučina':{floor:'wood'},
 'SH TJ Jiskra Havlíčkův Brod':{floor:'wood'},
 'SH Skalka Česká Třebová':{seated:150, floor:'wood'},
 'SH TEZA Hodonín':{seated:500, floor:'wood'},
 'SH Na Bouchalkách Žďár nad Sázavou':{seated:300, floor:'wood'},
 'SH Hodonice':{seated:0},
 'SH Horní Suchá':{seated:50},
 'ABC Nový Jičín':{seated:80, floor:'wood'},
 'SH ZŠ Krnov':{seated:150, floor:'wood'},
 'SH SŠIEŘ Rožnov p. R.':{seated:250, floor:'wood'},
 'SC Naparia Hranice':{seated:400},
 'SH Gymnázium Uničov':{seated:200},
 // Superliga
 'Sportovní centrum Řepy':{seated:400},
 'SC Dubina Ostrava':{seated:500,sides:[[0,-1,56,1]]},
 'AMIX Aréna':{seated:600,floor:'wood'},
 'SH Jižní Město':{seated:260,sides:[[0,-1,48,1]]},
 'UNYP Arena':{seated:1087},
 'SH Dašická Pardubice':{seated:514,floor:'wood'},
 'SH Česká Lípa':{seated:300,floor:'wood'},
 'ČPP Aréna Ostrava':{seated:450},
 'SH BIOS Kladno':{seated:502},
 'SC Sluneta Ústí nad Labem':{seated:1000,floor:'wood'},
 // a fixed stand of 546 and a pull-out one of 252
 'Mattoni Arena, ball sports hall':{seated:560,floor:'wood',sides:[[0,-1,48,546],[0,1,36,252]],arch:true}
};
// without facts, small halls have one stand, bigger ones two, the biggest all four
function standPlan(cap,facts={}){
 const list=facts.sides||(cap<600?[[0,-1,48,1]]:cap<1100?[[0,-1,48,1],[0,1,48,1]]:[[0,-1,48,2],[0,1,48,2],[-1,0,24,1],[1,0,24,1]]);
 const all=list.reduce((s,x)=>s+x[3],0);let left=cap;
 const sides=list.map(([sx,sz,per,share],i)=>{const places=i===list.length-1?left:Math.round(cap*share/all);left-=places;return{sx,sz,per,places,rows:Math.max(1,Math.ceil(places/per))};});
 return{sides};
}
function buildHall(cap,[a,b],facts={}){
 if(facts.model==='dvur')return buildDvur(cap,facts);
 const g=new THREE.Group();
 const mat=color=>new THREE.MeshLambertMaterial({color});
 const box=(w,h,d,color,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);g.add(m);return m;};
 const{sides}=standPlan(cap,facts),floor=facts.floor==='wood'?'#c4915a':'#2f6fb3';
 const reach=(sx,sz)=>{const s=sides.find(s=>s.sx===sx&&s.sz===sz);return s?s.rows*.95+2:3;};
 const left=20+reach(-1,0),right=20+reach(1,0),back=10+reach(0,-1),front=10+reach(0,1);
 box(left+right,.6,back+front,'#3a4558',(right-left)/2,-.35,(front-back)/2);
 // rink, boards, lines and goals; the match view brings its own
 if(!facts.match){box(40,.1,20,floor,0,0,0);
 for(const s of[-1,1]){box(40.4,.7,.25,'#f2f4f8',0,.35,s*10.1);box(.25,.7,20.4,'#f2f4f8',s*20.1,.35,0);
  box(4,.04,5,'#f2f4f8',s*15,.07,0);box(3.2,.05,4.2,floor,s*15,.08,0);box(1,1.1,1.8,'#d9352b',s*17,.6,0);}
 box(.18,.04,20,'#f2f4f8',0,.07,0);}
 // stands: steps, a wall behind them, then seats and, above the seats, standing places
 const seats=new THREE.InstancedMesh(new THREE.BoxGeometry(.55,.55,.55),mat('#ffffff'),cap),o=new THREE.Object3D(),colour=[new THREE.Color(a),new THREE.Color(b)];
 const seated=Math.min(cap,facts.seated??cap),quota=sides.map(s=>Math.round(s.places*seated/cap));
 let n=0;
 sides.forEach(({sx,sz,per,places,rows},i)=>{
  const len=per*.82;
  let done=0;
  for(let r=0;r<rows;r++){
   const out=(sz?11.4:21.4)+r*.95,y=.25+r*.5;
   if(sz)box(len,y,.95,'#77839a',0,y/2,sz*out);else box(.95,y,len,'#77839a',sx*out,y/2,0);
   for(let k=0;k<per&&done<places&&n<cap;k++,done++,n++){
    const along=(k-(per-1)/2)*.82,stands=done>=quota[i];
    o.position.set(sz?along:sx*out,y+(stands?.55:.28),sz?sz*out:along);
    o.scale.set(stands?.6:1,stands?2:1,stands?.6:1);o.updateMatrix();
    seats.setMatrixAt(n,o.matrix);seats.setColorAt(n,stands?new THREE.Color('#d5dae3'):colour[Math.floor(k/6)%4===3?1:0]);
   }
  }
  const top=rows*.5+1.4,out=(sz?11.4:21.4)+rows*.95;
  if(sz)box(len+1,top,.4,a,0,top/2,sz*out);else box(.4,top,len+1,a,sx*out,top/2,0);
 });
 seats.count=n;g.add(seats);
 // beams of an arched roof, open so that the inside stays visible
 if(facts.arch&&!facts.match){
  const half=(back+front)/2;
  for(const x of[-20,-10,0,10,20]){
   const rib=new THREE.Mesh(new THREE.TorusGeometry(half,.16,5,40,Math.PI),mat('#b58a5c'));
   rib.rotation.y=Math.PI/2;rib.scale.y=9/half;rib.position.set(x,0,(front-back)/2);g.add(rib);
  }
 }
 // turn around the middle of the building
 const holder=new THREE.Group();g.position.set(-(right-left)/2,0,-(front-back)/2);holder.add(g);
 holder.userData={radius:Math.hypot(left+right,back+front)/2,seats:n};
 return holder;
}
// Dvůr Králové, built from the user's photos of the hall: blue seats in four blocks with stairs between them,
// a gallery on both long sides, green posts, white walls over a dark base and an arched wooden roof.
function buildDvur(cap,facts){
 const g=new THREE.Group();
 const mat=color=>new THREE.MeshLambertMaterial({color});
 const box=(w,h,d,color,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);g.add(m);return m;};
 // one-sided, so the wall nearest the camera disappears as the hall turns
 const pane=(w,h,color,x,y,z,turn)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat(color));m.position.set(x,y,z);m.rotation.y=turn;g.add(m);return m;};
 const back=-16,front=12.6,wide=44,mid=(back+front)/2,half=(front-back)/2;
 box(wide,.6,front-back,'#6f7278',0,-.35,mid);
 // the floor: grey all over, boards, lines and goals
 if(!facts.match){box(40,.1,20,'#95989c',0,0,0);
 for(const s of[-1,1]){box(40.4,.7,.2,'#1c2130',0,.35,s*10.1);box(.2,.7,20.4,'#1c2130',s*20.1,.35,0);
  box(4,.04,5,'#f2f4f8',s*15,.08,0);box(3.6,.05,4.6,'#95989c',s*15,.09,0);box(1,1.1,1.8,'#d9352b',s*17,.6,0);}
 box(.15,.02,20,'#f2f4f8',0,.08,0);}
 for(const[w,z,turn]of[[wide,back,0],[wide,front,Math.PI]]){
  const inward=turn?-1:1;
  pane(w,8,'#ece9e1',0,4,z,turn);pane(w,2.6,'#1f3350',0,1.3,z+.03*inward,turn);
  for(let x=-17;x<=17;x+=6.8){pane(3.2,1.5,'#39465a',x,6.2,z+.05*inward,turn);pane(.12,1.5,'#ece9e1',x,6.2,z+.07*inward,turn);}
 }
 for(const[x,turn]of[[-wide/2,Math.PI/2],[wide/2,-Math.PI/2]]){
  const inward=x<0?1:-1;
  pane(front-back,8,'#ece9e1',x,4,mid,turn);pane(front-back,2.6,'#4b535f',x+.03*inward,1.3,mid,turn);
  pane(7,1.4,'#fff6c9',x+.05*inward,6.4,mid,turn);
 }
 pane(9,2.2,'#8a5a33',-wide/2+.08,1.2,-4,Math.PI/2);
 // galleries with green railings; adverts hang on the one opposite the seats
 // the gallery over the seats stops short of the end walls, so the stairs can join it from the side
 const gallery=(z,dir)=>{const end=dir>0?19.1:21.8,edge=z+dir*.85;box(end*2,.25,1.7,'#d8d5cd',0,3.75,z);
  box(end*2,.09,.09,'#1f6b55',0,4.85,edge);for(const x of[-end,end])box(.09,1,.09,'#1f6b55',x,4.35,edge);
  for(let x=-21.5;x<=21.5;x+=.9)if(Math.abs(x)<end)box(.07,1,.07,'#1f6b55',x,4.35,edge);};
 gallery(back+.85,1);
 // the near gallery would hide the play from the match camera
 if(!facts.match)gallery(front-.85,-1);
 ['#ffffff','#f2c531','#1d4fa0','#ffffff','#c9312b','#ffffff','#1d4fa0','#f2c531'].forEach((c,i)=>facts.match||pane(3.6,.7,c,-17.5+i*5,3.3,front-1.72,Math.PI));
 // four blocks of seats: [seats in a row, rows]
 const seated=Math.min(cap,facts.seated??cap),o=new THREE.Object3D(),blocks=[[13,5],[13,5],[9,5],[12,4]],gaps=[1.8,4,1.8],step=.62;
 const all=new THREE.InstancedMesh(new THREE.BoxGeometry(.46,.5,.46),mat('#ffffff'),cap),blue=new THREE.Color('#2450b5'),standing=new THREE.Color('#d5dae3');
 let n=0,x=-18.4;
 const place=(px,py,pz,colour,sx,sy)=>{o.position.set(px,py,pz);o.scale.set(sx,sy,sx);o.updateMatrix();all.setMatrixAt(n,o.matrix);all.setColorAt(n,colour);n++;};
 blocks.forEach(([per,rows],i)=>{
  const w=per*step;
  for(let r=0;r<rows;r++){
   const z=-11.2-r*.9,y=.25+r*.45;
   box(w+.1,y,.9,'#9b9a94',x+w/2,y/2,z);
   for(let k=0;k<per&&n<seated;k++){box(.46,.4,.1,'#2450b5',x+step*(k+.5),y+.55,z-.24);place(x+step*(k+.5),y+.18,z,blue,1,.5);}
  }
  x+=w;
  if(i===0||i===2)for(let r=0;r<9;r++)box(gaps[i]-.2,.22*(r+1),.45,'#b7a47e',x+gaps[i]/2,.11*(r+1),-11-r*.45);
  if(i===1){box(1.3,2.4,.1,'#1f6b55',x+2.4,1.2,back+.1);}
  if(i<3){if(i===1)for(const px of[x+.5,x+3.5]){box(.22,6.6,.22,'#1f6b55',px,3.3,-14.2);}x+=gaps[i];}
 });
 // the rest of the capacity stands on the two galleries
 for(let k=0;n<cap;k++){
  const row=Math.floor(k/82),side=row%2,z=side?front-1.45+(row>>1)*.5:back+1.45-(row>>1)*.5;
  const hidden=side&&facts.match;
  place(-18.6+(k%82)*.459,4.4,z,standing,hidden?0:.6,hidden?0:2);
 }
 all.count=n;g.add(all);
 // a green spiral stair up to the gallery at each end of the seats
 for(const end of[-1,1]){
  const cx=end*20.4,cz=-14.3,steps=18,rise=3.75/steps;
  box(.22,4.9,.22,'#1f6b55',cx,2.45,cz);
  for(let i=1;i<=steps;i++){
   const t=-Math.PI/2+end*(steps-i)/steps*Math.PI*3,y=i*rise,dx=Math.cos(t),dz=Math.sin(t);
   box(1.25,.1,.5,i===steps?'#d8d5cd':'#2a8a6c',cx+dx*.66,y,cz+dz*.66).rotation.y=-t;
   box(.08,1,.08,'#1f6b55',cx+dx*1.27,y+.5,cz+dz*1.27);
   const u=t+end*Math.PI/12,len=1.27*Math.PI/6+.06;
   box(.08,.08,len,'#1f6b55',cx+Math.cos(u)*1.27,y+1-rise/2,cz+Math.sin(u)*1.27).rotation.y=-u;
  }
  // the top step faces along the gallery, so people walk straight off it
  box(1.55,.25,1.7,'#d8d5cd',end*19.875,3.75,-15.15);
  box(1.3,.09,.09,'#1f6b55',end*19.75,4.75,-14.3);
  // the far handrail turns at the top of the stairs and runs into the wall
  box(.09,.09,.5,'#1f6b55',cx,4.75,-15.76);box(.09,.9,.09,'#1f6b55',cx,4.3,-15.95);
 }
 // arched beams of the wooden roof
 if(!facts.match){
 for(let px=-wide/2+.3;px<=wide/2;px+=(wide-.6)/6){
  const rib=new THREE.Mesh(new THREE.TorusGeometry(half,.24,5,40,Math.PI),mat('#8b5a32'));
  rib.rotation.y=Math.PI/2;rib.scale.y=4/half;rib.position.set(px,7.6,mid);g.add(rib);
 }
 for(const[dz,py]of[[0,11.6],[-half*.7,10.45],[half*.7,10.45]])box(wide-.6,.16,.16,'#a8774a',0,py,mid+dz);
 }
 const holder=new THREE.Group();g.position.set(0,0,-mid);holder.add(g);
 holder.userData={radius:Math.hypot(wide,front-back)/2,seats:n};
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
  mini.scene=new THREE.Scene();mini.hall=buildHall(cap,colours,HALL_FACTS[hallName(+at.dataset.hall)]);mini.scene.add(mini.hall);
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
