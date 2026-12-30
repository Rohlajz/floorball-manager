// People for the 3D view: jointed figures with a shaped body, a face, hair, hands and shoes.
// A figure stands on y=0 and faces +x.
const SKINS=[0xf6d3b8,0xefc19d,0xe2ab84,0xc98d65,0xa86f4c],HAIRS=[0x1d1712,0x3b2718,0x6b4423,0x9c6b30,0xd6ad5c,0xa4482a];
const UP=new THREE.Vector3(0,1,0),v3=(x,y,z)=>new THREE.Vector3(x,y,z);
// a tapered limb from one point to another
function limb(parent,a,b,ra,rb,mat){
 const d=b.clone().sub(a),len=d.length();
 const m=add(parent,new THREE.CylinderGeometry(rb,ra,len,Math.max(ra,rb)<.03?5:9),mat,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
 m.quaternion.setFromUnitVectors(UP,d.normalize());return m;
}
function ball3(parent,r,mat,at,sx=1,sy=1,sz=1){
 const m=add(parent,new THREE.SphereGeometry(r,...(r<.035?[6,4]:r<.11?[9,6]:[14,10])),mat,at.x,at.y,at.z);m.scale.set(sx,sy,sz);return m;
}
// cloth and skin that catch the light softly; "map" is a painted picture for the surface
const soft=(color,rough=.8,map=null)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:0,map});
const PAINTED=new Map();
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c;}
const css=n=>'#'+n.toString(16).padStart(6,'0');
// random numbers that stay the same for one person
function dice(seed){let h=seed>>>0||7;return()=>{h=Math.imul(h^(h>>>15),2246822519)>>>0;h=(h^(h>>>13))>>>0;return h/4294967296;};}
// the face: front of the head is in the middle of the picture
function facePicture(seed,skin,hair,beard){
 const key=['f',seed,skin,hair,beard].join();
 if(!PAINTED.has(key))PAINTED.set(key,canvas(512,256,g=>{
  const rnd=dice(seed),blob=(x,y,rx,ry,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.globalAlpha=1;};
  const glow=(x,y,r,c,a)=>{const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1;};
  g.fillStyle=css(skin);g.fillRect(0,0,512,256);
  // pores and unevenness
  for(let i=0;i<2600;i++)blob(rnd()*512,rnd()*256,rnd()*1.6+.4,rnd()*1.6+.4,rnd()<.5?'#ffffff':'#7a3b25',.07);
  glow(230,150,18,'#c0504a',.3);glow(282,150,18,'#c0504a',.3);
  const iris=['#3f6f9e','#4d7a52','#6b4a2b','#3a2c22','#7a8894'][Math.floor(rnd()*5)],gap=19+rnd()*4,mouth=163+rnd()*5,wide=11+rnd()*5;
  for(const s of[-1,1]){
   const x=256+s*gap;
   glow(x,123,16,'#5a2e22',.35);
   blob(x,124,9,4.6,'#f3efe9');blob(x,124,3.9,3.9,iris);blob(x,124,1.9,1.9,'#0c0a09');blob(x+1.3,122.6,.9,.9,'#ffffff');
   g.strokeStyle='#3b241c';g.lineWidth=2;g.beginPath();g.moveTo(x-10,124);g.quadraticCurveTo(x,117,x+10,123.5);g.stroke();
   g.strokeStyle='#8a5445';g.lineWidth=1;g.beginPath();g.moveTo(x-8,126);g.quadraticCurveTo(x,130,x+8,126);g.stroke();
   g.strokeStyle=css(hair);g.lineCap='round';g.lineWidth=3.5+rnd();g.beginPath();g.moveTo(x-s*10,113);g.quadraticCurveTo(x+s*2,108,x+s*12,112);g.stroke();
  }
  // shade down the sides of the nose, nostrils, lips
  glow(248,139,9,'#8a4a36',.3);glow(264,139,9,'#8a4a36',.3);blob(251,147,2.4,1.5,'#5e2d22',.7);blob(261,147,2.4,1.5,'#5e2d22',.7);
  if(beard){
   const n=beard===2?2600:900;
   for(let i=0;i<n;i++){const t=rnd()*Math.PI,r=.55+rnd()*.45,x=256+Math.cos(t)*40*r,y=150+Math.sin(t)*45*r;if(Math.abs(x-256)<wide&&Math.abs(y-mouth)<6)continue;g.fillStyle=css(hair);g.globalAlpha=beard===2?.6:.35;g.fillRect(x,y,1.6,beard===2?3:1.6);}
   g.globalAlpha=1;
  }
  g.fillStyle='#a8574f';g.beginPath();g.moveTo(256-wide,mouth);g.quadraticCurveTo(251,mouth-5,256,mouth-2.5);g.quadraticCurveTo(261,mouth-5,256+wide,mouth);g.quadraticCurveTo(256,mouth+8,256-wide,mouth);g.fill();
  g.strokeStyle='#5c2a28';g.lineWidth=1.3;g.beginPath();g.moveTo(256-wide,mouth);g.quadraticCurveTo(256,mouth+2,256+wide,mouth);g.stroke();
 }));
 return PAINTED.get(key);
}
function hairPicture(hair){
 const key='h'+hair;
 if(!PAINTED.has(key))PAINTED.set(key,canvas(256,128,g=>{
  const rnd=dice(hair+1);g.fillStyle=css(hair);g.fillRect(0,0,256,128);
  for(let i=0;i<1500;i++){const x=rnd()*256,y=rnd()*128;g.strokeStyle=rnd()<.5?'#000000':'#ffffff';g.globalAlpha=.16;g.lineWidth=.6+rnd();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y+7,x+1+rnd()*5,y+14);g.stroke();}
 }));
 return PAINTED.get(key);
}
// a skull with a narrower jaw and a chin, instead of a ball
function skull(r){
 const geo=new THREE.SphereGeometry(r,28,22),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const low=Math.max(0,-y/r);
  z*=.9*(1-.36*low*low);x*=x>0?.97-.1*low*low:1.02-.34*low;
  if(x>0&&low>.62)x+=(low-.62)*r*.28;
  p.setXYZ(i,x,y*1.17,z);
 }
 geo.computeVertexNormals();return geo;
}
function head(parent,at,o){
 const g=new THREE.Group();g.position.copy(at);parent.add(g);
 const rnd=dice(o.seed||11),beard=rnd()<.45?(rnd()<.5?2:1):0;
 const face=new THREE.CanvasTexture(facePicture(o.seed||11,o.skinColour,o.hairColour,beard));face.anisotropy=4;
 const faceMat=soft(0xffffff,.62,face);
 limb(g,v3(-.02,-.27,0),v3(-.005,-.08,0),.105,.088,o.skin);
 add(g,skull(.2),faceMat,0,.035,0);
 // nose and ears
 limb(g,v3(.185,.08,0),v3(.222,-.005,0),.014,.028,o.skin);ball3(g,.03,o.skin,v3(.212,-.008,0),.9,.75,1.25);
 for(const s of[-1,1]){ball3(g,.045,o.skin,v3(-.015,.025,s*.178),.8,1.25,.45);ball3(g,.02,soft(0x9a5f4c),v3(-.008,.022,s*.196),.7,1.2,.4);}
 if(o.keeper){
  // a helmet with a cage over the face
  const shell=add(g,new THREE.SphereGeometry(.262,26,16,0,Math.PI*2,0,Math.PI*.56),o.helmet,-.015,.05,0);shell.rotation.z=.42;
  ball3(g,.228,o.helmet,v3(-.065,-.005,0),.8,1.05,1.02);
  const steel=new THREE.MeshStandardMaterial({color:0xd5dbe3,roughness:.3,metalness:.7});
  for(const y of[.03,-.06,-.15])for(const s of[-1,1])limb(g,v3(.265,y,0),v3(.17,y,s*.19),.01,.01,steel);
  for(const z of[-.1,0,.1])limb(g,v3(.256-Math.abs(z)*.6,.12,z),v3(.246-Math.abs(z)*.6,-.17,z),.01,.01,steel);
 }else if(o.style){
  const tex=new THREE.CanvasTexture(hairPicture(o.hairColour)),mat=soft(0xffffff,.9,tex);
  const cap=add(g,new THREE.SphereGeometry(.208,28,16,0,Math.PI*2,0,Math.PI*(o.style===1?.47:.57)),mat,-.008,.052,0);
  cap.scale.set(1.03,o.style===2?1.26:1.19,.98);cap.rotation.z=o.style===1?.36:.55;
  if(o.style===3){ball3(g,.12,mat,v3(-.14,-.03,0),.8,1.55,1.35);const band=add(g,new THREE.TorusGeometry(.2,.014,6,32),soft(0xf4f6f8),-.005,.13,0);band.rotation.x=Math.PI/2;band.rotation.y=.2;}
 }
 return g;
}
// a limb shaped by its muscles: thickness at even steps from one end to the other
function muscle(parent,a,b,radii,mat){
 const d=b.clone().sub(a),len=d.length(),n=radii.length-1;
 const points=radii.map((r,i)=>new THREE.Vector2(r,len*i/n));
 const m=add(parent,new THREE.LatheGeometry(points,11),mat,a.x,a.y,a.z);
 m.quaternion.setFromUnitVectors(UP,d.normalize());return m;
}
// the shirt: hips to collar, wider than it is deep; its picture wraps round it
function torso(parent,mat,width){
 const shape=[[.232,0],[.222,.09],[.214,.18],[.228,.27],[.258,.36],[.296,.45],[.322,.54],[.335,.62],[.318,.7],[.265,.78],[.165,.85],[.095,.9]].map(([r,y])=>new THREE.Vector2(r,y));
 const m=add(parent,new THREE.LatheGeometry(shape,20),mat,0,0,0);m.scale.set(.72*width,1,1.16*width);return m;
}
// a hand closed round the stick, or open in the air
function hand(parent,at,o,along){
 if(o.keeper){ball3(parent,.12,o.glove,at,1.2,.8,1);limb(parent,at,v3(at.x+.15,at.y+.03,at.z),.06,.045,o.glove);return;}
 ball3(parent,.062,o.skin,at,1.05,1,1);
 const axis=(along||v3(.4,-.8,0)).clone().normalize(),out=v3(1,.3,0).normalize(),side=axis.clone().cross(out).normalize();
 for(let i=0;i<4;i++){
  const base=at.clone().add(axis.clone().multiplyScalar((i-1.5)*.03)),tip=base.clone().add(out.clone().multiplyScalar(.072)).add(side.clone().multiplyScalar(.026));
  limb(parent,base,tip,.017,.014,o.skin);ball3(parent,.015,o.skin,tip);
 }
 limb(parent,at,at.clone().add(side.clone().multiplyScalar(-.075)).add(out.clone().multiplyScalar(.035)),.023,.016,o.skin);
}
function arm(parent,shoulder,elbow,to,o,along){
 ball3(parent,.122,o.sleeve,shoulder,1,.95,1);
 if(o.keeper){
  muscle(parent,shoulder,elbow,[.115,.12,.105,.095],o.sleeve);ball3(parent,.096,o.sleeve,elbow);muscle(parent,elbow,to,[.095,.098,.082,.07],o.sleeve);
 }else{
  // short sleeve over the upper arm, bare forearm
  const cuff=shoulder.clone().lerp(elbow,.62);
  muscle(parent,shoulder,cuff,[.118,.115,.098],o.sleeve);muscle(parent,shoulder,elbow,[.096,.104,.09,.068],o.skin);
  ball3(parent,.066,o.skin,elbow);muscle(parent,elbow,to,[.064,.078,.062,.042],o.skin);
 }
 hand(parent,to,o,along);
}
function shoe(parent,at,mat){
 ball3(parent,.095,mat,v3(at.x+.05,at.y,at.z),1.6,.92,1.06);ball3(parent,.08,mat,v3(at.x+.18,at.y-.018,at.z),1.45,.72,1.05);
 ball3(parent,.092,soft(0xd7dce4,.6),v3(at.x+.085,at.y-.066,at.z),2.05,.26,1.06);
 for(const s of[-1,1])limb(parent,v3(at.x+.02,at.y-.02,at.z+s*.099),v3(at.x+.2,at.y+.012,at.z+s*.08),.012,.008,soft(0xf4f6f8,.5));
}
// a stick from the grip to the blade
function stickAt(parent,top,blade,side){
 limb(parent,top,blade,.028,.022,new THREE.MeshStandardMaterial({color:0x10151d,roughness:.35,metalness:.3}));
 limb(parent,top,top.clone().lerp(blade,.22),.04,.04,soft(0xf4f6f8));
 // the blade is hooked towards the forehand: to the left for a player with the right hand low
 // (side 1, blade on his right), to the right for one with the left hand low
 const geo=new THREE.BoxGeometry(.48,.11,.022,14,1,1),at=geo.attributes.position;
 for(let i=0;i<at.count;i++){
  const u=(at.getX(i)+.24)/.48;
  at.setY(i,at.getY(i)*(u>.75?1-(u-.75)*1.4:1));at.setZ(i,at.getZ(i)-side*.15*u*u);
 }
 geo.computeVertexNormals();
 add(parent,geo,soft(0xf4f6f8,.45),blade.x+.22,blade.y>.5?blade.y:.085,blade.z);
}
// pose: 'stick', 'keeper', 'stand' or 'sit'
function human(o){
 const body=new THREE.Group(),upper=new THREE.Group(),swing=new THREE.Group(),legs=[],knees=[],kneel=o.pose==='keeper',keeper=kneel||o.pose==='keeperup',sit=o.pose==='sit';
 const skinColour=SKINS[o.seed===undefined?2:o.seed%5],hairColour=HAIRS[(o.seed>>>3||0)%6];
 o={skin:soft(skinColour,.62),hair:soft(hairColour,.9),skinColour,hairColour,style:o.seed===undefined?1:(o.seed>>>7)%8===0?0:1+(o.seed>>>7)%3,...o,keeper};
 const hip=kneel?.74:sit?.92:1.42,lean=kneel?-.12:sit?-.06:o.pose==='stick'?-.24:-.04;
 upper.position.y=hip;upper.rotation.order='YXZ';upper.rotation.z=lean;body.add(upper);
 // the stick and arms hang from a joint at the shoulders, so that leaning does not push the blade into the floor
 const hold=new THREE.Group();hold.position.set(-Math.sin(lean)*.76,hip+Math.cos(lean)*.76,0);hold.rotation.order='ZXY';hold.userData.y=hold.position.y;body.add(hold);
 swing.position.copy(hold.position).negate();hold.add(swing);
 torso(upper,o.jersey,keeper?1.18:1);
 const collar=add(upper,new THREE.TorusGeometry(.1,.018,8,24),o.sleeve,0,.895,0);collar.rotation.x=Math.PI/2;
 // the slope from the neck to the shoulders
 for(const s of[-1,1])muscle(upper,v3(-.01,.86,s*.05),v3(0,.77,s*.36),[.085,.1,.09],o.sleeve);
 ball3(upper,.235,o.shorts,v3(-.01,.0,0),.78,.75,1.12);
 const band=add(upper,new THREE.TorusGeometry(.232,.016,8,32),o.shorts,0,.015,0);band.rotation.x=Math.PI/2;band.scale.set(.72,1.16,1);
 const neck=head(upper,v3(.015,1.11,0),o);
 // a kneeling goalkeeper's arms and legs turn at the joint, for the saves
 const limbs={arms:[],legs:[]},joint=at=>{const g=new THREE.Group();g.position.copy(at);g.rotation.order='YXZ';body.add(g);return g;};
 if(kneel){
  // on his knees, padded trousers, lower legs folded out behind
  for(const s of[-1,1]){
   const h=v3(0,hip,s*.2),g=joint(h),k=v3(.36,.2,s*.4).sub(h),a=v3(-.4,.14,s*.07).sub(h);
   muscle(g,v3(0,0,0),k,[.2,.215,.19,.165],o.shorts);ball3(g,.185,o.pad,k);muscle(g,k,a,[.15,.14,.115,.095],o.socks);shoe(g,a,o.shoes);
   limbs.legs.push(g);
  }
 }else for(const s of[-1,1]){
  const thigh=new THREE.Group();thigh.position.set(0,hip,s*.17);thigh.rotation.z=sit?1.5:.35;body.add(thigh);
  // a goalkeeper on his feet wears long padded trousers
  const flesh=keeper?o.shorts:o.skin;
  muscle(thigh,v3(0,0,0),v3(0,-.72,0),[.14,.152,.142,.118,.092],flesh);
  muscle(thigh,v3(0,.05,0),v3(0,-.52,0),[.15,.176,.17,.158],o.shorts);
  const knee=new THREE.Group();knee.position.y=-.72;knee.rotation.z=sit?-1.5:-.7;thigh.add(knee);
  ball3(knee,keeper?.14:.092,flesh,v3(.008,0,0),1,1.1,.98);
  muscle(knee,v3(0,0,0),v3(0,-.15,0),keeper?[.14,.13]:[.09,.092],flesh);
  muscle(knee,v3(-.006,-.11,0),v3(0,-.68,0),[.096,.122,.116,.086,.062,.058],o.socks);
  shoe(knee,v3(0,-.69,0),o.shoes);
  legs.push(thigh);knees.push(knee);
 }
 // where the shoulders sit once the body leans
 const shoulder=s=>v3(-Math.sin(lean)*.76,hip+Math.cos(lean)*.76,s*(keeper?.45:.37));
 const bend=(from,to,out)=>from.clone().lerp(to,.5).add(out);
 let poses=null;
 if(o.pose==='stick'){
  const side=o.side,group=()=>{const g=new THREE.Group();swing.add(g);return g;};
  poses={two:group(),reach:group(),guard:group()};
  // the hand furthest from the blade holds the end of the stick
  const grip=(g,top,blade,both)=>{
   const along=blade.clone().sub(top);
   for(const s of both?[-side,side]:[-side]){const to=top.clone().lerp(blade,s===side?.42:.05),from=shoulder(s);arm(g,from,bend(from,to,v3(-.14,-.06,s*.17)),to,o,along);}
   stickAt(g,top,blade,side);
   // where a carried ball lies against the blade
   const spot=new THREE.Object3D();spot.position.set(blade.x+.18,0,blade.z-side*.075);g.add(spot);g.userData.spot=spot;
  };
  // the other arm, free for balance or to hold an opponent off
  const free=(g,to,elbow)=>arm(g,shoulder(side),elbow,to,o);
  grip(poses.two,v3(.42,1.5,-side*.06),v3(1.22,.09,side*.52),true);
  grip(poses.reach,v3(.92,1.42,-side*.04),v3(1.9,.09,side*.5),false);free(poses.reach,v3(-.42,1.62,side*.82),v3(-.1,1.85,side*.68));
  grip(poses.guard,v3(.45,1.45,-side*.14),v3(1.22,.09,side*.52),false);free(poses.guard,v3(.14,1.82,side*1.02),v3(-.1,1.86,side*.74));
  // celebrating: both arms up, the stick held high
  poses.cheer=group();
  const high=s=>v3(.22,hip+1.55,s*.66),shaft=v3(.3,hip+2.7,side*.98);
  for(const s of[-1,1])arm(poses.cheer,shoulder(s),bend(shoulder(s),high(s),v3(.04,-.06,s*.18)),high(s),o,s===side?shaft.clone().sub(high(s)):undefined);
  stickAt(poses.cheer,high(side),shaft,side);
  poses.cheer.userData.spot=poses.cheer;
  // for clapping hands in passing, running or standing in a line: the hand on that side held out and the stick low in the other
  for(const[name,s]of[['fiveL',-1],['fiveR',1]]){
   const g=poses[name]=group(),low=v3(.3,hip+.12,-s*.52),tip=v3(.95,.09,-s*.68);
   arm(g,shoulder(s),v3(0,hip+.66,s*.72),v3(.14,hip+.98,s*1.06),o);
   arm(g,shoulder(-s),v3(-.06,hip+.32,-s*.56),low,o,tip.clone().sub(low));stickAt(g,low.clone().add(v3(-.1,.22,0)),tip,side);
  }
  // a fist in the air, the stick hanging from the other hand
  const hanging=(g,s)=>{const grip=v3(.12,hip+.22,s*.56),foot=v3(.5,.09,s*.8);arm(g,shoulder(s),v3(-.06,hip+.42,s*.58),grip,o,foot.clone().sub(grip));stickAt(g,grip.clone().add(v3(-.08,.18,-s*.04)),foot,side);};
  poses.fist=group();
  arm(poses.fist,shoulder(-side),v3(.3,hip+.82,-side*.62),v3(.22,hip+1.42,-side*.46),o);
  hanging(poses.fist,side);
  // arms thrown round the men on either side
  poses.hug=group();
  arm(poses.hug,shoulder(-side),v3(.3,hip+.74,-side*.72),v3(.86,hip+.86,-side*.46),o);
  arm(poses.hug,shoulder(side),v3(.34,hip+.6,side*.7),v3(.78,hip+.7,side*.34),o);
  stickAt(poses.hug,v3(.76,hip+.72,side*.34),v3(1.0,.09,side*.7),side);
  for(const g of Object.values(poses))g.userData.spot??=g;
  for(const n in poses)poses[n].visible=n==='two';
 }else if(o.pose==='keeperup'){
  // standing with the ball in his hands, then throwing it overarm
  const side=o.side,group=(x,y,z)=>{const g=new THREE.Group(),spot=new THREE.Object3D();spot.position.set(x,y,z);g.add(spot);g.userData.spot=spot;body.add(g);return g;};
  poses={hold:group(.62,hip+.47,0),throw:group(-.2,hip+1.42,side*.46),run:group(0,hip,0)};
  for(const s of[-1,1])arm(poses.run,shoulder(s),v3(-.02,hip+.3,s*.55),v3(.3,hip+.12,s*.55),o);
  poses.run.visible=false;
  for(const s of[-1,1])arm(poses.hold,shoulder(s),v3(.2,hip+.34,s*.46),v3(.55,hip+.43,s*.1),o);
  arm(poses.throw,shoulder(side),v3(-.34,hip+.95,side*.56),v3(-.27,hip+1.34,side*.46),o);
  arm(poses.throw,shoulder(-side),v3(.3,hip+.55,-side*.46),v3(.7,hip+.6,-side*.3),o);
  poses.throw.visible=false;
  for(const[name,s]of[['fiveL',-1],['fiveR',1]]){
   const g=poses[name]=group(.62,hip+.47,0);
   arm(g,shoulder(s),v3(0,hip+.66,s*.72),v3(.14,hip+.98,s*1.06),o);
   arm(g,shoulder(-s),v3(-.02,hip+.3,-s*.56),v3(.2,hip+.02,-s*.56),o);
   g.visible=false;
  }
 }else for(const s of[-1,1]){
  const from=shoulder(s);
  if(keeper){const g=joint(from);arm(g,v3(0,0,0),v3(.16,hip+.36,s*.74).sub(from),v3(.6,hip+.18,s*.72).sub(from),o);limbs.arms.push(g);}
  else if(o.signals){const g=joint(from);arm(g,v3(0,0,0),v3(-.02,hip+.28,s*.48).sub(from),v3(.06,hip-.1,s*.48).sub(from),o);limbs.arms.push(g);}
  else if(sit)arm(body,from,v3(.12,hip+.3,s*.45),v3(.56,hip+.2,s*.24),o);
  else arm(body,from,v3(-.02,hip+.28,s*.48),v3(.06,hip-.1,s*.48),o);
 }
 return{neck,body,upper,hold,swing:o.pose==='stick'?swing:null,poses,legs,knees,limbs};
}
