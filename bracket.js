// the post-season drawn as a tree: one column per stage, lines follow the teams
const BX={w:172,h:66,gap:26,space:10,head:22};
// series of the chosen division, split into the road to the top and everything else
function bracketParts(d){
 const id=d.id,has=(s,list)=>list.includes(s.league);
 // what each column is called; play-off and play-down boxes need no name of their own
 const down={title:'Play-down',titles:['Semifinal','Final','Play-down','Play-down','Play-down']};
 if(d.tier<=2)return[
  {title:'Play-off',titles:['Preliminary round','Quarterfinal','Semifinal',d.tier===1?'Superfinále':'Final'],pick:s=>s.league===id&&!s.id.includes('-PD'),slots:[2,4,2,1]},
  {...down,pick:s=>s.league===id&&s.id.includes('-PD')||has(s,d.tier===1?['B1']:['B1','B2'])}];
 if(d.tier===3)return[
  {title:'Play-off',titles:['Quarterfinal','Semifinal','Final'],pick:s=>s.league===id&&!s.id.includes('-PD'),slots:[4,2,1]},
  {...down,pick:s=>s.league===id&&s.id.includes('-PD')||has(s,['B2','B3'])}];
 if(inFive(d))return[{title:'Play-off for the Divize',titles:['1st round','2nd round'],five:true,pick:s=>s.league==='R5',slots:[4,2]}];
 return[{title:'Play-up and play-down',named:true,pick:s=>has(s,['L4','B3']),slots:[11,8,4]}];
}
function bracketColumns(part){
 // both rounds of region 5 are played while the first stage elsewhere goes on
 if(part.five)return layoutColumns(part.titles.map((title,n)=>{
  const found=G.po.preview?[]:allSeries().filter(s=>part.pick(s)&&s.id[3]===String(n+1));
  return{title,list:found.length?found:Array(part.slots[n]).fill(null)};
 }));
 const cols=STAGES.map((title,n)=>{
  const built=G.po.stages[n];
  const found=built&&built.filter(part.pick);
  // before the play-offs only the shape is shown, no teams; later, places for the series that are not known yet
  const list=found?(G.po.preview?found.map(()=>null):found):[],places=G.po.done?0:(part.slots?.[n]||0)-list.length;
  return{title:part.titles?.[n]||title,list:places>0?[...list,...Array(places).fill(null)]:list};
 }).filter(c=>c.list.length);
 return layoutColumns(cols);
}
function layoutColumns(cols){
 const meets=(p,c)=>p&&c&&[p.a,p.b].some(t=>t===c.a||t===c.b);
 // from the last column backwards, put series next to the ones they lead to
 for(let n=cols.length-2;n>=0;n--){
  const next=cols[n+1].list,to=s=>{const k=next.findIndex(c=>meets(s,c));return k<0?next.length:k;};
  cols[n].list=[...cols[n].list].sort((a,b)=>to(a)-to(b));
 }
 // each box sits level with those that feed it, without overlapping its neighbours
 cols.forEach((col,n)=>{
  let free=BX.head;
  col.y=col.list.map(s=>{
   const from=n?cols[n-1].list.map((p,k)=>meets(p,s)?cols[n-1].y[k]:null).filter(y=>y!==null):[];
   const y=Math.max(free,from.length?from.reduce((a,b)=>a+b)/from.length:free);
   free=y+BX.h+BX.space;return y;
  });
  col.feeds=col.list.map(s=>n?cols[n-1].list.map((p,k)=>meets(p,s)?k:-1).filter(k=>k>=0):[]);
 });
 return cols;
}
// The Superfinále is one match, so what stands beside the teams is its result and not the matches won
const oneGame=s=>PATTERN[s.type]?.length===1;
function gameScore(s){
 if(!over(s))return['–','–'];
 const g=(G.clubs[s.a].games||[]).filter(g=>g.opp===s.b&&g.label===s.name).at(-1);
 return g?[g.x,g.y,otKind(g.ot)]:[s.wa,s.wb];
}
// both numbers of a series; overtime or penalty shots are marked at the winner's
function seriesNumbers(s,kind){
 const[x,y,ot='']=kind.score?.(s)||[s.wa,s.wb];
 return[x>y?x+otMark(ot):x,y>x?y+otMark(ot):y];
}
const seniorSeries={over:s=>over(s),winner:s=>winner(s),name:i=>fateName(i),key:s=>s.id,score:s=>oneGame(s)?gameScore(s):null};
function bracketBox(s,x,y,named,kind=seniorSeries){
 const style=`left:${x}px;top:${y}px`;
 if(!s)return`<div class="bbox tbd" style="${style}"><small>To be decided</small></div>`;
 const label=kind.name||clubName,own=kind.own?kind.own(s):s.a===0||s.b===0;
 const[wa,wb]=seriesNumbers(s,kind),row=(i,w)=>`<div class="${!kind.over(s)?'':kind.winner(s)!==i?'out':kind.green?'fate up':''}"><span>${label(i)}</span><b>${w}</b></div>`;
 return`<div class="bbox${own?' own':''}${named?'':' plain'}" style="${style}">${named?`<small>${s.name}</small>`:''}${row(s.a,wa)}${row(s.b,wb)}${kind.key?`<button class="bopen full" data-series="${kind.key(s)}" title="Matches of the series" aria-label="${G.clubs[s.a].name} – ${G.clubs[s.b].name}" aria-haspopup="dialog"></button>`:kind.stat?.(s)||''}</div>`;
}
// before the play-offs: the shape of the bracket with every series still open
function bracketPreview(d){
 const real=G.po,seeds={};
 for(const v of DIVS)seeds[v.id]=seedList(v);
 G.po={v:2,seeds,stages:[],picks:{},choice:null,done:false,preview:true};
 try{
  G.po.stages=[PO_RULES.filter(r=>!r.n).flatMap(r=>r.make()||[])];
  return`<div class="card scroll"><h2>${d.name}: play-off bracket</h2><p><small>The play-offs have not started. The teams will be filled in when the regular season ends.</small></p>${bracketView(d)}</div>`;
 }finally{G.po=real;}
}
function bracketView(d){
 return bracketParts(d).map(part=>drawBracket(part.title,bracketColumns(part),part.named)).join('');
}
function drawBracket(title,cols,named,kind){
 if(!cols.length)return'';
 const step=BX.w+BX.gap,width=cols.length*step-BX.gap,height=Math.max(...cols.flatMap(c=>c.y))+BX.h;
 let lines='',boxes='';
 cols.forEach((col,n)=>{
  const x=n*step;
  boxes+=`<em style="left:${x}px">${col.title}</em>`;
  col.list.forEach((s,k)=>{
   boxes+=bracketBox(s,x,col.y[k],named,kind);
   for(const f of col.feeds[k])lines+=`M${x-BX.gap} ${cols[n-1].y[f]+BX.h/2}H${x-BX.gap/2}V${col.y[k]+BX.h/2}H${x}`;
  });
 });
 return`<h3>${title}</h3><div class="scroll"><div class="bracket" style="width:${width}px;height:${height}px"><svg width="${width}" height="${height}"><path d="${lines}"/></svg>${boxes}</div></div>`;
}
// the same series as a list, latest round first
function bracketList(d){
 return bracketParts(d).map(part=>drawList(part.title,bracketColumns(part),part.named,seniorSeries)).join('');
}
function drawList(title,columns,named,kind={}){
 const label=kind.name||clubName,own=kind.own||(s=>s.a===0||s.b===0);
 const cols=columns.map(c=>({...c,list:c.list.filter(Boolean)})).filter(c=>c.list.length).reverse();
 return cols.length?`<h3>${title}</h3>${cols.map(c=>`<h4>${c.title}</h4><table>${c.list.map(s=>{const[wa,wb]=seriesNumbers(s,kind);return`<tr class="${own(s)?'me':''}"><td>${named?`<small>${s.name}</small><br>`:''}${label(s.a)}<br>${label(s.b)}</td><td>${named?'<br>':''}<b>${wa}</b><br><b>${wb}</b></td>${kind.key?`<td><button class="mini blue" data-series="${kind.key(s)}" aria-haspopup="dialog">Matches</button></td>`:''}</tr>`;}).join('')}</table>`).join('')}`:'';
}

