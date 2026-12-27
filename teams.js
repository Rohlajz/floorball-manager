// real 2026/27 team names from ceskyflorbal.cz, with town, region and (where checked) founding year
const COUNTRY='Czech Republic';
const REG={PHA:'Prague',STC:'Central Bohemia',JHC:'South Bohemia',PLK:'Plzeň',KVK:'Karlovy Vary',ULK:'Ústí nad Labem',LBK:'Liberec',HKK:'Hradec Králové',PAK:'Pardubice',VYS:'Vysočina',JHM:'South Moravia',OLK:'Olomouc',ZLK:'Zlín',MSK:'Moravia-Silesia'};
// one line per division: name|town|region code|year founded
const TEAM_LISTS={
L1:`Tatran Střešovice|Praha|PHA|1991;1. SC Vítkovice|Ostrava|MSK|1992;Florbal MB|Mladá Boleslav|STC|1998;FAT PIPE Florbal Chodov|Praha|PHA|1991;ACEMA Sparta Praha|Praha|PHA;FBC Liberec|Liberec|LBK|1994;Bulldogs Brno|Brno|JHM|1993;BA Sokoli Pardubice|Pardubice|PAK;FBC Česká Lípa|Česká Lípa|LBK;FBC Ostrava|Ostrava|MSK;Kanonýři Kladno|Kladno|STC;Florbal Ústí|Ústí nad Labem|ULK;Florbal Vary Bohemians|Karlovy Vary|KVK;Hattrick Brno|Brno|JHM`,
L2:`TJ Sokol Královské Vinohrady|Praha|PHA;FBŠ Slavia Plzeň|Plzeň|PLK;ASK Orka Stará Boleslav|Stará Boleslav|STC;Torpedo Havířov|Havířov|MSK;FBC Vikings Kopřivnice|Kopřivnice|MSK;Wizards Praha 10|Praha|PHA;BUTCHIS|Praha|PHA;Zlín Lions|Zlín|ZLK;FBS Olomouc|Olomouc|OLK;BLACK ANGELS|Praha|PHA;Asper Šumperk|Šumperk|OLK;Florbal Respect Hradec Králové|Hradec Králové|HKK;Panthers Otrokovice|Otrokovice|ZLK;TJ Znojmo|Znojmo|JHM`,
L3W:`Florbal TJ Kobylisy|Praha|PHA;Florbal Děčín|Děčín|ULK;GMS Florbal Chomutov|Chomutov|ULK;FAT PIPE Start98|Praha|PHA;Panthers Praha|Praha|PHA;FBC VHST Kutná Hora|Kutná Hora|STC;FbC Lišky Písek|Písek|JHC;FBC Draci Říčany|Říčany|STC;Floorball Club Falcon|Brandýs nad Labem|STC;Kralupy Wolves|Kralupy nad Vltavou|STC;FBC Došwich Milevsko|Milevsko|JHC;ATT Gorily Plzeň|Plzeň|PLK`,
L3E:`Sokol Brno I Gullivers|Brno|JHM;FBC Přerov|Přerov|OLK;Florbal Primátor Náchod|Náchod|HKK;Spartak Pelhřimov|Pelhřimov|VYS;FTC Vysoké Mýto|Vysoké Mýto|PAK;FBC Intevo Třinec|Třinec|MSK;TROOPERS|Brno|JHM;Florbal Litomyšl|Litomyšl|PAK;FBC Letka|Štěpánkovice|MSK;Hornets Brno|Brno|JHM;1. FBK Eagles Orlová|Orlová|MSK;FBK Spartak Hluk|Hluk|ZLK`,
L4A:`SK Slavia Praha Florbal|Praha|PHA;FbC Barracudas Slaný|Slaný|STC;SK Bivoj Litvínov|Litvínov|ULK;FBC DDM Kati Kadaň|Kadaň|ULK;SC Florbal Cheb|Cheb|KVK;FD Teplice|Teplice|ULK;FBC Panthers Liberec|Liberec|LBK;Florbal Jablonec|Jablonec nad Nisou|LBK;T.K.S. Sokol Koberovy|Koberovy|LBK;Mocní Tuleni Podbořany|Podbořany|ULK;T.K.S. TJ Turnov|Turnov|LBK;FBC Česká Lípa B|Česká Lípa|LBK`,
L4B:`Florbal Jindřichův Hradec|Jindřichův Hradec|JHC;FbC Plzeň|Plzeň|PLK;FbŠ Florbal Bohemians|Praha|PHA;FBC Štíři České Budějovice|České Budějovice|JHC;FBC Strakonice|Strakonice|JHC;Sokol Rudná|Rudná|STC;SK Florbal Benešov|Benešov|STC;Banes Florbal Soběslav|Soběslav|JHC;Olymp Florbal|Praha|PHA;T.B.C. Králův Dvůr|Králův Dvůr|STC;TJ Centropen Dačice|Dačice|JHC;FA České Budějovice|České Budějovice|JHC`,
L4C:`IBK Holice|Holice|PAK;Orel Rtyně v Podkrkonoší|Rtyně v Podkrkonoší|HKK;FBŠ Všestary|Všestary|HKK;HAGA Pardubice|Pardubice|PAK;FBC Trutnov Šelma|Trutnov|HKK;TJ Sokol Dvůr Králové|Dvůr Králové nad Labem|HKK;FBC Pitbulls Kolín|Kolín|STC;Florbal Primátor Náchod B|Náchod|HKK;FBK Jičín|Jičín|HKK;TJ Sokol Jaroměř|Jaroměř|HKK;TJ Sokol Královské Vinohrady B|Praha|PHA;FBC KAMAT Dobruška|Dobruška|HKK`,
L4D:`FBC Mohelnice|Mohelnice|OLK;Aligators Klobouky|Klobouky u Brna|JHM;Florbal Erupting Dragons|Havlíčkův Brod|VYS;FbK Orlicko-Třebovsko|Česká Třebová|PAK;TROOPERS B|Brno|JHM;FBC Letohrad|Letohrad|PAK;FBC Gepardi Brno|Brno|JHM;Tigers Hodonín|Hodonín|JHM;Hippos Žďár nad Sázavou|Žďár nad Sázavou|VYS;FBK Atlas Blansko|Blansko|JHM;TJ Hodonice|Hodonice|JHM;Florbal Litomyšl B|Litomyšl|PAK`,
L4E:`MVIL Ostrava|Ostrava|MSK;FbK Horní Suchá|Horní Suchá|MSK;Z.F.K. Petrovice|Petrovice|MSK;FBC Spartak Bílovec|Bílovec|MSK;Kayaku Florbal Vsetín|Vsetín|ZLK;Warriors Nový Jičín|Nový Jičín|MSK;FBC Šternberk|Šternberk|OLK;FBC AGA24 Český Těšín|Český Těšín|MSK;FBC ORCA Krnov|Krnov|MSK;1. FBK Sršni Rožnov|Rožnov pod Radhoštěm|ZLK;FBC Hranice|Hranice|OLK;FBC ZŠ Uničov|Uničov|OLK`};
// regional-league sides that can come up when a club drops out of the Divize
const REGIONAL='FbK Neveklov|Neveklov|STC;Florbal Jesenice|Jesenice|STC;SK Black Dragons|;Las Plantas|;TJ Sokol Dobříš|Dobříš|STC;FbK 1996 Příbram|Příbram|STC';
const parseTeams=s=>s.split(';').map(x=>{const[name,town,reg,year]=x.split('|');return{name,town:town||'',region:REG[reg]||'',year:year?+year:0};});
const TEAMS=Object.fromEntries([...Object.values(TEAM_LISTS),REGIONAL].flatMap(parseTeams).map(t=>[t.name,t]));
const namesIn=id=>parseTeams(TEAM_LISTS[id]).map(t=>t.name);
// every name not in use, regional sides first; used when new clubs come up
function freeNames(){
 const used=new Set(G.clubs.map(c=>c.name));
 return[...parseTeams(REGIONAL).map(t=>t.name),...Object.keys(TEAMS)].filter((n,i,a)=>!used.has(n)&&a.indexOf(n)===i);
}
// gives computer clubs the real names of their division, strongest first
function realNames(){
 const spare=[];
 for(const d of DIVS){
  const list=namesIn(d.id).filter(n=>n!==G.clubs[0].name),ids=members(d.id).filter(i=>i).sort((a,b)=>G.clubs[b].level-G.clubs[a].level);
  ids.forEach((i,k)=>{G.clubs[i].name=list[k]||null;if(!list[k])spare.push(G.clubs[i]);});
 }
 spare.forEach(c=>{c.name=freeNames()[0];});
 G.czNames=true;
}
const teamLink=(i,label=G.clubs[i].name)=>`<button class="name" data-team="${i}">${crest(G.clubs[i].name)}${label}</button>`;
const POS_ORDER=['GK','LD','RD','C','LW','RW'];
function teamCard(i){
 const c=G.clubs[i],t=TEAMS[c.name]||{town:c.town},mine=!i,d=divOf(c.div);
 const list=[...(mine?G.squad:c.players)].sort((a,b)=>POS_ORDER.indexOf(a.pos)-POS_ORDER.indexOf(b.pos)||rating(b)-rating(a));
 const avg=f=>list.length?list.reduce((s,p)=>s+f(p),0)/list.length:0,strength=avg(rating).toFixed(1);
 const place=table(c.div).indexOf(c)+1;
 const tile=(k,v,small='')=>`<div><small>${k}</small><b>${v}</b>${small?` <span>${small}</span>`:''}</div>`;
 const listed=new Map(offers().filter(o=>o.club===i).map(o=>[o.p.id,o]));
 // matches against this club so far (yours is the first score)
 const met=mine?[]:(G.results||[]).filter(r=>r.name===c.name),won=met.filter(r=>r.x>r.y).length;
 const points=p=>(p.log||[]).filter(r=>r.season===G.season).reduce((s,r)=>({z:s.z+r.z,b:s.b+(r.b||0)+(r.a||0)}),{z:0,b:0});
 const link=m=>`<tr><td>${m.label}</td><td>${m.home?'H':'A'}</td><td class="left">${teamLink(m.opp)}</td>`;
 const last=pastGames(i).slice(-5),next=nextGames(i);
 const games=(title,rows,none)=>`<section><h3>${title}</h3>${rows.length?`<table>${rows.join('')}</table>`:`<small>${none}</small>`}</section>`;
 const fx=`<div class="tc-fx">${games('Last 5 matches',last.map(m=>link(m)+`<td>${m.x===undefined?'<span title="Result not recorded">–</span>':`<b class="res ${m.x>m.y?'w':'l'}">${m.x}:${m.y}${m.ot?' OT':''}</b>`}</td></tr>`),'No matches played yet.')}
 ${games('Next 5 matches',next.map(m=>link(m)+'</tr>'),G.po&&!G.po.done?'Out of the play-offs.':'No matches left this season.')}</div>`;
 const status=p=>{if(mine)return`<button class="mini" data-card="${p.id}">Profile</button>`;
  const o=listed.get(p.id),why=o?blocked(o):'Not for sale or loan';
  return`<button class="mini${why?'':' blue'}" data-teamtalk="${p.id}" ${why?`disabled title="${why}"`:`title="Listed for ${o.type}"`}>Negotiate</button>`;};
 const row=p=>{const s=mine?points(p):null;return`<tr><td class="no">${p.num||'–'}</td><td class="left">${face(p,28)}<button class="name" data-card="${p.id}">${p.name}</button>${p.real?'':' <span class="nat">CZ</span>'}</td>
 <td><span class="chip ${p.gk?'gk':p.pos==='LD'||p.pos==='RD'?'def':''}">${p.pos}${p.gk?'':`<small>${p.hand}</small>`}</span></td><td>${p.age}</td><td class="ovr">${rating(p)}</td>
 ${mine?`<td>${s.z}</td><td>${p.gk?'':s.b}</td>`:`<td>${potText(p)}</td><td>${eur(value(p))}</td>`}<td>${status(p)}</td></tr>`;};
 return`<div class="shade" data-close="1"><div class="player teamcard" role="dialog" aria-label="${c.name}">
 <div class="tc-head">${crest(c.name,54)}<div><h2>${c.name}</h2><small>${mine?'Your club · ':''}${t.town||'Town not known'} · ${d.name} · strength ${strength} · ${place}. place, ${c.pts} pts</small></div><button data-close="1" aria-label="Close">✕</button></div>
 <details class="tc-info"><summary><span>Club info</span><span>squad strength ${Math.round(strength)}</span></summary>
 <div class="tc-tiles">${tile('Country',COUNTRY)}${tile('Region',t.region||'Not known')}${tile('Town',t.town||'Not known')}${tile('Founded',t.year||(mine&&c.own!==false?'Your own club':'Not checked yet'))}</div></details>
 <div class="tc-tiles">${tile('Position',place+'. place')}${tile('Points',c.pts,`(${c.p} games)`)}${tile('Score',c.gf+':'+c.ga)}${tile('Strength',strength)}${tile('Squad value',eur(list.reduce((s,p)=>s+value(p),0)))}</div>
 <div class="tc-tiles">${tile('Stadium',hallName(i))}${tile('Capacity',clubCapacity(i))}${tile('Average attendance',clubCrowd(i)??'–',clubCrowd(i)===null?'no home games yet':crowdIsReal(i)?'(real, 2026/27)':`(${Math.round(clubCrowd(i)/clubCapacity(i)*100)}%)`)}</div>
 ${hall3d(i)}
 ${mine?'':`<p class="tc-line"><small>Against us this season</small>${met.length?`<b>${won}–${met.length-won}</b>${met.map(r=>`<i class="${r.x>r.y?'w':'l'}">${r.home?'H':'A'} ${r.x}:${r.y}</i>`).join('')}`:'<span>not played yet</span>'}</p>`}
 ${fx}
 <div class="scroll"><table class="tc-squad"><tr><th>#</th><th class="left">Player</th><th>Pos</th><th>Age</th><th title="Overall rating">OVR</th>${mine?'<th title="Games this season">GP</th><th title="Points this season">PTS</th>':'<th title="Potential">Pot</th><th>Value</th>'}<th>Status</th></tr>${list.map(row).join('')}</table></div></div></div>`;
}
