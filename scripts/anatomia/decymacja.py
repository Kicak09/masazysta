import os, numpy as np, pymeshlab as ml, time
D=os.path.join(os.environ.get('OUT','parts'),'..')+'/'
import fast_simplification as fs
a=np.load(D+'skin_mc.npz'); v,f=fs.simplify(a['v'].astype(np.float32),a['f'].astype(np.int32),target_count=600000,agg=3); print(len(f))
v=v.astype(float); q=np.ones(len(v)); q+=3*(v[:,2]>1455); face=(v[:,2]>1455)&(v[:,1]<-120)&(v[:,2]<1565); q+=8*face; ear=(abs(v[:,0])>66)&(v[:,2]>1455); q+=8*ear; q+=6*((abs(v[:,0])>200)&(v[:,2]<790)); q+=2*(v[:,2]<70)
s=ml.MeshSet(); s.add_mesh(ml.Mesh(v,f,v_scalar_array=q)); t=time.time()
s.meshing_decimation_quadric_edge_collapse(targetfacenum=62000,qualityweight=True,preservenormal=True,qualitythr=0.4,optimalplacement=True); m=s.current_mesh(); print(m.face_number(),time.time()-t)
import trimesh
m=max(trimesh.Trimesh(m.vertex_matrix(),m.face_matrix(),process=False).split(only_watertight=False),key=lambda k:len(k.faces))  # bez wewnętrznych pustek (zatoki, gardło)
np.savez(D+'skin_d.npz',v=np.array(m.vertices),f=np.array(m.faces))
b=np.load(D+'shorts_mc.npz'); w,g=fs.simplify(b['v'].astype(np.float32),b['f'].astype(np.int32),target_count=6000,agg=4); np.savez(D+'shorts_d.npz',v=w,f=g)
