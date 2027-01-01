// How the players read the game. The match engine (engine.js) moves them and keeps the rules; here is what
// they want: whether to shoot, pass or carry on with the ball, where to be without it, and whom to take when
// the other side has it. "int" decides how often a player looks up and how exactly he judges what he sees.

// ---- what places and chances are worth, as shares of a goal ----
// having the ball there, with the rest of the attack still to come
function threat(t,x,y){
 const front=(GX[1-t]-x)*(t?-1:1),d=hyp(front<0?front*1.5-50:front,y-GY);
 return .026+.042*clamp(1-front/820,0,1)+.1*Math.exp(-((d/170)**2));
}
// A shot from there: near and in front is best, and best of all while the goalkeeper is still on his way
// across. "flight" is how long the ball takes to get there first
function goalOdds(t,x,y,flight=0){
 const front=(GX[1-t]-x)*(t?-1:1),net=players[(1-t)*6+5];
 if(front<12)return 0;
 const d=hyp(front,y-GY);
 if(!net||!net.gk)return clamp(1.02-d/620,.1,.95);
 const late=Math.abs(GY+(y-GY)*clamp(Math.abs(net.x-GX[1-t])/front,0,1)-net.y)-flight*25;
 return(.03*clamp((430-d)/230,0,1)+.25/(1+Math.exp((d-112)/18)))*clamp((front/d-.1)/.6,.25,1)+Math.min(.34,Math.max(0,late-3)*.028)*clamp((205-d)/75,0,1);
}
// bodies in the way of a shot from there
const inTheWay=(p,x,y)=>{const gap=laneGap({t:p.t,x,y},{x:GX[1-p.t],y:GY});return gap<15?.3:gap<26?.65:1;};
// will a pass to that place arrive? An opponent does not only stand there, he steps into its path
function passOdds(p,x,y,d){
 const to={x,y},lane=laneGap(p,to),room=passRoom(p,to);
 return clamp(.62+room/95,.1,.97)*(lane<BLOCKED?d>AIR&&!p.gk?.6:.35:1)*clamp(1.08-d/1000,.6,1)*(.84+p.pas/520);
}
// how soon he can be at the ball, rolling on as it does, and where that is
function reachTime(p,sp){
 let x=ball.x,y=ball.y;
 for(let s=0;s<1.5;s+=.1){
  const k=(1-Math.pow(.45,s))/.7985;x=clamp(ball.x+ball.vx*k,M+18,W-M-18);y=clamp(ball.y+ball.vy*k,M+18,H-M-18);
  if(hyp(x-p.x-p.vx*.1,y-p.y-p.vy*.1)-20<=sp*s*.9)return{s,x,y};
 }
 return{s:1.5+Math.max(0,hyp(x-p.x,y-p.y)-sp*1.35)/sp,x,y};
}
const paceOf=p=>(150+p.phy*.85)*PACE;

// ---- each side thinks the play over several times a second ----
const minds=[{},{}];
const clearMinds=()=>minds.forEach(m=>{for(const k in m)delete m[k];});
function readGame(){
 const on=active();
 for(let t=0;t<2;t++){
  const m=minds[t],o=ball.owner;
  if(m.at<=played&&played-m.at<.13&&m.owner===o&&m.passed===ball.passed&&m.free===freeHit&&m.count===on.length)continue;
  Object.assign(m,{at:played,owner:o,passed:ball.passed,free:freeHit,count:on.length});
  const mates=on.filter(p=>p.t===t&&!p.gk&&!p.leaving),foes=on.filter(p=>p.t!==t&&!p.gk);
  m.mates=mates;m.foes=foes;m.have=!!o&&o.t===t;
  // a loose ball: who gets there first, on either side
  const first=(list,was)=>{let best=null,soon=9;for(const p of list){const r=reachTime(p,paceOf(p)),s=r.s-(p===was?.07:0);if(s<soon){soon=s;best={p,...r};}}return best;};
  m.mine=o?null:first(mates.filter(p=>p.cd<.25),m.mine?.p);m.theirs=o?null:first(foes.filter(p=>p.cd<.25),m.theirs?.p);
  // a pass that will be cut out is no longer ours, and one we shall cut out already is
  m.ours=m.have||!o&&!!m.mine&&(!m.theirs||m.mine.s+(ball.passed===t?-.12:.12)<m.theirs.s);
  const next=o?null:m.ours?m.mine||m.theirs:m.theirs||m.mine;
  m.focus=o?{x:ball.x,y:ball.y}:next?{x:next.x,y:next.y}:{x:ball.x,y:ball.y};
  // the man the play goes through
  m.key=o||(next&&next.p)||null;
  unitSet(t,m);
  if(m.ours)planAttack(t,m);else planDefence(t,m);
 }
}
// gives out jobs so that all together have the least to do; whoever has a job already tends to keep it
function share(men,jobs,cost){
 const n=Math.min(men.length,jobs.length),used=new Array(jobs.length).fill(false),pick=[];let best=1e9,out=null;
 const c=men.map(p=>jobs.map(j=>cost(p,j))),few=men.length<=jobs.length;
 // with more men than jobs some stay free: a job nobody would want costs them nothing
 const go=(i,sum,left)=>{
  if(sum>=best)return;
  if(i===men.length){best=sum;out=[...pick];return;}
  for(let j=0;j<jobs.length;j++)if(!used[j]){used[j]=true;pick[i]=j;go(i+1,sum+c[i][j],left);used[j]=false;}
  if(!few&&left>0){pick[i]=-1;go(i+1,sum+60,left-1);}
 };
 go(0,0,men.length-n);
 return out||[];
}

