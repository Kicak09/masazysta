"""Punkty pracy, punkty kostne, nerwy i strefy zakazane. Wszystko dla prawej strony (x < 0), lewa powstaje z odbicia.
Współrzędne przybliżone w mm (x lewo+, y tył+, z góra+); dokładne miejsce na mięśniu i skórze liczy promień."""
import os, json, numpy as np, trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
OUT = os.environ.get('OUT', 'parts')
T, F, B, M, G, D = (0, -1, 0), (0, 1, 0), (1, 0, 0), (-1, 0, 0), (0, 0, -1), (0, 0, 1)   # kierunek nacisku: od tyłu, od przodu, z boku, od środka, z góry, od dołu
def mix(*v): q = np.sum(v, 0).astype(float); return tuple(q / np.linalg.norm(q))

# id: (mięsień, przybliżone miejsce, kierunek nacisku)
POINTS = {
    'trapez-1': ('trapezius-gora', (-88, -45, 1370), mix(G, G, T)), 'trapez-2': ('trapezius-gora', (-52, -45, 1405), mix(T, B, G)),
    'trapez-srodek': ('trapezius-srodek', (-42, 0, 1335), T), 'trapez-dol': ('trapezius-dol', (-52, 0, 1235), T),
    'dzwigacz-1': ('levator-scapulae', (-58, -30, 1372), mix(T, T, G)), 'dzwigacz-2': ('levator-scapulae', (-72, -20, 1350), mix(T, T, G)),
    'podpotyliczne-1': ('suboccipitales', (-28, -55, 1462), mix(T, T, D)), 'podpotyliczne-2': ('suboccipitales', (-33, -55, 1485), mix(T, T, D)),
    'plat-1': ('splenius', (-44, -50, 1462), mix(T, B)), 'polkolcowy-1': ('semispinalis-capitis', (-17, -40, 1440), T),
    'mos-1': ('scm', (-52, -110, 1440), mix(B, F)), 'mos-2': ('scm', (-40, -120, 1395), mix(B, F)),
    'pochyle-1': ('scaleni', (-50, -92, 1412), B),
    'skroniowy-1': ('temporalis', (-68, -135, 1545), B), 'skroniowy-2': ('temporalis', (-72, -100, 1562), B),
    'zwacz-1': ('masseter', (-58, -132, 1488), B), 'zwacz-2': ('masseter', (-54, -125, 1465), B),
    'czolowy-1': ('frontalis', (-28, -185, 1580), F), 'potyliczny-1': ('occipitalis', (-32, 0, 1535), T),
    'podgrzebieniowy-1': ('infraspinatus', (-92, 0, 1290), T), 'podgrzebieniowy-2': ('infraspinatus', (-120, 0, 1295), T),
    'obly-mniejszy-1': ('teres-minor', (-135, 0, 1285), T), 'obly-wiekszy-1': ('teres-major', (-122, 0, 1238), T),
    'nadgrzebieniowy-1': ('supraspinatus', (-110, -30, 1345), mix(G, G, T)),
    'rownolegloboczny-1': ('rhomboidei', (-45, 0, 1300), T), 'rownolegloboczny-2': ('rhomboidei', (-50, 0, 1265), T),
    'najszerszy-1': ('latissimus', (-118, -20, 1215), mix(T, B)), 'zebaty-1': ('serratus-anterior', (-135, -95, 1195), B),
    'piersiowy-1': ('pectoralis-major', (-112, -130, 1285), F), 'piersiowy-2': ('pectoralis-major', (-38, -170, 1265), F),
    'piersiowy-maly-1': ('pectoralis-minor', (-88, -130, 1290), F),
    'naramienny-przod': ('deltoideus', (-165, -110, 1300), mix(F, F, B)), 'naramienny-bok': ('deltoideus', (-195, -65, 1290), B), 'naramienny-tyl': ('deltoideus', (-165, -30, 1300), mix(T, T, B)),
    'dwuglowy-1': ('biceps-brachii', (-190, -110, 1170), F), 'trojglowy-1': ('triceps', (-200, -30, 1180), T), 'trojglowy-2': ('triceps', (-215, -40, 1120), T),
    'ramienno-promieniowy-1': ('brachioradialis', (-250, -90, 1010), mix(B, F)), 'prostownik-nadgarstka-1': ('extensor-carpi-radialis', (-252, -65, 1005), mix(B, T)),
    'prostownik-palcow-1': ('extensor-digitorum', (-248, -45, 985), mix(T, B)), 'odwracacz-1': ('supinator', (-245, -80, 1010), mix(B, T)),
    'zginacz-nadgarstka-1': ('flexores-carpi', (-212, -100, 990), mix(F, M)), 'zginacze-palcow-1': ('flexores-digitorum', (-225, -110, 960), F), 'nawrotny-1': ('pronator-teres', (-225, -110, 1015), F),
    'kleb-1': ('thenar', (-300, -140, 788), F), 'przywodziciel-kciuka-1': ('adductor-pollicis', (-283, -140, 758), T),
    'najdluzszy-piersiowy': ('longissimus', (-30, 0, 1130), T), 'najdluzszy-ledzwie': ('longissimus', (-32, 0, 1000), T),
    'biodrowo-zebrowy-1': ('iliocostalis', (-57, 0, 1015), T), 'wielodzielny-1': ('multifidus', (-17, 0, 945), T), 'wielodzielny-2': ('multifidus', (-20, 0, 905), T),
    'czworoboczny-1': ('quadratus-lumborum', (-62, -42, 1005), mix(T, B)), 'czworoboczny-2': ('quadratus-lumborum', (-64, -45, 960), mix(T, B)),
    'prosty-brzucha-1': ('rectus-abdominis', (-48, -190, 1130), F), 'prosty-brzucha-2': ('rectus-abdominis', (-42, -180, 960), F),
    'przepona-1': ('diaphragma', (-70, -180, 1118), mix(F, D, D)),
    'ledzwiowy-1': ('psoas', (-52, -150, 975), F), 'biodrowy-1': ('iliacus', (-98, -140, 915), mix(F, F, M)),
    'posladkowy-wielki-1': ('gluteus-maximus', (-48, 0, 880), T), 'posladkowy-wielki-2': ('gluteus-maximus', (-78, 0, 825), T),
    'posladkowy-sredni-1': ('gluteus-medius', (-72, 0, 935), T), 'posladkowy-sredni-2': ('gluteus-medius', (-112, -60, 925), mix(T, B)), 'posladkowy-sredni-3': ('gluteus-medius', (-135, -100, 905), B),
    'posladkowy-maly-1': ('gluteus-minimus', (-130, -105, 880), B), 'posladkowy-maly-2': ('gluteus-minimus', (-120, -50, 880), mix(T, B)),
    'gruszkowaty-1': ('piriformis', (-76, 0, 862), T), 'gruszkowaty-2': ('piriformis', (-98, 0, 842), T),
    'naprezacz-1': ('tfl', (-135, -130, 875), mix(B, F)),
    'prosty-uda-1': ('rectus-femoris', (-104, -140, 745), F), 'prosty-uda-2': ('rectus-femoris', (-95, -150, 620), F),
    'obszerny-boczny-1': ('vastus-lateralis', (-150, -90, 640), B), 'obszerny-boczny-2': ('vastus-lateralis', (-125, -100, 505), mix(B, F)),
    'obszerny-przysrodkowy-1': ('vastus-medialis', (-55, -120, 475), mix(F, M)), 'obszerny-przysrodkowy-2': ('vastus-medialis', (-58, -120, 520), mix(F, M)),
    'przywodziciel-1': ('adductores', (-40, -100, 730), mix(F, M)), 'przywodziciel-2': ('adductores', (-38, -60, 640), mix(M, M, F)),
    'krawiecki-1': ('sartorius', (-70, -140, 720), F),
    'dwuglowy-uda-1': ('biceps-femoris', (-105, 0, 580), T), 'dwuglowy-uda-2': ('biceps-femoris', (-112, 0, 500), T),
    'polsciegnisty-1': ('semitendinosus', (-56, 0, 600), T), 'polsciegnisty-2': ('semitendinosus', (-58, 0, 520), T),
    'podkolanowy-1': ('popliteus', (-55, -40, 372), mix(T, M)),
    'brzuchaty-1': ('gastrocnemius', (-58, 0, 320), T), 'brzuchaty-2': ('gastrocnemius', (-100, 0, 320), T), 'brzuchaty-3': ('gastrocnemius', (-58, 0, 280), mix(T, M)),
    'plaszczkowaty-1': ('soleus', (-58, 0, 200), mix(T, M)), 'plaszczkowaty-2': ('soleus', (-112, 0, 330), mix(T, B)),
    'piszczelowy-przedni-1': ('tibialis-anterior', (-98, -100, 300), mix(F, B)), 'piszczelowy-przedni-2': ('tibialis-anterior', (-95, -100, 250), mix(F, B)),
    'strzalkowy-1': ('fibulares', (-125, -60, 340), B), 'strzalkowy-2': ('fibulares', (-115, -50, 175), mix(B, T)),
    'piszczelowy-tylny-1': ('tibialis-posterior', (-58, -50, 200), mix(M, T)),
    'prostownik-palcow-stopy-1': ('extensores-digitorum-pedis', (-115, -90, 270), mix(F, B)),
    'odwodziciel-palucha-1': ('abductor-hallucis', (-55, -90, 25), mix(M, D)), 'zginacz-krotki-palcow-1': ('flexor-digitorum-brevis', (-82, -110, 0), D), 'czworoboczny-podeszwy-1': ('quadratus-plantae', (-78, -75, 0), D),
}

