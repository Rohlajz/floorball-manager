// Settings: only the artifact's owner gets this page. Names are saved in this browser,
// uploaded logos are shared with everyone who opens the game while signed in.
let isOwner=false,renameError='',logoNote='',logoTeam='',logoStore=null,logoFiles=null;
const logoDocs={};
// kit pictures the owner has loaded from the website zip: team name -> {Home:{id,mark},...}
const KIT_UPLOADS=new Map();
let kitNote='';
const kitAsset=(name,label)=>{const k=KIT_UPLOADS.get(name)?.[label];return k?'/_blob/'+k.id:null;};
const redraw=()=>{if(typeof render==='function'&&state==='off')render();};
(async()=>{
 try{const user=await window.claude?.use('user');isOwner=(await user?.isOwner())??false;}catch(e){isOwner=false;}
 if(isOwner)redraw();
})();
(async()=>{
 try{
  logoStore=await window.claude?.use('db');
  logoStore?.collection('logos').onSnapshot(snap=>{
   for(const k in logoDocs)delete logoDocs[k];
   LOGOS.clear();KIT_UPLOADS.clear();
   for(const d of snap.docs){
    const v=d.data();
    if(v&&typeof v.team==='string'&&/^[\w-]+$/.test(v.id)){logoDocs[v.team]=v.id;LOGOS.set(v.team,'/_blob/'+v.id);}
    if(v&&typeof v.kit==='string'&&v.files){
     const set={};
     for(const label of['Home','Away','Goalie'])if(/^[\w-]+$/.test(v.files[label]?.id||''))set[label]=v.files[label];
     KIT_UPLOADS.set(v.kit,set);
    }
   }
   redraw();
  },()=>{});
 }catch(e){logoStore=null;}
 try{logoFiles=await window.claude?.use('assets');}catch(e){logoFiles=null;}
 if(isOwner)redraw();
})();
// photos and large pictures are scaled down to 256 pixels
async function smallImage(file){
 if(file.type==='image/svg+xml')return file;
 const img=await createImageBitmap(file),k=Math.min(1,256/Math.max(img.width,img.height));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('Could not read the picture.')),'image/png'));
}
async function uploadLogo(){
 if(!isOwner||!logoStore||!logoFiles)return;
 const file=$('logoFile').files[0],team=logoTeam;
 if(!team||!file){logoNote='Choose a team and a picture first.';return redraw();}
 logoNote='Uploading…';redraw();
 try{
  const old=logoDocs[team],saved=await logoFiles.upload(await smallImage(file));
  await logoStore.collection('logos').doc('t'+nameHash(team)).set({team,id:saved.id});
  if(old)logoFiles.delete(old).catch(()=>{});
  logoNote=`Logo saved for ${team}.`;
 }catch(e){logoNote='The logo was not saved: '+String(e.message||e).replace(/[<>&]/g,'');}
 redraw();
}
async function removeLogo(team){
 if(!isOwner||!logoStore)return;
 try{
  const old=logoDocs[team];
  await logoStore.collection('logos').doc('t'+nameHash(team)).delete();
  if(old)logoFiles?.delete(old).catch(()=>{});
  logoNote=`Logo removed for ${team}.`;
 }catch(e){logoNote='The logo was not removed.';}
 redraw();
}
// takes every team's kit pictures out of the website zip; the ones that only came with the game are left out
async function uploadKits(){
 if(!isOwner||!logoStore||!logoFiles)return;
 const file=$('kitZip').files[0];
 if(!file){kitNote='Choose the website zip first.';return redraw();}
 const show=t=>{kitNote=t;redraw();};
 show('Reading the zip…');
 try{
  const files=await zipEntries(file);
  const bytes=async f=>f.method?new Uint8Array(await new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()):f.data;
  const madeName=Object.keys(files).find(n=>n.endsWith('kits/made.json'));
  const made=madeName?JSON.parse(new TextDecoder().decode(await bytes(files[madeName]))):{};
  const teams=new Map(G.clubs.map(c=>[logoFile(c.name),c.name])),found=new Map();
  for(const path in files){
   const m=path.match(/(kits\/[^/]+\/([^/]+)\/(home|away|goalie)\.png)$/),name=m&&teams.get(m[2]);
   if(!name)continue;
   const data=await bytes(files[path]),mark=byteHash(data);
   if(made[m[1]]===mark)continue;
   if(!found.has(name))found.set(name,[]);
   found.get(name).push({label:m[3][0].toUpperCase()+m[3].slice(1),data,mark});
  }
  if(!found.size)return show('No kit pictures of your own were found in that zip.');
  let done=0;
  for(const[name,list]of found){
   show(`Uploading kits… ${++done}/${found.size}`);
   const set={...KIT_UPLOADS.get(name)},old=[];
   for(const k of list){
    if(set[k.label]?.mark===k.mark)continue;
    const saved=await logoFiles.upload(new Blob([k.data],{type:'image/png'}));
    if(set[k.label])old.push(set[k.label].id);
    set[k.label]={id:saved.id,mark:k.mark};
   }
   await logoStore.collection('logos').doc('k'+nameHash(name)).set({kit:name,files:set});
   KIT_UPLOADS.set(name,set);
   for(const id of old)logoFiles.delete(id).catch(()=>{});
  }
  show(`Kits saved for ${found.size} teams.`);
 }catch(e){show('The kits were not saved: '+String(e.message||e).replace(/[<>&]/g,''));}
}
async function removeKit(name){
 if(!isOwner||!logoStore)return;
 try{
  const set=KIT_UPLOADS.get(name)||{};
  await logoStore.collection('logos').doc('k'+nameHash(name)).delete();
  KIT_UPLOADS.delete(name);
  for(const k of Object.values(set))logoFiles?.delete(k.id).catch(()=>{});
  kitNote=`Kits removed for ${name}.`;
 }catch(e){kitNote='The kits were not removed.';}
 redraw();
}
function kitCard(){
 const esc2=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 return`<div class="card"><h2>Team kits <small>only you can upload</small></h2>
 <p>Choose the website zip. The kit pictures in it are put on their teams, for everyone who opens the game signed in to Claude. Upload only pictures you are allowed to use.</p>
 ${logoStore&&logoFiles?`<div class="filters"><label>Website zip<input type="file" id="kitZip" accept=".zip,application/zip"></label><button class="go" data-kitup="1">Load kits</button></div>`:'<b>Uploading is not available in this view. Open the game from your claude.ai link while signed in.</b>'}
 ${kitNote?`<b>${esc2(kitNote)}</b>`:''}
 ${KIT_UPLOADS.size?`<table>${[...KIT_UPLOADS.keys()].sort((a,b)=>a.localeCompare(b,'cs')).map(n=>`<tr><td class="left">${crest(n,28)}${esc2(n)}</td><td><button data-kitdel="${esc2(n)}">Remove</button></td></tr>`).join('')}</table>`:''}</div>`;
}
function logoCard(){
 const names=G.clubs.map(c=>c.name).filter(n=>mainName(n)===n).sort((a,b)=>a.localeCompare(b,'cs'));
 if(!names.includes(logoTeam))logoTeam=G.clubs[0].name;
 const esc2=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 return`<div class="card"><h2>Team logos <small>only you can upload</small></h2>
 <p>Everyone who opens the game signed in to Claude sees the logos you upload. Upload only logos you are allowed to use.</p>
 ${logoStore&&logoFiles?`<div class="filters"><label>Team<select data-logoteam="1">${names.map(n=>`<option value="${esc2(n)}" ${n===logoTeam?'selected':''}>${esc2(n)}</option>`).join('')}</select></label>
 <label>Picture<input type="file" id="logoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>
 <button class="go" data-logoup="1">Upload logo</button></div>`:'<b>Uploading is not available in this view. Open the game from your claude.ai link while signed in.</b>'}
 ${logoNote?`<b>${esc2(logoNote)}</b>`:''}
 ${Object.keys(logoDocs).length?`<table>${Object.keys(logoDocs).sort().map(n=>`<tr><td class="left">${crest(n,28)}${esc2(n)}</td><td><button data-logodel="${esc2(n)}">Remove</button></td></tr>`).join('')}</table>`:''}</div>`;
}
// every player in this career as a spreadsheet file
let namesNote='';
function namesRows(){
 const rows=[['Name','New name','Position','Age','Nationality','Team','League','Squad','Number','Rating','Potential','Player type','ID']];
 const add=(i,list,squad)=>{const c=i===null?null:G.clubs[i];for(const p of list||[])rows.push([p.name,'',POSNAME[p.pos]||p.pos,p.age,nationality(p),c?c.name:'',c?divOf(c.div)?.name||'':'',squad,p.num||'',rating(p),i===0?Math.max(p.pot,rating(p)):String(potText(p)),p.renamed?'Renamed':p.real?'Real':'Made-up',p.id]);};
 G.clubs.forEach((c,i)=>{add(i,i?c.players:G.squad,'First team');add(i,c.youth,'Youth');});
 for(const l of G.loanedOut||[])add(0,[l.p],'On loan at '+l.to);
 add(null,G.market,'Free agent');
 return rows;
}
async function downloadNames(){
 if(!isOwner)return;
 try{
  const downloads=await window.claude?.use('downloads');
  if(!downloads){namesNote='Downloading is not available in this view. Open the game from your claude.ai link while signed in.';return redraw();}
  await downloads.save({filename:'Floorball players.xlsx',data:xlsxBlob('Players',namesRows(),[28,28,16,7,13,28,22,22,9,8,11,13,8])});
  namesNote='';
 }catch(e){namesNote='The file was not saved.';}
 redraw();
}
// names typed in the "New name" column of the downloaded file
function renameFromRows(rows){
 const head=rows[0]||[],col=n=>head.indexOf(n),from=col('Name'),to=col('New name'),id=col('ID');
 if(from<0||to<0||id<0)return'This is not the player list from this page. Download it again, then type in the New name column.';
 const where=new Map(),add=(list,club)=>{for(const p of list||[])where.set(p.id,{p,club});};
 G.clubs.forEach((c,i)=>{add(i?c.players:G.squad,c);add(c.youth,c);});
 add((G.loanedOut||[]).map(l=>l.p),G.clubs[0]);add(G.market);
 let done=0,young=0,other=0,taken=0;
 for(const row of rows.slice(1)){
  const name=cleanName(row[to]||'');if(!name)continue;
  const hit=where.get(+row[id]);
  if(hit&&hit.p.name===name)continue;
  if(!hit||hit.p.name!==row[from]){other++;continue;}
  const{p,club}=hit;
  // children's names are not put into the game
  if(p.age<18){young++;continue;}
  const mates=club?[...(club===G.clubs[0]?G.squad:club.players||[]),...(club.youth||[])]:[];
  if(mates.some(q=>q!==p&&q.name===name)){taken++;continue;}
  p.name=name;p.real=p.renamed=true;delete p.history;done++;
 }
 const out=[`${done} player${done===1?'':'s'} renamed.`];
 if(young)out.push(`${young} skipped: under 18.`);
 if(taken)out.push(`${taken} skipped: another player in that club has the name.`);
 if(other)out.push(`${other} skipped: the row does not match a player in this career.`);
 return out.join(' ');
}
let uploadNote='';
async function uploadNames(){
 if(!isOwner)return;
 const file=$('namesFile').files[0];
 if(!file){uploadNote='Choose the Excel file first.';return redraw();}
 try{uploadNote=renameFromRows(await xlsxRows(file));save();}
 catch(e){uploadNote='The file could not be read. Save it as an Excel workbook (.xlsx) and try again.';}
 redraw();
}
function namesCard(){
 return`<div class="card"><h2>Player list file</h2><p>Every player in this career as an Excel table with separate, filterable columns. Ratings are made up by the game, for real players too.</p><button class="go" data-names="1">Download player list</button>${namesNote?`<p><b>${namesNote}</b></p>`:''}
 <h2>Upload names</h2><p>Type new names in the <b>New name</b> column of that file, save it and upload it here. The names stay in this browser only. Use names of adults who agreed; players under 18 are skipped.</p>
 <div class="filters"><label>Excel file<input type="file" id="namesFile" accept=".xlsx"></label><button class="go" data-namesup="1">Upload names</button></div>${uploadNote?`<p><b>${uploadNote}</b></p>`:''}</div>`;
}
function settingsPage(){
 const row=(p,youth)=>`<tr><td class="left"><input id="name${p.id}" value="${p.name}" maxlength="30" aria-label="Name of ${p.name}"> ${youth?'<small>youth</small>':''}</td><td>${p.pos}</td><td>${p.age}</td><td><button data-rename="${p.id}">Rename</button></td></tr>`;
 return namesCard()+ratingsCard()+kitCard()+logoCard()+`<div class="card scroll"><h2>Rename players <small>only you see this page</small></h2><p>Change a player's name and press Rename. New names are saved in this browser only.</p>${renameError?`<b>${renameError}</b>`:''}
 <table><tr><th class="left">Player</th><th>Position</th><th>Age</th><th></th></tr>${G.squad.map(p=>row(p)).join('')}${G.clubs[0].youth.map(p=>row(p,true)).join('')}</table></div>`;
}
function renamePlayer(id){
 if(!isOwner)return;
 const all=[...G.squad,...G.clubs[0].youth],p=all.find(q=>q.id===id),name=cleanName($('name'+id).value);
 renameError='';
 if(!p||name===p.name)return;
 if(!name){renameError='Type a name first.';return;}
 if(all.some(q=>q!==p&&q.name===name)){renameError='Another player in your club already has that name.';return;}
 // a renamed player gets no made-up personal facts, like a real one
 p.name=name;p.real=p.renamed=true;delete p.history;
}
