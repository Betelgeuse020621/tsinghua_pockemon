"""Run with Blender in background mode. Rebuild an editable landmark scene."""
import bpy, bmesh, sys, gzip, math, struct, subprocess, io, importlib
from pathlib import Path
from collections import defaultdict
from mathutils import Vector
import numpy as np

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
DIST=ROOT/'dist'
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
# Three (x, up, south) -> Blender (x, north, up). The pivots are shared with
# landscape.js and heritage.js, including the small survey rotations.
SITES=[
 ('gate','二校门',-148,.2,476,.03),
 ('auditorium','大礼堂',-148,.2,173,.055),
 ('main_hall','中央主楼',544.445,0,407.225,.035),
 ('library','图书馆老馆',-86.01,0,56.885,-math.atan2(14.81,15.74)),
]
MATERIALS={0:'Painted render',1:'Auditorium brick',2:'Stone',5:'Fired brick',9:'Blue brick',14:'Glass',16:'Timber',17:'Metal'}
MAPS={0:('painted_plaster_wall',2.62,2.62,.43),1:('red_brick',1.61,1.72,.84),
      2:('granite_tile',4.2,2.7,.52),5:('red_brick',1.61,1.72,.84),9:('red_brick',1.78,2.10,.72)}
PACK={}
def linear(c):
    return ((c+.055)/1.055)**2.4 if c>.04045 else c/12.92
def mat_for(k):
    k=int(k)
    if k in PACK:return PACK[k]
    m=bpy.data.materials.new(MATERIALS.get(k,'Survey')+' · '+str(k))
    m.use_nodes=True
    m['campus_mask']=k
    n=m.node_tree.nodes
    link=m.node_tree.links.new
    def node(name,x,y):
        a=n.new(name);a.location=x,y
        return a
    p=n.get('Principled BSDF')
    ink=node('ShaderNodeVertexColor',-900,280);ink.layer_name='Tint'
    output=ink.outputs['Color']
    p.inputs['Roughness'].default_value={14:.17,16:.54,17:.31}.get(k,.76)
    if k==17:p.inputs['Metallic'].default_value=.68
    if k==14:p.inputs['Metallic'].default_value=.31
    if k in MAPS:
        asset,u,v,strength=MAPS[k]
        def texture(layer,y):
            img=bpy.data.images.load(str(DIST/'materials'/f'{asset}_{layer}_1k.jpg'),check_existing=True)
            if layer!='diff':img.colorspace_settings.name='Non-Color'
            t=node('ShaderNodeTexImage',-905,y);t.image=img
            return t.outputs[0]
        col=texture('diff',40)
        # Preserve paint colours while using the recorded fine contrast.
        bw=node('ShaderNodeRGBToBW',-592,16);link(col,bw.inputs[0])
        val=node('ShaderNodeMath',-425,18);val.operation='MULTIPLY_ADD'
        link(bw.outputs[0],val.inputs[0])
        val.inputs[1].default_value={0:.96,2:7.7}.get(k,3.95)
        val.inputs[2].default_value={0:.57,2:.61}.get(k,.52)
        mix=node('ShaderNodeMixRGB',-180,274);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1.
        link(output,mix.inputs[1]);link(val.outputs[0],mix.inputs[2])
        output=col if k==1 else mix.outputs[0]
        nor=node('ShaderNodeNormalMap',-332,-468);nor.inputs['Strength'].default_value=strength
        link(texture('nor_gl',-580),nor.inputs['Color']);link(nor.outputs['Normal'],p.inputs['Normal'])
        link(texture('rough',-260),p.inputs['Roughness'])
    link(output,p.inputs['Base Color'])
    PACK[k]=m
    return m

