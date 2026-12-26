"""Render a short cinematography study of the four editable campus models.
Run inside Blender with qinghuayuan-landmarks.blend already open.
All camera points in SHOTS are (east, elevation, south), relative to the building.
"""
import bpy, math, sys, random, argparse
from pathlib import Path
from mathutils import Vector, Matrix
from math import sin,cos,pi
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
SHOTS=[
 # site, seconds, focal length, aperture, start/end eye, start/end aim
 ('gate',4,44,4.0,(-5.8,1.60,25),(-1.1,1.92,22.15),(0,4.35,0),(0,4.28,0)),
 ('library',3,51,3.5,(-8.28,5.5,14),(-4.12,6.4,13),(-2,8.45,1),(0,8.64,1)),
 ('library',3,32,6.3,(3.4,2.32,38),(-1.3,3.16,35),(0,8.06,0),(0,8.43,0)),
 ('main_hall',3,31,3.2,(-6.5,3.64,2.32),(-1.22,3.68,2.38),(5.4,4.47,2.25),(10.4,4.61,2.02)),
 ('main_hall',3,37,7.1,(-17,12.8,100),(-9,15.2,102),(0,18.1,-1),(0,17.4,-1)),
 ('auditorium',2.5,58,3.5,(-3.04,3.9,23.42),(-1.22,4.18,23.65),(0,4.24,17.1),(0,4.86,17.1)),
 ('auditorium',3.5,43,5.6,(5.0,4.55,83),(0,2.33,78),(0,12.45,0),(0,11.42,0))
]
s=bpy.context.scene
rand=random.Random(1729)
rng=np.random.default_rng(1729)
A=rand.uniform
def simple(name,color,rough=.72):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Roughness'].default_value=rough
 m.diffuse_color=(*color,1)
 return m
def texture(m,scale,c1,c2,detail=5,bump=.0):
 n=m.node_tree.nodes
 link=m.node_tree.links.new
 p=n.get('Principled BSDF')
 a=n.new('ShaderNodeTexCoord');f=n.new('ShaderNodeTexNoise')
 link(a.outputs['Object'],f.inputs['Vector']);f.inputs['Scale'].default_value=scale;f.inputs['Detail'].default_value=detail
 r=n.new('ShaderNodeValToRGB')
 for i,c in enumerate([c1,c2]):
  elem=r.color_ramp.elements[i];elem.position=[.265,.743][i];elem.color=(*c,1)
 link(f.outputs[0],r.inputs[0]);link(r.outputs[0],p.inputs['Base Color'])
 if bump:
  g=n.new('ShaderNodeBump');g.inputs['Distance'].default_value=bump
  link(f.outputs[0],g.inputs['Height']);link(g.outputs[0],p.inputs['Normal'])
 return m
def mesh(name,points,indices,mats):
 me=bpy.data.meshes.new(name);me.from_pydata(points,[],indices);me.update()
 for m in mats:me.materials.append(m)
 return me
def put(root,me,x,z,h=0,yaw=0,scale=(1,1,1)):
 ob=bpy.data.objects.new(me.name,me);s.collection.objects.link(ob)
 ob.parent=root;ob.location=x,-z,h;ob.rotation_euler.z=yaw;ob.scale=scale
 return ob
def slab(root,x,z,w,d,h,m):
 pts=[(i*w*.5,j*d*.5,k) for k in [-.164,0] for j in [-1,1] for i in [-1,1]]
 f=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
 return put(root,mesh(m.name,pts,f,[m]),x,z,h)
def paving(root,x,z,w,d,h):
 o=slab(root,x,z,w,d,h,bpy.data.materials['Stone · 2'])
 m=o.data;uv=m.uv_layers.new();ink=m.color_attributes.new(name='Tint',domain='POINT',type='BYTE_COLOR')
 for c in ink.data:c.color=(.38,.366,.343,1)
 for j in m.loops:
  v=m.vertices[j.vertex_index].co;uv.data[j.index].uv=(v.x/5.15,v.y/3.47)
