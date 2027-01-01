// A small turning model of a club's hall on the team card. One place is drawn for every spectator in the
// capacity. HALL_FACTS holds what could be read about the real hall (not seen in pictures); whatever is
// missing there, above all which sides have stands, is made up by the game.
let mini=null;
const hall3d=i=>`<figure class="hall3d" data-hall="${i?hallClub(i):0}"></figure>`;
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
// a club whose colours are known wears them; another one takes them from its logo, or else from its drawn crest
const LOGO_COLOURS=new Map();
function hallColours(name){
 name=mainName(name);const own=clubColours(name);if(own)return own;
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
 // Superliga; model: built from the user's photos
 'Sportovní centrum Řepy':{seated:400,model:'repy'},
 'SC Dubina Ostrava':{seated:500,model:'dubina'},
 'AMIX Aréna':{seated:600,model:'amix'},
 'SH Jižní Město':{seated:260,model:'jizni'},
 'UNYP Arena':{seated:1087,model:'unyp'},
 'SH Dukla Liberec':{model:'dukla'},
 'Starez Aréna Vodova, Hala 1':{model:'vodova1'},
 'Starez Aréna Vodova, Hala 2':{model:'vodova2'},
 'SH Dašická Pardubice':{seated:514,model:'dasicka'},
 'SH Česká Lípa':{seated:300,model:'lipa'},
 'ČPP Aréna Ostrava':{seated:450,model:'cpp'},
 'SH BIOS Kladno':{seated:502,model:'bios'},
 'SC Sluneta Ústí nad Labem':{seated:1000,model:'sluneta'},
 // a fixed stand of 546 and a pull-out one of 252
 'Mattoni Arena, ball sports hall':{seated:560,model:'mattoni'}
};
// without facts, small halls have one stand, bigger ones two, the biggest all four
function standPlan(cap,facts={}){
 const list=facts.sides||(cap<600?[[0,-1,48,1]]:cap<1100?[[0,-1,48,1],[0,1,48,1]]:[[0,-1,48,2],[0,1,48,2],[-1,0,24,1],[1,0,24,1]]);
 const all=list.reduce((s,x)=>s+x[3],0);let left=cap;
 const sides=list.map(([sx,sz,per,share],i)=>{const places=i===list.length-1?left:Math.round(cap*share/all);left-=places;return{sx,sz,per,places,rows:Math.max(1,Math.ceil(places/per))};});
 return{sides};
}
// four walls from floor level `from` up to h, each seen only from inside, so none ever hides the floor
function walling(g,x0,x1,z0,z1,from,h,colour){
 const mat=new THREE.MeshLambertMaterial({color:colour}),y=(from+h)/2,mx=(x0+x1)/2,mz=(z0+z1)/2;
 for(const[w,x,z,turn]of[[x1-x0,mx,z0,0],[x1-x0,mx,z1,Math.PI],[z1-z0,x0,mz,Math.PI/2],[z1-z0,x1,mz,-Math.PI/2]]){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h-from),mat);m.position.set(x,y,z);m.rotation.y=turn;g.add(m);
 }
}
// a flat ceiling, seen only from below
function ceiling(g,x0,x1,z0,z1,h,colour){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshLambertMaterial({color:colour,emissive:new THREE.Color(colour).multiplyScalar(.35)}));
 m.rotation.x=Math.PI/2;m.position.set((x0+x1)/2,h,(z0+z1)/2);g.add(m);
}
// everything added since `cut` is the roof: the team card goes without it, and the match view shows it
// only while the camera is below `low`, so that it never comes between the camera and the floor
function roofed(g,cut,match,low){
 const items=g.children.slice(cut);for(const m of items)g.remove(m);
 if(!match)return;
 // hidden until the match view finds a camera that may see it
 const roof=new THREE.Group();roof.name='roof';roof.visible=false;roof.userData.low=low;for(const m of items)roof.add(m);g.add(roof);
}
function buildHall(cap,[a,b],facts={}){
 if(facts.model==='dvur')return buildDvur(cap,facts);
 if(facts.model==='dubina')return buildDubina(cap,facts);
 if(facts.model==='unyp')return buildUnyp(cap,facts);
 if(facts.model==='amix')return buildAmix(cap,facts);
 if(PHOTO_HALLS[facts.model])return buildPhoto(cap,facts,PHOTO_HALLS[facts.model]);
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
 // the building round it, and its roof
 const h=Math.max(9,...sides.map(s=>s.rows*.5+4));
 walling(g,-left,right,-back,front,0,h,'#c9ced8');
 const cut=g.children.length,half=(back+front)/2,mid=(front-back)/2;
 ceiling(g,-left,right,-back,front,h+(facts.arch?.3:0),'#8a94a6');
 for(const x of[-20,-10,0,10,20]){
  if(facts.arch){
   const rib=new THREE.Mesh(new THREE.TorusGeometry(half,.16,5,40,Math.PI),mat('#b58a5c'));
   rib.rotation.y=Math.PI/2;rib.scale.y=2.5/half;rib.position.set(x,h-2.5,mid);g.add(rib);
  }else box(.3,.4,back+front,'#5b6069',x,h-.3,mid);
  for(const z of[-6,6])box(1.4,.12,.8,'#fdfbe8',x,h-.6,z);
 }
 roofed(g,cut,facts.match,h-(facts.arch?2.6:.7));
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
 walling(g,-wide/2-.04,wide/2+.04,back-.04,front+.04,8,11.9,'#ece9e1');
 // arched beams of the wooden roof
 const cut=g.children.length;
 ceiling(g,-wide/2,wide/2,back,front,11.9,'#a8774a');
 for(let px=-wide/2+.3;px<=wide/2;px+=(wide-.6)/6){
  const rib=new THREE.Mesh(new THREE.TorusGeometry(half,.24,5,40,Math.PI),mat('#8b5a32'));
  rib.rotation.y=Math.PI/2;rib.scale.y=4/half;rib.position.set(px,7.6,mid);g.add(rib);
 }
 for(const[dz,py]of[[0,11.6],[-half*.7,10.45],[half*.7,10.45]])box(wide-.6,.16,.16,'#a8774a',0,py,mid+dz);
 roofed(g,cut,facts.match,7.6);
 const holder=new THREE.Group();g.position.set(0,0,-mid);holder.add(g);
 holder.userData={radius:Math.hypot(wide,front-back)/2,seats:n};
 return holder;
}
// SC Dubina in Ostrava, built from the user's photo: a light blue floor, black boards, wooden bench tiers
// under a balcony on one long side, a gallery over wood panelling on the other, white walls, a high band
// of windows under the arch at each end and a roof of grey steel trusses with ducts and nets.
function buildDubina(cap,facts){
 const g=new THREE.Group();
 const mat=color=>new THREE.MeshLambertMaterial({color});
 const box=(w,h,d,color,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);g.add(m);return m;};
 // one-sided, so the wall nearest the camera disappears as the hall turns
 const pane=(w,h,color,x,y,z,turn)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat(color));m.position.set(x,y,z);m.rotation.y=turn;g.add(m);return m;};
 const sign=(i,w,h,x,y,z,turn)=>{const m=pane(w,h,'#ffffff',x,y,z,turn);m.material.map=adTexture(i);return m;};
 const rod=(a,b,r,color)=>{
  const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),5),mat(color));
  m.position.set(...a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(m);return m;
 };
 const half=17.2,wide=46.4,wood='#a9764a',white='#e9ebe8',steel='#7d858f',rail='#3a414c';
 box(wide,.6,half*2,'#5d6672',0,-.35,0);
 if(!facts.match){box(40,.1,20,'#8fc4d8',0,0,0);
 for(const s of[-1,1]){box(40.4,.7,.2,'#15171c',0,.35,s*10.1);box(.2,.7,20.4,'#15171c',s*20.1,.35,0);
  box(4,.04,5,'#f2c531',s*15,.08,0);box(3.6,.05,4.6,'#8fc4d8',s*15,.09,0);box(1,1.1,1.8,'#d9352b',s*17,.6,0);}
 box(.15,.02,20,'#f2f4f8',0,.08,0);}
 // long walls: wood below, white above
 for(const[z,turn]of[[-half,0],[half,Math.PI]]){
  const inward=turn?-1:1;
  pane(wide,8,white,0,4,z,turn);pane(wide,3,wood,0,1.5,z+.03*inward,turn);
  for(let x=-18;x<=18;x+=12)pane(1.6,2.2,'#22262e',x,1.1,z+.05*inward,turn);
 }
 // end walls with their boards of adverts, a door, and the arched windows above
 for(const[x,turn]of[[-wide/2,Math.PI/2],[wide/2,-Math.PI/2]]){
  const inward=x<0?1:-1;
  pane(half*2,8,white,x,4,0,turn);pane(half*2,3.1,wood,x+.03*inward,1.55,0,turn);
  for(let k=0;k<6;k++)sign(k+2,3.6,.7,x+.07*inward,2.6,-9.5+k*3.8,turn);
  pane(2.4,2.1,'#1d2027',x+.05*inward,1.05,7,turn);
  for(const z of[-10,-3.5,3.5,10])pane(.12,4.6,'#c9ccca',x+.04*inward,5.5,z,turn);
  const arch=new THREE.Shape();arch.moveTo(-half,0);
  for(let i=1;i<=24;i++){const t=Math.PI*(1-i/24);arch.lineTo(Math.cos(t)*half,Math.sin(t)*3.8);}
  const glass=new THREE.Mesh(new THREE.ShapeGeometry(arch),new THREE.MeshBasicMaterial({color:'#dbe9f3'}));
  glass.position.set(x,8,0);glass.rotation.y=turn;g.add(glass);
  for(let z=-14;z<=14;z+=2)pane(.1,3.8*Math.sqrt(1-(z/half)**2),'#8b939d',x+.05*inward,8+1.9*Math.sqrt(1-(z/half)**2),z,turn);
 }
 // the balconies: a slab, a railing and adverts along the edge
 const balcony=(dir)=>{
  const edge=dir*14.8;box(wide-.4,.3,2.4,'#c9cbc6',0,3.15,dir*16);
  box(wide-.4,.08,.08,rail,0,4.35,edge);for(let x=-22.8;x<=22.8;x+=1.2)box(.06,1.1,.06,rail,x,3.8,edge);
  for(let k=0;k<10;k++)sign(k,4,.65,-18+k*4,3.35,edge-dir*.06,dir>0?Math.PI:0);
  for(let x=-21;x<=21;x+=7)box(.3,3,.3,'#d7d9d5',x,1.5,dir*16.9);
 };
 balcony(-1);
 // the near balcony would hide the play from the match camera
 if(!facts.match){balcony(1);
  for(const x of[-12,6]){pane(1.9,2,'#1c55b4',x,6.4,half-.08,Math.PI);pane(1.1,1.2,'#f2f4f8',x,6.4,half-.1,Math.PI);}
  for(const x of[-9,0,9]){box(.9,.9,.6,'#20242b',x,4.2,15.4);box(.3,.9,.3,'#20242b',x,3.6,15.4);}
 }
 // places: wooden tiers, then the balcony, the other balcony and last those who stand
 const seated=Math.min(cap,facts.seated??cap),o=new THREE.Object3D(),all=new THREE.InstancedMesh(new THREE.BoxGeometry(.46,.5,.46),mat('#ffffff'),cap);
 const timber=new THREE.Color('#b98d58'),dark=new THREE.Color('#2c3a55'),standing=new THREE.Color('#d5dae3');
 let n=0;
 const place=(px,py,pz,colour,sx,sy)=>{o.position.set(px,py,pz);o.scale.set(sx,sy,sx);o.updateMatrix();all.setMatrixAt(n,o.matrix);all.setColorAt(n,colour);n++;};
 // the tiers leave two stairways
 const stair=x=>Math.abs(Math.abs(x)-7)<1;
 for(let r=0;r<4;r++){
  const z=-11.7-r*.8,y=.25+r*.45;
  for(const[from,to]of[[-19.6,-8],[-6,6],[8,19.6]]){box(to-from,y,.8,'#8d6a43',(from+to)/2,y/2,z);box(to-from,.08,.45,'#c79b63',(from+to)/2,y+.04,z+.1);}
  for(let x=-19.2;x<=19.2&&n<seated;x+=.62)if(!stair(x))place(x,y+.18,z,timber,1,.5);
 }
 for(const x of[-7,7])for(let r=0;r<8;r++)box(1.8,.22*(r+1),.4,'#b9bcb6',x,.11*(r+1),-11.5-r*.4);
 for(const z of[-15.4,-16.1])for(let x=-21.6;x<=21.6&&n<seated;x+=.66)place(x,3.48,z,dark,1,.5);
 for(const z of[15.4,16.1])for(let x=-21.6;x<=21.6&&n<seated;x+=.66)place(x,3.48,z,dark,facts.match?0:1,facts.match?0:.5);
 for(let k=0;n<cap;k++){
  const row=Math.floor(k/80),near=row%2,z=near?16.8-(row>>1)*2.2:-16.8+(row>>1)*.45,hidden=near&&facts.match;
  place(-21.5+(k%80)*.544,3.9,z,standing,hidden?0:.6,hidden?0:2);
 }
 all.count=n;g.add(all);
 walling(g,-wide/2-.04,wide/2+.04,-half-.04,half+.04,8,12.8,white);
 // the roof: arched trusses in two chords with zigzag struts
 const cut=g.children.length;
 ceiling(g,-wide/2,wide/2,-half,half,12.8,'#b9bfc7');
 const at=(t,x,lift)=>[x,7.8+lift+Math.sin(t)*3.8,Math.cos(t)*half],from=0,steps=26;
 for(let x=-18;x<=18;x+=7.2)for(let i=0;i<steps;i++){
  const a=from+(Math.PI-from)*i/steps,b=from+(Math.PI-from)*(i+1)/steps;
  rod(at(a,x,0),at(b,x,0),.11,steel);rod(at(a,x,.9),at(b,x,.9),.09,steel);
  rod(at(a,x,i%2?0:.9),at(b,x,i%2?.9:0),.05,steel);
 }
 for(const t of[.15,.3,.5,.7,.85])rod(at(Math.PI*t,-wide/2+.2,.95),at(Math.PI*t,wide/2-.2,.95),.07,'#9aa1ab');
 for(let x=-14.4;x<=14.4;x+=7.2){box(1.4,.18,.8,'#fdfbe8',x,10.6,-half*.55);box(1.4,.18,.8,'#fdfbe8',x,10.6,half*.55);}
 rod([-wide/2+.2,8.9,-13.6],[wide/2-.2,8.9,-13.6],.42,'#c4c9ce');rod([-wide/2+.2,8.4,-15.6],[wide/2-.2,8.4,-15.6],.28,'#aeb4bb');
 // the white nets hanging under the trusses
 for(let x=-18;x<=10.8;x+=7.2)for(let i=0;i<8;i++){
  const dip=k=>9.6-Math.sin(Math.PI*k/8)*.9;
  rod([x+i*.9,dip(i),-11],[x+(i+1)*.9,dip(i+1),-11],.05,'#f4f5f6');
 }
 roofed(g,cut,facts.match,8.4);
 const holder=new THREE.Group();holder.add(g);
 holder.userData={radius:Math.hypot(wide,half*2)/2,seats:n};
 return holder;
}
// what the halls built from photos are made of
function hallParts(g){
 const mat=color=>new THREE.MeshLambertMaterial({color});
 const box=(w,h,d,color,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);g.add(m);return m;};
 // one-sided, so the wall nearest the camera disappears as the hall turns
 const pane=(w,h,color,x,y,z,turn)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat(color));m.position.set(x,y,z);m.rotation.y=turn;g.add(m);return m;};
 // painted lettering: lines of [text, size]
 const words=(lines,w,h,bg,fg,x,y,z,turn)=>{
  const m=pane(w,h,'#ffffff',x,y,z,turn),px=Math.min(1024,Math.round(w*64)),py=Math.round(px*h/w);
  m.material.map=texture(px,py,c=>{
   c.fillStyle=bg;c.fillRect(0,0,px,py);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
   lines.forEach(([t,s],i)=>{c.font=`800 ${Math.round(py*s)}px system-ui,sans-serif`;c.fillText(t,px/2,py*(i+.5)/lines.length,px*.94);});
  });
  return m;
 };
 const floor=(colour,facts)=>{
  if(facts.match)return;
  box(40,.1,20,colour,0,0,0);
  for(const s of[-1,1]){box(40.4,.7,.2,'#15171c',0,.35,s*10.1);box(.2,.7,20.4,'#15171c',s*20.1,.35,0);
   box(4,.04,5,'#f2f4f8',s*15,.08,0);box(3.6,.05,4.6,colour,s*15,.09,0);box(1,1.1,1.8,'#d9352b',s*17,.6,0);}
  box(.15,.02,20,'#f2f4f8',0,.08,0);
 };
 // one place for every spectator: a low box is a seat, a tall one somebody standing
 const places=cap=>{
  const o=new THREE.Object3D(),all=new THREE.InstancedMesh(new THREE.BoxGeometry(.46,.5,.46),mat('#ffffff'),cap),tint=new THREE.Color();
  const p={all,n:0,
   put(x,y,z,colour,sx,sy){o.position.set(x,y,z);o.scale.set(sx,sy,sx);o.updateMatrix();all.setMatrixAt(p.n,o.matrix);all.setColorAt(p.n,tint.set(colour));p.n++;},
   // those left over stand in rows along the long sides
   standing(rows,hidden){for(let k=0;p.n<cap;k++){const[y,z,near]=rows[Math.floor(k/80)%rows.length],gone=near&&hidden;p.put(-21.5+(k%80)*.544,y,z-Math.floor(k/80/rows.length)*.3,'#d5dae3',gone?0:.6,gone?0:2);}},
   done(){all.count=p.n;g.add(all);const holder=new THREE.Group();holder.add(g);holder.userData={radius:Math.hypot(46.4,38)/2,seats:p.n};return holder;}};
  return p;
 };
 return{mat,box,pane,words,floor,places};
}
// UNYP Arena in Prague, built from the user's photos: a blue floor, red end walls with the hall's name, a long
// stand of light grey seats in blocks with stairs, a dark stand opposite, white walls and grey roof beams.
function buildUnyp(cap,facts){
 const g=new THREE.Group(),{mat,box,pane,words,floor,places}=hallParts(g),half=18.6,wide=46.4,red='#d4321c';
 box(wide,.6,half*2,'#a9abad',0,-.35,0);
 floor('#2673c9',facts);
 for(const[x,turn]of[[-wide/2,Math.PI/2],[wide/2,-Math.PI/2]]){
  const inward=x<0?1:-1;
  pane(half*2,8.6,red,x,4.3,0,turn);pane(half*2,.06,'#f0c9c2',x+.03*inward,3.9,0,turn);
  words([['UNYP ARENA',.72]],13,1.3,'#3a1512','#ffffff',x+.05*inward,3.1,x<0?0:-1,turn);
  // the door with its little platform high on the wall, and the screen beside it
  pane(1.3,2,'#c9ccd1',x+.05*inward,5.8,-6,turn);box(.9,.1,2.6,'#8a9099',x+.45*inward,4.75,-6);
  for(const z of[-7.3,-6.4,-5.6,-4.7])box(.07,1,.07,'#c9ccd1',x+.88*inward,5.3,z);box(.07,.07,2.6,'#c9ccd1',x+.88*inward,5.8,-6);
  pane(6.4,3,'#101216',x+.06*inward,6.2,x<0?8:-12,turn);
 }
 for(const[z,turn]of[[-half,0],[half,Math.PI]]){
  const inward=turn?-1:1;
  pane(wide,9,'#e6e7ea',0,4.5,z,turn);
  for(const x of[-17,-8,8,17]){pane(1.6,2.6,'#f6fbff',x,6.9,z+.05*inward,turn);for(let k=0;k<6;k++)pane(1.6,.07,'#8a9099',x,5.9+k*.4,z+.07*inward,turn);}
  words([['UNIVERSITY OF NEW YORK',.36],['IN PRAGUE',.36]],9,2,'#e6e7ea','#1b1f4a',0,6.8,z+.06*inward,turn);
 }
 const seated=Math.min(cap,facts.seated??cap),p=places(cap),stairs=[-13,-4.5,4.5,13],free=x=>stairs.every(s=>Math.abs(x-s)>.8);
 // the grey stand, then the dark one, which would hide the play from the match camera
 for(const dir of[-1,1]){
  const near=dir>0,shown=!(near&&facts.match),seat=near?'#2b2d33':'#d3d5d8';
  if(shown){
   box(40.6,1,.2,'#cfcdc6',0,.5,dir*11.45);
   for(const x of stairs)for(let k=0;k<20;k++)box(1.4,.19*(k+1)+.03,.3,'#b7b9b3',x,.095*(k+1)+.015,dir*(11.7+k*.3));
   for(const x of stairs){box(.06,.06,6.2,'#3a414c',x,2.95,dir*15).rotation.x=-dir*.55;}
  }
  for(let r=0;r<9;r++){
   const z=dir*(11.9+r*.7),y=.6+r*.4;
   if(shown)box(40.6,y,.7,near?'#1c1e23':'#a8a9a5',0,y/2,z);
   for(let x=-19.8;x<=19.8&&p.n<seated;x+=.66)if(free(x)){
    if(shown)box(.46,.42,.09,seat,x,y+.48,z+dir*.24);
    p.put(x,y+.14,z,seat,shown?1:0,shown?.5:0);
   }
  }
  if(shown){box(40.6,.07,.07,'#3a414c',0,5.1,dir*18.3);for(let x=-20;x<=20;x+=2)box(.07,1,.07,'#3a414c',x,4.6,dir*18.3);}
 }
 p.standing([[4.6,-18.5,0],[4.6,18.5,1]],facts.match);
 walling(g,-wide/2-.04,wide/2+.04,-half-.04,half+.04,8.6,11.2,'#e6e7ea');
 // roof beams with speakers and rows of lamps
 const cut=g.children.length;
 ceiling(g,-wide/2,wide/2,-half,half,11.2,'#9a9fa8');
 for(const x of[-15,-5,5,15]){
  box(.5,.6,half*2,'#5b6069',x,10.3,0);
  for(const z of[-14,-9,-3,3,9,14]){box(.6,.7,.5,'#17181c',x,9.7,z);box(1.6,.15,.5,'#fdfbe8',x+5,10.4,z);}
 }
 const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.14,5,40),mat('#c4c9ce'));ring.rotation.x=Math.PI/2;ring.position.set(0,9.8,0);g.add(ring);
 roofed(g,cut,facts.match,9.3);
 return p.done();
}
// AMIX Aréna in Mladá Boleslav, built from the user's photos: a blue floor, black boards, one raised stand of
// blue and white seats with the glass press box above it, grey concrete walls and a panelled roof on wooden beams.
function buildAmix(cap,facts){
 const g=new THREE.Group(),{box,pane,words,floor,places}=hallParts(g),half=19,wide=46.4,concrete='#6f7072',white='#eceeec',navy='#232c7a',beam='#5a3526';
 box(wide,.6,half*2,'#8d9096',0,-.35,0);
 floor('#2b86d0',facts);
 // behind the stand: concrete below, white above with its row of small openings
 pane(wide,9,white,0,4.5,-half,0);pane(wide,5.6,concrete,0,2.8,-half+.03,0);
 for(let x=-21.5;x<=21.5;x+=1.9)if(Math.abs(x)>6)pane(.75,.34,'#33363b',x,7.2,-half+.05,0);
 pane(wide,9,white,0,4.5,half,Math.PI);pane(wide,4,concrete,0,2,half-.03,Math.PI);
 for(const[x,turn]of[[-wide/2,Math.PI/2],[wide/2,-Math.PI/2]]){
  const inward=x<0?1:-1;
  pane(half*2,9,concrete,x,4.5,0,turn);pane(half*2,.5,white,x+.03*inward,2.6,0,turn);
  for(let k=0;k<4;k++)pane(1.8,1,'#f4f7fb',x+.05*inward,7.8,-13+k*2.1,turn);
  for(let k=0;k<5;k++){const m=pane(3.6,.8,'#ffffff',x+.06*inward,1.7,-8+k*4,turn);m.material.map=adTexture(k+1);}
 }
 // the press box
 box(11,2.6,1.4,white,0,6.4,-half+.7);
 for(let k=0;k<6;k++)pane(1.6,1.3,'#f5e9c4',-4.5+k*1.8,6.75,-half+1.42,0);
 words([['MLADÁ BOLESLAV. TADY JSME DOMA',.62]],10.4,.8,'#14161b','#ffffff',0,5.55,-half+1.43,0);
 // the stand: a white and navy wall, then blocks of seats with stairs between them
 const seated=Math.min(cap,facts.seated??cap),p=places(cap),stairs=[-12.5,-3.6,3.6,12.5],free=x=>stairs.every(s=>Math.abs(x-s)>.95);
 box(41,1.1,.2,navy,0,.55,-11.45);box(41,.4,.22,white,0,1.3,-11.45);
 for(const x of stairs)for(let k=0;k<20;k++)box(1.7,.22*(k+1)+.03,.32,'#b9bcbe',x,.11*(k+1)+.015,-11.6-k*.32);
 const colour=x=>{const a=Math.abs(x);return a>16.5?'#1f3f9e':a>12.5?(x<0?'#1f3f9e':'#e8eaee'):a>8?'#e8eaee':a>3.6?'#1f3f9e':'#2a9fd0';};
 for(let r=0;r<10;r++){
  const z=-11.8-r*.64,y=.9+r*.38;
  box(41,y,.64,'#9a9c9e',0,y/2,z);
  for(let x=-19.8;x<=19.8&&p.n<seated;x+=.62)if(free(x)){box(.46,.4,.09,colour(x),x,y+.45,z-.22);p.put(x,y+.14,z,colour(x),1,.45);}
 }
 p.standing([[4.6,-18.7,0],[.75,16,1],[.75,17,1]],facts.match);
 walling(g,-wide/2-.04,wide/2+.04,-half-.04,half+.04,9,11,white);
 // wooden beams across grey panels
 const cut=g.children.length,depth=half*2,mid=0;
 for(let x=-18;x<=18;x+=7.2)box(.5,.5,depth,beam,x,10.2,mid);
 for(const z of[-15,-7.5,0,7.5,15])box(wide,.35,.4,beam,0,10.3,z);
 for(let x=-21.6;x<=21.6;x+=7.2){const c=pane(5.8,depth-.6,'#b9bec4',x,10.7,mid,0);c.rotation.x=Math.PI/2;for(const z of[-16,-12,-6,0,6,12,16])box(.35,.1,.35,'#fdfbe8',x,10.6,z);}
 roofed(g,cut,facts.match,9.8);
 return p.done();
}
// The other Superliga halls, each described from the user's photos. A wall is bands of [from, to, colour],
// a stand: rows of seats on a long side; a balcony: a gallery above it. Sides: far (seen by the match
// camera), near (left out of the match, it would hide the play) and end (behind the goals, -1 or 1).
const blocks=(colours,width=8)=>x=>colours[Math.min(colours.length-1,Math.max(0,Math.floor((x+20)/width)))];
const one=colour=>()=>colour;
const PHOTO_HALLS={
 // Sportovní hala Dašická: parquet with navy fields, red tiers, banners under a wooden roof
 dasicka:{floor:'#cf9449',field:'#20243c',walls:[[0,3.6,'#a9713a'],[3.6,9,'#c89a5e']],far:{rows:4,y0:.5,seat:one('#b41d24'),riser:'#5a1a1c',front:'#8a8d91'},
  near:{rows:5,y0:1.1,seat:one('#c4242b'),riser:'#8a8d91',front:'#8a8d91'},end:{side:-1,rows:3,seat:one('#b41d24'),riser:'#5a1a1c'},
  roof:{type:'gable',colour:'#b9813f',ceiling:'#8a5c2e'},banners:{y:4.6,n:11},ducts:[[9,-15,.45]],windows:{side:'near',y:5.6,w:4,h:2.2}},
 // Sportovní centrum Řepy: pale blue floor, concrete walls, navy seats above white fronts, dark ceiling with light strips
 repy:{floor:'#7fadde',walls:[[0,9,'#8d8880']],far:{rows:6,y0:1.5,seat:one('#1d2f63'),riser:'#c9c2b4',front:'#dfe0de'},
  roof:{type:'flat',colour:'#35414f',beam:'#e8eaec',strips:true},nets:'#14161b',baskets:true},
 // SH Jižní Město: blue-grey floor, yellow and blue seats and stripes, steel roof with silver ducts
 jizni:{floor:'#8db2d6',walls:[[0,3,'#54575d'],[3,3.9,'#1d3479'],[3.9,4.8,'#f2cf1f'],[4.8,9,'#c3c7cc']],
  far:{rows:5,y0:1.6,seat:x=>x<0?'#f2cf1f':'#2233b8',riser:'#8a8f96',front:'#3a3d44'},near:{rows:5,y0:1.6,seat:one('#2233b8'),riser:'#b9bec4',front:'#e9a81e'},
  roof:{type:'arch',colour:'#8a919b',ceiling:'#6f757e'},ducts:[[9,-16,.45],[8.4,-18,.35]],signs:[[['praha 11'],6,1.6,'#c3c7cc','#1d3479','end',0,6.6]],word:'PRAHA 11'},
 // SH Česká Lípa: a wooden floor, wood panelling, cream walls and a gallery with benches
 lipa:{floor:'#d0a060',black:true,walls:[[0,3,'#b37f45'],[3,9,'#e9e4d6']],balcony:{edge:13,y:3.5,rows:3,seat:one('#a8763f'),slab:'#d9d4c6',rail:'#b9bdc2'},
  roof:{type:'flat',colour:'#ded9ca',beam:'#cfc9b8'},ducts:[[8.6,-17,.5]],windows:{side:'near',y:6.2,w:4,h:3},flags:true},
 // ČPP Aréna Ostrava: grey floor, black tiers with yellow and blue seats, white walls under black steel
 cpp:{floor:'#989ca2',black:true,walls:[[0,9,'#e2e4e6']],far:{rows:5,y0:1.1,seat:(x,r)=>(Math.floor((x+20)/6)+(r>2))%2?'#1f7fd0':'#f5a915',riser:'#17181b',front:'#121316'},
  end:{side:-1,rows:3,seat:one('#1d4fa8'),riser:'#17181b'},roof:{type:'gable',colour:'#24272d',ceiling:'#c9ccd0'},brace:'#3a3e46',banners:{y:5.2,n:10},signs:[[['OSTRAVA!!!'],8,1.4,'#e2e4e6','#1d4fa8','end',8,3.2]]},
 // SH Dukla Liberec: turquoise floor, big orange stands on both sides, brown end walls, red steel roof
 dukla:{floor:'#1a9db5',black:true,walls:[[0,5,'#7a4326'],[5,9,'#dfe2e4']],
  far:{rows:9,y0:1.3,seat:(x,r)=>['#f59b14','#f59b14','#f2b41c','#c9302c'][(Math.floor((x+20)/1.3)*7+r*3)%4],riser:'#9a9ea2',front:'#1b1d22',rail:'#e8d21c'},
  near:{rows:9,y0:1.3,seat:(x,r)=>['#f59b14','#f2b41c','#c9302c'][(Math.floor((x+20)/1.3)+r)%3],riser:'#9a9ea2',front:'#1b1d22',rail:'#e8d21c'},
  roof:{type:'gable',colour:'#8e1f24',ceiling:'#b9cccd'},posts:'#8e1f24',signs:[[['SH DUKLA LIBEREC'],11,1.3,'#3a1d14','#f4e6c8','end',0,3.8]]},
 // Starez Aréna Vodova, hall 1: parquet in a blue surround, orange and blue seats in two tiers
 vodova1:{floor:'#d39a48',edge:'#1f63c8',walls:[[0,3.4,'#b8702f'],[3.4,9,'#dde0e3']],
  far:{rows:6,y0:1,seat:blocks(['#f2801a','#1f4fb0','#f2801a','#1f4fb0','#f2801a']),riser:'#a9adb1',front:'#b8702f'},
  balcony:{y:5.4,rows:3,seat:blocks(['#1f4fb0','#f2801a','#f2801a','#1f4fb0','#1f4fb0']),slab:'#c9ccd0',rail:'#8a9099'},
  near:{rows:6,y0:1,seat:(x,r)=>r%3?'#f2801a':'#1f4fb0',riser:'#a9adb1',front:'#b8702f'},end:{side:1,rows:3,seat:one('#1f4fb0'),riser:'#a9adb1'},
  roof:{type:'beams',colour:'#8b929c',ceiling:'#aeb3ba'},ducts:[[9.2,-15,.45]],word:'STAREZ ARÉNA'},
 // hall 2: dark parquet, long rows of brown wooden seats, a white gallery and a planked ceiling
 vodova2:{flip:true,floor:'#b5773d',walls:[[0,9,'#e9e5da']],far:{rows:9,y0:.7,seat:one('#5a3015'),riser:'#7a4a24',front:'#8a5a30'},
  balcony:{side:1,y:3.6,rows:2,seat:one('#8a5a30'),slab:'#f1efe8',rail:'#6a4526'},roof:{type:'flat',colour:'#b07a42',beam:'#8d5f30'},benches:'#9a6a35',
  signs:[[['STAREZ aréna Vodova'],9,1.1,'#f6f5f0','#20232c','near',9,2.2],[['B|R|N|O'],8,1.3,'#f6f5f0','#c4211c','near',-9,2.2]],baskets:true,word:'BRNO'},
 // Mattoni Arena: a sports floor with red fields, one stand of red seats, grey walls and columns
 mattoni:{floor:'#cfa55c',field:'#d8414a',walls:[[0,9,'#b9bdc2']],far:{rows:7,y0:1,seat:one('#e8431c'),riser:'#5f646b',front:'#c6c9cc'},
  near:{rows:2,y0:.4,seat:one('#3a1a1c'),riser:'#8a8f96',front:'#b9bdc2'},posts:'#8d929a',roof:{type:'beams',colour:'#aab0b8',ceiling:'#9a7a6a'},nets:'#1f3fb8',banners:{y:5.4,n:5},word:'MATTONI ARENA'},
 // SC Sluneta: blue floor in a wooden surround, blue seats, a gallery with people, white walls on blue steel
 sluneta:{floor:'#1f6fd4',edge:'#d2a565',black:true,walls:[[0,3,'#a3a6a9'],[3,9,'#eceef0']],far:{rows:4,y0:1.2,seat:one('#1c4fc0'),riser:'#9a9ea2',front:'#a3a6a9',rail:'#23262c'},
  balcony:{y:4.4,rows:2,seat:one('#1c4fc0'),slab:'#c9ccd0',rail:'#23262c'},posts:'#1c46a8',roof:{type:'gable',colour:'#1c46a8',ceiling:'#dfe2e4'},ducts:[[9.4,-13,.5]],baskets:true},
 // SH BIOS Kladno: pale blue floor, blue and white seats below and on the gallery, chipboard and white walls
 bios:{floor:'#8fbadd',black:true,walls:[[0,3.2,'#c8964f'],[3.2,9,'#e6e8ea']],far:{rows:5,y0:.35,seat:(x,r)=>r<2?'#eef0f2':'#1f55c0',riser:'#17181b',front:'#17181b'},
  balcony:{y:4.3,rows:3,seat:(x,r)=>r===0?'#eef0f2':'#1f55c0',slab:'#f1f3f4',rail:'#1c3f8a'},posts:'#f1f3f4',roof:{type:'beams',colour:'#d5d8dc',ceiling:'#eef0f2'},
  signs:[[['KLADNO'],7,1.4,'#eceef0','#1f55c0','end',4,5],[['TO JE TO MĚSTO!','TO JE TO MĚSTO!'],14,2,'#141a33','#ffffff','end',-1,1.6]],word:'TO JE TO MĚSTO'}
};
function buildPhoto(cap,facts,spec){
 const g=new THREE.Group(),{mat,box,pane,words,places}=hallParts(g),half=19,wide=46.4;
 const down=(w,d,colour,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(colour));m.rotation.x=Math.PI/2;m.position.set(x,y,z);g.add(m);};
 const rod=(a,b,r,colour)=>{const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),mat(colour));
  m.position.set(...a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(m);};
 const match=!!facts.match;
 box(wide,.6,half*2,spec.edge||'#777b81',0,-.35,0);
 if(!match){
  box(40,.1,20,spec.floor,0,0,0);
  if(spec.field)box(24,.02,11,spec.field,0,.06,0);
  for(const s of[-1,1]){box(40.4,.7,.2,spec.black?'#15171c':'#f2f4f8',0,.35,s*10.1);box(.2,.7,20.4,spec.black?'#15171c':'#f2f4f8',s*20.1,.35,0);
   box(4,.04,5,'#f2f4f8',s*15,.08,0);box(3.6,.05,4.6,spec.floor,s*15,.09,0);box(1,1.1,1.8,'#d9352b',s*17,.6,0);}
  box(.15,.02,20,'#f2f4f8',0,.08,0);
 }
 // the walls, each seen only from inside
 for(const[from,to,colour]of spec.walls){
  const h=to-from,y=from+h/2;
  pane(wide,h,colour,0,y,-half,0);pane(wide,h,colour,0,y,half,Math.PI);
  pane(half*2,h,colour,-wide/2,y,0,Math.PI/2);pane(half*2,h,colour,wide/2,y,0,-Math.PI/2);
 }
 const seated=Math.min(cap,facts.seated??cap),p=places(cap),stairs=[-13,-4.5,4.5,13],free=x=>stairs.every(s=>Math.abs(x-s)>.85);
 const stand=(s,dir)=>{
  const shown=!(dir>0&&match),rows=s.rows,deep=.68,rise=.4,y0=s.y0;
  if(shown){
   box(40.6,y0,.2,s.front||s.riser,0,y0/2,dir*11.4);
   for(const x of stairs)for(let k=0;k<rows*2;k++)box(1.5,y0+k*rise/2+.03,deep/2,'#b4b7ba',x,(y0+k*rise/2+.03)/2,dir*(11.65+k*deep/2));
   if(s.rail){box(40.6,.07,.07,s.rail,0,y0+.8,dir*11.4);for(let x=-20;x<=20;x+=2)box(.07,.8,.07,s.rail,x,y0+.4,dir*11.4);}
  }
  for(let r=0;r<rows;r++){
   const z=dir*(11.8+r*deep),y=y0+r*rise;
   if(shown)box(40.6,y,deep,s.riser,0,y/2,z);
   for(let x=-19.8;x<=19.8&&p.n<seated;x+=.64)if(free(x)){
    const c=s.seat(x,r);if(shown)box(.48,.4,.09,c,x,y+.44,z+dir*.22);
    p.put(x,y+.13,z,c,shown?1:0,shown?.5:0);
   }
  }
 };
 const balcony=(b,dir)=>{
  const shown=!(dir>0&&match),edge=b.edge||15.6;
  if(shown){
   box(wide-.4,.3,half-edge,b.slab,0,b.y-.15,dir*(edge+half)/2);
   box(wide-.4,.08,.08,b.rail,0,b.y+1,dir*edge);for(let x=-22.8;x<=22.8;x+=1.2)box(.07,1,.07,b.rail,x,b.y+.5,dir*edge);
  }
  for(let r=0;r<b.rows;r++){
   const z=dir*(edge+.6+r*.85),y=b.y+r*.35;
   if(shown&&r)box(wide-.4,r*.35,.85,b.slab,0,b.y+r*.175,z);
   for(let x=-21.6;x<=21.6&&p.n<seated;x+=.66)p.put(x,y+.14,z,b.seat(x,r),shown?1:0,shown?.5:0);
  }
 };
 if(spec.far)stand(spec.far,-1);
 if(spec.balcony&&spec.balcony.side!==1)balcony(spec.balcony,-1);
 if(spec.end){
  const{side,rows,seat,riser}=spec.end;
  for(let r=0;r<rows;r++){
   const x=side*(20.9+r*.75),y=.6+r*.45;box(.75,y,20,riser,x,y/2,0);
   for(let z=-9.6;z<=9.6&&p.n<seated;z+=.66)p.put(x,y+.14,z,seat(z,r),1,.5);
  }
 }
 if(spec.near)stand(spec.near,1);
 if(spec.balcony&&(spec.balcony.side===1||!spec.far))balcony(spec.balcony,1);
 // the rest stand behind the last rows
 const back=dir=>{
  const s=dir<0?spec.far:spec.near,b=spec.balcony;
  if(b&&dir<0&&b.side!==1)return[b.y+b.rows*.35+.5,dir*18.6,0];
  return s?[s.y0+s.rows*.4+.5,dir*Math.min(18.6,12.3+s.rows*.68),dir>0?1:0]:[.75,dir*17,dir>0?1:0];
 };
 p.standing([back(-1),back(1)],match);
 if(spec.benches&&!match)for(const x of[-9,9])box(8,.5,.8,spec.benches,x,.3,13.5);
 const top=Math.max(...spec.walls.map(w=>w[1]));
 walling(g,-wide/2-.04,wide/2+.04,-half-.04,half+.04,top,11.4,spec.walls[spec.walls.length-1][2]);
 // the roof
 const r=spec.roof,far=half,cut=g.children.length;
 down(wide,half*2,r.ceiling||r.colour,0,11.4,0);
 for(let x=-18;x<=18;x+=7.2){
  if(r.type==='arch')for(let i=0;i<24;i++){
   const at=(k,lift)=>{const t=Math.PI*k/24;return[x,8.4+lift+Math.sin(t)*2.6,Math.cos(t)*half];};
   rod(at(i,0),at(i+1,0),.11,r.colour);rod(at(i,.7),at(i+1,.7),.08,r.colour);rod(at(i,i%2?0:.7),at(i+1,i%2?.7:0),.05,r.colour);
  }
  else if(r.type==='gable'){
   rod([x,8.6,-half],[x,11.2,0],.22,r.colour);
   rod([x,8.6,half],[x,11.2,0],.22,r.colour);
  }else if(r.type==='beams'){
   box(.4,.5,far+half,r.colour,x,10.6,(far-half)/2);
  }else box(.3,.3,far+half,r.beam,x,11.1,(far-half)/2);
 }
 for(let x=-15;x<=15;x+=6)for(const z of[-14,-7,0,7,14]){down(r.strips?5:1.3,r.strips?.22:.8,'#fdfbe8',x,r.strips?11.3:10.2,z);if(!r.strips)box(1.3,.1,.8,'#fdfbe8',x,10.2,z);}
 if(r.strips)for(let x=-15;x<=15;x+=6)box(5,.1,.2,'#fdfbe8',x,11,-13);
 for(const[y,z,rad]of spec.ducts||[])rod([-wide/2+.2,y,z],[wide/2-.2,y,z],rad,'#c7ccd2');
 if(spec.nets)for(let x=-18;x<=10.8;x+=7.2)for(let i=0;i<8;i++){const dip=k=>10.2-Math.sin(Math.PI*k/8)*1.1;rod([x+i*.9,dip(i),-12],[x+(i+1)*.9,dip(i+1),-12],.13,spec.nets);}
 roofed(g,cut,match,9);
 if(spec.posts)for(let x=-21;x<=21;x+=7)box(.35,9,.35,spec.posts,x,4.5,-half+.2);
 if(spec.brace)for(const[x,turn]of[[-wide/2,1],[wide/2,-1]])for(const z of[-12,0,12]){rod([x+.1*turn,0,z-5],[x+.1*turn,8.5,z+5],.07,spec.brace);rod([x+.1*turn,0,z+5],[x+.1*turn,8.5,z-5],.07,spec.brace);}
 if(spec.windows&&!match)for(let x=-18;x<=18;x+=6){pane(spec.windows.w,spec.windows.h,'#e8f2fb',x,spec.windows.y,half-.06,Math.PI);pane(.1,spec.windows.h,'#8a9099',x,spec.windows.y,half-.08,Math.PI);}
 if(spec.baskets)for(const s of[-1,1]){const x=s*21.6;box(.12,1.4,2.2,'#eef1f4',x,5.6,6*s);box(.16,.35,.5,'#e8431c',x-s*.25,5.2,6*s);rod([x,5.8,6*s],[s*wide/2,8.2,6*s],.08,'#c7ccd2');rod([x,5.2,6*s],[s*wide/2,4.2,6*s],.08,'#c7ccd2');}
 if(spec.banners)for(let k=0;k<spec.banners.n;k++){const w=38/spec.banners.n,m=pane(w-.3,.8,'#ffffff',-19+(k+.5)*w,spec.banners.y,-half+.3,0);m.material.map=adTexture(k,spec.black&&k%2===0);}
 if(spec.flags){words([['']],2.2,1.5,'#d7141a','#ffffff',-wide/2+.08,6,-6,Math.PI/2);pane(2.2,.75,'#ffffff',-wide/2+.1,6.37,-6,Math.PI/2);words([['★★★',.4]],2.2,1.5,'#1b3f96','#f5c518',-wide/2+.08,6,-9,Math.PI/2);}
 for(const[lines,w,h,bg,fg,wall,x,y]of spec.signs||[]){
  if(wall==='far')words(lines.map(t=>[t,.62/lines.length]),w,h,bg,fg,x,y,-half+.35,0);
  else if(wall==='near')words(lines.map(t=>[t,.62/lines.length]),w,h,bg,fg,x,y,half-.35,Math.PI);
  else words(lines.map(t=>[t,.66/lines.length]),w,h,bg,fg,-wide/2+.12,y,x,Math.PI/2);
 }
 return p.done();
}
function mountHall(){
 const at=document.querySelector?.('.teamcard .hall3d')||document.querySelector?.('.stadium .hall3d');
 if(!at||typeof THREE==='undefined')return;
 const i=+at.dataset.hall,name=G.clubs[i].name,cap=+at.dataset.cap||clubCapacity(i);
 if(!mini){
  try{mini={renderer:new THREE.WebGLRenderer({antialias:true,alpha:true})};}catch(e){return;}
  mini.renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
  mini.cam=new THREE.PerspectiveCamera(30,2,1,600);mini.angle=.6;
 }
 const colours=hallColours(name),key=[name,cap,colours,i?'':[baseSeats(),G.seats.standing]].join('|');
 if(mini.key!==key){
  mini.scene?.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
  mini.scene=new THREE.Scene();mini.hall=hallModel(i,cap);mini.scene.add(mini.hall);
  mini.scene.add(new THREE.HemisphereLight(0xffffff,0x39455c,.85));
  const sun=new THREE.DirectionalLight(0xffffff,.5);sun.position.set(20,40,15);mini.scene.add(sun);
  mini.key=key;
 }
 const canvas=mini.renderer.domElement;
 at.prepend(canvas);
 // it can be turned by hand, and goes on turning by itself a little later
 canvas.onpointerdown=e=>{mini.drag=e.clientX;canvas.setPointerCapture?.(e.pointerId);};
 canvas.onpointermove=e=>{if(mini.drag===undefined)return;mini.angle+=(e.clientX-mini.drag)*.008;mini.drag=e.clientX;};
 canvas.onpointerup=canvas.onpointercancel=()=>{mini.drag=undefined;mini.rest=performance.now()+2500;};
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let width=0,last=0;
 cancelAnimationFrame(mini.frame);
 const draw=time=>{
  if(!canvas.isConnected)return;
  if(at.clientWidth&&at.clientWidth!==width){
   width=at.clientWidth;const w=Math.min(at.closest('.stadium')?820:520,width),h=Math.round(w*(at.closest('.stadium')&&w<460?.62:.5));
   mini.renderer.setSize(w,h);mini.cam.aspect=w/h;
  }
  if(!still&&last&&mini.drag===undefined&&time>(mini.rest||0))mini.angle+=Math.min(50,time-last)*.00035;
  last=time;
  const d=mini.hall.userData.radius*(mini.cam.aspect<1.7?3.1:2.85);
  mini.hall.rotation.y=mini.angle;
  mini.cam.position.set(0,d*.55,d*.83);mini.cam.lookAt(0,-2.2,0);mini.cam.updateProjectionMatrix();
  mini.renderer.render(mini.scene,mini.cam);
  mini.frame=requestAnimationFrame(draw);
 };
 mini.frame=requestAnimationFrame(draw);
}
