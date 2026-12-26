'use strict';
const $=id=>document.getElementById(id),T=window.THREE,can=$('world'),pi=Math.PI,rad=pi/180,clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const isTouch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<1000;
document.body.classList.toggle('touch',isTouch);
const views=['全校鸟瞰','主楼','学堂路','C 楼','紫荆公寓','大礼堂','二校门','近春园','东大操场','清华学堂','荷塘桥畔','清华路银杏','万泉河畔','罗姆楼','六教','综合体育馆','日晷','看台标语','篮球场','足球场'];
const order=[6,5,1,2,3,4,7,8,9,10,11,12,13,14,15,16,17,18,19];
const coords=[[0,222,6,20,52,2450],[544,429,11,18,32,380],[145,336,7,14,34,340],[187,-512,7,65,32,153],[197,-606,8,30,38,620],[-148,186,9,17,28,126],[-148,476,4,12,24,36],[-563,335,4,-26,42,206],[525,-18,4,34,34,462],[-93.24,335.44,5,-35,29,53],[-577.92,308.05,1,74,30,66],[-121,482,4,28,33,92],[-190,138,2,48,34,114],[850,-13,18,-132,29,162],[322,271,9,-44,33,185],[536,100,12,7,32,198],[-136.8,342,2,15,27,24],[444,-46,9,90,26,130],[417,-80,3,24,48,104],[523,-10,3,26,39,162]];
const starts=[[-148.038, 487.7, -148, 476], [547.79, 503, 544.44, 407.23], [148, 343, 134, 195], [243, -512, 183, -512], [226, -618, 251, -634], [-145.25, 224, -148, 173], [-148.038, 487.7, -148, 476], [-574.64, 322.4, -577.92, 308.05], [520, 49, 551, -70], [-107, 355, -93.24, 335.44], [-604.2, 307.9, -577.92, 308.05], [-146, 487, -115, 480.5], [-206, 145.8, -189.66, 138.56], [804, -60, 858, -5.45], [259.5, 334, 300, 303], [538.6, 181, 535.934, 100.199], [-135.86, 347.56, -136.8, 342], [520, -44, 443, -44], [417, -95, 421.82, -78.84], [518.5, -10, 524.78, 3.47]];
const pitchAngles=[10,9.1,1.7,8,13,14.2,10.7,3.4,3,11,-3.6,3.2,-4.9,13.7,13.2,9.9,-1.4,5.6,1,0];
const placeRadii=[1,215,145,92,144,140,100,194,163,70,44,46,48,105,78,77,27,34,55,54];
const labelHeights=[0,39,3,21,30,27,9,5,5,14,4,7,4,44,22,31,4,16,6,6];
// Each added destination keeps its walking view, plan marker and aerial framing together.
const newPlaces=[
 // Name, walker, pitch (degrees), marker x/z, height, neighbourhood, aerial angle / width.
 ['主楼喷泉',[549.28,588.9,544,407],1.3,548,564,2,60,4,98],
 ['自强科技楼',[690,102,765,113],16,768,113,26,105,-66,235],
 ['机械工程馆',[-65.784,486.596,-66.907,467.63],15.2,-67,459,17,31,16,74],
 ['美术学院',[688.52,620.571,707.506,619.842],14.3,730,620,18,58,-72,155],
 ['清芬园',[154.35,-115.83,175.215,-100.315],12,175,-59,17,64,-50,140],
 ['紫荆园',[216.74,-667.69,215.295,-696.65],13.3,212,-726,18,54,20,125],
 ['桃李园',[38.17,-594.32,17.94,-610.65],10.3,-10,-631,16,61,44,124],
 ['东南门',[565.31,1000.9,564.56,984.99],2.1,564,975,8,66,14,113],
 ['西校门',[-935.5,598.4,-914,597.4],8.2,-914,597,9,59,-70,75],
 ['新东门',[908,-171.3,888,-170.3],1.9,888,-170,5,46,72,84],
 ['紫荆门',[796,-445.1,779,-444.1],2.2,779,-444,5,46,75,82],
 ['南门',[229.5,1213,228,1194],2.1,228,1194,5,48,15,78],
 ['西北门',[-590,-251,-573,-253],2,-573,-253,5,48,-72,81],
 ['北门',[-620,-601,-603,-604],2,-603,-604,5,48,-72,80],
 ['西南门',[-425,1328,-418,1312],2,-418,1312,5,48,-18,80],
 ['图书馆老馆',[-105.54,77.72,-86.01,56.885],14.25,-86,57,18,45,-44,94],
 ['西体育馆',[-334.45,23.41,-381.61,27.13],7.55,-391,25,15,55,97,118],
 ['建华楼',[241.2,541.12,241.745,575.575],18.9,241.745,583,30,60,184,135],
 ['伟伦楼',[425.21,705.9,435,679],16.87,435,659,21,51,7,108],
 ['理科楼',[-560.49,64.52,-561.87,30.45],14.25,-562,22,21,44,9,119],
 ['新清华学堂',[209,411,247.1,407.9],15.4,281,407,31,69,-78,128],
 ['蒙民伟音乐厅',[164,379.7,182.75,378.53],17.5,202,376,19,36,-78,63],
 ['物理楼',[-393.63,-255.27,-395.185,-280.99],13.65,-395,-301,19,62,8,132],
 ['学堂路展板',[130.35,51,135.65,40],-.8,125,33,3,83,-14,105]
];
for(const [name,start,pitch,x,z,height,radius,angle,width] of newPlaces){
 if(name==='学堂路展板')order.splice(order.indexOf(2)+1,0,views.length);
 else order.push(views.length);
 views.push(name);starts.push(start);pitchAngles.push(pitch);
 coords.push([x,z,height*.44,angle,34,width]);labelHeights.push(height);placeRadii.push(radius)
}
let W=innerWidth,H=innerHeight,quality=isTouch?'low':'high',bob=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let tours,soundscape,paving,life,wayfinding,lobby=null;
let exhibits,sunlight,renderOutdoor,gates,dining,labs,plaza,monuments=[],streamActive=false,waterFrameTime=-1e5,understory,sidewalk,waterplants,architecture,bridges,curbs,bikes,pond,world,forest,flower,renderer,scene,sun,ambient,grid,cam,eye,fly,walking=true,dusk=false,mist=false,ready=false,mapImage;
let px=-148.05,pz=490,py=1.85,yaw=0,pitch=.195,active=6,step=0,focus=0,zoom=0,ox=0,oz=0,oy=0,tilt=0,az=0;
let key={},fingers=new Map(),joy=[0,0],sprint=false,paused=false,needsShadow=true,lastTime=0,needDraw=true,frame=0,toastTimer,dirty=true,modeWidth=0;
const sunDir=new T.Vector3(),spot=$('location'),ui=$('hud'),minimap=$('mini'),map=$('bigMap');
const touchHint='左手摇杆移动，向右侧滑动环顾';
const mouseGuide='<span><b class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></b>移动</span><span><kbd>Shift</kbd>奔跑</span><span><kbd>空格</kbd>跳跃</span><span><svg><use href="#mouse"/></svg>移动鼠标环顾 · Esc 显示鼠标</span>';
let lastShadowX=0,lastShadowZ=0;
let pace=1,sense=1,air=0,vy=0,lastTap=-1000,fastW=false;
const paceList=[['慢行',3,6.5],['标准',4.65,9.6],['快速',6.7,14]];
const senses=[['轻缓',.6],['标准',1],['灵敏',1.5]];
$('pace').onclick=()=>{pace=(pace+1)%3;$('pace').textContent=paceList[pace][0]};
$('sense').onclick=()=>{sense=(sense+1)%3;$('sense').textContent=senses[sense][0]};
function jump(){
 if(ready&&walking&&!lobby&&!paused&&air===0&&vy===0){vy=6.6;drawSoon()}
}
$('jump').onpointerdown=e=>{e.preventDefault();jump()};