def tree(index):
 # forked woody branches and asymmetric, slightly cupped sprays
 vs=[];fs=[];leaves=[]
 def branch(p,q,r1,r2):
  d=(q-p).normalized();u=d.orthogonal().normalized();v=d.cross(u)
  k=len(vs);nc=9 if r1>.1 else 5
  for j in range(nc):
   t=j*2*pi/nc;offset=u*cos(t)+v*sin(t)
   vs.extend([p+offset*r1,q+offset*r2])
   a=k+2*j;b=k+2*((j+1)%nc);fs.append((a,b,b+1,a+1))
 def fork(p,d,length,r,level):
  q=p+d.normalized()*length
  branch(p,q,r,r*.615)
  if level<=1:leaves.append(tuple(q))
  if level==0:return
  t=A(0,2*pi)
  for j in range(3 if level>1 else 4):
   a=t+2.14*j;v=Vector((cos(a),sin(a),A(-.55,.88)))
   fork(q,d.normalized()*.9+v*A(.52,1.13),length*A(.54,.85),r*A(.48,.68),level-1)
 p=Vector((0,0,0))
 for j in range(12):
  q=p+Vector((A(-.146,.144),A(-.114,.133),.918))
  branch(p-Vector((0,0,.116)),q+Vector((0,0,.125)),.29*(1-j/13),.29*(1-(j+1)/13))
  if j>=3:
   a=2.398*j+index
   fork(q,Vector((cos(a),sin(a),A(.28,1.1))),A(1.51,2.57)*(1.27-j*.046),.147-j*.006,3)
  p=q
 wood=mesh('Plane · bark',vs,fs,[bark])
 centers=np.repeat(np.array(leaves),45,axis=0)
 N=len(centers)
 centers+=rng.normal(0,[.358,.352,.286],centers.shape)
 tilt=rng.uniform(-1.22,1.1,(N,1));t=rng.uniform(0,pi*2,(N,1));length=rng.uniform(.045,.126,(N,1))
 v=length*np.hstack([np.cos(t)*np.cos(tilt),np.sin(t)*np.cos(tilt),np.sin(tilt)])
 u=length*np.hstack([-np.sin(t),np.cos(t),rng.uniform(-.57,.57,(N,1))])*.658
 pts=np.stack([centers-v,centers-u,centers+v,centers+u],1).reshape(-1,3)
 leaf=mesh('Plane · crown',pts.tolist(),np.arange(4*N).reshape(-1,4).tolist(),leavesMat[index])
 leaf.polygons.foreach_set('material_index',rng.choice(3,size=N,p=[.36,.47,.17]).astype('i'))
 return wood,leaf
def plant(root,x,z,size,kind):
 yaw=A(0,6.28);sx=size*A(.86,1.08);sy=size*A(.87,1.1)
 for m in trees[kind]:put(root,m,x,z,-.127,yaw,(sx,sy,size))
def mulch():
 n=80000;x=rng.uniform(-3,3,n);y=rng.uniform(-3,3,n)
 p=np.stack([x,y,np.zeros(n)],1)
 v=rng.uniform([-.04,-.03,.061],[.04,.045,.185],p.shape)
 u=rng.uniform([-.011,-.009,0],[.011,.009,0],p.shape)
 m=mesh('Lawns',np.stack([p-u,p+u,p+v],1).reshape(-1,3).tolist(),np.arange(n*3).reshape(n,3).tolist(),grasses)
 m.polygons.foreach_set('material_index',rng.integers(0,len(grasses),n,dtype='i'))
 return m
def scatter(root,z0,z1,half,count,height):
 pts=[];fs=[]
 for j in range(count):
  x=A(-half,half);z=A(z0,z1);w=A(.052,.123);t=A(0,6.28)
  u=Vector((cos(t)*w,sin(t)*w,0));v=Vector((-sin(t)*w,cos(t)*w,A(.002,.027)))
  p=Vector((x,-z,height+.006))
  off=len(pts);pts.extend([p+u*.58,p-v,p-u*.58,p+v*.32+Vector((0,0,.018))])
  fs.append(tuple(range(off,off+4)))
 m=mesh('Fallen leaves',pts,fs,leavesMat[1])
 m.polygons.foreach_set('material_index',rng.integers(0,3,count,dtype='i'));put(root,m,0,0)
def frame_grove(root,z,dist):
 # A shaded understory and a second row of crowns close the background.
 for j in range(31):
  x=-61+j*4.16
  plant(root,x,z+A(-6,6),A(.97,1.75),rand.choice([2,0,0,2,1]))
  plant(root,x,z+A(3,9),A(.41,.76),2)
 for side in [-1,1]:
  for j in range(20):
   x=side*(dist+A(0,10));v=z+4.3*j
   plant(root,x,v,A(.81,1.38),rand.choice([2,0,0,2,1]))
   plant(root,x*.89,v,A(.31,.56),2)
  for j in range(18):
   plant(root,side*(dist-6+A(0,2)),z+1.96*j,A(.24,.38),0)
