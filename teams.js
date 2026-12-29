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
 const avg=f=>list.length?list.reduce((s,p)=>s+f(p),0)/list.length:0,strength=teamRating(list).toFixed(1);
 const place=table(c.div).indexOf(c)+1;
 const tile=(k,v,small='')=>`<div><small>${k}</small><b>${v}</b>${small?` <span>${small}</span>`:''}</div>`;
 const listed=new Map(offers().filter(o=>o.club===i).map(o=>[o.p.id,o]));
 // matches against this club so far (yours is the first score)
 const met=mine?[]:(G.results||[]).filter(r=>r.name===c.name),won=met.filter(r=>r.x>r.y).length;
 const points=p=>(p.log||[]).filter(r=>r.season===G.season).reduce((s,r)=>({z:s.z+r.z,b:s.b+(r.b||0)+(r.a||0)}),{z:0,b:0});
 const link=m=>`<tr><td title="${m.label}">${m.date?dayShort(m.date):m.label}</td><td>${m.home?'H':'A'}</td><td class="left">${teamLink(m.opp)}</td>`;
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
 ${kitRow(c.name,list)}
 <details class="tc-info"><summary><span>Club info</span><span>squad strength ${Math.round(strength)}</span></summary>
 <div class="tc-tiles">${tile('Country',COUNTRY)}${tile('Region',t.region||'Not known')}${tile('Town',t.town||'Not known')}${tile('Founded',t.year||(mine&&c.own!==false?'Your own club':'Not checked yet'))}</div></details>
 <div class="tc-tiles">${tile('Position',place+'. place')}${tile('Points',c.pts,`(${c.p} games)`)}${tile('Score',c.gf+':'+c.ga)}${tile('Strength',strength)}${tile('Squad value',eur(list.reduce((s,p)=>s+value(p),0)))}</div>
 <div class="tc-tiles">${tile('Stadium',hallName(i))}${tile('Capacity',clubCapacity(i))}${tile('Average attendance',clubCrowd(i)??'–',clubCrowd(i)===null?'no home games yet':crowdIsReal(i)?'(real, 2026/27)':`(${Math.round(clubCrowd(i)/clubCapacity(i)*100)}%)`)}</div>
 ${hall3d(i)}
 ${mine?'':`<p class="tc-line"><small>Against us this season</small>${met.length?`<b>${won}–${met.length-won}</b>${met.map(r=>`<i class="${r.x>r.y?'w':'l'}">${r.home?'H':'A'} ${r.x}:${r.y}</i>`).join('')}`:'<span>not played yet</span>'}</p>`}
 ${fx}
 <div class="scroll"><table class="tc-squad"><tr><th>#</th><th class="left">Player</th><th>Pos</th><th>Age</th><th title="Overall rating">OVR</th>${mine?'<th title="Games this season">GP</th><th title="Points this season">PTS</th>':'<th title="Potential">Pot</th><th>Value</th>'}<th>Status</th></tr>${list.map(row).join('')}</table></div></div></div>`;
}

