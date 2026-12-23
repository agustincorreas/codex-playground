# Luz de ambiente de la casa de la torre: trazado de rayos (Embree) sobre una grilla de 30 cm.
# Uso: python3 tools/luz_casa.py geometria.json [caminos]   (geometria.json = {base, o:{material:[x,y,z…]}} en coordenadas de la escena)
# Cada punto guarda la luz media, su dirección dominante y su color, con cielo abierto = 1. Salida: assets/luz/torre{.json,_a.png,_b.png}
import sys, os, json, numpy as np, multiprocessing as mp
from PIL import Image
from scipy import ndimage as nd
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
G = json.load(open(sys.argv[1])); N = int(sys.argv[2]) if len(sys.argv) > 2 else 512; P = .3; base = G['base']
ALB = dict(int_blanco=(.80,.77,.70), blanco=(.72,.69,.63), int_madera=(.21,.09,.035), int_terracota=(.28,.075,.035), terracota=(.28,.075,.035), int_techo=(.25,.085,.03), viga=(.10,.035,.015), lino=(.72,.68,.6), sabana=(.75,.74,.7), cortina=(.78,.76,.70), int_azulejo=(.76,.72,.64), int_verde=(.13,.2,.15), int_mesa=(.27,.11,.04), int_rustica=(.18,.09,.04), int_mesada=(.43,.18,.06), mueble_blanco=(.72,.72,.68), alfombra=(.4,.33,.24), patio=(.25,.12,.08), teja=(.33,.12,.07), pantalla=(.7,.55,.3), loza=(.8,.78,.72), int_ladrillo=(.35,.16,.1), espejo=(.8,.8,.8))
T, C = [], []
for k, v in G['o'].items():
    if k in ('vidrio_t', 'bombita', 'red', 'tejido', 'alambre_l'): continue
    t = np.array(v, np.float32).reshape(-1, 3, 3); T.append(t); C.append(np.tile(np.array(ALB.get(k, (.12, .10, .08)), np.float32), (len(t), 1)))
