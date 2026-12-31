// the media: large items on the home page, and the whole story when one is clicked
let newsShown=null;
// only the last seven days are news; older saves kept just the day and month
function newsDay(n){
 if(n.on)return n.on;
 // the oldest saves have stories with no date at all: they are long past
 if(!n.date)return 0;
 const[d,m]=n.date.split('/').map(Number),y=new Date(today()).getUTCFullYear(),t=Date.UTC(y,m-1,d);
 return t>today()?Date.UTC(y-1,m-1,d):t;
}
const freshNews=()=>(G.media||[]).filter(n=>today()-newsDay(n)<7*DAY);
// how a level game was settled: results keep 'SO', 'OT' or (from older saves) just true
const otKind=v=>v==='SO'?'SO':v?'OT':'';
const otMark=kind=>kind?`<em class="ot">${kind}</em>`:'';
const tablePlace=i=>table(G.clubs[i].div).indexOf(G.clubs[i])+1;
// where a club stands, once it has played
const standingLine=i=>{const c=G.clubs[i],place=tablePlace(i);return c&&c.p&&place?`${c.name} are ${place}. in the table with ${c.pts} points from ${c.p} games.`:'';};
const goalsLine=(who,n)=>`Goals by ${who}: ${n}.`;
const newsResults=n=>n.results?`<span class="nres">${n.results.map(([a,b,x,y,ot])=>`<span><span class="home"><span class="${x>y?'won':''}">${a}</span>${crest(a,24)}</span><b>${x}:${y}${otMark(otKind(ot))}</b><span>${crest(b,24)}<span class="${y>x?'won':''}">${b}</span></span></span>`).join('')}</span>`:'';
function newsArticle(n,i){
 return`<button class="news" data-news="${n.id}"><span class="thumb t${i%3}"></span><span class="ntext"><small>${n.tag}${n.date?' · '+n.date:''}</small><b>${recur(n.title)}</b><span class="nbody">${recur(n.body)}</span>${n.more?.length?`<span class="nbody">${recur(n.more[0])}</span>`:''}<i>Read more</i></span></button>`;
}
function newsPopup(){
 const n=(G.media||[]).find(n=>n.id===newsShown);
 if(!n){newsShown=null;return'';}
 return`<div class="shade"><article class="card newspop" role="dialog" aria-modal="true"><button class="nclose" data-newsshut="1" aria-label="Close">✕</button><small>${n.tag}${n.date?' · '+n.date:''}</small><h2>${recur(n.title)}</h2><p>${recur(n.body)}</p>${(n.more||[]).map(t=>`<p>${recur(t)}</p>`).join('')}${newsResults(n)}</article></div>`;
}