// Kits, as [shirt, trim]. Tatran's three kits follow the user's match photos;
// Chodov plays in blue and white (tn.nova.cz). No goalkeeper colours are known for the other clubs.
// The badge is the game's own or the uploaded one. Sponsors are the game's made-up names, except Tatran's,
// which are written in plain lettering (no sponsor logos) as read from the user's photos.
// each kit is drawn flat, front and back: shirt with shorts, the goalkeeper with long sleeves and trousers
const KIT_NECK='C60 15 40 15 37 6',KIT_BACK='C58 10 42 10 37 6';
const KIT_SHIRT=`M37 6C31 8 24 10 17 13L3 40l15 8 5-10c2 22 0 50-1 68 18 4 38 4 56 0-1-18-3-46-1-68l5 10 15-8-14-27C76 10 69 8 63 6${KIT_NECK}Z`;
const KIT_SHORTS='M23 113q27 4 54 0l6 47-28 3-5-28-5 28-28-3Z';
const GOALIE_PANTS='M23 113q27 4 54 0l-1 68-15 1-11-45-11 45-15-1Z';
// goalkeepers play in long sleeves
const GOALIE_SHIRT=`M37 6C31 8 24 10 17 13L4 86l14 3 7-49c1 22-2 48-3 66 18 4 38 4 56 0-1-18-4-44-3-66l7 49 14-3-13-73C76 10 69 8 63 6${KIT_NECK}Z`;
const kitFill=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const kitLine=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
// from photos. Shirt, back and lower lines: [name, y, size]; shorts: [name, x, y], one leg each side
const TATRAN_NAMES={
 Home:{shirt:[['KONSIT',52,10],['TROLLIUS',63,6],["Dortie's",74,8.5],['Raiffeisen Leasing',84,5.5],['ICP GROUP',93,5.5]],
  shorts:[['YES krabičky',34,130],['XPS network',34,140],['Anglický resort',66,130]]},
 Away:{shirt:[['esa logistika',49,7.5],['LOGISTEED',59,7.5],['KONSIT',70,9],['Raiffeisen Leasing',80,5.5],["Dortie's",92,10]],
  shorts:[['YES krabičky',34,130],['excalibur tours',34,140],['zoom cargo',66,130]]},
 Goalie:{shirt:[['McDavid',23,5],['florbalexpert',42,5],['UNIHOC',58,11]],shorts:[['UNIHOC',34,130],['EVOLAB',66,130]]}
};
const TATRAN_BACK={top:[['UNIHOC',21,8],['florbalexpert',27,5]],bottom:[['HTEST',85,7],['NATUREVIA',94,6],['BÖLLHOFF',103,7]]};
// Tatran's goalkeeper from behind: piping, grey lower legs and the lettering from the photo
const tatranPiping=()=>kitLine('M31 14C22 28 17 56 13 82M69 14c9 14 14 42 18 68M27 58c3 16 2 32 0 48M73 58c-3 16-2 32 0 48','#e9ecf2',.6);
const tatranLegs=()=>kitFill('M24.6 154l18.6-4-5.4 30-13 .8ZM75.4 154l-18.6-4 5.400 30 13 .8Z','#4a4d52')+kitLine('M24 140l23-8M76 140l-23-8M24.6 154l18.600-4M75.4 154l-18.600-4','#e9ecf2',.7);
const sleeveWord=(x,y,turn)=>`<text transform="translate(${x} ${y}) rotate(${turn})" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-weight="700" font-size="3.6" fill="#fff">CORDURA</text>`;
const tatranGoalieBack=(surname,num)=>kitMark('UNIHOC',50,17,4.500,20,'#fff',900)+kitMark('florbalexpert',50,26,6,34,'#fff')
 +kitText(num,50,54,28,40,'#fff',900)+kitText(surname,50,68,11,40,'#fff',900)
 +(LOGOS.get('sponsor:Anglický resort')?kitMark('Anglický resort',50,86,11,40,'#fff'):'<path d="M31 78h7v3q0 4-3.500 4.500Q31 85 31 81ZM34.500 85.500v3M32 89h5" fill="none" stroke="#fff" stroke-width=".9"/>'
 +kitText('Anglický',54,82,6,27,'#fff')+kitText('Resort',54,89,6,21,'#fff'))+kitText('COOLMAX',42,104,3.6,18,'#fff',700)
 +sleeveWord(13.500,62,-80)+sleeveWord(86.500,62,80);
