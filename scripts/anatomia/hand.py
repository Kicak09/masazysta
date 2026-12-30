"""Dłoń terapeuty: ramię z tej samej siatki skóry, szkielet z kości palców, wagi z dyfuzji ciepła.
Układ dłoni: początek w nadgarstku, +Y ku palcom, +Z z wnętrza dłoni na zewnątrz, +X ku kciukowi. Metry."""
import os, numpy as np, trimesh, pymeshlab as ml, fast_simplification as fs
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu
from stage1 import read, NAME, vnormal, taubin
from manifest import R12, F5
OUT = os.environ['OUT']; D0 = OUT + '/../'
FN = ['kciuk', 'wskazujacy', 'srodkowy', 'serdeczny', 'maly']

def ends(i):
    v = read(NAME[i])[0]; c = v.mean(0); a = np.linalg.eigh(np.cov((v - c).T))[1][:, -1]; t = (v - c) @ a
    lo, hi = v[t < np.quantile(t, .04)].mean(0), v[t > np.quantile(t, .96)].mean(0); return lo, hi

def chain(names, start):
    """Stawy wzdłuż palca: początek, przeguby, koniec."""
    p, out = np.array(start, float), []
    for i in names:
        a, b = ends(i)
        if np.linalg.norm(a - p) > np.linalg.norm(b - p): a, b = b, a
        out.append((a, b)); p = b
    j = [out[0][0]] + [(out[k][1] + out[k + 1][0]) / 2 for k in range(len(out) - 1)] + [out[-1][1]]; return np.array(j)

