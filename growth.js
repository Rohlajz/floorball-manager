// ---- the Progress tab of the player card: how he has grown, and how much he should grow this season ----
// the rating before it is rounded
const exactRating=p=>p.gk?p.gkp*.7+GK_SKILLS.reduce((s,k)=>s+p[k],0)*.1:SKILLS.reduce((s,k)=>s+p[k],0)/SKILLS.length;
// Your own players are followed to the day: p.rx is {s: season, l: [[day, rating in tenths], ...]} with an entry
// for every change. Everybody has p.rh, the whole numbers month by month (see trackRatings).
const dayNo=t=>Math.round(t/DAY);
function trackOwn(){
 if(!G?.date)return;
 const d=dayNo(today());
 for(const p of myPlayers()){
  p.kn??=d;
  const v=Math.round(exactRating(p)*10);
  if(p.rx?.s!==G.season){p.rx={s:G.season,l:[[d,v]]};continue;}
  const l=p.rx.l,last=l.at(-1);if(last[1]===v)continue;
  if(last[0]===d&&l.length>1)last[1]=v;else l.push([d,v]);
 }
}
// ---- what is still to come this season ----
// one step of develop() is two skills up by a point
const stepOf=p=>p.gk?2*(.6*.7+.4*.1):2/SKILLS.length,pointOf=p=>p.gk?.1:1/SKILLS.length;
const learnsAt=age=>age<=21?.25:age<=25?.15:.05;
// The same chances the game uses day by day, added up: every training day and match until the end of June, and the
// change over the summer. Returns the events in order as [day, rating points] and the sums by where they come from
function growthAhead(p){
 const t=teamOf(p),list=[],by={training:0,matches:0,summer:0},end=seasonEndDay(),now=exactRating(p),step=stepOf(p);
 const add=(date,gain,from)=>{if(gain){list.push([date,gain]);by[from]+=gain;}};
 // the league days of the first team still to come: the youth and reserve teams learn on them too
 // (before the play-offs are drawn: five of their matches, where a club from your place in the table usually plays on)
 const tier=myDiv().tier,plays=tier<4||tier===4&&table().indexOf(G.clubs[0])<6,s=!G.po?[...leagueDates().slice(G.round),...(plays?[0,1,2,3,4].map(n=>playoffDate(n)):[])]:[],own=G.po&&mySeries()?seriesGames().filter(m=>m.sure).map(m=>m.date):[],league=[...s,...own].filter(d=>d>=today()),cup=cupMine();
 let steps=0;const learn=(date,chance,from)=>{steps+=chance;add(date,chance*step,from);};
 if(t){
  const main=t==='first',group=main?'main':isJunior(t)?'youth':t,back=p.out?.back||0,hall=.875+G.fac.training*.125,busy=new Set(main?[...league,cup?.date]:sideMatches(t).map(m=>m.date));
  const help=learnsAt(p.age)*hall*(1+staffPower(TRAIN_COACH[group])*.08+(p.gk?staffPower(TRAIN_GKCOACH[group])*.1:0))*SESSION_LEARN;
  if(!G.po?.done)for(let d=Math.max(today()+DAY,Date.UTC(seasonStartYear(),7,10));d<=end;d+=DAY)if(d>=back&&!busy.has(d))learn(d,help*SESSIONS[sessionKey(d,group)].develop,'training');
  const older=p.age<=30,points=(date,chance)=>{if(older)add(date,chance*pointOf(p),'matches');};
  if(main){
   // how often he plays: his share so far, or his place in the lineup when the season has hardly begun
   const a=p.picks||{of:0,in:0},slot=G.lineup.indexOf(p.id),share=a.of>=4?a.in/a.of:slot>=0?.9:.1;
   for(const d of[...league,...(cup?[cup.date]:[])])if(d>=back){learn(d,learnChance(p)*MATCH_LEARN*share,'matches');points(d,share*((G.fac.gym+G.fac.analysis-2)*.015+(staffPower('fitness')+staffPower('analyst'))*.01));}
  }else if(isJunior(t)){
   const chance=(.3+G.fac.academy*.07)*(1+staffPower('youth')*.07+staffPower('yassist')*.04)*.3*(t==='youth'&&p.gk?1+staffPower('ygk')*.1:1)*usedShare(p,t);
   for(const d of league){learn(d,chance,'matches');if(t==='youth')points(d,(staffPower('yfit')+staffPower('yanalyst'))*.01);}
  }else{
   const chance=learnsAt(p.age)*(staffPower(t+'coach')*.1+staffPower(t+'assist')*.15+(p.gk?staffPower(t+'gk')*.2:0))*usedShare(p,t);
   for(const d of league){learn(d,chance,'matches');points(d,(staffPower(t+'fit')+staffPower(t+'analyst'))*.01);}
  }
  // from thirty on he loses a little every summer
  if(main&&p.age>=30)add(end,-1.5,'summer');
 }else{
  // other clubs: their men train over the summer, their juniors learn all season
  const i=G.clubs.findIndex((c,i)=>i&&((c.players||[]).includes(p)||(c.youth||[]).includes(p)));
  if(i>0&&G.clubs[i].players?.includes(p)){const n=grows({age:p.age+1});steps+=n*.2;add(end,n*step-(p.age>=30?1:0),'summer');}
  else if(i>0)for(const d of league)learn(d,.105,'matches');
 }
 // nobody grows past his potential, which is known only roughly
 const[low,high]=potRange(p),room=Math.max(0,(low+high)/2+.4-now),up=list.reduce((n,e)=>n+Math.max(0,e[1]),0),fit=up>room?room/up:1;
 if(fit<1){for(const e of list)if(e[1]>0)e[1]*=fit;for(const k in by)if(by[k]>0)by[k]*=fit;}
 list.sort((a,b)=>a[0]-b[0]);
 const total=list.reduce((n,e)=>n+e[1],0),sway=step*Math.sqrt(steps*fit);
 return{list,by,total,low:total-sway,high:Math.min(Math.max(total,high+.4-now),total+sway),sway};
}
// ---- the past ----
// every change known, oldest first: [time, rating]. By the day for your own players this season, by the month before
function growthPast(p){
 const fine=p.rx?.s===G.season?p.rx.l.map(([d,v])=>[d*DAY,v/10]):[],from=fine[0]?.[0]??Infinity,out=[];
 for(const[m,r]of p.rh||[]){
  // a month's number is the one it ended with
  const at=Math.min(today(),Date.UTC(Math.floor(m/12),m%12+1,1)-DAY);
  if(at<from)out.push([at,r]);
 }
 // the first month known held from its first day
 if(out.length){const m=p.rh[0][0];out[0][0]=Math.min(out[0][0],Date.UTC(Math.floor(m/12),m%12,1));}
 out.push(...fine);
 if(!out.length)out.push([today(),exactRating(p)]);
 return out;
}
// A smooth line through the points [x, y], without corners. It never swings beyond the points: the slope at each
// one is the gentler of the slopes on its two sides, and level where the line turns or stays flat.
function smoothPath(points,f){
 // (two points on the same day: the later one counts)
 const pts=points.filter((p,i)=>i===points.length-1||points[i+1][0]-p[0]>.01),n=pts.length;
 if(n<2)return n?`M${f(pts[0][0])} ${f(pts[0][1])}`:'';
 const dx=[],m=[],t=[];
 for(let i=0;i<n-1;i++){dx.push(pts[i+1][0]-pts[i][0]);m.push((pts[i+1][1]-pts[i][1])/dx[i]);}
 t[0]=m[0];t[n-1]=m[n-2];
 for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:3*(dx[i-1]+dx[i])/((2*dx[i]+dx[i-1])/m[i-1]+(dx[i]+2*dx[i-1])/m[i]);
 let d=`M${f(pts[0][0])} ${f(pts[0][1])}`;
 for(let i=0;i<n-1;i++){const h=dx[i]/3;d+=`C${f(pts[i][0]+h)} ${f(pts[i][1]+t[i]*h)} ${f(pts[i+1][0]-h)} ${f(pts[i+1][1]-t[i+1]*h)} ${f(pts[i+1][0])} ${f(pts[i+1][1])}`;}
 return d;
}
const ratingAt=(past,t)=>{let v=past[0][1];for(const[at,r]of past)if(at<=t)v=r;else break;return v;};
const oneDigit=v=>(Math.round(v*10)/10).toFixed(1),gainText=v=>(Math.round(v*10)>0?'+':Math.round(v*10)<0?'−':'±')+Math.abs(Math.round(v*10)/10).toFixed(1);
let growthView='season';
function progressChart(p){
 const past=growthPast(p),ahead=growthAhead(p),own=p.rx?.s===G.season,now=own?exactRating(p):rating(p),opening=Date.UTC(seasonStartYear(),G.season===1?7:6,1),end=seasonEndDay(),t=Math.min(today(),end);
 // since the season began, or since he was first seen in it
 const begun=Math.max(opening,Math.min(past[0][0],t)),base=ratingAt(past,begun),soFar=own&&Number.isInteger(base)&&past.some(([,v])=>!Number.isInteger(v))&&past[0][0]<(p.rx.l[0][0]*DAY)?rating(p)-base:now-base;
 const older=past[0][0]<opening-20*DAY,all=growthView==='all'&&older,from=all?past[0][0]:opening,last=now+ahead.total;
 // the columns under the graph: months of the season, or whole seasons
 const columns=[];
 if(all)for(let y=new Date(from).getUTCFullYear()-(new Date(from).getUTCMonth()<6?1:0);Date.UTC(y,6,1)<end;y++)columns.push({a:Math.max(from,Date.UTC(y,6,1)),b:Date.UTC(y+1,5,30),name:`${String(y).slice(2)}/${String(y+1).slice(2)}`});
 else for(let m=new Date(opening).getUTCMonth(),y=seasonStartYear();Date.UTC(y,m,1)<=end;m++)columns.push({a:Date.UTC(y,m,1),b:Date.UTC(y,m+1,1)-DAY,name:RH_MONTHS[m%12]});
 // the value expected on a later day
 const later=d=>now+ahead.list.reduce((n,e)=>e[0]<=d?n+e[1]:n,0),share=d=>ahead.total&&ahead.list.length?ahead.list.reduce((n,e)=>e[0]<=d?n+Math.abs(e[1]):n,0)/ahead.list.reduce((n,e)=>n+Math.abs(e[1]),0):0;
 const shown=past.filter(([at])=>at>from&&at<=t),line=[[from,ratingAt(past,from)],...shown,[t,now]],
  // the change over the summer comes at once, on the last day
  future=t<end?[t,...columns.map(c=>Math.min(c.b,end)).filter(d=>d>t&&d<end),Math.max(t,end-2*DAY),end]:[];
 const[potLow,potHigh]=potRange(p),band=future.map(d=>{const w=ahead.sway*Math.sqrt(share(d)),v=later(d);return[d,Math.max(v-w,Math.min(v,now)),Math.min(v+w,Math.max(v,potHigh+.4))];});
 const values=[...line.map(e=>e[1]),...band.flatMap(b=>[b[1],b[2]]),last],lowest=Math.min(...values);let highest=Math.max(...values);
 // his potential is drawn when it is near enough to keep the graph readable
 const near=potLow<=highest+(all?8:3.5)&&potLow>lowest-1;if(near)highest=Math.max(highest,potLow);
 const span=highest-lowest,step=span<=2.2?.5:span<=7?1:span<=15?2:5;
 let y0=Math.floor((lowest-step*.2)/step)*step,y1=Math.ceil((highest+step*.2)/step)*step;while((y1-y0)/step<4){y1+=step;if((y1-y0)/step<4)y0-=step;}
 const W=660,H=330,left=40,right=14,top=24,bottom=52,x=d=>left+(d-from)/(end-from)*(W-left-right),y=v=>top+(y1-v)/(y1-y0)*(H-top-bottom),f=n=>n.toFixed(1);
 const grid=[];for(let v=y0;v<=y1+1e-9;v+=step)grid.push(v);
 // one smooth line through every rating he has had
 const path=smoothPath(line.map(([d,v])=>[x(d),y(v)]),f);
 const dots=shown.map(([d,v],k)=>{const was=k?shown[k-1][1]:line[0][1];return v===was?'':`<circle class="dot ${v>was?'up':'down'}" cx="${f(x(d))}" cy="${f(y(v))}" r="3.6"><title>${dayShort(d)}: ${own&&!Number.isInteger(v)||own?oneDigit(v):v} (${gainText(v-was)})</title></circle>`;}).join('');
 const show=v=>own?oneDigit(v):String(Math.round(v)),guess=v=>oneDigit(v);
 const trend=soFar>.05?'up':soFar<-.05?'down':'same',words={up:'Developing',down:'Dropping',same:'No change yet'}[trend];
 const whole=soFar+ahead.total,tile=(k,v,small,cls='')=>`<div><small>${k}</small><b class="${cls}">${v}</b><small>${small}</small></div>`,tone=v=>v>.05?'cin':v<-.05?'cout':'';
 const few=columns.length<=14,under=columns.map((c,i)=>{
  const a=x(c.a),b=x(Math.min(c.b+DAY,end)),mid=(a+b)/2,done=c.b<=t,running=c.a<=t&&!done,v=done?ratingAt(line,c.b):running?now:later(Math.min(c.b,end-DAY));
  return`${i?`<line class="month" x1="${f(a)}" x2="${f(a)}" y1="${top}" y2="${H-bottom}"/>`:''}${few?`<text class="col ${running?'now':''}" x="${f(mid)}" y="${H-bottom+18}" text-anchor="middle">${c.name}</text><text class="val ${done||running?'':'guess'} ${running?'now':''}" x="${f(mid)}" y="${H-bottom+38}" text-anchor="middle">${done||running?show(v):guess(v)}</text>`:''}`;}).join('');
 const nx=x(t),ny=y(now),ex=x(end),ey=y(last),views=older?`<div class="row chips">${[['season','This season'],['all','All seasons']].map(([v,title])=>`<button data-growth="${v}" class="${(all?'all':'season')===v?'on':''}" aria-pressed="${(all?'all':'season')===v}">${title}</button>`).join('')}</div>`:'';
 const sources=[['training','Training'],['matches','Matches'],['summer',ahead.by.summer<0?'Ageing over the summer':'Training over the summer']].filter(([k])=>Math.abs(ahead.by[k])>=.05).map(([k,title])=>`<span><span>${title}</span> <b class="${tone(ahead.by[k])}">${gainText(ahead.by[k])}</b></span>`).join(' · ');
 return`<div class="progress ${trend}"><p class="growhead"><b>${words}</b> · <span>${whole<-.05?'Expected change this season:':'Expected growth this season:'}</span> <b class="${tone(whole)}">${gainText(whole)}</b></p>
 <div class="facts grow">${tile('Rating now',show(now),own?`<span>shown as</span> ${rating(p)}`:'&nbsp;')}${tile('So far this season',own&&!Number.isInteger(soFar)?gainText(soFar):gainText(soFar),`<span>since</span> ${dayShort(begun)}`,tone(soFar))}${tile('Still expected',gainText(ahead.total),ahead.sway>=.05?`<span>likely</span> ${gainText(ahead.low)} <span>to</span> ${gainText(ahead.high)}`:'&nbsp;',tone(ahead.total))}${tile(ahead.by.summer?'After the summer':'End of the season',guess(last),`<span>Potential</span> ${potText(p)}`)}</div>
 ${views}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${words}: ${show(now)}, ${guess(last)}">
 ${grid.map(v=>`<line class="grid" x1="${left}" x2="${W-right}" y1="${f(y(v))}" y2="${f(y(v))}"/><text x="${left-7}" y="${f(y(v)+4)}" text-anchor="end">${step<1?v.toFixed(1):v}</text>`).join('')}
 ${under}
 ${near?`<rect class="pot" x="${left}" y="${f(y(Math.min(y1,potHigh)))}" width="${W-left-right}" height="${f(Math.max(1.5,y(potLow)-y(Math.min(y1,potHigh))))}"/><text class="potname" x="${left+8}" y="${f(Math.max(top+13,y(Math.min(y1,potHigh))+14))}"><tspan>Potential</tspan> ${potText(p)}</text>`:`<text class="potname" x="${left+8}" y="${top-8}">▲ <tspan>Potential</tspan> ${potText(p)}</text>`}
 ${band.length>1?`<polygon class="likely" points="${band.map(b=>`${f(x(b[0]))},${f(y(b[2]))}`).join(' ')} ${[...band].reverse().map(b=>`${f(x(b[0]))},${f(y(b[1]))}`).join(' ')}"/><path class="ahead" d="${smoothPath(band.map(b=>[x(b[0]),y(later(b[0]))]),f)}"/>`:''}
 <path class="area" d="${path}V${H-bottom}H${f(x(from))}Z"/><path class="line" d="${path}"/>
 ${dots}<line class="today" x1="${f(nx)}" x2="${f(nx)}" y1="${top}" y2="${H-bottom}"/>
 <circle class="end" cx="${f(nx)}" cy="${f(ny)}" r="6"/><text class="big" x="${f(nx<left+70?nx+10:nx-9)}" y="${f(Math.max(top+12,ny-11))}" text-anchor="${nx<left+70?'start':'end'}">${show(now)}</text>
 ${t<end?`<circle class="aim" cx="${f(ex)}" cy="${f(ey)}" r="5"/><text class="big aimed" x="${f(ex-4)}" y="${f(Math.max(top+12,Math.min(H-bottom-6,ey+(ey>ny?20:-11))))}" text-anchor="end">${guess(last)}</text>`:''}
 </svg>
 <p class="growkey"><small><i class="lk"></i><span>Rating so far</span></small><small><i class="lk dash"></i><span>Expected rating</span></small><small><i class="lk wide"></i><span>Likely range</span></small></p>
 ${sources?`<p class="grownote"><small><span>Still to come from:</span> ${sources}</small></p>`:''}
 <p class="grownote"><small>${teamOf(p)?'The forecast counts every training day and match left, his age, his playing time, your coaches and facilities. Real growth can differ.':'At other clubs the men make their progress over the summer and the juniors all season long. The forecast follows his age and potential. Real growth can differ.'}</small></p></div>`;
}