// ---- with the ball in the side's possession ----
// On a rush there is no time for places. Posts round the other goal, the most useful first: how far out from the
// goal line, and how far from the middle towards the ball's side.
const RUSH=[[95,-96],[0,40],[120,96],[250,-30]];
// A settled attack has the shape of the line's formation. For the centre, the left and right defender and the left
// and right wing: how far out from the other goal line, how far to the side, and what the place is for.
const ATTACK_SHAPE={
 // both defenders at the points, the centre in front of them, the wings low on either side of the goal
 '2-1-2':[[150,0,'middle'],[272,-98,'point'],[272,98,'point'],[72,-112,'low'],[72,112,'low']],
 // both defenders at the points, a wing on each side, the centre in the slot between them
 '2-2-1':[[118,0,'middle'],[290,-88,'point'],[290,88,'point'],[158,-140,'half'],[158,140,'half']],
 // one defender alone at the back; the other comes up beside the centre, behind two wings who play low
 '1-2-2':[[150,-58,'middle'],[292,0,'point'],[215,88,'point'],[70,-104,'low'],[70,104,'low']],
 // one defender at the back, three across in front of him, the centre at the goal
 '1-3-1':[[56,0,'net'],[300,0,'point'],[188,0,'middle'],[186,-170,'wing'],[186,170,'wing']]};
