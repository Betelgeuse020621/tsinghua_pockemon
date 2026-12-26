// Individual character panels, mounted along the upper terrace and the west track.
function createGrounds(T,scene){
 const words='为祖国健康工作五十年',cube=new T.BoxGeometry(),groups=[];
 function terrace(x,z,h,angle,step,w,bg,border,name){
  const root=new T.Group(),mat=new T.MeshLambertMaterial({color:border});
  root.name=name+' · '+words;root.position.set(x,h,z);root.rotation.y=angle;scene.add(root);groups.push(root);
  function post(u,v,r,s,y,t){let a=new T.Mesh(cube,mat);a.position.set(u,v,r);a.scale.set(s,y,t);a.receiveShadow=a.castShadow=true;root.add(a)}
  for(let j=0;j<words.length;j++){
   const u=(j-(words.length-1)/2)*step;
   const img=document.createElement('canvas');img.width=512;img.height=512;
   const ctx=img.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,512);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 372px STKaiti,KaiTi,"Songti SC","Noto Serif CJK SC",serif';
   ctx.fillStyle='#44122388';ctx.fillText(words[j],262,284);ctx.fillStyle='#fff9dc';ctx.fillText(words[j],256,277);
   let map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
   let face=new T.Mesh(new T.PlaneGeometry(w,w*1.045),new T.MeshLambertMaterial({map,emissive:0x544039,emissiveMap:map,emissiveIntensity:.85}));
   face.position.set(u,0,.098);face.name=words[j];root.add(face);
   post(u,0,0,w+.067,w*1.045+.067,.17);
   for(let a of [-1,1]){
    post(u+a*w*.318,-w*.34,-.135,.068,w*1.388,.087);
    post(u+a*w*.318,-w*.955,-.18,.29,.14,.41)
   }
  }
 }
 terrace(444.2,-46.1,12.58,Math.PI*.5+.035,7.58,3.68,'#bc2921',0x76221b,'东大操场看台');
 terrace(-370.62,27.23,1.377,Math.PI*.5+.067,3.87,1.86,'#9a287c',0x682454,'西大操场');
 const seats=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),11000);
 const clr=new T.Color(),trans=new T.Matrix4(),rot=new T.Quaternion(),basis=new T.Group();
 basis.position.set(450,0,-46);basis.rotation.y=Math.PI/2+.035;scene.add(basis);basis.add(seats);seats.receiveShadow=true;
 let used=0;
 function piece(u,y,v,w,h,b,col){
  trans.makeScale(w,h,b);trans.setPosition(u,y,v);seats.setMatrixAt(used,trans);seats.setColorAt(used++,clr.setHex(col))
 }
 for(let section=-5;section<=5;section++){
  const mid=section*14.76;
  for(let row=0;row<14;row++){
    let y=11.035-.43*row,z=-8.058+row*1.362;
    for(let j=0;j<24;j++){
     let u=mid+(j-11.5)*.55;
     const col=Math.abs(section)<2?[0xa52f24,0xa82f26,0x8e261f][(j+row*2)%3]:[0x93776a,0xac9684,0x927967][(j+row*2)%3];
     piece(u,y,z,.508,.135,.46,col);
     piece(u,y+.155,z-.216,.502,.278,.067,col)
    }
    piece(mid+7.38,y-.021,z,1.25,.093,1.22,0xd9ccba);
    piece(mid+7.38,y+.82,z,1.28,.059,.054,0x9e9d92);
    piece(mid+7.38,y+.4,z,.064,.85,.054,0x747a75)
  }
  piece(mid,5.3,10.454,14.73,.143,.19,0xd2cbbf);
  piece(mid,6.13,10.41,14.79,.068,.077,0x6a706c);
  piece(mid,4.66,10.503,14.82,.43,.18,0x8a3c36);
  for(let j=0;j<10;j++)piece(mid+(j-4.5)*1.47,5.65,10.39,.046,1.06,.05,0x6f746f);
  piece(mid,2.53,10.42,13.89,2.17,.18,0x65594f);
  piece(mid,2.47,10.565,13.41,1.81,.156,0x334450);
  for(let j=0;j<12;j++)piece(mid+(j-5.5)*1.13,2.49,10.68,.101,1.97,.19,0xb1a598);
  piece(mid,3.57,10.75,13.92,.156,.81,0xe1d3ba);
  piece(mid,1.44,10.7,13.96,.12,.5,0xb9a78f)
 }
 seats.count=used;seats.name='东大操场 · 阶梯看台';seats.computeBoundingSphere();
 return {update(x,z,bird){basis.visible=!bird&&Math.hypot(x-450,z+46)<169;for(let a of groups)a.visible=!bird&&Math.hypot(x-a.position.x,z-a.position.z)<221}}
}
