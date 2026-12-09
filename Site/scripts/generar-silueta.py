# The atlas's Medidas drawing (src/components/atlas/Silhouette.tsx): a generic Ambystoma in dorsal view, drawn from a width profile and a centreline (own vector, no photograph traced).
# Anchors kept from the old drawing so the measurement lines still fit: snout x=20, vent x=370, tail tip x=580, axis y=110, head width 81–139 at x≈76.
import json, math, sys

def w(x):
    # half-width of the body along its length
    if x <= 78:   # broad, rounded head: a superellipse from the snout (20) to the widest point (78), half-width 29
        t = (78 - x) / 58; return 29 * max(0.0, 1 - t ** 2.6) ** (1 / 2.6)
    if x <= 104:  # neck, clearly narrower than the head
        t = (x - 78) / 26; return 29 - 8 * (0.5 - 0.5 * math.cos(math.pi * t))
    if x <= 150:  # shoulders
        t = (x - 104) / 46; return 21 + 5 * (0.5 - 0.5 * math.cos(math.pi * t))
    if x <= 330:  # trunk
        t = (x - 150) / 180; return 26 + 2.5 * math.sin(math.pi * t)
    if x <= 372:  # hips to the vent
        t = (x - 330) / 42; return 26 - 10 * (0.5 - 0.5 * math.cos(math.pi * t))
    t = (x - 372) / 208; return 16 * (1 - t) ** 1.25  # tail, tapering to a point

def yc(x):
    # the centreline: straight to the hips, then a slight bow in the tail
    if x <= 372: return 110.0
    t = (x - 372) / 208; return 110 + 9 * math.sin(math.pi * t) * (1 - 0.35 * t)

def catmull(pts, cerrar=False):
    # a smooth path through the points (Catmull-Rom → cubic Bézier)
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    n = len(pts)
    for i in range(n - 1):
        p0 = pts[i - 1] if i > 0 else pts[i]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[i + 2] if i + 2 < n else pts[i + 1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6); c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d + ("Z" if cerrar else "")

xs = [20, 21, 23, 26, 30, 35, 41, 48, 56, 66, 78, 90, 104, 120, 150, 190, 240, 290, 330, 350, 372, 400, 440, 480, 520, 550, 570, 580]
arriba = [(x, yc(x) - w(x)) for x in xs]
abajo = [(x, yc(x) + w(x)) for x in reversed(xs)]
cuerpo = catmull(arriba + abajo[1:], cerrar=True)

# limbs as centrelines (shoulder → elbow → wrist; hip → knee → ankle), in a walking pose: the upper fore and lower hind reach forward,
# the other two trail; each drawn as a tube (outline stroke under a panel-coloured stroke) under the body
def rot(v, a):
    c, s = math.cos(a), math.sin(a); return (v[0] * c - v[1] * s, v[0] * s + v[1] * c)
def dedos(base, direc, n, largo, abanico):
    n0 = math.hypot(*direc); u = (direc[0] / n0, direc[1] / n0); out = []
    for k in range(n):
        a = (k - (n - 1) / 2) * abanico; v = rot(u, a); l = largo * (0.8 if k in (0, n - 1) else 1.0)
        out.append(f"M{base[0]:.1f} {base[1]:.1f}L{base[0] + v[0] * l:.1f} {base[1] + v[1] * l:.1f}")
    return "".join(out)

segmentos, palmas, manos = [], [], []
def pata(hombro, codo, muneca, n_dedos, largo=8.5, abanico=0.5):
    segmentos.append((f"M{hombro[0]:.1f} {hombro[1]:.1f}L{codo[0]:.1f} {codo[1]:.1f}", 12.5))
    segmentos.append((f"M{codo[0]:.1f} {codo[1]:.1f}L{muneca[0]:.1f} {muneca[1]:.1f}", 9.5))
    palmas.append(muneca)
    d = (muneca[0] - codo[0], muneca[1] - codo[1]); n0 = math.hypot(*d); u = (d[0] / n0, d[1] / n0); out = ""
    for k in range(n_dedos):
        v = rot(u, (k - (n_dedos - 1) / 2) * abanico); l = largo * (0.75 if k in (0, n_dedos - 1) else 1.0)
        x0, y0 = muneca[0] + v[0] * 5.5, muneca[1] + v[1] * 5.5
        out += f"M{x0:.1f} {y0:.1f}L{x0 + v[0] * l:.1f} {y0 + v[1] * l:.1f}"
    manos.append(out)
# forelimbs (four fingers): upper reaches forward, lower trails; hindlimbs (five toes): upper trails, lower reaches forward
pata((150, 92), (148, 66), (132, 54), 4)
pata((146, 128), (158, 152), (170, 164), 4)
pata((334, 92), (350, 70), (370, 64), 5, 9, 0.42)
pata((338, 128), (328, 152), (312, 166), 5, 9, 0.42)

ojos = [(54, 110 - 19.5), (54, 110 + 19.5)]
narinas = [(27, 110 - 6.5), (27, 110 + 6.5)]
# costal grooves: short ticks in from each flank between the limbs
json.dump({"cuerpo": cuerpo, "segmentos": segmentos, "palmas": palmas, "manos": manos, "ojos": ojos, "narinas": narinas}, open(sys.argv[1], "w"), indent=1)
print("escrito", sys.argv[1])
