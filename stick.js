// The stick, the arms and hands that hold it, and how a player carries it.
// In its own measures a stick has the foot of its shaft at (0,0,0), the blade running along +x with its
// lower edge at -FOOT, and the shaft rising backwards at the angle it was made with.
// (One unit is about 66 cm: the stick reaches a standing player's navel, as a floorball stick does.)
const STICK=1.72,LIE=57*Math.PI/180,BLADE=.42,FOOT=.036,HIPS=1.42;
// the arm: shoulder to elbow, elbow to wrist, and from the wrist to the middle of a closed hand
const UPPER_ARM=.515,FOREARM=.455,PALM=.078;
// how far below the end of the stick the middle of the top hand is
const TOP_HAND=.074;
// the shaft: where the grip tape begins (a share of the length), and how thick shaft and grip are
const GRIP_FROM=.585,SHAFT_R=.0185,GRIP_R=.0232;
// A design is one picture: the blade in the upper half, seen from the side with its holes, and below it
// the shaft unrolled, from the blade on the left to the end of the grip on the right.
// Every player keeps the design that his name gives him.
const BLADES=['#f4f6f8','#ff7a2b','#7be03a','#35c3dc','#1f252e','#f22fc4','#e7ff3a','#ffb35c','#f4f6f8','#e8402f'],
 ACCENTS=['#e8264f','#35c3dc','#7be03a','#f22fc4','#ff7a2b','#e7ff3a','#4f7dff'],GRIPS=['#f4f6f8','#23272e','#f4f6f8','#23272e','#8f969f','#f4f6f8','#2a6fd0','#e8467c'];
