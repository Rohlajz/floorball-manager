// shirt numbers: everyone in a club, juniors included, has a different one
const tagName=p=>`#${p.num} ${p.name}`;
function numberList(list){
 const used=new Set();
 for(const p of list){
  if(!(p.num>=1&&p.num<=99)||used.has(p.num)){
   const free=[...Array(99)].map((_,i)=>i+1).filter(n=>!used.has(n)&&!list.some(q=>q.num===n));
   p.num=p.gk&&free.includes(1)?1:pick(free);
  }
  used.add(p.num);
 }
}
function numberAll(){
 numberList([...G.squad,...G.clubs[0].youth||[]]);
 // players on the market keep theirs unless someone in your club wears it
 for(const p of G.market)if(!p.num)p.num=1+rnd(99);
 for(const c of G.clubs.slice(1))numberList([...c.players||[],...c.youth||[]]);
}
// taking a number someone else wears swaps the two
function setNumber(id,n){
 const all=[...G.squad,...G.clubs[0].youth],p=all.find(q=>q.id===id);
 if(!p||!Number.isInteger(n)||n<1||n>99)return;
 const other=all.find(q=>q!==p&&q.num===n);
 if(other)other.num=p.num;
 p.num=n;
}
// a shirt with the number on it
const shirt=n=>`<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M20 3 L4 12 L9 26 L16 23 V53 H48 V23 L55 26 L60 12 L44 3 C40 11 24 11 20 3 Z"/><text x="32" y="39">${n}</text></svg>`;
// all 99 numbers in order; a number changes only by dragging its shirt elsewhere
function numbersScreen(){
 const all=[...G.squad,...G.clubs[0].youth];
 const tile=n=>{const p=all.find(q=>q.num===n);
  return p?`<div class="num" data-numdrop="${n}"><span class="shirt grip" data-drag="${p.id}">${shirt(n)}</span><span>${p.name}</span>${G.squad.includes(p)?'':'<small>youth</small>'}</div>`
   :`<div class="num free" data-numdrop="${n}">${shirt(n)}<small>free</small></div>`;};
 return`<small>Drag a player's shirt to another number. Onto a free one he takes it; onto another player's the two swap.</small><div class="card nums">${Array.from({length:99},(_,i)=>tile(i+1)).join('')}</div>`;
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
const unplaced=(a,b)=>sortBy==='line'?(placeRank(a)===null)-(placeRank(b)===null):0;
const sorted=list=>[...list].sort((a,b)=>unplaced(a,b)||(sortBack?-1:1)*SORTS[sortBy][1](a,b)||rating(b)-rating(a));
// the arrow says whether the values go up or down the list
const arrow=()=>(sortBy==='rating'||sortBy==='pot')!==sortBack?'↓':'↑';
// a column headline that sorts the list by itself
const sortHead=(k,label,title='')=>`<th aria-sort="${sortBy!==k?'none':arrow()==='↑'?'ascending':'descending'}"><button class="sorthead${sortBy===k?' on':''}" data-sort="${k}" title="${title||'Sort by '+label.toLowerCase()}">${label}${sortBy===k?' '+arrow():''}</button></th>`;
