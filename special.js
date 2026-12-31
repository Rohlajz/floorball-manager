// Power-play and penalty-kill units: two of each, picked from the dressed skaters.
// Special units for every uneven or thinned-out situation: two of each, picked from the dressed skaters.
// The key is skaters of your side v skaters of theirs; 6v5 is with your goalkeeper pulled.
const attack=(title,size,formation)=>({title,size,type:'attack',extra:['shoot','Shooting'],fresh:{formation,shoot:'Normal'}}),
 defend=(title,size,formation)=>({title,size,type:'defend',extra:['press','Pressing'],fresh:{formation,press:'Low'}}),
 level=(title,size,formation)=>({title,size,type:'level',extra:['shoot','Shooting'],fresh:{formation,shoot:'Normal'}});
const SPECIAL={
 '5v4':attack('Power play 5 v 4',5,'1-3-1'),'5v3':attack('Power play 5 v 3',5,'1-3-1'),'4v3':attack('Power play 4 v 3',4,'Diamond'),
 '4v5':defend('Penalty kill 4 v 5',4,'Box'),'3v5':defend('Penalty kill 3 v 5',3,'Triangle'),'3v4':defend('Penalty kill 3 v 4',3,'Triangle'),
 '4v4':level('4 v 4',4,'Box'),'3v3':level('3 v 3',3,'Triangle'),'6v5':attack('Goalkeeper pulled 6 v 5',6,'2-2-2'),
 '5v6':defend('Their net is empty 5 v 6',5,'2-1-2')};