def flowerpots(root):
 clay=simple('Cast limestone',(.389,.347,.294))
 flowers=[simple('Late summer',c) for c in [(.674,.033,.095),(.987,.18,.289),(.92,.435,.592)]]
 profile=[(.282,.043),(.275,.125),(.155,.164),(.142,.269),(.284,.315),(.397,.474),(.417,.51),(.45,.526),(.437,.565),(.318,.567),(.311,.482)]
 v=[];f=[]
 for j in range(len(profile)):
  r,h=profile[j]
  for i in range(48):
   a=i*2*pi/48;v.append((cos(a)*r,sin(a)*r,h))
   if j:
    k=48*(j-1);a=k+i;b=k+(i+1)%48;f.append((a,b,b+48,a+48))
 vase=mesh('Garden urn',v,f,[clay])
 for side in [-1,1]:
  for x in [2.58,4.91]:
   put(root,vase,side*x,1.84,0)
   v=[];f=[];index=[]
   for j in range(220):
    t=A(0,2*pi);r=A(0,.37)
    p=Vector((r*sin(t),r*cos(t),.753-1.07*r*r+A(0,.065)))
    k=len(v)
    for i in range(7):
     a=i*2*pi/7;v.extend([p+Vector((.069*sin(a),.069*cos(a),.035)),p,p+Vector((.075*sin(a+.65),.075*cos(a+.65),.041))])
     f.append((k,k+1,k+2));index.append(0 if j<133 else 1+j%3);k+=3
   m=mesh('Azaleas',v,f,[grasses[0]]+flowers);m.polygons.foreach_set('material_index',np.array(index,'i'))
   put(root,m,side*x,1.84)
