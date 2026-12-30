// tells whoever has the game open that a newer version has been uploaded to the website.
// version.json on the server says which version is the newest; this file says which one is running.
<<<<<<< HEAD
const GAME_VERSION='2026-12-30.0235';
=======
const GAME_VERSION='2026-12-30.0159';
>>>>>>> fb10fc9308a975025af05392541a04ca4629ba1c
let updateShown='',updateWaiting=null;
// nothing pops up over a match: the notice waits until the player is back in the office
const matchOnScreen=()=>document.getElementById('match')?.style.display==='block';
function showUpdate(latest){
 if(updateShown===latest.version)return;
 if(matchOnScreen()){updateWaiting=latest;return;}
 updateShown=latest.version;updateWaiting=null;
 document.getElementById('update')?.remove();
 const box=document.createElement('div');box.id='update';box.latest=latest;box.setAttribute('role','status');
 box.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:200;width:min(440px,calc(100% - 24px));box-sizing:border-box;padding:14px 16px;background:#101b29;color:#eef3f8;border:2px solid #ffc400;border-radius:14px;box-shadow:0 8px 30px #000a;font-size:14px';
 const add=(tag,text,css='')=>{const e=box.appendChild(document.createElement(tag));e.textContent=text;e.style.cssText=css;return e;};
 add('b','A new version of the game is available','display:block;font-size:16px');
 add('div','Refresh the page to get the new features. Your career is kept.','margin:6px 0');
 if(latest.notes?.length){const list=add('ul','','margin:6px 0;padding-left:18px;max-height:30vh;overflow:auto;opacity:.85');for(const n of latest.notes)list.appendChild(document.createElement('li')).textContent=n;}
 const row=add('div','','display:flex;gap:8px;justify-content:flex-end;margin-top:8px');
 const button=(text,run,css='')=>{const b=row.appendChild(document.createElement('button'));b.textContent=text;b.style.cssText=css;b.onclick=run;};
 button('Later',()=>box.remove());
 // a new address, so that the browser does not show the page it has kept
 button('Refresh now',()=>location.replace(location.pathname+'?v='+encodeURIComponent(latest.version)),'background:#ffc400;color:#14202e;font-weight:700');
 document.body.appendChild(box);
}
async function checkUpdate(){
 try{
  const answer=await fetch('version.json?t='+Date.now(),{cache:'no-store'});
  if(!answer.ok)return;
  const latest=await answer.json();
  if(latest.version&&latest.version!==GAME_VERSION)showUpdate(latest);
 }catch(e){} // opened from a file or offline: nothing to compare with
}
// put the notice away when a match starts, and bring it out when the match screen closes
const matchScreen=document.getElementById('match');
if(matchScreen)new MutationObserver(()=>{
 const box=document.getElementById('update');
 if(matchOnScreen()){if(box){updateWaiting=box.latest;updateShown='';box.remove();}}
 else if(updateWaiting)showUpdate(updateWaiting);
}).observe(matchScreen,{attributes:true,attributeFilter:['style']});
checkUpdate();
setInterval(checkUpdate,5*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate();});
