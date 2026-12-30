"""Etap 1: każda struktura -> odchudzona siatka + współrzędna w poprzek włókien (u) + ścięgnistość (t).
Kierunek włókien odczytujemy z rowków na pełnej siatce, potem rozwiązujemy grad(u) = n x f."""
import sys, os, struct, numpy as np, trimesh, fast_simplification as fs
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import spsolve
from concurrent.futures import ProcessPoolExecutor, as_completed
from manifest import *
SRC = os.environ['BP3D'] + '/stl/'; OUT = os.environ['OUT']
NAME = {}
for l in open(os.environ['NAMES'], encoding='utf8'):
    a, b = l.rstrip('\n').split('\t'); NAME.setdefault(b, a)

def read(i):
    with open(SRC + i + '.stl', 'rb') as f:
        f.seek(80); n = struct.unpack('<I', f.read(4))[0]
        a = np.frombuffer(f.read(), dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), count=n)
    v = a['v'].reshape(-1, 3); q = np.round(v * 1000).astype(np.int64)
    key = (q[:, 0] + 2**20) * 2**42 + (q[:, 1] + 2**20) * 2**21 + (q[:, 2] + 2**20)
    _, first, inv = np.unique(key, return_index=True, return_inverse=True)
    f = inv.reshape(-1, 3); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    return v[first].astype(np.float64), f

def taubin(v, f, it=10, l=0.5, m=-0.53):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    n = len(v); W = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr(); W.data[:] = 1
    d = np.asarray(W.sum(1)).ravel(); d[d == 0] = 1; W = diags(1 / d) @ W
    for _ in range(it):
        for k in (l, m): v = v + k * (W @ v - v)
    return v

def fnormal(v, f):
    c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); a = np.linalg.norm(c, axis=1); return c / np.maximum(a, 1e-12)[:, None], a / 2
def vnormal(v, f):
    n, a = fnormal(v, f); o = np.zeros_like(v)
    for k in range(3): np.add.at(o, f[:, k], n * a[:, None])
    return o / np.maximum(np.linalg.norm(o, axis=1), 1e-12)[:, None]

def fibres(v, f, V, F):
    """Kierunek włókien w wierzchołkach v odczytany z drobnych rowków siatki V,F."""
    N, A = fnormal(V, F); C = V[F].mean(1)
    if len(C) > 90000:
        s = np.random.default_rng(1).choice(len(C), 90000, replace=False); N, A, C = N[s], A[s], C[s]
    t = cKDTree(C); k = min(60, len(C)); _, near = t.query(C, k=min(24, len(C)))
    S = (N[near] * A[near][..., None]).sum(1); S /= np.maximum(np.linalg.norm(S, axis=1), 1e-9)[:, None]
    H = N - S * (N * S).sum(1)[:, None]                      # drobna składowa normalnej: w poprzek włókien
    T = np.einsum('ni,nj,n->nij', H, H, A)
    _, idx = t.query(v, k=k); M = T[idx].sum(1)
    vn = vnormal(v, f)
    tree = cKDTree(v); _, nb = tree.query(v, k=min(16, len(v)))
    for _ in range(3): M = M[nb].mean(1)
    P = np.eye(3) - np.einsum('ni,nj->nij', vn, vn); M = P @ M @ P
    w, E = np.linalg.eigh(M); across = E[:, :, 2]
    fib = np.cross(vn, across); fib /= np.maximum(np.linalg.norm(fib, axis=1), 1e-9)[:, None]
    conf = (w[:, 2] - w[:, 1]) / np.maximum(w[:, 2] + w[:, 1], 1e-12)
    return fib, vn, conf

