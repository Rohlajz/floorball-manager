// the player card, laid out like a federation profile: facts first, then the career season by season
const FIRST_YEAR=2026;
// seasons are named as in real life: the first one of a career is 2026/2027
const seasonName=(s=G.season)=>`${FIRST_YEAR+s-1}/${FIRST_YEAR+s}`;
const between=(a,b)=>a+rnd(b-a+1);
const forward=p=>['C','LW','RW'].includes(p.pos);
function profile(p){
 // the same man has the same build in every career
 if(!p.body)seeded('body|'+p.name,()=>{
  const h=between(p.gk?178:170,p.gk?196:192),towns=[...new Set(Object.values(TEAMS).map(t=>t.town).filter(Boolean))];
  p.body={h,w:h-between(100,112),city:towns[rnd(towns.length)],joined:between(6,11)};
 });
 return p.body;
}
// seasons before the career began are made up once, to fit the player's age and level
function history(p){
 if(p.history)return p.history;
 if(p.real)return[];
 // made from his name, so the same man has the same past in every career
 return seeded('past|'+p.name,()=>madeHistory(p));
}
function madeHistory(p){
 const own=G.squad.includes(p)?G.clubs[0]:G.clubs.find((c,i)=>i&&c.players?.includes(p))||G.clubs[0],div=divOf(own.div)||myDiv();
 const clubs=G.clubs.filter((c,i)=>i&&divOf(c.div)?.tier===div.tier),comp=div.name;
 p.history=[];
 for(let back=Math.min(4,p.age-(G.season-1)-17);back>0;back--){
  const z=between(12,22),club=clubs[rnd(clubs.length)].name,form=Math.max(.15,(rating(p)-30-back*2)/30);
  const row={season:1-back,comp,phase:'Regular season',team:club,z};
  if(p.gk)Object.assign(row,{zch:between(Math.ceil(z/2),z),bo:0});
  if(p.gk){row.min=row.zch*60;row.bo=Math.round(row.zch*between(35,65)/10);}
  else{const k=forward(p)?1:.5;Object.assign(row,{b:Math.round(z*form*k*between(5,11)/10),a:Math.round(z*form*between(3,9)/10),tm:2*between(0,6)});}
  p.history.push(row);
 }
 return p.history;
}
// adds one match to the player's line for this season, competition and phase
function recordMatch(p,{comp,phase,goals,assists,fouls,conceded}){
 p.log=p.log||[];
 let row=p.log.find(r=>r.season===G.season&&r.comp===comp&&r.phase===phase);
 if(!row){row={season:G.season,comp,phase,team:G.clubs[0].name,z:0,...(p.gk?{zch:0,min:0,bo:0}:{b:0,a:0,tm:0})};p.log.push(row);}
 row.z++;
 if(p.gk){row.zch++;row.min+=60;row.bo+=conceded;}
 else{row.b+=goals;row.a+=assists;row.tm+=fouls*2;}
}
// every season, one line for each team he played for, and the whole career at the bottom
function careerList(p){
 const rows=new Map(),add=(season,team,z,g,a,tm)=>{
  if(!z)return;
  const key=season+'|'+team,r=rows.get(key)||{season,team,z:0,g:0,a:0,tm:0};
  r.z+=z;r.g+=g;r.a+=a;r.tm+=tm;rows.set(key,r);
 };
 for(const r of[...history(p),...(p.log||[])])add(r.season,r.team,r.z,r.b||0,r.a||0,r.tm||0);
 for(const r of p.cr||[])add(...r);
 const list=[...rows.values()].sort((a,b)=>b.season-a.season);
 return{list,total:list.reduce((s,r)=>({z:s.z+r.z,g:s.g+r.g,a:s.a+r.a,tm:s.tm+r.tm}),{z:0,g:0,a:0,tm:0})};
}
function careerTable(p){
 const{list,total}=careerList(p);
 const cells=r=>[r.z,r.g,r.a,r.g+r.a,r.tm].map(v=>`<td>${v}</td>`).join('');
 const heads=[['GP','Matches played'],['G','Goals'],['A','Assists'],['PTS','Points'],['PIM','Penalty minutes']];
 return`${list.length?'':`<small>${p.real?'No matches in this career yet.':'No senior matches yet.'}</small>`}<div class="scroll"><table class="career"><tr><th>Season</th><th>Team</th>${heads.map(([h,t])=>`<th title="${t}">${h}</th>`).join('')}</tr>${list.map(r=>`<tr><td>${seasonName(r.season)}</td><td>${r.team}</td>${cells(r)}</tr>`).join('')}<tr class="season"><td colspan="2">Career total</td>${cells(total)}</tr></table></div>`;
}
// ---- how his rating has moved ----
const monthNow=()=>{const d=new Date(today());return d.getUTCFullYear()*12+d.getUTCMonth();};
// p.rh holds [month, rating] for the first month seen and every month the rating changed
function trackRatings(){
 if(!G?.date)return;
 const m=monthNow();
 for(const p of[...G.squad,...(G.market||[]),...G.clubs.flatMap(c=>[...(c.players||[]),...(c.youth||[])])]){
  const r=rating(p),h=p.rh||(p.rh=[]),last=h[h.length-1];
  if(!last){h.push([m,r]);continue;}
  if(last[1]===r)continue;
  if(last[0]!==m)h.push([m,r]);
  else{last[1]=r;if(h.length>1&&h[h.length-2][1]===r)h.pop();}
  if(h.length>120)h.shift();
 }
}
const RH_MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthLabel=m=>`${RH_MONTHS[m%12]} ${Math.floor(m/12)}`;
function progressChart(p){
 const now=monthNow(),seen=p.rh?.length?p.rh:[[now,rating(p)]],first=Math.min(now,seen[0][0]);
 const at=m=>m>=now?rating(p):([...seen].reverse().find(e=>e[0]<=m)||seen[0])[1];
 const months=[];for(let m=first;m<=now;m++)months.push(m);
 const values=months.map(at),before=[...values].reverse().find(v=>v!==rating(p));
 const trend=before===undefined?'same':rating(p)>before?'up':'down';
 const low=Math.max(0,Math.floor((Math.min(...values)-4)/5)*5),high=Math.min(100,Math.ceil((Math.max(...values)+4)/5)*5);
 const W=560,H=260,left=34,right=16,top=14,bottom=30;
 const x=i=>left+(values.length>1?i/(values.length-1):1)*(W-left-right),y=v=>top+(high-v)/(high-low)*(H-top-bottom);
 // one month only: a level line across the chart
 const points=values.length>1?values.map((v,i)=>[x(i),y(v)]):[[left,y(values[0])],[W-right,y(values[0])]];
 const line=points.map(c=>c.map(n=>n.toFixed(1)).join()).join(' '),end=points[points.length-1];
 const step=high-low>30?10:5,grid=[];for(let v=low;v<=high;v+=step)grid.push(v);
 // months along the bottom while the history is short, years after two seasons
 let ticks=months.map((m,i)=>[i,m]);
 if(months.length>24)ticks=ticks.filter(([,m])=>m%12===0).map(([i,m])=>[i,String(m/12)]);
 else{const every=Math.ceil(months.length/6);ticks=ticks.filter(([i])=>(months.length-1-i)%every===0).map(([i,m])=>[i,`${RH_MONTHS[m%12]} ${String(Math.floor(m/12)).slice(2)}`]);}
 const words={up:'Developing',down:'Dropping',same:'No change yet'}[trend];
 return`<div class="progress ${trend}"><p><b>${words}</b> · rating ${values[0]} in ${monthLabel(first)}, ${rating(p)} now</p>
 <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${words}: rating ${values[0]} to ${rating(p)}">
 ${grid.map(v=>`<line class="grid" x1="${left}" x2="${W-right}" y1="${y(v)}" y2="${y(v)}"/><text x="${left-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}
 <polygon class="area" points="${points[0][0]},${H-bottom} ${line} ${end[0]},${H-bottom}"/>
 <polyline class="line" points="${line}"/>
 <circle class="end" cx="${end[0]}" cy="${end[1]}" r="6"/>
 ${ticks.map(([i,t])=>{const at=values.length>1?x(i):W-right;return`<text x="${at}" y="${H-8}" text-anchor="${at>W-50?'end':at<left+20?'start':'middle'}">${t}</text>`;}).join('')}
 </svg></div>`;
}
// green from 70, orange from 50, red below
const grade=v=>v>=70?'good':v>=50?'mid':'low';
// skills drawn as a cobweb: one spoke per skill, 0 in the middle and 100 at the outer ring
function cobweb(list){
 const n=list.length,cx=230,cy=170,R=115;
 const at=(i,r)=>{const t=-Math.PI/2+i*2*Math.PI/n;return[cx+r*Math.cos(t),cy+r*Math.sin(t),Math.cos(t),Math.sin(t)];};
 const ring=r=>list.map((_,i)=>at(i,r(i)).slice(0,2).map(v=>v.toFixed(1)).join()).join(' ');
 return`<svg class="cobweb" viewBox="0 0 460 340" role="img" aria-label="${list.map(([k,v])=>k+' '+v).join(', ')}">
 ${[.2,.4,.6,.8,1].map(f=>`<polygon class="web" points="${ring(()=>R*f)}"/>`).join('')}
 ${list.map((_,i)=>{const[x,y]=at(i,R);return`<line class="web" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;}).join('')}
 <polygon class="shape" points="${ring(i=>R*list[i][1]/100)}"/>
 ${list.map(([,v],i)=>{const[x,y]=at(i,R*v/100);return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5"/>`;}).join('')}
 ${list.map(([k,v],i)=>{const[x,y,c,d]=at(i,R+16),anchor=Math.abs(c)<.3?'middle':c>0?'start':'end',top=y+(d<-.8?-12:d>.8?6:-4);return`<text x="${x.toFixed(1)}" y="${top.toFixed(1)}" text-anchor="${anchor}">${k==='Physical condition'?'Physical':k}<tspan class="${grade(v)}" x="${x.toFixed(1)}" dy="17">${v}</tspan></text>`;}).join('')}
 </svg>`;
}
// day/month/year: the day and month are made up by the game, the year follows the player's age
function birthDate(p,year){
 if(p.born)return`${p.born}/${year}`;
 const h=nameHash(p.name),month=1+(h>>>8)%12,day=1+h%new Date(year,month,0).getDate();
 const two=n=>String(n).padStart(2,'0');
 return`${two(day)}/${two(month)}/${year}`;
}
function picksBlock(p,mine){
 if(!mine)return'';
 const a=p.picks||{of:0,in:0,start:0},share=n=>a.of?Math.round(n/a.of*100)+'%':'–';
 const fact=(k,n)=>`<div><small>${k}</small><b>${share(n)}</b><small>${n} of ${a.of} matches</small></div>`;
 return`<h3>This season</h3><div class="facts">${fact('In the lineup',a.in)}${fact('In the starting five or goal',a.start)}</div>`;
}
let cardTab='overall',cardPop=null; // the small window open over the card
// your players: first team, B team and youth
const reservePlayers=()=>myResIds().flatMap(i=>G.clubs[i].players);
const myPlayers=()=>[...G.squad,...reservePlayers(),...myJuniors()];
const ownPlayer=id=>myPlayers().find(p=>p.id===id);
const teamOf=p=>G.squad.includes(p)?'first':reservePlayers().includes(p)?RES.find(k=>teamList(k).includes(p)):G.clubs[0].youth.includes(p)?'youth':yKindOf(p)||'';
// every team keeps enough players to play
function canLeave(p){
 const team=teamOf(p);if(!team||p.loan)return false;
 if(team==='first')return canSell(p);
 if(isJunior(team))return juniorSpare(p,team);
 const list=teamList(team);
 // the B team has the same minimum as the first team: 15 players and 2 goalkeepers
 return list.filter(q=>!q.gk===!p.gk).length>(p.gk?2:LINES*5);
}
// moving him down from the card: the reason it cannot be done, '-' if he is there already
const sendBlock=(p,to)=>homeTeam(p)===to?'-':teamsBlock(p,[to]);
const SEND=Object.fromEntries(['b','c','d','e'].map(k=>['to'+k,{to:k,label:`Send to ${k.toUpperCase()} team`,text:p=>`${p.name} moves to the ${k.toUpperCase()} team and plays only for it.`}]));
// the junior sides; men choose one after "Send to youth team"
for(const k of['youth','yb','yc'])SEND['j:'+k]={to:k,label:'Send to U19 '+({youth:'A',yb:'B',yc:'C'})[k],text:p=>`${p.name} moves to U19 ${({youth:'A',yb:'B',yc:'C'})[k]} and plays only for it. Youth players are not paid a wage.`};
const sendWhy=(p,to)=>isJunior(to)||isJunior(teamOf(p))?juniorBlock(p,to):sendBlock(p,to);
// the buttons at the bottom of every card; what cannot be done with him is greyed out, with the reason
function cardButtons(p){
 const button=(label,attr,can=true,cls='')=>`<button class="${cls}" ${can?attr:'disabled'}>${label}</button>`;
 const bar=(renew,offers,loan,move,release,notes,send='')=>`<div class="cfoot">${notes.filter(Boolean).map(n=>`<small>${n}</small>`).join('')}<div class="cbtns">${renew}${send}${offers}${loan}${move}${release}</div></div>`;
  const team=teamOf(p);
 if(team&&!p.loan){
  const can=canLeave(p),talks=brokenOff(p.id),youth=isJunior(team);
  const state=[p.noOffers?'Incoming offers are blocked':'',p.saleList?'On the transfer list':'',p.loanList?'On the loan list':''].filter(Boolean).join(' · ');
  const sends=Object.entries(SEND).filter(([,s])=>RES.includes(s.to)?resIndex(s.to)>=0:youth&&juniorSides().includes(s.to)&&s.to!==team).map(([k,s])=>({...s,k,why:sendWhy(p,s.to)}));
  // a man of the senior teams has one button, and picks the side in the window after it
  if(!youth){
   const why=juniorSides().map(k=>juniorBlock(p,k));
   sends.push({k:'pickyouth',label:'Send to youth team',why:why.includes('')?'':why[0]});
  }
  return bar(youth?'':button(p.pre?'Signed elsewhere':talks?'Talks broke off':'Contract renewal',`data-prenew="${p.id}"`,!talks&&!p.pre),button('Offers','data-pop="offers"'),
   button('Loan','data-pop="loan"',can),button('Transfer','data-pop="transfer"',can),button('Release','data-pop="release"',can,'release'),
   [state,youth?'Youth players have no contract to renew.':'',can?'':`You can't loan, sell or release him: the team would not have enough ${p.gk?'goalkeepers':'players'}.`,
    ...sends.filter(s=>s.why&&s.why!=='-').map(s=>`<span>${s.label}:</span> <span>${s.why}</span>`)],
   sends.filter(s=>s.why!=='-').map(s=>button(s.label,`data-pop="${s.k}"`,!s.why)).join(''));
 }
 const none=[button('Contract renewal','',false),button('Offers','',false)],release=button('Release','',false,'release');
 if(p.loan)return bar(...none,button('Loan','',false),button('Transfer','',false),release,[`On loan from ${p.loan.from} until the end of the season, so there is nothing to sign or sell.`]);
 const s=signing(p),o=preTarget(p)&&preOffer(p.id),no=o&&preBlocked(o);
 const early=o?button(no?'Pre-contract: '+no:'Pre-contract',`data-pretalk="${p.id}"`,!no):'';
 return bar(...none,button('Loan',s.youth?'':'data-sign="loan"',!s.noLoan),button('Transfer',s.youth?'data-pop="sign"':'data-sign="sale"',!s.noSale),release,
  [s.noSale&&s.noLoan?s.noSale:'Not your player: Transfer and Loan open talks to sign him.',!s.noSale&&s.noLoan?s.noLoan:'',s.noSale&&!s.noLoan?s.noSale:'',o?'His contract is ending: a pre-contract brings him for next season without a fee.':''],early);
}
// how a player who is not yours can be signed
function signing(p){
 const out=(G.loanedOut||[]).some(l=>l.p===p);
 if(out)return{noSale:'He is out on loan until the end of the season.',noLoan:'He is out on loan.'};
 const young=G.clubs.findIndex((c,i)=>i&&(c.youth||[]).includes(p));
 if(young>0){
  const why=turnedDown(p)?'The offer was refused. Try again next season.':G.clubs[0].youth.length>=YOUTH_MAX?'Your youth team is full.':value(p)>budget().transfer?`You need ${eur(value(p))} for the fee.`:'';
  return{youth:young,noSale:why,noLoan:'Youth players are not loaned.'};
 }
 const listed=offers().find(o=>o.p===p),club=G.clubs.findIndex((c,i)=>i&&(c.players||[]).includes(p)),entry=(G.listed||[]).find(l=>l.id===p.id);
 const common=tooHigh(club)?'He is not interested: his league is too far above yours.':G.squad.length>=MAX?'Your squad is full.':brokenOff(p.id)?'Talks broke off. Try again after the next match.':'';
 if(!listed&&club<0)return{noSale:'He cannot be signed.',noLoan:'He cannot be loaned.'};
 // a man his club has not put up itself (or only a scout has found) can be asked for either way
 const free=listed?.type==='free',open=!entry||entry.asked||entry.scouted,lent=!!entry&&!open&&(entry.loan||entry.lent)&&!entry.refused;
 return{club,
  lent,noSale:common||(entry?.refused?(entry.refused==='club'?'His club has refused to sell him.':'He has refused a transfer.'):''),
  noLoan:common||(free?'He has no club to loan him from.':loans()>=MAX_LOANS?'Your loan limit is reached.':!open?(lent||entry.refused?'':'His club only wants to sell him.'):p.age>23?'His club will not loan him out.':'')};
}
// opens the talks; a player his club has not listed costs more
function signFromCard(kind){
 const p=cardPlayer();if(!p)return;
 const s=signing(p);if(kind==='loan'?s.noLoan:s.noSale)return;
 let entry=(G.listed||[]).find(l=>l.id===p.id);
 if(s.club>0){
  if(!entry){entry={id:p.id,club:s.club,scouted:true,asked:true};G.listed.push(entry);}
  if(entry.asked||entry.scouted)entry.loan=kind==='loan';
  else setDealKind(entry,kind);
 }
 teamShown=squadShown=null;startTalks(p.id);
}
const cardPlayer=()=>[...myPlayers(),...G.market,...G.clubs.slice(1).flatMap(c=>[...(c.players||[]),...(c.youth||[])])].find(p=>p.id===card);
const salePrice=p=>Math.round(value(p)*.8);
// ---- two players side by side ----
let cmp={from:'first',club:0,id:0};
const otherClubs=()=>G.clubs.map((c,i)=>({c,i})).filter(({c,i})=>i&&!myResIds().includes(i)&&!c.gone&&c.players?.length);
function cmpList(){
 if(cmp.from==='first')return G.squad;
 if(RES.includes(cmp.from))return teamList(cmp.from);
 if(cmp.from==='youth')return G.clubs[0].youth;
 return G.clubs[cmp.club]?.players||[];
}
const teamName=p=>{const t=teamOf(p);if(t)return t==='youth'||isYSide(t)?`${G.clubs[0].name} youth`:G.clubs[t==='first'?0:resIndex(t)].name;
 const c=G.clubs.find((c,i)=>i&&(c.players?.includes(p)||c.youth?.includes(p)));return c?c.name+(c.youth?.includes(p)?' youth':''):'Free agent';};
