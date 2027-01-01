// ---- the stadium in ten steps, and what the hall looks like after each of them ----
// [places, price of each new place, what is built, rows of seats: main side, opposite side, behind the left goal,
// behind the right goal, then the galleries above them: main side, opposite side, behind the goals]
const STADIUM_STEPS=[
 [200,40,'A stand along one side',[4,0,0,0,0,0,0]],
 [300,45,'Two more rows on the main stand',[6,0,0,0,0,0,0]],
 [450,55,'A second stand opposite the main one',[6,3,0,0,0,0,0]],
 [600,70,'More rows on both stands',[7,5,0,0,0,0,0]],
 [800,90,'A stand behind the first goal',[8,5,4,0,0,0,0]],
 [1000,120,'A stand behind the second goal',[9,6,4,4,0,0,0]],
 [1250,160,'A gallery above the main stand',[9,7,5,5,3,0,0]],
 [1500,220,'Higher stands on all four sides',[10,8,6,6,4,0,0]],
 [1750,300,'A gallery above the opposite stand',[10,9,6,6,4,3,0]],
 [2000,400,'Galleries behind the goals and a video cube above the rink',[11,10,7,7,4,4,2]]];
const MAX_SEATS=STADIUM_STEPS[STADIUM_STEPS.length-1][0];
// a better hall draws more people: so much for every step built
const STEP_PULL=.05;
const hallPull=()=>1+STEP_PULL*(G.seats?.steps||0);
// the next step for a hall of this size. One that would hardly add anything is left out
const nextStep=(cap=capacity())=>STADIUM_STEPS.findIndex(s=>s[0]>=cap+Math.max(20,cap*.05));
const stepCost=(k,cap=capacity())=>Math.round((STADIUM_STEPS[k][0]-cap)*STADIUM_STEPS[k][1]/100)*100;
function buildSeats(){
 const k=nextStep(),cost=k<0?0:stepCost(k);
 if(k<0||G.money<cost)return;
 book('upgrades',cost);G.seats.seated+=STADIUM_STEPS[k][0]-capacity();G.seats.steps=(G.seats.steps||0)+1;G.seats.spent=(G.seats.spent||0)+cost;G.fac.stadium=hallLevel();
 stonePick=-1;
}
// the step whose model is on show; -1 is the hall as it is now
let stonePick=-1;
function stadiumCard(){
 const cap=capacity(),next=nextStep(),c=crowd(),big=crowd(undefined,2.2).total,pull=Math.round((hallPull()-1)*100);
 if(stonePick>=0&&STADIUM_STEPS[stonePick][0]<=cap)stonePick=-1;
 const shown=stonePick<0?cap:STADIUM_STEPS[stonePick][0],step=STADIUM_STEPS[stonePick],cost=next<0?0:stepCost(next);
 const tile=(a,b,small='')=>`<div><small>${a}</small><b>${b}</b>${small?` <span>${small}</span>`:''}</div>`;
 const now=`<button data-stone="-1" class="now${stonePick<0?' on':''}" aria-pressed="${stonePick<0}"><b>${cap}</b><small>Now</small></button>`;
 // the steps in order, with the hall as it is now in its place among them
 let placed=false;
 const stones=STADIUM_STEPS.map(([to],k)=>{
  const have=to<=cap,skip=!have&&(next<0||k<next),here=to===cap;let h='';
  if(!placed&&to>=cap){placed=true;h=now;}
  if(here)return h;
  return h+`<button data-stone="${k}" class="${have?'have':skip?'skip':k===next?'next':''}${stonePick===k?' on':''}" aria-pressed="${stonePick===k}" ${have||skip?'disabled':''}><b>${to}</b><small>${have?'✓':skip?'Skipped':k===next?'Next':`Step ${k+1}`}</small></button>`;
 }).join('')+(placed?'':now);
 const build=next<0?`<p class="st-full"><b>The stadium is complete.</b> <span>${cap>MAX_SEATS?'It is already bigger than the last step.':'There is nothing more to build.'}</span></p>`
  :`<button class="go" data-build="1" ${G.money>=cost?'':'disabled'}>Build ${STADIUM_STEPS[next][0]-cap} more places for ${eur(cost)}</button>${G.money>=cost?'':'<small>Not enough money yet.</small>'}`;
 return`<div class="card stadium"><h2>Stadium <small>${hallName(0)}</small></h2>
 <div class="st-view"><figure class="hall3d" data-hall="0" data-cap="${shown}"></figure>
 <div class="st-side"><div class="st-title"><b>${shown} places</b><span>${step?step[2]:'Your hall as it is now'}</span></div>
 ${step&&stonePick!==next?`<small>${stonePick>next?'The steps before this one have to be built first.':''}</small>`:''}
 <div class="tc-tiles">${tile('Capacity',cap,G.seats.standing?`(${G.seats.standing} standing)`:'')}${tile('Expected crowd',c.total,demand()>cap?`(${demand()} would like to come)`:'')}${tile('Per home match',eur(ticketMoney()))}${tile('Play-off final',big,big===cap?'(full)':'')}${tile('Drawn by a better hall',`+${pull} %`)}${tile('Upkeep',eur(stadiumUpkeep()),'per month')}</div>
 ${build}</div></div>
 <div class="stones" role="group" aria-label="Steps of the stadium">${stones}</div>
 <small><span>The hall grows in ten steps up to ${MAX_SEATS} places.</span> <span>Every step you build also draws ${Math.round(STEP_PULL*100)} % more people to your home matches.</span> <span>Click a step to see what the hall would look like.</span></small></div>`;
}