const unitsOf=kind=>SPECIAL[kind].type==='level'?3:2;
const sitName=k=>k==='so'?'Penalty shots':k.replace('v',' v ');
const SPECIAL_GROUPS=[['Power play',['5v4','5v3','4v3']],['Penalty kill',['4v5','3v5','3v4']],['Even',['4v4','3v3']],['Empty net',['6v5','5v6']],['Shootout',['so']]];
const formationsOf=kind=>Object.keys(SHAPES).filter(f=>SHAPES[f].length===SPECIAL[kind].size);
const roleWants=(kind,formation)=>({3:formation==='Triangle'?['LD','LW','RW']:['LD','RD','C'],4:formation==='Diamond'?['LD','LW','RW','C']:['LD','RD','LW','RW'],5:POS,6:['LD','RD','LW','RW','C','C']})[SPECIAL[kind].size];
let lineView='lines',spKind='5v4',spUnit=0;
function specialPlans(){
 if(!G.special)G.special={};
 // careers with only a power play and a penalty kill keep them
 for(const[was,now]of[['pp','5v4'],['pk','4v5']])if(G.special[was]){G.special[now]=G.special[was];delete G.special[was];}
 for(const[kind,s]of Object.entries(SPECIAL)){
  const list=G.special[kind]||(G.special[kind]=[]);
  while(list.length<unitsOf(kind))list.push({...s.fresh,ids:[]});
 }
 if(!G.special.so)G.special.so={ids:[]};
 return G.special;
}
const skill=(p,kind)=>{const t=SPECIAL[kind].type,a=p.sho+p.pas+p.ctl,d=p.def+p.int+p.phy;return t==='attack'?a:t==='defend'?d:a+d;};
// the best players for the job, each near his own position
function autoUnit(list,kind,formation,taken){
 const best=list.filter(p=>!taken.has(p)).sort((a,b)=>skill(b,kind)-skill(a,kind)).slice(0,SPECIAL[kind].size);
 return roleWants(kind,formation).map(pos=>{const at=Math.max(0,best.findIndex(p=>p.pos===pos));return best.splice(at,1)[0];}).filter(Boolean);
}
// the two units of a kind as players: the chosen ones, with gaps filled by the game
function unitPlayers(kind,plans,list){
 const taken=new Set();
 return plans.map(plan=>{
  const size=SPECIAL[kind].size,chosen=Array.from({length:size},(_,k)=>list.find(p=>p.id===plan.ids?.[k]));
  const used=new Set(chosen.filter(Boolean));
  const spare=autoUnit(list,kind,plan.formation,new Set([...used,...taken]));
  const unit=chosen.map(p=>{const q=p||spare.shift()||list.find(q=>!used.has(q));if(q)used.add(q);return q;});
  unit.forEach(p=>taken.add(p));
  return unit;
 });
}
// for the match engine: places in the list of fifteen dressed skaters; "own" is your club
function specialFor(skaters,own){
 const plans=own?specialPlans():null,out={};
 // your five for a shootout, in the order they shoot
 if(own)out.so=shootoutFive(skaters.slice(0,GK1)).map(p=>skaters.indexOf(p));
 for(const[kind,s]of Object.entries(SPECIAL)){
  const list=skaters.slice(0,GK1),two=plans?plans[kind]:Array.from({length:unitsOf(kind)},()=>({...s.fresh,ids:[]}));
  out[kind]=unitPlayers(kind,two,list).map((unit,u)=>({formation:two[u].formation,[s.extra[0]]:two[u][s.extra[0]],ids:unit.map(p=>list.indexOf(p))}));
 }
 return out;
}
// the chosen shooters in order, the empty places filled with the best hands left
const shotSkill=p=>penSkill(p);
function shootoutFive(list){
 const ids=specialPlans().so.ids,chosen=Array.from({length:5},(_,k)=>list.find(p=>p.id===ids[k]));
 const spare=list.filter(p=>!chosen.includes(p)).sort((a,b)=>shotSkill(b)-shotSkill(a));
 return chosen.map(p=>p||spare.shift()).filter(Boolean);
}
const sitRow=lead=>`<div class="row sits">${lead}${SPECIAL_GROUPS.map(([name,kinds])=>`<span><small>${name}</small>${kinds.map(k=>`<button data-spsit="${k}" class="${k===spKind&&!lead.includes('class="on"')?'on':''}" aria-pressed="${k===spKind}">${sitName(k)}</button>`).join('')}</span>`).join('')}</div>`;
function shootoutCards(lead,list){
 const five=shootoutFive(list);
 return`${sitRow(lead)}<div class="row"><small>Drag a player from the table onto a card. The first one shoots first. The number is the penalty rating: confidence, ball control, shooting and intelligence.</small></div>
 <div class="squadgrid spgrid"><div><div class="card lines"><h2>Penalty shootout</h2><div class="pitch">${[[0,1,2],[3,4]].map(row=>`<div class="five" style="--n:${row.length}">${row.map(k=>unitCard(five[k],`so|0|${k}`,`Shooter ${k+1}`)).join('')}</div>`).join('')}</div></div></div>${unitTable(list,false,true)}</div>`;
}
const myDressed=()=>starters().slice(0,GK1).filter(Boolean);
// the places of a formation as rows on screen: the front of the team on top, left to right
function formationRows(formation,shapes=SHAPES){
 const rows=[];
 shapes[formation].map((s,k)=>({x:s[0],y:s[1],k})).sort((a,b)=>b.x-a.x).forEach(s=>{const row=rows.find(r=>Math.abs(r[0].x-s.x)<60);if(row)row.push(s);else rows.push([s]);});
 return rows.map(r=>r.sort((a,b)=>a.y-b.y).map(s=>s.k));
}
// what a place is called from where it stands on the floor
function roleName(rows,k,formation){
 const at=rows.findIndex(r=>r.includes(k)),y=SHAPES[formation][k][1];
 const depth=at===0?'Front':at===rows.length-1?'Back':'Middle',side=y<-40?'left':y>40?'right':'';
 return side?`${depth} ${side}`:depth;
}
// the same player card as in the normal lineup; drag by the top, the face or the name
function unitCard(p,at,role){
 const drag=p?`data-drag="${p.id}" data-spfrom="${at}"`:'';
 return`<div class="slot pcard${p?'':' vacant'}" data-spdrop="${at}"${p?` data-card="${p.id}"`:''}><span class="ptop${p?' grip':''}" ${drag}><b class="ppos">${p?p.pos:'–'}</b><i aria-hidden="true">${p?'⠿':''}</i><b class="povr"${p&&at.startsWith('so|')?' title="Penalty rating"':''}>${p?(at.startsWith('so|')?penSkill(p):rating(p)):'–'}</b></span><span class="pface" ${drag}>${p?face(p,56):''}</span><small class="prole">${role}</small><span class="pick">${p?`<button class="name" data-card="${p.id}" ${drag}>${esc(p.name)}</button>`:'<span>empty</span>'}</span>${p?fitBar(p.fit):''}</div>`;
}
// one situation and one of its units at a time
function specialCards(lead=''){
 const list=myDressed(),plans=specialPlans();
 if(list.length<6)return'<small>Fill your lineup first.</small>';
 if(spKind==='so')return shootoutCards(lead,list);
 spUnit=Math.min(spUnit,unitsOf(spKind)-1);
 const s=SPECIAL[spKind],plan=plans[spKind][spUnit],unit=unitPlayers(spKind,plans[spKind],list)[spUnit],[key,label]=s.extra;
 const tab=(attr,v,text,on)=>`<button data-${attr}="${v}" class="${on?'on':''}" aria-pressed="${on}">${text}</button>`;
 const pick=(field,value,values,name)=>`<label class="plan"><span>${name}</span><select data-sp="${spKind}|${spUnit}|${field}">${values.map(v=>`<option${v===value?' selected':''}>${v}</option>`).join('')}</select></label>`;
 const rows=formationRows(plan.formation);
 return`${sitRow(lead)}
 <div class="row">${Array.from({length:unitsOf(spKind)},(_,u)=>u).map(u=>tab('spunit',u,'Unit '+(u+1),u===spUnit)).join('')}<small>Drag a player from the table onto a card. Dragging one card onto another swaps them.</small></div>
 <div class="squadgrid spgrid"><div><div class="card lines"><h2>${s.title} · unit ${spUnit+1}</h2>${pick('formation',plan.formation,formationsOf(spKind),'Formation')}${pick(key,plan[key],Object.keys(TACTIC[key][1]),label)}
 <div class="pitch">${rows.map(row=>`<div class="five" style="--n:${row.length}">${row.map(k=>unitCard(unit[k],`${spKind}|${spUnit}|${k}`,roleName(rows,k,plan.formation))).join('')}</div>`).join('')}</div></div></div>${unitTable(list)}</div>`;
}
// the squad table of the normal lineup, with the skaters who can be picked
function unitTable(list,normal,shots){
 const inPanel=inWindow;
 return`<div><div class="card scroll"><table><tr><th>Player</th>${sortHead('pos','Position')}${sortHead('line','Line','Sort by place in the lineup')}${sortHead('age','Age')}${shots?sortHead('pen','Penalty','Sort by penalty rating'):sortHead('rating','Now','Sort by current rating')+sortHead('pot','Pot','Sort by potential')}<th>Fitness</th></tr>${(shots&&['rating','pot'].includes(sortBy)?[...list].sort((a,b)=>penSkill(b)-penSkill(a)):sorted(list)).map(p=>{
  const drag=`data-drag="${p.id}"${normal?'':' data-spfrom=""'}`,name=`${face(p,28)}${tagName(p)}`;
  return`<tr ${drag}><td><span class="grip" ${drag} title="Drag onto a card">⠿</span><button class="name" ${inPanel?'':`data-card="${p.id}"`} ${drag}>${name}</button> <small>${p.hand}</small></td><td class="pos">${p.pos}</td><td class="place">${placeName(p)}</td><td>${p.age}</td>${shots?`<td><b>${penSkill(p)}</b></td>`:`<td><b>${rating(p)}</b></td><td>${potText(p)}</td>`}<td>${fitBar(p.fit)}</td></tr>`;
 }).join('')}</table></div></div>`;
}
const specialScreen=()=>`<div class="row"><button data-spauto="1">Pick best units</button><small>Used whenever the floor is not 5 v 5 with both goalkeepers. The units take turns at every line change: two, or three at 4 v 4 and 3 v 3.</small></div>${specialCards()}`;
// puts a player on a place; two places of one unit trade players
function setSpecial(at,id){
 const[kind,u,k]=at.split('|'),so=kind==='so',plan=so?specialPlans().so:specialPlans()[kind][+u],ids=(so?shootoutFive(myDressed()):unitPlayers(kind,specialPlans()[kind],myDressed())[+u]).map(p=>p.id),from=ids.indexOf(id);
 if(from>=0)ids[from]=ids[+k];
 ids[+k]=id;plan.ids=ids;
}
function bindSpecial(root,after){
 root.querySelectorAll('select[data-sp]').forEach(s=>s.onchange=()=>{
  const[kind,u,field]=s.dataset.sp.split('|');
  specialPlans()[kind][+u][field]=s.value;save();after(s);
 });
}
const autoSpecial=()=>{delete G.special;specialPlans();};
// after a change: redraw the page, or bring the running match and its window up to date
function specialChanged(){
 save();
 if(!$('plans').innerHTML){render();return;}
 const at=$('plans').querySelector('.window').scrollTop;
 if(sideNow)sideChanged();else{relineup(side(0).lineup);newUnits(0,specialFor(starters(),true));}
 plansBody();
 $('plans').querySelector('.window').scrollTop=at;
}

