// shirt numbers: everyone in a club, juniors included, has a different one
const tagName=p=>`#${p.num} ${p.name}`;
function numberList(list){
 const used=new Set();
 // a club with more than 99 players has to share, but never two players of one team
 if(list.length>99){
  const teams=new Map(),all=new Set(list.map(p=>p.num));
  for(const p of list){const t=teamOf(p);teams.has(t)?teams.get(t).push(p):teams.set(t,[p]);}
  for(const team of teams.values())for(const[i,p]of team.entries())if(!(p.num>=1&&p.num<=99)||team.some((q,k)=>k<i&&q.num===p.num)){
   const free=[...Array(99)].map((_,i)=>i+1).filter(n=>!team.some(q=>q!==p&&q.num===n)),rare=free.filter(n=>!all.has(n));
   p.num=pick(rare.length?rare:free);all.add(p.num);
  }
  return;
 }
 for(const p of list){
  if(!(p.num>=1&&p.num<=99)||used.has(p.num)){
   const free=[...Array(99)].map((_,i)=>i+1).filter(n=>!used.has(n)&&!list.some(q=>q.num===n));
   p.num=p.gk&&free.includes(1)?1:pick(free);
  }
  used.add(p.num);
 }
}
// your senior teams share one set of numbers, and your junior teams have their own
const myBList=()=>myResIds().flatMap(i=>G.clubs[i].players);
const myMenList=()=>[...G.squad,...myBList()];
const myYouthList=()=>juniorSides().flatMap(teamList);
// a junior who may also play for a senior team must not wear a number somebody there has
const playsUp=p=>(p.teams||[]).some(k=>k!=='youth')||coachUp(p);
function numberAll(){
 // a new career hands out the same numbers every time
 fixed('num|'+G.clubs[0].name,()=>numberList(myMenList()));
 fixed('num|youth|'+G.clubs[0].name,numberJuniors);
 // players on the market keep theirs unless someone in your club wears it
 for(const p of G.market)if(!p.num)p.num=1+rnd(99);
 const own=new Set([0,...myResIds(),...juniorSides().filter(k=>k!=='youth').map(yIndex)]);
 G.clubs.forEach((c,i)=>{if(!own.has(i))fixed('num|'+c.name,()=>numberList([...c.players||[],...c.youth||[]]));});
}
// Nobody in a junior team has the number of a team-mate, and whoever also plays for the men none of theirs either.
// Apart from that every junior has his own as long as there are enough: with many teams, men included, juniors of two
// different teams may share one. A number that is good stays
function numberJuniors(){
 const team=new Map(),all=[...Array(99)].map((_,i)=>i+1);for(const k of juniorSides())for(const p of teamList(k))team.set(p,k);
 const list=[...team.keys()],up=new Set(list.filter(playsUp)),men=up.size?new Set(myMenList().map(p=>p.num)):null,done=[];
 const meet=(p,q)=>team.get(p)===team.get(q)||up.has(p)&&up.has(q);
 for(const p of[...up,...list.filter(p=>!up.has(p))]){
  const bad=!(p.num>=1&&p.num<=99)||up.has(p)&&men.has(p.num)||done.some(q=>q.num===p.num&&meet(p,q));
  if(bad||done.some(q=>q.num===p.num)){
   const open=all.filter(n=>!(up.has(p)&&men.has(n))&&!list.some(q=>q!==p&&q.num===n&&meet(p,q))),rare=open.filter(n=>!list.some(q=>q!==p&&q.num===n));
   if(rare.length)p.num=p.gk&&bad&&rare.includes(1)?1:pick(rare);
   else if(bad)p.num=open.length?pick(open):1+rnd(99);
  }
  done.push(p);
 }
}
// somebody who has just come into one of your teams gets his number at once
function numberNew(){yEnsure();if([...myMenList(),...myYouthList()].some(p=>!(p.num>=1&&p.num<=99)))numberAll();}
// taking a number someone else wears swaps the two
function setNumber(id,n){
 const all=[myMenList(),myYouthList()].find(l=>l.some(q=>q.id===id))||[],p=all.find(q=>q.id===id);
 if(!p||!Number.isInteger(n)||n<1||n>99)return;
 const other=all.find(q=>q!==p&&q.num===n);
 if(other)other.num=p.num;
 p.num=n;
}
// the back of the club's home shirt with the number on it; goalkeepers wear their own kit
function shirt(n,keeper){
 const name=G.clubs[0].name,label=keeper?'Goalie':'Home',k=kitsOf(name),file=kitFile(name,label);
 // a kit picture from the kits folder: its right half is the back
 if(file)return`<svg class="kitshirt" viewBox="106 0 100 112" aria-hidden="true"><image href="${file}" width="206" height="186"/>${kitRows(kitPrint(name,label,{name:'',num:n}).filter(r=>r.back&&r.t),()=>106)}</svg>`;
 return kitSvg(name,label,k.list.find(x=>x[0]===label)[1],k.art[label],{name:'',num:n},true).replace('class="kit" viewBox="0 0 100 186"','class="kitshirt" viewBox="0 8 100 104"');
}
// all 99 numbers in order; a number changes only by dragging its shirt elsewhere
let numTeam='men';
function numbersScreen(){
 const youth=numTeam==='youth',all=youth?myYouthList():myMenList();
 // whose he is, when it is not the first of the teams on the page
 const note=p=>{const t=teamOf(p);return youth?juniorName(t):t==='first'?'A team':resName(t);};
 // (with more than 99 players two of them, in different teams, can have the same one)
 const tile=n=>{const own=all.filter(q=>q.num===n),one=p=>`<div class="num" data-numdrop="${n}"><span class="shirt grip" data-drag="${p.id}">${shirt(n,p.gk)}</span><span>${p.name}</span>${note(p)?`<small>${note(p)}</small>`:''}</div>`;
  return own.length?own.map(one).join(''):`<div class="num free" data-numdrop="${n}">${shirt(n)}<small>free</small></div>`;};
 return`<div class="row sub">${[['men','Men teams'],['youth','Youth teams']].map(([v,t])=>`<button data-nums="${v}" class="${numTeam===v?'on':''}" aria-pressed="${numTeam===v}">${t}</button>`).join('')}</div>
 <small>Drag a player's shirt to another number. Onto a free one he takes it; onto another player's the two swap.</small><div class="card nums">${Array.from({length:99},(_,i)=>tile(i+1)).join('')}</div>`;
}