def across_coord(v, f, fib, vn):
    """u: odległość w mm w poprzek włókien. Znak kierunku wyrównany rozlewaniem po siatce."""
    n = len(v); adj = [[] for _ in range(n)]
    for a, b, c in f:
        adj[a] += [b, c]; adj[b] += [a, c]; adj[c] += [a, b]
    import heapq
    d = fib.copy(); seen = np.zeros(n, bool)
    for s in range(n):
        if seen[s]: continue
        seen[s] = True; h = [(0, s, x) for x in adj[s]]; heapq.heapify(h)
        while h:
            _, a, b = heapq.heappop(h)
            if seen[b]: continue
            seen[b] = True
            if d[a] @ d[b] < 0: d[b] = -d[b]
            for c in adj[b]:
                if not seen[c]: heapq.heappush(h, (1 - abs(d[b] @ d[c]), b, c))
    g = np.cross(vn, d)
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e.sort(1); e = np.unique(e, axis=0)
    D = v[e[:, 1]] - v[e[:, 0]]; L = np.maximum(np.linalg.norm(D, axis=1), 1e-3)
    G = (g[e[:, 0]] + g[e[:, 1]]) / 2; rhs = (D * G).sum(1); w = 1 / L
    m = len(e); B = coo_matrix((np.concatenate([-np.ones(m), np.ones(m)]), (np.tile(np.arange(m), 2), np.concatenate([e[:, 0], e[:, 1]]))), shape=(m, n)).tocsr()
    K = B.T @ diags(w) @ B + diags(np.full(n, 1e-6)); return spsolve(K.tocsc(), B.T @ (w * rhs))

def tendon(v, f):
    """1 = cienkie pasmo (ścięgno), 0 = brzusiec. Pole powierzchni w kuli 14 mm."""
    n, a = fnormal(v, f); c = v[f].mean(1); t = cKDTree(c)
    return np.array([a[i].sum() for i in t.query_ball_point(v, 14)])

def one(job):
    out, kind, tris, names = job; fn = f'{OUT}/{out}.npz'
    if os.path.exists(fn): return out, 0
    raw = [read(NAME[x]) for x in names]; tot = 0; Vs, Fs, Us, Ts = [], [], [], []
    ar = [fnormal(*r)[1].sum() ** 0.8 for r in raw]; S = sum(ar)
    for (V, F), a in zip(raw, ar):
        want = max(60 if kind != 'm' else 120, int(tris * a / S)); v, f = V, F
        if len(f) > 60000: v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=60000); v = v.astype(float)
        v = taubin(v, f, 12 if kind == 'm' else 4)
        if len(f) > want: v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=want)
        v = v.astype(float); f = f.astype(np.int64)
        m = trimesh.Trimesh(v, f, process=True); v, f = np.array(m.vertices), np.array(m.faces)
        if kind == 'm':
            fib, vn, _ = fibres(v, f, V, F); Us.append(across_coord(v, f, fib, vn)); Ts.append(tendon(v, f))
        else: Us.append(np.zeros(len(v))); Ts.append(np.zeros(len(v)))
        Vs.append(v); Fs.append(f + tot); tot += len(v)
    np.savez(fn, v=np.concatenate(Vs), f=np.concatenate(Fs), u=np.concatenate(Us), t=np.concatenate(Ts)); return out, len(np.concatenate(Fs))

def jobs():
    for kind, D in (('m', MUSCLES), ('b', BONES), ('v', VESSELS)):
        for k, val in D.items():
            tris, names = val[-2], val[-1]; ex = []
            for x in names: ex += sorted(n for n in NAME if n.endswith(x[1:]) or n.startswith(x[1:])) if x[0] == '*' else [x]
            sides = [('.R', 'right'), ('.L', 'left')] if any('{S}' in x for x in ex) else [('', '')]
            for suf, s in sides:
                ns = [x.replace('{S}', s) for x in ex]; miss = [x for x in ns if x not in NAME]
                if miss: print('BRAK', k + suf, miss)
                yield k + suf, kind, tris, [x for x in ns if x in NAME]
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); J = list(jobs())
    if 'check' in sys.argv: print(len(J)); sys.exit()
    J.sort(key=lambda j: -len(j[3])); tot = 0
    with ProcessPoolExecutor(4) as p:
        for q in as_completed([p.submit(one, j) for j in J]): tot += q.result()[1]
    print('trójkąty', tot)