s = 90; g0 = base - .02; T.append(np.array([[[317-s,g0,45-s],[317-s,g0,45+s],[317+s,g0,45+s]],[[317-s,g0,45-s],[317+s,g0,45+s],[317+s,g0,45-s]]], np.float32)); C.append(np.tile(np.array([(.10,.14,.045)], np.float32), (2, 1)))
T = np.concatenate(T); C = np.concatenate(C); E1, E2 = T[:,1]-T[:,0], T[:,2]-T[:,0]; NT = np.cross(E1, E2); NT /= np.linalg.norm(NT, axis=1, keepdims=True) + 1e-9
v0 = np.array([317 - 20, base - .1, 45 - 13.2]); n = np.array([131, 24, 94]); X, Y, Z = [v0[i] + (np.arange(n[i]) + .5) * P for i in range(3)]
# sol: arco del día (norte = -z), pesado como un día claro; relativo a un cielo de radiancia 1
SOL = [np.array([np.cos(e)*np.sin(a), np.sin(e), -np.cos(e)*np.cos(a)]) for e, a in [(np.radians(e), np.radians(a)) for e, a in ((25, 70), (45, 45), (58, 0), (45, -45), (25, -70))]]; IS = 5.
def cielo(d): return np.array([.93,.98,1.06]) * np.where(d[:,1:2] > .16, 1., np.where(d[:,1:2] > 0, .35, .15)) # la arboleda tapa el horizonte
def trazar(arg):
    pts, sd = arg; sc = rs.EmbreeScene(); TriangleMesh(sc, T); r = np.random.default_rng(sd); m = len(pts); a, b = np.zeros((m, 3)), np.zeros((m, 3)); seco = np.zeros(m); B = 32
    for _ in range(N // B):
        o = np.repeat(pts, B, 0).astype(np.float32); q = len(o); u, f = r.random(q) * 2 - 1, r.random(q) * 6.2832; w = np.sqrt(1 - u*u); d = np.stack([w*np.cos(f), u, w*np.sin(f)], 1).astype(np.float32); d0 = d.copy(); L = np.zeros((q, 3)); t = np.ones((q, 3)); id_ = np.arange(q)
        for rb in range(7):
            h = sc.run(o, d, output=True); pr = h['primID']; no = pr < 0; L[id_[no]] += t[no] * cielo(d[no]); k = ~no; id_, pr, D, t = id_[k], pr[k], d[k], t[k]
            if not len(id_): break
            H = o[k] + D * h['tfar'][k][:, None]; nn = NT[pr]; at = (nn * D).sum(1) > 0
            nn = np.where(at[:, None], -nn, nn); t = t * C[pr]; H = H + nn * .004
            S = SOL[r.integers(5)].astype(np.float32); co = (nn * S).sum(1); z = co > 0
            if z.any(): L[id_[z]] += t[z] * (IS * co[z] * (sc.run(H[z].astype(np.float32), np.tile(S, (z.sum(), 1)), output=False) < 0))[:, None]
            if rb > 1: # ruleta rusa
                p = np.clip(t.max(1), .05, .95); v = r.random(len(p)) < p; id_, H, nn, t = id_[v], H[v], nn[v], t[v] / p[v, None]
                if not len(id_): break
            u, f = r.random(len(id_)) * 2 - 1, r.random(len(id_)) * 6.2832; w = np.sqrt(1 - u*u); d = nn + np.stack([w*np.cos(f), u, w*np.sin(f)], 1) * .999; d = (d / np.linalg.norm(d, axis=1, keepdims=True)).astype(np.float32); o = H.astype(np.float32)
        L = np.minimum(L, 12); Lr = L.reshape(m, B, 3); a += Lr.sum(1); lu = Lr @ np.array([.25, .6, .15]); b += 3 * np.einsum('ij,ijk->ik', lu, d0.reshape(m, B, 3))
    return a / N, b / N
def valido(pts): # descarta puntos metidos en muros: hay una superficie a menos de 9 cm en direcciones opuestas
    sc = rs.EmbreeScene(); TriangleMesh(sc, T); ok = np.ones(len(pts), bool); p = pts.astype(np.float32)
    for v in np.array([[1,0,0],[0,0,1],[.707,0,.707],[.707,0,-.707]], np.float32):
        t = [sc.run(p, np.tile(v * q, (len(p), 1)), output=True)['tfar'] for q in (1, -1)]; ok &= ~((t[0] + t[1]) < .30)
    return ok & (p[:, 1] > base + .02)
q = .5 ** .5; LQ = 6.5 * q; mas = lambda p, u, t: (p[0] + u[0]*t, p[1] + u[1]*t); W_, E_, SO, SE = (-q, q), (q, q), (-q, -q), (q, -q); A_, B_, C_, D_ = (-6, -4.5), (8, -4.5), (8, 2), (-6, 2)
Q_, P_ = mas(A_, W_, LQ), mas(B_, E_, LQ); D2, Q2, C2, P2 = mas(D_, W_, 8), mas(Q_, W_, 8), mas(C_, E_, 6.4), mas(P_, E_, 6.4)
BAJA = [A_, B_, mas(B_, SE, 6.2), mas(P_, SE, 6.2), P_, P2, C2, C_, D_, D2, Q2, Q_, mas(Q_, SO, 5.5), mas(A_, SO, 5.5)]
def dentro(x, y, P):
    k = np.zeros(len(x), bool)
    for i in range(len(P)):
        (a, b), (c, d) = P[i], P[i-1]
        if b != d: k ^= ((b > y) != (d > y)) & (x < (c - a) * (y - b) / (d - b) + a)
    return k
def interior(p): # bajo techo y dentro del contorno
    x, y, z = p[:,0] - 317, 45 - p[:,2], p[:,1] - base - .16; sc = rs.EmbreeScene(); TriangleMesh(sc, T); f = p.astype(np.float32); t = sc.run(f, np.tile(np.array([[0,1,0]], np.float32), (len(p), 1)), output=True)
    return (z > 0) & (t['primID'] >= 0) & (((z < 2.9) & dentro(x, y, BAJA)) | ((z < 6.8) & dentro(x, y, [B_, P2, C2, C_])) | ((z < 4.5) & dentro(x, y, [A_, B_, C_, D_])))
if __name__ == '__main__':
    zz, yy, xx = np.meshgrid(Z, Y, X, indexing='ij'); pts = np.stack([xx, yy, zz], -1).reshape(-1, 3); ok = valido(pts); print(len(pts), 'puntos', ok.sum(), 'libres', flush=True)
    I = np.flatnonzero(ok); tr = np.array_split(I, 64); a = np.zeros((len(pts), 3)); b = np.zeros((len(pts), 3))
    with mp.Pool(4) as pool:
        for j, (x, y) in zip(tr, pool.imap(trazar, [(pts[j], i) for i, j in enumerate(tr)])): a[j], b[j] = x, y
    sh = (n[2], n[1], n[0]); A = np.concatenate([a, b], 1).reshape(*sh, 6); ad = interior(pts).reshape(sh); ok3 = ok.reshape(sh); mit = []
    for k in (ok3 & ~ad, ok3 & ad):
      W = k.astype(float); S = np.stack([nd.gaussian_filter(A[..., i] * W, .55) for i in range(6)], -1) / np.maximum(nd.gaussian_filter(W, .55), 1e-6)[..., None]; S[~k] = 0
      i = nd.distance_transform_edt(~k, return_distances=False, return_indices=True); mit.append(S[tuple(i)])
    S = np.concatenate(mit)
    lu = np.maximum(S[..., :3] @ np.array([.25, .6, .15]), 1e-5); q8 = lambda v: (np.clip(v, 0, 1) * 255 + .5).astype(np.uint8)
    pa = np.stack([q8(np.sqrt(lu / 1.5)), q8(S[..., 0] / np.maximum(S[..., 1], 1e-5) / 2), q8(S[..., 2] / np.maximum(S[..., 1], 1e-5) / 2)], -1); pb = q8(S[..., 3:] / lu[..., None] / 3 * .5 + .5)
    D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'luz'); os.makedirs(D, exist_ok=True)
    for t, v in (('a', pa), ('b', pb)): Image.fromarray(v.reshape(-1, n[0], 3)).save(f'{D}/torre_{t}.png', optimize=True)
    json.dump(dict(n=n.tolist(), v0=v0.round(3).tolist(), v1=(n * P).round(3).tolist()), open(f'{D}/torre.json', 'w'))
    for nom, x, y in (('living', -1.5, -.9), ('hall', 4.7, -1.5), ('comedor', -8.4, 2.3), ('cocina', -12, 6), ('galeria', 1, 3.5), ('patio', 2, -9)): j = [int((317 + x - v0[0]) / P), int((1.4) / P), int((45 - y - v0[2]) / P)]; print(nom, lu[j[2] + (n[2] if nom not in ('galeria', 'patio') else 0), j[1], j[0]].round(3), ad[j[2], j[1], j[0]])