const bladeColour=look=>BLADES[look%40%BLADES.length];
function stickPicture(look){
 const n=look%40,key='stick'+n;
 if(PAINTED.has(key))return PAINTED.get(key);
 const colour=bladeColour(n),accent=ACCENTS[(n*3+(n>>3))%ACCENTS.length],grip=GRIPS[(n*5+(n>>2))%GRIPS.length],k=seg(1,.5);
 const c=canvas(1024*k,512*k,g=>{
  g.scale(k,k);g.lineCap='round';g.lineJoin='round';
  const line=(w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();};
  // --- the blade: a frame with a bar along its middle, and between them two rows of upright slots that lean
  // towards the toe. The heel, where the neck grows out of it, is solid
  const dark=colour==='#1f252e',shade=mix(colour,'#000000',dark?.5:.34),shine=mix(colour,'#ffffff',dark?.22:.45);
  const back=g.createLinearGradient(0,0,0,256);back.addColorStop(0,mix(colour,'#ffffff',.12));back.addColorStop(.6,colour);back.addColorStop(1,mix(colour,'#000000',.14));
  g.fillStyle=back;g.fillRect(0,0,1024,256);
  // rows from the floor up, as shares of the height
  const kind=n%3,rows=[[[.2,.47],[.57,.83]],[[.2,.5],[.6,.83]],[[.2,.4],[.48,.64],[.72,.84]]][kind],cols=[10,12,9][kind],lean=[.035,.05,-.03][kind],from=.185,to=.93,gap=[.0115,.0105,.012][kind];
  const edge=(i,w)=>from+(to-from)*(i/cols)+lean*(w-.5);
  const holes=[];
  rows.forEach(([lo,hi],r)=>{
   for(let i=0;i<cols;i++){
    // the third design has its rows set off against each other, like bricks
    const off=kind===2&&r===1?.5:0;if(i+1+off>cols)continue;
    holes.push([[edge(i+off,lo)+gap,lo],[edge(i+1+off,lo)-gap,lo],[edge(i+1+off,hi)-gap,hi],[edge(i+off,hi)+gap,hi]].map(([u,w])=>[u*1024,256*(1-w)]));
   }
  });
  // corners rounded off: the outline is drawn smaller and then widened by a round pen
  const shape=(P,r)=>{const mx=P.reduce((s,p)=>s+p[0],0)/4,my=P.reduce((s,p)=>s+p[1],0)/4;g.beginPath();P.forEach(([x,y],i)=>{const dx=mx-x,dy=my-y,q=[x+Math.sign(dx)*Math.min(r,Math.abs(dx)),y+Math.sign(dy)*Math.min(r,Math.abs(dy))];i?g.lineTo(...q):g.moveTo(...q);});g.closePath();};
  // the ribs are thick: light along their upper edges, dark underneath
  for(const P of holes)for(const[dy,c]of[[-4,shade],[4,shine]]){g.save();g.translate(0,dy);shape(P,8);g.strokeStyle=g.fillStyle=c;g.lineWidth=17;g.fill();g.stroke();g.restore();}
  g.globalCompositeOperation='destination-out';g.strokeStyle=g.fillStyle='#000';
  for(const P of holes){shape(P,8);g.lineWidth=14;g.fill();g.stroke();}
  g.globalCompositeOperation='source-over';
  // the rims along the floor and along the top are the thickest; on some blades the lower one has a second colour
  g.fillStyle=shine;g.fillRect(150,214,850,4);g.fillRect(150,18,850,3);g.fillStyle=shade;g.globalAlpha=.5;g.fillRect(150,36,850,3);g.globalAlpha=1;
  if(n%4===1){g.fillStyle=accent;g.fillRect(150,232,874,24);}
  // the plain colour for the edges and the neck
  g.fillStyle=colour;g.fillRect(0,100,24,60);
  // --- the shaft: one colour with a second one above the blade, a word, and the grip tape over its upper part
  const body=n%5===3?colour:n%7===2?'#e9edf1':'#15181d',bright=body!=='#15181d',second=accent===body?'#f4f6f8':accent,word=bright?'#15181d':'#f4f6f8';
  const X=share=>share*1024,gripAt=X((GRIP_FROM-.09)/(.995-.09));
  g.fillStyle=body;g.fillRect(0,262,1024,250);
  // a faint weave, as carbon has
  g.globalAlpha=.07;g.fillStyle=bright?'#000000':'#ffffff';for(let x=0;x<gripAt;x+=12)for(let y=262;y<512;y+=24)g.fillRect(x+(y%48?6:0),y,6,12);g.globalAlpha=1;
  // above the blade: a block of the second colour with a slanting end, and two thin rings
  const cut=[250,300,215][n%3];
  g.fillStyle=second;g.beginPath();g.moveTo(96,262);g.lineTo(cut,262);g.lineTo(cut+70,512);g.lineTo(96,512);g.closePath();g.fill();
  g.fillStyle=body;g.fillRect(96,262,10,250);
  g.fillStyle=second;g.fillRect(cut+96,262,9,250);g.fillRect(cut+118,262,4,250);
  if(n%2){g.fillStyle=word;g.globalAlpha=.9;g.fillRect(cut-52,262,7,250);g.globalAlpha=1;}
  // the word runs along the shaft, twice round it
  g.fillStyle=word;g.font='italic 800 58px system-ui,sans-serif';g.textBaseline='middle';g.textAlign='left';
  const name=['CARBON','FLEX 27','FLEX 29','AIR LITE','FLEX 25','PRO 100'][n%6];
  for(const y of[324,449]){g.save();g.translate(cut+150,y);g.scale(.9,1);g.fillText(name,0,0);g.restore();}
  g.fillStyle=second;g.fillRect(gripAt-40,262,14,250);
  // the grip: tape wound round and round, each turn lying a little over the last, with rows of small holes
  const tape=grip,pale=tape==='#f4f6f8'||tape==='#8f969f';
  g.fillStyle=tape;g.fillRect(gripAt,262,1024-gripAt,250);
  for(let x=gripAt-30;x<1060;x+=30){
   g.strokeStyle='#000000';g.globalAlpha=pale?.2:.42;line(3,x,262,x+30,512);
   g.strokeStyle='#ffffff';g.globalAlpha=pale?.5:.13;line(3,x+5,262,x+35,512);
   g.fillStyle=pale?'#000000':'#ffffff';g.globalAlpha=pale?.22:.2;
   for(let j=0;j<10;j++){const y=262+12+j*25;g.beginPath();g.arc(x+15+(y-262)*.12,y,2.6,0,7);g.fill();}
  }
  g.globalAlpha=1;
  // where the tape ends, a band holds it
  g.fillStyle='#0b0d10';g.fillRect(gripAt-5,262,9,250);
 });
 const map=new THREE.CanvasTexture(c);map.anisotropy=4;PAINTED.set(key,map);return map;
}
// a smooth curve through the given points
function through(points,x){
 let k=1;while(k<points.length-1&&points[k][0]<x)k++;
 const[a,p]=points[k-1],[b,q]=points[k],f=Math.max(0,Math.min(1,(x-a)/(b-a))),w=b-a;
 const slope=i=>{const l=points[Math.max(0,i-1)],r=points[Math.min(points.length-1,i+1)];return(r[1]-l[1])/(r[0]-l[0]);};
 const m=slope(k-1)*w,n=slope(k)*w,f2=f*f,f3=f2*f;
 return(2*f3-3*f2+1)*p+(f3-2*f2+f)*m+(3*f2-2*f3)*q+(f3-f2)*n;
}
// The blade from the side, as a floorball blade is: about as tall at the heel as in the middle, a little
// lower towards the toe, and round at its end. Its lower edge lies flat, with a rounded heel, and rises a
// little at the front. Seen from above it is hooked towards the forehand, which is to the left for a
// player with the right hand low (side 1), and it is slightly hollow on that side.
const BLADE_TOP=[[0,.112],[.05,.12],[.12,.124],[.3,.124],[.55,.12],[.8,.113],[1,.108]],BLADE_MID=.062;
function bladeShape(side){
 const n=seg(30,16),m=5,pos=[],uv=[],index=[],
  // steps get shorter towards the round toe
  along=i=>1-(1-i/n)**1.7,
  foot=u=>.028*Math.max(0,1-u/.1)**2+.02*Math.max(0,(u-.5)/.5)**2.4,
  turn=u=>u>.82?Math.sqrt(Math.max(0,1-((u-.82)/.18)**2.5)):1,
  low=u=>BLADE_MID-(BLADE_MID-foot(u))*turn(u),high=u=>BLADE_MID+(through(BLADE_TOP,u)-BLADE_MID)*turn(u),
  bend=(u,w)=>-side*(.05*u*u+.012*u)+side*.013*(1-(2*w-1)**2)*Math.sin(Math.PI*Math.min(1,u*1.05)),
  // thicker along its rims and at the toe than in between
  thick=(u,w)=>.0078+.004*Math.max(Math.abs(2*w-1)**4,u**8);
 const put=(u,w,face,s,t)=>{pos.push(u*BLADE-.03,low(u)+(high(u)-low(u))*w-FOOT,bend(u,w)+face*thick(u,w));uv.push(s,t);return pos.length/3-1;};
 for(const face of[-1,1]){
  const first=pos.length/3;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)put(along(i),j/m,face,.004+along(i)*.992,.504+j/m*.492);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=first+i*(m+1)+j,b=a+m+1;face<0?index.push(a,a+1,b,b,a+1,b+1):index.push(a,b,a+1,b,b+1,a+1);}
 }
 // the edge all the way round, in the plain colour of the heel
 const edge=[];for(let i=0;i<=n;i++)edge.push([along(i),0]);for(let j=1;j<=m;j++)edge.push([1,j/m]);for(let i=n-1;i>=0;i--)edge.push([along(i),1]);for(let j=m-1;j>=0;j--)edge.push([0,j/m]);
 for(let i=1;i<edge.length;i++){const[p,q]=[edge[i-1],edge[i]],a=put(...p,-1,.01,.8),b=put(...q,-1,.01,.8),c=put(...p,1,.01,.8),d=put(...q,1,.01,.8);index.push(a,b,c,b,d,c);}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();return geo;
}
// the neck: flat where it grows out of the heel, round where the shaft goes in, and a collar at its end.
// At each height its half width along the blade, its half thickness and how far it leans forward
const NECK=[[-.035,.03,.0098,.012],[0,.043,.0118,.017],[.04,.046,.014,.016],[.08,.038,.018,.009],[.12,.03,.0215,.003],[.165,.0255,.0238,0],[.215,.0238,.0238,0],[.218,.027,.027,0],[.243,.027,.027,0],[.247,.0225,.0225,0]];
function neckShape(){
 const m=seg(10,7),pos=[],index=[],cs=Math.cos(LIE),sn=Math.sin(LIE);
 NECK.forEach(([t,wide,flat,lean],r)=>{
  for(let i=0;i<m;i++){const a=i/m*Math.PI*2,d=Math.cos(a)*wide+lean;pos.push(-cs*t+sn*d,sn*t+cs*d,Math.sin(a)*flat);}
  if(r)for(let i=0;i<m;i++){const a=(r-1)*m+i,b=(r-1)*m+(i+1)%m;index.push(a,b,a+m,b,b+m,a+m);}
 });
 // closed at the top, round the shaft
 const top=pos.length/3,t=NECK[NECK.length-1][0];pos.push(-cs*t,sn*t,0);for(let i=0;i<m;i++)index.push(top-m+i,top-m+(i+1)%m,top);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(index);geo.computeVertexNormals();return geo;
}
// a whole stick in its own measures
function stickModel(parent,side,look){
 const mat=soft(0xffffff,.45,stickPicture(look)),dir=v3(-Math.cos(LIE),Math.sin(LIE),0);mat.alphaTest=.4;mat.side=THREE.DoubleSide;
 // the shaft and its thicker grip, "from" and "to" being shares of the length
 const tube=(from,to,ra,rb)=>{
  const geo=new THREE.CylinderGeometry(rb,ra,STICK*(to-from),seg(10,6),1,true),uv=geo.attributes.uv,at=dir.clone().multiplyScalar(STICK*(from+to)/2);
  for(let i=0;i<uv.count;i++)uv.setXY(i,(from+uv.getY(i)*(to-from)-.09)/(.995-.09),.484-uv.getX(i)*.48);
  add(parent,geo,mat,at.x,at.y,at.z).quaternion.setFromUnitVectors(UP,dir);
 };
 tube(.09,GRIP_FROM+.005,SHAFT_R-.001,SHAFT_R+.0005);tube(GRIP_FROM,.986,GRIP_R-.0005,GRIP_R+.0005);
 // the knob at the end keeps the stick from slipping out of the hand
 const rubber=soft(0x14171c);
 limb(parent,dir.clone().multiplyScalar(STICK*.984),dir.clone().multiplyScalar(STICK*.996),GRIP_R+.0025,GRIP_R+.0035,rubber);
 ball3(parent,GRIP_R+.0035,rubber,dir.clone().multiplyScalar(STICK*.996),1,.55,1).quaternion.setFromUnitVectors(UP,dir);
 const plastic=soft(+('0x'+bladeColour(look).slice(1)),.5);
 add(parent,neckShape(),plastic,0,0,0);add(parent,bladeShape(side),mat,0,0,0);
}
// turns a stick so that the foot of its shaft is at one point and its end towards another. "heading" is
// the way the blade points, for a stick held upright
function placeStick(g,foot,top,heading){
 const dx=foot.x-top.x,dz=foot.z-top.z,flat=hyp(dx,dz),rise=Math.atan2(top.y-foot.y,flat);
 g.rotation.order='YXZ';g.rotation.set(0,-(flat>.04?Math.atan2(dz,dx):heading||0),LIE-rise);g.position.copy(foot);
}
// A hand. In its own measures the shaft it holds runs along y with the blade towards -y, the wrist is on the
// side of -x and the fingers go over the far side and round. "side" is -1 for a left hand and 1 for a right
// one: the back of a right hand is towards -z and its thumb comes round by +z, a left hand is its mirror.
// It has its fingers twice, closed round the shaft and open, and shows one of the two (see setArm); and its
// back is a joint at the knuckles, turned for every picture so that it ends at the wrist.
const KNUCKLES=[-.009,.034],HAND_BACK=.041;
// a bone of a finger: small and mostly seen from far away, so with few faces
function fingerBone(parent,a,b,ra,rb,mat){
 const d=b.clone().sub(a),m=add(parent,new THREE.CylinderGeometry(rb,ra,d.length(),seg(5,4),1,true),mat,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
 m.quaternion.setFromUnitVectors(UP,d.normalize());return m;
}
function fist(parent,skin,side){
 const R=.0358,z=d=>-side*d,at=(deg,y)=>v3(Math.cos(deg*Math.PI/180)*R,y,z(Math.sin(deg*Math.PI/180)*R)),part=()=>{const g=new THREE.Group();parent.add(g);return g;},wrap=part(),flat=part();
 // a finger through its knuckle and three more points
 const finger=(to,points,r,small)=>{
  ball3(to,.0138*small,skin,points[0]);
  for(let k=1;k<4;k++){const thin=[1.08,1,.94,.82];fingerBone(to,points[k-1],points[k],r*thin[k-1],r*thin[k],skin);ball3(to,r*thin[k]*1.02,skin,points[k]);}
 };
 for(let i=0;i<4;i++){
  // from the little finger to the first
  const y=(1.5-i)*.0215,small=i===0?.88:1,r=.0118*small,more=i===0?9:0,long=[.84,.98,1.06,.96][i],a=at(105,y);
  // closed: over the shaft, round it and back towards the palm
  finger(wrap,[a,at(40+more,y),at(-30+more*2,y),at(-98+more*3,y)],r,small);
  // open: straight on from the knuckle, a little bent and a little spread
  finger(flat,[a,v3(a.x+.046*long,y*1.12,z(.036)),v3(a.x+.084*long,y*1.2,z(.028)),v3(a.x+.112*long,y*1.27,z(.016))],r,small);
 }
 // the thumb: round the other way, lying against the first finger; or standing off an open hand
 const thumb=(to,a,b,c)=>{fingerBone(to,a,b,.0155,.0128,skin);ball3(to,.0128,skin,b);fingerBone(to,b,c,.0125,.0105,skin);ball3(to,.0105,skin,c);};
 thumb(wrap,v3(-.047,-.018,z(-.012)),v3(-.02,-.047,z(-.036)),v3(.016,-.057,z(-.037)));
 thumb(flat,v3(-.05,-.022,z(.012)),v3(-.016,-.058,z(.004)),v3(.02,-.08,z(.002)));
 // the palm: round the shaft the ball of the thumb and the heel of the hand, flat when it is open
 ball3(wrap,.03,skin,v3(-.036,-.004,z(-.004)),1,1.55,.86);
 ball3(flat,.045,skin,v3(-.04,-.003,z(.016)),1,.86,.34);
 const back=new THREE.Group();back.position.set(KNUCKLES[0],0,z(KNUCKLES[1]));parent.add(back);
 ball3(back,.05,skin,v3(-HAND_BACK,0,0),1,.8,.37);
 return{back,wrap,flat};
}
// Shoulder, elbow and wrist are joints, and so is the stick: they are set anew for every picture.
// The two arms are in the order left, right.
function skaterRig(o){
 const frame=new THREE.Group(),joint=()=>{const g=new THREE.Group();frame.add(g);return g;};
 const arms=[-1,1].map(s=>{
  const up=joint(),low=joint(),hand=joint(),none=v3(0,0,0),elbow=v3(0,-UPPER_ARM,0),cuff=v3(0,-UPPER_ARM*.78,0);
  ball3(up,.0965,o.shoulder||o.sleeve,none);
  // a short sleeve over the upper arm, a bare forearm
  muscle(up,none,cuff,[.096,.102,.105],o.sleeve);
  o.cuff?.forEach((mat,i)=>muscle(up,none.clone().lerp(cuff,.8+i*.1),none.clone().lerp(cuff,.87+i*.1),[.109-i*.002,.11-i*.002],mat));
  muscle(up,none,elbow,[.07,.084,.072,.054],o.skin);ball3(up,.0535,o.skin,elbow);
  muscle(low,none,v3(0,-FOREARM,0),[.052,.066,.053,.0345],o.skin);ball3(low,.035,o.skin,v3(0,-FOREARM,0),1,1.15,1);
  return{up,low,hand,...fist(hand,o.skin,s),pole:v3(-.8,-.5,s*.5),across:null};
 });
 const stick=joint();stickModel(stick,o.side,o.seed||0);
 return{frame,arms,stick};
}
// ---- his own body, so that his hands, arms and stick stay out of it ----
// Set for one player at a time: how his whole body leans (about his feet) and how far it is lowered, how his trunk
// is turned on his hips, and where his thighs point.
const BODY={tilt:new THREE.Quaternion(),tiltBack:new THREE.Quaternion(),upper:new THREE.Quaternion(),upperBack:new THREE.Quaternion(),drop:0,
 legs:[new THREE.Quaternion(),new THREE.Quaternion()],legsBack:[new THREE.Quaternion(),new THREE.Quaternion()],e:new THREE.Euler(),v:new THREE.Vector3(),t:new THREE.Vector3()};
function bodyNow(f){
 const B=BODY,b=f.body;
 B.tilt.setFromEuler(B.e.set(b.rotation.x,0,b.rotation.z,'YXZ'));B.tiltBack.copy(B.tilt).invert();
 B.upper.setFromEuler(f.upper.rotation);B.upperBack.copy(B.upper).invert();B.drop=b.position.y/PLAYER;
 f.legs.forEach((leg,i)=>{B.legs[i].copy(leg.quaternion);B.legsBack[i].copy(leg.quaternion).invert();});
}
// a place on his trunk (x forward, y up from the hips, z to his right) in the measures of the rig, and back
const fromTrunk=v=>{v.applyQuaternion(BODY.upper);v.y+=HIPS;v.applyQuaternion(BODY.tilt);v.y+=BODY.drop;return v;};
const toTrunk=v=>{v.y-=BODY.drop;v.applyQuaternion(BODY.tiltBack);v.y-=HIPS;return v.applyQuaternion(BODY.upperBack);};
// Moves v out of his trunk and his thighs, so that it stays r away from them; true if it was inside.
// The trunk is at each height a rounded box as wide and as deep as the shirt is there, a thigh a tube in its shorts.
function outOfBody(v,r){
 let moved=false;
 for(let n=0;n<2;n++){
  let hit=false;
  toTrunk(v);
  if(v.y>-.24&&v.y<.88){
   const y=clamp(v.y,-.1,.8),[w,d]=trunk(y),mid=spine(Math.max(0,y)),e=Math.pow(Math.pow(Math.abs((v.x-mid)/(d+r)),2.6)+Math.pow(Math.abs(v.z/(w+r)),2.6),1/2.6);
   if(e<1){const k=1/Math.max(e,.08);v.x=mid+(v.x-mid)*k;v.z*=k;hit=true;}
  }
  fromTrunk(v);
  v.y-=BODY.drop;v.applyQuaternion(BODY.tiltBack);
  for(let i=0;i<2;i++){
   const side=i?1:-1,t=BODY.v.set(v.x,v.y-HIPS,v.z-side*.15).applyQuaternion(BODY.legsBack[i]);
   if(t.y<.08&&t.y>-.76){
    const R=(t.y>-.58?.17:.125)+r,far=hyp(t.x,t.z);
    if(far<R){const k=R/Math.max(far,.02);t.x*=k;t.z*=k;t.applyQuaternion(BODY.legs[i]);v.set(t.x,t.y+HIPS,t.z+side*.15);hit=true;}
   }
  }
  v.applyQuaternion(BODY.tilt);v.y+=BODY.drop;
  if(!hit)break;
  moved=true;
 }
 return moved;
}
const insideBody=(v,r)=>outOfBody(BODY.t.copy(v),r);
// ---- how he holds it ----
// Everything is worked out from above, seen from the player: x ahead of him, z to his right. The blade is
// where it has to be (at the ball when he has it, pointing at the ball when it is near), the hands
// follow, and the shoulders, elbows and the rest of the body come after the hands.
const grips={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),e:new THREE.Vector3(),f:new THREE.Vector3(),g:new THREE.Vector3(),h:new THREE.Vector3(),i:new THREE.Vector3(),m:new THREE.Matrix4(),q:new THREE.Quaternion(),tilt:new THREE.Euler(),q0:new THREE.Vector3()},DOWN=new THREE.Vector3(0,-1,0);
// How he holds it: "at" is how far round to his own side the blade is and "far" how far away, x and z are where the
// top hand is and "hands" how high, "gap" how far down the shaft the other hand is; then the lean, the turn and the
// sideways bend of the body, how deep he goes in the knees and how wide he stands. "solo" is the speed from which
// he runs with one hand on the stick when the ball is not near
const HOLD={at:.62,far:1.55,x:.56,z:-.17,hands:1.38,gap:.52,lean:.42,twist:.16,bend:.1,crouch:.8,wide:.2,solo:150};
const freshGrip=s=>({at:.6*s,far:1.5,high:0,hands:1.44,turn:.9*s,low:1,top:1,lowAt:.5,air:0,wide:.1,T:v3(0,2,0),B:v3(0,3.6,0),free:[v3(.3,1.6,-.45),v3(.3,1.6,.45)],lean:-.4,twist:.15*s,bend:.07*s,crouch:.5,grab:0,face:1,solo:0,room:0,left:0,hit:null,beat:0});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function holdStick(p,f,dt,v){
 const s=f.side,r=f.rig,q=f.grip||(f.grip=freshGrip(s)),G=grips,g=HOLD,quick=Math.max(1,speed),near=rate=>1-Math.exp(-dt*rate*quick),joy=partying();
 let holds=ball.owner===p&&state!=='timeout'&&hyp(ball.x-p.x,ball.y-p.y)<60;
 r.frame.rotation.y=f.angle;
 // With the ball he stands a little behind it and beside it, so that there is room for his hands
 const cs=Math.cos(f.angle),sn=Math.sin(f.angle),room=holds&&!joy&&!p.deke?.wide||p.swing>0&&!joy?1:0;
 q.room+=(room-q.room)*near(8);
 f.root.position.x-=(cs*.32+sn*s*.17)*q.room*PLAYER;f.root.position.z-=(-sn*.32+cs*s*.17)*q.room*PLAYER;
 // the ball as he sees it
 const wx=(ball.x-W/2)/U-f.root.position.x,wz=(ball.y-GY)/U-f.root.position.z;
 let bx=(wx*cs-wz*sn)/PLAYER,bz=(wx*sn+wz*cs)/PLAYER;const bd=hyp(bx,bz),ba=Math.atan2(bz,bx),step=Math.sin(f.stride);
 // at rest: both hands on the stick, the blade on the floor in front of him, on his own side
 const jog=Math.min(1,v/110),w={at:g.at*s,far:g.far,high:.07*jog,hands:g.hands,low:1,top:1,lowAt:g.gap,air:0,lean:-g.lean+.12*jog,twist:g.twist*s-step*s*.09*jog,bend:g.bend*s*(1-.5*jog),crouch:g.crouch*(1-.45*jog),wide:g.wide*(1-.85*jog),x:g.x,z:g.z*s};
 let snap=false;
 const open=[null,null],mine=s>0?1:0,other=1-mine;// the low hand and the top hand
 const rest=1-Math.min(1,Math.max(0,(bd-3.2)/5));
 if(!holds&&!joy&&state!=='off'&&ball.h<1){
  // the blade turns towards a ball that is near
  const to=clamp(ba*s,-.8,1.2)*s;w.at+=(to-w.at)*rest*.85;
 }
 // Where the match has his blade (engine.js: it goes to meet the ball, after the ball of a man he is tackling, or back
 // behind a ball he is about to strike first time): the picture shows exactly that
 let lead=null;
 if(!holds&&!joy&&state==='play'&&p.sx!==undefined&&!(p.swing>0)&&(p.meets||p.onet||bd<4.5)){
  const ex=p.sx/U/PLAYER,ez=p.sy/U/PLAYER;lead=[ex*cs-ez*sn,ex*sn+ez*cs,(p.sh||0)/PLAYER];
  const far=hyp(lead[0],lead[1]);
  Object.assign(w,{at:Math.atan2(lead[1],lead[0]),far:clamp(far,.7,2.6),high:lead[2],low:far>1.9?0:1,crouch:Math.max(w.crouch,p.meets?.9:w.crouch)});
  if(p.meets)w.lean-=.06;
  if(p.onet){
   // wound up for the shot: side on, knees bent, the stick drawn back in both hands
   Object.assign(w,{far:Math.min(w.far,1.95),low:1,lean:-.44,crouch:.85,hands:1.5,twist:(g.twist+.45)*s,x:.4,z:-.1*s});
  }
 }
 // running free, far from the ball: one hand on the stick, the other arm goes with the stride
 q.solo+=((!holds&&!joy&&!lead&&v>(q.solo>.5?g.solo*.75:g.solo)&&bd>(q.solo>.5?5:7)&&!(ball.passed===p.t&&bd<12)?1:0)-q.solo)*near(7);
 const sad=joy&&p.sad,alone=q.solo>.5||sad;
 if(alone){
  const amp=sad?.12:.3+.25*Math.min(1,v/170);
  Object.assign(w,{at:-.1*s+step*.05,far:sad?1.5:1.95,high:sad?0:.06+.03*step,hands:sad?1.47:1.2,low:0,lean:sad?-.3:-.2,twist:-step*s*.16,bend:0,crouch:.15,wide:.03,x:(sad?.42:.6)-.06*step*s,z:-.33*s});
  // the free arm, bent at the elbow, swings against the leg on its own side
  const a=step*s*amp-.1,b=a*.9+(sad?-.9:.12);
  open[mine]=[.1+UPPER_ARM*Math.sin(a)+(FOREARM+.06)*Math.cos(b),2.06-UPPER_ARM*Math.cos(a)+(FOREARM+.06)*Math.sin(b),s*(.4-.12*Math.max(0,Math.sin(a)))];
 }
 if(p.one>0&&!holds&&!joy){
  // stretching for the ball with one hand
  const a=lead?clamp(Math.atan2(lead[1],lead[0]),-1.6,1.6):clamp(ba,-1.35,1.35);
  Object.assign(w,{at:a,far:lead?clamp(hyp(lead[0],lead[1]),1.2,2.6):clamp(bd+.02,1.5,2.5),high:lead?lead[2]:0,hands:1.2,low:0,lean:-.66,twist:-s*.45-a*.35,bend:0,crouch:1,wide:.16,x:.8,z:-.05*s});
  open[mine]=[-.3,-.7,s*.4,true];
 }
 if(holds&&!(p.swing>0)){
  // On his backhand side the top hand takes the ball out alone, which is its own side. On the forehand side both hands
  // stay on the stick, however far back the ball is: one hand would have to come across his body for it
  const wide=!!p.deke?.wide,one=wide||ba*s>(q.low>.5?2.6:2.4)||ba*s<(q.low>.5?-.85:-.65);
  // while he has room he moves it a little from side to side; it stays on the blade all the time: on the forehand,
  // or with the blade over it on the backhand when he has it across his body
  const calm=!p.guard&&!p.deke&&p!==freeHit&&Math.abs(ba)<.7?Math.min(1,v/90):0;
  q.beat+=dt*(4.4+p.ctl*.022)*calm;const sway=Math.sin(q.beat)*.07*calm;bz+=sway;q.sway=sway;
  const face=ba*s>(q.face>0?-.5:-.2)?1:-1;
  q.face+=(face-q.face)*near(26);
  Object.assign(w,{high:(1-Math.abs(q.face))*.07,hands:wide?1.22:one?Math.min(1.4,g.hands):g.hands,low:one?0:1,lean:wide?-.58:-Math.max(.34,g.lean+.03),twist:(g.twist+.1)*s-clamp(ba,-1.5,1.5)*(one?.42:.34)-clamp(ba*s-1.5,0,.8)*s*.55,bend:one?-Math.sign(ba)*.06:g.bend*s,crouch:wide?1:Math.max(.5,g.crouch)-Math.min(.3,v/500),wide:wide?.14:g.wide*(1-.8*jog)});
  // the top hand comes round with the body when the ball is out to one side
  const t=clamp(ba-.45*s,-1.9,1.9)*.5,hx=one?.52:g.x-.02,hz=one?-.1*s:g.z*s;w.x=hx*Math.cos(t)-hz*Math.sin(t);w.z=hx*Math.sin(t)+hz*Math.cos(t);
  // the free arm: held out against the man he keeps off the ball, or easy by his side
  if(one)open[mine]=p.guard?[.16,-.42,s*.36,true]:[.04,-.62,s*.2,true];
  // (his blade met it there: no reaching for it)
  q.grab=q.grab>0||hyp(q.far*Math.cos(q.at)-bx,q.far*Math.sin(q.at)-bz)>.8?Math.min(1,q.grab+dt*20*quick):1;
 }else{q.grab=0;q.sway=0;q.face+=(1-q.face)*near(12);}
 // a pass or a shot: the blade runs on after the ball and up, the body turns with it
 if(p.swing>q.left+.05)q.hit={to:Math.atan2(ball.vy,ball.vx),hard:ball.shot===p.t,at:q.at,far:q.far};
 q.left=Math.max(0,p.swing||0);
 if(p.swing>0&&q.hit&&!joy){
  const k=clamp(1-p.swing/.3,0,1),e=1-(1-k)**2,hit=q.hit,aim=clamp(wrap(hit.to+f.angle),-1.6,1.6),hard=hit.hard,end=aim-s*(hard?.62:.22);
  const high=(hard?.78:.1)*Math.sin(Math.PI*Math.min(1,k*1.05))**1.2,hands=1.5+(hard?.2*Math.sin(Math.PI*Math.min(1,k*.9)):0),run=Math.sqrt(STICK**2-(hands-high-FOOT)**2);
  Object.assign(w,{at:hit.at+(end-hit.at)*e,far:hit.far+(.58+run-hit.far)*Math.min(1,k*4),high,hands,low:1,lean:-.44+.14*e,twist:.15*s-aim*.3+s*(hard?.7:.25)*e,bend:.1*s*(1-e),crouch:.75,x:.42,z:-.12*s+.12*s*e});
  q.at=w.at;q.far=w.far;q.high=w.high;q.hands=hands;snap=true;
 }else if(!(p.swing>0))q.hit=null;
 // the stick goes up as for a shot
 if(p.slap&&!joy){q.grab=0;Object.assign(w,{at:1.25*s,far:1.3,high:.55,hands:1.6,twist:-.45*s,lean:-.34,x:.3,z:0});}
 if(joy&&!sad){
  const up=HIPS+.76,bob=p.cheer>0?Math.sin(performance.now()/110+p.beat*6)*.06:0,pump=p.pump?Math.sin(performance.now()/85)*.13:0,five=p.pose==='fiveL'?-1:p.pose==='fiveR'?1:0;
  Object.assign(w,{lean:-.1,twist:0,bend:0,crouch:.1,high:0});
  if(p.pose==='hug'){
   // arms round the men on either side, the stick hanging from the low hand
   Object.assign(w,{top:0,low:1,lowAt:.05,air:1,lean:-.24});q.T.lerp(G.a.set(.68,up-.08,s*.4),near(12));q.B.lerp(G.b.set(1.02,up-1.66,s*.78),near(12));
   open[other]=[.74,up+.06,-s*.46];
  }else if(five){
   const slap=p.slap?.1:0;
   if(five===s){Object.assign(w,{low:0,x:.26,z:-.46*s,at:-.52*s,far:1.25,hands:1.56});open[mine]=[.24+slap,up+.2,five*1.02];}
   else{Object.assign(w,{top:0,lowAt:.05,x:.26,z:.46*s,at:.52*s,far:1.25,hands:1.56});open[other]=[.24+slap,up+.2,five*1.02];}
  }else if(p.pose==='fist'){
   Object.assign(w,{low:0,x:.14,z:-.5*s,at:-.66*s,far:1.16,hands:1.6});open[mine]=[.26,up+.72+pump+bob,s*.44];
  }else if(p.cheer>0){
   // both arms up, the stick held high
   Object.assign(w,{low:0,air:1,lean:-.02});q.T.lerp(G.a.set(.2,up+.8+bob,-s*.6),near(12));q.B.lerp(G.b.set(.3,up+.8+STICK*.95,-s*(.95+bob)),near(12));
   open[mine]=[.22,up+.84-bob,s*.62];
  }else if(v>60){
   // jogging with the stick in one hand
   Object.assign(w,{low:0,at:-.1*s,far:1.5,high:.06,hands:1.5,lean:-.14,x:.4,z:-.36*s});
   const a=step*s*.45-.05,b=a*.9+.2;open[mine]=[.06+UPPER_ARM*Math.sin(a)+(FOREARM+.06)*Math.cos(b),2.1-UPPER_ARM*Math.cos(a)+(FOREARM+.06)*Math.sin(b),s*.38];
  }else{
   // standing at ease, the stick in one hand and the other arm hanging
   Object.assign(w,{low:0,at:-.3*s,far:1.24,hands:1.56,lean:-.07,x:.26,z:-.46*s});open[mine]=[.1,1.3,s*.42];
  }
 }
 // ---- everything goes smoothly to where it should be ----
 const k=near(13),soon=near(20);
 for(const n of['high','hands','lowAt','lean','twist','bend','crouch','wide'])q[n]+=((w[n]??0)-q[n])*(n==='high'&&lead?near(45):k);
 for(const n of['low','top','air'])q[n]+=(w[n]-q[n])*near(15);
 q.hx=(q.hx??w.x)+(w.x-(q.hx??w.x))*k;q.hz=(q.hz??w.z)+(w.z-(q.hz??w.z))*k;
 let mx,mz;
 if(q.grab>0){
  // at the ball: on its forehand side, or over it on the backhand
  const turn=Math.atan2(bz-q.hz,bx-q.hx),gap=.088*q.face*s,ex=bx-Math.sin(turn)*gap,ez=bz+Math.cos(turn)*gap,a=Math.atan2(ez,ex),d=hyp(ex,ez);
  q.at+=wrap(a-q.at)*Math.max(soon,q.grab);q.far+=(d-q.far)*Math.max(soon,q.grab);
 }else{const go=lead?near(50):soon;q.at+=wrap(w.at-q.at)*go;q.far+=(w.far-q.far)*go;}
 mx=q.far*Math.cos(q.at);mz=q.far*Math.sin(q.at);
 // ---- the body first: knees, trunk and head. His hands go with it ----
 const b=f.body,u=f.upper;
 u.rotation.set(q.bend,q.twist,q.lean);
 // his feet apart when he stands, the knees over them
 f.legs.forEach((leg,i)=>{leg.rotation.x=(i?-1:1)*q.wide;});
 b.position.y-=(.1*q.crouch+1.33*(1-Math.cos(q.wide)))*PLAYER;
 bodyNow(f);
 // the shoulder goes with the trunk, and the trunk with the body
 const shoulder=(v,side)=>fromTrunk(v.set(-.005,.765,side*.305));
 // ---- the stick runs from the blade through the place where the top hand wants to be. That place leans with him
 // into a sprint or a curve; with the blade near him the stick stands steeper and its end is higher ----
 const want=G.h.set(q.hx,q.hands,q.hz).applyQuaternion(BODY.tilt);
 const turn=Math.atan2(mz-want.z,mx-want.x);q.turn+=wrap(turn-q.turn)*(q.grab>.9||snap?1:soon);
 const ux=Math.cos(q.turn),uz=Math.sin(q.turn),foot=G.a.set(mx-ux*.2,FOOT+q.high,mz-uz*.2),top=G.b.copy(want).sub(foot);
 // (never flatter than a blade on the floor allows)
 top.y=Math.max(top.y,.36*hyp(top.x,top.z),.2);top.normalize().multiplyScalar(STICK).add(foot);
 if(q.air>.01){
  // held in the air the stick hangs from the hand
  foot.lerp(G.c.copy(q.B).applyQuaternion(BODY.tilt),q.air);top.lerp(G.c.copy(q.T).applyQuaternion(BODY.tilt),q.air);G.c.copy(foot).sub(top).normalize().multiplyScalar(STICK);
  if(q.air>.5)foot.copy(top).add(G.c);else top.copy(foot).sub(G.c);
 }
 // The end of the stick is never further off than his arm is long. The blade stays where it is, on the ball: the
 // stick turns about it towards his shoulder. Only a blade he cannot reach at all comes nearer.
 if(q.top>.5){
  const S=shoulder(G.e,-s),off=G.c.copy(top).sub(S),l=off.length();
  if(l>1.02){
   const to=G.d.copy(S).sub(foot),D=to.length();
   if(q.air<.5&&D<STICK+1.02&&D>.3){
    // as far towards the shoulder as it takes
    const axis=to.divideScalar(D),dir=G.f.copy(top).sub(foot).normalize(),most=Math.acos(clamp((STICK*STICK+D*D-1.02*1.02)/(2*STICK*D),-1,1)),now=Math.acos(clamp(dir.dot(axis),-1,1));
    if(now>most){
     const side=G.i.copy(dir).addScaledVector(axis,-dir.dot(axis));
     if(side.lengthSq()<1e-8)side.set(0,1,0).addScaledVector(axis,-axis.y);side.normalize();
     dir.copy(axis).multiplyScalar(Math.cos(most)).addScaledVector(side,Math.sin(most));top.copy(foot).addScaledVector(dir,STICK);
    }
   }else{
    top.copy(S).addScaledVector(off,1.02/l);off.copy(foot).sub(top).normalize();foot.copy(top).addScaledVector(off,STICK);
    // the blade stays on the floor
    if(q.air<.5&&foot.y<FOOT+q.high){const fall=top.y-FOOT-q.high,flat=Math.sqrt(Math.max(0,STICK**2-fall*fall)),out=hyp(off.x,off.z)||1;foot.set(top.x+off.x/out*flat,FOOT+q.high,top.z+off.z/out*flat);}
   }
  }
 }
 // ---- nothing of his goes through his own body: the hand at the end of the stick and the one on the shaft keep clear
 // of his trunk and thighs. The stick turns about its blade for that, or moves as a whole when it is in the air ----
 for(let n=0;n<3&&(q.top>.5||q.low>.5);n++){
  const along=G.c.copy(top).sub(foot).normalize(),by=G.i.set(0,0,0);
  if(q.top>.5){const c=G.d.copy(top).addScaledVector(along,-TOP_HAND),was=G.f.copy(c);if(outOfBody(c,.078))by.add(c.sub(was));}
  if(q.low>.5){const c=G.d.copy(top).addScaledVector(along,-q.lowAt),was=G.f.copy(c);if(outOfBody(c,.072))by.addScaledVector(c.sub(was),STICK/(STICK-q.lowAt));}
  if(by.lengthSq()<1e-8)break;
  top.add(by);
  if(q.air>.5)foot.add(by);else top.sub(foot).normalize().multiplyScalar(STICK).add(foot);
 }
 // never with a corner of the blade in the floor
 const tip=LIE-Math.asin(clamp((top.y-foot.y)/STICK,-1,1));if(tip<0&&q.air<.5){const up=Math.sin(-tip)*BLADE*.62;foot.y+=up;top.y+=up;}
 placeStick(r.stick,foot,top,q.turn);
 const axis=G.c.copy(top).sub(foot).normalize();
 for(let i=0;i<2;i++){
  const side=i?1:-1,arm=r.arms[i],isLow=i===mine,free=q.free[i],S=shoulder(G.e,side);
  let on=isLow?q.low:q.top,down=isLow?q.lowAt:TOP_HAND;
  if(isLow&&on>0){
   // the low hand holds the shaft where it can reach it: it slides up towards the other hand rather than let its arm
   // be stretched, and lets go of what it cannot reach at all
   const to=G.d.copy(top).sub(S),near0=to.dot(axis),room=1.03*1.03-(to.lengthSq()-near0*near0);
   if(room>0){const span=Math.sqrt(room);down=clamp(down,near0-span,near0+span);}
   if(room<=0||down<TOP_HAND+.13)on*=clamp(1-(G.d.copy(top).addScaledVector(axis,-Math.max(down,TOP_HAND+.13)).distanceTo(S)-1.05)/.14,0,1);
   down=Math.max(down,TOP_HAND+.13);
  }
  const at=G.d.copy(top).addScaledVector(axis,-down);
  // an empty hand: where the move asks for it, which leans with his body as everything does
  if(open[i]){const o=open[i];G.f.set(o[0],o[1],o[2]);if(o[3])G.f.add(S);else G.f.applyQuaternion(BODY.tilt);free.lerp(G.f,near(14));}else if(on>.6)free.lerp(at,near(18));else free.lerp(G.f.set(.3,1.55,side*.5).applyQuaternion(BODY.tilt),near(10));
  at.lerp(free,1-on);
  // a hand on its own goes no further than the arm, and not through his body
  const away=at.distanceTo(S);if(on<.75&&away>1.04)at.sub(S).multiplyScalar(1.04/away).add(S);
  if(on<.9)outOfBody(at,.085);
  setArm(arm,S,at,axis,on,side,isLow,alone&&isLow,near(16),joy&&p.pose==='fist');
 }
}
// ---- an arm: two bones from the shoulder to the wrist, and a hand that fits the stick ----
// The forearm seldom meets the shaft squarely: a top hand holds the end of the stick almost like a sword. So the
// wrist is not behind the middle of the hand but to the side the forearm comes from, and further up the shaft the
// flatter the forearm lies along it; the back of the hand follows, and the fingers stay round the shaft.
const ARM={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),e:new THREE.Vector3(),f:new THREE.Vector3(),x:new THREE.Vector3(),y:new THREE.Vector3(),z:new THREE.Vector3(),
 elbow:new THREE.Vector3(),hand:new THREE.Vector3(),fore:new THREE.Vector3(),want:new THREE.Vector3(),grip:new THREE.Quaternion(),free:new THREE.Quaternion(),m:new THREE.Matrix4(),back:new THREE.Vector3(),BACK:new THREE.Vector3(-1,0,0)};
