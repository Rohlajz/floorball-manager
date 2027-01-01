// every line has its own plan; this is the Tactics page under Squad
const TACTIC={
 // (named from the back: the defenders first, then the middle, then those who go for the ball first)
 formation:['Formation',{'2-1-2':'Two defenders back, the center between the lines, two wings up front.',
  '2-2-1':'Two defenders back, a wing in front of each of them, the center alone up front.',
  '1-2-2':'The left defender alone at the back, the center and the right defender in front of him, two wings up front.',
  '1-3-1':'The left defender at the back, both wings and the right defender across the middle, the center up front.'}],
 mentality:['Mentality',{Defensive:'The line stands deeper, closer to its own goal.',Balanced:'The line keeps its normal height.',Attacking:'The line stands higher up the floor.'}],
 press:['Pressing',{Low:'Waits in its own half before going for the ball. Saves energy.',Normal:'The front of the formation goes for the ball, the others hold their places.',High:'The front goes for the ball and the next players step up to the men it can be passed to. Wins it more often, but the line tires faster.'}],
 shoot:['Shooting',{Patient:'Shoots only from close range.',Normal:'Shoots from a sensible distance.','On sight':'Shoots early and from far out. More shots, harder ones to score.'}]};
// strong side and weak side of every choice; the formations follow simulated matches between equal teams
const SIDES={
 '2-1-2':['Two forwards hunt the ball together, and every part of the floor is covered','Nothing that stands out'],
 '2-2-1':['Four players behind the ball: hard to play through','One forward alone seldom wins the ball up front: scores few goals'],
 '1-2-2':['Four players near their goal in attack, and two forwards hunting the ball: scores the most goals','Only one defender is left at the back: concedes the most'],
 '1-3-1':['Three across the middle cut off passes: concedes the fewest goals','Scores few goals, and only one defender is at the back'],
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
function addLineTactics(){if(!Array.isArray(G.tactics))G.tactics=[0,1,2].map(()=>newPlan(G.tactics));
 // a formation that is no longer in the game becomes the balanced one
 for(const t of G.tactics)if(!FORMATIONS[t.formation])t.formation='2-1-2';}
const planText=l=>Object.keys(TACTIC).map(k=>G.tactics[l][k]).join(' · ');
// the plan being edited: your first team's, or that of the older team you are managing just now
const planSheet=()=>sideNow?.manage?G.sideTactics[sideNow.kind]:G.tactics;
const pickList=(l,k,kind)=>`<select data-line="${l}" data-k="${k}"${kind?` data-team="${kind}"`:''}>${Object.keys(TACTIC[k][1]).map(v=>`<option${(kind?sidePlans(kind):planSheet())[l][k]===v?' selected':''}>${v}</option>`).join('')}</select>`;
// Where the five stand, attacking to the right: in their own half as they wait for the other side to come, and (paler)
// round the other goal once they have the ball there
function planBoard(t){
 const dot=(x,y,i,cls)=>`<circle${cls} cx="${x}" cy="${y}" r="34"/><text${cls} x="${x}" y="${y+11}">${POS[i]}</text>`;
 const back=t.mentality==='Attacking'?-40:t.mentality==='Defensive'?40:0;
 const dots=FORMATIONS[t.formation].map((s,i)=>dot(GX[0]+s[0]+MENTALITY[t.mentality]-60,GY+s[1],i,'')).join('')
  +ATTACK_SHAPE[t.formation].map(([front,off,job],i)=>dot(GX[1]-front-(job==='point'?back:0),GY+off,i,' class="att"')).join('');
 return`<svg class="board" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t.formation}, ${t.mentality}"><rect class="rink" x="${M}" y="${M}" width="${W-2*M}" height="${H-2*M}" rx="${RC}"/><path d="M${W/2} ${M}V${H-M}"/>${GX.map((x,i)=>`<rect class="goal" x="${i?x:x-GD}" y="${GY-GW}" width="${GD}" height="${2*GW}"/>`).join('')}${dots}</svg>`;
}
const tacticsScreen=(kind,sheet=kind?sidePlans(kind):G.tactics)=>`<small><span>Each line plays its own way while it is on the floor.</span> <span>The board shows where its players stand, attacking to the right: on the left without the ball, on the right in attack.</span></small><div class="facs">${[0,1,2].map(l=>`<div class="card"><h2>Line ${l+1}</h2>${planBoard(sheet[l])}${Object.entries(TACTIC).map(([k,[label,how]])=>`<label class="plan"><span>${label}</span>${pickList(l,k,kind)}</label><small>${how[sheet[l][k]]}</small>${sidesText(k,sheet[l][k])}`).join('')}</div>`).join('')}</div>`;
function bindPlans(root,after){
 root.querySelectorAll('select[data-k]').forEach(s=>s.onchange=()=>{(s.dataset.team?sidePlans(s.dataset.team):planSheet())[+s.dataset.line][s.dataset.k]=s.value;save();after(s);});
}
