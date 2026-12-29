// Buildings around the club. The stadium is built seat by seat; the rest goes up in five levels.
const SEAT_TYPES={standing:{name:'Standing places',cost:12,price:.7},seated:{name:'Seats',cost:25,price:1}};
const SEAT_PACKS=[50,100,250,500,1000],MAX_SEATS=6000,OLD_SEATS=[300,800,1600,3000,5000];
let seatPick={type:'seated',count:'100'};
const FACILITIES={
 training:{name:'Training centre',cost:[6000,12000,44000,76000],about:'Players develop towards their potential more often.',effect:l=>`Development chance +${(l-1)*25}%`},
 gym:{name:'Gym',cost:[4000,8000,30000,52000],about:'Strength work after matches improves physical condition.',effect:l=>`${(l-1)*1.5}% chance per player and match`},
 analysis:{name:'Video analysis room',cost:[5000,9000,34000,60000],about:'Players learn to read the game.',effect:l=>`${(l-1)*1.5}% chance to gain intelligence after a match`},
 medical:{name:'Fitness and medical',cost:[5000,10000,36000,64000],about:'Players tire less in matches and recover faster on the bench.',effect:l=>`Tiredness −${(l-1)*2} · ${Math.round(recoveryShare(l)*1000)/10}% of lost fitness back a day`},
 academy:{name:'Youth academy',cost:[7500,15000,50000,90000],about:'Better newcomers join your youth team, and juniors develop faster.',effect:l=>`Newcomers around rating ${32+l*4} · development ${Math.round((30+l*7)*.3)}% per round`},
 shop:{name:'Fan shop',cost:[5500,11000,40000,70000],about:'Shirts and scarves earn money every round.',effect:l=>`${eur(shopMoney(l))} per round`}
};
// each month a facility costs 2 % of what its first two upgrades cost, and levels 4 and 5 cost double to run; level 1 costs nothing
const upkeepAt=(k,l)=>Math.round(FACILITIES[k].cost.slice(0,l-1).reduce((s,c,i)=>s+(i<2?c:c/2),0)*.02*(l>=4?2:1));
const upkeep=()=>Object.keys(FACILITIES).reduce((s,k)=>s+upkeepAt(k,G.fac[k]),0);
// facilities that have left the game: what was spent on them comes back once
const REMOVED={scouting:[4500,9000,16000,28000],cafe:[3500,7500,14000,24000],parking:[3000,6000,12000,22000],marketing:[5000,10000,19000,33000]};
function refundRemoved(){
 for(const[k,cost]of Object.entries(REMOVED)){
  if(!(k in G.fac))continue;
  G.money+=cost.slice(0,G.fac[k]-1).reduce((s,c)=>s+c,0);delete G.fac[k];
 }
}
const capacity=()=>G.seats.standing+G.seats.seated;
// the 3D hall grows with the number of places
const hallLevel=()=>OLD_SEATS.filter(n=>capacity()>=n).length||1;
function addFacilities(){
 G.fac={stadium:1,training:1,medical:1,academy:1,shop:1,gym:1,analysis:1,...G.fac};
 refundRemoved();
 G.seats=G.seats||{standing:0,seated:OLD_SEATS[G.fac.stadium-1]};
 // VIP seats are gone: the places become ordinary seats and the price difference is paid back
 if(G.seats.vip!==undefined){G.seats.seated+=G.seats.vip;G.money+=G.seats.vip*95;delete G.seats.vip;}
}
// three price levels for home matches: what a place costs, and how many still want to come
const TICKETS={low:{name:'Cheap',price:.7,demand:1.2},normal:{name:'Normal',price:1,demand:1},high:{name:'Expensive',price:1.4,demand:.82}};
const ticketKey=()=>TICKETS[G.ticket]?G.ticket:'normal';
// money for one ordinary seat at a price level
const ticketUnit=k=>2*SHARE.tickets*myT()/roundsTotal()/TIER_CROWD[myDiv().tier]*TICKETS[k].price;
// how many would like to come: by league, a bit more for a winning side
function demand(k=ticketKey()){
 const c=G.clubs[0],form=c.p?.8+.4*(c.w+c.ow)/c.p:1;
 return Math.round(crowdBase(c)*form*TICKETS[k].demand);
}
function crowd(k=ticketKey()){
 const d=demand(k),seated=Math.min(G.seats.seated,d),standing=Math.min(G.seats.standing,d-seated);
 return{seated,standing,total:seated+standing};
}
// an average crowd for your league brings in the planned ticket money; above that, later ones pay a little less
function ticketMoney(k=ticketKey()){
 const c=crowd(k),full=TIER_CROWD[myDiv().tier],unit=ticketUnit(k);
 const weighted=Object.entries(SEAT_TYPES).reduce((s,[k,t])=>s+c[k]*t.price,0);
 return Math.round(unit*weighted*(c.total>full?(full+(c.total-full)*.6)/c.total:1));
}
function ticketCard(){
 return`<div class="card"><h2>Ticket prices <small>for your home matches</small></h2>
 <p>A higher price brings in more money, but fewer people show up.</p>
 <div class="tickets">${Object.entries(TICKETS).map(([k,t])=>{const c=crowd(k),on=k===ticketKey();
  return`<button data-ticket="${k}" class="${on?'on':''}" aria-pressed="${on}"><b>${t.name}${on?' ✓':''}</b>${Object.values(SEAT_TYPES).map(x=>`<span>${x.name} <em>${eur(ticketUnit(k)*x.price)}</em></span>`).join('')}<span>Expected crowd <em>${c.total}${c.total<demand(k)?' (full)':''}</em></span><span>Per home match <em>${eur(ticketMoney(k))}</em></span></button>`;}).join('')}</div></div>`;
}
function clauseCard(){
 const locked=seasonBegun();
 return`<div class="card"><h2>Promotion and relegation <small>player contracts</small></h2>
 <p>If the club goes up, your players' contract wages rise by this much. If it goes down, they are cut by the same, and staff wages drop to the new league's level.</p>
 <div class="row">${CLAUSES.map(n=>`<button data-clause="${n}" class="${clause()===n?'on':''}" aria-pressed="${clause()===n}" ${locked?'disabled':''}>${n}%</button>`).join('')}</div>
 <small>${locked?'The season has begun. You can change this before the next one.':'Choose before your first match of the season.'}</small></div>`;
}
function buildSeats(){
 const type=SEAT_TYPES[seatPick.type],n=Math.min(+seatPick.count,MAX_SEATS-capacity()),cost=n*type.cost;
 if(n<=0||G.money<cost)return;
 book('upgrades',cost);G.seats[seatPick.type]+=n;G.fac.stadium=hallLevel();
}
// extra development from the gym and the analysis room
function facilityTraining(p){
 for(const[f,skill]of[['gym','phy'],['analysis','int']])
  if(p.age<=30&&p[skill]<95&&Math.random()<(G.fac[f]-1)*.015)p[skill]++;
}
function facilityCards(){
 const c=crowd(),type=SEAT_TYPES[seatPick.type],n=Math.max(0,Math.min(+seatPick.count,MAX_SEATS-capacity())),cost=n*type.cost;
 const select=(key,options)=>`<select data-seat="${key}">${options.map(([v,t])=>`<option value="${v}" ${seatPick[key]===v?'selected':''}>${t}</option>`).join('')}</select>`;
 return`<div class="card"><h2>Facility upkeep <small>${eur(upkeep())} per month, September to March</small></h2></div>
 <div class="card"><h2>Stadium <small>${capacity()} of ${MAX_SEATS} places</small></h2>
 <table><tr><th>Type</th><th>Places</th><th>Expected</th></tr>${Object.entries(SEAT_TYPES).map(([k,t])=>`<tr><td>${t.name}</td><td>${G.seats[k]}</td><td>${c[k]}</td></tr>`).join('')}</table>
 <b>Expected crowd ${c.total} (demand ${demand()}) · ${eur(ticketMoney())} per home match</b>
 <div class="filters"><label>Type${select('type',Object.entries(SEAT_TYPES).map(([k,t])=>[k,`${t.name} (${eur(t.cost)} each)`]))}</label><label>How many${select('count',SEAT_PACKS.map(x=>[String(x),String(x)]))}</label><button class="go" data-build="1" ${n&&G.money>=cost?'':'disabled'}>Build ${n} for ${eur(cost)}</button></div></div>
 <div class="facs">${Object.entries(FACILITIES).map(([k,f])=>{
  const l=G.fac[k],cost=f.cost[l-1];
  return`<div class="card"><h2>${f.name} <small>level ${l}/5</small></h2>
  <div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'full':''}"></i>`).join('')}</div>
  <span>${f.about}</span><b>Now: ${f.effect(l)}</b><small>Upkeep: ${eur(upkeepAt(k,l))} per month</small>${cost?`<small>Next: ${f.effect(l+1)} · upkeep ${eur(upkeepAt(k,l+1))} per month</small><button class="go" data-up="${k}" ${G.money>=cost?'':'disabled'}>Upgrade for ${eur(cost)}</button>`:'<small>Fully upgraded</small>'}</div>`;}).join('')}</div>`;
}
