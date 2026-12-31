#!/usr/bin/env python3
"""
Complete sub-0.1-inch extraction of:
1. Sheet A2 Basement walls, openings, doors, windows, stairs, platforms, posts, AC units
2. Sheet A1 Front/Rear/Right/Left Elevation vertical datums & basement window/door heights
3. Sheet A1 Site Plan exact lot, setbacks, driveways, sidewalks, adjacent dwellings, spot elevations
"""
import math
from collections import defaultdict
from extract_vectors import load_stream, parse_segments

A2_X0 = 298.560
A2_Y0 = 302.640
S = 18.0  # 1/4"=1'-0" -> 18 pt/ft


def ft_in(v):
    s = "-" if v < 0 else ""
    a = abs(v)
    f = int(a + 1e-6)
    i = (a - f) * 12.0
    if i >= 11.97:
        f += 1
        i = 0.0
    return f"{s}{f}'-{i:04.1f}\""


def analyze_a2_full():
    segs = parse_segments(load_stream(2))
    # Merge collinear touching/overlapping segments per (coord, lw)
    v_raw = defaultdict(list)  # (round(x,3), lw) -> [(z1,z2)]
    h_raw = defaultdict(list)  # (round(z,3), lw) -> [(x1,x2)]

    for x1, y1, x2, y2, lw, rgb in segs:
        X1, Z1 = (x1 - A2_X0) / S, -(y1 - A2_Y0) / S
        X2, Z2 = (x2 - A2_X0) / S, -(y2 - A2_Y0) / S
        if not (-4 <= X1 <= 40 and -4 <= X2 <= 40 and -66 <= Z1 <= 5 and -66 <= Z2 <= 5):
            continue
        if lw < 6.0:
            continue
        dx, dy = abs(X2 - X1), abs(Z2 - Z1)
        if dy < 0.005 and dx >= 0.15:
            h_raw[(round(Z1, 3), lw)].append((min(X1, X2), max(X1, X2)))
        elif dx < 0.005 and dy >= 0.15:
            v_raw[(round(X1, 3), lw)].append((min(Z1, Z2), max(Z1, Z2)))

    def merge_spans(spans, gap=0.02):
        spans = sorted(spans)
        out = []
        for a, b in spans:
            if out and a <= out[-1][1] + gap:
                out[-1] = (out[-1][0], max(out[-1][1], b))
            else:
                out.append((a, b))
        return out

    print("================ A2 WALLS: VERTICAL (X) ================")
    v_by_x = defaultdict(list)
    for (x, lw), sp in v_raw.items():
        for a, b in merge_spans(sp):
            if b - a >= 0.45:
                v_by_x[x].append((a, b, lw))
    for x in sorted(v_by_x):
        if x < -0.5 or x > 36.5:
            continue
        # filter out dashed overhang lines (many ~0.83ft segments)
        items = v_by_x[x]
        if len(items) > 10 and all(0.75 <= (b - a) <= 0.90 for a, b, _ in items):
            continue
        s_str = ", ".join(f"[{a:.3f}..{b:.3f}]({b-a:.2f}',w{w:.0f})" for a, b, w in sorted(items))
        print(f"X={x:7.3f} ({ft_in(x):>8}): {s_str}")

    print("\n================ A2 WALLS: HORIZONTAL (Z) ================")
    h_by_z = defaultdict(list)
    for (z, lw), sp in h_raw.items():
        for a, b in merge_spans(sp):
            if b - a >= 0.45:
                h_by_z[z].append((a, b, lw))
    for z in sorted(h_by_z):
        if z < -65 or z > 2.5:
            continue
        items = h_by_z[z]
        if len(items) > 8 and all(0.75 <= (b - a) <= 0.90 for a, b, _ in items):
            continue
        s_str = ", ".join(f"[{a:.3f}..{b:.3f}]({b-a:.2f}',w{w:.0f})" for a, b, w in sorted(items))
        print(f"Z={z:7.3f} ({ft_in(z):>8}): {s_str}")


