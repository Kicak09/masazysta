"""Eksport do przeglądarki: public/model/body.bin (deflate-raw) i body.json. Pozycje co 0,05 mm, różnicowo."""
import os, sys, json, zlib, numpy as np, trimesh
from scipy.spatial import cKDTree
from manifest import MUSCLES, BONES, VESSELS
from stage1 import vnormal, read, NAME
OUT = os.environ['OUT']; D0 = OUT + '/../'; DST = sys.argv[1]; Q = 0.05; LO = np.array([-345., -260., -20.])
streams = {k: [] for k in ('p', 'i', 'u', 't', 'c', 'w')}; parts = []

def morton(c):
    q = ((c - c.min(0)) / (np.ptp(c, 0).max() + 1e-9) * 1023).astype(np.int64); r = np.zeros(len(q), np.int64)
    for b in range(10):
        for a in range(3): r |= ((q[:, a] >> b) & 1) << (3 * b + a)
    return r
def zz(d): return ((d << 1) ^ (d >> 31)).astype(np.uint32)
def planes(a): a = a.astype(np.uint32); return (a & 255).astype(np.uint8).tobytes(), ((a >> 8) & 255).astype(np.uint8).tobytes()

def add(name, kind, layer, v, f, u=None, t=None, c=None, w=None, scale=1.0):
    f = f[np.argsort(morton(v[f].mean(1)), kind='stable')]; k0 = np.argmin(f, 1) if False else np.zeros(len(f), int)
    _, first = np.unique(f.ravel(), return_index=True); order = f.ravel()[np.sort(first)]; inv = np.full(len(v), -1); inv[order] = np.arange(len(order)); f = inv[f]; v = v[order]
    q = np.round((v * scale - LO * (scale == 1)) / Q + (0 if scale == 1 else 32768)).astype(np.int64); assert q.min() >= 0 and q.max() < 65536, (name, q.min(), q.max())
    d = np.diff(q, axis=0, prepend=np.zeros((1, 3), np.int64)); d = ((d + 32768) % 65536) - 32768
    for a in range(3): streams['p'].append(planes(zz(d[:, a])))
    idx = f.ravel(); hw = np.maximum.accumulate(np.concatenate([[-1], idx]))[:-1] + 1; code = hw - idx; assert code.min() >= 0 and code.max() < 65536; streams['i'].append(planes(code))
    if u is not None:
        uu = np.clip(np.round((u[order] - u.min()) * 10), 0, 65535).astype(np.int64); dd = np.diff(uu, prepend=0); streams['u'].append(planes(zz(((dd + 32768) % 65536) - 32768))); streams['t'].append((np.clip(t[order] * 255, 0, 255).astype(np.uint8).tobytes(), b''))
    if c is not None:
        cc = np.clip(c[order], 0, 255).astype(np.int64); dd = np.diff(cc, axis=0, prepend=np.zeros((1, 3), np.int64)) & 255
        for a in range(3): streams['c'].append((dd[:, a].astype(np.uint8).tobytes(), b''))
    if w is not None:
        wi, ww = w; b = np.round(ww[order] * 255).astype(int); b[:, 0] = 255 - b[:, 1:].sum(1); streams['w'].append((wi[order].astype(np.uint8).T.tobytes(), b.astype(np.uint8).T.tobytes()))
    parts.append([name, kind, layer, len(v), len(f)]); return len(f)