def make_mesh(group,tag,name,xyz,faces,colours,bevel=0,base=False):
    if not len(faces):return
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(x,-z,y) for x,y,z in xyz],[],list(faces))
    # The web mesh contains separate front/back faces. Keep its winding
    # untouched. Orient the new solid sections before applying bevels.
    if not base:
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh);bm.free()
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    group.objects.link(obj)
    obj['landmark']=tag
    obj['role']='context' if base else 'detail'
    obj.parent=PIVOTS[tag]
    c=np.asarray(colours,dtype=np.uint8)
    ink=mesh.color_attributes.new(name='Tint',domain='POINT',type='BYTE_COLOR')
    tint=c.copy();tint[:,3]=255
    ink.data.foreach_set('color_srgb',(tint.astype('f')/255.).ravel())
    kinds=np.unique(c[:,3])
    for k in kinds:mesh.materials.append(mat_for(k))
    counts=np.empty(len(mesh.polygons),'i')
    mesh.polygons.foreach_get('loop_start',counts)
    vi=np.empty(len(mesh.loops),'i')
    mesh.loops.foreach_get('vertex_index',vi)
    kk=c[vi[counts],3]
    mesh.polygons.foreach_set('material_index',np.searchsorted(kinds,kk).astype('i'))
    # Metric planar UVs, including the side returns. Per-loop projection
    # leaves the wall corner free to have a seam without tearing normals.
    norms=np.empty((len(counts),3),'f');mesh.polygons.foreach_get('normal',norms.ravel())
    N=np.abs(norms[:,[0,2,1]])
    idx=np.repeat(np.arange(len(counts)),np.diff(np.r_[counts,len(vi)]))
    sx,sy,sz=np.asarray(xyz,'f')[vi].T
    uv=np.stack([np.where(N[idx,1]>.65,sx,np.where(N[idx,2]>N[idx,0],sx,sz)),
                 np.where(N[idx,1]>.65,-sz,sy)],axis=1)
    for k in kinds:
        if k in MAPS:uv[kk[idx]==k]/=MAPS[k][1:3]
    mesh.uv_layers.new(name='Metres').data.foreach_set('uv',np.ascontiguousarray(uv,dtype='f').ravel())
    if bevel:
        m=obj.modifiers.new('Edge radius','BEVEL')
        m.width=bevel;m.segments=1;m.limit_method='ANGLE';m.angle_limit=.45
        m.use_clamp_overlap=True
    return obj

class Builder:
    def __init__(self):
        self.sections=defaultdict(lambda:([],[],[]))
        self.part('Profile')
    def part(self,name):self.name=name
    def solid(self,verts,faces,color,kind=0,bevel=0):
        p,f,c=self.sections[self.name,bevel]
        offset=len(p)
        p.extend(verts)
        f.extend(tuple(offset+i for i in face) for face in faces)
        c.extend([(color>>16&255,color>>8&255,color&255,kind)]*(len(p)-offset))
    def box(self,x,y,z,w,h,d,color,kind=0,bevel=0,yaw=0):
        C,S=math.cos(yaw),math.sin(yaw)
        p=[(x+a*w*C+b*d*S,y+t*h,z-a*w*S+b*d*C)
           for t in (-.5,.5) for a,b in ((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]
        self.solid(p,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],color,kind,bevel)
    def rod(self,a,b,r,color,kind=0,n=8):
        axis=(Vector(b)-Vector(a)).normalized()
        u=axis.orthogonal().normalized()*r;v=axis.cross(u)
        p=[Vector(end)+u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n)
           for end in (a,b) for i in range(n)]
        f=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        self.solid(p,f+[list(reversed(range(n))),list(range(n,n*2))],color,kind)
    def face(self,points,color,kind=0):
        self.solid(points,[range(len(points))],color,kind)
    def emit(self,group,tag):
        for (name,bevel),(v,f,c) in self.sections.items():
            make_mesh(group,tag,name,v,f,c,bevel)

def packed(stream,typ,n):
    dt=np.dtype(typ)
    return np.frombuffer(stream.read(dt.itemsize*n),dtype=dt)

def survey(tag,group,stream):
    special=tag in ('gate','auditorium')
    if special:
        path=DIST/('SecondGate.bin' if tag=='gate' else 'Auditorium.bin')
        stream=io.BytesIO(gzip.decompress(path.read_bytes()))
    nv,ni=struct.unpack('<II',stream.read(8))
    xyz=packed(stream,'<f4',nv*3).reshape(-1,3)
    if special:
        stream.seek(nv*12,1)
        ix=packed(stream,'<u4',ni).reshape(-1,3)
        stream.seek(nv*8,1)
    c=packed(stream,'u1',4*nv).reshape(-1,4).copy()
    if special:
        c[:,:3]=srgb[c[:,:3]]
        c[:,3]=np.choose(c[:,3],[0,1,17,16,16])
    else:
        ix=packed(stream,'<u4',ni).reshape(-1,3)
    make_mesh(group,tag,'Survey · '+tag,xyz,ix,c,base=True)