function textToast(msg,t=2000){$('note').textContent=msg;$('note').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('note').classList.remove('show'),t)}
function drawSoon(shadow=false){if(shadow)needsShadow=true;needDraw=true;if(!frame&&ready)frame=requestAnimationFrame(tick)}
function at(x,z){
 const i=Math.floor((x+940)*2),j=Math.floor((z+910)*2);
 if(i<0||j<0||i>=3800||j>=4700)return 0;
 return grid[j*3800+i]||(mainPortico(x,z)!==null?2:0)
}
function walkable(x,z){
 return lobby?lobby.canWalk(x,z):freeGround(x,z)
}
function freeGround(x,z){return at(x,z)&&!historicObstacle(x,z)&&!rohmBlocked(x,z)&&!labs?.blocked(x,z)&&!dining?.blocked(x,z)&&!gates?.blocked(x,z)&&!plaza?.blocked(x,z)&&!exhibits?.blocked(x,z)&&!life?.blocked(x,z)&&!wayfinding?.blocked(x,z)}
function height(x,z){if(lobby)return lobby.height;const deck=onHistoricSteps(x,z)??bridges?.height(x,z)??paving?.height(x,z)??sidewalk?.height(x,z);if(deck!=null)return 1.65+deck;if(onForecourt(x,z))return 1.823;let y=at(x,z);return 1.65+(y>=3?y*.01:y===2?.2:.05)}
function nearestClear(x,z,limit=15){
 if(freeGround(x,z))return [x,z];
 for(let r=.5;r<=limit;r+=.5){
  let count=Math.ceil(2*pi*r/.45);
  for(let a=0;a<count;a++){let v=x+r*Math.cos(a*2*pi/count),w=z+r*Math.sin(a*2*pi/count);if(freeGround(v,w))return [v,w]}
 }
 return null
}
function move(dx,dz){
 let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.13)),sx=dx/n,sz=dz/n,m=0;
 for(let j=0;j<n;j++){
  const ax=px,az=pz;
  if(walkable(px+sx,pz))px+=sx;if(walkable(px,pz+sz))pz+=sz;
  m+=Math.hypot(px-ax,pz-az)
 }
 return m
}
function resize(){
 W=innerWidth;H=innerHeight;
 if(!renderer)return;
 const hd=quality==='high';
 const pixelBudget=hd?(isTouch?1820000:3450000):1460000;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,hd?1.8:1.15,Math.sqrt(pixelBudget/(W*H))));
 renderer.setSize(W,H,false);eye.aspect=W/H;eye.far=hd?1250:640;
 eye.fov=Math.max(45,Math.min(80,2*Math.atan(Math.tan(34*rad)/(W/H))/rad))-focus;
 eye.updateProjectionMatrix();if(!walking&&modeWidth)zoom=fitScale(modeWidth);drawSoon(true)
}
function light(){
 const a=walking?px:ox,b=walking?pz:oz;

 sunDir.set(dusk?-1.32:-.74,dusk?.48:.95,dusk?.83:1.03).normalize();
 sun.color.set(dusk?0xffad67:0xffedcf);sun.intensity=dusk?4.07:3.98;
 ambient.color.set(dusk?0xbdcdff:0xc2ddff);ambient.groundColor.set(dusk?0xc09885:0xd4c0a8);ambient.intensity=dusk?1.26:1.34;
 if(mist&&walking){
  sun.color.set(dusk?0xffd5ac:0xe1fff9);sun.intensity=dusk?1.34:1.68;
  ambient.color.set(0xb4dee7);ambient.groundColor.set(0x819697);ambient.intensity=1.07
 }
 const len=walking?300:3700;
 sun.target.position.set(a,0,b);
 const radius=sunlight.place(a,b,sunDir,walking,quality==='high',dusk);
 const size=walking?radius:clamp(zoom*Math.hypot(1,H/W)*.68,30,1900);
 sun.position.copy(sun.target.position).addScaledVector(sunDir,len);
 let sc=sun.shadow.camera;sc.left=sc.bottom=-size;sc.right=sc.top=size;sc.near=1;sc.far=len*2.1;sc.updateProjectionMatrix();
 sun.shadow.bias=-(walking?(quality==='high'?.024:.006)+size*.00011:.018+size*.00041)/sc.far;
 sun.shadow.normalBias=walking?.018:size*.0006;
 sun.shadow.radius=2;
 world.setLight(dusk,sunDir,sun.shadow,mist&&walking);gates.setLight(dusk);
 scene.fog=walking?new T.FogExp2(dusk?0xf6c19d:0xd5e5f0,quality==='low'?.0055:dusk?.00166:.00144):null;
 if(mist&&walking)scene.fog=new T.FogExp2(0xb2d7da,quality==='low'?.0088:.0044);
 scene.background.set(walking?0xd9e6f1:0xe2ecee);renderer.shadowMap.needsUpdate=true;
 lastShadowX=a;lastShadowZ=b;needsShadow=false
}
function setQuality(q){
 quality=q;$('quality').textContent=q==='high'?'精细':'流畅';if(!ready)return;
 forest.setQuality(q);plaza.setQuality(q);world.setSurroundings(forest,q==='high');
 resize();drawSoon(true)
}
function toggleMist(){
 mist=!mist;
 $('mist').textContent=mist?'开启':'关闭';$('mist').setAttribute('aria-pressed',String(mist));
 drawSoon(true);textToast(mist?'青雾 · '+(dusk?'傍晚':'午后'):'已关闭青雾')
}
function toggleLight(){
 dusk=!dusk;lobby?.setDusk(dusk);$('weather').querySelector('use').setAttribute('href',dusk?'#sunset':'#sun');drawSoon(true);textToast(mist?(dusk?'傍晚 · 青雾':'午后 · 青雾'):dusk?'傍晚 · 暖阳':'午后 · 晴天')
}
function currentPlace(x,z){
 if(active&&Math.hypot(x-starts[active][0],z-starts[active][1])<32)return views[active];
 let best=0,mn=Infinity;for(const i of order){
  let s=coords[i],d=Math.hypot(s[0]-x,s[1]-z)/placeRadii[i];if(d<mn){mn=d;best=i}
 }
 if(walking&&mn>1.16)return '清华园';
 return views[best]
}
function compass(a){
 let c=$('dial').getContext('2d');c.clearRect(0,0,464,114);
 let turn=(((a/rad)%360)+360)%360;
 const ns=['北','东北','东','东南','南','西南','西','西北'];
 c.textAlign='center';c.font='600 25px "PingFang SC","Noto Sans CJK SC",sans-serif';
 for(let k=Math.floor((turn-55)/5);k<=(turn+55)/5;k++){
  let x=232+(k*5-turn)*4.1;
  c.globalAlpha=clamp((232-Math.abs(x-232))/86,0,1);
  c.fillStyle=k%9===0?'#ffffff':'#ffffffb0';c.fillRect(x-1,52,2,k%9===0?16:k%3===0?10:6);
  if(k%9===0)c.fillText(ns[((k/9)%8+8)%8],x,38);
 }
 c.globalAlpha=1;c.fillStyle='#ffda94';c.beginPath();c.moveTo(232,72);c.lineTo(225,84);c.lineTo(239,84);c.fill()
}
function marker(c,u,v,a,s){
 c.save();c.translate(u,v);c.rotate(a);c.scale(s,s);
 c.beginPath();c.moveTo(0,-83);c.arc(0,0,83,-pi/2-.58,-pi/2+.58);c.lineTo(0,0);c.closePath();
 const f=c.createRadialGradient(0,0,0,0,0,84);f.addColorStop(0,'rgba(28,81,166,.36)');f.addColorStop(1,'rgba(28,81,166,.02)');c.fillStyle=f;c.fill();
 c.fillStyle='#2267ce';c.strokeStyle='white';c.lineWidth=4;c.lineJoin='round';c.shadowColor='#21364277';c.shadowBlur=7;c.beginPath();c.moveTo(0,-23);c.lineTo(16,16);c.lineTo(0,11);c.lineTo(-16,16);c.closePath();c.fill();c.stroke();c.restore()
}
function mini(){
 const c=minimap.getContext('2d'),scale=1.03;
 c.save();c.fillStyle='#d3dfdd';c.fillRect(0,0,370,370);c.translate(185,185);
 c.drawImage(mapImage,(-940-px)*scale,(-910-pz)*scale,1900*scale,2350*scale);
 tours?.trace(c, -px*scale,-pz*scale,scale,6);
 c.textAlign='center';c.textBaseline='middle';c.font='bold 25px Arial';
 c.fillStyle='#243835';c.beginPath();c.arc(0,-151,21,0,2*pi);c.fill();c.fillStyle='white';c.fillText('N',0,-150);
 for(let i of order){
  let x=(coords[i][0]-px)*scale,z=(coords[i][1]-pz)*scale;if(Math.hypot(x,z)<38||Math.hypot(x,z)>145)continue;
  c.fillStyle='#87522e';c.beginPath();c.arc(x,z,9,0,2*pi);c.fill();c.lineWidth=3;c.strokeStyle='white';c.stroke();
 }
 marker(c,0,0,yaw,1.14);c.restore()
}
let labelBounds=[];
function big(){
 labelBounds=[];
 const c=map.getContext('2d');c.drawImage(mapImage,0,0,950,1175);tours?.trace(c,470,455,.5,8);
 const pins=order.filter(i=>i<=15||i>=20).map(i=>[i,(coords[i][0]+940)*.5,(coords[i][1]+910)*.5]);
 const player=[0,((lobby?.door.x??px)+940)*.5,((lobby?.door.z??pz)+910)*.5];
 c.textAlign='center';c.font='bold 30px "PingFang SC","Noto Sans CJK SC",sans-serif';
 // Lay out the densest clusters first. Use the final painted rectangle as
 // the hit target, including labels moved in from the edge of the map.
 const obstacles=[...pins,player];
 const tags=pins.map(([i,x,y])=>({i,x,y,w:c.measureText(views[i]).width+28,
   density:pins.filter(([,u,v])=>Math.hypot(x-u,y-v)<145).length}));
 tags.sort((a,b)=>b.density-a.density||b.w-a.w);
 for(const {i,x,y,w} of tags){
  let best=Infinity,xb,yb;
  for(let j=-10;j<=10;j++)for(let k=-9;k<=9;k++){
   const u=clamp(x+k*(w*.21+5),w/2+9,941-w/2),v=clamp(y+27*j,28,1147);
   const score=Math.hypot(u-x,v-y)+Math.abs(u-x)*.08+(j>=0?3:0);
   if(score>=best)continue;
   if(labelBounds.some(([,left,top,ww])=>u+w/2+7>left&&u-w/2-7<left+ww&&v+29>top&&v<top+75))continue;
   if(obstacles.some(([id,a,b])=>Math.abs(a-u)<w/2+(id?12:21)&&Math.abs(b-v)<(id?35:44)))continue;
   xb=u;yb=v;best=score
  }
  if(best===Infinity)continue;
  labelBounds.push([i,xb-w/2,yb-23,w,46]);
  c.beginPath();c.moveTo(x,y);c.lineTo(xb,yb);c.strokeStyle='#233b33';c.lineWidth=3;c.stroke()
 }
 for(const [i,left,top,w,h] of labelBounds){
  c.fillStyle=i===active?'#95561c':'#233b33';c.beginPath();c.roundRect(left,top,w,h,10);c.fill();
  c.fillStyle='white';c.fillText(views[i],left+w/2,top+34)
 }
 for(const [,x,y] of pins){
  c.fillStyle='#bc7129';c.beginPath();c.arc(x,y,9,0,2*pi);c.fill();c.lineWidth=4;c.strokeStyle='white';c.stroke()
 }
 marker(c,((lobby?.door.x??px)+940)*.5,((lobby?.door.z??pz)+910)*.5,lobby?0:yaw,1.26);
 for(let b of $('spots').children)b.classList.toggle('here',Number(b.dataset.index)===active)
}
let labels=order.map(i=>{
 const mk=document.createElement('button');mk.textContent=views[i];mk.className='glass';mk.onclick=()=>goAerial(i);$('marks').append(mk);
 const b=document.createElement('button');b.dataset.index=i;b.textContent=views[i];b.onclick=()=>goWalk(i);let k=['','3','4','5','6','2','1','7','8','9','0','G','B','E','T','Y','J','K','U','I'][i];
 if(!isTouch&&k){const code=document.createElement('kbd');code.textContent=k;b.append(code)}
 $('spots').append(b);
 return mk;
});
function markPlaces(){
 let arr=[];
 order.forEach((i,j)=>{
  let [x,z]=coords[i],v=new T.Vector3(x,labelHeights[i],z).project(fly),u=(v.x+1)*W/2,h=(1-v.y)*H/2;
  const hide=zoom<165||h<108||h>H-96||u<49||u>W-49||arr.some(([a,b])=>Math.abs(a-u)<119&&Math.abs(b-h)<45);
  labels[j].hidden=hide;if(!hide){arr.push([u,h]);labels[j].style.left=u+'px';labels[j].style.top=h+'px'}
 })
}
function cancelKeys(){
 hover=null;key={};lastTap=-1000;fastW=false;joyPointer=null;fingers.clear();joy=[0,0];$('stick').firstElementChild.style.transform='';dragging=false;
}
function release(){if(document.pointerLockElement===can)document.exitPointerLock()}
function popup(id){
 cancelKeys();if(id||!walking)release();paused=!!id;for(const pane of document.querySelectorAll('.shade'))pane.hidden=id!==pane.id;
 soundscape?.update();
 if(id==='mapPanel')big();
 if(!id){if(walking)setLook(!tours?.auto);can.focus({preventScroll:true});lastTime=0;drawSoon()}
 else $(id).querySelector('.close').focus({preventScroll:true})
}
function fitScale(v){
 const w=W/H;
 return v===2450?Math.max(w<.78?2100:2320,w*(w<.78?2400:1960)):Math.max(v,v*w*.62)
}
function setMode(first){
 walking=first;document.body.classList.toggle('aerial',!walking);$('walkBtn').setAttribute('aria-pressed',walking);$('flyBtn').setAttribute('aria-pressed',!walking);
 $('marks').hidden=walking;$('controls').innerHTML=walking?mouseGuide:'<span>拖动旋转</span><span>滚轮缩放</span><span>右键平移</span><span>双击漫步</span>';cam=walking?eye:fly;
 popup(null);setLook(first);drawSoon(true)
}
function goWalk(i,position){
 if(!ready)return;
 tours?.dismiss();tours?.cancel();
 if(position){
  [px,pz]=position;pitch=.035;
  let min=Infinity;active=0;
  for(let j of order){let r=Math.hypot(px-starts[j][0],pz-starts[j][1]);if(r<min&&r<100){min=r;active=j}}
 }else if(i){
  [px,pz]=starts[i];yaw=Math.atan2(starts[i][2]-px,pz-starts[i][3]);pitch=rad*pitchAngles[i];active=i;
 }
 py=height(px,pz);air=vy=0;step=0;focus=0;resize();setMode(true);
 if(isTouch&&i===6)textToast('左侧摇杆移动 · 滑动画面环顾',3300)
}
function goAerial(i){
 if(!ready)return;
 tours?.dismiss();tours?.cancel();
 active=i;const v=coords[i];ox=v[0];oz=v[1];oy=v[2];az=v[3]*rad;tilt=v[4]*rad;
 if(!i&&W/H<.78){az=-.14;tilt=1.22}
 modeWidth=v[5];zoom=fitScale(modeWidth);setMode(false)
}
function moveView(){
 const a=(px-ox),b=(pz-oz);
 if(walking){
  eye.position.set(px,py+air+(bob?.014*Math.sin(step):0),pz);
  eye.rotation.set(pitch,-yaw,0,'YXZ')
 }else{
  fly.left=-zoom/2;fly.right=zoom/2;fly.top=zoom*H/W/2;fly.bottom=-fly.top;fly.updateProjectionMatrix();
  fly.position.set(ox+4000*Math.sin(az)*Math.cos(tilt),oy+4000*Math.sin(tilt),oz+4000*Math.cos(az)*Math.cos(tilt));fly.lookAt(ox,oy,oz)
 }
 cam.updateMatrixWorld();
 tours?.refresh();
 if(lobby){
  streamActive=false;spot.textContent=views[lobby.door.id]+'门厅';
  renderer.render(lobby.scene,eye);return
 }
 const x=walking?px:ox,z=walking?pz:oz,bird=!walking&&zoom>176;
 if(forest.update(x,z,bird))needsShadow=true;
 architecture.update(x,z,bird,quality);bridges.update(x,z,bird,quality);bikes.update(x,z,bird,quality);curbs.update(x,z,bird,quality);
 paving.update(x,z,bird);life.update(x,z,bird,quality);wayfinding.update(x,z,bird);
 flower.update(x,z,bird);sidewalk.update(x,z,bird,quality);understory.update(x,z,bird,quality);waterplants.update(x,z,bird,quality);
 for(const site of monuments)site.update(x,z,bird,quality);
 world.update(x,z,!walking,zoom,cam,quality);
 if(needsShadow||Math.hypot(x-lastShadowX,z-lastShadowZ)>7)light();
 if(walking)mini();else markPlaces();
 compass(walking?yaw:-az);
 spot.textContent=walking?currentPlace(px,pz):views[active];
 streamActive=pond.update(renderer,cam,x,z,walking,quality,dusk,sunDir,mist);
 world.updateGlass(renderer,scene,cam,x,z,walking,quality,dusk,mist);
 renderOutdoor(scene,cam,quality,dusk,sunDir,mist);
}
const stillAir=matchMedia('(prefers-reduced-motion: reduce)');
let breezeFrame=-1e5;
function setBreeze(time,amount){
 forest.setWind(time,amount);world.setWind(time,amount);understory.setWind(time,amount)
}
function tick(t){
 frame=0;if(!ready)return;
 const dt=lastTime===0?.016:clamp((t-lastTime)*.001,0,.1);lastTime=t;
 let keep=false;
 if(!paused&&walking){
  let x=(key.KeyD?1:0)-(key.KeyA?1:0)+joy[0],z=(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0)+joy[1];
  let da=(key.ArrowRight?1:0)-(key.ArrowLeft?1:0);
  // Some embedded browsers do not permit Pointer Lock. In those windows
  // a narrow edge band allows repeated turns without ever holding a button.
  if(!tours?.auto&&looking&&hover&&document.pointerLockElement!==can&&!isTouch){
    const edge=hover[0]<16?hover[0]-16:hover[0]>W-16?hover[0]-W+16:0;
    if(edge){yaw+=clamp(edge/16,-1,1)*1.91*dt*senses[sense][1];keep=true}
  }
  if(x||z||da)tours.manual();
  if(tours.advance(dt))keep=true;
  if(da){yaw+=da*dt*1.72;keep=true}
  if(x||z){
   const dist=dt*(lobby?2.65:paceList[pace][(key.ShiftLeft||key.ShiftRight||fastW||sprint)?2:1])/Math.max(1,Math.hypot(x,z));
   let moved=move((x*Math.cos(yaw)+z*Math.sin(yaw))*dist,(x*Math.sin(yaw)-z*Math.cos(yaw))*dist);
   step+=Math.min(moved*2.9,dt*18);soundscape.steps(moved);keep=true
  }
  if(vy!==0||air>0){
   air+=vy*dt-9*dt*dt;vy-=18*dt;
   if(air<=0){air=0;vy=0}
   keep=true
  }
  const h=height(px,pz);if(Math.abs(py-h)>.001){py+=(h-py)*(1-Math.exp(-17*dt));keep=true}
 }
 const breeze=walking&&!lobby&&quality==='high'&&!stillAir.matches&&!document.hidden;
 const activeWind=breeze&&!paused;
 if(needDraw||keep||(streamActive&&!paused&&t-waterFrameTime>=(quality==="low"?49:31))){
  needDraw=false;waterFrameTime=breezeFrame=t;
  setBreeze(t*.001,breeze?1:0);moveView()
 }else if(activeWind&&!streamActive&&t-breezeFrame>=48){
  // At rest reuse visibility, HUD, shadow depth and reflection render targets.
  breezeFrame=t;setBreeze(t*.001,1);renderOutdoor(scene,cam,quality,dusk,sunDir,mist)
 }
 if(keep)drawSoon();else{
  lastTime=0;
  if((streamActive||activeWind)&&!paused&&!frame)frame=requestAnimationFrame(tick)
 }
}
document.addEventListener('visibilitychange',()=>{if(ready&&!document.hidden)drawSoon()});
stillAir.addEventListener?.('change',()=>drawSoon());
function flyingPan(dx,dy){
 const sc=zoom/W;dy/=Math.sin(tilt);ox=clamp(ox+sc*(-dx*Math.cos(az)-dy*Math.sin(az)),-945,955);
 oz=clamp(oz+sc*(dx*Math.sin(az)-dy*Math.cos(az)),-950,1430);drawSoon(true)
}
function changeZoom(n,x=W/2,y=H/2){
 modeWidth=0;let v=clamp(zoom*n,18,Math.max(4600,fitScale(2450)*1.3));flyingPan((x-W/2)*(v/zoom-1),(y-H/2)*(v/zoom-1));zoom=v;drawSoon(true)
}
function look(x,y,locked=false){
 if(walking){
  tours?.look();x*=senses[sense][1];y*=senses[sense][1];yaw+=x*(locked?.00235:-.0039);pitch=clamp(pitch+y*(locked?-.00235:.0036),-1.31,1.41)
 }else{az-=x*.006;tilt=clamp(tilt+y*.005,.16,1.57)}
 drawSoon()
}
let dragging=false,panMode=false,joyPointer=null;
function pair(){let list=Array.from(fingers.values());return list.length===1?list[0]:[(list[0][0]+list[1][0])/2,(list[0][1]+list[1][1])/2,Math.hypot(list[0][0]-list[1][0],list[0][1]-list[1][1])]}
can.addEventListener('contextmenu',e=>e.preventDefault());
// Relative on every movement, including when a sandbox refuses Pointer Lock.
// Native mouse lock is only used to lift the screen-edge limit.
let looking=true,hover=null,lockPending=false,lockBlocked=false;
function setLook(on){
 looking=!!on&&walking&&!paused;hover=null;
 document.body.classList.toggle('looking',looking&&!isTouch);
 if(walking&&lobby){$('controls').innerHTML='<span>W A S D 漫步</span><span><kbd>P</kbd>拍照</span><span><kbd>Q</kbd>回到室外</span>';return}
 if(walking)$('controls').innerHTML=looking?(document.pointerLockElement===can?'<span>移动鼠标环顾</span><span><kbd>Esc</kbd>显示鼠标</span>':mouseGuide) :tours?.auto?'<span>单击画面环顾</span><span><kbd>C</kbd>暂停带路</span><span><kbd>P</kbd>拍照</span>':'<span>单击画面恢复环顾</span><span><kbd>M</kbd>校园地图</span>';
}
function denied(){
 lockPending=false;
 if(!lockBlocked&&!paused&&walking)textToast('已启用窗口内跟随 · Esc 显示鼠标',2200);
 lockBlocked=true
}
function requestLock(retry=true){
 if(!walking||paused||!ready||isTouch||lockPending||document.pointerLockElement===can)return;
 setLook(true);
 if(!retry&&lockBlocked)return;
 lockPending=true;
 try{
  if(can.requestPointerLock){const p=can.requestPointerLock();p?.catch(denied)}
  else denied()
 }catch(e){denied()}
}
can.onpointerdown=e=>{
 if(!ready||paused||document.pointerLockElement===can)return;
 can.focus({preventScroll:true});
 if(walking&&e.pointerType==='mouse'){
  if(e.button===0){setLook(true);requestLock();hover=[e.clientX,e.clientY]}
  return
 }
 can.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);panMode=e.button!==0||e.shiftKey;dragging=true;drawSoon()
};
can.onpointerleave=()=>{hover=null};
can.onpointermove=e=>{
 if(paused||!ready||document.pointerLockElement===can)return;
 if(walking&&e.pointerType==='mouse'){
  if(!looking)return;
  const x=hover?e.clientX-hover[0]:e.movementX||0,y=hover?e.clientY-hover[1]:e.movementY||0;
  hover=[e.clientX,e.clientY];
  if((x||y)&&Number.isFinite(x+y)&&Math.abs(x)<W*.8&&Math.abs(y)<H*.8)look(x,y,true);
  return
 }
 if(!fingers.has(e.pointerId))return;
 let p=pair();fingers.set(e.pointerId,[e.clientX,e.clientY]);let v=pair(),dx=v[0]-p[0],dy=v[1]-p[1];
 if(!walking&&(panMode||fingers.size>1)){
  flyingPan(dx,dy);if(p[2]&&v[2])changeZoom(p[2]/v[2],v[0],v[1])
 }else look(dx,dy)
};
can.onpointerup=can.onpointercancel=can.onlostpointercapture=e=>{
 fingers.delete(e.pointerId);if(fingers.size===0)dragging=false
};
document.addEventListener('pointerlockerror',denied);
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement===can&&looking&&walking&&!paused&&Number.isFinite(e.movementX+e.movementY))look(e.movementX,e.movementY,true)
});
document.addEventListener('pointerlockchange',()=>{
 lockPending=false;
 if(document.pointerLockElement===can){
  if(!walking||paused){release();return}
  lockBlocked=false;setLook(true)
 }else if(walking&&!paused){cancelKeys();setLook(false)}
});
can.ondblclick=e=>{
 if(walking||!ready||paused)return
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.clientX/W-1,1-2*e.clientY/H),fly);
 let hit=new T.Vector3();if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),hit))travel(hit.x,hit.z,30)
};
function travel(x,z,dist){
 const p=nearestClear(x,z,dist);
 if(p){goWalk(0,p);textToast('已到达附近空地',1000)}
 else{if(paused)popup(null);textToast('这里无法落脚，请选择校内的道路或空地')}
}
can.addEventListener('wheel',e=>{
 e.preventDefault();if(!ready||paused)return;
 const delta=clamp(e.deltaY*(e.deltaMode===1?.04:.00138),-.38,.38);
 if(walking){focus=clamp(focus-delta*21,-13,18);resize()}else changeZoom(Math.exp(delta),e.clientX,e.clientY)
},{passive:false});
const joystick=e=>{
 if(joyPointer!==e.pointerId)return;
 const a=$('stick').getBoundingClientRect(),u=e.clientX-a.x-a.width/2,v=e.clientY-a.y-a.height/2,s=Math.max(a.width*.34,Math.hypot(u,v));
 joy=[u/s,-v/s];$('stick').firstElementChild.style.transform='translate('+u/s*33+'px,'+v/s*33+'px)';drawSoon()
};
$('stick').onpointerdown=e=>{joyPointer=e.pointerId;$('stick').setPointerCapture(joyPointer);joystick(e)};
$('stick').onpointermove=joystick;
$('stick').onpointerup=$('stick').onpointercancel=$('stick').onlostpointercapture=e=>{if(joyPointer===e.pointerId){joy=[0,0];joyPointer=null;$('stick').firstElementChild.style.transform=''}};
$('sprint').onclick=()=>{sprint=!sprint;$('sprint').setAttribute('aria-pressed',sprint)};
$('flyBtn').onclick=()=>{if(walking)goAerial(0);else goAerial(active)};
$('walkBtn').onclick=()=>{if(!walking)goWalk(active);else{requestLock();can.focus()}};
$('places').onclick=$('radar').onclick=()=>popup('mapPanel');
$('overview').onclick=()=>goAerial(0);
$('helpBtn').onclick=()=>popup('guide');
$('weather').onclick=toggleLight;
$('mist').onclick=toggleMist;
$('plus').onclick=()=>changeZoom(.68);$('minus').onclick=()=>changeZoom(1/.68);
$('reset').onclick=()=>goWalk(6);
$('bob').textContent=bob?'开启':'关闭';$('bob').onclick=()=>{bob=!bob;$('bob').textContent=bob?'开启':'关闭';drawSoon()};
$('quality').onclick=()=>setQuality(quality==='high'?'low':'high');
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){textToast('当前窗口不支持全屏')}};
if(!document.fullscreenEnabled)$('full').hidden=true;
map.onclick=e=>{
 let b=map.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*1900-940,z=(e.clientY-b.top)/b.height*2350-910;
 const u=(x+940)/2,v=(z+910)/2;
 for(let [i,left,top,w,h] of labelBounds)if(u>=left&&u<left+w&&v>=top&&v<top+h){goWalk(i);return}
 for(let i of order)if(Math.hypot(coords[i][0]-x,coords[i][1]-z)<18){goWalk(i);return}
 travel(x,z,24)
};
for(let s of document.querySelectorAll('.shade')){
 s.querySelector('.close').onclick=()=>popup(null);s.onclick=e=>{if(e.target===s)popup(null)}
}
$('guideData').innerHTML=(isTouch?[['移动与转向','左手摇杆 · 滑动画面'],['鸟瞰','单指旋转 · 双指平移缩放'],['切换跑步','轻触跑步按钮'],['暂停带路','摇杆移动或点暂停'],['进入门厅','走近门口或打开漫游路线'],['保存风景','点相机预览和保存']]:[['路线 · 暂停或继续带路','N · C'],['看导览牌或进入门厅','走近后按 Q'],['拍照 · 环境声','P · O'],['移动与奔跑','W A S D · 按住 Shift 或双击 W'],['跳跃','空格'],['环顾与变焦','直接移动鼠标 · 滚轮'],['锁定或显示鼠标','单击画面 · Esc'],['放大与平移鸟瞰','滚轮 · 右键拖动'],['从鸟瞰进入地面','双击校内位置'],['切换地标','1 至 9、0'],['清华路银杏 · 万泉河畔','G · B'],['罗姆楼 · 六教 · 综合体育馆','E · T · Y'],['日晷 · 看台标语','J · K'],['篮球场 · 足球场','U · I'],['地图 · 视角 · 日照','M · V · L'],['隐藏或显示界面','H']]).map(([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>').join('');
addEventListener('keydown',e=>{
 if(!ready||e.ctrlKey||e.altKey||e.metaKey)return;
 const c=e.code;
 if(c==='Escape'){if(paused)popup(null);else if(walking){release();setLook(false)}ui.hidden=false;return}
 if(c==='KeyM'&&!e.repeat){popup(paused?null:'mapPanel');return}
 if(c==='KeyN'&&!e.repeat){if(!$('routes').hidden)popup(null);else if(!paused)tours.open();return}
 if(paused)return;
 if(!e.repeat){
  if(c==='KeyC'){tours.toggle();return}
  if(c==='KeyQ'&&!$('interact').hidden){$('interact').click();return}
  if(c==='KeyO'){soundscape.toggle();return}
  if(c==='KeyP'){tours.snapshot();return}
 }
 if(walking&&c==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)jump();return}
 if(walking&&c==='KeyW'&&!e.repeat){const t=performance.now();fastW=t-lastTap<290;lastTap=t}
 if(['KeyW','KeyS','KeyD','KeyA','ArrowLeft','ArrowDown','ArrowUp','ArrowRight','ShiftLeft','ShiftRight'].includes(c)){e.preventDefault();if(walking&&!isTouch&&!e.repeat&&/^Key[WASD]$/.test(c)&&document.pointerLockElement!==can){if(!looking)setLook(true);if(!lockBlocked)requestLock(false)}key[c]=true;drawSoon();return}
 if(e.repeat)return;
 if(c==='KeyH')ui.hidden=!ui.hidden;
 if(c==='KeyF')$('full').click();
 if(c==='KeyL')toggleLight();
 if(c==='KeyZ')toggleMist();
 if(c==='KeyV')walking?goAerial(0):goWalk(active);
 if(c==='KeyR')goWalk(6);
 if(c==='KeyG')goWalk(11);
 if(c==='KeyB')goWalk(12);
 const extra={KeyE:13,KeyT:14,KeyY:15,KeyJ:16,KeyK:17,KeyU:18,KeyI:19};if(extra[c])goWalk(extra[c]);
 if(/^Digit[0-9]$/.test(c))goWalk(order[(Number(c.slice(-1))+9)%10])
});
addEventListener('keyup',e=>{key[e.code]=false;if(e.code==="KeyW")fastW=false});addEventListener('blur',cancelKeys);addEventListener('resize',resize);
function progress(v,t){$('meter').firstElementChild.style.width=v+'%';$('progress').textContent=t}
async function getData(name){
 let bytes;
 if(ASSETS[name]){
  let s=atob(ASSETS[name]);bytes=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
 }else{let r=await fetch(name+'.bin');if(!r.ok)throw Error('Missing '+name);bytes=await r.arrayBuffer()}
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function imageOf(name){let img=new Image();img.src=ASSETS[name]?'data:image/jpeg;base64,'+ASSETS[name]:name+'.jpg';return img.decode().then(()=>img)}
function failure(msg){$('loading').hidden=false;$('meter').hidden=true;$('progress').textContent=msg}
async function begin(){
 try{
  progress(13,'正在载入校园与建筑');
  const names=['campus','paths','contact','forest','Auditorium','SecondGate','curbs','panels','flow','sidewalk','understory'];
  const parts=await Promise.all([...names.map(getData),imageOf('brick'),imageOf('minimap'),
   quality==='high'?loadStudio().catch(e=>{console.warn(e);return null}):null]);
  const d=Object.fromEntries(names.map((n,i)=>[n,parts[i]]));
  grid=new Uint8Array(d.paths);mapImage=parts[names.length+1];
  const f=new Float32Array(d.forest),pts=[];
  for(let i=0;i<f.length;i+=8){
   const tree=Array.from(f.subarray(i,i+8));
   // Keep foreground trees on the lawn, off the library and SEM
   // sightlines. Move just their occupied half-metre cells with the trunks.
   const shift=Math.hypot(tree[0]-174.19,tree[1]-384.59)<.3?[0,16]:
               Math.hypot(tree[0]+99.8,tree[1]-74.2)<.3?[-16,-10]:
               Math.hypot(tree[0]-437.1,tree[1]-676.68)<.3?[-24,0]:
               Math.hypot(tree[0]-237.23,tree[1]-557.54)<.3?[-13,0]:
               Math.hypot(tree[0]-246.64,tree[1]-555.88)<.3?[7,6]:null;
   if(shift){
    const [dx,dz]=shift;
    const centre=Math.floor((tree[1]+910)*2)*3800+Math.floor((tree[0]+940)*2);
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
     const i=centre+u+3800*v;
     if(!grid[i]){grid[i]=1;grid[i+dx+3800*dz]=0}
    }
    tree[0]+=dx*.5;tree[1]+=dz*.5
   }
   // Transplant the tree on the Zijing approach without reseeding the forest.
   if(onDiningPavement(tree[0],tree[1])){
    const dx=-10;
    for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
     const x=Math.floor((tree[0]+940)*2)+u,z=Math.floor((tree[1]+910)*2)+v;
     if(!grid[z*3800+x]&&Math.hypot(u,v)<2){
      grid[z*3800+x]=13;grid[z*3800+x+dx*2]=0
     }
    }
    tree[0]+=dx
   }
   // Bronze and yellow ginkgos on the main building's central avenue.
   const [x,z]=tree;
   if(z>536&&z<590&&Math.abs(Math.abs(x-550)-25)<2){
    tree[2]*=1.17;tree[3]*=1.18;tree[4]=205;tree[5]=165;tree[6]=26;tree[7]=0
   }
   pts.push(tree)
  }
  progress(48,'正在铺设道路与光影');
  await new Promise(r=>setTimeout(r,20));
  renderer=new T.WebGLRenderer({canvas:can,antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.outputColorSpace=T.SRGBColorSpace;
  renderOutdoor=createOptics(T,renderer);
  scene=new T.Scene();scene.background=new T.Color(0xd9e6f1);
  eye=new T.PerspectiveCamera(53,W/H,.095,640);fly=new T.OrthographicCamera(-1,1,1,-1,1,8450);cam=eye;
  ambient=new T.HemisphereLight(0xd5eaff,0xbca794,1.86);scene.add(ambient);
  sun=new T.DirectionalLight(0xffebce,2.48);sun.castShadow=true;scene.add(sun,sun.target);
  sunlight=createSunlight(T,scene,sun,renderer);
  world=makeLandscape(T,scene,d,parts[names.length],renderer,parts[names.length+2]);
  plaza=createPlaza(T,scene);pond=createPond(T,scene,d,plaza);
  architecture=makeArchitecture(T,scene,d);bridges=createBridges(T,scene);preparePaving(d);
  sidewalk=createSidewalk(T,scene,d);paving=createPaving(T,scene,d,sidewalk,at);bikes=createBikes(T,scene,sidewalk);curbs=createCurbs(T,scene,d);
  exhibits=createExhibits(T,scene,sidewalk);life=createStreetLife(T,scene,d,sidewalk,at);wayfinding=createWayfinding(T,scene);tours=createTours();soundscape=campusSound();
  progress(69,'正在生成树冠与花木');await new Promise(r=>setTimeout(r,15));
  forest=createForest(T,scene,pts,quality,d);
  gates=createGates(T,scene,d);
  flower=createGarden(T,scene);understory=createUnderstory(T,scene,d);waterplants=createWaterPlants(T,scene);dining=createDining(T,scene,d);
  labs=createLandmarks(T,scene,d);
  monuments=[exhibits,dining,gates,labs,avenueDetails(T,scene,sidewalk),createHeritage(T,scene),createArts(T,scene,d),createManagement(T,scene,d),createStudentCenter(T,scene,d),createRohm(T,scene,d),createTeaching(T,scene,d),createSports(T,scene,d),createGrounds(T,scene,d),createFaculty(T,scene,d),createSundial(T,scene,d),createCourts(T,scene,d)];
  ready=true;resize();setQuality(quality);goWalk(6);progress(90,'正在进入二校门');
  await new Promise(r=>setTimeout(r,16));moveView();$('loading').hidden=true
 }catch(e){console.error(e);failure(!window.DecompressionStream?'请使用较新版本的 Chrome、Edge 或 Safari 打开。':!renderer?'未能载入三维场景，请检查浏览器硬件加速与文件是否完整。':'场景载入遇到问题，请重新打开。'+e.message)}
}
can.addEventListener('webglcontextlost',e=>{e.preventDefault();failure('图形设备暂停，请刷新页面后使用流畅画质。')});
can.addEventListener('webglcontextrestored',()=>location.reload());
begin();