def load(i): z = np.load(f'{OUT}/{i}.npz'); return z['v'], z['f']
class Mesh:
    def __init__(s, v, f): s.m = trimesh.Trimesh(v, f, process=False); s.r = RayMeshIntersector(s.m)
    def hits(s, o, d):
        l, _, tri = s.r.intersects_location([o], [d], multiple_hits=True); t = (l - o) @ np.array(d); k = np.argsort(t); return t[k], l[k], s.m.face_normals[tri[k]]
    def near(s, p): return trimesh.proximity.closest_point(s.m, [p])[0][0]

def nerves():
    """Nerwy i naczynia, których nie ma w atlasie: przybliżony przebieg względem kości."""
    return {
        'nerw-kulszowy': (4.5, [(-52, -45, 862), (-78, -36, 835), (-88, -34, 800), (-88, -38, 740), (-88, -42, 660), (-87, -40, 580), (-86, -38, 510)], 'nerw'),
        'nerw-piszczelowy': (3, [(-86, -38, 510), (-82, -32, 450), (-82, -30, 405), (-84, -40, 350), (-80, -46, 280), (-68, -46, 180), (-60, -42, 90), (-62, -48, 50), (-72, -80, 25)], 'nerw'),
        'nerw-strzalkowy': (2.6, [(-86, -38, 510), (-100, -34, 450), (-114, -40, 405), (-122, -46, 378), (-125, -62, 362), (-117, -76, 340), (-106, -78, 270), (-96, -84, 160), (-86, -98, 70)], 'nerw'),
        'nerw-udowy': (3, [(-70, -118, 880), (-88, -136, 832), (-90, -140, 800), (-86, -132, 740)], 'nerw'),
        'tetnica-udowa': (4, [(-70, -128, 850), (-76, -140, 818), (-74, -138, 760), (-66, -122, 680), (-58, -100, 590), (-62, -72, 520), (-76, -52, 470), (-82, -48, 420), (-84, -52, 370)], 'tetnica'),
        'splot-ramienny': (3.4, [(-32, -80, 1418), (-52, -82, 1385), (-75, -92, 1352), (-108, -100, 1318), (-138, -92, 1280), (-150, -88, 1240)], 'nerw'),
        'nerw-posrodkowy': (2.2, [(-150, -88, 1240), (-172, -92, 1150), (-198, -98, 1070), (-218, -98, 1020), (-240, -112, 920), (-268, -132, 820), (-278, -142, 780)], 'nerw'),
        'nerw-lokciowy': (2.2, [(-150, -84, 1240), (-172, -70, 1150), (-190, -50, 1080), (-194, -48, 1058), (-206, -72, 1010), (-226, -100, 900), (-246, -124, 815)], 'nerw'),
        'nerw-promieniowy': (2.4, [(-150, -82, 1240), (-178, -58, 1200), (-205, -60, 1150), (-222, -80, 1090), (-232, -92, 1050), (-240, -88, 1005)], 'nerw'),
        'tetnica-kregowa': (2, [(-30, -78, 1395), (-30, -84, 1430), (-34, -86, 1458), (-40, -82, 1476), (-28, -66, 1482), (-10, -72, 1492)], 'tetnica'),
        'nerw-potyliczny': (1.6, [(-14, -62, 1458), (-20, -40, 1470), (-28, -14, 1498), (-34, 0, 1530), (-38, -6, 1570)], 'nerw'),
        'nerw-dodatkowy': (1.6, [(-50, -96, 1462), (-58, -82, 1430), (-66, -62, 1398), (-72, -38, 1370), (-60, -14, 1300)], 'nerw'),
    }