def analyze_a1_elevations_exact():
    """Extract exact vertical datum lines (FLOOR/CLG/GARAGE/ROOF/WINDOWS) from A1 Front, Rear, Right Elevations."""
    segs = parse_segments(load_stream(1))

    # Front Elevation: find vertical walls (left & right corners of 36' building) to confirm scale & base
    # Front elevation is in x=[80, 740], y=[1120, 1715]
    print("\n================ A1 FRONT ELEVATION DATUMS (3/16\"=1', 13.5 pt/ft) ================")
    # Find ALL horizontal lines (including short floor-tag lines on the right of Front Elevation x=[600,760])
    def dump_elev(name, xlo, xhi, ylo, yhi, sc):
        by_y = defaultdict(list)
        for x1, y1, x2, y2, lw, rgb in segs:
            if xlo <= x1 <= xhi and xlo <= x2 <= xhi and ylo <= y1 <= yhi and ylo <= y2 <= yhi:
                if abs(y2 - y1) < 0.05 and abs(x2 - x1) >= 25:
                    by_y[round(y1, 1)].append((min(x1, x2), max(x1, x2), abs(x2 - x1), lw))
        # Find main long horizontal lines (building width is 36*13.5=486pt, or 55*13.5=742.5pt)
        print(f"\n--- {name} ---")
        # Collect distinct y levels where total span or max seg >= 90 pt, excluding brick hatch (spacing ~4.2pt)
        ys = sorted(by_y.keys())
        # Filter out brick hatch (uniform spacing ~4.2pt with lw<=5 and x span ~364 or ~486)
        # Keep lines with lw >= 6 OR maxL >= 450 OR floor datum lines extending outside building
        candidates = []
        for y in ys:
            mx = max(t[2] for t in by_y[y])
            max_lw = max(t[3] for t in by_y[y])
            xmin = min(t[0] for t in by_y[y])
            xmax = max(t[1] for t in by_y[y])
            if max_lw >= 6.0 or (xmax - xmin) > 480:
                candidates.append((y, xmin, xmax, mx, max_lw, len(by_y[y])))
        for y, xmin, xmax, mx, mlw, cnt in candidates:
            print(f"  y={y:7.1f} pt | x=[{xmin:6.1f},{xmax:6.1f}] span={xmax-xmin:5.1f} maxSeg={mx:5.1f} lw={mlw} n={cnt}")

    dump_elev("FRONT ELEV", 40, 770, 1100, 1720, 13.5)
    dump_elev("REAR ELEV", 820, 1620, 1100, 1720, 13.5)
    dump_elev("RIGHT ELEV", 40, 1140, 480, 1070, 13.5)


def analyze_a1_site_plan():
    """Extract Site Plan lot rectangle & adjacent dwellings from Sheet A1 (scale 1\"=10'-0\" -> 7.2 pt/ft)."""
    segs = parse_segments(load_stream(1))
    print("\n================ A1 SITE PLAN (1\"=10'-0\" -> 7.2 pt/ft) ================")
    # Site plan is x in [1800, 2580], y in [420, 1700]
    vs, hs = [], []
    for x1, y1, x2, y2, lw, rgb in segs:
        if 1850 <= x1 <= 2550 and 1850 <= x2 <= 2550 and 450 <= y1 <= 1650 and 450 <= y2 <= 1650:
            dx, dy = abs(x2 - x1), abs(y2 - y1)
            if dx < 0.05 and dy > 100:
                vs.append((round(x1, 2), round(min(y1, y2), 2), round(max(y1, y2), 2), round(dy, 2), lw))
            elif dy < 0.05 and dx > 100:
                hs.append((round(y1, 2), round(min(x1, x2), 2), round(max(x1, x2), 2), round(dx, 2), lw))
    print("Major V lines (7.2 pt/ft => 100ft=720pt, 55ft=396pt):")
    for v in sorted(vs, key=lambda t: -t[3])[:25]:
        print(f"  x={v[0]:7.2f} y=[{v[1]:7.2f},{v[2]:7.2f}] L={v[3]:6.2f}pt ({v[3]/7.2:6.2f}ft) lw={v[4]}")
    print("Major H lines (7.2 pt/ft => 50ft=360pt, 36ft=259.2pt):")
    for h in sorted(hs, key=lambda t: -t[3])[:25]:
        print(f"  y={h[0]:7.2f} x=[{h[1]:7.2f},{h[2]:7.2f}] L={h[3]:6.2f}pt ({h[3]/7.2:6.2f}ft) lw={h[4]}")


if __name__ == "__main__":
    analyze_a2_full()
    analyze_a1_elevations_exact()
    analyze_a1_site_plan()
