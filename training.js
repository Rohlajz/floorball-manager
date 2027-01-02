// the training page: a session for every day of the week, for the first team. The week repeats;
// on a day with a match there is no training.
// recover: how much fitness comes back overnight, develop: how much is learned, strain: injury risk
const SESSIONS={
 rest:{name:'Day off',icon:'💤',recover:1.4,develop:0,strain:.3,about:'No training: the best recovery.'},
 recovery:{name:'Recovery session',icon:'🧘',recover:1.3,develop:.4,strain:.5,about:'Light work: players recover fast and learn little.'},
 sho:{name:'Shooting session',icon:'🎯',skill:'sho',recover:1,develop:1.2,strain:1,about:'Works on shooting.'},
 pas:{name:'Passing session',icon:'🔁',skill:'pas',recover:1,develop:1.2,strain:1,about:'Works on passing.'},
 ctl:{name:'Ball control session',icon:'🏑',skill:'ctl',recover:1,develop:1.2,strain:1,about:'Works on ball control.'},
 def:{name:'Defending session',icon:'🛡️',skill:'def',recover:1,develop:1.2,strain:1,about:'Works on defending.'},
 int:{name:'Tactics session',icon:'📋',skill:'int',recover:1.1,develop:1.1,strain:.6,about:'Video and board work on intelligence.'},
 phy:{name:'Fitness session',icon:'💪',skill:'phy',recover:.7,develop:1.2,strain:1.6,about:'Builds physical condition, but it is tiring.'},
 game:{name:'Practice match',icon:'🆚',recover:.8,develop:1.4,strain:1.3,about:'Improves any skill, and is tiring.'}};