ZONES = {  # strefy bez ucisku: środek, promień, nazwa
    'szyja-przod': ((-24, -118, 1412), 24), 'trojkat-boczny': ((-60, -88, 1376), 14), 'tetnica-kregowa': ((-36, -76, 1476), 10), 'pacha': ((-138, -84, 1262), 20),
    'ramie-przysrodkowe': ((-172, -88, 1150), 16), 'rowek-lokciowy': ((-196, -46, 1058), 12), 'dol-lokciowy': ((-214, -112, 1048), 16),
    'aorta': ((0, -170, 1010), 26), 'mieczykowaty': ((0, -205, 1178), 15), 'nerka': ((-62, -38, 1062), 24), 'trojkat-udowy': ((-74, -142, 790), 28),
    'kulszowy': ((-76, -20, 815), 24), 'dol-podkolanowy': ((-84, -22, 420), 28), 'glowa-strzalki': ((-124, -56, 372), 17), 'krawedz-piszczeli': ((-72, -96, 260), 10), 'oko': ((-28, -172, 1527), 15), 'kolce': ((0, -10, 1000), 9),
}

def ext(i, d, box=None):
    v, _ = load(i); k = np.ones(len(v), bool)
    if box: k = ((v >= [b[0] for b in box]) & (v <= [b[1] for b in box])).all(1)
    v = v[k]; assert len(v), (i, box); return v[np.argmax(v @ np.array(d, float))]
