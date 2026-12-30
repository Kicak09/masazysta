"""Skóra: jedna gładka powłoka z siatki FMA7163. Dokłada uszy i zamknięte powieki, usuwa narządy płciowe,
wygładza miednicę. Praca na siatce objętościowej, potem marching cubes."""
import os, numpy as np, trimesh, fast_simplification as fs
from scipy import ndimage as nd
from skimage.measure import marching_cubes
from trimesh.ray.ray_pyembree import RayMeshIntersector
from stage1 import read, NAME, taubin
OUT = os.environ['OUT']; H = 1.6
LO = np.array([-336., -246., -20.]); HI = np.array([336., 52., 1650.]); N = np.ceil((HI - LO) / H).astype(int)
ax = [LO[k] + np.arange(N[k]) * H for k in range(3)]

def solid(v, f):
    """Parzystość przecięć promieni: wnętrze tkanki skóry (powłoka jest podwójna, więc bez środka ciała)."""
    r = RayMeshIntersector(trimesh.Trimesh(v, f, process=False)); X, Z = np.meshgrid(ax[0], ax[2], indexing='ij')
    o = np.stack([X.ravel() + 1e-3, np.full(X.size, LO[1] - 50), Z.ravel() + 1e-3], 1); bb = v.min(0), v.max(0)
    k = np.where((o[:, 0] >= bb[0][0]) & (o[:, 0] <= bb[1][0]) & (o[:, 2] >= bb[0][2]) & (o[:, 2] <= bb[1][2]))[0]
    loc, ri, _ = r.intersects_location(o[k], np.repeat([[0., 1., 0.]], len(k), 0), multiple_hits=True)
    g = np.zeros((N[0] * N[2], N[1] + 1), np.int16); j = np.clip(np.ceil((loc[:, 1] - LO[1]) / H).astype(int), 0, N[1])
    np.add.at(g, (k[ri], j), 1); g = (np.cumsum(g, 1)[:, :N[1]] % 2).astype(bool)
    return g.reshape(N[0], N[2], N[1]).transpose(0, 2, 1)

def shell(v, f, fill=True):
    """Woksele, przez które przechodzi powierzchnia, a potem wszystko, do czego nie da się wejść z zewnątrz."""
    m = v[f]; pts = [v, m.mean(1)] + [(m[:, i] * .5 + m[:, (i + 1) % 3] * .5) for i in range(3)]
    e = np.linalg.norm(m - np.roll(m, 1, 1), axis=2).max(1); big = m[e > H * 1.2]
    if len(big):
        k = 8; w = np.array([(i / k, j / k, 1 - (i + j) / k) for i in range(k + 1) for j in range(k + 1 - i)]); pts.append(np.einsum('wk,nkd->nwd', w, big).reshape(-1, 3))
    g = np.zeros(N, bool)
    for p in pts: q = np.floor((p - LO) / H + .5).astype(int); q = q[((q >= 0) & (q < N)).all(1)]; g[q[:, 0], q[:, 1], q[:, 2]] = True
    if not fill: return g
    lab, _ = nd.label(~g); return lab != lab[0, 0, 0]

def box(x, y, z): return tuple(slice(max(0, int((a - LO[k]) / H)), int((b - LO[k]) / H) + 1) for k, (a, b) in enumerate((x, y, z)))
def grid(b): return np.meshgrid(*[ax[k][b[k]] for k in range(3)], indexing='ij')

def main():
    z = np.load(os.environ['SKIN0']); g = solid(z['v'], z['f']) | shell(z['v'], z['f'], fill=False)
    # powłoka ma otwory (usta, nozdrza, krocze): na czas szukania wnętrza zatykamy je domknięciem
    plug = g.copy()
    for b in (box((-100, 100), (LO[1], HI[1]), (1420, 1645)), box((-70, 70), (LO[1], HI[1]), (690, 900))):
        q = np.pad(plug[b], 10); q = nd.distance_transform_edt(~q) < 9 / H; q = nd.distance_transform_edt(q) > 9 / H; plug[b] |= q[10:-10, 10:-10, 10:-10]
    lab, _ = nd.label(~plug); g |= (lab != lab[0, 0, 0]) & ~plug; g |= plug & (nd.distance_transform_edt(~g) * H < 4); print('objętość l', g.sum() * H**3 / 1e6)
    ev, ef = read(NAME['ear']); print('ucho', ev.min(0).round(), ev.max(0).round())
    g |= shell(ev, ef)
    yv, yf = read(NAME['eyeball']); print('oko', yv.min(0).round(), yv.max(0).round())
    for s in (-1, 1):
        q = yv[np.sign(yv[:, 0]) == s]; c = (q.min(0) + q.max(0)) / 2; r = (q.max(0) - q.min(0))[2] / 2
        b = box((c[0] - 20, c[0] + 20), (c[1] - 22, c[1] + 22), (c[2] - 20, c[2] + 20)); X, Y, Z = grid(b)
        g[b] |= ((X - c[0]) / 1.08) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2 < (r + 1.8) ** 2; print('gałka', c.round(1), round(r, 1))
    # krocze: otwarcie morfologiczne tylko z przodu między pachwinami, z łagodnym przejściem
    b = box((-120, 120), (LO[1], 10), (620, 960)); w = g[b]; X, Y, Z = grid(b)
    core = nd.distance_transform_edt(np.pad(w, 1))[1:-1, 1:-1, 1:-1] > 34 / H; op = nd.distance_transform_edt(~core) < 34 / H
    cut = w & ~op & (np.abs(X) < 58) & (Z > 690) & (Z < 900) & (Y < -70)
    g[b] = w & ~cut
    lab, n = nd.label(g); g = lab == (np.argmax(np.bincount(lab.ravel())[1:]) + 1)
    np.save(OUT + '/../solid.npy', np.packbits(g)); 
    mesh(g)

