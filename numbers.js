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
// your whole club shares one set of numbers: main team, B team and youth
const myBList=()=>myReserve()<0?[]:G.clubs[myReserve()].players;
const myClubList=()=>[...G.squad,...myBList(),...G.clubs[0].youth||[]];
function numberAll(){
 numberList(myClubList());
 // players on the market keep theirs unless someone in your club wears it
 for(const p of G.market)if(!p.num)p.num=1+rnd(99);
 const b=myReserve();
 G.clubs.forEach((c,i)=>{if(i&&i!==b)numberList([...c.players||[],...c.youth||[]]);});
}
// taking a number someone else wears swaps the two
function setNumber(id,n){
 const all=myClubList(),p=all.find(q=>q.id===id);
 if(!p||!Number.isInteger(n)||n<1||n>99)return;
 const other=all.find(q=>q!==p&&q.num===n);
 if(other)other.num=p.num;
 p.num=n;
}
// the back of the club's home shirt with the number on it; goalkeepers wear their own kit
function shirt(n,keeper){
 const name=G.clubs[0].name,label=keeper?'Goalie':'Home',k=kitsOf(name),file=kitFile(name,label);
 // a kit picture from the kits folder: its right half is the back
 if(file)return`<svg class="kitshirt" viewBox="106 0 100 112" aria-hidden="true"><image href="${file}" width="206" height="186"/>${kitPrint(name,label,{name:'',num:n}).filter(r=>r.back&&r.t).map(r=>kitText(r.t,r.x+106,r.y,r.size,r.width,'#fff',900)).join('')}</svg>`;
 return kitSvg(name,label,k.list.find(x=>x[0]===label)[1],k.art[label],{name:'',num:n},true).replace('class="kit" viewBox="0 0 100 186"','class="kitshirt" viewBox="0 8 100 104"');
}
// all 99 numbers in order; a number changes only by dragging its shirt elsewhere
function numbersScreen(){
 const all=myClubList(),b=myBList();
 const tile=n=>{const p=all.find(q=>q.num===n);
  return p?`<div class="num" data-numdrop="${n}"><span class="shirt grip" data-drag="${p.id}">${shirt(n,p.gk)}</span><span>${p.name}</span>${G.squad.includes(p)?'':`<small>${b.includes(p)?'B team':'youth'}</small>`}</div>`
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