def skin():
    a, b = np.load(D0 + 'skin_d.npz'), np.load(D0 + 'shorts_d.npz'); v, f, sv, sf = a['v'], a['f'], b['v'], b['f']
    # skóry pod bielizną nie eksportujemy, prześwituje przy krawędziach tylko pas 9 mm
    sm = trimesh.Trimesh(sv, sf, process=False); _, dist, _ = trimesh.proximity.closest_point(sm, v[(v[:, 2] > 690) & (v[:, 2] < 965) & (np.abs(v[:, 0]) < 175)])
    k = np.zeros(len(v), bool); z = (v[:, 2] > 690) & (v[:, 2] < 965) & (np.abs(v[:, 0]) < 175); k[z] = dist < 60; leg = 700 + np.clip((np.abs(v[:, 0]) - 10) / 150, 0, 1) * 34; k &= (v[:, 2] > leg + 9) & (v[:, 2] < 936); arm = np.abs(v[:, 0]) > 150
    # ręka leży tuż obok biodra: zostaje
    from punkty import load
    hand = cKDTree(np.concatenate([load(i)[0] for i in ('dlon.R', 'dlon.L', 'nadgarstek.R', 'nadgarstek.L', 'promieniowa.R', 'promieniowa.L', 'lokciowa.R', 'lokciowa.L')])); th = cKDTree(np.concatenate([load(i)[0] for i in ('udowa.R', 'udowa.L', 'biodrowa.R', 'biodrowa.L', 'gluteus-medius.R', 'gluteus-medius.L', 'itb.R', 'itb.L', 'vastus-lateralis.R', 'vastus-lateralis.L', 'tfl.R', 'tfl.L', 'gluteus-maximus.R', 'gluteus-maximus.L')]))
    k &= hand.query(v)[0] > th.query(v)[0]
    f = f[~k[f].all(1)]
    n = vnormal(v, a['f']); c = np.tile(np.array([226., 178., 150.]), (len(v), 1)); mixc = lambda w, col: np.copyto(c, c + (np.array(col, float) - c) * np.clip(w, 0, 1)[:, None])
    g = lambda p, r: np.exp(-(((v - np.array(p)) / np.array(r, float)) ** 2).sum(1))
    mixc(.10 * np.clip((n[:, 1] + .2), 0, 1) + .05 * np.sin(v[:, 2] * .021 + v[:, 0] * .03), (214, 158, 128))                       # plecy trochę ciemniejsze, delikatne plamy
    for s in (-1, 1):
        for p, r, w in (((s * 88, -108, 418), (34, 22, 34), .45), ((s * 208, -45, 1055), (24, 20, 26), .4), ((s * 285, -135, 755), (46, 50, 62), .32), ((s * 82, -150, 12), (50, 120, 34), .28), ((s * 33, -165, 1498), (17, 24, 15), .32), ((s * 77, -92, 1510), (12, 22, 34), .4)): mixc(w * g(p, r), (212, 128, 108))
        mixc(.55 * g((s * 88, -190, 1262), (9, 40, 9)), (182, 112, 96))
    mixc(.35 * g((0, -198, 1506), (12, 16, 13)), (214, 128, 108))
    lip = read(NAME['orbicularis oris'])[0]; lc = lip.mean(0); print('usta', lc.round(1), lip.min(0).round(), lip.max(0).round())
    mz = (lip[:, 2].min() + lip[:, 2].max()) / 2 + 1.5; m = np.clip(1.25 - (np.abs(v[:, 0]) / 23) ** 2 - (np.abs(v[:, 2] - mz) / 7.5) ** 2, 0, 1) * (v[:, 1] < -165); mixc(np.minimum(m * 2, .75), (190, 104, 98))
    try:
        br = cKDTree(read(NAME['set of eyebrows'])[0]); d = br.query(v)[0]; mixc(np.clip(1.5 - d / 3.2, 0, .8) * (v[:, 2] > 1530), (78, 56, 46))
    except Exception as e: print('brwi', e)
    # krótko ścięte włosy: skóra głowy powyżej linii włosów
    y, zc, x = v[:, 1], v[:, 2], np.abs(v[:, 0]); line = np.interp(y, [-200, -178, -165, -140, -118, -108, -80, -60, -40, -10, 20], [1606, 1604, 1596, 1580, 1556, 1520, 1545, 1520, 1500, 1484, 1480]); hair = np.clip((zc - line) / 5 + .5, 0, 1) * (zc > 1470) * (hand.query(v)[0] > 100); ear = np.clip(1.6 - np.abs(x - 80) / 8, 0, 1) * (zc < 1545) * (y < -62) * (y > -118); hair *= 1 - (x > 73.5) * (zc < 1548) * (y > -122) * (y < -58)
    mixc(.72 * hair, (92, 72, 62))
    mixc(.5 * g((-28, -172, 1519), (15, 14, 2.2)) + .5 * g((28, -172, 1519), (15, 14, 2.2)), (110, 74, 62))                           # linia rzęs
    print('skóra', add('skora', 'skin', 0, v, f, c=c)); sc = np.tile([58., 74., 92.], (len(sv), 1)); zt = sv[:, 2]; band = np.clip(1 - np.abs(zt - 941) / 9, 0, 1); sc += (np.array([92., 112., 132.]) - sc) * (band > .15)[:, None]; add('bielizna', 'skin', 0, sv, sf, c=sc)

