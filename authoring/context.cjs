// Evaluate the same procedural envelopes as the browser without DOM or WebGL.
// Omit lettering planes, which are drawn by the game and cast no shadows.
const fs=require('node:fs'),T=require('../dist/three.js');
const scene=new T.Scene(),shell=new T.MeshPhongMaterial();
shell.customProgramCacheKey=()=>'campus';
scene.add(new T.Mesh(new T.BufferGeometry(),shell));
const heritage=fs.readFileSync(__dirname+'/../dist/heritage.js','utf8');
const fakeLabel=()=>new T.Group();
new Function('T','scene','campusInscription',heritage+'\ncreateHeritage(T,scene);')(T,scene,fakeLabel);
scene.updateMatrixWorld(true);
const v=new T.Vector3(),m=new T.Matrix4(),ink=new T.Color();
const groups=[['中央主楼'],['图书馆老馆','老馆西翼','老馆东翼']];
for(const names of groups){
 const center=scene.getObjectByName(names[0]),back=center.matrixWorld.clone().invert();
 const points=[],tint=[],tri=[];
 for(const name of names)scene.getObjectByName(name).traverse(o=>{
  if(!o.isMesh)return;
  const {position:p,color:c,mask:k}=o.geometry.attributes,ix=o.geometry.index;
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,m);o.getColorAt(i,ink)}
   else m.identity();
   m.premultiply(o.matrixWorld).premultiply(back);
   const base=points.length/3;
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(m);
    points.push(v.x,v.y,v.z);
    if(c)ink.fromBufferAttribute(c,j);
    const h=ink.getHex();
    tint.push(h>>16,(h>>8)&255,h&255,k?Math.round(k.getX(j)):0);
   }
   for(let j=0;j<(ix?ix.count:p.count);j++)tri.push(base+(ix?ix.getX(j):j));
  }
 });
 for(const view of [new Uint32Array([points.length/3,tri.length]),new Float32Array(points),
  new Uint8Array(tint),new Uint32Array(tri)])process.stdout.write(Buffer.from(view.buffer));
}
