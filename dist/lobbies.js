// Two interpretive interiors. All positions are room-local; south is the garden door.
function createLobby(T,id,dusk){
  const hall=id===5, scene=new T.Scene(), pi=Math.PI;
  const X=hall?7:5.4, Z=hall?6:5, H=hall?6.45:4.65;
  const walnut=0x59392b, dark=0x382723, stain=0x805136, brass=0xc39853, ivory=0xeadabb;
  const plaster=hall?0xe5d9bf:0xe8d9bc, trim=hall?0xcab99c:walnut;
  scene.name=(hall?'大礼堂':'清华学堂')+' · 门厅意景';
  scene.background=new T.Color(0x665139);
  let seed=5089;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const matte=new T.MeshPhongMaterial({specular:0x15100c,shininess:20});
  // Soft shading at wall/ceiling contacts. Grain follows the long axis of each timber.
  matte.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 roomPos;\nvarying vec3 grainUVW;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      roomPos=(instanceMatrix*vec4(transformed,1.)).xyz;
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      grainUVW=transformed*size*mix(vec3(1.),vec3(.07),step(vec3(max(size.x,max(size.y,size.z))-.01),size))+instanceMatrix[3].xyz;
    `);
    s.fragmentShader='varying vec3 roomPos;\nvarying vec3 grainUVW;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float edge=min(${X.toFixed(3)}-abs(roomPos.x),${Z.toFixed(3)}-abs(roomPos.z));
      float corner=max(${X.toFixed(3)}-abs(roomPos.x),${Z.toFixed(3)}-abs(roomPos.z));
      float heightAO=min(roomPos.y, ${H.toFixed(3)}-roomPos.y);
      float occ=.62+.38*smoothstep(-.12,.45,min(corner,heightAO));
      if(heightAO<.04)occ=.74+.26*smoothstep(.0,.6,edge);
      float f=dot(grainUVW,vec3(95.,121.,109.));
      float fiber=sin(f+sin(.21*f)+.52*sin(.36*f))*.075+sin(.17*f)*.034;
      float wood=step(diffuseColor.g,.14)*step(diffuseColor.g*1.65,diffuseColor.r);
      diffuseColor.rgb*=occ*(1.+fiber*wood*(1.-smoothstep(1.2,4.,fwidth(f))));
    `);
  };
  const bright=new T.MeshBasicMaterial({color:0xfff4cd});
  const boxes=[],round=[],orbs=[],bulbs=[],leaves=[],matrix=new T.Matrix4(),paint=new T.Color();
  function shape(list,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    matrix.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    matrix.scale(new T.Vector3(w,h,d));matrix.setPosition(x,y,z);list.push([matrix.clone(),c]);
  }
  function box(x,y,z,w,h,d,c,ry=0,rz=0){shape(boxes,x,y,z,w,h,d,c,0,ry,rz)}
  function drum(x,y,z,r,h,c,rx=0){shape(round,x,y,z,2*r,h,2*r,c,rx)}
  function ball(x,y,z,r,c,light=false){shape(light?bulbs:orbs,x,y,z,2*r,2*r,2*r,c)}
  function batch(list,geo,mat=matte){
    if(!list.length){geo.dispose();return}
    const m=new T.InstancedMesh(geo,mat,list.length);
    list.forEach(([mx,c],i)=>{m.setMatrixAt(i,mx);if(c!=null)m.setColorAt(i,paint.setHex(c))});
    m.computeBoundingSphere();scene.add(m);
  }
  function surface(w,h,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function panel(x,y,z,w,h,rot,m,flat=false){
    const g=new T.PlaneGeometry(w,h),a=new T.Mesh(g,m);
    a.position.set(x,y,z);a.rotation.y=rot;if(flat)a.rotation.x=-pi/2;scene.add(a);return a;
  }
  function plaque(str,x,y,z,w,h,back='#392e26',ink='#f6d88c',rot=0){
    const t=surface(1024,Math.max(100,Math.round(1024*h/w)),(g,W,B)=>{
      g.fillStyle=back;g.fillRect(0,0,W,B);g.strokeStyle=ink;g.lineWidth=4;
      g.strokeRect(12,12,W-24,B-24);g.lineWidth=1.4;g.strokeRect(21,21,W-42,B-42);
      g.fillStyle=ink;g.textBaseline='middle';g.textAlign='center';
      g.font='bold '+Math.floor(Math.min(B*.64,855/str.length))+'px STKaiti,KaiTi,"Songti SC","Noto Serif CJK SC",serif';
      Array.from(str).forEach((s,i)=>g.fillText(s,512+(i-(str.length-1)/2)*846/str.length,B*.54));
    });
    panel(x,y,z,w,h,rot,new T.MeshLambertMaterial({map:t,emissive:0x161008}));
  }
  const obstacles=[];
  const block=(x,z,w,d)=>obstacles.push([x,z,w/2+.28,d/2+.28]);
  // Inlaid floor with ambient contact darkening and pools of light from the windows.
  const floorMap=surface(1536,Math.round(1536*Z/X),(c,W,B)=>{
    const k=W/(2*X);c.translate(W/2,B/2);c.scale(k,k);
    const ax=hall?20:8,az=hall?18:56,dx=2*X/ax,dz=2*Z/az;
    c.fillStyle=hall?'#a49782':'#4a3327';c.fillRect(-X,-Z,2*X,2*Z);
    for(let j=0;j<az;j++)for(let i=-1;i<ax;i++){
      const u=-X+(i+(hall?0:.5*(j%2)))*dx,v=-Z+j*dz;
      c.fillStyle=hall?('hsl(38,24%,'+(75+rand()*8)+'%)'):('hsl('+(23+rand()*5)+',34%,'+(33+rand()*10)+'%)');
      c.fillRect(u,v,dx-.009,dz-.009);
      if(!hall)for(let t=0;t<14;t++){
        c.fillStyle='rgba(53,22,8,'+rand()*.13+')';c.fillRect(u+rand()*.25,v+rand()*dz,dx*.73,.009);
      }
      else{
        c.fillStyle='#645242';c.beginPath();c.moveTo(u-.075,v);c.lineTo(u,v-.075);c.lineTo(u+.075,v);c.lineTo(u,v+.075);c.fill();
      }
    }
    for(const [inset,l,t] of [[.6,.18,'#483b30'],[.74,.025,'#c2a367'],[.82,.042,'#6f583d']]){
      c.lineWidth=l;c.strokeStyle=t;c.strokeRect(-X+inset,-Z+inset,2*(X-inset),2*(Z-inset));
    }
    if(hall){
      c.save();c.translate(0,-.65);
      for(const [r,f] of [[2.16,'#564637'],[2.115,'#c9a868'],[2.075,'#543e2f'],[1.94,'#d6bf97'],[1.9,'#55483c'],[1.87,'#ede1c8']]){
        c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,2*pi);c.fill();
      }
      for(let i=0;i<16;i++){
        c.rotate(pi/8);const reach=i%2?1.35:1.82;
        for(let s of [-1,1]){
          c.beginPath();c.moveTo(0,0);c.lineTo(s*.14,.64);c.lineTo(0,reach);c.closePath();
          c.fillStyle=s<0?'#7a543b':'#b99655';c.fill();
        }
      }
      c.restore();
    }else{
      c.fillStyle='#414938';c.fillRect(-1.42,-2.3,2.84,7.28);
      for(const [ins,l,f] of [[.08,.024,'#c59e63'],[.17,.08,'#83643f'],[.26,.02,'#dfc89a']]){
        c.strokeStyle=f;c.lineWidth=l;c.strokeRect(-1.42+ins,-2.3+ins,2.84-2*ins,7.28-ins);
      }
      c.fillStyle='#b0955b';
      for(let s of [-1,1])for(let i=-2;i<=5;i+=.15){
        c.save();c.translate(s*1.25,i);c.rotate(pi*.25);c.fillRect(-.029,-.029,.058,.058);c.restore();
      }
    }
    for(let i=0;i<4;i++){
      const edge=i%2?Z:X,g=c.createLinearGradient(edge,0,edge-.93,0);
      g.addColorStop(0,'rgba(25,15,6,.66)');g.addColorStop(.26,'rgba(25,15,6,.24)');g.addColorStop(1,'rgba(25,15,6,0)');
      c.fillStyle=g;c.fillRect(edge-1,-X,1,2*X);c.rotate(pi/2);
    }
    function pool(u,v,w,b,t){
      c.save();c.translate(u,v);c.scale(w,b);
      const g=c.createRadialGradient(0,0,.18,0,0,1);g.addColorStop(0,t);g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    if(!hall)pool(0,-.44,2.55,1.4,'rgba(24,13,5,.65)');
    for(let s of [-1,1]){
      if(hall)for(let z of [-3.36,3.36])pool(4.24*s,z,1.45,1.45,'rgba(36,23,14,.66)');
      for(let z of [-Z*.61,Z*.61])pool((X-.7)*s,z,1.42,1.15,'rgba(27,17,10,.56)');
      pool(s*(X-.52),0,1.15,2.26,'rgba(24,17,10,.68)');
    }
    c.save();c.transform(1,-.32,0,1,0,0);c.fillStyle='rgba(255,229,158,.24)';
    for(let z of [-Z*.61,0,Z*.61])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      c.fillRect(-X+.79+1.39*i,z-X*.32-.8+.55*j,1.315,.49);
    }
    c.restore();
  });
  panel(0,0,0,2*X,2*Z,0,new T.MeshPhongMaterial({map:floorMap,specular:0x2f261b,shininess:30}),true);
  box(0,H+.08,0,2*X,.16,2*Z,ivory);
  const glassTex=surface(384,576,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c2e2f6');g.addColorStop(.73,'#fff7db');g.addColorStop(1,'#a5af78');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1550;i++){
      const x=rand()*w, y=rand()*h;
      if(y<145+120*Math.sin(x*.011)+74*rand())continue;
      c.fillStyle='hsla('+(65+rand()*33)+',36%,'+(53+rand()*35)+'%,.50)';c.beginPath();c.arc(x,y,4+rand()*24,0,2*pi);c.fill();
    }
  });
  const panes=new T.MeshBasicMaterial({map:glassTex});
  for(let s of [-1,1]){
    box(X*s+s*.075,H/2,0,.15,H,2*Z,plaster);
    box(0,H/2,(Z+.075)*s,2*X,H,.15,plaster);
    for(let [y,h,d,c] of [[.55,1.1,.075,trim],[.114,.222,.135,dark],[.27,.059,.09,brass],[1.1,.124,.136,trim],[1.17,.035,.169,brass],[H-.47,.095,.13,trim],[H-.235,.26,.22,trim],[H-.06,.135,.34,ivory]]){
      box(s*(X-d*.48),y,0,d,h,2*Z,c);box(0,y,s*(Z-d*.48),2*X,h,d,c);
    }
    for(let i=-5;i<=5;i++){
      box(s*(X-.082),.659,i*Z/6,.056,.756,.065,trim);
      box(i*X/6,.659,s*(Z-.082),.065,.756,.056,trim);
    }
    for(let z of [-Z*.61,0,Z*.61]){
      const ww=hall?2.04:1.78,wh=hall?3.48:2.52,y=1.35+wh/2;
      panel(s*(X-.053),y,z,ww,wh,-s*pi/2,panes);
      for(let i of [-1,1]){
        box((X-.115)*s,y,z+i*ww/2,.196,wh+.18,.148,walnut);
        box((X-.125)*s,y+i*wh/2,z,.226,.133,ww+.24,walnut);
        box((X-.10)*s,y,z+i*ww/6,.064,wh,.046,walnut);
      }
      for(let i of [-1,0,1])box((X-.11)*s,y+i*wh/4,z,.076,.047,ww,walnut);
      box((X-.16)*s,1.26,z,.34,.103,ww+.34,trim);
      if(hall)for(let t of [-1,1]){
        for(let j=0;j<7;j++)drum(s*(X-.25)+.042*Math.cos(j*pi),2.99,z+t*(1.28-.08*j),.086,4.13,j%2?0x8b2b2b:0x6d2020);
        box(s*(X-.26),5.1,z,.327,.16,3.17,brass);
      }
    }
    // Bench beneath central window.
    let bx=s*(X-.57);
    block(bx,0,.66,2.52);
    for(let i=-2;i<=2;i++)box(bx+.116*i,.462,0,.109,.079,2.42,stain);
    for(let i=0;i<4;i++)box(bx+.263*s,.573+i*.11,0,.074,.095,2.42,walnut);
    for(let q of [-1,1])for(let r of [-1,1]){
      box(bx+r*.24,.225,q, .08,.45,.09,dark);
      box(bx,.33,q,.589,.092,.14,dark);
    }
    // Leafy planters in the far corners.
    let fx=s*(X-.785);
    for(let z of [-Z*.61,Z*.61]){
      block(fx,z,.71,.71);drum(fx,.294,z,.302,.572,0x785041);drum(fx,.575,z,.34,.098,0xa66e50);drum(fx,.632,z,.292,.022,0x33251b);
      for(let i=0;i<30;i++){
        const a=rand()*pi*2,l=.47+rand()*.68,r=.09+.151*rand();
        shape(leaves,fx+r*Math.sin(a),.64+l*.35,z+r*Math.cos(a),.093,l,.05,[0x487340,0x648944,0x355f39][i%3],.2+rand()*.89,a,0);
      }
    }
  }
  function doorway(x,z,s,w,h,exit){
    const face=v=>z-v*s;
    box(x,h/2,face(.087),w+.34,h,.18,dark);
    for(let q of [-1,1]){
      const u=x+q*w*.25;
      box(u,h/2,face(.185),w*.5-.023,h-.046,.101,walnut);
      for(let j=0;j<3;j++){
        const t=h*(.17+j*.325);
        box(u,t,face(.24),w*.392,h*.276,.033,stain);
        box(u,t,face(.258),w*.352,h*.244,.024,walnut);
        if(exit&&j>0)panel(u,t,face(.277),w*.34,h*.236,pi,panes);
      }
      box(x+q*.124,1.2,face(.338),.046,.51,.052,brass);
      for(let p of [-1,1])box(x+q*.124,1.2+p*.214,face(.283),.051,.035,.125,brass);
      box(x+q*(w*.5+.119),h*.5,face(.18),.169,h,.237,trim);
    }
    box(x,h+.031,face(.19),w+.582,.172,.303,trim);
    box(x,h+.138,face(.172),w+.66,.056,.346,brass);
    if(exit)plaque('出 口',0,h+.41,face(.108),1.18,.39,'#214e40','#fff7d0',pi);
  }
  doorway(0,Z,1,2.34,2.91,true);
  if(hall){
    // Three fluted fanlights and a gilt cornice above the inner doors.
    for(let i=-1;i<=1;i++){
      const u=i*4.22,h=i?2.73:3.13,r=i?1.22:1.45;
      doorway(u,-Z,-1,r*1.71,h,false);
      const y=h+.17;
      for(let n=0;n<31;n++){
        const a=(n+.5)*pi/31;
        box(u+Math.cos(a)*r,y+Math.sin(a)*r,-Z+.159,.25,.104*r,.252,n===15?brass:trim,0,a);
        box(u+Math.cos(a)*r*.47,y+Math.sin(a)*r*.47,-Z+.059,r*.88,.1*r,.096,0x5e7170,0,a);
      }
      for(let n=1;n<8;n++){
        let a=n*pi/8;box(u+r*.47*Math.cos(a),y+r*.47*Math.sin(a),-Z+.177,.91*r,.048,.054,brass,0,a);
      }
      drum(u,y,-Z+.18,.201,.104,brass,pi/2);
      for(let q of [-1,1]){
        const x=u+q*(r+.065);
        box(x,h*.5,-Z+.145,.245,h+.32,.302,trim);
        box(x,.256,-Z+.174,.35,.52,.38,ivory);
      }
    }
    for(let s of [-1,1]){
      for(let z of [-3.36,3.36]){
        const x=s*4.24;
        block(x,z,1.146,1.146);
        drum(x,H*.5,z,.401,H-.6,ivory);
        for(let j=0;j<20;j++){
          const a=2*pi*j/20;drum(x+.392*Math.cos(a),3.21,z+.392*Math.sin(a),.037,4.93,0xe2cead);
        }
        for(let t of [0,1]){
          const at=h=>t?H-h:h;
          box(x,at(.19),z,1.146,.38,1.146,trim);
          for(let [h,r,c] of [[.42,.625,ivory],[.51,.546,brass],[.595,.522,trim],[.691,.451,ivory]])drum(x,at(h),z,r,.11,c);
        }
      }
      box(s*4.24,H-.235,0,.85,.47,2*Z,trim);
      box(0,H-.231,s*3.36,2*X,.46,.758,trim);
      for(let i=-2;i<=2;i++)box(s*2.13,H-.061,i*1.233,4.26,.124,.127,trim);
      for(let y of [2.1,5.05])for(let u of [-2.08,2.08]){
        box(u,y,s*(Z-.07),.21,.462,.135,brass);box(u,y,s*(Z-.218),.058,.068,.33,brass);
        ball(u,y+.15,s*(Z-.38),.154,null,true);
      }
    }
    plaque('大礼堂',0,5.46,-Z+.12,2.89,.791,'#662a27','#ffe29d');
    // Suspended two-tier chandelier and stepped ceiling medallion.
    for(const [r,h,c] of [[2.6,.175,ivory],[2.29,.216,brass],[2.24,.254,plaster],[1.8,.319,trim],[1.74,.35,ivory],[.88,.379,brass],[.79,.411,trim]])drum(0,H-h,0,r,.098,c);
    drum(0,5.02,0,.056,2.14,brass);
    for(const [r,y,n] of [[1.24,4.52,12],[.69,4.031,8]]){
      drum(0,y,0,.215,.212,brass);
      for(let i=0;i<n;i++){
        const a=2*pi*i/n,x=r*Math.sin(a),z=r*Math.cos(a);
        box(x*.5,y,z*.5,.049,.059,r,brass,a);
        drum(x,y+.059,z,.117,.129,brass);ball(x,y+.274,z,.161,null,true);
        ball(x,y-.075,z,.072,brass);
      }
    }
    ball(0,3.83,0,.236,null,true);
  }else{
    // Oak cassettes, pendant lights and wall-to-wall book alcoves.
    for(let i=-2;i<=2;i++){
      box(0,H-.126,i*1.79,2*X,.253,.162,walnut);
      box(i*1.997,H-.105,0,.144,.208,2*Z,stain);
      box(0,H-.256,i*1.79,2*X,.026,.086,brass);
    }
    for(let s of [-1,1]){
      for(let p of [-1,1]){
        const x=1.8*s,z=p*1.79;
        drum(x,H-.69,z,.028,.941,brass);
        drum(x,3.521,z,.298,.114,walnut);drum(x,3.47,z,.339,.056,brass);
        shape(bulbs,x,3.351,z,.577,.393,.577,null);
        drum(x,3.162,z,.118,.059,brass);
      }
      let x=s*3.44;
      block(x,-Z+.28,2.63,.574);
      box(x,1.818,-Z+.125,2.61,3.636,.25,dark);
      for(let j of [-1,0,1])box(x+j*1.267,1.82,-Z+.28,.109,3.64,.563,walnut);
      box(x,.327,-Z+.289,2.53,.654,.545,walnut);
      box(x,3.64,-Z+.319,2.728,.097,.637,stain);
      box(x,3.74,-Z+.335,2.812,.121,.668,walnut);
      for(let j=0;j<=7;j++){
        const y=.678+j*.417;
        box(x,y,-Z+.31,2.621,.059,.609,stain);
        if(j===7)continue;
        for(let r of [-1,1]){
          let a=x+.64*r-.574;
          const end=x+.64*r+.57-.183*rand();
          while(a<end-.1){
            const h=.224+rand()*.124,w=.047+rand()*.058,u=-Z+.504+rand()*.038;
            box(a+w*.5,y+.03+h/2,u-.112,w-.004,h,.224,[0x864332,0x81472d,0x385350,0x80654a,0xae8d5d,0x394654,0x673f3f][Math.floor(rand()*7)]);
            for(let f of [.21,.786])box(a+w*.5,y+.03+h*f,u+.002,w*.78,.009,.006,brass);
            a+=w;
          }
        }
      }
    }
    box(0,2.19,-Z+.094,3.98,3.31,.18,walnut);
    for(let j=-15;j<=15;j++)box(j*.126,2.21,-Z+.201,.072,3.23,.063,stain);
    box(0,2.352,-Z+.259,3.53,2.048,.115,dark);
    plaque('清华学堂',0,2.677,-Z+.326,3.326,1.017,'#2d453d','#ffe2a4');
    plaque('自强不息　厚德载物',0,1.78,-Z+.326,3.326,.546,'#ede1c4','#3e3023');
    // Reading desk, inkstand, stacked volumes and an open notebook.
    const z=-.46;block(0,z,2.91,1.34);
    box(0,.873,z,2.91,.106,1.34,stain);box(0,.784,z,2.844,.076,1.271,walnut);
    for(let s of [-1,1]){
      box(0,.659,z+s*.53,2.65,.221,.104,walnut);
      box(0,.607,z+s*.588,2.64,.023,.023,brass);
      for(let q of [-1,1]){
        box(1.254*q,.402,z+s*.53,.16,.804,.16,walnut);
        box(1.254*q,.08,z+s*.53,.195,.16,.195,dark);
      }
      box(.182*s,.969,z+.125,.367,.067,.48,0xefe0bb,0,.113*s);
      for(let j=0;j<16;j++)box(.182*s,1.004,z-.054+j*.022,.247+rand()*.044,.003,.005,0x7d6c58,0,.113*s);
      for(let j=0;j<4;j++){
        const ry=.097*Math.sin(j*3.85);
        box(s*1.025,.969+j*.08,z-.109,.351,.059,.502,0xe0cb9c,ry);
        for(let f of [-1,1])box(s*1.025,.969+j*.08+.034*f,z-.109,.369,.012,.512,[0x613c2a,0x36524f,0x48413c,0x7d3631][j],ry);
      }
    }
    drum(.564,1.011,z-.31,.081,.176,brass);
    for(let i=-2;i<=2;i++)box(.564+i*.026,1.157,z-.31,.015,.325,.015,dark,0,-i*.065);
  }
  batch(boxes,new T.BoxGeometry());
  batch(round,new T.CylinderGeometry(.5,.5,1,32));
  batch(orbs,new T.SphereGeometry(.5,10,8));
  batch(leaves,new T.SphereGeometry(.5,6,5));
  batch(bulbs,new T.SphereGeometry(.5,18,12),bright);
  const sky=new T.HemisphereLight(0xfff5e7,0xe2caaa,1.97);
  const key=new T.DirectionalLight(0xffe4c2,1.34);key.position.set(-6,5,5);
  const pendant=new T.PointLight(0xffd297,15,10,1.7);pendant.position.set(0,hall?3.6:3.15,-.8);
  scene.add(sky,key,pendant);
  function setDusk(on){
    sky.intensity=on?1.38:2.01;sky.color.setHex(on?0xe4e5ff:0xfff9ee);
    key.intensity=on?1.16:1.34;key.color.setHex(on?0xffbe78:0xffeed6);
    pendant.intensity=(hall?20:11)*(on?1.55:1);
    panes.color.setHex(on?0xffbc8e:0xffffff);
  }
  setDusk(dusk);
  function canWalk(x,z){
    return Math.abs(x)<X-.47&&z>-Z-.59&&z<Z-.59&&!obstacles.some(([u,v,w,b])=>Math.abs(x-u)<w&&Math.abs(z-v)<b);
  }
  function nearExit(x,z){return Math.abs(x)<1.76&&z>Z-1.78}
  function dispose(){
    const resources=new Set();
    scene.traverse(m=>{
      if(m.isInstancedMesh)resources.add(m);
      if(m.geometry)resources.add(m.geometry);
      if(m.material){resources.add(m.material);if(m.material.map)resources.add(m.material.map)}
    });
    resources.forEach(r=>r.dispose());scene.clear();
  }
  return {scene,x:0,z:Z-1.95,yaw:0,pitch:hall?.071:.035,height:1.65,canWalk,nearExit,dispose,setDusk};
}