A = (-9999, 9999)
def landmarks():
    L = {}
    def lm(i, p, d): L[i] = (np.array(p, float), d)
    lm('c2', ext('c2', (0, 1, 0)), T); lm('c7', ext('c7', (0, 1, 0)), T); lm('th7', ext('th7', (0, 1, 0)), T); lm('l4', ext('l4', (0, 1, 0)), T)
    lm('potylica', ext('czaszka', (0, 1, -.6), (A, A, (1475, 1560))), T); lm('sutkowaty', ext('czaszka', (-.6, .2, -1), ((-75, -45), (-95, -50), (1470, 1530))), B)
    lm('barkowy', ext('lopatka.R', (-1, 0, .4)), G); lm('kat-gorny', ext('lopatka.R', (.7, .3, 1), ((-95, -59), A, (1320, 1360))), mix(T, G)); lm('kat-dolny', ext('lopatka.R', (0, .1, -1)), T)
    lm('grzebien-lopatki', ext('lopatka.R', (0, 1, .2), ((-125, -100), A, (1300, 1360))), T); lm('brzeg-przysrodkowy', ext('lopatka.R', (1, .2, 0), (A, A, (1250, 1290))), T); lm('kruczy', ext('lopatka.R', (0, -1, .2)), F)
    lm('obojczyk', (-70, -118, 1348), F); lm('mostek', ext('mostek', (0, -1, 0), (A, A, (1240, 1300))), F); lm('mieczykowaty', ext('wyrostek-mieczykowaty', (0, 0, -1)), F)
    lm('kat-zuchwy', ext('zuchwa', (-1, .8, -1), ((-60, -30), A, A)), B); lm('luk-jarzmowy', ext('czaszka', (-1, 0, 0), (A, (-150, -110), (1495, 1520))), B)
    lm('zebro12', ext('zebro12.R', (-1, 0, -1)), T); lm('luk-zebrowy', ext('chrzastki.R', (-.7, 0, -1)), F)
    lm('grzebien-biodrowy', ext('biodrowa.R', (-.2, .2, 1)), mix(T, B)); lm('kolec-tylny', ext('biodrowa.R', (.2, 1, .1)), T); lm('kolec-przedni', ext('biodrowa.R', (-.3, -1, 0)), F)
    lm('krzyzowa', ext('krzyzowa', (0, 1, .2), ((-8, 8), A, A)), T); lm('ogonowa', ext('krzyzowa', (0, .2, -1)), T); lm('guz-kulszowy', ext('biodrowa.R', (-.2, .5, -1)), T); lm('lonowa', ext('biodrowa.R', (.4, -1, .5), ((-20, 0), A, A)), F)
    lm('kretarz', ext('udowa.R', (-1, .1, .2), (A, A, (760, 850))), B); lm('rzepka', ext('rzepka.R', (0, -1, 0)), F); lm('glowa-strzalki', ext('strzalka.R', (-1, 0, .3)), B); lm('guzowatosc', ext('piszczel.R', (0, -1, 0)), F)
    lm('nadklykiec-boczny-uda', ext('udowa.R', (-1, 0, 0), (A, A, (400, 460))), B); lm('szpara-przysrodkowa', (-42, -72, 404), M); lm('szpara-boczna', (-118, -75, 404), B)
    lm('kostka-boczna', ext('strzalka.R', (-.6, 0, -1)), B); lm('kostka-przysrodkowa', ext('piszczel.R', (.6, 0, -1), (A, A, (55, 90))), M); lm('pieta', ext('pietowa.R', (0, 1, 0)), T); lm('guz-pietowy', ext('pietowa.R', (.3, .2, -1)), D); lm('achilles', (-82, -5, 95), T)
    lm('nadklykiec-boczny', ext('ramienna.R', (-1, 0, 0)), B); lm('nadklykiec-przysrodkowy', ext('ramienna.R', (1, 0, 0), (A, A, (1040, 1090))), M); lm('lokiec', ext('lokciowa.R', (0, 1, 0)), T); lm('pepek', (0, -190, 1000), F)
    return L

