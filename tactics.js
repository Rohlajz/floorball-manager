// every line has its own plan; this is the Tactics page under Squad
const TACTIC={
 formation:['Formation',{'2-1-2':'One center in the middle, two defenders back, two wings high. Balanced.',
  '2-2-1':'Two defenders and two wings stay back behind one forward. Safer at the back.',
  '1-2-2':'One player holds back while four push up. More attackers, more space behind.',
  '1-3-1':'One player at the back, three across the middle and one up front.',
  W:'Two wings wide and high, the center just behind them and two defenders between: the shape of a W.'}],
 mentality:['Mentality',{Defensive:'The line stands deeper, closer to its own goal.',Balanced:'The line keeps its normal height.',Attacking:'The line stands higher up the floor.'}],
 press:['Pressing',{Low:'Waits in its own half before going for the ball. Saves energy.',Normal:'The nearest player goes for the ball.',High:'Two players go for the ball. Wins it more often, but the line tires faster.'}],
 shoot:['Shooting',{Patient:'Shoots only from close range.',Normal:'Shoots from a sensible distance.','On sight':'Shoots early and from far out. More shots, harder ones to score.'}]};
// strong side and weak side of every choice; the formations follow simulated matches between equal teams
const SIDES={
 '2-1-2':['No clear hole, a fair share of chances at both ends','Nothing that stands out'],
 '2-2-1':['Players close to your own half','Scores the least and concedes the most'],
 '1-2-2':['Scores the most goals','Only one player is left at the back'],
 '1-3-1':['Concedes the fewest goals, packed middle','Few shots and goals'],
 W:['Wings stretch the floor, two passing triangles','Concedes more than it scores'],
 Defensive:['More players near your own goal','Long way to the opponent\'s goal'],
 Balanced:['No extra risk','No extra push either'],
 Attacking:['Wins the ball and shoots closer to their goal','Space behind for counter-attacks'],
 Low:['Saves fitness, keeps its shape','Gives the opponent time on the ball'],
 'press:Normal':['Even mix of shape and pressure','Neither saves much energy nor forces mistakes'],
 'shoot:Normal':['A good mix of chances and shot quality','Easy to read, no surprise from distance'],
 High:['Wins the ball back more often','Tires the line and leaves gaps'],
 Patient:['Better chances from close range','Fewer shots'],
 'On sight':['Many shots','Many are easy to save and give the ball away']};
const sidesText=(k,v)=>`<small class="sides"><b class="plus">Strong:</b> ${(SIDES[k+':'+v]||SIDES[v])[0]}<br><b class="minus">Weak:</b> ${(SIDES[k+':'+v]||SIDES[v])[1]}</small>`;
let squadTab='lineup';
const newPlan=t=>({formation:'2-1-2',mentality:'Balanced',press:'Normal',shoot:'Normal',...t});
// careers with one plan for the whole team give a copy to each line
function addLineTactics(){if(!Array.isArray(G.tactics))G.tactics=[0,1,2].map(()=>newPlan(G.tactics));}
const planText=l=>Object.keys(TACTIC).map(k=>G.tactics[l][k]).join(' · ');
const pickList=(l,k)=>`<select data-line="${l}" data-k="${k}">${Object.keys(TACTIC[k][1]).map(v=>`<option${G.tactics[l][k]===v?' selected':''}>${v}</option>`).join('')}</select>`;
// where the five stand with the ball at the middle, attacking to the right
function planBoard(t){
 const dots=FORMATIONS[t.formation].map((s,i)=>{const x=GX[0]+s[0]+MENTALITY[t.mentality],y=GY+s[1];
  return`<circle cx="${x}" cy="${y}" r="34"/><text x="${x}" y="${y+11}">${POS[i]}</text>`;}).join('');
 return`<svg class="board" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t.formation}, ${t.mentality}"><rect class="rink" x="${M}" y="${M}" width="${W-2*M}" height="${H-2*M}" rx="${RC}"/><path d="M${W/2} ${M}V${H-M}"/>${GX.map((x,i)=>`<rect class="goal" x="${i?x:x-GD}" y="${GY-GW}" width="${GD}" height="${2*GW}"/>`).join('')}${dots}</svg>`;
}
const tacticsScreen=()=>`<small>Each line plays its own way while it is on the floor. The board shows where it stands, attacking to the right.</small><div class="facs">${[0,1,2].map(l=>`<div class="card"><h2>Line ${l+1}</h2>${planBoard(G.tactics[l])}${Object.entries(TACTIC).map(([k,[label,how]])=>`<label class="plan"><span>${label}</span>${pickList(l,k)}</label><small>${how[G.tactics[l][k]]}</small>${sidesText(k,G.tactics[l][k])}`).join('')}</div>`).join('')}</div>`;
// the short form used beside a running match
const liveLines=()=>[0,1,2].map(l=>`<div class="row"><b>Line ${l+1}</b>${Object.keys(TACTIC).map(k=>`<label>${TACTIC[k][0]} ${pickList(l,k)}</label>`).join('')}</div>`).join('');
function bindPlans(root,after){
 root.querySelectorAll('select[data-k]').forEach(s=>s.onchange=()=>{G.tactics[+s.dataset.line][s.dataset.k]=s.value;save();after(s);});
}