const teamBadge=p=>{const n=teamName(p);return n==='Free agent'?n:`${crest(n.replace(/ youth$/,''),16)}${n}`;};
// the card's own player in yellow, the one he is measured against in blue
function webOfTwo(names,a,b){
 const n=names.length,cx=230,cy=170,R=115;
 const at=(i,r)=>{const t=-Math.PI/2+i*2*Math.PI/n;return[cx+r*Math.cos(t),cy+r*Math.sin(t),Math.cos(t),Math.sin(t)];};
 const ring=r=>names.map((_,i)=>at(i,r(i)).slice(0,2).map(v=>v.toFixed(1)).join()).join(' ');
 return`<svg class="cobweb two" viewBox="0 0 460 340" role="img" aria-label="${names.map((k,i)=>`${k} ${a[i]} against ${b[i]}`).join(', ')}">
 ${[.2,.4,.6,.8,1].map(f=>`<polygon class="web" points="${ring(()=>R*f)}"/>`).join('')}
 ${names.map((_,i)=>{const[x,y]=at(i,R);return`<line class="web" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;}).join('')}
 <polygon class="shape" points="${ring(i=>R*a[i]/100)}"/><polygon class="shape them" points="${ring(i=>R*b[i]/100)}"/>
 ${names.map((k,i)=>{const[x,y,c,d]=at(i,R+16),anchor=Math.abs(c)<.3?'middle':c>0?'start':'end',top=y+(d<-.8?-12:d>.8?6:-4);return`<text x="${x.toFixed(1)}" y="${top.toFixed(1)}" text-anchor="${anchor}">${k==='Physical condition'?'Physical':k}<tspan class="me" x="${x.toFixed(1)}" dy="17">${a[i]}</tspan><tspan> · </tspan><tspan class="them">${b[i]}</tspan></text>`;}).join('')}
 </svg>`;
}
function compareBody(p){
 const q=cmp.id?cmpList().find(q=>q.id===cmp.id&&q!==p):null;
 if(!q){
  const tabs=[['first','Squad'],...RES.map(k=>[k,resName(k)]),['youth','Youth team'],['other','Another team']].filter(([k])=>!RES.includes(k)||resIndex(k)>=0);
  const list=[...cmpList()].filter(q=>q!==p).sort((a,b)=>(!!b.gk===!!p.gk)-(!!a.gk===!!p.gk)||rating(b)-rating(a));
  const clubs=cmp.from==='other'?`<label class="cmpclub">Team<span>${G.clubs[cmp.club]?crest(G.clubs[cmp.club].name,30):''}<select data-cmpclub="1">${DIVS.map(d=>{const l=otherClubs().filter(o=>o.c.div===d.id);return l.length?`<optgroup label="${d.name}">${l.map(o=>`<option value="${o.i}" ${o.i===cmp.club?'selected':''}>${o.c.name}</option>`).join('')}</optgroup>`:'';}).join('')}</select></span></label>`:'';
  return`<div class="cmptabs">${tabs.map(([k,t])=>`<button data-cmpfrom="${k}" class="${cmp.from===k?'on':''}" aria-pressed="${cmp.from===k}">${t}</button>`).join('')}</div>${clubs}
  <div class="cmplist">${list.map(q=>`<button data-cmpwith="${q.id}"><span>${q.pos}</span><b>${q.name}</b><span>${q.age} y</span><span class="${grade(rating(q))}">${rating(q)}</span></button>`).join('')||'<small>No players there.</small>'}</div>`;
 }
 const cp=careerList(p).total,cq=careerList(q).total;
 // the better figure of each pair is marked; lower is better only for penalty minutes
 const row=(label,a,b,x=a,y=b,low=false)=>{const win=x===y?0:(x>y)!==low?1:2;return`<tr><td class="${win===1?'best':''}">${a}</td><th>${label}</th><td class="${win===2?'best':''}">${b}</td></tr>`;};
 const keys=!!p.gk===!!q.gk?(p.gk?['gkp',...GK_SKILLS,'cnf']:[...SKILLS,...(p.pos==='C'&&q.pos==='C'?['fac']:[]),'cnf']):[...SKILLS.filter(k=>GK_SKILLS.includes(k)),'cnf'],label=k=>k==='gkp'?'Goalkeeping':k==='fac'?'Faceoff':k==='cnf'?'Confidence':NAMES[k];
 const val=(x,k)=>k==='fac'?faceoffSkill(x):k==='cnf'?confidenceOf(x):x[k];
 return`<table class="cmp"><tr class="who">${[p,null,q].map(x=>x?`<td>${face(x,44)}<b>${x.name}</b><small>${teamBadge(x)}</small></td>`:'<th></th>').join('')}</tr>
 ${row('Rating',rating(p),rating(q))}${row('Potential',potText(p),potText(q),potRange(p)[0]+potRange(p)[1],potRange(q)[0]+potRange(q)[1])}${row('Age',p.age,q.age,0,0)}${row('Position',p.pos,q.pos,0,0)}${row('Value',eur(value(p)),eur(value(q)),value(p),value(q))}${row('Wage per month',eur(wage(p)),eur(wage(q)),0,0)}${row('Fitness',p.fit??100,q.fit??100)}
 ${row('Matches',cp.z,cq.z)}${row('Goals',cp.g,cq.g)}${row('Assists',cp.a,cq.a)}${row('Points',cp.g+cp.a,cq.g+cq.a)}${row('Penalty minutes',cp.tm,cq.tm,cp.tm,cq.tm,true)}</table>
 ${webOfTwo(keys.map(label),keys.map(k=>val(p,k)),keys.map(k=>val(q,k)))}
 <table class="cmp">${keys.map(k=>row(label(k),val(p,k),val(q,k))).join('')}</table>
 ${!!p.gk===!!q.gk?'':'<small>A goalkeeper and an outfield player: only the skills both have are compared.</small>'}
 <button data-cmpwith="0">Compare with somebody else</button>`;
}
function cardWindow(p){
 if(!cardPop)return'';
 if(cardPop==='compare')return`<div class="shade sub"><div class="player pop wide" role="dialog" aria-label="Compare ${p.name}"><div class="phead"><h2>Compare ${p.name}</h2><button data-pop="" aria-label="Close">✕</button></div>${compareBody(p)}</div></div>`;
 if(cardPop==='teams'){
  if(!homeTeam(p))return'';
  // with more than four teams only one, two or all of them can be chosen: the list would be endless
  const have=TEAMS_ALL.filter(k=>!RES.includes(k)||resIndex(k)>=0).length;
  const now=teamsOf(p).join(),choices=TEAM_CHOICES.filter(t=>t.every(k=>!RES.includes(k)||resIndex(k)>=0)&&(have<5||t.length<3||t.length===have||t.join()===now)).filter(t=>t.join()===now||!teamsBlock(p,t)).map(t=>{const on=t.join()===now;return`<button class="flag ${on?'on':''}" data-teams="${t.join()}" aria-pressed="${on}"><b>${t.length===have&&have>3?'All teams':TEAM_TITLES[t.join()]}</b></button>`;}).join('');
  return`<div class="shade sub"><div class="player pop" role="dialog" aria-label="Where ${p.name} can play"><div class="phead"><h2>Where can he play?</h2><button data-pop="" aria-label="Close">✕</button></div><small>He takes a place in his own team’s squad only; the other teams you tick can field him too. He changes squads only if you leave his own team out.</small>${choices}</div></div>`;
 }
 const team=teamOf(p);
 let title,body;
 if(cardPop==='offers'){
  if(!team)return'';
  const flag=(k,label,note)=>`<button class="flag ${p[k]?'on':''}" data-flag="${k}" aria-pressed="${!!p[k]}"><b>${label}<i>${p[k]?'On':'Off'}</i></b><small>${note}</small></button>`;
  title=`Offers for ${p.name}`;
  body=flag('noOffers','Block incoming offers','No club sends an offer for him. Takes him off both lists.')+flag('loanList','Loan list','Clubs are invited to ask for him on loan. Offers arrive in Messages after matches.')+flag('saleList','Transfer list','Clubs are invited to buy him. Offers arrive in Messages after matches.')+offerList(p)+'<button data-pop="">Done</button>';
 }else if(cardPop.startsWith('offer:')){
  const m=offersFor(p).find(m=>m.id===+cardPop.slice(6));if(!m||!canLeave(p))return'';
  const loan=m.offer.kind==='loan';
  title=`Accept the offer from ${m.from}?`;
  body=`<p>${loan?`${p.name} joins ${m.from} on loan until the end of the season. You pay no wage for him while he is away.`:`${p.name} is sold to ${m.from} for ${eur(m.offer.price)}.`} He takes a day or two to decide and may turn it down.</p><div class="pacts"><button data-pop="offers">Cancel</button><button class="go" data-cardact="${cardPop}">Accept</button></div>`;
 }else if(cardPop==='pickyouth'){
  if(!team||isJunior(team))return'';
  title=`Which youth team for ${p.name}?`;
  body=juniorSides().map(k=>{const why=juniorBlock(p,k);return`<button class="flag" data-cardact="j:${k}" ${why?'disabled':''}><b>${juniorName(k)}</b><small>${why||`<span>Team rating</span>: <b class="grade">${Math.round(youthStrength(juniorClub(k)))}</b> · <span>${teamList(k).length} players</span>`}</small></button>`;}).join('')+'<small>Youth players are not paid a wage.</small><button data-pop="">Cancel</button>';
 }else if(SEND[cardPop]){
  const s=SEND[cardPop];if(!team||sendWhy(p,s.to))return'';
  title=`${s.label}?`;
  body=`<p>${s.text(p)}</p><div class="pacts"><button data-pop="">Cancel</button><button class="go" data-cardact="${cardPop}">${s.label}</button></div>`;
 }else{
  if(cardPop==='sign'?team:!canLeave(p))return'';
  const[ask,text,yes]={loan:['Loan out',`${p.name} joins another club until the end of the season. You pay no wage for him while he is away.`,'Loan him out'],
   transfer:['Transfer',`${p.name} is sold at once for ${eur(salePrice(p))}. For offers from other clubs, put him on the transfer list instead.`,`Sell for ${eur(salePrice(p))}`],
   release:['Release',`${p.name} leaves the club for good and you get no fee. This cannot be undone.`,'Release player'],
   sign:['Sign',`${p.name} joins your youth team for a fee of ${eur(value(p))}, if he and his club agree.`,`Offer ${eur(value(p))}`]}[cardPop];
  title=`${ask} ${p.name}?`;
  body=`<p>${text}</p>${cardPop==='sign'?youthInterestBox(p,signing(p).youth):''}<div class="pacts"><button data-pop="">Cancel</button><button class="${cardPop==='release'?'release':'go'}" data-cardact="${cardPop}">${yes}</button></div>`;
 }
 return`<div class="shade sub"><div class="player pop" role="dialog" aria-label="${title}"><div class="phead"><h2>${title}</h2><button data-pop="" aria-label="Close">✕</button></div>${body}</div></div>`;
}
function offerList(p){
 const list=offersFor(p),can=canLeave(p);
 const row=m=>{const left=m.offer.until-G.day;
  return`<div class="bid"><div><b>${crest(m.from,18)}${m.from}</b><small>${m.offer.kind==='loan'?'Loan until the end of the season':`Transfer for ${eur(m.offer.price)}`} · open for ${left} more match${left===1?'':'es'}</small></div><button class="go" data-pop="offer:${m.id}" ${can&&!thinking(p)?'':'disabled'}>Accept</button><button data-decline="${m.id}">Decline</button></div>`;};
 return`<h3>Active offers</h3>${thinking(p)?'<small>You agreed to a move. He is thinking it over; the answer comes to Messages.</small>':''}${list.length?list.map(row).join('')+(can?'':'<small>You cannot let him go: the team would be left too small.</small>'):'<small>No offers for him right now.</small>'}`;
}
function setFlag(p,key){
 p[key]=!p[key];
 if(key==='noOffers'&&p.noOffers){p.loanList=p.saleList=false;for(const m of G.messages||[])if(m.offer&&m.offer.pid===p.id&&m.offer.state==='open')m.offer.state='declined';}
 else if(p[key])p.noOffers=false;
}
function cardAction(kind){
 const p=cardPlayer();if(!p)return;
 cardPop=null;
 if(kind.startsWith('offer:')){
  const m=offersFor(p).find(m=>m.id===+kind.slice(6));if(!m||!canLeave(p))return;
  answerOffer(m.id,true);card=null;return;
 }
 if(SEND[kind]){
  const{to}=SEND[kind];if(sendWhy(p,to))return;
  if(isJunior(to)||isJunior(teamOf(p)))moveJunior(p,to);else setTeams(p,[to]);
  // a new contract under discussion does not follow him to the juniors
  if(isJunior(to)&&bidFor(p.id)?.kind==='renew')dropBid(bidFor(p.id));
  save();return;
 }
 if(kind==='sign'){
  const{youth,noSale}=signing(p);if(youth&&!noSale)signYouth(p,youth);
  return;
 }
 if(!canLeave(p))return;
 if(kind==='release'){leaveSquad(p);send('transfer','Club secretary',`${p.name} released`,`${tagName(p)} has left the club.`);}
 else if(kind==='transfer'){const price=salePrice(p);sellPlayer(p,price);send('transfer','Club secretary',`${p.name} sold`,`${tagName(p)} has left the club for ${eur(price)}.`);}
 else return askLoan(p);
 card=null;
}
const CARD_TABS=[['overall','Overall'],['progress','Progress'],['career','Career']];
function contractText(p,listed){
 if(myJuniors().includes(p))return'Youth player, no contract';
 if(listed&&listed.club===null||(G.market||[]).includes(p))return'No contract';
 const end=contractEnd(p),left=end-seasonYear(),ours=preSigned().some(x=>x.id===p.id);
 if(ours)return`Until ${end} <small>joins us next season</small>`;
 if(p.pre)return`Until ${end} <small>then ${p.pre}</small>`;
 return`Until ${end} <small>${left<=0?'ends after this season':left+(left===1?' season':' seasons')+' after this one'}</small>`;
}
function playerCard(p){
 const b=profile(p),born=FIRST_YEAR+G.season-1-p.age,mine=G.squad.includes(p),listed=offers().find(o=>o.p===p),market=!!listed,other=G.clubs.find((c,i)=>i&&c.players.includes(p));
 const fact=(k,v)=>`<div><small>${k}</small><b>${v}</b></div>`;
 const post=p.gk?'Goalkeeper':`${forward(p)?'Forward':'Defender'}${p.real?'':` (${POSNAME[p.pos].toLowerCase()})`}`;
 // the game does not know where and when real people were born: made up, and marked so
 const made=p.real?' (game)':'';
 // facts typed into the team editor are shown for anyone
 const shown=(k,title,v)=>!p.real||p.set?.includes(k)?fact(title,v):'';
 // the skills web on the left, everything else beside it
 const overall=()=>`<div class="covr"><div class="cleft">${cobweb([...(p.gk?[['Goalkeeping',p.gkp]]:[]),...(p.gk?GK_SKILLS:SKILLS).map(k=>[NAMES[k],p[k]]),...(p.pos==='C'&&!p.gk?[['Faceoff',faceoffSkill(p)]]:[]),['Confidence',confidenceOf(p)]])}${homeTeam(p)?`<button class="cmpbtn" data-pop="teams">Teams · <span>${TEAM_TITLES[teamsOf(p).join()]}</span></button>`:''}</div>
 <div class="cright"><button class="cmpbtn" data-pop="compare">⇄ Compare with another player</button><div class="facts">${fact('Contract',contractText(p,listed))}${fact('Player value',eur(value(p)))}${fact('Health',healthText(p))}${market?fact(listed.type==='loan'?'Wage if loaned (100%)':'Wage per month',eur(offerWage(listed))):''}${fact('Place of birth'+made,b.city)}${fact('Date of birth'+made,`${birthDate(p,born)} (${p.age})`)}</div>
 <div class="facts">${fact('Post',post)}${fact('Fitness',`<span class="${grade(p.fit)}">${p.fit}</span>`)}${fact('Category',p.age<=19?'Juniors':p.age>=35?'Veterans':'Men')}${(p.gk?'':shown('hand','Stick handling',HAND[p.hand]))+shown('h','Height',b.h+' cm')+shown('w','Weight',b.w+' kg')+shown('nat','Nationality',p.nat||'Czech')+shown('since','Member since',born+b.joined)}</div>
 ${p.renamed?'<small>You renamed this player. Ratings, skills and results are game values.</small>':''}
 ${picksBlock(p,mine)}
 ${photoControls(p)}</div></div>`;
 return`<div class="shade" data-close="1"><div class="player profile" role="dialog" aria-label="${p.name}">
 <div class="phead">${face(p,72)}<span class="jersey">${p.num?'#'+p.num:'–'}</span><div class="pname"><h2>${p.name}</h2><small>${mine?G.clubs[0].name:market?(listed.club===null?'Free for transfer':`${G.clubs[listed.club].name} · for ${listed.type}`):other?other.name:'Youth team'}</small></div>
 <div class="prate"><div><small>Rating</small><b class="${grade(rating(p))}">${rating(p)}</b></div><div><small>Potential</small><b class="${grade(Math.max(p.pot,rating(p)))}">${potText(p)}</b></div></div><button data-close="1" aria-label="Close">✕</button></div>
 <div class="ctabs">${CARD_TABS.map(([k,t])=>`<button data-cardtab="${k}" class="${cardTab===k?'on':''}" aria-pressed="${cardTab===k}">${t}</button>`).join('')}</div>
 ${cardTab==='progress'?progressChart(p):cardTab==='career'?careerTable(p):overall()}
 ${cardButtons(p)}</div></div>${cardWindow(p)}`;
}