const tatranHem=()=>kitLine('M17.6 154.5l27.7 3M82.4 154.5l-27.7 3','#cf1420',2.4)+kitLine('M18 157.5l27.6 3M82 157.5l-27.6 3','#111',1.6);
const TATRAN_ART={
 // red with black shoulders, collar, cuffs and side wedges, black shorts
 Home:{shorts:'#111111',trim:neck=>kitFill('M37 6C31 8 24 10 17 13l-1.500 3L40 10ZM63 6c6 2 13 4 20 7l1.500 3L60 10Z','#111')+kitFill('M23 45l11 46-4 16.500-8-1.500c.6-16 1.600-40 1-61ZM77 45 66 91l4 16.500 8-1.500c-.6-16-1.600-40-1-61Z','#111')+kitLine('M3.6 38.8l15 8M96.4 38.8l-15 8','#111',3)+kitLine(`M63 6${neck}`,'#111',3)},
 // white with red collar and red and black cuffs, white shorts with the same hem
 Away:{shorts:'#fbfbfb',hem:tatranHem,trim:neck=>kitLine(`M63 6${neck}`,'#cf1420',3.2)+kitLine('M5 36l15 8M95 36l-15 8','#cf1420',3)+kitLine('M3.6 39l15 8M96.4 39l-15 8','#111',2.4)},
 // all black, two pale stripes and white gloves
 Goalie:{shorts:'#151518',trim:(neck,back)=>(back?'':kitLine('M48 14v22M52 14v22M48 88v19M52 88v19','#9aa2b1',1.2))+kitLine(`M63 6${neck}`,'#33363d',3)+kitFill('M4 86l14 3-1 6-5 4-8-3-1-6ZM96 86l-14 3 1 6 5 4 8-3 1-6Z',back?'#2b2e35':'#d5d9e2')}
};
const KITS={'Tatran Střešovice':{home:['#cf1420','#111111'],away:['#fbfbfb','#cf1420'],art:TATRAN_ART,goalie:['#151518','#151518']},
 'FAT PIPE Florbal Chodov':{home:['#1d5fb8','#ffffff'],away:['#ffffff','#1d5fb8']}};
