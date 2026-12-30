// the training page: how hard the squad works, and on what
const INTENSITY={
 Light:{recover:1.35,develop:.8,about:'Players recover faster but improve less often.'},
 Normal:{recover:1,develop:1,about:'A steady week: normal recovery and development.'},
 Hard:{recover:.7,develop:1.2,about:'Players improve more often but stay tired for longer.'}};
const FOCUS={all:'All skills',sho:'Shooting',pas:'Passing',ctl:'Ball control',def:'Defending',int:'Intelligence',phy:'Physical condition',dis:'Discipline'};
// careers saved before there was a training page train as they always did
const training=()=>G.training={intensity:'Normal',focus:'all',...G.training};
const trainingNow=()=>INTENSITY[training().intensity]||INTENSITY.Normal;
// the skill a player of your first team works on; goalkeepers keep to goalkeeping
function focusOf(p){
 const f=training().focus;
 return f!=='all'&&!p.gk&&G.squad.includes(p)&&p[f]<95?f:null;
}
let trainView='plan';
// every player of the club in one list, sorted by the column you click; a second click turns it round
let trainSort={key:'rating',dir:-1};
const POSITION_ORDER=['GK','LD','RD','C','LW','RW'];
const TRAIN_SORTS={pos:{of:p=>POSITION_ORDER.indexOf(p.pos),first:1},rating:{of:p=>rating(p),first:-1},age:{of:p=>p.age,first:1},fit:{of:p=>p.fit??100,first:-1}};
function sortTraining(key){trainSort={key,dir:trainSort.key===key?-trainSort.dir:TRAIN_SORTS[key].first};}
function trainingPlayers(){
 const{key,dir}=trainSort,of=TRAIN_SORTS[key].of;
 const list=[...G.squad,...teamList('b'),...teamList('youth')].sort((a,b)=>(of(a)-of(b))*dir||rating(b)-rating(a));
 const head=(k,title)=>`<th aria-sort="${k===key?(dir>0?'ascending':'descending'):'none'}"><button class="trainhead ${k===key?'on':''}" data-trainsort="${k}"><span>${title}</span><i aria-hidden="true">${k===key?(dir>0?'▲':'▼'):''}</i></button></th>`;
 return`<div class="card scroll"><h2>Players <small>${list.length}</small></h2><table class="trainlist"><tr><th class="left">Player</th>${head('pos','Position')}${head('rating','Rating')}${head('age','Age')}${head('fit','Fitness')}</tr>${list.map(p=>`<tr><td class="left"><button class="name" data-card="${p.id}">${tagName(p)}</button></td><td>${p.pos}</td><td><b class="${grade(rating(p))}">${rating(p)}</b></td><td>${p.age}</td><td>${fitBar(p.fit??100)}<small>${p.fit??100}%</small></td></tr>`).join('')}</table></div>`;
}
function trainingPage(){
 const tabs=`<div class="row sub">${[['plan','Training plan'],['players','Players']].map(([v,title])=>`<button data-trainview="${v}" class="${trainView===v?'on':''}">${title}</button>`).join('')}</div>`;
 if(trainView==='players')return tabs+trainingPlayers();
 const t=training(),list=G.squad,avg=Math.round(list.reduce((s,p)=>s+p.fit,0)/(list.length||1)),tired=list.filter(p=>p.fit<65).length;
 const choice=(key,value,text)=>`<button data-train="${key}:${value}" class="${t[key]===value?'on':''}" aria-pressed="${t[key]===value}">${text}</button>`;
 return`${tabs}<div class="card"><h2>Training intensity</h2><div class="row">${Object.keys(INTENSITY).map(k=>choice('intensity',k,k)).join('')}</div><p>${trainingNow().about}</p></div>
 <div class="card"><h2>Training focus</h2><div class="row">${Object.entries(FOCUS).map(([k,v])=>choice('focus',k,v)).join('')}</div>
 <p>${t.focus==='all'?'Players improve in any of their skills.':'When an outfield player improves, it is mostly in the skill you chose.'}</p>
 <small>Players improve after matches they play in, up to their potential. Goalkeepers always train goalkeeping.</small></div>
 <div class="card"><h2>Squad condition</h2><p>Average fitness <b>${avg}%</b></p><p>Players below 65% <b>${tired}</b></p></div>`;
}