def mesh(g):
    """Jedna bryła: gładkie jak manekin, bez narządów i bez bielizny."""
    z = np.load(os.environ['SKIN0']); ev, ef = read(NAME['ear']); g = shorts(g)
    s = nd.gaussian_filter(g.astype(np.float32), 1.1)
    v, f, _, _ = marching_cubes(s, 0.5); v = v * H + LO; f = f[:, ::-1]; print('mc', len(f))
    # dociśnięcie do oryginału: promień z zewnątrz do środka
    from stage1 import vnormal
    v = taubin(v, f, 6); n = vnormal(v, f); src = trimesh.util.concatenate([trimesh.Trimesh(z['v'], z['f'], process=False), trimesh.Trimesh(ev, ef, process=False)])
    r = RayMeshIntersector(src); loc, ri, _ = r.intersects_location(v + n * 3, -n, multiple_hits=False); d = np.zeros(len(v)); d[ri] = ((loc - v[ri]) * n[ri]).sum(1)
    eye = (np.abs(np.abs(v[:, 0]) - 28) < 20) & (np.abs(v[:, 2] - 1527) < 17) & (v[:, 1] < -140); gr = (np.abs(v[:, 0]) < 178) & (v[:, 2] > 680) & (v[:, 2] < 962)
    d[(np.abs(d) > 2.6) | eye | gr] = 0
    from scipy.sparse import coo_matrix, diags
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); W = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v),) * 2).tocsr(); W = diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1)) @ W
    for _ in range(3): d = .5 * d + .5 * (W @ d)
    v = taubin(v + n * d[:, None], f, 4)
    # manekin: gładkie krocze i klatka piersiowa bez brodawek
    m = np.zeros(len(v))
    for s_ in (-1, 1): m = np.maximum(m, np.clip(1.6 - np.linalg.norm((v - np.array([s_ * 88, -190, 1262])) / np.array([1, 1.6, 1]), axis=1) / 15, 0, 1))
    k = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); m = np.maximum(m, k(v[:, 2], 685, 715) * k(-v[:, 2], -945, -905) * k(-np.abs(v[:, 0]), -120, -80) * k(-v[:, 1], 55, 85))
    for _ in range(90): v += (m * .6)[:, None] * (W @ v - v)
    np.savez(OUT + '/../skin_mc.npz', v=v, f=f)

def shorts(g):
    """Wygładza miednicę jak u manekina: z przodu membrana między udami, bez narządów."""
    b = box((-215, 215), (LO[1], HI[1]), (640, 985)); E = 16; ay = np.concatenate([ax[1][b[1]], ax[1][b[1]][-1] + H * np.arange(1, E + 1)])
    X, Y, Z = np.meshgrid(ax[0][b[0]], ay, ax[2][b[2]], indexing='ij'); w = np.pad(g[b], ((0, 0), (0, E), (0, 0))) & (np.abs(X) < 172)
    def close(q, r): q = np.pad(q, 34); q = nd.distance_transform_edt(~q) < r / H; return (nd.distance_transform_edt(q) > r / H)[34:-34, 34:-34, 34:-34]
    # przód: membrana rozpięta między udami, u góry przechodzi w brzuch
    xs, ys, zs = X[:, 0, 0], Y[0, :, 0], Z[0, 0, :]; hit = w.any(1); yf = np.where(hit, ys[np.argmax(w, 1)], np.nan); W = 84.
    side = lambda s: nd.gaussian_filter1d(np.nan_to_num(np.nanmean(yf[(np.sign(xs) == s) & (np.abs(np.abs(xs) - W) < 5)], 0), nan=-100.), 6)
    l, r = side(-1), side(1); t = (xs[:, None] / W + 1) / 2; line = l * (1 - t) + r * t
    k = (zs > 908) & (zs < 935); bulge = np.nanmean(yf[np.abs(xs) < 6][:, k] - line[np.abs(xs) < 6][:, k]); q = np.clip((zs - 705) / 200, 0, 1); q = .5 + .5 * q * q * (3 - 2 * q)
    mem = line + bulge * q * np.clip(1 - (xs[:, None] / W) ** 2, 0, 1); mem = np.where(np.abs(xs)[:, None] < W, mem, 1e9)
    front = (Y >= mem[:, None, :]) & (Y < -60) & (Z < 925) & (Z > 690); print('wypukłość', bulge)
    cl = close(w, 13) | w | front
    sm = nd.gaussian_filter(cl.astype(np.float32), 5.5) > .47; sm |= w
    sd = nd.gaussian_filter((nd.distance_transform_edt(~sm) - nd.distance_transform_edt(sm)) * H, 3.0)
    top = 945 + 10 * np.cos(np.clip((Y + 100) / 130, -1, 1) * np.pi / 2); leg = 700 + np.clip((np.abs(X) - 10) / 150, 0, 1) * 34
    e = np.clip(np.minimum(top - Z, Z - leg) / 16, 0, 1); e = e * e * (3 - 2 * e); cover = (sd - .4 * e + 1.6 * (1 - e) < 0) & (Z < top) & (Z > leg) & (np.abs(X) < 171)
    g = g.copy(); g[b] |= cover[:, :w.shape[1] - E]; return g
if __name__ == '__main__':
    import sys
    if 'szybko' in sys.argv: mesh(np.unpackbits(np.load(OUT + '/../solid.npy'))[:N.prod()].reshape(N).astype(bool))
    else: main()