def prepare():
 global bark,grasses,leavesMat,trees
 world=s.world
 sky=world.node_tree.nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA'
 sky.sun_disc=False;sky.sun_elevation=math.radians(23);sky.sun_rotation=math.radians(214);sky.dust_density=2.5
 bg=world.node_tree.nodes.get('Background')
 world.node_tree.links.new(sky.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.207
 sun=bpy.data.objects['Afternoon']
 sun.data.energy=5.1;sun.data.angle=math.radians(1.57);sun.data.color=(1,.695,.432)
 sun.rotation_euler=Vector((1.51,1.04,-.86)).to_track_quat('-Z','Y').to_euler()
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
 s.view_settings.exposure=-.295
 bark=texture(simple('Bark',(.08,.056,.041)),6.,(.027,.018,.009),(.23,.179,.112),5,.128)
 turf=texture(simple('Grassy verge',(.077,.113,.027)),.88,(.028,.055,.011),(.157,.211,.048),6,.089)
 grasses=[simple('Meadow',c) for c in [(.084,.135,.018),(.135,.187,.053),(.17,.193,.03),(.274,.34,.102)]]
 leavesMat=[]
 for colors in [[(.041,.086,.009),(.091,.17,.026),(.219,.286,.048)],[(.455,.185,.012),(.759,.395,.034),(.938,.674,.092)],[(.012,.037,.012),(.045,.096,.029),(.09,.127,.016)]]:
  row=[]
  for col in colors:
   m=simple('Foliage',col);nodes=m.node_tree.nodes;p=nodes['Principled BSDF']
   p.inputs['Specular IOR Level'].default_value=.19
   t=nodes.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(*col,1)
   mix=nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.316
   for x,y in [(p.outputs[0],mix.inputs[1]),(t.outputs[0],mix.inputs[2]),(mix.outputs[0],nodes['Material Output'].inputs[0])]:m.node_tree.links.new(x,y)
   row.append(m)
  leavesMat.append(row)
 trees=[tree(i) for i in range(3)]
 lawn=mulch()
 floor=bpy.data.objects['Ground · studio only'];floor.data.materials[0]=turf
 for root in list(s.objects):
  if 'site' not in root:continue
  tag=root['site']
  if tag=='gate':
   frame_grove(root,-53,21)
   flowerpots(root)
   paving(root,0,-66,10,59,.031)
   for side in [-1,1]:
    for i in range(12):plant(root,side*6.35,-i*4-6,A(.73,1.16),i%3)
    for i in range(27):plant(root,side*7.2,-i*.96-3,A(.078,.152),2)

   paving(root,0,0,13,93,.035)
   paving(root,0,12,70,8,.032)
   scatter(root,1.4,24,6.37,252,.035)
   for side in (-1,1):
    for j,z in enumerate([-36,-26,-18,-9,1,6,18,27,38]):
     plant(root,side*(8.8+A(0,2)),z,A(.92,1.46),[0,2,1,2,0,1,0,1,2][j])
    for j in range(7):put(root,lawn,side*9.51,j*6-32,-.206)
  if tag=='library':
   paving(root,0,37,7.29,56,.218)
   scatter(root,10,32,3.51,106,.218)
   for side in (-1,1):
    for j,z in enumerate([13,24,32,44]):
     plant(root,side*(17.9 if j==0 else 11),z,A(1.06,1.52),[0,1,0,2][j])
    for x in range(3):
     for j in range(5):put(root,lawn,side*(6.67+x*6),j*6+14,.019)
  if tag=='auditorium':
   frame_grove(root,-31,26)
   for side in [-1,1]:
    for j in range(16):plant(root,side*(16+A(-1,1)),j*1.47+6,A(.16,.34),2)

   paving(root,0,62,5.7,64,.038)
   paving(root,0,32,80,5.8,.035)
   for side in (-1,1):
    for j,z in enumerate([2,17,25,38,47,56,68,81]):
     plant(root,side*(17.9+A(0,6)),z,A(1.15,1.61),[0,1,2,2,1,0,2,1][j])
    for x in range(4):
     for j in range(8):put(root,lawn,side*(5.89+x*6),j*6+38,-.01)
  if tag=='main_hall':
   for side in [-1,1]:
    for j in range(5):plant(root,side*(25.8+A(-2,2)),47+j*8,A(1.,1.37),[2,0,1,0,2][j])
   paving(root,0,17,78,20,.188);paving(root,0,72,12,90,.179)
   paving(root,0,31,141,7.2,.186)
   for side in (-1,1):
    for j,z in enumerate([36,50,65,78,94]):
     plant(root,side*(37+A(-5,3)),z,A(1.14,1.66),[2,0,1,2,1][j])
  if tag=='gate':
   for j in range(24):plant(root,A(-19,19),A(-92,-75),A(1.33,1.94),j%3)
 for name in ['Glass · 14' ,'Metal · 17']:
  if name not in bpy.data.materials:continue
  p=bpy.data.materials[name].node_tree.nodes['Principled BSDF']
  if 'Glass' in name:
   p.inputs['Metallic'].default_value=.43
   p.inputs['Roughness'].default_value=.108
   p.inputs['Coat Weight'].default_value=.56
  else:p.inputs['Roughness'].default_value=.29
def camera(shot,t):
 tag,_,f,ap,p1,p2,a1,a2=SHOTS[shot]
 o=bpy.data.objects['View · '+tag];s.camera=o
 u=t*.715+.285*t*t*(3-2*t)
 def coord(a,b):
  x,h,z=Vector(a).lerp(Vector(b),u)
  return Vector((x,-z,h))
 p=coord(p1,p2);d=coord(a1,a2)-p
 o.location=p;o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
 s.view_settings.exposure=[.31,-.173,-.158,-.205,-.296,.0,-.086][shot]
 o.data.lens=f;o.data.clip_end=178
 o.data.dof.use_dof=True;o.data.dof.focus_distance=d.length;o.data.dof.aperture_fstop=ap;o.data.dof.aperture_blades=8
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--out',type=Path,default=ROOT/'film/frames')
 ap.add_argument('--gpu',action='store_true')
 ap.add_argument('--shots',default='0,1,2,3,4,5,6')
 ap.add_argument('--preview',action='store_true')
 ap.add_argument('--width',type=int,default=1920)
 ap.add_argument('--samples',type=int,default=8)
 ap.add_argument('--fps',type=int,default=24)
 args=ap.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
 if args.gpu:
  prefs=bpy.context.preferences.addons['cycles'].preferences
  prefs.compute_device_type='OPTIX';prefs.refresh_devices()
  for d in prefs.devices:d.use=d.type=='OPTIX'
  s.cycles.device='GPU';s.cycles.denoiser='OPTIX'
 s.cycles.use_denoising=True;s.cycles.samples=args.samples
 s.cycles.max_bounces=4;s.cycles.diffuse_bounces=2;s.cycles.glossy_bounces=2
 s.cycles.sample_clamp_indirect=4;s.cycles.use_adaptive_sampling=False
 s.render.use_persistent_data=True
 s.render.resolution_x=args.width;s.render.resolution_y=round(args.width*9/16)
 s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=99
 args.out.mkdir(parents=True,exist_ok=True)
 prepare()
 for shot in map(int,args.shots.split(',')):
  count=round(SHOTS[shot][1]*args.fps)
  if args.preview:
   camera(shot,.5)
   path=args.out/f'{shot}-{count//2:04}.jpg'
   s.render.filepath=str(path.resolve());bpy.ops.render.render(write_still=True)
   continue
  def done(j):
   p=args.out/f'{shot}-{j:04}.jpg'
   return p.exists() and p.stat().st_size>16384 and p.read_bytes()[-2:]==b'\xff\xd9'
  start=next((j for j in range(count) if not done(j)),count)
  if start==count:continue
  s.render.fps=args.fps
  s.frame_start=start;s.frame_end=count-1
  for j in range(count):
   camera(shot,j/(count-1));o=s.camera
   for path in ['location','rotation_euler']:
    o.keyframe_insert(data_path=path,frame=j)
   o.data.keyframe_insert(data_path='dof.focus_distance',frame=j)
  s.render.filepath=str(args.out.resolve()/f'{shot}-####')
  s.frame_set(start);bpy.ops.render.render(animation=True)
  o.animation_data_clear();o.data.animation_data_clear()
if __name__=='__main__':main()