// ---- the extended hall ----
// Once a hall has been extended it is drawn by these rules, for exactly the number of places it has, in the colours
// of the hall it grew from: its floor, walls, seats and roof
const LONG=40.6,PITCH=.62,DEEP=.72,RISE=.42,LOWEST=.9;
// seats stand in blocks between the stairways
const STAIRS=[-13,-4.5,4.5,13],END_STAIRS=[-3.4,3.4];
// every seat of a hall with so many places: [side, row, gallery?, along]. Places a layout has too many are taken
// from both ends of the top rows, by turns, so that every stand stays even
function seatPlan(cap){
 const rows=[...(STADIUM_STEPS.find(s=>s[0]>=cap)||STADIUM_STEPS[STADIUM_STEPS.length-1])[3]];
 const long=[],short=[],upper=[];
 for(let k=-32;k<=32;k++){const a=k*PITCH;if(Math.abs(a)>19.9)continue;if(STAIRS.every(s=>Math.abs(a-s)>.85))long.push(a);if(Math.abs(Math.abs(a)-9)>.75)upper.push(a);}
 for(let k=-15;k<=15;k++){const a=k*PITCH;if(END_STAIRS.every(s=>Math.abs(a-s)>.8))short.push(a);}
 const width=[long,long,short,short,upper,upper,short],room=()=>rows.reduce((s,r,i)=>s+r*width[i].length*(i===6?2:1),0);
 // a hall from an older career can be bigger than the last step
 for(let i=0;room()<cap;i++)rows[i%4]++;
 const stands=[];
 rows.forEach((r,i)=>{for(const end of i===6?[-1,1]:[0])if(r)stands.push({i,end,up:i>3,rows:Array.from({length:r},()=>[...width[i]])});});
 let over=room()-cap;
 for(let turn=0;over>0;turn++){
  const s=stands[turn%stands.length],top=s.rows[s.rows.length-1];
  if(s.rows.length===1&&top.length<=8&&stands.some(x=>x.rows.length>1))continue;
  top.shift();over--;if(over>0&&top.length){top.pop();over--;}
  if(!top.length)s.rows.pop();
 }
 return{stands:stands.filter(s=>s.rows.length),count:cap};
}
// how the hall looked before it was extended
const LOOKS={
 dvur:{floor:'#95989c',black:true,walls:[[0,2.6,'#1f3350'],[2.6,9,'#ece9e1']],seat:()=>'#2450b5',riser:'#9b9a94',front:'#4b535f',rail:'#1f6b55',slab:'#d8d5cd',roof:{type:'arch',colour:'#8b5a32',ceiling:'#a8774a'}},
 dubina:{floor:'#8fc4d8',black:true,walls:[[0,3,'#a9764a'],[3,9,'#e9ebe8']],seat:()=>'#b98d58',riser:'#8d6a43',front:'#8d6a43',rail:'#3a414c',slab:'#c9cbc6',roof:{type:'arch',colour:'#7d858f',ceiling:'#b9bfc7'}},
 unyp:{floor:'#2673c9',black:true,walls:[[0,3.9,'#d4321c'],[3.9,9,'#e6e7ea']],seat:()=>'#d3d5d8',near:()=>'#2b2d33',riser:'#a8a9a5',front:'#cfcdc6',rail:'#3a414c',slab:'#c9ccd1',roof:{type:'beams',colour:'#5b6069',ceiling:'#9a9fa8'}},
 amix:{floor:'#2b86d0',black:true,walls:[[0,5,'#6f7072'],[5,9,'#eceeec']],seat:x=>{const a=Math.abs(x);return a>16.5?'#1f3f9e':a>12.5?(x<0?'#1f3f9e':'#e8eaee'):a>8?'#e8eaee':a>3.6?'#1f3f9e':'#2a9fd0';},riser:'#9a9c9e',front:'#232c7a',rail:'#eceeec',slab:'#eceeec',roof:{type:'beams',colour:'#5a3526',ceiling:'#b9bec4'}}};
