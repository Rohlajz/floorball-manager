// The goalkeeper in the 3D view: one body with joints at the hips, knees, ankles, shoulders, elbows and wrists.
// He kneels in front of his goal and sits back on his heels while the play is far away. He pushes himself
// across with one leg, puts a leg or a hand to a shot, takes the ball to his chest, gets up on one foot and
// then the other, throws, runs, and kneels down again. He is never off the floor and never behind his line.
// Everything is worked out in his own measures: x ahead of him, y up, z to his right.
const{keeperRig,moveKeeper}=(()=>{
 const THIGH=.72,SHIN=.69,ARM=.5,FORE=.46,WRIST=.075,ON_KNEE=.155,ON_FOOT=.094,OUT=.4;
 const DOWN=new THREE.Vector3(0,-1,0),M4=new THREE.Matrix4(),vec=a=>new THREE.Vector3(a[0],a[1],a[2]);
 // ---- the body ----
 // rounder than the thin limbs of the others: his clothes are wide, and the light runs over them
 function sleeve(g,a,b,radii,mat){
  const d=b.clone().sub(a),n=radii.length-1,m=add(g,new THREE.LatheGeometry(radii.map((r,i)=>new THREE.Vector2(r,d.length()*i/n)),seg(18,10)),mat,a.x,a.y,a.z);
  m.quaternion.setFromUnitVectors(UP,d.normalize());return m;
 }
 const round=(g,r,mat,at,x=1,y=1,z=1)=>{const m=add(g,new THREE.SphereGeometry(r,seg(20,11),seg(15,8)),mat,at.x,at.y,at.z);m.scale.set(x,y,z);return m;};
 // an open hand in a glove: the palm faces +x, the fingers point down and the thumb is on the side of s
 function glove(g,mat,s){
  ball3(g,.064,mat,v3(0,-.048,0),.56,1.06,.94);
  [.078,.094,.09,.07].forEach((long,i)=>{
   const z=s*(1.5-i)*.031,a=v3(.002,-.088,z),b=v3(.014,-.09-long*.55,z*1.28),c=v3(.042,-.09-long,z*1.36);
   limb(g,a,b,.0205,.019,mat);limb(g,b,c,.019,.0165,mat);ball3(g,.0168,mat,c);
  });
  limb(g,v3(0,-.022,s*.04),v3(.03,-.07,s*.092),.024,.0195,mat);limb(g,v3(.03,-.07,s*.092),v3(.05,-.112,s*.098),.0195,.017,mat);
 }
 function keeperRig(o){
  const frame=new THREE.Group(),joint=()=>{const g=new THREE.Group();frame.add(g);return g;},at=(x,y,z)=>v3(x,y,z),none=at(0,0,0);
  const upper=joint();upper.rotation.order='YXZ';
  torso(upper,o.jersey,1.27);
  const collar=add(upper,new THREE.TorusGeometry(.1,.018,8,24),o.sleeve,spine(.895),.895,0);collar.rotation.x=Math.PI/2;collar.rotation.y=-.2;
  // wide padded trousers, from the seat down to the shoes
  round(upper,.205,o.shorts,at(-.015,-.06,0),.95,1,1.38);
  const neck=head(upper,v3(spine(1.11)-.025,1.11,0),o);neck.rotation.order='YXZ';
  const arms=[-1,1].map(s=>{
   const up=joint(),low=joint(),hand=joint(),end=at(0,-FORE,0);
   round(up,.114,o.shoulder||o.sleeve,none);sleeve(up,none,at(0,-ARM,0),[.113,.12,.117,.107,.094],o.sleeve);
   round(low,.0955,o.sleeve,none);sleeve(low,none,at(0,-FORE*.93,0),[.094,.101,.098,.086,.072],o.sleeve);
   o.cuff?.forEach((mat,i)=>sleeve(low,end.clone().multiplyScalar(.72+i*.09),end.clone().multiplyScalar(.79+i*.09),[.097-i*.007,.093-i*.007],mat));
   sleeve(low,at(0,-FORE*.9,0),at(0,-FORE-.03,0),[.066,.061,.055],o.glove);
   glove(hand,o.glove,s);return{up,low,hand};
  });
  const legs=[-1,1].map(()=>{
   const up=joint(),low=joint(),foot=joint(),end=at(0,-THIGH,0);
   round(up,.182,o.shorts,none);sleeve(up,none,end,[.18,.196,.19,.178,.163,.143],o.shorts);
   if(o.stripe)sleeve(up,end.clone().multiplyScalar(.42),end.clone().multiplyScalar(.56),[.199,.193],o.stripe);
   // the pad sits over the front of the knee
   round(low,.151,o.shorts,none);round(low,.136,o.pad,at(.038,-.02,0),.98,1.2,.94);
   sleeve(low,none,at(0,-SHIN*.94,0),[.143,.153,.145,.126,.108,.098],o.socks);
   shoe(foot,none,o.shoes,o.sole);return{up,low,foot};
  });
  return{neck,body:frame,upper,legs:[],knees:[],limbs:null,rig:null,poses:null,keep:{upper,neck,arms,legs,q:null}};
 }
 // ---- what he wants to do ----
 // the same on both sides, as [forward, up, out]
 const both=(n,[x,y,z])=>({[n+'L']:[x,y,-z],[n+'R']:[x,y,z]}),one=(n,s,a)=>({[n+(s>0?'R':'L')]:a});
 const blank=()=>({hip:[-.06,.8,0],rot:[0,0,-.2],...both('hand',[.5,.74,.56]),...both('palm',[1,.1,-.15]),...both('fing',[.45,-.75,.35]),
  ...both('knee',[.27,ON_KNEE,.35]),...both('foot',[-.38,.1,.46]),flat:[0,0],toe:[1,1],ball:[.4,1.2,0]});
 // how quickly each part gets to where it should be
 const RATE={hip:10,rot:11,hand:14,palm:13,fing:13,knee:13,foot:13,flat:15,toe:13,ball:17};
 // "k" of the way from the pose w to another one
 const lay=(w,to,k=1)=>{if(k>0)for(const n in to)for(let i=0;i<to[n].length;i++)w[n][i]+=(to[n][i]-w[n][i])*k;return w;};
 const ease=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
 // on his knees: 0 is sitting back on the heels, 1 is ready for a shot
 const kneeling=r=>({hip:[-.25+.19*r,.47+.33*r,0],...both('knee',[.43-.16*r,ON_KNEE,.27+.08*r]),...both('foot',[-.25-.13*r,.1,.3+.16*r]),flat:[0,0],toe:[1,1]});
 // getting up: one foot is down, the other knee still on the floor
 const halfUp=s=>({hip:[-.02,.89,0],...one('foot',s,[.36,ON_FOOT,s*.25]),...one('knee',s,[.47,.66,s*.28]),...one('knee',-s,[.05,ON_KNEE,-s*.23]),...one('foot',-s,[-.58,.1,-s*.26]),flat:s>0?[0,1]:[1,0],toe:s>0?[.7,0]:[0,.7]});
 // on his feet, standing, walking or running
 function onFeet(f,v,s){
  const pace=Math.min(1,v/170),still=1-Math.min(1,v/50),out={flat:[1,1],toe:[0,0]};let high=0;const legs=[];
  for(const k of[-1,1]){
   const go=k>0?-1:1,a=.17+.2*pace+Math.sin(f.stride)*Math.min(.66,v/235)*go,b=-.34-.34*pace-Math.max(0,Math.cos(f.stride)*go)*.95*pace;
   legs.push([k,a,b]);high=Math.max(high,Math.cos(a)*THIGH+Math.cos(a+b)*SHIN);
  }
  const y=ON_FOOT+high;out.hip=[0,y,0];
  for(const[k,a,b]of legs){
   const z=k*(.16+.06*still),x=Math.sin(a)*THIGH+(k===s?.09:-.09)*still,h=y-Math.cos(a)*THIGH;
   Object.assign(out,one('knee',k,[x+.1,h,z]),one('foot',k,[x+Math.sin(a+b)*SHIN,h-Math.cos(a+b)*SHIN,z]));
   if(v>50)out.flat[k>0?1:0]=1-Math.max(0,-(a+b)-.35)*1.4*pace;
  }
  return out;
 }
 function moveKeeper(p,f,dt,v){
  const g=f.keep,q=g.q||(g.q={at:blank(),by:{},ready:0,rise:0,push:0,aim:null,had:false}),t=dt*Math.max(1,speed),s=f.side,cs=Math.cos(f.angle),sn=Math.sin(f.angle),now=performance.now();
  const mine=ball.owner===p,joy=partying(),root=f.root.position;
  // a place on the floor as he sees it
  const seen=(x,y,h)=>{const a=(x-W/2)/U-root.x,b=(y-GY)/U-root.z;return[(a*cs-b*sn)/PLAYER,h/PLAYER,(a*sn+b*cs)/PLAYER];};
  const own=p.x<W/2?0:1,out=own?-1:1,front=(p.x-GX[own])*out,far=hyp(ball.x-p.x,ball.y-p.y);
  const running=!!(p.leaving||p.coming)||(joy||state==='timeout')&&v>20||!mine&&!p.save&&v>95&&front>45;
  const upright=joy&&!!p.upright||inTimeout(),offer=!!p.pose&&!running,glad=joy&&!replay&&party&&party.team===p.t&&!p.sad&&!running&&!upright&&!offer,sad=joy&&!!p.sad;
  const wind=mine&&p.wind>0,throws=p.swing>0&&!mine,rolls=!!p.to&&hyp(p.to.x-p.x,p.to.y-p.y)<ROLL,stands=running||upright||offer||glad||mine&&p.hold>.4||wind||throws;
  q.rise+=clamp((stands?1:0)-q.rise,-t/.36,t/(running?.28:.42));
  const ready=sad?0:state==='shot'?1:clamp((440-far)/170,0,1)*(state==='play'||mine?1:.6);
  q.ready+=(ready-q.ready)*(1-Math.exp(-t*4));
  const r=ease(q.ready,0,1),w=lay(blank(),kneeling(r)),fast={};
  // ---- legs ----
  if(q.rise>0){const feet=onFeet(f,v,s);q.rise<.5?lay(w,halfUp(s),ease(q.rise,0,.5)):lay(lay(w,halfUp(s)),feet,ease(q.rise,.5,1));}
  if(q.rise>.6&&v>30)fast.knee=fast.foot=fast.flat=3.2;
  const hip=w.hip[1],up=q.rise;
  // ---- arms, when nothing special is going on ----
  // hands on his thighs while he rests, out beside his knees when he is ready
  lay(w,{rot:[0,0,-.05-.17*r],...both('hand',[.31+.19*r,.52+.24*r,.29+.28*r]),...both('palm',[r,-1+1.1*r,-.15*r]),...both('fing',[1-.55*r,-.12-.63*r,-.25+.6*r])});
  if(up>0)lay(w,{rot:[0,0,-.05],...both('hand',[.08,hip-.17,.47]),...both('palm',[.2,0,-1]),...both('fing',[.12,-1,.05])},ease(up,.1,.8));
  // with a man bearing down on him he crouches forward, his hands a little wider
  const o=ball.owner,pressed=!mine&&o&&o.t!==p.t&&far<230;
  if(pressed&&!up)lay(w,{rot:[0,0,-.31],...both('hand',[.52,.8,.63])},.8);
  // across his goal: the leg on the far side pushes, the other knee slides
  const across=p.hide?0:clamp((p.vy*p.fx-p.vx*p.fy)/105,-1,1);
  q.slide=(q.slide||0)+((Math.abs(across)<.1?0:across)-(q.slide||0))*(1-Math.exp(-t*12));q.push+=Math.abs(q.slide)*t*9;
  const goes=Math.sign(q.slide),push=Math.abs(q.slide)*(.62+.38*Math.cos(q.push))*(1-up);
  if(push>.05){
   const m=Math.min(1,push*1.25),k=-goes;
   lay(w,{...one('foot',k,[.04,ON_FOOT,k*(.5+.36*push)]),...one('knee',k,[.3,.44,k*.52]),...one('knee',-k,[.27,ON_KNEE,-k*.42]),rot:[goes*.1,0,w.rot[2]],hip:[-.05,.82,goes*.03]},m);
   w.flat[k>0?1:0]=m;w.toe[k>0?1:0]=1-m;
  }
  // ---- a shot, or a fake he has fallen for ----
  // once play has stopped he does not stay stretched out
  q.still=state==='play'||state==='shot'?0:(q.still||0)+t;
  const save=q.still<.35?p.save:null,comes=ball.shot===1-p.t&&!o,when=comes&&Math.abs(ball.vx)>60?(p.x+out*7-ball.x)/ball.vx:-1;
  if(save&&!mine){
   if(when>0&&when<1.1)q.aim={to:seen(p.x+out*7,ball.y+ball.vy*when,Math.max(BALL,(ball.h||0)+(ball.vh||0)*when-GRAVITY*when*when/2)),age:0};
   else if(!q.aim)q.aim={to:save.kick?[.8,.12,(save.side||1)*.4]:[.42,save.high?1.5:.14,save.side*(save.reach??.7)*1.31],age:0,sold:true};
   q.aim.age+=t;
  }
  if(q.aim&&(!save||mine||q.aim.age>(q.aim.sold?.6:.2)&&!(when>0)))q.aim=null;
  if(q.aim&&!up){
   const[ax,h,az]=q.aim.to,a=Math.sign(az)||1,wide=clamp(Math.abs(az)/1.31,0,1.1),low=1-ease(h,.34,.72),body=1-ease(Math.abs(az),.2,.46),i=a>0?1:0;
   fast.hand=2.5;fast.palm=fast.fing=2;fast.hip=fast.rot=1.9;fast.knee=fast.foot=fast.flat=fast.toe=2.3;
   lay(w,{hip:[-.04,.8-.2*wide*low+.05*(1-low),a*wide*(.24*low+.2*(1-low))],rot:[a*wide*(.2*low+.3*(1-low)),a*wide*.16,-.22-.12*low*body]});
   const leg=low*ease(wide,.2,.42),lift=(1-low)*ease(wide,.42,.75);
   // for a low ball the leg on that side goes out along the floor
   if(leg>0){lay(w,{...one('foot',a,[.17,.11,a*clamp(Math.abs(az)+.05,.5,1.5)]),...one('knee',a,[.34,.22,a*(.3+.42*wide)]),...one('knee',-a,[.23,ON_KNEE,-a*.25]),...one('foot',-a,[-.42,.1,-a*.33])},leg);w.toe[i]=1-leg;w.flat[i]=0;}
   else if(body>.5&&low>.5)lay(w,both('knee',[.33,ON_KNEE,.2]),low);
   // for a high one he pushes himself over with the other foot
   if(lift>0){lay(w,{...one('foot',-a,[.02,ON_FOOT,-a*.52]),...one('knee',-a,[.3,.5,-a*.42]),hip:[-.02,.93,a*wide*.26]},lift);w.flat[1-i]=lift;w.toe[1-i]=1-lift;}
   // the near hand meets the ball; the other one helps, or keeps his balance
   const hx=clamp(ax,.28,.75),hh=Math.max(.13,h),near=q.aim.sold?[hx,hh,az]:[hx,hh,az+a*.02];
   lay(w,{...one('hand',a,near),...one('palm',a,[1,h<.6?.25:0,-a*.12]),...one('fing',a,h>.95?[.05,1,a*.35]:h>.5?[.25,.1,a]:[.3,-.8,a*.55])});
   const help=Math.max(body,(1-low)*.55);
   lay(w,{...one('hand',-a,[.36,1.02,-a*.6]),...one('palm',-a,[.9,-.3,a*.2]),...one('fing',-a,[.4,-.2,-a*.9])});
   lay(w,{...one('hand',-a,[hx,Math.max(.14,hh-.05),az-a*.17]),...one('palm',-a,[.9,.1,a*.45]),...one('fing',-a,h>.95?[.1,1,0]:[.3,-.8,a*.1])},help);
  }
  // he throws himself forward at a ball close in front of him, flat out on the floor, both arms ahead
  if(save?.lunge&&!mine){
   const[bx,,bz]=seen(ball.x,ball.y,0),z=clamp(bz,-.9,.9),k=ease(.8-save.left,0,.16);
   Object.assign(fast,{hip:2.2,rot:2.2,hand:2.6,knee:2,foot:2,palm:2,fing:2});
   lay(w,{hip:[.28,.34,z*.3],rot:[z*.14,-z*.3,-1.12],handL:[clamp(bx,.9,1.5),.12,z-.12],handR:[clamp(bx,.9,1.5),.12,z+.12],...both('palm',[.3,-1,0]),...both('fing',[1,-.1,-.1]),...both('knee',[.1,ON_KNEE,.34]),...both('foot',[-.55,.1,.42])},k);
  }
  // ---- with the ball in his hands ----
  if(mine&&!q.had){const b=ballMesh.position;lay(q.at,{ball:[((b.x-root.x)*cs-(b.z-root.z)*sn)/PLAYER,(b.y-root.y)/PLAYER,((b.x-root.x)*sn+(b.z-root.z)*cs)/PLAYER]});q.by.ball=[0,0,0];}
  q.had=mine;
  if(mine){
   // both hands go to it and bring it to his chest
   const b=q.at.ball;w.ball=[.43,hip+.41,0];fast.hand=3;fast.palm=fast.fing=1.6;
   if(!up)lay(w,{rot:[0,0,-.2],...both('knee',[.33,ON_KNEE,.24])},.7);
   lay(w,{handL:[b[0]-.01,b[1]-.01,b[2]-.085],handR:[b[0]-.01,b[1]-.01,b[2]+.085],palmL:[.1,.25,1],palmR:[.1,.25,-1],...both('fing',[1,.25,-.1])});
   if(wind&&rolls){
    // to a man close by he only rolls it, down on one knee
    const k=ease(.26-p.wind,0,.2);w.ball=[-.36,hip-.3,s*.5];fast.ball=1.5;
    lay(w,{...one('hand',s,[b[0]-.05,b[1]-.02,b[2]]),...one('palm',s,[1,.1,0]),...one('fing',s,[-.1,-1,0]),...one('hand',-s,[.5,hip+.05,-s*.34]),...one('palm',-s,[0,-1,0]),...one('fing',-s,[1,-.2,0]),rot:[0,-s*.35,-.45],
     ...one('foot',-s,[.44,ON_FOOT,-s*.2]),...one('knee',-s,[.62,.66,-s*.22]),...one('foot',s,[-.5,ON_FOOT+.03,s*.22]),...one('knee',s,[.02,.35,s*.24]),hip:[0,hip-.3,0]},k);
   }else if(wind){
    // one arm goes back with it, the other points the way
    const k=ease(.26-p.wind,0,.2);w.ball=[-.27,hip+.99,s*.52];fast.ball=1.5;
    lay(w,{...one('hand',s,[b[0]-.02,b[1]-.05,b[2]]),...one('palm',s,[.75,.65,0]),...one('fing',s,[-.35,1,0]),...one('hand',-s,[.64,hip+.66,-s*.3]),...one('palm',-s,[.2,-1,0]),...one('fing',-s,[1,.1,0]),rot:[0,-s*.55,.04],
     ...one('foot',-s,[.34,ON_FOOT,-s*.2]),...one('knee',-s,[.5,.76,-s*.2]),...one('foot',s,[-.28,ON_FOOT,s*.23]),...one('knee',s,[.1,.72,s*.23]),hip:[-.03,hip-.03,0]},k);
   }
  }else if(throws&&!running&&rolls){
   const k=clamp(1-p.swing/.45,0,1);
   fast.hand=3;fast.rot=2;fast.hip=1.5;
   lay(w,{...one('hand',s,[.42+.5*k,hip-.72+.75*k,s*(.38-.14*k)]),...one('palm',s,[.8,.6,0]),...one('fing',s,[.6,-.7+1.1*k,0]),...one('hand',-s,[.3,hip-.05,-s*.48]),...one('palm',-s,[0,-1,0]),...one('fing',-s,[1,-.3,0]),rot:[0,s*.2,-.62+.3*k],
    ...one('foot',-s,[.44,ON_FOOT,-s*.2]),...one('knee',-s,[.64,.62,-s*.22]),...one('foot',s,[-.55,ON_FOOT+.03,s*.22]),...one('knee',s,[.0,.3,s*.24]),hip:[.04,hip-.36+.2*k,0]});
  }else if(throws&&!running){
   // the arm comes over and follows the ball
   const k=clamp(1-p.swing/.45,0,1),b=(u,v2,z)=>(1-k)**2*u+2*k*(1-k)*v2+k*k*z;
   fast.hand=3;fast.rot=2;fast.hip=1.5;
   lay(w,{...one('hand',s,[b(.2,1.05,.35),b(hip+1.06,hip+.85,hip-.2),b(s*.44,s*.22,-s*.3)]),...one('palm',s,[.6,-.8,0]),...one('fing',s,[.8,.5-k,0]),...one('hand',-s,[.1,hip+.16,-s*.55]),...one('palm',-s,[0,-.6,s]),...one('fing',-s,[.8,-.5,0]),
    rot:[0,s*(-.25+.8*k),-.1-.26*k],...one('foot',-s,[.36,ON_FOOT,-s*.2]),...one('knee',-s,[.55,.74,-s*.2]),...one('foot',s,[-.3+.1*k,ON_FOOT+.06*k,s*.22]),...one('knee',s,[.14,.7,s*.22]),hip:[.05,hip-.04,0]});
  }
  // ---- running, and after a goal ----
  if(running){
   const a=Math.sin(f.stride)*Math.min(.75,v/200);fast.hand=2.5;
   lay(w,{rot:[0,a*.22,-.1-.14*Math.min(1,v/170)],handL:[.24-.42*a,hip+.24+.1*Math.max(0,-a),-.42],handR:[.24+.42*a,hip+.24+.1*Math.max(0,a),.42],palmL:[0,-.2,1],palmR:[0,-.2,-1],...both('fing',[1,.15,-.15])},ease(up,.3,.8));
  }else if(offer){
   const k=p.pose==='fiveL'?-1:p.pose==='fiveR'?1:0;
   if(k)lay(w,{...one('hand',k,[.24,hip+.97,k*1.0]),...one('palm',k,[.35,.1,k]),...one('fing',k,[.1,1,k*.25])});
  }else if(glad){
   const bob=Math.sin(now/120+p.t)*.07;
   lay(w,{rot:[0,0,.04],handL:[.12,hip+1.48+bob,-.5],handR:[.12,hip+1.48-bob,.5],...both('palm',[1,.1,-.1]),...both('fing',[.05,1,.2])},ease(up,.2,.8));
  }else if(sad)lay(w,{rot:[0,0,-.36]});
  // ---- the head ----
  const eye=seen(ball.x,ball.y,BALL+(ball.h||0)),yaw=clamp(Math.atan2(-eye[2],eye[0])-w.rot[1],-1.3,1.3),nod=clamp(Math.atan2(hip+1.15-eye[1],Math.max(.5,hyp(eye[0],eye[2]))),-.2,.75);
  const free=running&&joy||glad;
  q.turn=(q.turn||0)+((free||sad?0:mine?yaw*.2:yaw)-(q.turn||0))*(1-Math.exp(-t*10));q.nod=(q.nod||0)+((sad?.62:free?0:nod*.8)-(q.nod||0))*(1-Math.exp(-t*9));
  // ---- everything moves like a weight on a spring: no jumps ----
  const a=q.at;
  for(const n in w){
   const name=n.replace(/[LR]$/,''),rate=RATE[name]*(fast[name]||1),e=Math.exp(-rate*t),by=q.by[n]||(q.by[n]=w[n].map(()=>0));
   for(let i=0;i<w[n].length;i++){const d=a[n][i]-w[n][i],c=by[i]+rate*d;a[n][i]=w[n][i]+(d+c*t)*e;by[i]=(by[i]-rate*c*t)*e;}
  }
  set(p,f,g,q,out,own,root,cs,sn,now);
 }
 // ---- the joints ----
 // the joint between two bones from A to B, bent towards "to"; B comes nearer when it is out of reach
 function bend(A,B,l,m,to){
  const dir=B.clone().sub(A),far=dir.length()||1e-4,d=clamp(far,Math.abs(l-m)+.14,(l+m)*.998);dir.divideScalar(far);B.copy(A).addScaledVector(dir,d);
  const x=(l*l-m*m+d*d)/(2*d),pole=to.clone().sub(A);pole.addScaledVector(dir,-pole.dot(dir));
  if(pole.lengthSq()<1e-5)pole.set(1,0,0).addScaledVector(dir,-dir.x);pole.normalize();
  return{J:A.clone().addScaledVector(dir,x).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-x*x))),pole};
 }
 const turned=(g,x,y)=>{x.addScaledVector(y,-x.dot(y));if(x.lengthSq()<1e-6)x.set(y.y,-y.x,0);x.normalize();g.quaternion.setFromRotationMatrix(M4.makeBasis(x,y,new THREE.Vector3().crossVectors(x,y)));};
 // a bone hangs down from A to B, its front towards "front"
 const bone=(g,A,B,front)=>{g.position.copy(A);turned(g,front.clone(),A.clone().sub(B).normalize());};
 function set(p,f,g,q,out,own,root,cs,sn,now){
  const a=q.at,line=(GX[own]-W/2)/U,frame=f.body;
  // how far in front of the goal line a point of his body is, and the point moved back in front of it
  const ahead=v=>(root.x+PLAYER*(v.x*cs+v.z*sn)-line)*out;
  const inGoal=v=>Math.abs(root.z+PLAYER*(v.z*cs-v.x*sn))<GW/U+.12;
  const keepOut=(v,least)=>{const d=least-ahead(v);if(d>0&&d<1.6&&inGoal(v)){v.x+=d*out*cs/PLAYER;v.z+=d*out*sn/PLAYER;}return v;};
  // he breathes
  const air=Math.sin(now/620+p.t*2)*.006;
  g.upper.position.set(a.hip[0],a.hip[1],a.hip[2]);g.upper.rotation.set(a.rot[0],a.rot[1],a.rot[2]+air);g.upper.updateMatrix();
  const on=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(g.upper.matrix),back=new THREE.Vector3(1,0,0).transformDirection(g.upper.matrix);
  let least=9;const marks=[on(-.2,0,0),on(-.1,1.3,0)];
  g.legs.forEach((leg,i)=>{
   const k=i?1:-1,n=i?'R':'L',A=on(0,-.03,k*.165),B=keepOut(vec(a['foot'+n]),.16),to=keepOut(vec(a['knee'+n]),.16),{J,pole}=bend(A,B,THIGH,SHIN,to);
   bone(leg.up,A,J,pole);bone(leg.low,J,B,pole);
   // the foot: flat on the floor, in line with the shin when he kneels, or square to it
   const shin=B.clone().sub(J).normalize(),frontal=pole.clone().addScaledVector(shin,-pole.dot(shin)).normalize(),th=a.toe[i]*1.25,c=Math.cos(th),d=Math.sin(th);
   const x=frontal.clone().multiplyScalar(c).addScaledVector(shin,d),y=shin.clone().multiplyScalar(-c).addScaledVector(frontal,d),flat=clamp(a.flat[i],0,1);
   if(flat>0){const ahead2=new THREE.Vector3(pole.x+.35,0,pole.z+k*.18).normalize();x.lerp(ahead2,flat);y.lerp(new THREE.Vector3(0,1,0),flat).normalize();}
   leg.foot.position.copy(B);turned(leg.foot,x,y);
   least=Math.min(least,J.y-ON_KNEE,B.y-ON_FOOT);marks.push(J,B,B.clone().addScaledVector(x,.29));
  });
  g.arms.forEach((arm,i)=>{
   const k=i?1:-1,n=i?'R':'L',S=on(-.005,.765,k*OUT),H=keepOut(vec(a['hand'+n]),.1),fing=vec(a['fing'+n]).normalize(),palm=vec(a['palm'+n]),W0=H.clone().addScaledVector(fing,-WRIST);
   // the elbow is out to the side, behind him when the arm just hangs, and forward when the hand is above the shoulder
   const over=clamp((H.y-S.y+.15)/.5,0,1),hang=clamp((S.y-H.y-.6)/.25,0,1)*clamp(1-(H.z*k-OUT-.06)/.14,0,1),pole=S.clone().add(new THREE.Vector3(-.5+.45*over-.3*hang,-.45+.05*over,k*(.55+.5*over-.4*hang))),{J,pole:front}=bend(S,W0,ARM,FORE,pole);
   bone(arm.up,S,J,front);bone(arm.low,J,W0,front);
   // the wrist bends only so far
   const fore=W0.clone().sub(J).normalize(),c=fing.dot(fore);if(c<.35){fing.lerp(fore,clamp((.35-c)*.8,0,.85)).normalize();}
   arm.hand.position.copy(W0);turned(arm.hand,palm,fing.clone().negate());
   marks.push(W0.clone().addScaledVector(fing,.16));
  });
  // his head stays upright and follows the ball
  g.neck.rotation.set(-a.rot[0]*.6,q.turn,-a.rot[2]*.75-q.nod);
  // whatever the pose, he touches the floor and nothing of him is behind the goal line
  let over=0;for(const v of marks)if(inGoal(v)){const d=.07-ahead(v);if(d<1.2)over=Math.max(over,d);}
  frame.position.set(over*out,-least*PLAYER,0);
  f.label.position.y=(a.hip[1]+1.52)*PLAYER+.3;
 }
 return{keeperRig,moveKeeper};
})();