// the elbow and the wrist for a wrist at "to" (seen from the shoulder), the elbow towards "pole"
function bendArm(to,pole,elbow,hand){
 const A=ARM,reach=UPPER_ARM+FOREARM,far=to.length(),d=Math.min(reach*.999,Math.max(.12,far)),dir=A.a.copy(to).divideScalar(far||1),x=(UPPER_ARM**2-FOREARM**2+d*d)/(2*d),h=Math.sqrt(Math.max(0,UPPER_ARM**2-x*x));
 // out of reach by a little: the arm is stretched, so that the hand stays where it belongs
 const long=Math.max(1,far/reach),out=A.b.copy(pole).addScaledVector(dir,-pole.dot(dir));
 if(out.lengthSq()<1e-6)out.set(0,0,1).addScaledVector(dir,-dir.z);out.normalize();
 elbow.copy(dir).multiplyScalar(x*long).addScaledVector(out,h);hand.copy(dir).multiplyScalar(d*long);
}
// S: the shoulder, at: the middle of the hand, axis: along the shaft towards its end, on: how firmly it holds,
// k: how far things move in this picture towards where they belong
function setArm(arm,S,at,axis,on,side,isLow,running,k,shut){
 const A=ARM,deg=Math.PI/180,closed=on>.5||!!shut;
 // fingers round the shaft, or an open hand (a fist is the closed hand without a stick)
 arm.wrap.scale.setScalar(closed?1:1e-4);arm.flat.scale.setScalar(closed?1e-4:1);
 // where the elbow points: out to the side for a hand above the shoulder, back for a free arm, out and back for
 // the low hand, and behind him for the top hand, which lets the forearm come to the stick from behind
 if(at.y>S.y+.25)A.want.set(.15,-.25,side);else if(running)A.want.set(-1,-.25,side*.3);else if(on<.5)A.want.set(-.7,-.8,side*.35);else if(isLow)A.want.set(-.55,-.35,side*.9);else A.want.set(-1,-.22,side*.42);
 arm.pole.lerp(A.want,k);
 // first as if the wrist were just short of the middle of the hand: that shows which way the forearm comes
 const toward=A.c.copy(at).sub(S),X=A.d.copy(toward).normalize();
 bendArm(toward.addScaledVector(X,-PALM*.8),arm.pole,A.elbow,A.hand);
 const fore=A.fore.copy(A.hand).sub(A.elbow).normalize();
 // ---- the hand round the shaft: its x from the wrist to the far side, its y along the shaft ----
 const along=fore.dot(axis),flat=A.e.copy(fore).addScaledVector(axis,-along),size=flat.length();
 if(!arm.across){arm.across=new THREE.Vector3();if(size>.05)arm.across.copy(flat).divideScalar(size);else arm.across.copy(X).addScaledVector(axis,-X.dot(axis)).normalize();}
 // it stays on its side of the shaft while the forearm passes along it, and otherwise goes where the forearm comes from
 if(size>.12)arm.across.lerp(flat.divideScalar(size),Math.min(1,k*1.6*Math.min(1,size/.4)));
 arm.across.addScaledVector(axis,-arm.across.dot(axis));
 if(arm.across.lengthSq()<1e-6)arm.across.copy(X).addScaledVector(axis,-X.dot(axis));arm.across.normalize();
 A.m.makeBasis(arm.across,axis,A.z.crossVectors(arm.across,axis));A.grip.setFromRotationMatrix(A.m);
 // between forearm and blade there are 40 degrees at least and 100 at most in the hand itself: the wrist does the rest
 const tilt=(90*deg-clamp(Math.acos(clamp(-along,-1,1)),40*deg,100*deg))*on;
 // ---- an empty hand: along the forearm, the thumb up (inwards when it is raised, forwards when it hangs) ----
 const up=Math.max(0,fore.y),down=Math.max(0,-fore.y),y=A.y.set(-down,-(1-Math.abs(fore.y)),side*up);
 y.addScaledVector(fore,-y.dot(fore));if(y.lengthSq()<1e-6)y.set(0,0,side).addScaledVector(fore,-fore.z*side);y.normalize();
 A.m.makeBasis(fore,y,A.z.crossVectors(fore,y));A.free.setFromRotationMatrix(A.m);
 const q=arm.hand.quaternion.copy(A.free).slerp(A.grip,on);
 // ---- the wrist, and the arm to it ----
 const wrist=A.f.set(-PALM*Math.cos(tilt),PALM*Math.sin(tilt),-side*.018),back=A.back.set(wrist.x-KNUCKLES[0],wrist.y,wrist.z+side*KNUCKLES[1]);
 arm.back.quaternion.setFromUnitVectors(A.BACK,A.x.copy(back).normalize());arm.back.scale.x=back.length()/(HAND_BACK*1.9);
 const reach=A.c.copy(wrist).applyQuaternion(q).add(at).sub(S);
 bendArm(reach,arm.pole,A.elbow,A.hand);
 // the elbow and the forearm stay out of his body too: the elbow swings round the line from shoulder to wrist, by as
 // little as it takes, to whichever side is nearer. It goes there at once and comes back slowly.
 const far=reach.length(),dir=A.a.copy(reach).divideScalar(far||1),d=Math.min((UPPER_ARM+FOREARM)*.999,Math.max(.12,far)),along0=(UPPER_ARM**2-FOREARM**2+d*d)/(2*d)*Math.max(1,far/(UPPER_ARM+FOREARM));
 const out=A.b.copy(A.elbow).addScaledVector(dir,-along0),side2=A.e.crossVectors(dir,out);
 const swung=t=>{const c=Math.cos(t),n=Math.sin(t);A.elbow.copy(dir).multiplyScalar(along0).addScaledVector(out,c).addScaledVector(side2,n);};
 const through=()=>insideBody(A.x.copy(S).add(A.elbow),.045)||insideBody(A.x.copy(A.elbow).lerp(A.hand,.5).add(S),.05)||insideBody(A.x.copy(A.elbow).lerp(A.hand,.78).add(S),.045);
 let need=0;
 if(through()){
  need=null;
  for(let t=.2;t<=2.61&&need===null;t+=.2)for(const way of[1,-1]){swung(t*way);if(!through()){need=t*way;break;}}
  if(need===null)need=0;
  else{
   // closer: between the last place inside and the first one clear
   let lo=need-.2*Math.sign(need),hi=need;
   for(let n=0;n<3;n++){const mid=(lo+hi)/2;swung(mid);if(through())lo=mid;else hi=mid;}
   need=hi;
  }
 }
 arm.swing=Math.abs(need)>=Math.abs(arm.swing||0)||need*(arm.swing||0)<0?need:(arm.swing||0)+(need-(arm.swing||0))*k*.5;
 swung(arm.swing);
 if(typeof ARMLOG!=='undefined'&&ARMLOG)ARMLOG.push([arm,side,isLow?1:0,+on.toFixed(2),+need.toFixed(2),+arm.swing.toFixed(2),A.elbow.toArray().map(x=>+x.toFixed(2)).join(','),A.hand.toArray().map(x=>+x.toFixed(2)).join(',')]);
 arm.up.position.copy(S);arm.up.quaternion.setFromUnitVectors(DOWN,A.x.copy(A.elbow).normalize());arm.up.scale.set(1,A.elbow.length()/UPPER_ARM,1);
 fore.copy(A.hand).sub(A.elbow);
 arm.low.position.copy(S).add(A.elbow);arm.low.quaternion.setFromUnitVectors(DOWN,A.x.copy(fore).normalize());arm.low.scale.set(1,fore.length()/FOREARM,1);
 arm.hand.position.copy(at);
}
