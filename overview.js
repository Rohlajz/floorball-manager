// finances month by month and home attendance
const MONTHS=['July','August','September','October','November','December','January','February','March','April','May','June'];
const monthName=()=>MONTH_NAMES[new Date(today()).getUTCMonth()];
// away crowds are an estimate from the host's league and form
function awayCrowd(i,neutral){
 const c=G.clubs[i],base={1:1500,2:900,3:550,4:350,5:220,6:150}[divOf(c.div).tier],form=c.p?.8+.4*(c.w+c.ow)/c.p:1;
 if(neutral)return Math.round(base*form*1.6);
 return Math.round(Math.min(clubCapacity(i),crowdBase(c)*form*(.85+Math.random()*.3)));
}
function overviewCards(){
 const homes=G.results.filter(r=>r.home&&r.att!=null&&!r.neutral),avg=l=>l.length?Math.round(l.reduce((s,r)=>s+r.att,0)/l.length):0;
 const months=MONTHS.filter(m=>G.months?.[m]||G.results.some(r=>r.month===m));
 const monthly=months.length?`<table><tr><th class="left">Month</th><th>Income</th><th>Spending</th><th>Balance</th><th>Home games</th><th>Average crowd</th></tr>${months.map(m=>{const v=G.months?.[m]||{in:0,out:0},h=homes.filter(r=>r.month===m);
  return`<tr><td class="left">${m}</td><td class="cin">${eur(v.in)}</td><td class="cout">${eur(v.out)}</td><td><b class="res ${v.in>=v.out?'w':'l'}">${eur(v.in-v.out)}</b></td><td>${h.length||'–'}</td><td>${h.length?avg(h):'–'}</td></tr>`;}).join('')}</table>`:'<small>Nothing yet. The months fill up as you play.</small>';
 const all=homes.map(r=>r.att);
 return`<div class="card scroll"><h2>Monthly overview</h2>${monthly}</div>
 <div class="card"><h2>Average attendance</h2>${all.length?`<div class="bignum">${avg(homes)}</div><span>${homes.length} home games · best ${Math.max(...all)} · lowest ${Math.min(...all)} · ${Math.round(avg(homes)/capacity()*100)}% of ${capacity()} places</span>`:`<small>No home games played yet.${realCrowd(G.clubs[0])?` Your club's real average is ${realCrowd(G.clubs[0])}.`:''}</small>`}</div>
 ${sponsorTable()}`;
}