// Sunday first, as the calendar counts
const DEFAULT_WEEK=['rest','recovery','sho','phy','pas','int','game'];
const DAY_NAMES=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
// Each men's team trains on its own, with its own week; the youth teams train together.
const TRAIN_TEAMS={main:'Main team',b:'B team',c:'C team',d:'D team',e:'E team',youth:'Youth teams'};
let trainTeam='main';
const trainTeams=()=>Object.keys(TRAIN_TEAMS).filter(t=>t==='main'||(t==='youth'?(G.clubs[0].youth||[]).length:resIndex(t)>=0));
// careers saved with intensity and focus get the standard week
function training(){
 if(!G.training?.week)G.training={...G.training,week:[...DEFAULT_WEEK]};
 for(const t of[...RES,'youth'])if(!G.training[t])G.training[t]=[...DEFAULT_WEEK];
 const pre=G.training.pre||(G.training.pre={});for(const t of['main',...RES,'youth'])if(!pre[t])pre[t]=[...PRE_WEEK];
 for(const week of[...Object.values(pre),G.training.week,...RES.map(k=>G.training[k]),G.training.youth])week.forEach((k,day)=>{if(!SESSIONS[k])week[day]=DEFAULT_WEEK[day];});
 return G.training;
}
// (the pre-season has a week of its own for each team)
const weekOf=(t,pre=false)=>pre?training().pre[t]:training()[t==='main'?'week':t];
const sessionKey=(date,t='main')=>weekOf(t,preOn(date))[new Date(date).getUTCDay()];
// the players who train as one group, and the sides they play for
const trainSides=t=>t==='youth'?['youth',...YSIDES]:[t];
const trainList=t=>t==='main'?G.squad:trainSides(t).flatMap(teamList);
const mainMatchOn=date=>!!nextGame()&&date===nextDate();
const sideMatchOn=(kind,date)=>(RES.includes(kind)?resIndex(kind)>=0:teamList(kind).length>0)&&sideMatches(kind).some(m=>m.date===date);
// today's session of a group, or nothing on its match day. Youth sides that play do not train that day.
const sessionOn=(date,t='main',side=t)=>summerBreak(date)||(t==='main'?mainMatchOn(date):side==='youth'&&!!youthFriendly(date)||sideMatchOn(side,date))?null:SESSIONS[sessionKey(date,t)];
function setSession(day,key){if(SESSIONS[key]){weekOf(trainTeam,trainPre??preSeason())[day]=key;save();}}
// what each man of your teams does today: [player, his group, the session or nothing]
const trainingToday=()=>Object.keys(TRAIN_TEAMS).flatMap(t=>trainSides(t).flatMap(side=>{
 const list=t==='main'?G.squad:teamList(side);if(!list.length)return[];
 const s=sessionOn(G.date,t,side);return list.map(p=>[p,t,s]);
}));
// the skill worked on in the session that is running; goalkeepers keep to their own work
let drillSkill=null;
function focusOf(p){return drillSkill&&!p.gk&&p[drillSkill]<95?drillSkill:null;}
// how much a player learns: the young ones most. Half of it comes from matches, half from the week's sessions
const learnChance=p=>(p.age<=21?.25:p.age<=25?.15:.05)*(.875+G.fac.training*.125)*(1+staffPower('assistant')*.08+(p.gk?staffPower('gkcoach')*.1:0));
const MATCH_LEARN=.5,SESSION_LEARN=.04;
// the session of the day that has just come
const TRAIN_COACH={main:'assistant',b:'bassist',c:'cassist',d:'dassist',e:'eassist',youth:'yassist'},TRAIN_GKCOACH={main:'gkcoach',b:'bgk',c:'cgk',d:'dgk',e:'egk',youth:'ygk'};
function trainDay(){
 const better=[];
 for(const[p,t,s]of trainingToday()){
  if(!s?.develop||isOut(p)||rating(p)>=p.pot)continue;
  const help=(p.age<=21?.25:p.age<=25?.15:.05)*(.875+G.fac.training*.125)*(1+staffPower(TRAIN_COACH[t])*.08+(p.gk?staffPower(TRAIN_GKCOACH[t])*.1:0));
  drillSkill=s.skill||null;
  if(Math.random()<help*SESSION_LEARN*s.develop&&develop(p)&&t==='main')better.push(p.name);
  drillSkill=null;
 }
 G.lastSession={date:G.date,better};
}
let trainView='plan',trainPre=null;
// every player of the club in one list, sorted by the column you click; a second click turns it round
let trainSort={key:'rating',dir:-1};
const POSITION_ORDER=['GK','LD','RD','C','LW','RW'];
const TRAIN_SORTS={pos:{of:p=>POSITION_ORDER.indexOf(p.pos),first:1},rating:{of:p=>rating(p),first:-1},age:{of:p=>p.age,first:1},fit:{of:p=>p.fit??100,first:-1}};
function sortTraining(key){trainSort={key,dir:trainSort.key===key?-trainSort.dir:TRAIN_SORTS[key].first};}
function trainingPlayers(){
 const{key,dir}=trainSort,of=TRAIN_SORTS[key].of;
 const list=[...G.squad,...RES.flatMap(teamList),...teamList('youth'),...YSIDES.flatMap(teamList)].sort((a,b)=>(of(a)-of(b))*dir||rating(b)-rating(a));
 const head=(k,title)=>`<th aria-sort="${k===key?(dir>0?'ascending':'descending'):'none'}"><button class="trainhead ${k===key?'on':''}" data-trainsort="${k}"><span>${title}</span><i aria-hidden="true">${k===key?(dir>0?'▲':'▼'):''}</i></button></th>`;
 return`<div class="card scroll"><h2>Players <small>${list.length}</small></h2><table class="trainlist"><tr><th class="left">Player</th>${head('pos','Position')}${head('rating','Rating')}${head('age','Age')}${head('fit','Fitness')}</tr>${list.map(p=>`<tr><td class="left"><button class="name" data-card="${p.id}">${tagName(p)}</button></td><td>${p.pos}</td><td><b class="${grade(rating(p))}">${rating(p)}</b></td><td>${p.age}</td><td>${fitBar(p.fit??100)}<small>${p.fit??100}%</small></td></tr>`).join('')}</table></div>`;
}
function trainingPage(){
 const tabs=`<div class="row sub">${[['plan','Training plan'],['players','Players']].map(([v,title])=>`<button data-trainview="${v}" class="${trainView===v?'on':''}">${title}</button>`).join('')}</div>`;
 if(trainView==='players')return tabs+trainingPlayers();
 training();
 const teams=trainTeams();if(!teams.includes(trainTeam))trainTeam='main';
 const t=trainTeam,list=trainList(t),avg=Math.round(list.reduce((s,p)=>s+(p.fit??100),0)/(list.length||1)),tired=list.filter(p=>(p.fit??100)<65).length;
 const who=`<div class="row chips">${teams.map(k=>`<button data-trainteam="${k}" class="${k===t?'on':''}" aria-pressed="${k===t}">${TRAIN_TEAMS[k]}</button>`).join('')}</div>`;
 const pre=trainPre??preSeason(),when=`<div class="row chips">${[[0,'During the season'],[1,'Pre-season']].map(([v,title])=>`<button data-trainpre="${v}" class="${pre===!!v?'on':''}" aria-pressed="${pre===!!v}">${title}</button>`).join('')}</div>`;
 const rows=Array.from({length:7},(_,k)=>{
  const date=today()+(k+1)*DAY,day=new Date(date).getUTCDay(),key=weekOf(t,pre)[day],match=pre!==preOn(date)?false:t==='main'?mainMatchOn(date):t!=='youth'&&sideMatchOn(t,date);
  return`<div class="trainday"><div><b>${DAY_NAMES[day]}</b><small>${dayShort(date)}</small></div><i aria-hidden="true">${match?'🏆':SESSIONS[key].icon}</i>
  <div><select data-session="${day}" aria-label="Session">${Object.entries(SESSIONS).map(([v,s])=>`<option value="${v}" ${v===key?'selected':''}>${s.name}</option>`).join('')}</select><small>${match?'Match day: this time there is no training.':SESSIONS[key].about}</small></div></div>`;}).join('');
 return`${tabs}${who}${when}<div class="card"><h2>${pre?'Pre-season training week':'Training week'} <small>${TRAIN_TEAMS[t]}</small></h2><small>${t==='youth'?'All your youth teams train together. A youth team with a match that day does not train.':'Only the players of this team train here.'} The week repeats until you change it.</small>${pre?' <small>It is used from the end of all play-offs until 31 July.</small>':''}${rows}</div>
 <div class="card"><h2>Squad condition</h2><p>Average fitness <b>${avg}%</b></p><p>Players below 65% <b>${tired}</b></p></div>`;
}
