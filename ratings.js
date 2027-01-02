// Team editor: the owner changes the players every new career starts with. A saved change is kept
// in the game's storage and in this browser; team-edits.json carries it to a copy of the game elsewhere.
// Men's teams are kept under the club's name, junior teams under the name of the club that holds the squad
// with " U19" after it.
const EDIT_KEY='floorball-manager-edits';
const EDITS=new Map();   // team name -> {name the player starts with: {changed fields}}
let editStore=null,editBase=null,skipEdits=false,edAge='men',edRegion='',edLeague='',edTeam='',edOpen=null,edNote='',edSort='pos',edBack=false;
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
  for(const k of skillsOf(p))p[k]=Math.max(5,Math.min(99,p[k]+by));
 }
 p.pot=Math.max(pot,rating(p));
}
const ratedPlayers=(c,i)=>[...(i?c.players:G.squad),...(!i?(G.loanedOut||[]).map(l=>l.p):[])].filter(p=>p.real&&!p.renamed);
// ---- what can be changed ----
const edKeys=p=>[...(p.gk?[...GK_OWN,...GK_SKILLS]:SKILLS),...(p.pos==='C'&&!p.gk?['fac']:[]),'cnf'];
const yearBorn=p=>FIRST_YEAR+G.season-1-p.age;
// the seasons before the career, one line each: [season, team, matches, goals, assists, penalty minutes]
// (a goalkeeper: [season, team, matches, shots saved, goals conceded])
// and after the numbers the league, if it is known, and true for a line of the play-offs
const pastEnd=(league,po)=>po?[league||'',true]:league?[league]:[],pastNumbers=r=>r.slice(2).filter(v=>typeof v==='number');
const pastLeagues=()=>[...new Set([...(edAge==='u19'?[...Object.values(JR_GROUPS).map(g=>g.name),...['2','3'].map(n=>n+'. liga juniorů')]:[]),...DIVS.map(d=>d.name)])];
const pastRows=p=>careerList({...p,history:p.history&&[...p.history],log:null,cr:null}).list.map(r=>[...(p.gk?[r.season,r.team,r.z,r.known?r.sv:0,r.known?r.ga:0]:[r.season,r.team,r.z,r.g,r.a,r.tm]),...pastEnd(r.league,r.po)]);
let edShown='',edKeeper=false;
const PAST_SEASONS=Array.from({length:12},(_,k)=>-k);
function pastRow([season,team,...rest]){
 const n=pastNumbers([0,0,...rest]),league=rest.find(v=>typeof v==='string')||'',po=rest.at(-1)===true;
 const names=n.length===3?['Matches played','Shots saved','Goals conceded']:['Matches played','Goals','Assists','Penalty minutes'];
 return`<tr class="pastrow"><td><select aria-label="Season">${PAST_SEASONS.map(s=>`<option value="${s}" ${s===season?'selected':''}>${seasonName(s)}</option>`).join('')}</select></td><td><input class="pteam" value="${esc2(team)}" maxlength="40" aria-label="Team"></td><td><input class="pleague" value="${esc2(league)}" maxlength="50" list="pastleagues" aria-label="League"><label class="ppo"><input type="checkbox" ${po?'checked':''}> <span>Play-offs</span></label></td>${n.map((v,k)=>`<td><input type="number" min="0" max="${n.length===3&&k===1?9999:999}" value="${v}" aria-label="${names[k]}"></td>`).join('')}<td><button data-edpdel="1" aria-label="Remove season">✕</button></td></tr>`;
}
const pastEditor=(rows,gk)=>`<div class="edpast"><h3>Previous seasons</h3><datalist id="pastleagues">${pastLeagues().map(l=>`<option value="${esc2(l)}"></option>`).join('')}</datalist><div class="scroll"><table class="career"><thead><tr><th>Season</th><th>Team</th><th>League</th><th title="Matches played">GP</th>${gk?'<th title="Shots saved">SV</th><th title="Goals conceded">GA</th>':'<th title="Goals">G</th><th title="Assists">A</th><th title="Penalty minutes">PIM</th>'}<th></th></tr></thead><tbody>${rows.map(pastRow).join('')}</tbody></table></div><button data-edpadd="1">Add season</button></div>`;
// a new line for the season before the oldest one listed
function addPast(){
 const body=document.querySelector('.edpast tbody');if(!body)return;
 const used=[...body.querySelectorAll('select')].map(s=>+s.value),season=PAST_SEASONS.find(s=>!used.includes(s))??0;
 body.insertAdjacentHTML('beforeend',pastRow([season,edShown||edTeam,0,0,0,...(edKeeper?[]:[0])]));
}
// the values as the card shows them
function edValues(p){
 const b=profile(p),v={name:p.name,num:p.num,pos:p.pos,hand:p.hand,age:p.age};
 for(const k of edKeys(p))v[k]=k==='fac'?faceoffSkill(p):k==='cnf'?confidenceOf(p):p[k];
 return Object.assign(v,{past:pastRows(p),pot:Math.max(p.pot,rating(p)),h:b.h,w:b.w,city:b.city,born:birthDate(p,yearBorn(p)).slice(0,5),nat:nationality(p),since:yearBorn(p)+b.joined,until:contractEnd(p)});
}
function editPlayer(p,e){
 // (saved when goalkeeping was one number: it stands for all of them)
 if(e.gkp!==undefined){const{gkp,...rest}=e;e={...(p.gk?Object.fromEntries(GK_OWN.map(k=>[k,gkp])):{}),...rest};}
 if(e.name&&e.name!==p.name){p.name=e.name;p.real=p.renamed=true;delete p.history;}
 for(const k of['num','pos','hand','age','h','w','city','born','nat','since','until','fac','cnf',...SKILLS,...GK_OWN])if(e[k]===undefined)continue;
  else if(k==='h'||k==='w'||k==='city')profile(p)[k]=e[k];
  else if(k!=='since')p[k]=e[k];
 if(e.since!==undefined)profile(p).joined=e.since-yearBorn(p);
 if(e.age!==undefined)delete p.history;
 if(e.pot!==undefined)p.pot=e.pot;
 if(e.past)p.history=e.past.map((r,_,l)=>{const[season,team,z,g,a,tm]=r,line={season,team,ed:1,comp:r.slice(2).find(v=>typeof v==='string')||'',...(r.at(-1)===true?{phase:'Play-offs'}:{}),z};return Object.assign(line,p.gk&&l.every(r=>pastNumbers(r).length===3)?{zch:z,sv:g,bo:a}:{b:g,a,tm});});
 p.pot=Math.max(p.pot,rating(p));
 p.set=Object.keys(e);
}
// the juniors of a club: once, when the squad has just been made. That is while the world is built for most clubs,
// and later in the career for a side whose players are only made when they are first needed
function youthEdits(c){
 if(!c.yNew)return;
 delete c.yNew;
 const set=skipEdits?null:EDITS.get(c.name+' U19');if(!set)return;
 for(const p of[...c.youth]){
  if(!Object.prototype.hasOwnProperty.call(set,p.name))continue;
  const old=p.num,e=set[p.name];editPlayer(p,e);
  if(e.num!==undefined)for(const q of c.youth)if(q!==p&&q.num===p.num)q.num=old;
 }
}
// every new career: run while the world is being built
function applyEdits(){
 if(skipEdits)return;
 G.clubs.forEach(c=>{if(c.youth?.length)youthEdits(c);});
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
 // (nothing remembered about the clubs of the career may be mixed with those of this world, and the other way round)
 try{withoutLore(()=>seeded('world',()=>startWorld()));editBase=G;}
 finally{G=keep;skipEdits=fixedStart=false;setLayout(choosing?'real':G.layout||'old');fitSizes();}
 return editBase;
}
// looks at the base world as if it were the game, for the helpers that read it
// (nothing saved in the editor is put on its players: the editor shows each change on a copy)
function inBase(fn){const w=baseWorld(),keep=G,skip=skipEdits;G=w;skipEdits=true;try{return withoutLore(()=>fn(w));}finally{G=keep;skipEdits=skip;}}
const edClubs=w=>w.clubs.map((c,i)=>({c,i})).filter(({c,i})=>i&&!c.gone&&c.players?.length);
// ---- choosing a team: men or juniors, then the region, the league and the team ----
// (no women's and no under-17 teams are in the game yet: they are listed, and cannot be chosen)
const ED_AGES=[['men','Men',true],['women','Women',false],['u19','Juniors (U19)',true],['u17','Youth (U17)',false]];
// the leagues of a region with their teams: {name: as the league lists it, key: what its changes are kept under,
// list: its players}. The sides of a regional junior league are looked up when that league is opened, because
// the players of many of them are only made then
function edLeagues(w,region){
 if(edAge!=='u19'){
  const clubs=edClubs(w);
  return DIVS.filter(d=>divRegion(d)===region).map(d=>({id:d.id,name:d.name,teams:clubs.filter(o=>o.c.div===d.id).map(o=>({name:o.c.name,key:o.c.name,list:o.c.players}))})).filter(l=>l.teams.length);
 }
 if(region==='cf')return['CE','A','B'].map(g=>({id:'jr'+g,name:JR_GROUPS[g].name,teams:JR_GROUPS[g].teams.split(';').map(n=>{const c=w.clubs.find((c,i)=>i&&c.name===n);return c?.youth?.length?{name:n,key:n+' U19',list:c.youth}:null;}).filter(Boolean)})).filter(l=>l.teams.length);
 return Object.keys(JRL).filter(k=>k.slice(2)[0]===region).map(k=>({id:k,name:jrlName(k),k}));
}
function edSides(w,k){
 const national=new Set(w.jr.quali.groups.flat());
 return JRL_BASE[k].map((t,n)=>{const i=yOpponent(k,n),c=w.clubs[i];return i>0&&!national.has(i)&&c.youth?.length?{name:t.name,key:c.name+' U19',list:c.youth}:null;}).filter(Boolean);
}
function edPick(w){
 const regions=LREGIONS.map(r=>[String(r[0]),r[1]]);
 if(!regions.some(r=>r[0]===edRegion))edRegion=regions[0][0];
 const leagues=edLeagues(w,edRegion);
 if(!leagues.some(l=>l.id===edLeague))edLeague=leagues[0]?.id||'';
 const league=leagues.find(l=>l.id===edLeague),teams=league?[...(league.teams||edSides(w,league.k))].sort((a,b)=>a.name.localeCompare(b.name,'cs')):[];
 const team=teams.find(t=>t.key===edTeam)||teams[0]||null;edTeam=team?team.key:'';
 return{regions,leagues,teams,team};
}
// a player of the chosen team as he will start: a copy with the saved changes on it
function edCopy(p){const q={...p,body:p.body&&{...p.body}},e=EDITS.get(edTeam)?.[p.name];if(e)editPlayer(q,e);return q;}
const esc2=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
// the order of the list: press a heading, and again for the other way round
const ED_SORTS={num:['No.',(a,b)=>(a.num||999)-(b.num||999)],name:['Player',(a,b)=>lastName(a.name).localeCompare(lastName(b.name),'cs')],pos:['Position',(a,b)=>POSORDER.indexOf(a.pos)-POSORDER.indexOf(b.pos)],
 age:['Age',(a,b)=>a.age-b.age],rating:['Rating',(a,b)=>rating(b)-rating(a)],pot:['Potential',(a,b)=>Math.max(b.pot,rating(b))-Math.max(a.pot,rating(a))]};
