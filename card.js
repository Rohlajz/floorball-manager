// the player card, laid out like a federation profile: facts first, then the career season by season
const FIRST_YEAR=2026;
const seasonName=s=>`${FIRST_YEAR+s-1}/${FIRST_YEAR+s}`;
const between=(a,b)=>a+rnd(b-a+1);
const forward=p=>['C','LW','RW'].includes(p.pos);
function profile(p){
 if(!p.body){
  const h=between(p.gk?178:170,p.gk?196:192),towns=[...new Set(Object.values(TEAMS).map(t=>t.town).filter(Boolean))];
  p.body={h,w:h-between(100,112),city:towns[rnd(towns.length)],joined:between(6,11)};
 }
 return p.body;
}
// seasons before the career began are made up once, to fit the player's age and level
function history(p){
 if(p.real)return[];
 if(p.history)return p.history;
 const clubs=G.clubs.filter((c,i)=>i&&divOf(c.div).tier===myDiv().tier),comp=myDiv().name;
 p.history=[];
 for(let back=Math.min(4,p.age-17);back>0;back--){
  const z=between(12,22),club=clubs[rnd(clubs.length)].name,form=Math.max(.15,(rating(p)-30-back*2)/30);
  const row={season:G.season-back,comp,phase:'Regular season',team:club,z};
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
function careerTable(p){
 const rows=[...history(p),...(p.log||[])],gk=p.gk;
 if(!rows.length)return`<small>${p.real?'No matches in this career yet.':'No senior matches yet.'}</small>`;
 const heads=gk?[['GP','Matches'],['GS','Matches started'],['MIN','Minutes'],['GA','Goals against'],['GAA','Goals against per 60 minutes']]:[['GP','Matches'],['G','Goals'],['A','Assists'],['PTS','Points'],['PIM','Penalty minutes']];
 const cells=r=>(gk?[r.z,r.zch,r.min,r.bo,r.min?(r.bo*60/r.min).toFixed(2):'–']:[r.z,r.b,r.a,r.b+r.a,r.tm]).map(v=>`<td>${v}</td>`).join('');
 const total=list=>list.reduce((s,r)=>{for(const k of['z','zch','min','bo','b','a','tm'])s[k]=(s[k]||0)+(r[k]||0);return s;},{});
 const seasons=[...new Set(rows.map(r=>r.season))].sort((a,b)=>b-a);
 return`<div class="scroll"><table class="career"><tr><th>Season / competition</th><th>Phase</th><th>Team</th>${heads.map(([h,t])=>`<th title="${t}">${h}</th>`).join('')}</tr>${seasons.map(s=>{
  const list=rows.filter(r=>r.season===s);
  return`<tr class="season"><td colspan="3">${seasonName(s)}</td>${cells(total(list))}</tr>`+list.map(r=>`<tr><td>${r.comp}</td><td>${r.phase}</td><td>${r.team}</td>${cells(r)}</tr>`).join('');
 }).join('')}</table></div>`;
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
 const h=nameHash(p.name),month=1+(h>>>8)%12,day=1+h%new Date(year,month,0).getDate();
 const two=n=>String(n).padStart(2,'0');
 return`${two(day)}/${two(month)}/${year}`;
}
function playerCard(p){
 const b=profile(p),born=FIRST_YEAR+G.season-1-p.age,mine=G.squad.includes(p),listed=offers().find(o=>o.p===p),market=!!listed,other=G.clubs.find((c,i)=>i&&c.players.includes(p));
 const fact=(k,v)=>`<div><small>${k}</small><b>${v}</b></div>`;
 const stat=(label,v)=>`<div class="stat"><span>${label}</span><b>${v}</b></div>`;
 const post=p.gk?'Goalkeeper':`${forward(p)?'Forward':'Defender'} (${POSNAME[p.pos].toLowerCase()})`;
 return`<div class="shade" data-close="1"><div class="player profile" role="dialog" aria-label="${p.name}">
 <div class="phead">${face(p,72)}<span class="jersey">${p.num?'#'+p.num:'–'}</span><div><h2>${p.name}</h2><small>${mine?G.clubs[0].name:market?(listed.club===null?'Free for transfer':`${G.clubs[listed.club].name} · for ${listed.type}`):other?other.name:'Youth team'}</small></div><button data-close="1" aria-label="Close">✕</button></div>
 ${photoControls(p)}
 <div class="facts">${fact('Category',p.age<=19?'Juniors':p.age>=35?'Veterans':'Men')}${p.real?fact('Age',p.age)+fact('Birth date (game)',birthDate(p,born)):fact('Birth date',`${birthDate(p,born)} (${p.age})`)}${fact('Post',p.real?(p.gk?'Goalkeeper':forward(p)?'Forward':'Defender'):post)}${p.real?'':(p.gk?'':fact('Stick handling',HAND[p.hand]))+fact('Height',b.h+' cm')+fact('Weight',b.w+' kg')+fact('City',b.city)+fact('Nationality','Czech')+fact('Member since',born+b.joined)}</div>
 ${p.renamed?'<small>You renamed this player. Ratings, skills and results are game values.</small>':''}
 <h3>Career</h3>${careerTable(p)}
 <h3>Game attributes</h3>
 <p>Rating <b class="${grade(rating(p))}">${rating(p)}</b> · Potential <b class="${grade(Math.max(p.pot,rating(p)))}">${potText(p)}</b><br>${market?`Wage ${eur(wage(p))} per month · `:''}Value ${eur(value(p))}</p>
 ${stat('Fitness',`<span class="${grade(p.fit)}">${p.fit}</span>`)}
 ${cobweb([...(p.gk?[['Goalkeeping',p.gkp]]:[]),...(p.gk?GK_SKILLS:SKILLS).map(k=>[NAMES[k],p[k]])])}</div></div>`;
}
