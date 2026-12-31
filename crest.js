// original crests made from each team's initials; none copies a real club logo
const CREST_COLORS=[['#c8323c','#ffffff'],['#1f5fbf','#ffffff'],['#17805a','#ffffff'],['#f2b417','#14161c'],['#6b3fb5','#ffffff'],['#e86a1c','#14161c'],['#0f8a99','#ffffff'],['#222a3a','#ffc400'],['#8c1f4b','#ffffff'],['#e8edf4','#1b3a6b'],['#3a7d22','#fff3b0'],['#0b3d91','#ffd23f']];
const CREST_SHAPES=[
 'M4 4H36V21C36 30 29 35 20 38C11 35 4 30 4 21Z',
 'M20 2A18 18 0 1 1 19.9 2Z',
 'M20 2L36 11V29L20 38L4 29V11Z',
 'M10 3H30Q37 3 37 10V30Q37 37 30 37H10Q3 37 3 30V10Q3 3 10 3Z',
 'M11 3H29L37 11V29L29 37H11L3 29V11Z'];
const CREST_SKIP=/^(fbc|fbk|fbš|fsc|tj|sk|sc|fk|fc|z\.f\.k\.|florbal|floorball|sportovní|klub|the|v|nad|pod)$/i;
const CRESTS=new Map(),LOGOS=new Map();
function nameHash(name){let h=2166136261;for(const ch of name){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0;}return h;}
function crestInitials(name){
 const all=name.split(/[\s\-]+/).filter(w=>/^\p{L}/u.test(w)),own=all.filter(w=>!CREST_SKIP.test(w)),w=own.length?own:all;
 if(!w.length)return'?';
 return(w.length===1?w[0].slice(0,2):w.slice(0,3).map(x=>x[0]).join('')).toUpperCase().replace(/[<>&"]/g,'');
}
// Website copy only: a picture in the logos folder, named after the club, replaces its crest.
const logoFile=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const TRIED=new Set(),SEARCH=new Map();
let logoTimer=0;
// a B team and a youth team wear the main team's logo
// reserve teams that do not carry their main club's name: [the main club, which of its teams]
const PAIRED={'Florbal Hradec Králové B':['Florbal Respect Hradec Králové','B'],'AMIX Florbal MB U23 B':['Florbal MB','B'],'FBC Přerov U23 B':['FBC Přerov','B'],
 'FBK Spartak Hluk U23 C':['FBK Spartak Hluk','C'],'FBC Falcons Šternberk B':['FBC Šternberk','B'],'SK K2 Dim Mak Prostějov B':['SK K2 Prostějov','B'],
 'VSK VUT Brno - SHM Újezd u Brna B':['VSK VUT Skurut Hai Brno','B'],'FBC Bestie Česká Lípa C':['FBC Česká Lípa','C'],'FBC Šluknovsko Česká Lípa D':['FBC Česká Lípa','D'],'FBC Novoborsko Česká Lípa E':['FBC Česká Lípa','E'],
 'Panthers Praha Boys':['Panthers Praha','B'],'Panthers Praha C-POWER':['Panthers Praha','C'],'Floorball Club Falcon BU21':['Floorball Club Falcon','B'],'Black Angels Benfika':['BLACK ANGELS','B'],
 'FAT PIPE Traverza B youngstars':['FAT PIPE Traverza','B'],'FBŠ Slavia Plzeň Nedělní Řezané':['FBŠ Slavia Plzeň','C'],'TROOPERS Delta':['TROOPERS','D'],
 'Aligators Sokol Bučovice B':['Aligators Klobouky','B'],'Aligators F.A.T.R. Dubňany C':['Aligators Klobouky','C']};
// a junior team under another name that is a club's second junior side
const JUNIOR_SIDES={'Florbal Hodonín':['Tigers Hodonín','B']};
const PAIR_NAMES=new Map(Object.entries(PAIRED).map(([n,[m,x]])=>[m+'|'+x,n]));
// the main club of a reserve team and its letter, or null for a main club
const pairOf=name=>{if(PAIRED[name])return PAIRED[name];const x=name.slice(-2);return x===' B'||x===' C'?[name.slice(0,-2),x[1]]:null;};
// what a club's B, C, D or E team is called; a D or E team exists only where it is listed above
const reserveName=(main,x)=>PAIR_NAMES.get(main+'|'+x)||(x==='B'||x==='C'?main+' '+x:null);
const mainName=name=>{const a=name.replace(/ (II|U19)$/,'');const other=PAIRED[a]||JUNIOR_SIDES[a];if(other)return other[0];const n=a.replace(/ (B|C)$/,''),known=typeof JRL_MAIN!=='undefined'?JRL_MAIN:{};return known[a]||known[n]||properName(n);};
// the junior lists write some clubs in capitals or without them
let NAME_CASE=null;
function properName(n){
 if(typeof TEAMS==='undefined')return n;
 NAME_CASE=NAME_CASE||new Map(Object.keys(TEAMS).filter(k=>!/ (B|C)$/.test(k)).map(k=>[k.toLowerCase(),k]));
 const low=n.toLowerCase();return NAME_CASE.get(low)||NAME_CASE.get(low.replace(/^(fbš|fbc) /,''))||n;
}
// the logos folder has one folder for each league, named like the kit folders. A club's logo may
// lie in any of them (it may have moved up or down since, and the cup mixes them all), so its
// own league is looked in first, then the rest, and last the logos folder itself
// regional and district leagues each have their own folder inside one for the whole level
const divFolder=d=>(d.tier===5?'regional-leagues/':d.tier===6?'district-leagues/':'')+logoFile(d.name);
function logoFolders(name){
 const all=[...DIVS.map(divFolder),...(typeof JRL!=='undefined'?Object.keys(JRL).map(k=>logoFile(jrlName(k))):[])];
 const club=typeof G!=='undefined'&&G?.clubs?.find(c=>c.name===name),own=club&&DIVS.find(d=>d.id===club.div);
 // pictures put in the old place, straight under logos, are still found for the club's own league
 const first=own?[divFolder(own),logoFile(own.name)]:[];
 return[...new Set([...first,...all,''])].map(f=>f?f+'/':'');
}
function folderLogo(name){
 if(typeof Image==='undefined'||window.claude||TRIED.has(name))return;
 TRIED.add(name);
 const file=logoFile(name);if(!file)return;
 const urls=['png','jpg','svg'].flatMap(ext=>logoFolders(name).map(folder=>`logos/${folder}${file}.${ext}`));
 let found;SEARCH.set(name,new Promise(done=>found=done));
 const next=([url,...rest])=>{
  if(!url)return found();
  const img=new Image();
  img.onload=()=>{LOGOS.set(name,url);found();clearTimeout(logoTimer);logoTimer=setTimeout(()=>{redraw();const mark=document.querySelector('.brand .logo.own');if(mark&&typeof G!=='undefined')mark.innerHTML=crest(G.clubs[0].name,36);},150);};
  img.onerror=()=>next(rest);
  img.src=url;
 };
 next(urls);
}
// resolves once a club's logo has been found and fetched, or is known not to exist
async function logoReady(name){
 name=mainName(name);folderLogo(name);
 await SEARCH.get(name);
 const url=LOGOS.get(name);
 if(url)await new Promise(done=>{const img=new Image();img.onload=img.onerror=done;img.src=url;});
}
// every logo is drawn half as big again as the size asked for
function crest(name,size=20){
 size=Math.round(size*1.5);
 name=mainName(name);
 folderLogo(name);
 const url=LOGOS.get(name);
 if(url)return`<img class="crest" width="${size}" height="${size}" src="${url}" alt="">`;
 let svg=CRESTS.get(name);
 if(!svg){
  const h=nameHash(name);
  const[a,b]=CREST_COLORS[h%CREST_COLORS.length],shape=CREST_SHAPES[(h>>>8)%CREST_SHAPES.length],t=crestInitials(name);
  const mark=[
   `<path d="M10 10H30" stroke="${b}" stroke-width="2.5"/>`,
   `<circle cx="20" cy="30.5" r="3" fill="${b}"/>`,
   `<path d="${shape}" fill="none" stroke="${b}" stroke-width="1.2" transform="translate(3 3) scale(.85)"/>`,
   `<path d="M12 29H28M15 32.5H25" stroke="${b}" stroke-width="1.6"/>`,
   `<path d="M14 11L20 7L26 11" fill="none" stroke="${b}" stroke-width="2"/>`][(h>>>16)%5];
  svg=`<path d="${shape}" fill="${a}" stroke="${b}" stroke-width="1.6"/>${mark}<text x="20" y="25" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-weight="900" font-size="${t.length>2?11:14}" fill="${b}">${t}</text>`;
  CRESTS.set(name,svg);
 }
 return`<svg class="crest" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${svg}</svg>`;
}