const lastName=n=>n.split(' ').slice(1).join(' ')||n;
function edSortBy(k){edBack=edSort===k&&!edBack;edSort=k;}
function editorCard(){
 return inBase(w=>{
  const{regions,leagues,teams,team}=edPick(w),junior=edAge==='u19';
  const rows=team?team.list.map(p=>[p,edCopy(p)]).sort((a,b)=>(edBack?-1:1)*ED_SORTS[edSort][1](a[1],b[1])||rating(b[1])-rating(a[1])):[];
  const changed=EDITS.get(edTeam)||{};
  const pick=(key,label,options,now)=>`<label>${label}<select data-${key}="1">${options.map(([v,t,off])=>`<option value="${esc2(v)}" ${v===now?'selected':''} ${off?'disabled':''}>${esc2(t)}</option>`).join('')}</select></label>`;
  const head=k=>`<th class="${k==='name'?'left':''}" aria-sort="${edSort!==k?'none':edBack?'descending':'ascending'}"><button class="sorthead${edSort===k?' on':''}" data-edsort="${k}" title="Sort">${ED_SORTS[k][0]}${edSort===k?`<span aria-hidden="true"> ${edBack?'↑':'↓'}</span>`:''}</button></th>`;
  return`<div class="card scroll"><h2>Team editor <small>only you can change it</small></h2>
 <p>The players every new career starts with. Press a name to change him. Your current career stays as it is.</p>
 <div class="filters">${pick('edage','Teams',ED_AGES.map(([v,t,on])=>[v,on?t:t+' (not in the game yet)',!on]),edAge)}${pick('edregion','Region',regions,edRegion)}${pick('edleague','League',leagues.map(l=>[l.id,l.name]),edLeague)}${pick('edteam','Team',teams.map(t=>[t.key,t.name]),edTeam)}<button class="go" data-eddown="1">Download team file</button></div>
 <small>For your website, put the downloaded team-edits.json in place of the one in its folder.</small>${junior?' <small>Junior players are made up until you change them.</small>':''}${edNote?`<p><b>${esc2(edNote)}</b></p>`:''}
 ${team?`<table><tr>${Object.keys(ED_SORTS).map(head).join('')}</tr>${rows.map(([p,q])=>`<tr><td>${q.num||'–'}</td><td class="left"><button class="name" data-edopen="${p.id}">${face(q,28)}${esc2(q.name)}</button>${changed[p.name]?' <small>changed</small>':''}</td><td>${q.pos}</td><td>${q.age}</td><td><b>${rating(q)}</b></td><td>${Math.max(q.pot,rating(q))}</td></tr>`).join('')}</table>`:'<p>No team to show here.</p>'}</div>`;
 });
}
// says what is wrong and keeps what has been typed
function edFail(text){edNote=text;const at=document.querySelector('.edmsg b');if(at)at.textContent=text;}
const edFind=()=>edPick(G).team?.list.find(p=>p.id===edOpen);
// the player card of a career, with everything on it open to change
function editorWindow(){
 if(edOpen===null)return'';
 return inBase(()=>{
  const base=edFind();if(!base)return'';
  const p=edCopy(base),v=edValues(p),junior=edAge==='u19',shown=edShown=edPick(G).team.name+(junior?' U19':'');
  const box=(k,label,value,attr='')=>`<div><small>${label}</small><input data-ed="${k}" value="${esc2(value)}" ${attr} aria-label="${label}"></div>`;
  const num=(k,label,min,max)=>box(k,label,v[k],`type="number" min="${min}" max="${max}"`);
  const list=(k,label,options)=>`<div><small>${label}</small><select data-ed="${k}" aria-label="${label}">${options.map(([o,t])=>`<option value="${o}" ${o===v[k]?'selected':''}>${t}</option>`).join('')}</select></div>`;
  const name=k=>k==='fac'?'Faceoff':k==='cnf'?'Confidence':NAMES[k];
  return`<div class="shade ed"><div class="player profile" role="dialog" aria-label="${esc2(p.name)}">
 <div class="phead">${face(p,72)}${p.num?`<span class="jersey">#${p.num}</span>`:''}<div class="pname"><h2>${esc2(p.name)}</h2><small>${esc2(shown)}</small></div>
 <div class="prate"><div><small>Rating</small><b class="${grade(rating(p))}">${rating(p)}</b></div><div><small>Potential</small><input class="edpot" data-ed="pot" type="number" min="5" max="99" value="${v.pot}" aria-label="Potential"></div></div><button data-edclose="1" aria-label="Close">✕</button></div>
 <div class="covr"><div class="cleft">${cobweb(edKeys(p).map(k=>[name(k),v[k]]))}<div class="facts">${edKeys(p).map(k=>num(k,name(k),5,99)).join('')}</div></div>
 <div class="cright"><div class="facts">${box('name','Name',v.name,'maxlength="30"')}${p.num?num('num','Squad number',1,99):''}${p.gk?'':list('pos','Position',['LD','RD','LW','C','RW'].map(o=>[o,POSNAME[o]]))}${list('hand','Stick handling',Object.entries(HAND))}${num('age','Age',15,junior?YOUTH_AGE:45)}${box('born','Date of birth (day/month)',v.born,'maxlength="5"')}${box('city','Place of birth',v.city,'maxlength="30"')}${num('h','Height (cm)',140,220)}${num('w','Weight (kg)',40,130)}${box('nat','Nationality',v.nat,'maxlength="30"')}${num('since','Member since',1990,2040)}${junior?'':num('until','Contract until',2026,2040)}</div></div></div>
 ${pastEditor(v.past,edKeeper=!!p.gk)}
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
  const past=[],junior=edAge==='u19';
  for(const tr of document.querySelectorAll('.pastrow')){
   const season=+tr.querySelector('select').value,club=cleanName(tr.querySelector('.pteam').value),end=pastEnd(cleanName(tr.querySelector('.pleague').value),tr.querySelector('.ppo input').checked),n=[...tr.querySelectorAll('input[type=number]')].map(x=>x.value===''?NaN:Math.round(+x.value));
   if(!club||n.some((x,k)=>!(x>=0&&x<=(n.length===3&&k===1?9999:999))))return edFail('Previous seasons: fill in the team and numbers from 0 to 999.');
   if(past.some(r=>r[0]===season&&r[1]===club&&JSON.stringify(r.slice(2).filter(v=>typeof v!=='number'))===JSON.stringify(end)))return edFail('Previous seasons: the same season, team and league is there twice.');
   past.push([season,club,...n,...end]);
  }
  past.sort((a,b)=>b[0]-a[0]);
  // kept if it was changed now or in an earlier save
  if((JSON.stringify(past)!==JSON.stringify(orig.past)||EDITS.get(team)?.[base.name]?.past))e.past=past;
  if(e.name){
   if(edPick(G).team.list.some(q=>q!==base&&edCopy(q).name===e.name))return edFail('Another player in this team already has that name.');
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