def campus_shell(tag,group,loc):
    # Extract just the buildings standing underneath the procedural facades.
    stream=io.BytesIO(gzip.decompress((DIST/'campus.bin').read_bytes()))
    x,_,z,yaw=loc
    C,S=math.cos(yaw),math.sin(yaw)
    points=[];tri=[];colors=[];offset=0
    for _ in range(int(packed(stream,'<u4',1)[0])):
        nv,ni,k=map(int,packed(stream,'<u4',3))
        pos=packed(stream,'<f4',3*nv).reshape(-1,3)
        co=packed(stream,'u1',4*nv).reshape(-1,4)
        stream.seek((stream.tell()+2*nv+3)&~3)
        faces=packed(stream,'<u2' if nv<65536 else '<u4',ni).reshape(-1,3)
        stream.seek((stream.tell()+3)&~3)
        if k<6:continue
        X,Y,Z=pos.T.copy()
        dx=(X-x)*C-(Z-z)*S;dz=(X-x)*S+(Z-z)*C
        if tag=='main_hall':
            ok=(abs(dx)<139)&(dz>-83)&(dz<76)
        else:
            ok=(X>-119)&(X<-32)&(Z>29)&(Z<122)
        if not ok.any():continue
        use=faces[ok[faces].all(axis=1)]
        if tag=='library' and len(use):
            # Match the removal of the old canopy in dist/landmarks.js.
            inDoor=(abs(dx)<5.01)&(dz>=0)&(dz<=9.07)
            a=use[:,0]
            use=use[~((Y[a]>3.15)&(Y[a]<3.42)&(co[a,3]==0)&inDoor[use].any(axis=1))]
            Y[(X>-76)&(X<-66)&(Z>50)&(Z<60)&(Y>13.55)]=13.45
        if not len(use):continue
        ids,remap=np.unique(use.ravel(),return_inverse=True)
        points.append(np.stack((dx[ids],Y[ids],dz[ids]),axis=1))
        tint=co[ids].copy();tint[:,:3]=srgb[tint[:,:3]]
        tint[np.isin(tint[:,3],[6,7,10]),3]=14
        colors.append(tint);tri.append(remap.reshape(-1,3)+offset);offset+=len(ids)
    if points:make_mesh(group,tag,'Envelope · '+tag,np.vstack(points),np.vstack(tri),np.vstack(colors),base=True)

