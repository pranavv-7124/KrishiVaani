"""Halves the second collections (T == 5): one half joins training as T == 6. Near copies stay on the same side."""
import numpy as np, cv2
X = np.load('/tmp/X2.npy', mmap_mode='r'); l = dict(np.load('/tmp/L2.npz')); I = np.where(l['T'] == 5)[0]
small = lambda im: cv2.resize(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY), (16, 16), interpolation=cv2.INTER_AREA).astype(np.float32)
def unit(g): v = (g - g.mean()).ravel(); return v / (np.linalg.norm(v) + 1e-6)
G = [small(np.array(X[i])) for i in I]; A = np.stack([unit(g) for g in G]); S = np.zeros((len(I), len(I)))
for k in range(4):
    for flip in (0, 1): S = np.maximum(S, A @ np.stack([unit(np.rot90(g[:, ::-1] if flip else g, k)) for g in G]).T)
p = list(range(len(I)))
def find(a):
    while p[a] != a: a = p[a]
    return a
for a, b in zip(*np.where(S > .93)):
    if a < b: p[find(a)] = find(b)
r = np.array([find(i) for i in range(len(I))]); T = l['T'].copy(); rng = np.random.RandomState(3); Y = l['Y'][I]
for y in np.unique(Y):
    groups = [g for g in np.unique(r) if Y[g] == y]; rng.shuffle(groups); need = (Y == y).sum() / 2; c = 0
    for g in groups:
        if c >= need: break
        T[I[r == g]] = 6; c += (r == g).sum()
np.savez('/tmp/L3.npz', **{**l, 'T': T}); print('training half', (T == 6).sum(), 'test half', (T == 5).sum())
