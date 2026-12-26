"""Blender -> gzip geometry and a shared diffuse irradiance texture."""
from pathlib import Path
import bpy, numpy as np, json, gzip, math, os, struct, tempfile, subprocess, sys
HERE=Path(__file__).resolve().parent
DIST=HERE.parent/'dist'
# x, y, z. Local Y is up. Rows of the GPU volume run east and south.
SIZE=(104,36,80)
BOXES={
    'gate':(-10,.045,-5.6,10,11,5.6),
    'auditorium':(-21,.045,-23,21,30,33),
    'main_hall':(-61,.085,-87,61,46,20),
    'library':(-52,.085,-51,60,22,19)
}
def attribute(block,field,typ,n):
    out=np.empty(len(block)*n,dtype=typ)
    block.foreach_get(field,out)
    return out.reshape(-1,n)
def linear(c):
    return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def evaluated(obj,root,graph):
    e=obj.evaluated_get(graph)
    m=e.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
    try:
        m.calc_loop_triangles()
        pts=attribute(m.vertices,'co','f',3)
        matrix=np.array(root.matrix_world.inverted()@e.matrix_world,'f')
        p=pts@matrix[:3,:3].T+matrix[:3,3]
        p=p[:,[0,2,1]].copy();p[:,2]*=-1
        ix=attribute(m.loop_triangles,'vertices','i',3)
        if np.linalg.det(matrix[:3,:3])<0:ix=ix[:,::-1]
        ink=m.color_attributes.get('Tint')
        shade=attribute(ink.data,'color_srgb','f',4) if ink and ink.domain=='POINT' else np.ones((len(p),4),'f')
        mats=[slot.material for slot in e.material_slots]
        if mats:
            indices=attribute(m.loop_triangles,'material_index','i',1).ravel()
            kinds=np.array([int(a.get('campus_mask',0)) if a else 0 for a in mats])
            if not ink:
                for i,ma in enumerate(mats):
                    if ma:shade[ix[indices==i].ravel(),:3]=np.power(np.array(ma.diffuse_color[:3]),1/2.2)
            shade[ix.ravel(),3]=np.repeat(kinds[indices],3)/255.
        else:shade[:,3]=0
        return p,np.clip(np.rint(shade*255),0,255).astype('u1'),ix
    finally:e.to_mesh_clear()
def bake(path,tag,angle,tris,exe):
    src=path/'scene.raw';out=path/'bounce.raw'
    with open(src,'wb') as f:
        f.write((' '.join(map(str,(*SIZE,angle,*BOXES[tag])))+'\n').encode())
        for tri in tris:f.write(tri.tobytes())
    subprocess.run([str(exe),str(src),str(out)],env={**os.environ,'OMP_NUM_THREADS':os.environ.get('OMP_NUM_THREADS','8')},check=True)
    X,Y,Z=SIZE
    light=np.fromfile(out,dtype='f').reshape(Y,Z,X,7)
    assert np.isfinite(light).all()
    # Separable tent filter. Avoid wrapping right to left or sky to ground.
    for ax in [0,1,2]:
        a=light.take(np.arange(-1,light.shape[ax]-1),axis=ax,mode='clip')
        b=light.take(np.arange(1,light.shape[ax]+1),axis=ax,mode='clip')
        light=.5*light+.25*(a+b)
    print(tag,'sky visibility',np.percentile(light[...,6],[10,50,90]),flush=True)
    pairs=[light[...,i:i+3] for i in [0,3]]
    return np.concatenate([np.concatenate([np.clip(np.rint(rgb*650.),0,255),
                np.rint(255*light[...,6:7])],axis=-1) for rgb in pairs],axis=2).astype('u1')
def export():
    graph=bpy.context.evaluated_depsgraph_get()
    roots={o['site']:o for o in bpy.context.scene.objects if 'site' in o}
    entries=[];payload=[];fields=[]
    target=DIST/'landmarks.bin'
    if '--test-bake' in sys.argv:target=Path(sys.argv[-1])
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp);exe=path/'bounce'
        subprocess.run(['g++','-O3','-std=c++17','-fopenmp',str(HERE/'bounce.cpp'),'-o',str(exe)],check=True)
        for tag in BOXES:
            root=roots[tag];loc=root.matrix_world.translation
            yaw=root.rotation_euler.z
            points=[];tints=[];faces=[];offset=0;triangles=[]
            for obj in bpy.context.scene.objects:
                if obj.type!='MESH' or obj.get('landmark')!=tag or obj.hide_render:continue
                p,c,f=evaluated(obj,root,graph)
                assert np.isfinite(p).all()
                pt=p[f];albedo=linear(c[f[:,0],:3].astype('f')/255.)
                if tag=='auditorium':
                    # Mask 1 is white before applying the baked-in brick pigment.
                    albedo[c[f[:,0],3]==1]=(.277,.138,.086)
                triangles.append(np.concatenate([pt.reshape(-1,9),albedo],axis=1).astype('<f4'))
                if obj['role']=='detail':
                    points.append(p);tints.append(c);faces.append(f+offset);offset+=len(p)
            if not points:
                if '--test-bake' not in sys.argv:raise ValueError('no mesh for '+tag)
                points=[np.empty((0,3))];tints=[np.empty((0,4),'u1')];faces=[np.empty((0,3))]
            p=np.vstack(points);f=np.vstack(faces);c=np.vstack(tints)
            # Local positions retain sub-mm precision. The two large halls
            # are never quantised against a campus-wide bounding box.
            entries.append(dict(tag=tag,origin=[loc.x,loc.z,-loc.y,yaw],box=BOXES[tag],nv=len(p),nt=len(f)))
            print('Detail:',tag,len(p),'vertices',len(f),'faces',flush=True)
            payload.extend([p.astype('<f4').tobytes(),c.tobytes(),f.astype('<u4').tobytes()])
            fields.append(bake(path,tag,yaw,triangles,exe))
    header=json.dumps(dict(version=1,size=SIZE,entries=entries),separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    blob=struct.pack('<I',len(header))+header+b''.join(payload)+np.concatenate(fields,axis=0).tobytes()
    target.write_bytes(gzip.compress(blob,compresslevel=5,mtime=0))
    print('Saved',target,target.stat().st_size,'bytes',flush=True)
if __name__=='__main__':export()