class Body:
    def __init__(s, D0):
        a, b = np.load(D0 + '/skin_d.npz'), np.load(D0 + '/shorts_d.npz'); s.skin = Mesh(a['v'], a['f']); s.short = Mesh(b['v'], b['f'])
    def out(s, p, d):
        """Skóra (albo bielizna na niej) nad punktem p, idąc przeciwnie do nacisku."""
        d = np.array(d, float); d /= np.linalg.norm(d); o = np.array(p, float) + d * 4; t, l, n = s.skin.hits(o, -d)
        if not len(t): return None
        k = 0; t2, l2, _ = s.short.hits(o, -d); q = l[k]; j = np.where((t2 > t[k] - 8) & (t2 < t[k] + 20))[0] if len(t2) else []
        return l2[j[-1]] if len(j) else q

def main():
    from manifest import MUSCLES, BONES, VESSELS
    body = Body(OUT + '/..'); ms = {}; bad = []
    for i in [x[:-4] for x in os.listdir(OUT) if x.endswith('.npz')]:
        b = i.split('.')[0]
        if b in MUSCLES or b in BONES or b in VESSELS: ms[i] = Mesh(*load(i))
    res = {'punkty': {}, 'kosci': {}, 'strefy': {}, 'nerwy': {}}
    r3 = lambda v: [round(float(x), 1) for x in v]
    for side, sx in (('R', 1), ('L', -1)):
        fl = np.array([sx, 1, 1.])
        for i, (m, p, d) in POINTS.items():
            mesh = ms[f'{m}.{side}'] if f'{m}.{side}' in ms else ms[m]; d = np.array(d, float) * fl; d /= np.linalg.norm(d); p = np.array(p, float) * fl
            t, l, n = mesh.hits(p - d * 140, d); how = 'promień'
            if len(t): q = l[0]
            else:
                q = mesh.near(p); how = 'najbliższy'; t, l, _ = mesh.hits(q - d * 140, d); q = l[0] if len(l) else q
            s = body.out(q, d)
            if s is None: bad.append((i, side, 'brak skóry')); continue
            depth = float((q - s) @ d); over = []
            for k, o in ms.items():
                h, _, _ = o.hits(s - d * .5, d)
                if len(h) and h[0] < depth - .3 and k != f'{m}.{side}' and k != m: over.append((round(float(h[0]), 1), k))
            over.sort(); res['punkty'][f'{i}.{side}'] = dict(m=f'{m}.{side}' if f'{m}.{side}' in ms else m, s=r3(s), q=r3(q), d=[round(float(x), 3) for x in d], g=round(depth, 1), nad=[k for _, k in over])
            if side == 'R': print(f'{i:26s}{how:11s} głębokość {depth:5.1f}  nad: {", ".join(k for _, k in over)}', '' if np.linalg.norm(q - p) < 60 else 'DALEKO %d' % np.linalg.norm(q - p))
        for i, (p, d) in landmarks().items():
            p, d = p * fl, np.array(d, float) * fl; s = body.out(p, d); res['kosci'][f'{i}.{side}'] = dict(s=r3(s if s is not None else p), d=[round(float(x), 3) for x in d / np.linalg.norm(d)])
        for i, (c, r) in ZONES.items(): res['strefy'][f'{i}.{side}'] = dict(c=r3(np.array(c) * fl), r=r)
        for i, (r, pts, kind) in nerves().items(): res['nerwy'][f'{i}.{side}'] = dict(r=r, k=kind, p=[r3(np.array(q) * fl) for q in pts])
    json.dump(res, open(OUT + '/../punkty.json', 'w')); print('błędy', bad)
if __name__ == '__main__': main()