// ---- a series of the play-offs: who met whom, how every match ended, and its statistics ----
// The key of a senior series is its id; of a junior one j, the stage and its place in that stage
let seriesBack=null,seriesRows=[];
const jrBuilt=()=>[...G.jr?.done||[],...(G.jr?.series?.length?[{stage:G.jr.stage,series:G.jr.series}]:[])];
const jrSeriesKey=s=>{for(const b of jrBuilt()){const k=b.series.indexOf(s);if(k>=0)return`j${b.stage}|${k}`;}return'';};
function seriesInfo(key){
 if(key[0]==='j'){
  const[st,k]=key.slice(1).split('|').map(Number),s=jrBuilt().find(b=>b.stage===st)?.series[k];if(!s)return null;
  const day=n=>jrPoDate((s.start||0)+n),played=s.wa+s.wb,own=s.a===0||s.b===0,rows=[],total=2*s.need-1,done=jrOver(s);
  for(let n=0;n<(done?played:total);n++){
   const date=day(n),g=s.g?.[n-(played-s.g.length)],mine=own&&(G.jr.log||[]).find(m=>m.po&&m.opp===(s.a||s.b)&&m.date===date),row={date,time:jrTime(date,true,s.a||s.b),home:s.a,away:s.b,sure:n<played+s.need-Math.max(s.wa,s.wb)};
   if(n<played){if(mine)Object.assign(row,{x:s.a===0?mine.x:mine.y,y:s.a===0?mine.y:mine.x,ot:mine.ot,st:mine.st});else if(g)Object.assign(row,{x:g[0],y:g[1],ot:g[2],brief:g[3]});else row.lost=true;}
   rows.push(row);
  }
  return{s,a:s.a,b:s.b,wa:s.wa,wb:s.wb,name:JR_STAGES[st]||'Play-off',junior:true,rows,need:s.need};
 }
 const s=G.po&&find(key);if(!s)return null;
 const played=playedOf(s),rows=(G.clubs[s.a].games||[]).map((g,at)=>({g,at})).filter(({g})=>g.opp===s.b&&g.label===s.name).slice(-played||Infinity).map(({g,at})=>({date:g.date,home:g.home?s.a:s.b,away:g.home?s.b:s.a,x:g.home?g.x:g.y,y:g.home?g.y:g.x,ot:g.ot,at:s.a+'|'+at}));
 if(!over(s)){
  const sure=isAgg(s)?2:played+need(s)-Math.max(s.wa,s.wb);
  PATTERN[s.type].slice(played).forEach((h,k)=>{const date=gameDate(s,played+k),home=h?s.a:s.b,away=h?s.b:s.a;rows.push({date,home,away,sure:played+k<sure,time:kickoffTime(divOf(G.clubs[s.a].div),date,G.clubs[home].name,G.clubs[away].name)});});
 }
 return{s,a:s.a,b:s.b,wa:s.wa,wb:s.wb,name:s.name,rows,need:isAgg(s)?0:need(s),...(oneGame(s)?{one:gameScore(s)}:{})};
}
function showSeries(key){
 const i=seriesInfo(key);if(!i)return;
 const box=$('report'),club=c=>`<div>${crest(G.clubs[c].name,48)}<b><button class="name" data-team="${c}">${G.clubs[c].name}</button></b></div>`;
 seriesRows=i.rows;
 const row=(m,n)=>`<div class="sgame"><span class="when"><b>${n+1}.</b> ${dayShort(m.date)}${m.time&&m.x===undefined?` <small>${m.time}</small>`:''}</span><span class="h">${G.clubs[m.home].name}</span>${m.x!==undefined?`<button class="res" data-sgame="${n}" title="Match statistics" aria-haspopup="dialog">${m.x}:${m.y}${otMark(otKind(m.ot))}</button>`:`<span class="vs">–</span>`}<span class="a">${G.clubs[m.away].name}</span>${m.x===undefined?`<small class="note">${m.lost?'This result was not saved':m.sure?'':'if needed'}</small>`:''}</div>`;
 const body=`<h2>${i.name}${i.junior?' <small>Juniors (U19)</small>':''}</h2><div class="final">${club(i.a)}<strong>${i.one?over(i.s)?`${i.one[0]} – ${i.one[1]}${otMark(i.one[2])}`:'–':`${i.wa} – ${i.wb}`}</strong>${club(i.b)}</div>
 <p class="scorers"><small>${i.one?'One match decides.':i.need?`The first to win ${i.need} matches.`:'Two matches, the goals of both are added together.'}</small> <small>Press a result for the statistics of the match.</small></p>
 <div class="sgames">${i.rows.map(row).join('')||'<small>No matches yet.</small>'}</div>`;
 seriesBack=null;kept={none:true,series:key};box.classList.remove('closed');box.classList.add('quick');box.innerHTML=reportWindow(body,'Matches of the series');
 box.querySelector?.('.close')?.focus({preventScroll:true});
}
function showSeriesGame(n){
 const m=seriesRows[n],key=kept?.series;if(!m)return;
 seriesBack=key;
 if(m.at)return showKept({game:m.at});
 const st=m.st||(m.brief?openBrief(m.brief,m.home,m.away,m.x,m.y,m.ot):null);
 showKept(st?{stat:keptRef(st)}:{nostat:[G.clubs[m.home].name,G.clubs[m.away].name,1,m.x,m.y,otKind(m.ot)].join('|')});
}
