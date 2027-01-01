// shirt numbers: everyone in a club, juniors included, has a different one
const tagName=p=>`#${p.num} ${p.name}`;
function numberList(list){
 const used=new Set();
 // a club with more than 99 players has to share
 if(list.length>99){for(const p of list)if(!(p.num>=1&&p.num<=99))p.num=1+rnd(99);return;}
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
 const youth=myYouthList(),men=new Set(myMenList().map(p=>p.num)),up=youth.filter(playsUp);
 for(const p of up)if(men.has(p.num))p.num=0;
 fixed('num|youth|'+G.clubs[0].name,()=>numberList(youth));
 for(const p of up)if(men.has(p.num))p.num=pick([...Array(99)].map((_,i)=>i+1).filter(n=>!men.has(n)&&!youth.some(q=>q.num===n)));
 // players on the market keep theirs unless someone in your club wears it
 for(const p of G.market)if(!p.num)p.num=1+rnd(99);
 const own=new Set([0,...myResIds(),...juniorSides().filter(k=>k!=='youth').map(yIndex)]);
 G.clubs.forEach((c,i)=>{if(!own.has(i))fixed('num|'+c.name,()=>numberList([...c.players||[],...c.youth||[]]));});
}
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
 const tile=n=>{const p=all.find(q=>q.num===n);
  return p?`<div class="num" data-numdrop="${n}"><span class="shirt grip" data-drag="${p.id}">${shirt(n,p.gk)}</span><span>${p.name}</span>${note(p)?`<small>${note(p)}</small>`:''}</div>`
   :`<div class="num free" data-numdrop="${n}">${shirt(n)}<small>free</small></div>`;};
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
