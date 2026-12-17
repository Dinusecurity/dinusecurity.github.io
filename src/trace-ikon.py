"""Trace ikon dari PNG jadi SVG. Pakai: python trace-ikon.py <gambar.png> <folder>"""
import sys, pathlib
import cv2, numpy as np

SRC, OUT = sys.argv[1], pathlib.Path(sys.argv[2])
UP = 4
NAVY, YELLOW = "#053F91", "#FCBD3B"
ICONS = [("learn", 0, 560), ("research", 560, 1130), ("secure", 1130, 1672)]
Y_MAX = 612

im = cv2.imread(SRC).astype(np.float32)
b, g, r = im[:, :, 0], im[:, :, 1], im[:, :, 2]
val = b - r
yel = r - b

def fit_cubic(pts, tol):
    """Fit cubic Bezier (Schneider)."""
    out = []
    def chord_param(p):
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        return d / d[-1] if d[-1] > 0 else d
    def bez(c, t):
        t = t[:, None]
        return ((1-t)**3)*c[0] + 3*((1-t)**2)*t*c[1] + 3*(1-t)*t*t*c[2] + t**3*c[3]
    def gen(p, u, t1, t2):
        A1 = (3*u*(1-u)**2)[:, None]*t1
        A2 = (3*u*u*(1-u))[:, None]*t2
        C = np.array([[np.sum(A1*A1), np.sum(A1*A2)], [np.sum(A1*A2), np.sum(A2*A2)]])
        base = bez(np.array([p[0], p[0], p[-1], p[-1]]), u)
        X = np.array([np.sum(A1*(p-base)), np.sum(A2*(p-base))])
        det = C[0, 0]*C[1, 1]-C[0, 1]*C[1, 0]
        seg = np.linalg.norm(p[-1]-p[0])
        if abs(det) < 1e-9:
            a1 = a2 = seg/3
        else:
            a1 = (X[0]*C[1, 1]-X[1]*C[0, 1])/det
            a2 = (C[0, 0]*X[1]-C[1, 0]*X[0])/det
        if a1 < seg*1e-3 or a2 < seg*1e-3:
            a1 = a2 = seg/3
        return np.array([p[0], p[0]+a1*t1, p[-1]+a2*t2, p[-1]])
    def newton(c, p, u):
        d1 = 3*np.array([c[1]-c[0], c[2]-c[1], c[3]-c[2]])
        d2 = 2*np.array([d1[1]-d1[0], d1[2]-d1[1]])
        q = bez(c, u)
        t = u[:, None]
        q1 = ((1-t)**2)*d1[0] + 2*(1-t)*t*d1[1] + t*t*d1[2]
        q2 = (1-t)*d2[0] + t*d2[1]
        num = np.sum((q-p)*q1, axis=1)
        den = np.sum(q1*q1, axis=1)+np.sum((q-p)*q2, axis=1)
        den[den == 0] = 1
        return np.clip(u - num/den, 0, 1)
    def unit(v):
        nv = np.linalg.norm(v)
        return v/nv if nv else v
    def rec(p, t1, t2):
        if len(p) <= 3:
            seg = np.linalg.norm(p[-1]-p[0])/3
            out.append(np.array([p[0], p[0]+seg*t1, p[-1]+seg*t2, p[-1]]))
            return
        u = chord_param(p)
        c = gen(p, u, t1, t2)
        for _ in range(6):
            err = np.linalg.norm(bez(c, u)-p, axis=1)
            if err.max() <= tol:
                break
            u = newton(c, p, u)
            c = gen(p, u, t1, t2)
        err = np.linalg.norm(bez(c, u)-p, axis=1)
        if err.max() <= tol:
            out.append(c); return
        k = int(np.argmax(err[1:-1]))+1
        tc = unit(p[k-1]-p[k+1])
        rec(p[:k+1], t1, tc)
        rec(p[k:], -tc, t2)
    t1 = unit(pts[min(3, len(pts)-1)]-pts[0])
    t2 = unit(pts[max(-4, -len(pts))]-pts[-1])
    rec(pts, t1, t2)
    return out

def straight(p, tol):
    a, z = p[0], p[-1]
    d = z-a; L = np.linalg.norm(d)
    if L < 1e-6: return True
    nrm = np.array([-d[1], d[0]])/L
    return np.abs((p-a)@nrm).max() <= tol