// One place of that shape as it is at this moment: the shape leans towards the ball. The man at the net and the low
// one on the other side wait at the far post, the wing away from the ball comes in for the pass across (all the
// way to the far post where nobody else stands there: "half"), and the men at the back stand deeper or further up
// with the mentality.
function shapePost(t,m,[front,off,job],mood){
 const dir=t?-1:1,b=(m.focus.y-GY)*dir,bf=(GX[1-t]-m.focus.x)*dir,side=Math.sign(b)||1,wide=Math.abs(b)>42;let f=front,o=off+clamp(b,-160,160)*.1;
 if(job==='net'){o=wide?-side*47:side*16;f=wide?47:64;}
 else if(job==='low'){if(off*b<0&&wide){o=Math.sign(off)*47;f=48;}else{o=Math.sign(off)*(bf<110?124:104);f=bf<110?62:78;}}
 else if(job==='wing'){if(off*b<0&&wide){o=off*.63;f=front*.66;}else o=off+b*.05;}
 else if(job==='half'){if(off*b<0&&wide){o=Math.sign(off)*50;f=56;}else o=off+b*.05;}
 else if(job==='middle'){o=off+clamp(b*.3,-44,44);f=bf<120?Math.min(front,132):front;}
 else{o=off*.8+clamp(b,-150,150)*.3;f=(bf<120?front-34:front)+(mood==='Attacking'?-40:mood==='Defensive'?40:0);}
 return{front:f,x:GX[1-t]-dir*f,y:GY+o*dir,job};
}
function planAttack(t,m){
 const dir=t?-1:1,g=GX[1-t],f=m.focus,up=(f.x-W/2)*dir,key=m.key,free=m.mates.filter(p=>p!==key&&!p.down),side=Math.sign(f.y-GY)||1;
 // ahead of the ball: as many of ours as of theirs, or more? Then it is a rush
 const theirs=m.foes.filter(q=>(q.x-f.x)*dir>-25).length,ours=m.mates.filter(p=>(p.x-f.x)*dir>-130).length;
 m.rush=up>-120&&up<250&&theirs<=2&&ours>=theirs&&!key?.down;
 m.settled=up>(m.settled?85:125);
 m.jobs=new Map();
 if(!m.settled&&!m.rush||!free.length||free[0].kind)return;
 const tac=tactics[t][lineOf(t)];
 if(m.rush&&!m.settled){
  const list=RUSH.slice(0,free.length).map(([front,off],k)=>{const fr=k===1?(g-f.x)*dir+95:front;return{front:fr,x:g-dir*fr,y:GY+off*side};});
  const got=share(free,list,(p,j)=>{
   // those who play further up in the formation go to the goal, the others stay behind the play
   const[deep,wide]=shapeSpot(p,p.plan||tac),ahead=clamp((deep-280)/150,-1,1),near=j.front<140?1:j.front>230?-1:0;
   return dist(p,j)-ahead*near*75-((j.y-GY)*wide*dir>0?22:0)-(p.post&&hyp(p.post.x-j.x,p.post.y-j.y)<70?38:0);
  });
  free.forEach((p,i)=>{const j=list[got[i]];p.post=j||null;if(j)m.jobs.set(p,j);});
  return;
 }
 // every man to his own place
 for(const p of free){
  const plan=p.plan||tac,list=ATTACK_SHAPE[plan.formation]||ATTACK_SHAPE['2-1-2'],j=shapePost(t,m,list[p.i]||list[0],plan.mentality);
  p.post=j;m.jobs.set(p,j);
 }
 // Somebody always stays behind the play. When the man who should has the ball, or has gone forward with it, the
 // one of the others who is furthest back takes his place at the point.
 let last=null;
 for(const p of free){const j=m.jobs.get(p);if(!last||j.front>m.jobs.get(last).front)last=p;}
 if(last&&m.jobs.get(last).front<235&&(!key||(g-key.x)*dir<250)){
  const j=shapePost(t,m,[296,0,'point'],(last.plan||tac).mentality);last.post=j;m.jobs.set(last,j);
 }
}
// The place near (x,y) where he is easiest to find: the way to him open, nobody at his side, no teammate
// in the same spot, and in front of the goal wherever he can also score from
function openSpot(p,x,y,reach){
 const m=minds[p.t],f=m.focus,dir=p.t?-1:1;
 if(p.spot&&p.spot.until>played&&hyp(p.spot.bx-x,p.spot.by-y)<45)return p.spot;
 let best=null,most=-1e9;
 const haze=(100-p.int)*.32,from={t:p.t,x:f.x,y:f.y};
 const look=(cx,cy)=>{
  cx=clamp(cx,M+32,W-M-32);cy=clamp(cy,M+28,H-M-28);
  const front=(GX[1-p.t]-cx)*dir;
  // not in the goalkeeper's small area, nor behind the net
  if(front>-GD-20&&front<AREA.deep+16&&Math.abs(cy-GY)<AREA.half+14)return;
  const at={x:cx,y:cy};let open=150,crowd=0;
  for(const q of m.foes)open=Math.min(open,hyp(q.x+q.vx*.2-cx,q.y+q.vy*.2-cy));
  for(const q of m.mates)if(q!==p){const d=hyp(q.x-cx,q.y-cy);if(d<95)crowd+=95-d;}
  const ball=hyp(f.x-cx,f.y-cy);if(ball<80)crowd+=80-ball;
  const s=Math.min(open,95)*.75+Math.min(laneGap(from,at),48)*1.05-crowd*.8-hyp(cx-x,cy-y)*.42-dist(p,at)*.1+goalOdds(p.t,cx,cy,.3)*110+(Math.random()-.5)*haze;
  if(s>most){most=s;best={x:cx,y:cy};}
 };
 look(x,y);if(p.spot)look(p.spot.x,p.spot.y);
 for(const r of[.55,1])for(let k=0;k<8;k++)look(x+Math.cos(k*.785+r)*reach*r,y+Math.sin(k*.785+r)*reach*r);
 best=best||{x,y};
 p.spot={...best,bx:x,by:y,until:played+.24+(100-p.int)/260+Math.random()*.16};
 return p.spot;
}
// Where the five of a formation stand when the other side has the ball in front of their goal: how far out from the
// goal line and how far from the middle (centre, left and right defender, left and right wing). The formation closes
// up, but it keeps its lines and every man his own side.
const OWN_END={
 // two defenders at the posts, the centre in the slot, a wing out towards each point
 '2-1-2':[[105,0],[44,-46],[44,46],[208,-114],[208,114]],
 // two defenders side by side in front of the goal, a wing beside the slot on each side, the centre on top of it
 '2-2-1':[[132,0],[46,-34],[46,34],[104,-106],[104,106]],
 // one defender in front of the goal, the centre and the other defender in front of him, the wings out at the points
 '1-2-2':[[185,-92],[42,0],[185,92],[255,-112],[255,112]],
 // one defender in front of the goal, the other in the slot between the wings, the centre on top
 '1-3-1':[[190,0],[42,0],[100,0],[118,-132],[118,132]]};
