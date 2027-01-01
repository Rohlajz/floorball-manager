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
const seniorSeries={over:s=>over(s),winner:s=>winner(s),name:i=>fateName(i)};
function bracketBox(s,x,y,named,kind=seniorSeries){
 const style=`left:${x}px;top:${y}px`;
 if(!s)return`<div class="bbox tbd" style="${style}"><small>To be decided</small></div>`;
 const label=kind.name||clubName,own=kind.own?kind.own(s):s.a===0||s.b===0;
 const row=(i,w)=>`<div class="${!kind.over(s)?'':kind.winner(s)!==i?'out':kind.green?'fate up':''}"><span>${label(i)}</span><b>${w}</b></div>`;
 return`<div class="bbox${own?' own':''}${named?'':' plain'}" style="${style}">${named?`<small>${s.name}</small>`:''}${row(s.a,s.wa)}${row(s.b,s.wb)}</div>`;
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
 return cols.length?`<h3>${title}</h3>${cols.map(c=>`<h4>${c.title}</h4><table>${c.list.map(s=>`<tr class="${own(s)?'me':''}"><td>${named?`<small>${s.name}</small><br>`:''}${label(s.a)}<br>${label(s.b)}</td><td>${named?'<br>':''}<b>${s.wa}</b><br><b>${s.wb}</b></td></tr>`).join('')}</table>`).join('')}`:'';
}