def contour_path(c, tol=0.6, ang_deg=32, win=7):
    p = c[:, 0, :].astype(np.float64)/UP
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([p, p[:1]]), axis=0), axis=1))]
    L = d[-1]; m = max(int(L), 12)
    s = np.linspace(0, L, m, endpoint=False)
    pc = np.vstack([p, p[:1]])
    p = np.c_[np.interp(s, d, pc[:, 0]), np.interp(s, d, pc[:, 1])]
    N = len(p)
    k = np.array([1, 4, 6, 4, 1], float); k /= k.sum()
    ps = np.c_[[np.convolve(np.r_[p[-2:, i], p[:, i], p[:2, i]], k, 'valid') for i in range(2)]].T
    ang = np.zeros(N)
    for i in range(N):
        v1 = p[i]-p[(i-win) % N]; v2 = p[(i+win) % N]-p[i]
        a = np.degrees(np.arctan2(v1[0]*v2[1]-v1[1]*v2[0], v1@v2))
        ang[i] = abs(a)
    if N < 70: ang[:] = 0
    corners = [i for i in range(N) if ang[i] > ang_deg and ang[i] == max(ang[(i+j) % N] for j in range(-win, win+1))]
    cc = []
    for i in corners:
        if not cc or i-cc[-1] > win: cc.append(i)
    if len(cc) > 1 and (cc[0]+N-cc[-1]) <= win: cc.pop()
    pts = ps.copy()
    for i in cc: pts[i] = p[i]
    if len(cc) < 2:
        base = cc[0] if cc else 0
        cc = sorted({(base + k*N//4) % N for k in range(4)})
    segs = []
    for j, i0 in enumerate(cc):
        i1 = cc[(j+1) % len(cc)]
        cnt = ((i1-i0) % N) or N
        idx = [(i0+t) % N for t in range(cnt+1)]
        seg = pts[idx]
        segs.append(seg)
    def f(v): return f"{v:.1f}".rstrip('0').rstrip('.')
    dstr = f"M{f(segs[0][0][0])} {f(segs[0][0][1])}"
    for seg in segs:
        if straight(seg, 1.0):
            dstr += f"L{f(seg[-1][0])} {f(seg[-1][1])}"
        else:
            for cb in fit_cubic(seg, tol):
                dstr += "C" + " ".join(f"{f(q[0])} {f(q[1])}" for q in cb[1:])
    return dstr + "Z", len(cc)


def f(v): return f"{v:.1f}".rstrip('0').rstrip('.')

for name, xa, xb in ICONS:
    sub = val[:Y_MAX, xa:xb]; suby = yel[:Y_MAX, xa:xb]
    ys, xs = np.where((sub > 70) | (suby > 70))
    pad = 14
    x0, y0, x1, y1 = xs.min()-pad, ys.min()-pad, xs.max()+pad, ys.max()+pad
    sub = sub[y0:y1, x0:x1]; suby = suby[y0:y1, x0:x1]
    H, W = sub.shape
    big = cv2.GaussianBlur(cv2.resize(sub, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC), (0, 0), UP*0.6)
    bm = (big > 60).astype(np.uint8)
    cs, hier = cv2.findContours(bm, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    hier = hier[0]
    paths = []
    for i, c in enumerate(cs):
        if hier[i][3] != -1 or cv2.contourArea(c) < 30*UP*UP: continue
        parts = [contour_path(c.astype(np.float64) + 0.5)[0]]
        j = hier[i][2]
        while j != -1:
            if cv2.contourArea(cs[j]) >= 14*UP*UP:
                parts.append(contour_path(cs[j].astype(np.float64) + 0.5)[0])
            j = hier[j][0]
        paths.append(" ".join(parts))
    ym = (cv2.GaussianBlur(suby, (0, 0), 1) > 90).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(ym)
    dots = []
    for k in range(1, n):
        if st[k][4] < 200: continue
        rad = (st[k][2] + st[k][3]) / 4
        dots.append((cen[k][0] + 0.5, cen[k][1] + 0.5, rad))
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{name}">\n'
    svg += f'<g fill="{NAVY}" fill-rule="evenodd">' + "".join(f'<path d="{d}"/>' for d in paths) + '</g>\n'
    svg += "".join(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rr)}" fill="{YELLOW}"/>' for x, y, rr in dots) + '\n</svg>\n'
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8", newline="\n")
    print(name, f"{W}x{H}", "path", len(paths), "titik kuning", [(round(x), round(y), round(rr, 1)) for x, y, rr in dots], "ukuran", len(svg))