// his place in the formation: mentality and pressing move the whole shape, the ball shifts it a little
function homeSpot(p,tac,ours,short){
 const dir=p.t?-1:1,spot=shapeSpot(p,tac),own=GX[p.t],f=minds[p.t].focus||ball,pull=(100-p.dis)/200;
 const shift=MENTALITY[tac.mentality]*(short?.3:1)+(short?0:ours?190:tac.press==='High'?50:tac.press==='Low'?-60:0);
 // Without the ball the shape closes up as the ball comes nearer its own goal, and it slides towards the side the
 // ball is on. But every man keeps his own place across the floor, so that the far side is never left empty.
 const near=ours||short?0:clamp((430-(f.x-own)*dir)/230,0,1),deep=near&&!p.kind?(OWN_END[tac.formation]||OWN_END['2-1-2'])[p.i]:null;
 let out=spot[0]+shift+(f.x-W/2)*.35*dir,wide=spot[1];
 if(deep){out+=(deep[0]+shift*.25-out)*near;wide+=(deep[1]-wide)*near;}
 else if(near){out-=spot[0]*near*.18;wide*=1-near*.22;}
 const x=own+dir*out;
 return[clamp(x+(f.x-x)*pull*.35,130,W-130),GY+wide*dir+(f.y-GY)*(ours||short?.15+pull*.5:.12+pull*.4)];
}
function inAttack(p,dt,sp,tac){
 const m=minds[p.t],dir=p.t?-1:1,key=m.key,job=m.jobs.get(p);
 // after giving the ball to get past a man, he runs on to have it back
 if(!m.settled&&p.burst>played){goTo(p,clamp(p.x+dir*140,M+60,W-M-140),clamp(p.y+(GY-p.y)*.3,M+30,H-M-30),sp*1.06,dt);return;}
 if(job){
  // to his post and, once about there, wherever round it he can be found
  const d=dist(p,job),s=openSpot(p,job.x,job.y,job.front>230?52:40),hurry=m.rush||d>130?1.04:d>55?.9:.62;
  // he drifts a little, so that he is never easy to mark
  goTo(p,s.x+Math.sin(played*1.7+p.i*2.1)*7,s.y+Math.cos(played*1.4+p.i*1.7)*9,sp*hurry,dt);return;
 }
 let[x,y]=homeSpot(p,tac,true,false),reach=82;
 if(key&&key!==p&&!key.gk){
  const near=m.mates.filter(q=>q!==key).sort((a,b)=>dist(a,key)-dist(b,key)),foe=m.foes.reduce((a,b)=>a&&dist(a,key)<dist(b,key)?a:b,null);
  if(foe&&dist(foe,key)<95){
   // he is pressed: the nearest man comes to help, clear of the presser and a little behind; the next one
   // runs into the room behind the presser
   const away=Math.abs(key.y-GY)>H*.3?Math.sign(GY-key.y):Math.sign(key.y-foe.y)||1;
   if(near[0]===p){x=key.x-dir*36;y=key.y+away*118;reach=46;}
   else if(near[1]===p){x=Math.max(foe.x*dir,key.x*dir)*dir+dir*165;y=key.y-away*42;reach=60;}
  }
 }
 const s=openSpot(p,x,y,reach),far=dist(p,s);
 goTo(p,s.x,s.y,sp*(far>110?1:far>45?.85:.6),dt);
}