function hallLook(facts,[a,b]){
 const own=LOOKS[facts.model];if(own)return own;
 const s=PHOTO_HALLS[facts.model];
 if(s){
  const main=s.far||s.balcony||s.near;
  return{floor:s.floor,edge:s.edge,field:s.field,black:s.black,walls:s.walls,seat:main.seat,near:s.near?.seat,end:s.end?.seat,riser:main.riser||s.balcony?.slab||'#9a9ea2',front:main.front||'#8a8d91',rail:main.rail||s.balcony?.rail||'#3a414c',slab:s.balcony?.slab||'#c9ccd0',roof:s.roof};
 }
 // no photos of it: the club's colours on the seats, in blocks
 const wall=new THREE.Color(a).lerp(new THREE.Color('#8b94a6'),.55).getStyle();
 return{floor:facts.floor==='wood'?'#c4915a':'#2f6fb3',walls:[[0,2.8,wall],[2.8,9,'#dde1e8']],seat:(x,r)=>Math.floor((x+21)/8.6)%2?(r%3===2?a:b):a,riser:'#77839a',front:wall,rail:'#3a4558',slab:'#c3c9d4',roof:{type:facts.arch?'arch':'beams',colour:facts.arch?'#b58a5c':'#5b6069',ceiling:'#8a94a6'}};
}
function buildGrown(cap,colours,facts){
 const g=new THREE.Group(),{mat,box,pane,words}=hallParts(g),match=!!facts.match,look=hallLook(facts,colours),plan=seatPlan(cap),standing=Math.min(cap,facts.standing||0);
 const o=new THREE.Object3D(),tint=new THREE.Color(),block=new THREE.BoxGeometry(1,1,1);
 // In a match the side nearest the camera would hide the play: it is a group of its own, which the match view shows
 // only to the cameras that look from elsewhere
 const nearest=new THREE.Group();nearest.name='near';nearest.visible=false;
 const part=into=>({into,...hallParts(into),steps:[],slabs:[],stairs:[],rails:[],seats:[]}),main=part(g),other=match?part(nearest):main;
 // many boxes of one colour in a single piece
 const many=(into,list,colour)=>{if(!list.length)return;const m=new THREE.InstancedMesh(block,mat(colour),list.length);list.forEach(([w,h,d,x,y,z],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);});into.add(m);};
 const size=i=>Math.max(0,...plan.stands.filter(s=>s.i===i).map(s=>s.rows.length));
 // how high and how far out every side goes, its gallery included
 const sides=[0,1,2,3].map(i=>{const n=size(i),up=size(i<2?i+4:6),start=i<2?11.8:21.7,lowTop=LOWEST+(n-1)*RISE,deck=n?lowTop+2.7:3.2,from=start+n*DEEP+(n?.5:1.6);return{n,up,start,deck,from,out:(n?start+n*DEEP:start+.6)+(up?(n?.5:1.6)+up*.85+.5:0)+1.3,top:up?deck+(up-1)*.4:n?lowTop:0};});
 const back=Math.max(16,sides[0].out),front=Math.max(14.6,sides[1].out),left=Math.max(23.4,sides[2].out),right=Math.max(23.4,sides[3].out);
 const h=Math.max(9.5,...sides.map(s=>s.top+3.6)),cx=(right-left)/2,cz=(front-back)/2,w=left+right,d=back+front;
 const all=[];
 for(const s of plan.stands){
  const long=s.i<2||s.i===4||s.i===5,dir=s.i===6?s.end:s.i===0||s.i===2||s.i===4?-1:1,side=sides[s.i===6?(dir<0?2:3):s.i%4],near=long&&dir>0,to=near?other:main,{steps,slabs,stairs,rails}=to;
  const seat=(near?look.near:long?null:look.end)||look.seat,length=long?(s.up?42:LONG):20;
  s.rows.forEach((row,r)=>{
   const out=s.up?side.from+.55+r*.85:side.start+r*DEEP,y=s.up?side.deck+r*.4:LOWEST+r*RISE;
   if(s.up){if(r)steps.push(long?[length,r*.4,.85,0,side.deck+r*.2,dir*out]:[.85,r*.4,length,dir*out,side.deck+r*.2,0]);}
   else steps.push(long?[length,y,DEEP,0,y/2,dir*out]:[DEEP,y,length,dir*out,y/2,0]);
   // two stairs to every row
   if(!s.up)for(const at of long?STAIRS:END_STAIRS)for(const half of[0,1]){const sy=y-RISE/2+half*RISE/2+.03,so=dir*(out-DEEP/4+half*DEEP/2);stairs.push(long?[1.5,sy,DEEP/2,at,sy/2,so]:[DEEP/2,sy,1.5,so,sy/2,at]);}
   for(const a of row)all.push({x:long?a:dir*out,z:long?dir*out:a,y,c:seat(long?a:a*2,r),long,dir,to,rank:(s.up?20:0)+r});
  });
  if(s.up){
   const deep=s.rows.length*.85+1,edge=side.from,mid=edge+deep/2;
   slabs.push(long?[length,.3,deep,0,side.deck-.15,dir*mid]:[deep,.3,length,dir*mid,side.deck-.15,0]);
   // the railing with adverts below it, and the posts that carry the gallery
   rails.push(long?[length,.08,.08,0,side.deck+.95,dir*edge]:[.08,.08,length,dir*edge,side.deck+.95,0]);
   for(let a=-length/2;a<=length/2+.01;a+=1.4)rails.push(long?[.06,.95,.06,a,side.deck+.47,dir*edge]:[.06,.95,.06,dir*edge,side.deck+.47,a]);
   const ads=long?10:5,wide=length/ads;
   for(let k=0;k<ads;k++){const at=-length/2+(k+.5)*wide,m=long?to.pane(wide-.25,.62,'#ffffff',at,side.deck-.2,dir*(edge-.06),dir>0?Math.PI:0):to.pane(wide-.25,.62,'#ffffff',dir*(edge-.06),side.deck-.2,at,dir>0?-Math.PI/2:Math.PI/2);m.material.map=adTexture(k+s.i);}
   for(let a=-length/2+1;a<=length/2-.9;a+=long?8:6)steps.push(long?[.35,side.deck-.3,.35,a,(side.deck-.3)/2,dir*(edge+.5)]:[.35,side.deck-.3,.35,dir*(edge+.5),(side.deck-.3)/2,a]);
  }else{
   // a low wall in front of the first row
   const at=dir*(side.start-DEEP/2-.1);to.box(long?LONG:.2,LOWEST+.15,long?.2:20,look.front,long?0:at,(LOWEST+.15)/2,long?at:0);
   rails.push(long?[LONG,.07,.07,0,LOWEST+.75,at]:[.07,.07,20,at,LOWEST+.75,0]);
  }
 }
 // those without a seat stand in the highest rows
 all.sort((p,q)=>p.rank-q.rank);all.forEach((p,i)=>{p.up=i>=cap-standing;p.to.seats.push(p);});
 for(const to of match?[main,other]:[main]){
  if(!to.seats.length)continue;
  // the places first: whoever fills the hall looks for them there
  const seats=new THREE.InstancedMesh(new THREE.BoxGeometry(.46,.5,.46),mat('#ffffff'),to.seats.length),sat=to.seats.filter(p=>!p.up),backs=new THREE.InstancedMesh(block,mat('#ffffff'),Math.max(1,sat.length));
  const set=(m,i,x,y,z,sx,sy,sz,c)=>{o.rotation.set(0,0,0);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,tint.set(c));};
  to.seats.forEach((p,i)=>p.up?set(seats,i,p.x,p.y+.55,p.z,.6,2,.6,'#d5dae3'):set(seats,i,p.x,p.y+.14,p.z,1,.5,1,p.c));
  sat.forEach((p,i)=>set(backs,i,p.x+(p.long?0:p.dir*.23),p.y+.46,p.z+(p.long?p.dir*.23:0),p.long?.48:.09,.42,p.long?.09:.48,p.c));
  backs.count=sat.length;to.into.add(seats);to.into.add(backs);
  many(to.into,to.steps,look.riser);many(to.into,to.slabs,look.slab);many(to.into,to.stairs,'#b4b7ba');many(to.into,to.rails,look.rail);
 }
 if(match)g.add(nearest);
 // the floor with the rink; a match brings its own
 box(w,.6,d,look.edge||'#777b81',cx,-.35,cz);
 if(!match){
  const band=look.black?'#15171c':'#f2f4f8';
  box(40,.1,20,look.floor,0,0,0);if(look.field)box(24,.02,11,look.field,0,.06,0);
  for(const s of[-1,1]){box(40.4,.7,.2,band,0,.35,s*10.1);box(.2,.7,20.4,band,s*20.1,.35,0);
   box(4,.04,5,'#f2f4f8',s*15,.08,0);box(3.6,.05,4.6,look.floor,s*15,.09,0);box(1,1.1,1.8,'#d9352b',s*17,.6,0);}
  box(.15,.02,20,'#f2f4f8',0,.08,0);
 }
 // the walls, each seen only from inside
 const last=look.walls.length-1;
 look.walls.forEach(([from,to,colour],i)=>{
  const top=i===last?h:to,tall=top-from,y=from+tall/2;
  pane(w,tall,colour,cx,y,-back,0);pane(w,tall,colour,cx,y,front,Math.PI);
  pane(d,tall,colour,-left,y,cz,Math.PI/2);pane(d,tall,colour,right,y,cz,-Math.PI/2);
 });
 // windows along the top of the long walls, doors in the corners, the name of the hall behind the goals
 for(const[z,turn]of[[-back,0],[front,Math.PI]])for(let x=-18;x<=18;x+=6){pane(3.6,1.1,'#e8f2fb',x,h-1.2,z+(turn?-.05:.05),turn);pane(.09,1.1,'#8a9099',x,h-1.2,z+(turn?-.07:.07),turn);}
 for(const x of[-left+1.6,right-1.6])pane(1.9,2.2,'#2a303b',x,1.1,-back+.05,0);
 const upper=look.walls[last][2];
 for(const[x,turn,s]of[[-left,Math.PI/2,sides[2]],[right,-Math.PI/2,sides[3]]])
  words([[(facts.title||'').toUpperCase(),.7]],18,1.7,upper,inkOn(upper),x+(x<0?.06:-.06),Math.min(h-1,Math.max(5.2,s.top+2.5)),0,turn);
 // the video cube of the biggest hall
 const cube=()=>{
  const y=h-2.1;box(4.4,2.3,4.4,'#14171d',0,y,0);
  for(const[x,z,turn]of[[0,2.23,0],[0,-2.23,Math.PI],[2.23,0,Math.PI/2],[-2.23,0,-Math.PI/2]])words([[facts.short||'',.5],['FLOORBALL',.34]],4,1.9,'#0b2a66','#ffffff',x,y,z,turn);
  for(const x of[-1.9,1.9])for(const z of[-1.9,1.9])box(.06,1,.06,'#8a9099',x,h-.5,z);
 };
 const big=cap>STADIUM_STEPS[STADIUM_STEPS.length-2][0];
 if(big&&!match)cube();
 // the roof
 const cut=g.children.length,roof=look.roof,half=d/2;
 ceiling(g,-left,right,-back,front,h+(roof.type==='arch'?.3:0),roof.ceiling||roof.colour);
 for(let x=-left+4;x<=right-3;x+=7.2){
  if(roof.type==='arch'){const rib=new THREE.Mesh(new THREE.TorusGeometry(half,.18,5,36,Math.PI),mat(roof.colour));rib.rotation.y=Math.PI/2;rib.scale.y=2.4/half;rib.position.set(x,h-2.4,cz);g.add(rib);}
  else box(.35,.5,d,roof.beam||roof.colour,x,h-.35,cz);
  for(const z of[-12,-6,0,6,12])if(!big||Math.abs(z)>1||Math.abs(x)>4)box(1.4,.1,.8,'#fdfbe8',x+3.2,h-.75,z);
 }
 if(big&&match)cube();
 roofed(g,cut,match,h-(roof.type==='arch'?2.5:big?3.4:.9));
 const holder=new THREE.Group();g.position.set(-cx,0,-cz);holder.add(g);
 holder.userData={radius:Math.hypot(w,d)/2,seats:all.length,grown:h,gallery:sides[2].up>0};
 return holder;
}
// Is this the hall you have extended? Until then it is the one from the club's page
const baseSeats=()=>{const h=!G.clubs[0].own&&(realHall(G.clubs[0].name)||realHall(mainName(G.clubs[0].name)));return h&&h[1]||G.seats.base||300;};
// the model of a club's hall, as it is or with so many places
function hallModel(i,cap,extra={}){
 i=i?hallClub(i):0;
 const name=hallName(i),facts={...HALL_FACTS[name],title:name,...extra},colours=hallColours(G.clubs[i].name),own=i===0;
 if(!own||cap<=baseSeats())return buildHall(cap,colours,facts);
 return buildGrown(cap,colours,{...facts,short:G.clubs[0].name,standing:G.seats.standing});
}
