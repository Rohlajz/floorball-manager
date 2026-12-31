// Team editor: the owner changes the players every new career starts with. A saved change is kept
// in the game's storage and in this browser; team-edits.json carries it to a copy of the game elsewhere.
const EDIT_KEY='floorball-manager-edits';
const EDITS=new Map();   // team name -> {name the player starts with: {changed fields}}
let editStore=null,editBase=null,skipEdits=false,edLeague='',edTeam='',edOpen=null,edNote='';
const takeEdits=(team,set)=>{if(typeof team==='string'&&set&&typeof set==='object'){if(Object.keys(set).length)EDITS.set(team,set);else EDITS.delete(team);}};
// the file in the game folder first, then this browser, then the game's storage
(async()=>{
 const local=()=>{try{for(const[t,set]of Object.entries(JSON.parse(localStorage.getItem(EDIT_KEY))||{}))takeEdits(t,set);}catch(e){}};
 try{const r=await fetch('team-edits.json',{cache:'no-store'});if(r.ok)for(const[t,set]of Object.entries((await r.json()).teams||{}))takeEdits(t,set);}catch(e){}
 local();
 try{
  editStore=await window.claude?.use('db');
  editStore?.collection('ratings').onSnapshot(snap=>{
   for(const d of snap.docs){const v=d.data();if(v?.edits)takeEdits(v.team,v.edits);}
   redraw();
  },()=>{});
 }catch(e){editStore=null;}
})();
// moves every skill until the overall rating is the wanted one
function setRating(p,want,pot){
 for(let n=0;n<60&&rating(p)!==want;n++){
  const step=want-rating(p),by=Math.sign(step)*Math.max(1,Math.abs(step)-1);
  for(const k of[...SKILLS,'gkp'])if(k!=='gkp'||p.gk)p[k]=Math.max(5,Math.min(99,p[k]+by));
 }
 p.pot=Math.max(pot,rating(p));
}
const ratedPlayers=(c,i)=>[...(i?c.players:G.squad),...(!i?(G.loanedOut||[]).map(l=>l.p):[])].filter(p=>p.real&&!p.renamed);
// ---- what can be changed ----
const edKeys=p=>[...(p.gk?['gkp',...GK_SKILLS]:SKILLS),...(p.pos==='C'&&!p.gk?['fac']:[]),'cnf'];
const yearBorn=p=>FIRST_YEAR+G.season-1-p.age;
// the seasons before the career, one line each: [season, team, matches, goals, assists, penalty minutes]
const pastRows=p=>careerList({...p,history:p.history&&[...p.history],log:null,cr:null}).list.map(r=>[r.season,r.team,r.z,r.g,r.a,r.tm]);
const PAST_SEASONS=Array.from({length:12},(_,k)=>-k);
function pastRow([season,team,...n]){
 const names=['Matches played','Goals','Assists','Penalty minutes'];
 return`<tr class="pastrow"><td><select aria-label="Season">${PAST_SEASONS.map(s=>`<option value="${s}" ${s===season?'selected':''}>${seasonName(s)}</option>`).join('')}</select></td><td><input class="pteam" value="${esc2(team)}" maxlength="40" aria-label="Team"></td>${n.map((v,k)=>`<td><input type="number" min="0" max="999" value="${v}" aria-label="${names[k]}"></td>`).join('')}<td><button data-edpdel="1" aria-label="Remove season">✕</button></td></tr>`;
}
const pastEditor=rows=>`<div class="edpast"><h3>Previous seasons</h3><div class="scroll"><table class="career"><thead><tr><th>Season</th><th>Team</th><th title="Matches played">GP</th><th title="Goals">G</th><th title="Assists">A</th><th title="Penalty minutes">PIM</th><th></th></tr></thead><tbody>${rows.map(pastRow).join('')}</tbody></table></div><button data-edpadd="1">Add season</button></div>`;
// a new line for the season before the oldest one listed
function addPast(){
 const body=document.querySelector('.edpast tbody');if(!body)return;
 const used=[...body.querySelectorAll('select')].map(s=>+s.value),season=PAST_SEASONS.find(s=>!used.includes(s))??0;
 body.insertAdjacentHTML('beforeend',pastRow([season,edTeam,0,0,0,0]));
}
// the values as the card shows them
function edValues(p){
 const b=profile(p),v={name:p.name,num:p.num,pos:p.pos,hand:p.hand,age:p.age};
 for(const k of edKeys(p))v[k]=k==='fac'?faceoffSkill(p):k==='cnf'?confidenceOf(p):p[k];
 return Object.assign(v,{past:pastRows(p),pot:Math.max(p.pot,rating(p)),h:b.h,w:b.w,city:b.city,born:birthDate(p,yearBorn(p)).slice(0,5),nat:nationality(p),since:yearBorn(p)+b.joined,until:contractEnd(p)});
}
function editPlayer(p,e){
 if(e.name&&e.name!==p.name){p.name=e.name;p.real=p.renamed=true;delete p.history;}
 for(const k of['num','pos','hand','age','h','w','city','born','nat','since','until','fac','cnf',...SKILLS,'gkp'])if(e[k]===undefined)continue;
  else if(k==='h'||k==='w'||k==='city')profile(p)[k]=e[k];
  else if(k!=='since')p[k]=e[k];
 if(e.since!==undefined)profile(p).joined=e.since-yearBorn(p);
 if(e.age!==undefined)delete p.history;
 if(e.pot!==undefined)p.pot=e.pot;
 if(e.past)p.history=e.past.map(([season,team,z,g,a,tm])=>({season,team,z,b:g,a,tm}));
 p.pot=Math.max(p.pot,rating(p));
 p.set=Object.keys(e);
}
// every new career: run while the world is being built
function applyEdits(){
 if(skipEdits)return;
 G.clubs.forEach((c,i)=>{
  const set=EDITS.get(c.name);if(!set)return;
  const list=(i?c.players:G.squad)||[];
  const found=list.filter(p=>Object.prototype.hasOwnProperty.call(set,p.name)).map(p=>[p,set[p.name]]);
  for(const[p,e]of found){
   const old=p.num;editPlayer(p,e);
   // a number somebody else had goes to him in exchange
   if(e.num!==undefined){
    const mates=i&&!myResIds().includes(i)?[...list,...c.youth||[]]:myMenList();
    for(const q of mates)if(q!==p&&q.num===p.num)q.num=old;
   }
  }
 });
}
// the world as a new career finds it, built aside so that yours is left alone
function baseWorld(){
 if(editBase)return editBase;
 const keep=G;skipEdits=fixedStart=true;
 try{seeded('world',()=>startWorld());editBase=G;}
 finally{G=keep;skipEdits=fixedStart=false;setLayout(choosing?'real':G.layout||'old');fitSizes();}
 return editBase;
}
// looks at the base world as if it were the game, for the helpers that read it
function inBase(fn){const w=baseWorld(),keep=G;G=w;try{return fn(w);}finally{G=keep;}}
const edClubs=w=>w.clubs.map((c,i)=>({c,i})).filter(({c,i})=>i&&!c.gone&&c.players?.length);
// a player of the chosen team as he will start: a copy with the saved changes on it
function edCopy(p){const q={...p,body:p.body&&{...p.body}},e=EDITS.get(edTeam)?.[p.name];if(e)editPlayer(q,e);return q;}
const esc2=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function editorCard(){
 return inBase(w=>{
  const clubs=edClubs(w),leagues=DIVS.filter(d=>clubs.some(o=>o.c.div===d.id));
  if(!leagues.some(d=>d.id===edLeague))edLeague=leagues[0].id;
  const teams=clubs.filter(o=>o.c.div===edLeague).sort((a,b)=>a.c.name.localeCompare(b.c.name,'cs'));
  const at=teams.find(o=>o.c.name===edTeam)||teams[0];edTeam=at.c.name;
  const rows=at.c.players.map(p=>[p,edCopy(p)]).sort((a,b)=>POSORDER.indexOf(a[1].pos)-POSORDER.indexOf(b[1].pos)||rating(b[1])-rating(a[1]));
  const changed=EDITS.get(edTeam)||{};
  return`<div class="card scroll"><h2>Team editor <small>only you can change it</small></h2>
 <p>The players every new career starts with. Press a name to change him. Your current career stays as it is.</p>
 <div class="filters"><label>League<select data-edleague="1">${leagues.map(d=>`<option value="${d.id}" ${d.id===edLeague?'selected':''}>${d.name}</option>`).join('')}</select></label><label>Team<select data-edteam="1">${teams.map(o=>`<option value="${esc2(o.c.name)}" ${o===at?'selected':''}>${esc2(o.c.name)}</option>`).join('')}</select></label><button class="go" data-eddown="1">Download team file</button></div>
 <small>For your website, put the downloaded team-edits.json in place of the one in its folder.</small>${edNote?`<p><b>${esc2(edNote)}</b></p>`:''}
 <table><tr><th>No.</th><th class="left">Player</th><th>Position</th><th>Age</th><th>Rating</th><th>Potential</th></tr>${rows.map(([p,q])=>`<tr><td>${q.num}</td><td class="left"><button class="name" data-edopen="${p.id}">${face(q,28)}${esc2(q.name)}</button>${changed[p.name]?' <small>changed</small>':''}</td><td>${q.pos}</td><td>${q.age}</td><td><b>${rating(q)}</b></td><td>${Math.max(q.pot,rating(q))}</td></tr>`).join('')}</table></div>`;
 });
}
// says what is wrong and keeps what has been typed
function edFail(text){edNote=text;const at=document.querySelector('.edmsg b');if(at)at.textContent=text;}
const edFind=()=>edClubs(baseWorld()).find(o=>o.c.name===edTeam)?.c.players.find(p=>p.id===edOpen);
// the player card of a career, with everything on it open to change
function editorWindow(){
 if(edOpen===null)return'';
 return inBase(()=>{
  const base=edFind();if(!base)return'';
  const p=edCopy(base),v=edValues(p);
  const box=(k,label,value,attr='')=>`<div><small>${label}</small><input data-ed="${k}" value="${esc2(value)}" ${attr} aria-label="${label}"></div>`;
  const num=(k,label,min,max)=>box(k,label,v[k],`type="number" min="${min}" max="${max}"`);
  const list=(k,label,options)=>`<div><small>${label}</small><select data-ed="${k}" aria-label="${label}">${options.map(([o,t])=>`<option value="${o}" ${o===v[k]?'selected':''}>${t}</option>`).join('')}</select></div>`;
  const name=k=>k==='gkp'?'Goalkeeping':k==='fac'?'Faceoff':k==='cnf'?'Confidence':NAMES[k];
  return`<div class="shade ed"><div class="player profile" role="dialog" aria-label="${esc2(p.name)}">
 <div class="phead">${face(p,72)}<span class="jersey">#${p.num}</span><div class="pname"><h2>${esc2(p.name)}</h2><small>${esc2(edTeam)}</small></div>
 <div class="prate"><div><small>Rating</small><b class="${grade(rating(p))}">${rating(p)}</b></div><div><small>Potential</small><input class="edpot" data-ed="pot" type="number" min="5" max="99" value="${v.pot}" aria-label="Potential"></div></div><button data-edclose="1" aria-label="Close">✕</button></div>
 <div class="covr"><div class="cleft">${cobweb(edKeys(p).map(k=>[name(k),v[k]]))}<div class="facts">${edKeys(p).map(k=>num(k,name(k),5,99)).join('')}</div></div>
 <div class="cright"><div class="facts">${box('name','Name',v.name,'maxlength="30"')}${num('num','Squad number',1,99)}${p.gk?'':list('pos','Position',['LD','RD','LW','C','RW'].map(o=>[o,POSNAME[o]]))}${list('hand','Stick handling',Object.entries(HAND))}${num('age','Age',15,45)}${box('born','Date of birth (day/month)',v.born,'maxlength="5"')}${box('city','Place of birth',v.city,'maxlength="30"')}${num('h','Height (cm)',140,220)}${num('w','Weight (kg)',40,130)}${box('nat','Nationality',v.nat,'maxlength="30"')}${num('since','Member since',1990,2040)}${num('until','Contract until',2026,2040)}</div></div></div>
 ${pastEditor(v.past)}
 <p class="edmsg"><b>${esc2(edNote)}</b></p>
 <div class="cfoot"><small>Value and wage follow his rating and age. Potential cannot be lower than the rating.</small><div class="cbtns"><button class="go" data-edsave="1">Save</button><button data-edreset="1" ${EDITS.get(edTeam)?.[base.name]?'':'disabled'}>Back to original</button><button data-edclose="1">Close</button></div></div></div></div>`;
 });
}
async function storeEdits(team){
 const set=EDITS.get(team)||{};
 try{const all=JSON.parse(localStorage.getItem(EDIT_KEY))||{};all[team]=set;localStorage.setItem(EDIT_KEY,JSON.stringify(all));}catch(e){}
 if(!editStore){edNote='Saved in this browser.';return redraw();}
 try{await editStore.collection('ratings').doc('t'+nameHash(team)).set({team,edits:set});edNote='Saved.';}
 catch(e){edNote='Saved in this browser only.';}
 redraw();
}
function saveEdit(){
 if(!isOwner)return;
 const team=edTeam;
 inBase(()=>{
  const base=edFind();if(!base)return;
  const orig=edValues({...base,body:base.body&&{...base.body}}),e={};
  for(const el of document.querySelectorAll('[data-ed]')){
   const k=el.dataset.ed;let v=el.value;
   if(el.type==='number'){v=Math.round(+v);if(el.value===''||!(v>=+el.min&&v<=+el.max))return edFail(`${el.getAttribute('aria-label')}: use a number from ${el.min} to ${el.max}.`);}
   else v=cleanName(v);
   if(!v&&v!==0)return edFail('Fill in every field.');
   if(k==='born'&&!/^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])$/.test(v))return edFail('Write the date of birth as day/month, for example 07/03.');
   if(v!==orig[k])e[k]=v;
  }
  const past=[];
  for(const tr of document.querySelectorAll('.pastrow')){
   const season=+tr.querySelector('select').value,club=cleanName(tr.querySelector('.pteam').value),n=[...tr.querySelectorAll('input[type=number]')].map(x=>x.value===''?NaN:Math.round(+x.value));
   if(!club||n.some(x=>!(x>=0&&x<=999)))return edFail('Previous seasons: fill in the team and numbers from 0 to 999.');
   if(past.some(r=>r[0]===season&&r[1]===club))return edFail('Previous seasons: the same season and team is there twice.');
   past.push([season,club,...n]);
  }
  past.sort((a,b)=>b[0]-a[0]);
  // kept if it was changed now or in an earlier save
  if(JSON.stringify(past)!==JSON.stringify(orig.past)||EDITS.get(team)?.[base.name]?.past)e.past=past;
  if(e.name){
   // children's names are not put into the game
   if(Math.min(base.age,e.age??base.age)<18)return edFail('Players under 18 keep their names.');
   const club=edClubs(G).find(o=>o.c.name===team).c;
   if(club.players.some(q=>q!==base&&edCopy(q).name===e.name))return edFail('Another player in this team already has that name.');
  }
  const set={...EDITS.get(team)};
  if(Object.keys(e).length)set[base.name]=e;else delete set[base.name];
  takeEdits(team,set);storeEdits(team);edNote='Saved.';redraw();
 });
}
function resetEdit(){
 if(!isOwner)return;
 const base=inBase(edFind);if(!base)return;
 const set={...EDITS.get(edTeam)};delete set[base.name];takeEdits(edTeam,set);storeEdits(edTeam);
}
async function downloadEdits(){
 const data=JSON.stringify({teams:Object.fromEntries(EDITS)},null,1),filename='team-edits.json';
 try{
  const downloads=await window.claude?.use('downloads');
  if(downloads)await downloads.save({filename,data:new Blob([data],{type:'application/json'})});
  else{const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([data],{type:'application/json'})),download:filename});a.click();}
  edNote='';
 }catch(e){edNote='The file was not saved.';}
 redraw();
}
