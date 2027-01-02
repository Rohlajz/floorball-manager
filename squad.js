// lines and positions: three lines of five skaters and two goalkeepers
const LINES=3,DRESSED=LINES*5+2,GK1=LINES*5;
// the order the match engine uses for its five skaters
const POS=['C','LD','RD','LW','RW'];
const POSNAME={C:'Center',LD:'Left defender',RD:'Right defender',LW:'Left wing',RW:'Right wing',GK:'Goalkeeper'};
const HAND={L:'Left',R:'Right'};
const SHOW=['LW','C','RW','LD','RD'];
const slotAt=(line,pos)=>line*5+POS.indexOf(pos);
const bio=(gk,pos)=>({pos:gk?'GK':pos||pick(POS),hand:Math.random()<.7?'L':'R'});
// the position a squad has fewest players for
const rarest=list=>[...POS].sort((a,b)=>list.filter(p=>p.pos===a).length-list.filter(p=>p.pos===b).length)[0];
// brings a squad up to two goalkeepers and fifteen skaters
function topUp(list,level){
 let added=0;
 while(list.filter(p=>p.gk).length<2){list.push(makePlayer(level,true));added++;}
 while(list.filter(p=>!p.gk).length<LINES*5){list.push(Object.assign(makePlayer(level),{pos:rarest(list)}));added++;}
 return added;
}
function roster(level){
 const list=[];topUp(list,level);return list;
}
// best player per position, line by line; holes are filled with the best left over
function buildLines(list,score=rating){
 const sorted=[...list].sort((a,b)=>score(b)-score(a)),free=sorted.filter(p=>!p.gk),out=Array(DRESSED).fill(null);
 const take=i=>i<0?null:free.splice(i,1)[0];
 for(let line=0;line<LINES;line++){
  POS.forEach((pos,k)=>{out[line*5+k]=take(free.findIndex(p=>p.pos===pos));});
  POS.forEach((pos,k)=>{if(!out[line*5+k])out[line*5+k]=take(free.length?0:-1);});
 }
 sorted.filter(p=>p.gk).slice(0,2).forEach((p,k)=>{out[GK1+k]=p;});
 return out;
}
// playing out of position costs rating points: less for the young, who adapt faster,
// and more for a forward in defence or a defender in attack
const AGE_COST=[[20,2],[25,3],[30,4],[99,5]],SWAP_COST=3;
function posCost(p,slot){
 if(slot>=GK1||p.pos===POS[slot%5])return 0;
 const back=pos=>pos.endsWith('D');
 return AGE_COST.find(([age])=>p.age<=age)[1]+(back(p.pos)!==back(POS[slot%5])?SWAP_COST:0);
}
function atPos(p,slot){
 const cost=posCost(p,slot);if(!cost)return p;
 const q={...p};for(const s of SKILLS)q[s]=Math.max(1,q[s]-cost);return q;
}
// gives older careers positions, sticks and full squads
// a new club carries START_SIZE players: 3 goalkeepers and the rest skaters; extras are weaker reserves.
// Done once per career, so players sold later are not replaced for free.
function fillReserves(){
 if(G.reserves)return;G.reserves=true;
 const level=Math.round(G.squad.reduce((s,p)=>s+rating(p),0)/G.squad.length)-6;
 let added=0;
 while(G.squad.length<START_SIZE){
  const gk=G.squad.filter(p=>p.gk).length<3;
  G.squad.push(gk?makePlayer(level,true):Object.assign(makePlayer(level),{pos:rarest(G.squad)}));added++;
 }
 if(added)G.news=`Your squad now has ${START_SIZE} players: ${added} reserves have joined.`;
}
function fillSquads(){
 const give=list=>{for(const p of list)if(!p.pos)Object.assign(p,bio(p.gk,p.gk?'GK':rarest(list)));};
 give(G.market);give(G.clubs.flatMap(c=>c.youth));
 give(G.squad);
 if(realOnly(G.clubs[0]))callUp(0,G.squad);
 const added=topUp(G.squad,Math.round(G.squad.reduce((s,p)=>s+rating(p),0)/G.squad.length));
 if(added)G.news=`Teams now dress 2 goalkeepers and 15 skaters. ${added} players have joined your squad.`;
 G.clubs.slice(1).forEach(c=>{if(c.players&&!c.gone){give(c.players);if(realOnly(c))callUp(G.clubs.indexOf(c),c.players);topUp(c.players,c.level);}});
 if(G.lineup.length!==DRESSED)autoPick();
}
const posTag=(p,slot)=>`${p.pos}${slot!==undefined&&slot<GK1&&p.pos!==POS[slot%5]?' (out of position)':''} ${p.gk?'':`· ${p.hand} stick`}`;
// read-only lines, for the team card
function lineupList(list){
 const row=(label,p,slot)=>`<tr><td>${label}</td><td>${p?`${tagName(p)} <small>${p.gk?'':p.hand+' · '}${rating(p)}${slot<GK1&&p.pos!==POS[slot%5]?' · plays '+p.pos:''}</small>`:'–'}</td></tr>`;
 let h='<h3>Starting lineup</h3><table>'+row('GK',list[GK1],GK1)+row('GK 2',list[GK1+1],GK1+1)+'</table>';
 for(let l=0;l<LINES;l++)h+=`<h3>Line ${l+1}</h3><table>${SHOW.map(pos=>row(pos,list[slotAt(l,pos)],slotAt(l,pos))).join('')}</table>`;
 return h;
}
// green when fresh, turning red towards 30%, the lowest a player can drop to
const fitBar=v=>`<span class="fit" role="img" aria-label="Fitness ${v}%" title="Fitness ${v}%"><u style="width:${v}%;background:hsl(${Math.round(clamp((v-30)/70,0,1)*120)},70%,45%)"></u></span>`;
// the places of a line as its formation has them on the floor: the front on top, each row from left to right
const lineRows=f=>formationRows(FORMATIONS[f]?f:'2-1-2',FORMATIONS).map(r=>r.map(k=>POS[k]));
// One line is shown at a time, chosen with the buttons above it. All three are in the page, so that a player can be
// carried from one to another: hold him over a button for a moment and that line opens
// need(l): does a place in this line wait for a player who can play?
const linePicker=need=>`<div class="row tabs linepick">${[0,1,2].map(l=>`<button data-planline="${l}" class="${l===planLine?'on':''}" aria-pressed="${l===planLine}"><span>Line ${l+1}</span>${need(l)?' <i class="lineneed" title="A place in this line needs a player">!</i>':''}</button>`).join('')}</div>`;
const oneLine=(l,html)=>`<div class="oneline" data-oneline="${l}"${l===planLine?'':' hidden'}>${html}</div>`;
function showLine(l){
 planLine=l;
 document.querySelectorAll('[data-oneline]').forEach(e=>{e.hidden=+e.dataset.oneline!==l;});
 document.querySelectorAll('.lines [data-planline]').forEach(b=>{const on=+b.dataset.planline===l;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
}
// your lineup laid out as on the floor, in the formation each line plays
// team: {kind,list,ids,mine} for the youth team or the B team, nothing for your first team
function lineCard(label,slot,team){
 const gk=slot>=GK1,now=(team?team.list:teamPool('main')).find(p=>p.id===(team?team.ids:G.lineup)[slot]);
  // position top left (orange when he plays somewhere else), rating top right; drag by the top, the face or the name
  const out=now&&!gk&&now.pos!==POS[slot%5],drag=now?`data-drag="${now.id}"`:'';
  return`<div class="slot pcard${now?'':' vacant'}${isOut(now)||now&&team?.away?.(now)?' hurt':''}" data-drop="${slot}"${now&&team?.away?.(now)?' title="Away at a more important match at the same time"':''}${team?` data-team="${team.kind}"`:''}${now?` data-card="${now.id}"`:''}><span class="ptop${now?' grip':''}" ${drag}><b class="ppos${out?' out':''}">${now?now.pos:label}</b><i aria-hidden="true">${now&&!out?'⠿':''}</i><b class="povr">${now?rating(now):'–'}${out?` <span class="pdown" title="Playing out of position">-${posCost(now,slot)}</span>`:''}</b></span><span class="pface" ${drag}>${now?face(now,56):''}</span>${out?`<small class="pout">plays ${label}</small>`:''}${team?.mine?.[slot]!==undefined?'<small class="ok">✔ your pick</small>':''}<span class="pick">${now?`<button class="name" data-card="${now.id}" ${drag}>${now.name}</button>`:'<span>empty</span>'}</span>${now?fitBar(now.fit):''}</div>`;
 }
function lineupEditor(){
 const row=(line,list)=>`<div class="five" style="--n:${list.length}">${list.map(pos=>lineCard(pos,slotAt(line,pos))).join('')}</div>`;
 capMain();
 const pool=teamPool('main'),need=l=>G.lineup.slice(l*5,l*5+5).some(id=>{const p=pool.find(p=>p.id===id);return!p||isOut(p);});
 let h='<div class="card lines">'+guestLine(starters(),'main')+linePicker(need);
 for(let l=0;l<LINES;l++)h+=oneLine(l,`<h3>Line ${l+1} <small>${planText(l)}</small></h3>${lineRows(G.tactics[l].formation).map(r=>row(l,r)).join('')}`);
 return h+`<h3>Goalkeepers</h3><div class="five" style="--n:2">${lineCard('GK',GK1)}${lineCard('GK 2',GK1+1)}</div><div class="row rotate"><button data-rotate="1" class="${G.rotateGK?'on':''}" aria-pressed="${!!G.rotateGK}">Switch goalkeepers every round: ${G.rotateGK?'On':'Off'}</button></div></div>`;
}
// with switching on, the two goalkeepers trade places after every match
function rotateKeepers(){
 const a=G.lineup[GK1],b=G.lineup[GK1+1];
 if(G.rotateGK&&a&&b){G.lineup[GK1]=b;G.lineup[GK1+1]=a;}
}
// choosing a player who already has a place swaps the two
function setSlot(slot,id){
 const from=G.lineup.indexOf(id),pool=teamPool('main'),find=id=>pool.find(p=>p.id===id);
 if(id&&from<0&&isGuest(find(id),'main')&&!isGuest(find(G.lineup[slot]),'main')&&guestCount(G.lineup.map(find),'main',find(id).gk)>=guestMax(find(id).gk)){guestRefused=true;return;}
 if(id&&from>=0)G.lineup[from]=G.lineup[slot];
 G.lineup[slot]=id;
}

// drag a player onto a place in the lineup, with a mouse or a finger
let drag=null;
const fits=(p,slot)=>p.gk===(slot>=GK1);
// each lineup takes players of its own squad only
const takes=(el,p)=>!isOut(p)&&fits(p,+el.dataset.drop)&&(el.dataset.team?teamPool(el.dataset.team):teamPool('main')).includes(p);
// While a player is held near the top or bottom of the screen (or of the match window) it scrolls,
// faster the closer to the edge. On a phone the menu stays on top, so the upper zone starts under it.
function edgeScroll(){
 // held over the button of another line: it opens
 const b=document.elementFromPoint(drag.x,drag.y)?.closest('.lines [data-planline]'),l=b&&document.querySelector('[data-oneline]')?+b.dataset.planline:-1;
 if(l<0||l===planLine)drag.wait=0;
 else if((drag.wait=(drag.wait||0)+1)>10){drag.wait=0;showLine(l);}
 const box=drag.box,view=box?box.getBoundingClientRect():null,bar=document.querySelector('#office aside');
 let top=view?view.top:0;const bottom=view?view.bottom:(window.visualViewport?.height||innerHeight);
 if(!view&&bar){const r=bar.getBoundingClientRect();if(r.width>innerWidth*.9)top=Math.max(0,r.bottom);}
 const zone=clamp((bottom-top)*.18,60,140),up=top+zone-drag.y,down=drag.y-(bottom-zone);
 // picking somebody up inside a zone does not scroll until he is moved towards that edge
 const d=up>0&&(drag.y0>top+zone||drag.y<drag.y0-20)?-up:down>0&&(drag.y0<bottom-zone||drag.y>drag.y0+20)?down:0;
 if(!d)return;
 const step=Math.sign(d)*(4+14*Math.min(1,Math.abs(d)/zone));
 if(box)box.scrollTop+=step;else scrollBy(0,step);
 moveGhost();
}
function endDrag(){
 if(!drag)return;
 clearInterval(drag.timer);if(drag.ghost)drag.ghost.remove();
 document.querySelectorAll('.over,.open').forEach(e=>e.classList.remove('over','open'));
 drag=null;
}
const dropAt=(x,y)=>{
 const el=document.elementFromPoint(x,y);
 if(drag.number)return el&&el.closest('[data-numdrop]');
 if(drag.sp)return el&&el.closest('[data-spdrop]');
 const to=el&&el.closest('[data-drop]');
 return to&&takes(to,drag.p)?to:null;
};
function moveGhost(){
 drag.ghost.style.left=drag.x+'px';drag.ghost.style.top=drag.y+'px';
 document.querySelectorAll('.over').forEach(e=>e.classList.remove('over'));
 const to=dropAt(drag.x,drag.y);if(to)to.classList.add('over');
}
if(document.addEventListener){
 document.addEventListener('pointerdown',e=>{
  const from=e.target.closest('[data-drag]');
  // the Sell button on a player's row is for clicking only
  if(!from||e.button||e.target.closest('[data-sell]'))return;
  // a finger on a name scrolls the page; the dotted grip drags
  if(e.pointerType==='touch'&&!from.classList.contains('grip'))return;
  endDrag();
  const number=from.classList.contains('shirt'),p=[...G.squad,...myJuniors(),...RES.flatMap(teamList)].find(q=>q.id===+from.dataset.drag);
  if(p)drag={p,number,id:e.pointerId,box:from.closest('#plans .window'),sp:from.dataset.spfrom!==undefined,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};
 });
 document.addEventListener('pointermove',e=>{
  // a second finger does not move the player
  if(!drag||e.pointerId!==drag.id)return;
  drag.x=e.clientX;drag.y=e.clientY;
  if(!drag.ghost){
   if(Math.hypot(drag.x-drag.x0,drag.y-drag.y0)<6)return;
   drag.ghost=document.body.appendChild(Object.assign(document.createElement('div'),{className:'ghost',textContent:drag.number?'':`${tagName(drag.p)} · ${drag.p.pos}${drag.p.gk?'':' '+drag.p.hand} · ${rating(drag.p)}`}));
   // a number being moved is just its shirt
   if(drag.number){drag.ghost.className='ghost num shirtghost';drag.ghost.innerHTML=shirt(drag.p.num,drag.p.gk);}
   // show where this player can go
   if(!drag.number)document.querySelectorAll(drag.sp?'[data-spdrop]':'[data-drop]').forEach(s=>{if(drag.sp||takes(s,drag.p))s.classList.add('open');});
   drag.timer=setInterval(edgeScroll,30);
  }
  moveGhost();
 });
 document.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.ghost){endDrag();return;}
  const to=dropAt(e.clientX,e.clientY),id=drag.p.id,number=drag.number,sp=drag.sp;
  // the click that follows a drag must not open the player card
  const eat=c=>{c.stopPropagation();c.preventDefault();};
  addEventListener('click',eat,true);setTimeout(()=>removeEventListener('click',eat,true),0);
  endDrag();
  if(to&&sp){setSpecial(to.dataset.spdrop,id);specialChanged();}
  else if(to){if(number)setNumber(id,+to.dataset.numdrop);else if(to.dataset.team)pickPlace(to.dataset.team,+to.dataset.drop,id);else setSlot(+to.dataset.drop,id);
   // during a match the window is redrawn and the team on the floor changes with it
   if(inWindow)specialChanged();else{save();render();}}
 });
 document.addEventListener('pointercancel',endDrag);
}
