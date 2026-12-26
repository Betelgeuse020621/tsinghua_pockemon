// Sixth Teaching Building. Local +X follows a measured facade, +Z points out.
// Ground-floor passageways are open below the two levels of glazed bridges.
function createTeaching(T,scene,d){
 const group=new T.Group();group.name='第六教学楼 · A / B / C 区';scene.add(group);
 const terracotta=0xa8563e,clay=0x9d4c36,lightClay=0xb76651,shadow=0x753e32,bronze=0x4b413c,metal=0x414342,
       silver=0xbfc3c1,cement=0xd4d1c6,concrete=0xbdb6a8,deep=0x322e2b,stone=0xa59887;
 const mat=new T.MeshLambertMaterial(),cube=new T.BoxGeometry(),M=new T.Matrix4(),C=new T.Color();
 const parts=[],glass=[],directions=[];
 let X,Z,tx,tz,L,seed=333119;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function face(a,b){X=a[0];Z=a[1];tx=b[0]-X;tz=b[1]-Z;L=Math.hypot(tx,tz);tx/=L;tz/=L}
 function part(x,y,z,w,h,b,t,angle=0,fine=false){
   const cs=Math.cos(angle),sn=Math.sin(angle);
   const m=[tx*w*cs,-tx*h*sn,-tz*b,X+tx*x-tz*z,w*sn,h*cs,0,y,tz*w*cs,-tz*h*sn,tx*b,Z+tz*x+tx*z,0,0,0,1];
   parts.push([m,t,fine])
 }
 function seam(x,y,z,w,h,b,t=shadow){part(x,y,z,w,h,b,t,0,true)}
 function panel(x,y,z,w,h,shade=1){
   const corners=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
   // The opposite face of each bridge looks down the negative local Z axis.
   for(let j of z<0?[0,2,1,0,3,2]:[0,1,2,0,2,3]){
     const [u,v]=corners[j];
     glass.push(X+tx*u-tz*z,v,Z+tz*u+tx*z);
     directions.push(.065*shade,.114*shade,.143*shade)
   }
 }
 function window(x,y,z,w,h,n=2,transom=.24,frame=bronze){
   panel(x,y,z,w,h,.68+rand()*.83);
   const v=z+Math.sign(z)*.04;
   for(let k=0;k<=n;k++)part(x-w*.5+w*k/n,y,v,.061,h+.09,.085,frame);
   for(let s of [-1,1])part(x,y+h*.5*s,v,w+.09,.073,.091,frame);
   if(transom>0)seam(x,y+h*(.5-transom),v,w,.046,.085,frame)
 }
 function sill(x,y,z,w){
   part(x,y,z+.089,w+.24,.09,.365,silver);
   for(let i of [-1,1])seam(x+i*(w*.43),y-.132,z+.11,.05,.25,.296,metal)
 }
 function label(x,y,letter){
   // Raised aluminium letters and 区 glyph, with a separate shadow backing.
   const strokes={
    A:[[0,0,.22,.576],[.22,.576,.45,0],[.076,.206,.368,.206]],
    B:[[0,0,0,.576],[0,.576,.306,.576],[.306,.576,.408,.493],[.408,.493,.408,.375],[.408,.375,.285,.292],[.285,.292,0,.292],[.285,.292,.417,.20],[.417,.20,.417,.091],[.417,.091,.318,0],[.318,0,0,0]],
    C:[[.443,.458,.342,.565],[.342,.565,.107,.565],[.107,.565,.016,.442],[.016,.442,.016,.117],[.016,.117,.122,.013],[.122,.013,.335,.013],[.335,.013,.442,.098]]
   };
   for(const [a,b,c,f] of [...strokes[letter],[.59,.56,1.127,.56],[.605,0,.605,.56],[.605,.013,1.147,.013],[.68,.434,1.04,.107],[.704,.086,1.017,.462]]){
    const w=Math.hypot(c-a,f-b)+.027,ang=Math.atan2(f-b,c-a);
    part(x+(a+c)/2+.012,y+(b+f)/2-.013,.108,w,.073,.082,deep,ang);
    part(x+(a+c)/2,y+(b+f)/2,.159,w,.056,.027,0xe6dfc8,ang)
   }
 }
 function entry(x,w=4.18){
   part(x,1.598,.111,w+.23,3.181,.178,bronze);
   window(x,1.62,.215,w,2.78,4,.156,metal);
   part(x,3.36,.687,w+.76,.146,1.6,0x8b7763);
   part(x,3.437,.677,w+.81,.046,1.64,silver);
   seam(x,3.324,1.492,w+.76,.045,.037,deep);
   for(let j=-2;j<=2;j++)seam(x+j*w*.22,3.235,.84,.045,.095,1.26,metal);
   for(const s of [-1,1]){
    part(x+s*(w*.5+.085),1.714,.18,.131,3.157,.252,concrete);
    seam(x+s*(w*.5+.085),.432,.186,.167,.347,.307,stone);
    seam(x+s*.117,1.33,.39,.032,.693,.063,silver);
    for(const hh of [1.06,1.6])seam(x+s*.117,hh,.338,.023,.035,.11,metal)
   }
   part(x,.15,.511,w+.43,.28,1.271,stone)
 }
 const A=[[303.238,295.386],[284.34,317.016],[351.622,315.173],[367.762,297.074],[365.482,226.012],[349.112,243.389],[341.768,252.338],[309.847,287.57]];
 const B=[[315.142,265.351],[348.625,227.666],[277.798,231.641],[302.546,254.148]];
 const D=[[277.209,275.878],[282.982,287.148],[290.027,293.488],[301.607,280.574],[311.897,269.482],[298.831,258.056],[287.286,247.131],[279.959,255.802],[276.287,265.84]];
 function base(levels){
   const top=levels===5?19.85:16;
   // Large, fine horizontal joints give the red facing its ceramic-panel scale.
   for(let j=1;j<=levels*4;j++)seam(L/2,.16+j*.957,.032,L,.019,.018,0x7c402f);
   part(L/2,.132,.024,L,.245,.085,stone);
   part(L/2,top-.01,.026,L+.07,.196,.113,clay);
   seam(L/2,top+.11,.046,L+.072,.054,.184,0x8a6e5e);
 }
 function main(long){
   // End blade, eight projecting terracotta shades, silver oriels and open top gallery.
   const gap=long?10.4:9.8,left=long?4.9:5.3;
   const bay=(L-gap-3.88)/5;
   part((L+left-1)/2,10.75,.074,L-left-1,15.55,.059,0x743c30);
   for(let j=0;j<9;j++){
     const y=2.99+j*1.82;
     part((gap+left)/2,y,.565,gap-left+.77,1.23,1.083,j%3?terracotta:clay);
     seam((gap+left)/2,y+.59,.98,gap-left+.77,.041,.327,lightClay);
     seam((gap+left)/2,y-.572,1.115,gap-left+.77,.051,.038,shadow);
     for(let s of [-1,1])seam((gap+left)/2+s*1.08,y,1.123,.019,1.194,.033,shadow)
   }
   for(let j=0;j<5;j++){
     const x=gap+(j+.5)*bay;
     const w=bay*.654;
     part(x,9.703,.203,bay-.035,11.81,.266,terracotta);
     part(x,10.02,.372,w+.44,11.55,.475,0x969997);
     for(let k=0;k<3;k++){
       const y=5.93+3.826*k;
       window(x,y,.674,w,2.29,5,.27,0x4a4441);
       part(x,y+1.81,.683,w+.066,1.24,.096,0xb5b8b7);
       for(let l=-2;l<3;l++)seam(x+l*w/5,y+1.8,.742,.022,1.218,.024,0x909492);
       sill(x,y+1.161,.81,w);
       for(let s of [-1,1])part(x+s*w*.503,y+.014,.818,.145,2.53,.527,silver)
     }
     window(x,17.655,.234,bay-.746,2.32,3,.08,metal);
     part(x,17.606,.603,bay-.897,.105,.974,shadow);
     part(x,17.169,1.09,bay-.9,.07,.105,metal);
     // Recessed upper gallery, with dark metal railings between the piers.
     for(let j=-7;j<=7;j++)seam(x+j*(bay-.94)/15,16.757,1.085,.024,.78,.034,metal);
     seam(x,16.407,1.087,bay-.9,.046,.063,metal);
     for(let p of [-.49,.49])part(x+bay*p,17.59,.649,.386,2.724,1.1,terracotta);
     window(x,1.997,.13,bay-.711,3.27,5,.25,metal);
     for(let t of [-.47,.47]){
       part(x+bay*t,2.181,.48,.422,4.16,.88,clay);
       // Sloping fair-faced concrete light well cheeks below the ground-floor windows.
       const start=x+t*bay;
       for(let a=0;a<8;a++)part(start,.181+(7-a)*.044,.95+a*.32,.196,.346+(7-a)*.088,.331,cement)
     }
     part(x,4.367,.568,bay,1.104,1.115,clay)
   }
   for(let [y,h] of [[15.835,1.06],[19.423,1.094]])part((L+gap-2.2)/2,y,.586,L-gap-2.2,h,1.08,terracotta);
   part(L-2.58,10.7,.456,2.79,17.95,.878,clay);
   label(1.245,4.052,'A')
 }
 function standard(levels,style,door=false){
   const n=Math.max(1,Math.round((L-1.4)/(style==='C'?3.37:4.17))),span=(L-1.4)/n;
   const narrow=style==='C';
   for(let j=0;j<n;j++){
     const x=.7+span*(j+.5);
     for(let f=0;f<levels;f++){
       if(door&&f===0&&Math.abs(x-L/2)<2.73)continue;
       let w=Math.max(.72,span*(narrow?.43:.777));
       let h=narrow?1.74:2.32,y=2.34+f*3.826;
       window(x,y,.078,w,h,narrow?2:3,narrow?.205:.256);
       if(narrow){
        seam(x,y-h*.5-.045,.165,w+.233,.085,.341,0x8d8c82);
        for(const s of [-1,1])seam(x+s*(w*.5+.063),y,.052,.077,h+.16,.125,shadow)
       }
       if(!narrow&&f>0){
         sill(x,y+h*.5,.128,w);
         for(let k of [-1,1])seam(x+k*w*.486,y,.236,.049,h+.16,.376,metal)
       }
     }
   }
   if(door)entry(L*.5,Math.min(4.13,span-.215))
 }
 for(let i=0;i<A.length;i++){
   face(A[i],A[(i+1)%A.length]);base(5);
   if(i===1||i===3){main(i===1);continue}
   if(i===0){
     for(let j=0;j<4;j++){
       const x=2.56+4.33*j;
       for(let f=0;f<5;f++){
         if(f===0&&j===2)continue;
         window(x,2.53+3.82*f,.093,3.325,2.279,3);
         sill(x,3.71+3.82*f,.148,3.325)
       }
     }
     entry(11.21,3.555);
     for(let k=0;k<3;k++)for(let j=0;j<2;j++)window(L-5-j*1.88,2.751+k*7.64,.059,.556,.709,1,0);
     label(L-2.64,4.057,'A');continue
   }
   standard(5,'A',i===6||i===7)
 }
 for(let i=0;i<B.length;i++){
   face(B[i],B[(i+1)%B.length]);base(5);
   standard(5,'B',i!==3);if(i===2)label(1.6,4.16,'B')
 }
 for(let i=0;i<D.length;i++){
   face(D[i],D[(i+1)%D.length]);base(4);
   standard(4,i===2||i===3?'A':'C',i===7||i===2);
   if(i===1)label(L-2.53,3.924,'C')
 }
 // Each bridge is made of paired bands with a continuous dark-glazed middle.
 // The front and rear faces are individually framed, leaving an actual passage.
 function link(a,b,width){
   face(a,b);
   for(const [baseY,h] of [[4.871,4.72],[12.52,4.71]]){
     for(let s of [-1,1]){
       part(L/2,baseY+(s===1?h-.38:.38),0,L+.8,.76,width,terracotta);
       part(L/2,baseY+(s===1?h-.783:.78),0,L+.76,.08,width+.06,bronze)
     }
     part(L/2,baseY+.047,0,L+.78,.104,width+.012,0xb0a496);
     for(const s of [-1,1]){
       const v=width/2;
       window(L/2,baseY+h*.5,s*(v-.186),L,3.08,Math.max(4,Math.round(L/1.16)),.216,bronze);
       for(const y of [baseY+.739,baseY+h-.739]){
        seam(L*.5,y,s*(v+.046),L,.041,.073,silver);
        for(let j=1;j<9;j++)seam(j*L/9,y+(y<baseY+1?-.338:.338),s*(v+.017),.018,.628,.036,shadow)
       }
       for(let j=1;j<9;j++)seam(j*L/9,baseY+1.239,s*(v-.098),.032,1.06,.08,metal);
       part(L/2,baseY+1.78,s*(v-.11),L,.097,.14,bronze);
       for(const x of [0,L]){
         part(x,baseY+h*.5,s*(v-.235),.961,h,.564,clay);
         part(x,baseY+h*.5,s*(v+.057),.398,3.148,.045,0x375267)
       }
     }
     for(let j of [-1,1]){
      const x=L*.5+L*.26*j;
      part(x,baseY-.038,0,.55,.045,.55,0x787372);
      seam(x,baseY-.069,0,.454,.026,.454,0xe9e3c5)
     }
   }
 }
 link([296.73,285.81],[304.73,293.63],4.95);
 link([300.87,256.08],[313.55,267.44],5.24);
 link([339.53,237.77],[347.44,245.64],4.91);
 // Keep ribbon windows on the city glass shader to catch the same sky as nearby halls.
 const g=new T.BufferGeometry(),n=glass.length/3;
 g.setAttribute('position',new T.Float32BufferAttribute(glass,3));g.setAttribute('color',new T.Float32BufferAttribute(directions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*n),2));
 g.setAttribute('mask',new T.BufferAttribute(new Uint8Array(n).fill(6),1));g.setAttribute('occ',new T.BufferAttribute(new Uint8Array(n).fill(255),1,true));
 g.computeVertexNormals();g.computeBoundingSphere();
 const city=scene.children.find(m=>m.isMesh&&m.material?.isMeshPhongMaterial&&m.material.customProgramCacheKey()==='campus');
 const curtain=new T.Mesh(g,city?.material||new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 curtain.name='六教 · 连廊与窗玻璃';curtain.receiveShadow=true;group.add(curtain);
 for(let key of [false,true]){
   const items=parts.filter(p=>p[2]===key);
   if(!items.length)continue;
   const m=new T.InstancedMesh(cube,mat,items.length);m.name=key?'六教 · 陶板接缝及五金':'六教 · 陶板、铝窗与连廊';
   for(let i=0;i<items.length;i++){m.setMatrixAt(i,M.set(...items[i][0]));m.setColorAt(i,C.setHex(items[i][1]))}
   m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=!key;group.add(m);m.userData.sixFine=key
 }
 return {update(x,z,bird,quality){
   const dist=(x-322)**2+(z-271)**2;
   group.visible=bird||dist<(quality==='high'?940:396)**2;
   for(let m of group.children)if(m.userData.sixFine)m.visible=!bird&&dist<154**2
 }}
}