function kitsOf(name){
 const known=KITS[name],[a,b]=hallColours(name);
 const home=known?known.home:[a,b],away=known?known.away:['#ffffff',a];
 // the goalkeeper has to stand out from both
 const goalie=['#f5d21f','#27b36a','#f2711c','#8b4fd1'].find(c=>![...home,...away].some(x=>kitNear(x,c)))||'#f5d21f';
 return{known:!!known,keeper:!!known?.goalie,art:known?.art||{},list:[['Home',home],['Away',away],['Goalie',known?.goalie||[goalie,'#141414']]]};
}
const kitRgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const kitNear=(x,y)=>/^#[0-9a-f]{6}$/i.test(x)&&Math.hypot(...kitRgb(x).map((v,i)=>v-kitRgb(y)[i]))<110;
const sidePanels=c=>kitFill('M23 42l8 3v62l-9-1ZM77 42l-8 3v62l9-1Z',c)+kitLine('M5 36l15 8M95 36l-15 8',c,4);
// the names on a club's kit: your signed sponsors, or made-up ones that stay the same for each other club
function kitSponsors(name){
 if(name===G.clubs[0].name)return SPONSOR_SLOTS.map(([k])=>signedDeal(k)?.name||'');
 const h=nameHash(name);
 return SPONSOR_SLOTS.map((_,i)=>SPONSOR_NAMES[(h+i*7)%SPONSOR_NAMES.length]);
}
// text on a kit, squeezed when it would not fit
const kitText=(t,x,y,size,width,colour,weight=800)=>t?`<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-weight="${weight}" font-size="${size}" fill="${colour}"${t.length*size*.62>width?` textLength="${width}" lengthAdjust="spacingAndGlyphs"`:''}>${t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`:'';
function kitMark(t,x,y,size,width,colour,weight){
 folderLogo('sponsor:'+t);
 const url=LOGOS.get('sponsor:'+t);
 if(!url)return kitText(t,x,y,size,width,colour,weight);
 return`<image href="${url}" x="${x-width/2}" y="${y-size*1.05}" width="${width}" height="${size*1.35}" preserveAspectRatio="xMidYMid meet" style="filter:brightness(0)${colour==='#fff'?' invert(1)':''}"/>`;
}
// Tatran's sponsors, each of which can be given its own logo
const tatranSponsors=()=>[...new Set([...Object.values(TATRAN_NAMES).flatMap(k=>[...k.shirt,...k.shorts]),...TATRAN_BACK.top,...TATRAN_BACK.bottom].map(r=>r[0]))].sort((a,b)=>a.localeCompare(b,'cs'));
function sponsorLogoBox(){
 if(!isOwner||!logoStore||!logoFiles)return'';
 const list=tatranSponsors(),esc2=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 if(!list.includes(logoTeam.slice(8))||!logoTeam.startsWith('sponsor:'))logoTeam='sponsor:'+list[0];
 const done=list.filter(n=>logoDocs['sponsor:'+n]);
 return`<details class="tc-logos" ${logoNote||done.length?'open':''}><summary>Sponsor logos <small>only you can upload</small></summary>
 <p>Use a picture with a see-through background. It is printed white on dark kits and black on white ones. Upload only logos you are allowed to use; everyone who opens the game signed in to Claude sees them.</p>
 <div class="filters"><label>Sponsor<select data-logoteam="1">${list.map(n=>`<option value="${esc2('sponsor:'+n)}" ${'sponsor:'+n===logoTeam?'selected':''}>${esc2(n)}</option>`).join('')}</select></label>
 <label>Picture<input type="file" id="logoFile" accept="image/png,image/webp,image/svg+xml"></label><button class="go" data-logoup="1">Upload logo</button></div>
 ${logoNote?`<b>${esc2(logoNote.replace('sponsor:',''))}</b>`:''}
 ${done.map(n=>`<button class="mini" data-logodel="${esc2('sponsor:'+n)}">Remove ${esc2(n)}</button>`).join(' ')}</details>`;
}
const inkOn=c=>{if(!/^#[0-9a-f]{6}$/i.test(c))return'#fff';const[r,g,b]=kitRgb(c);return r*.3+g*.59+b*.11>150?'#111':'#fff';};
// a long name goes on two lines, split at the space nearest the middle
function kitLines(t,x,y,size,width,colour,weight){
 const cuts=[...t.matchAll(/ /g)].map(m=>m.index);
 if(!cuts.length||t.length*size*.6<=width)return kitText(t,x,y,size,width,colour,weight);
 const at=cuts.sort((a,b)=>Math.abs(a-t.length/2)-Math.abs(b-t.length/2))[0];
 return kitText(t.slice(0,at),x,y,size,width,colour,weight)+kitText(t.slice(at+1),x,y+size*1.05,size,width,colour,weight);
}
function kitBadge(name,x,y){
 const html=crest(name,9),url=LOGOS.get(name);
 return url?`<image href="${url}" x="${x}" y="${y}" width="14" height="14"/>`:`<g transform="translate(${x} ${y})">${html}</g>`;
}
// the wearer's name and number, for a kit that is a picture: where they go on each half
function kitPrint(name,label,player){
 if(!player)return[];
 const surname=player.name.split(' ').pop().toUpperCase(),num=String(player.num||(label==='Goalie'?1:10));
 const own=name==='Tatran Střešovice'&&label==='Goalie';
 return[{back:false,t:num,x:37,y:32,size:8,width:11},
  {back:true,t:surname,x:50,y:own?68:38,size:own?11:9,width:own?40:48},
  {back:true,t:num,x:50,y:own?54:73,size:own?28:34,width:own?40:46}];
}
const kitPicture=(file,label,print)=>`<svg class="kitfile" viewBox="0 0 206 186" role="img" aria-label="${label} kit"><image href="${file}" width="206" height="186"/><g stroke="#111" stroke-width="1.2" paint-order="stroke">${print.map(r=>kitText(r.t,r.x+(r.back?106:0),r.y,r.size,r.width,'#fff',900)).join('')}</g></svg>`;
// who is on the back: the club's best grown-up player for that position
function kitPlayer(list,keeper,name){
 const fit=list.filter(p=>!!p.gk===keeper&&p.age>=18).sort((a,b)=>rating(b)-rating(a));
 // Tatran's goalie kit is Kříž's, as in the photo, while he is at the club
 return keeper&&name==='Tatran Střešovice'&&fit.find(p=>p.name.endsWith(' Kříž'))||fit[0];
}
function kitSvg(name,label,[body,trim],art,player,back){
 const tatran=name==='Tatran Střešovice';
 const goalie=label==='Goalie',[main,hall,local1,local2]=kitSponsors(name);
 const shape=(goalie?GOALIE_SHIRT:KIT_SHIRT).replace(KIT_NECK,back?KIT_BACK:KIT_NECK),neck=back?KIT_BACK:KIT_NECK;
 const legs=goalie?GOALIE_PANTS:KIT_SHORTS,lower=art?.shorts||(goalie?body:trim);
 const ink=inkOn(body),low=inkOn(lower),edge=d=>kitLine(d,'#aab2c2',.8);
 const lines=(rows,width)=>rows.map(([t,y,size])=>kitMark(t,50,y,size,width,ink,800)).join('');
 // his number from the squad numbers
 const num=player?.num||(goalie?1:10);
 let print;
 if(back){
  const surname=player?player.name.split(' ').pop().toUpperCase():'';
  print=tatran&&goalie?tatranPiping()+tatranLegs()+tatranGoalieBack(surname,String(num)):(tatran&&!goalie?lines(TATRAN_BACK.top,36):'')+kitText(surname,50,38,9,48,ink,900)+kitText(String(num),50,73,34,46,ink,900)+(tatran&&!goalie?lines(TATRAN_BACK.bottom,38):'');
 }else{
  const own=tatran?TATRAN_NAMES[label]:null;
  print=kitText(String(num),37,32,8,11,ink)+kitBadge(name,56,23)+(own?lines(own.shirt,41)+own.shorts.map(([t,x,y])=>kitMark(t,x,y,5,22,low,800)).join('')
   :`${kitLines(main,50,50,9,41,ink,900)}${kitText(hall,50,74,7,38,ink)}${kitText(local1,50,86,6,34,ink,700)}${kitText(local2,50,97,6,34,ink,700)}`);
 }
 return`<svg class="kit" viewBox="0 0 100 186" aria-hidden="true">${kitFill(legs,lower)}${goalie?'':art?.hem?art.hem():''}${edge(legs)}${kitFill(shape,body)}${art?art.trim(neck,back):(goalie?'':sidePanels(trim))+kitLine(`M63 6${neck}`,trim,3.2)}
 ${print}${edge(shape)}</svg>`;
}

// Website copy only: pictures in kits/<league>/<team>/ replace the drawn kit.
const KIT_FOLDERS={'1-liga':'ask-orka-stara-boleslav asper-sumperk black-angels butchis fbc-vikings-koprivnice fbs-olomouc fbs-slavia-plzen florbal-respect-hradec-kralove panthers-otrokovice tj-sokol-kralovske-vinohrady tj-znojmo torpedo-havirov wizards-praha-10 zlin-lions',
 'divize-a':'fbc-barracudas-slany fbc-ceska-lipa-b fbc-ddm-kati-kadan fbc-panthers-liberec fd-teplice florbal-jablonec mocni-tuleni-podborany sc-florbal-cheb sk-bivoj-litvinov sk-slavia-praha-florbal t-k-s-sokol-koberovy t-k-s-tj-turnov',
 'divize-b':'banes-florbal-sobeslav fa-ceske-budejovice fbc-plzen fbc-stiri-ceske-budejovice fbc-strakonice fbs-florbal-bohemians florbal-jindrichuv-hradec olymp-florbal sk-florbal-benesov sokol-rudna t-b-c-kraluv-dvur tj-centropen-dacice',
 'divize-c':'fbc-kamat-dobruska fbc-pitbulls-kolin fbc-trutnov-selma fbk-jicin fbs-vsestary florbal-primator-nachod-b haga-pardubice ibk-holice orel-rtyne-v-podkrkonosi tj-sokol-dvur-kralove tj-sokol-jaromer tj-sokol-kralovske-vinohrady-b',
 'divize-d':'aligators-klobouky fbc-gepardi-brno fbc-letohrad fbc-mohelnice fbk-atlas-blansko fbk-orlicko-trebovsko florbal-erupting-dragons florbal-litomysl-b hippos-zdar-nad-sazavou tigers-hodonin tj-hodonice troopers-b',
 'divize-e':'1-fbk-srsni-roznov fbc-aga24-cesky-tesin fbc-hranice fbc-orca-krnov fbc-spartak-bilovec fbc-sternberk fbc-zs-unicov fbk-horni-sucha kayaku-florbal-vsetin mvil-ostrava warriors-novy-jicin z-f-k-petrovice',
 'narodni-liga-vychod':'1-fbk-eagles-orlova fbc-intevo-trinec fbc-letka fbc-prerov fbk-spartak-hluk florbal-litomysl florbal-primator-nachod ftc-vysoke-myto hornets-brno sokol-brno-i-gullivers spartak-pelhrimov troopers',
 'narodni-liga-zapad':'att-gorily-plzen fat-pipe-start98 fbc-doswich-milevsko fbc-draci-ricany fbc-lisky-pisek fbc-vhst-kutna-hora floorball-club-falcon florbal-decin florbal-tj-kobylisy gms-florbal-chomutov kralupy-wolves panthers-praha',
 'superliga':'1-sc-vitkovice acema-sparta-praha ba-sokoli-pardubice bulldogs-brno fat-pipe-florbal-chodov fbc-ceska-lipa fbc-liberec fbc-ostrava florbal-mb florbal-usti florbal-vary-bohemians hattrick-brno kanonyri-kladno tatran-stresovice'};
const KIT_FILES=new Map();
let kitTimer=0;
// a kit file that came with the game carries a mark of its own content; while that still fits,
// the file is untouched and the card draws the kit itself, with today's names and numbers
const kitUntouched=text=>{const m=text.match(/ data-made="(\d+)"/);return!!m&&nameHash(text.replace(m[0],'').replace(/\s/g,''))===+m[1];};
// the same for the png files that came with the game: kits/made.json holds a mark of each
let kitMade=null;
const byteHash=bytes=>{let h=2166136261;for(const x of bytes)h=Math.imul(h^x,16777619);return h>>>0;};
function kitShipped(url){
 kitMade=kitMade||fetch('kits/made.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
 return Promise.all([kitMade,fetch(url,{cache:'no-cache'}).then(r=>r.arrayBuffer())]).then(([made,file])=>made[url]===byteHash(new Uint8Array(file))).catch(()=>false);
}
function kitBase(name,label){
 const team=logoFile(name),league=Object.keys(KIT_FOLDERS).find(l=>KIT_FOLDERS[l].split(' ').includes(team))
  ||logoFile(divOf(G.clubs.find(c=>c.name===name).div).name);
 return`kits/${league}/${team}/${label.toLowerCase()}`;
}
// the address of a changed or added kit picture, or null when the game's own drawing applies
function kitLoad(name,label){
 if(typeof Image==='undefined'||window.claude)return Promise.resolve(null);
 const base=kitBase(name,label);
 return new Promise(done=>{
  const attempt=([ext,...rest])=>{
   if(ext){const img=new Image(),url=`${base}.${ext}`;img.onload=()=>{
    if(ext!=='png'||!location.protocol.startsWith('http'))return done(url);
    kitShipped(url).then(same=>same?attempt(rest):done(url));
   };img.onerror=()=>attempt(rest);img.src=url;return;}
   if(!location.protocol.startsWith('http'))return done(null);
   fetch(base+'.svg').then(r=>r.ok?r.text():null).then(t=>done(t&&!kitUntouched(t)?base+'.svg':null)).catch(()=>done(null));
  };
  attempt(['png','jpg']);
 });
}
function kitFile(name,label){
 if(typeof Image==='undefined'||window.claude)return null;
 const base=kitBase(name,label);
 if(KIT_FILES.has(base))return KIT_FILES.get(base);
 KIT_FILES.set(base,null);
 const use=url=>{KIT_FILES.set(base,url);clearTimeout(kitTimer);kitTimer=setTimeout(redraw,150);};
 kitLoad(name,label).then(url=>{if(url)use(url);});
 return null;
}

function kitRow(name,list){
 const k=kitsOf(name);
 return`<div class="tc-kits"><div class="kits">${k.list.map(([label,c])=>{const p=kitPlayer(list,label==='Goalie',name),file=kitFile(name,label);return`<figure><div>${file?kitPicture(file,label,kitPrint(name,label,p)):[false,true].map(back=>kitSvg(name,label,c,k.art[label],p,back)).join('')}</div><figcaption>${label}</figcaption></figure>`;}).join('')}</div><small>${name==='Tatran Střešovice'?'Sponsor names from your photos':'Made-up sponsors'}${k.keeper?'':` · ${k.known?'goalie':'real kit'} colours not confirmed`}</small>${name==='Tatran Střešovice'?sponsorLogoBox():''}</div>`;
}