// ---- without it ----
// how much a man without the ball has to be watched
const danger=(t,q)=>threat(1-t,q.x,q.y)*7+goalOdds(1-t,q.x,q.y)*.9;
// Beside his man on the goal side. Close to goal he stands right by him; further out he drops off, towards
// the goal and into the way of a pass
function markPoint(t,q){
 const f=minds[t].focus,gx=GX[t]-q.x,gy=GY-q.y,d=hyp(gx,gy)||1,bx=f.x-q.x,by=f.y-q.y,b=hyp(bx,by)||1;
 const gap=d<215?22:22+(d-215)*.34,lean=Math.min(36,b*.17)*(d<215?.55:1);
 return[q.x+q.vx*.14+gx/d*gap+bx/b*lean,q.y+q.vy*.14+gy/d*gap+by/b*lean];
}
// A zone each, in the shape of the formation. The men to be watched are shared out from the most dangerous down:
// each goes to the defender whose place he is nearest to, as long as that is near enough ("reach", and further for
// a dangerous man). A defender with nobody in his part of the floor keeps his place, also on the far side from the
// ball. "lim": how far from his place a defender may follow his man.
function zoneJobs(t,m,men,foes,tac,reach,lim){
 const spots=new Map(men.map(p=>[p,homeSpot(p,p.plan||tac,false,false)])),free=new Set(men);
 for(const{q,d}of foes.map(q=>({q,d:danger(t,q)})).sort((a,b)=>b.d-a.d)){
  let best=null,least=reach+d*90;
  for(const p of free){const[hx,hy]=spots.get(p),gap=hyp(q.x-hx,q.y-hy)-(p.marks===q?22:0);if(gap<least){least=gap;best=p;}}
  if(!best)continue;
  free.delete(best);best.marks=q;const[hx,hy]=spots.get(best);m.jobs.set(best,{kind:'zone',q,x:hx,y:hy,lim:lim+d*55});
 }
 for(const p of free){p.marks=null;const[hx,hy]=spots.get(p);m.jobs.set(p,{kind:'zone',q:null,x:hx,y:hy,lim});}
}
function planDefence(t,m){
 const dir=t?-1:1,own=GX[t],c=m.key,f=m.focus,tac=tactics[t][lineOf(t)],deep=(f.x-W/2)*dir<20;
 m.jobs=new Map();m.settled=m.rush=false;
 if(!c||c.t===t)return;
 const men=m.mates.filter(p=>!p.down&&!p.wall),still=c.gk||c===freeHit;if(!men.length)return;
 const press=(men[0].plan||tac).press;
 // the one who goes to the man with the ball: soonest there, from the goal side
 const far=p=>dist(p,c)+((p.x-c.x)*dir>25?45:0)-(m.press===p?30:0)+(p===ball.owner?999:0);
 const close=hyp(c.x-own,c.y-GY)<170,wall=Math.abs(f.y-GY)>H*.3;
 if(!deep&&!men[0].kind){
  // The ball is in the other half: this is where a formation shows. Its front men go for the ball, the others keep
  // their lines behind them and take whoever comes into their part of the floor.
  const level=p=>(LEVELS[(p.plan||tac).formation]||LEVELS['2-1-2'])[p.i]??1;
  const front=men.filter(p=>level(p)===2).sort((a,b)=>far(a)-far(b)),others=men.filter(p=>level(p)<2);
  // (a front man who is serving no purpose up there, because the line has no ball to go for, keeps its shape too)
  if(still)others.push(...front);
  m.press=still?null:front[0]||null;
  // (pressing low, he only shows the man which way to go until the ball is over the half-way line)
  if(m.press)m.jobs.set(m.press,{kind:press==='Low'?'wait':'press'});
  // A second forward takes away the nearest pass, so that the ball has to go up his partner's side. With one
  // forward only, the nearest of the middle does that when the line presses high.
  const others2=[...others].sort((a,b)=>far(a)-far(b));
  const second=front[1]||(press==='High'&&!still?others2.find(p=>level(p)===1&&dist(p,c)<240):null);
  // (the second of two forwards hunts with the first: he comes at the man from the other side once he is near)
  if(second&&!still){m.jobs.set(second,{kind:second===front[1]?'hound':'double'});if(others.includes(second))others.splice(others.indexOf(second),1);}
  else if(second)others.includes(second)||others.push(second);
  const foes=m.foes.filter(q=>q!==c);
  zoneJobs(t,m,others,foes,tac,105,85);
  // pressing high, one of the middle with nobody to watch steps up to the man the ball is most likely to go to
  if(press==='High'&&!still){
   const out=foes.filter(q=>dist(q,c)<230&&!others.some(p=>p.marks===q)).sort((a,b)=>dist(a,c)-dist(b,c))[0];
   const step=out&&others.filter(p=>level(p)===1&&!p.marks).sort((a,b)=>dist(a,out)-dist(b,out))[0];
   if(step&&dist(step,out)<200){step.marks=out;m.jobs.set(step,{kind:'mark',q:out});}
  }
  return;
 }
 const order=[...men].sort((a,b)=>far(a)-far(b));
 m.press=still?null:order[0];
 // (nobody may go near a free hit or a goalkeeper with the ball)
 if(!still)m.jobs.set(m.press,{kind:press==='Low'&&!deep?'wait':'press'});
 let rest=still?order:order.slice(1);
 // a second one when pressing high, or against a man caught on the boards, or right in front of goal
 if(!still&&rest.length>1&&dist(rest[0],c)<(press==='High'?260:110)&&(press==='High'||press==='Normal'&&wall||close)){m.jobs.set(rest[0],{kind:'double'});rest=rest.slice(1);}
 // The others defend their own part of the floor, in the shape of their formation: the defenders in front of the
 // goal, the wings further out, each on his own side. (Special units have shapes of their own: see units.js.)
 zoneJobs(t,m,rest,m.foes.filter(q=>q!==c),tac,70,38);
}
function inDefence(p,dt,sp,tac){
 const m=minds[p.t],dir=p.t?-1:1,own=GX[p.t],c=m.key,job=m.jobs.get(p),f=m.focus;
 // behind the ball again as fast as he can
 const back=(p.x-f.x)*dir>10?1.05:1;
 if(job&&c){
  if(job.kind==='press'||job.kind==='double'||job.kind==='hound'){
   p.presses=true;
   const gx=own+dir*40-c.x,gy=GY-c.y,d=hyp(gx,gy)||1,near=dist(p,c),hot=d<250,lead=.1+p.int/800;
   if(job.kind==='hound'&&near<150&&m.press&&m.press!==p){
    // the two forwards take the man between them: this one from the side his partner leaves open
    const o=m.press,ax=c.x-o.x,ay=c.y-o.y,a=hyp(ax,ay)||1;
    goTo(p,f.x+c.vx*lead+ax/a*10+gx/d*8,f.y+c.vy*lead+ay/a*10+gy/d*8,sp*back,dt);return;
   }
   if((job.kind==='double'||job.kind==='hound')&&!hot){
    // the second man does not chase the ball too: he takes away the nearest pass
    const q=m.foes.filter(q=>q!==c).reduce((a,b)=>a&&dist(a,c)<dist(b,c)?a:b,null);
    if(q){goTo(p,c.x+(q.x-c.x)*.55,c.y+(q.y-c.y)*.55,sp,dt);return;}
   }
   // from the goal side and, the cleverer he is, from the middle, so that the way left open leads to the boards
   const gap=near>64?30:hot?6:14,inner=Math.sign(GY-c.y)*Math.min(hot?6:18,Math.abs(GY-c.y)*.5)*p.int/90;
   goTo(p,f.x+c.vx*lead+gx/d*gap,f.y+c.vy*lead+gy/d*gap+inner,sp*back,dt);return;
  }
  if(job.kind==='zone'){
   // his place, and from there towards his man: beside him on the goal side, but never far from the place
   let x=job.x,y=job.y;
   if(job.q){const[mx,my]=markPoint(p.t,job.q);let dx=mx-x,dy=my-y;const d=hyp(dx,dy);if(d>job.lim){dx*=job.lim/d;dy*=job.lim/d;}x+=dx;y+=dy;}
   const far=hyp(x-p.x,y-p.y);
   goTo(p,clamp(x,M+40,W-M-40),clamp(y,M+30,H-M-30),sp*back*(far>70?1:far>25?.9:.72),dt);return;
  }
  if(job.kind==='wait'){
   // pressing low: he only keeps between the man and the goal until the ball is over the half-way line
   const gx=own-c.x,gy=GY-c.y,d=hyp(gx,gy)||1;goTo(p,c.x+gx/d*120,c.y+gy/d*120,sp*.85,dt);return;
  }
  if(job.kind==='mark'){
   const[x,y]=markPoint(p.t,job.q),d=hyp(x-p.x,y-p.y);goTo(p,x,y,sp*back*(d>70?1:d>25?.9:.75),dt);return;
  }
  if(job.kind==='cover'){goTo(p,own+dir*78+(f.x-own)*.12,GY+(f.y-GY)*.3,sp*back,dt);return;}
 }
 const[x,y]=homeSpot(p,tac,false,false),far=hyp(x-p.x,y-p.y);
 goTo(p,clamp(x,M+40,W-M-40),clamp(y,M+30,H-M-30),sp*(far>120?1:far>50?.85:.6),dt);
}