def main():
    z = np.load(D0 + 'skin_mc.npz'); v, f = z['v'], z['f']
    k = (v[:, 0] < -120) & (v[:, 2] < 1195) & (v[:, 2] > 560); 
    # ramię: część połączona z dłonią po odcięciu od tułowia i uda
    wr = ends('right radius'); wrist = (min(wr, key=lambda q: q[2]) + min(ends('right ulna'), key=lambda q: q[2])) / 2; hum = ends('right humerus'); elbow = (min(hum, key=lambda q: q[2]) + max(wr, key=lambda q: q[2])) / 2
    top = max(hum, key=lambda q: q[2]); cut = elbow + (top - elbow) * .36; ax = (top - elbow) / np.linalg.norm(top - elbow)
    def seg(p, a, b): t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - a - t[:, None] * (b - a), axis=1)
    F = [chain([f'right {R12[n]} metacarpal bone'] + [f'{q} phalanx of right {F5[n]}' for q in (('proximal', 'distal') if n == 0 else ('proximal', 'middle', 'distal'))], wrist) for n in range(5)]
    d = np.min([seg(v, elbow, cut) - 58, seg(v, elbow, wrist) - 58] + [seg(v, a, b) - 34 for c in F for a, b in zip(c[:-1], c[1:])] + [seg(v, wrist, c[0]) - 34 for c in F], 0)
    k = (d < 0) & ((v - cut) @ ax < 0); m = trimesh.Trimesh(v, f[k[f].all(1)], process=False); m.remove_unreferenced_vertices(); m = max(m.split(only_watertight=False), key=lambda q: len(q.faces)); v, f = m.vertices, m.faces; print('ramię', len(f))
    v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=min(120000, len(f) - 1), agg=3); v = v.astype(float); q = 1 + 5. * (v[:, 2] < wrist[2] + 10) + 5. * (seg(v, F[0][1], F[0][3]) < 16)
    s = ml.MeshSet(); s.add_mesh(ml.Mesh(v, f, v_scalar_array=q)); s.meshing_decimation_quadric_edge_collapse(targetfacenum=10500, qualityweight=True, preservenormal=True, preserveboundary=True, optimalplacement=True, qualitythr=.4); v, f = s.current_mesh().vertex_matrix(), s.current_mesh().face_matrix()
    # układ dłoni
    Y = F[2][1] - wrist; Y /= np.linalg.norm(Y); X = F[1][1] - F[4][1]; X -= Y * (X @ Y); X /= np.linalg.norm(X); Z = np.cross(X, Y); R = np.stack([X, Y, Z]); loc = lambda p: (np.asarray(p) - wrist) @ R.T / 1000
    print('normalna dłoni (powinna patrzeć do przodu, y<0)', Z.round(2), 'kciuk x', loc(F[0][-1]).round(3))
    v = loc(v); F = [loc(c) for c in F]; elbow, cut = loc(elbow), loc(cut); W0 = np.zeros(3)
    bones = [('ramie', -1, elbow, cut), ('przedramie', 0, elbow, W0), ('dlon', 1, W0, F[2][1])]; seglist = [[(cut, elbow)], [(elbow, W0)], [(W0, c[0]) for c in F[1:]] + [(c[0], c[1]) for c in F[1:]]]
    axes = [np.array([1., 0, 0])] * 3; el = np.cross(cut - elbow, W0 - elbow); print('oś łokcia', el)
    for n, c in enumerate(F):
        par = 2
        for i in range(0 if n == 0 else 1, len(c) - 1):
            bones.append((f'{FN[n]}{i if n else i + 1}', par, c[i], c[i + 1])); par = len(bones) - 1; seglist.append([(c[i], c[i + 1])]); t = c[i + 1] - c[i]; t /= np.linalg.norm(t)
            pad = np.array([0, 0, 1.]) if n else np.array([-.62, -.1, .55]); a = np.cross(t, pad); axes.append(a / np.linalg.norm(a))
    # wagi: (L + H) w = H p
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); n = len(v); w = 1 / np.maximum(np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1), 1e-4); A = coo_matrix((w, (e[:, 0], e[:, 1])), shape=(n, n)).tocsr(); A = (A + A.T) / 2; L = diags(np.asarray(A.sum(1)).ravel()) - A
    dist = np.stack([np.min([seg(v, a, b) for a, b in s], 0) for s in seglist], 1); r = np.array([.02 if b[0] in ('ramie', 'przedramie', 'dlon') else 0 for b in bones]); near = np.argmin(dist - r * .45, 1); dm = dist[np.arange(n), near]
    area = np.zeros(n); m = trimesh.Trimesh(v, f, process=False); np.add.at(area, f.ravel(), np.repeat(m.area_faces / 3, 3)); h = 900 * area / np.maximum(dm, .004) ** 2 * .9
    P = np.zeros((n, len(bones))); P[np.arange(n), near] = 1; lu = splu((L * 1.0 + diags(h * 1.0)).tocsc()); Wt = np.clip(lu.solve(h[:, None] * P), 0, None); idx = np.argsort(-Wt, 1)[:, :4]; ww = np.take_along_axis(Wt, idx, 1); ww /= ww.sum(1, keepdims=True); print('wagi: średnia największej', ww[:, 0].mean().round(2), {b[0]: int((near == i).sum()) for i, b in enumerate(bones)})
    # miejsca kontaktu na skórze w pozie spoczynkowej
    r = trimesh.ray.ray_pyembree.RayMeshIntersector(m); pads = {}
    def pad(i, p, d): 
        l, _, _ = r.intersects_location([np.array(p) ], [np.array(d) / np.linalg.norm(d)], multiple_hits=False); pads[i] = l[0] if len(l) else np.array(p)
    for k_, c in enumerate(F): t = c[-2] + (c[-1] - c[-2]) * .55; pad(FN[k_], t, np.cross(axes[[b[0] for b in bones].index(f'{FN[k_]}{3}')], c[-1] - c[-2]))
    pad('nasada', W0 * .6 + F[3][0] * .4 + np.array([0, .012, 0]), (0, 0, 1)); pad('srodek', (F[2][0] + F[2][1]) / 2, (0, 0, 1)); pad('knykcie', (F[1][2] + F[2][2] * 2 + F[3][2]) / 4, (0, 0, -1)); pad('przedramie', W0 + (elbow - W0) * .62, (-1, 0, 0)); 
    pad('lokiec', elbow + np.array([0, .004, 0]), (0, 0, -1))
    np.savez(D0 + 'hand.npz', v=v, f=f, wi=idx, ww=ww, names=[b[0] for b in bones], parent=[b[1] for b in bones], head=[b[2] for b in bones], tail=[b[3] for b in bones], axis=axes, pn=list(pads), pp=list(pads.values()))
    print(len(v), len(f), {k_: np.round(p, 3).tolist() for k_, p in pads.items()}); print({b[0]: np.round(b[2], 3).tolist() for b in bones})
if __name__ == '__main__': main()