def tube(p, r, n=8):
    p = np.array(p, float); from scipy.interpolate import CubicSpline
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); t = np.linspace(0, s[-1], max(6, int(s[-1] / 9))); cs = CubicSpline(s, p); c = cs(t); d = cs(t, 1); d /= np.linalg.norm(d, axis=1)[:, None]
    a = np.cross(d, [0.3, .8, .1]); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(d, a); an = np.arange(n) / n * 2 * np.pi; v = (c[:, None] + r * (np.cos(an)[None, :, None] * a[:, None] + np.sin(an)[None, :, None] * b[:, None])).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(len(t) - 1), np.arange(n), indexing='ij'); q = i * n + j; w = i * n + (j + 1) % n; f = np.concatenate([np.stack([q, w, q + n], -1).reshape(-1, 3), np.stack([w, w + n, q + n], -1).reshape(-1, 3)]); return v, f

def main():
    skin(); P = json.load(open(D0 + 'punkty.json')); ids = sorted(x[:-4] for x in os.listdir(OUT) if x.endswith('.npz')); tot = {}
    for lay in (1, 2, 3):
        for i in ids:
            b = i.split('.')[0]
            if b in MUSCLES and MUSCLES[b][0] == lay: z = np.load(f'{OUT}/{i}.npz'); tot[lay] = tot.get(lay, 0) + add(i, 'muscle', lay, z['v'], z['f'], u=z['u'], t=z['t'])
    for i in ids:
        b = i.split('.')[0]
        if b in BONES: z = np.load(f'{OUT}/{i}.npz'); tot['k'] = tot.get('k', 0) + add(i, 'bone', 4, z['v'], z['f'])
    for i in ids:
        b = i.split('.')[0]
        if b in VESSELS: z = np.load(f'{OUT}/{i}.npz'); add(i, 'nerka' if b == 'nerki' else 'zyla' if 'zyla' in b else 'tetnica', 5, z['v'], z['f'])
    for i, n in P['nerwy'].items(): v, f = tube(n['p'], n['r']); add(i, n['k'], 5, v, f)
    h = np.load(D0 + 'hand.npz'); add('reka', 'hand', 9, h['v'] * 1000, h['f'], w=(h['wi'], h['ww']), scale=1.0000001)
    print(tot); raw = b''; toc = {}
    for k in ('p', 'i', 'u', 't', 'c', 'w'): lo = b''.join(a for a, _ in streams[k]); hi = b''.join(b for _, b in streams[k]); toc[k] = [len(raw), len(lo), len(hi)]; raw += lo + hi
    z = zlib.compressobj(9, zlib.DEFLATED, -15, 9); data = z.compress(raw) + z.flush(); os.makedirs(DST, exist_ok=True); open(DST + '/body.bin', 'wb').write(data)
    hand = dict(names=h['names'].tolist(), parent=h['parent'].tolist(), head=np.round(h['head'], 4).tolist(), tail=np.round(h['tail'], 4).tolist(), axis=np.round(h['axis'], 4).tolist(), pads={a: np.round(b, 4).tolist() for a, b in zip(h['pn'].tolist(), h['pp'])})
    json.dump(dict(q=Q, lo=LO.tolist(), raw=len(raw), toc=toc, parts=parts, hand=hand), open(DST + '/body.json', 'w'), separators=(',', ':')); 
    json.dump({k: P[k] for k in ('punkty', 'kosci', 'strefy')}, open(DST + '/points.json', 'w'), separators=(',', ':'))
    print('części', len(parts), 'trójkąty', sum(p[4] for p in parts), 'wierzchołki', sum(p[3] for p in parts), 'surowe MB', len(raw) / 1e6, 'bin MB', len(data) / 1e6)
if __name__ == '__main__': main()