// ---- the man with the ball ----
// the way he carries it: where there is room, towards where it is worth more
function carryOn(p,dt,sp,defend){
 const m=minds[p.t],dir=p.t?-1:1;
 if((p.looks=(p.looks||0)-dt)<=0||p.way===undefined){
  p.looks=.13+(100-p.int)/420;
  const here=threat(p.t,p.x,p.y),now=hyp(p.vx,p.vy)>30?Math.atan2(p.vy,p.vx):dir>0?0:Math.PI;let best=now,most=-1e9;
  for(let k=0;k<14;k++){
   const a=k*Math.PI/7,x=p.x+Math.cos(a)*82,y=p.y+Math.sin(a)*82,front=(GX[1-p.t]-x)*dir;
   if(x<M+30||x>W-M-30||y<M+28||y>H-M-28)continue;
   if(front>-GD-16&&front<AREA.deep+18&&Math.abs(y-GY)<AREA.half+12)continue;
   let room=140,wall=999;
   for(const q of m.foes){room=Math.min(room,hyp(q.x+q.vx*.28-x,q.y+q.vy*.28-y));const at=clamp(((q.x-p.x)*(x-p.x)+(q.y-p.y)*(y-p.y))/6724,0,1);wall=Math.min(wall,hyp(p.x+(x-p.x)*at-q.x,p.y+(y-p.y)*at-q.y));}
   const on=defend?-Math.abs(x-(W/2-dir*140))*.1:(threat(p.t,x,y)-here)*(m.rush?1500:1050)+(x-p.x)*dir*(m.settled?.05:.2);
   const s=Math.min(room,115)*.62-(wall<34?(34-wall)*2.2:0)+on+Math.cos(a-now)*13+(Math.random()-.5)*(100-p.int)*.4;
   if(s>most){most=s;best=a;}
  }
  p.way=best;
 }
 // in their half with nobody near he takes his time and looks; on a rush he goes flat out
 const near=Math.min(999,...m.foes.map(q=>dist(p,q))),calm=m.settled&&!m.rush&&near>95?.66:1;
 steer(p,Math.cos(p.way),Math.sin(p.way),sp*(.82+p.ctl/600)*calm,dt);
}
// Shoot, pass or keep it: everything he can do is weighed in the same coin, the share of a goal it is
// worth. A cleverer player weighs more exactly
function weighUp(p,tac,defend){
 const m=minds[p.t],t=p.t,dir=t?-1:1,near=Math.min(999,...m.foes.map(q=>dist(p,q))),squeezed=clamp((66-near)/40,0,1);
 const haze=()=>1+(Math.random()-.5)*(100-p.int)/75,here=threat(t,p.x,p.y),held=played-(p.since0??played);
 // what it costs to lose it here: the other side then has it there
 const loss=(x,y)=>threat(1-t,x,y)*.9+.012;
 let best='keep',q=null,worth=(here*(1+.08*clamp((near-60)/80,0,1))-squeezed*(.42-p.ctl/330)*(here+loss(p.x,p.y))-Math.max(0,held-1.3)*.011)*haze();
 if(!defend){
  const taste=SHOOT_TASTE[tac.shoot]||1,sight=inTheWay(p,p.x,p.y),hidden=sight===1&&m.settled&&screened(p)?.04:0,odds=goalOdds(t,p.x,p.y)*sight*(1-.2*squeezed)+hidden;
  // from a hopeless place he keeps it rather than throws it away
  const s=odds*taste<.036?0:(odds+.012)*taste*haze();
  if((GX[1-t]-p.x)*dir>26&&s>worth){worth=s;best='shoot';}
 }
 for(const r of m.mates){
  if(r===p||r.coming)continue;
  const d0=dist(p,r),time=d0/clamp(d0*1.7+170,320,620),x=clamp(r.x+r.vx*time*.8,M+14,W-M-14),y=clamp(r.y+r.vy*time*.8,M+14,H-M-14),d=hyp(x-p.x,y-p.y);
  if(d<48)continue;
  let odds=passOdds(p,x,y,d),open=150;
  for(const f of m.foes)open=Math.min(open,hyp(f.x+f.vx*time-x,f.y+f.vy*time-y));
  if(open<40)odds*=.55+open/90;
  const shot=(GX[1-t]-x)*dir>26?goalOdds(t,x,y,time)*inTheWay(p,x,y)*(open<42?.6:1):0;
  const then=Math.max(threat(t,x,y)*(.8+.28*clamp(open/90,0,1)),shot*.92);
  let v=odds*then-(1-odds)*loss((p.x+x)/2,(p.y+y)/2);
  if(defend)v=odds*.05-(1-odds)*.05;
  v*=haze();
  // the ball has been with him for a while: on with it
  v+=Math.min(.012,held*.005);
  if(v>worth){worth=v;best='pass';q=r;q.fedBy=shot*.92>threat(t,x,y);}
 }
 return{best,q};
}
// what each way of playing thinks of a shot
const SHOOT_TASTE={Patient:.8,Normal:.98,'On sight':1.5};
function onTheBall(p,dt,sp,tac){
 const dir=p.t?-1:1,tx=GX[1-p.t],front=(tx-p.x)*dir;
 lookAround(p,dt);
 if(p.held!==ball.took){p.held=ball.took;p.since0=played;p.way=undefined;p.mull=p.hurry>played?.03:.07+(100-p.ctl)/420+(100-p.int)/520;}
 // the last seconds of a period or of the match: there is only just time for the ball to get there, so he has
 // a go at goal from where he is, even from his own half
 if(!shootout&&time<hyp(tx-p.x,GY-p.y)/LAST_PACE+.15){lastShot(p);return;}
 // short of players: away with it. With a man more in front of their goal: see units.js
 const defend=!!p.down&&(p.x-W/2)*dir<40;
 if(defend&&p!==freeHit&&unitSweep(p,dt,sp))return;
 if(!defend&&beatKeeper(p,dt,sp))return;
 if(breakaway(p)){finishAlone(p,dt,sp);return;}
 if(minds[p.t].set&&unitCarry(p,dt,sp,tac))return;
 carryOn(p,dt,sp,defend);
 // nobody in the other goal: he has a go from anywhere, more readily with the way clear
 if(front>150&&emptyNet(p.t)&&Math.random()<dt*(laneGap(p,{x:tx,y:GY})>24?1.5:.2)*(.5+p.int/140)){netShot(p);return;}
 if((p.mull-=dt)>0)return;
 p.mull=.1+(100-p.int)/520+Math.random()*.06;
 const foe=Math.min(999,...minds[p.t].foes.map(q=>dist(p,q)));
 if(defend&&foe<60&&Math.random()<.3){lobAway(p);return;}
 const{best,q}=weighUp(p,tac,defend);
 if(best==='shoot'){faceGoal(p);shoot(p,Math.random()*.5+.4);}
 else if(best==='pass'){turnTo(p,q.x,q.y,.9);passTo(p,q);if(q.fedBy)q.fed=played+1;}
}
// he turns towards what he is playing at, but no further than a man can without running round the ball
function turnTo(p,x,y,most){
 const now=Math.atan2(p.fy,p.fx),to=Math.atan2(y-p.y,x-p.x),a=now+clamp(Math.atan2(Math.sin(to-now),Math.cos(to-now)),-most,most);p.fx=Math.cos(a);p.fy=Math.sin(a);
}
const faceGoal=p=>{const x=GX[1-p.t]-p.x,y=(GY-p.y)*.8,d=hyp(x,y)||1;p.fx=x/d;p.fy=y/d;};
// a ball that reaches his stick where he can score: first time, before the goalkeeper is across
// (whether he goes for it, and how well he meets it, is decided with the stick: see engine.js)
function firstTime(p,clean=1){faceGoal(p);shoot(p,Math.random()*.4+.5,clean,true);log(p.t,'One-timer by '+p.name);}