// squad list sorting; choosing the same one again turns it around
const POSORDER=['GK','LD','RD','LW','C','RW'];
const SORTS={pos:['Position',(a,b)=>POSORDER.indexOf(a.pos)-POSORDER.indexOf(b.pos)],
 age:['Age',(a,b)=>a.age-b.age],
 rating:['Rating',(a,b)=>rating(b)-rating(a)],
 pot:['Potential',(a,b)=>potRange(b)[1]-potRange(a)[1]||potRange(b)[0]-potRange(a)[0]]};
let sortBy='pos',sortBack=false;
function chooseSort(k){sortBack=sortBy===k&&!sortBack;sortBy=k;}
// where a player is in the lineup: lines first, then goalkeepers, and those without a place always last
// the lineup the places are read from: yours, unless the youth team or B team table is being drawn
let placeIds=null;
const placeRank=p=>{const s=(placeIds||G.lineup).indexOf(p.id);return s<0?null:s>=GK1?100+s:Math.floor(s/5)*10+SHOW.indexOf(POS[s%5]);};
const placeName=p=>{const s=(placeIds||G.lineup).indexOf(p.id);return s<0?'–':s>=GK1?(s>GK1?'GK 2':'GK'):`Line ${Math.floor(s/5)+1} · ${POS[s%5]}`;};
SORTS.line=['Line',(a,b)=>(placeRank(a)??0)-(placeRank(b)??0)];
SORTS.pen=['Penalty rating',(a,b)=>penSkill(a)-penSkill(b)];
const unplaced=(a,b)=>sortBy==='line'?(placeRank(a)===null)-(placeRank(b)===null):0;
const sorted=list=>[...list].sort((a,b)=>unplaced(a,b)||(sortBack?-1:1)*SORTS[sortBy][1](a,b)||rating(b)-rating(a));
// the arrow says whether the values go up or down the list
const arrow=()=>(sortBy==='rating'||sortBy==='pot'||sortBy==='pen')!==sortBack?'↓':'↑';
// a column headline that sorts the list by itself
const sortHead=(k,label,title='')=>`<th aria-sort="${sortBy!==k?'none':arrow()==='↑'?'ascending':'descending'}"><button class="sorthead${sortBy===k?' on':''}" data-sort="${k}" title="${title||'Sort by '+label.toLowerCase()}">${label}${sortBy===k?' '+arrow():''}</button></th>`;
