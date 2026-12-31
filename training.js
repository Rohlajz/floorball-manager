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
// careers saved with intensity and focus get the standard week
function training(){
 if(!G.training?.week)G.training={week:[...DEFAULT_WEEK]};
 G.training.week.forEach((k,day)=>{if(!SESSIONS[k])G.training.week[day]=DEFAULT_WEEK[day];});
 return G.training;
}
const sessionKey=date=>training().week[new Date(date).getUTCDay()];
const mainMatchOn=date=>!!nextGame()&&date===nextDate();
// today's session, or nothing on a match day
const sessionOn=date=>mainMatchOn(date)||summerBreak(date)?null:SESSIONS[sessionKey(date)];
function setSession(day,key){if(SESSIONS[key]){training().week[day]=key;save();}}
// the skill worked on in the session that is running; goalkeepers keep to goalkeeping
let drillSkill=null;
function focusOf(p){return drillSkill&&!p.gk&&p[drillSkill]<95?drillSkill:null;}
// how much a player learns: the young ones most. Half of it comes from matches, half from the week's sessions
const learnChance=p=>(p.age<=21?.25:p.age<=25?.15:.05)*(.875+G.fac.training*.125)*(1+staffPower('assistant')*.08+(p.gk?staffPower('gkcoach')*.1:0));
const MATCH_LEARN=.5,SESSION_LEARN=.04;
// the session of the day that has just come
function trainDay(){
 const s=sessionOn(G.date),better=[];
 if(s&&s.develop){
  drillSkill=s.skill||null;
  for(const p of G.squad)if(!isOut(p)&&rating(p)<p.pot&&Math.random()<learnChance(p)*SESSION_LEARN*s.develop&&develop(p))better.push(p.name);
  drillSkill=null;
 }
 G.lastSession={date:G.date,better};
}
let trainView='plan';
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
 const list=G.squad,avg=Math.round(list.reduce((s,p)=>s+p.fit,0)/(list.length||1)),tired=list.filter(p=>p.fit<65).length;
 const rows=Array.from({length:7},(_,k)=>{
  const date=today()+(k+1)*DAY,day=new Date(date).getUTCDay(),key=sessionKey(date),match=mainMatchOn(date);
  return`<div class="trainday"><div><b>${DAY_NAMES[day]}</b><small>${dayShort(date)}</small></div><i aria-hidden="true">${match?'🏆':SESSIONS[key].icon}</i>
  <div><select data-session="${day}" aria-label="Session">${Object.entries(SESSIONS).map(([v,s])=>`<option value="${v}" ${v===key?'selected':''}>${s.name}</option>`).join('')}</select><small>${match?'Match day: this time there is no training.':SESSIONS[key].about}</small></div></div>`;}).join('');
 return`${tabs}<div class="card"><h2>Training week</h2><small>Choose a session for every day. The week repeats until you change it, and it is for your first team.</small>${rows}</div>
 <div class="card"><h2>Squad condition</h2><p>Average fitness <b>${avg}%</b></p><p>Players below 65% <b>${tired}</b></p></div>`;
}