srgb=np.array([round((1.055*(i/255)**(1/2.4)-.055)*255) if i else 0 for i in range(256)],'u1')
PIVOTS={}
def library_title(group,root):
    # The browser draws its own inscription. Convert these three characters
    # to geometry for the Blender preview, without bundling a font file.
    path=Path('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc')
    if not path.exists():return
    font=bpy.data.fonts.load(str(path))
    ink=bpy.data.materials.new('Lettering');ink.diffuse_color=(.03,.017,.012,1)
    for j,char in enumerate('圖書館'):
        curve=bpy.data.curves.new(char,'FONT')
        curve.font=font;curve.body=char;curve.align_x='CENTER';curve.align_y='CENTER'
        curve.size=1.88;curve.extrude=.016;curve.bevel_depth=.002
        curve.resolution_u=5
        text=bpy.data.objects.new(char,curve);group.objects.link(text)
        text.parent=root;text.location=((j-1)*1.02,-1.46,7.36)
        text.rotation_euler.x=math.pi*.5
        bpy.context.view_layer.update()
        mesh=bpy.data.meshes.new_from_object(text.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        points=np.array([tuple(v.co) for v in mesh.vertices])
        center=.5*(points.min(0)+points.max(0))
        for v in mesh.vertices:
            v.co.x-=center[0];v.co.y-=center[1]
        glyph=bpy.data.objects.new('Title · '+char,mesh)
        group.objects.link(glyph);glyph.parent=root
        glyph.matrix_basis=text.matrix_basis;mesh.materials.append(ink)
        bpy.data.objects.remove(text,do_unlink=True);bpy.data.curves.remove(curve)
    bpy.data.fonts.remove(font)

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=24
    scene.render.resolution_x=1280;scene.render.resolution_y=720
    scene.world=bpy.data.worlds.new('Sky')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.45,.63,.9,1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.57
    bpy.ops.object.light_add(type='SUN',location=(-110,-595,140))
    light=bpy.context.object;light.name='Afternoon';light.data.energy=3.84
    light.data.angle=math.radians(.62);light.data.color=(1,.856,.664)
    light.rotation_euler=Vector((.74,1.03,-.95)).to_track_quat('-Z','Y').to_euler()
    # Standalone presentation ground. The tracer uses its analytic equivalent.
    bpy.ops.mesh.primitive_plane_add(size=2800,location=(0,0,-.003))
    floor=bpy.context.object;floor.name='Ground · studio only'
    matte=bpy.data.materials.new('Matte ground');matte.diffuse_color=(.27,.26,.234,1)
    matte.roughness=.88;floor.data.materials.append(matte)
    ctx=io.BytesIO(subprocess.check_output(['node',str(HERE/'context.cjs')]))
    for i,(tag,title,x,y,z,yaw) in enumerate(SITES):
        print('Modelling',title,flush=True)
        group=bpy.data.collections.new(title);scene.collection.children.link(group)
        root=bpy.data.objects.new(title,None);group.objects.link(root);PIVOTS[tag]=root
        root.location=(x,-z,y);root.rotation_euler.z=yaw;root['site']=tag
        if i<2:
            # Reproduce the raised paving supporting the two heritage meshes.
            bpy.ops.mesh.primitive_cube_add(size=1)
            pad=bpy.context.object;pad.name='Apron · '+tag
            pad.parent=root;pad.location=(0,0,-.112)
            pad.dimensions=(23,10.5,.255) if i==0 else (46,59,.242)
            pad.data.materials.append(matte)
            group.objects.link(pad);scene.collection.objects.unlink(pad)
        survey(tag,group,ctx)
        if i>=2:campus_shell(tag,group,(x,y,z,yaw))
        if '--context-only' not in sys.argv:
            b=Builder();importlib.import_module(tag).build(b);b.emit(group,tag)
        if tag=='library':library_title(group,root)
        cam=bpy.data.objects.new('View · '+tag,bpy.data.cameras.new(title))
        group.objects.link(cam);cam.parent=root
        cam.location=[(4,-19.6,1.88),(11,-70,4.5),(-24,-103,6),(-10,-44,6)][i]
        cam.rotation_euler=(Vector((0,0,[4.55,12.3,17,8][i]))-cam.location).to_track_quat('-Z','Y').to_euler()
        cam.data.lens=38
        if i==0:scene.camera=cam
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.clip_end=5000
            sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False
            sp.shading.color_type='VERTEX'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.file.pack_all()
    # The packed file has a separate source path even when Blender makes
    # its image path relative. Keep both portable in the distributed scene.
    for image in bpy.data.images:
        if image.packed_files:
            relative='//dist/materials/'+Path(image.filepath).name
            image.filepath_raw=relative
            for packed in image.packed_files:
                packed.filepath=relative
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type=='FILE_BROWSER' and space.params:
                    space.params.directory=b'//'
    # Factory workspaces also remember the sequencer's last media folder.
    if scene.sequence_editor and not scene.sequence_editor.strips:
        scene.sequence_editor_clear()
    scene.render.filepath='//renders/'
    path=ROOT/'qinghuayuan-landmarks.blend'
    if '--context-only' in sys.argv:path=Path(sys.argv[-1])
    if '--output' in sys.argv:path=Path(sys.argv[sys.argv.index('--output')+1]).resolve()
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True,relative_remap=False)
    if '--export' in sys.argv:
        import export_scene
        export_scene.export()

if __name__=='__main__':main()
