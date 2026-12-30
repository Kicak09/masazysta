import os
import numpy as np, fast_simplification as fs
D=os.path.join(os.environ.get('OUT','parts'),'..')+'/'
b=np.load(D+'shorts_mc.npz'); w,g=fs.simplify(b['v'].astype(np.float32),b['f'].astype(np.int32),target_count=6000,agg=4); np.savez(D+'shorts_d.npz',v=w,f=g)