// ---- the Squad and Lineups window beside a running match ----
let plansPaused=false,inWindow=false;
// the window in the match: who plays (Squad) and how each line plays (Tactics)
let planTab='squad',planSet='5v5',planLine=0,shiftMenu='';
const ORDER_NAMES={'123':'Line 1, 2, 3','12123':'Line 1, 2, 1, 2, 3','12':'Lines 1 and 2 only'};
// two buttons above the line selector: how the lines change, and how many take turns
function shiftControls(){
 const s=shiftPlan(),on=(c)=>[...new Set(shiftTurns(c))].map(l=>l+1).join(', ');
 const main=(k,label,value)=>`<button data-shiftmenu="${k}" class="${shiftMenu===k?'on':''}" aria-expanded="${shiftMenu===k}"><small>${label}</small><b>${value}</b></button>`;
 const opt=(k,v,text,sel)=>`<button data-shift${k}="${v}" class="${sel?'on':''}" aria-pressed="${sel}">${text}</button>`;
 const menu=shiftMenu==='order'?`<div class="row shiftopts">${['123','12123','12'].map(v=>opt('order',v,ORDER_NAMES[v],s.order===v)).join('')}</div>`
  :shiftMenu==='count'?`<div class="shiftcounts">${[['att','Forward lines'],['def','Defence pairs']].map(([k,t])=>`<div class="row shiftopts"><span>${t}</span>${[2,3].map(n=>opt(k,n,n,s[k]===n)).join('')}</div>`).join('')}</div>`:'';
 return`<div class="shifts">${main('order','Line changes',ORDER_NAMES[s.order])}${main('count','Lines in play',`<span class="inplay"><span>Forwards</span> ${s.att}</span><span class="inplay"><span>Defence</span> ${s.def}</span>`)}</div>${menu}
 <small class="shiftnote"><span>Forwards from lines ${on(s.att)}.</span> <span>Defence from lines ${on(s.def)}.</span></small>`;
}
function pickShift(d){
 if(d.shiftmenu){shiftMenu=shiftMenu===d.shiftmenu?'':d.shiftmenu;return;}
 const s=shiftPlan();
 if(d.shiftorder)s.order=d.shiftorder;
 if(d.shiftatt)s.att=+d.shiftatt;
 if(d.shiftdef)s.def=+d.shiftdef;
 G.shifts=s;shiftMenu='';changeLines();
}
function normalLines(list){
 const rows=f=>formationRows(f,FORMATIONS);
 const pick=`<div class="row tabs linepick">${[0,1,2].map(l=>`<button data-planline="${l}" class="${l===planLine?'on':''}" aria-pressed="${l===planLine}">Line ${l+1}</button>`).join('')}</div>`;
 const lines=[planLine].map(l=>{const f=G.tactics[l].formation;
  return`<div class="linehead"><h3>Line ${l+1}</h3><label class="plan"><span>Formation</span>${pickList(l,'formation')}</label></div><div class="pitch">${rows(f).map(row=>`<div class="five" style="--n:${row.length}">${row.map(k=>lineCard(POS[k],slotAt(l,POS[k]))).join('')}</div>`).join('')}</div>`;}).join('');
 return`<div class="squadgrid spgrid"><div><div class="card lines">${shiftControls()}${pick}${lines}<h3>Goalkeeper</h3><div class="five" style="--n:2">${lineCard('GK',GK1)}${lineCard('GK 2',GK1+1)}</div></div></div>${unitTable(list,true)}</div>`;
}
function plansBody(){
 inWindow=true;
 const tab=(attr,v,text,on)=>`<button data-${attr}="${v}" class="${on?'on':''}" aria-pressed="${on}">${text}</button>`;
 const normal=`<span><small>Normal</small>${tab('planset','5v5','5 v 5',planSet==='5v5')}</span>`;
 const squad=()=>sideNow?teamPage(sideNow.kind,()=>'')
  :planSet==='5v5'
  ?`<div class="row sits">${normal}${SPECIAL_GROUPS.map(([name,kinds])=>`<span><small>${name}</small>${kinds.map(k=>tab('spsit',k,sitName(k),false)).join('')}</span>`).join('')}</div><small>Drag a player from the table onto a card, or one card onto another, to swap them.</small>${normalLines(myDressed())}`
  :specialCards(normal);
 const tactics=()=>`<div class="facs">${[0,1,2].map(l=>`<div class="card"><h2>Line ${l+1}</h2>${planBoard(planSheet()[l])}${['mentality','press','shoot'].map(k=>`<label class="plan"><span>${TACTIC[k][0]}</span>${pickList(l,k)}</label><small>${TACTIC[k][1][planSheet()[l][k]]}</small>`).join('')}</div>`).join('')}</div>`;
 $('plans').innerHTML=`<div class="window" role="dialog" aria-modal="true" aria-label="Squad and Lineups"><button class="close" data-shut="1" aria-label="Close">✕</button><h2>Squad and Lineups</h2><small>${timeOut?'Timeout: make your changes, then close the window to play on.':sideNow?'The match waits while this window is open. Your changes are kept for the next match too.':'The match waits while this window is open. Changes here count for this match only.'}</small>
 <div class="row tabs">${tab('plantab','squad','Squad',planTab==='squad')}${tab('plantab','tactics','Tactics',planTab==='tactics')}</div>
 ${planTab==='squad'?squad():tactics()}</div>`;
 bindPlans($('plans'),specialChanged);
 bindSpecial($('plans'),specialChanged);
}
function openPlans(){
 if(state==='over'||state==='off'||sideNow&&!sideNow.manage)return;
 plansPaused=state!=='pause';if(plansPaused)pause();
 planLine=lineOf(0);shiftMenu='';
 plansBody();hud();
}
function closePlans(){
 if(!$('plans').innerHTML)return;
 $('plans').innerHTML='';inWindow=false;
 if(plansPaused&&state==='pause')pause();
 plansPaused=false;
}
