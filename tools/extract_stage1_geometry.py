#!/usr/bin/env python3
"""
Extract exact architectural wall, door, window, stair, and site coordinates
from Sheet A2 (Basement), Sheet A6 (Basement Electrical), and Sheet A1 (Elevations & Site).
"""
import math
import json
from collections import defaultdict
from extract_vectors import load_stream, parse_segments

# Sheet A2 Basement Plan exact origin & scale (1/4" = 1'-0" -> 18.0 pt/ft)
A2_X0 = 298.560  # Front-left exterior brick face (X = 0.000 ft)
A2_Y0 = 302.640  # Front exterior brick face (Z = 0.000 ft)
SCALE = 18.0     # pt per foot (1.5 pt per inch)


def fmt_ft(ft: float) -> str:
    sign = "-" if ft < 0 else ""
    a = abs(ft)
    whole = int(math.floor(a + 1e-6))
    inches = (a - whole) * 12.0
    if inches >= 11.95:
        whole += 1
        inches = 0.0
    return f"{sign}{whole}'-{inches:04.1f}\""


def cluster_vals(vals, tol=0.04):
    """Cluster nearby coordinate values (in feet) within tol."""
    if not vals:
        return []
    s = sorted(vals)
    clusters = [[s[0]]]
    for v in s[1:]:
        if v - clusters[-1][-1] <= tol:
            clusters[-1].append(v)
        else:
            clusters.append([v])
    return [sum(c) / len(c) for c in clusters]


def dump_basement_vectors():
    s2 = load_stream(2)
    segs = parse_segments(s2)

    # Filter to building + front entry + rear platforms/decks region
    # X in [-4, 40] ft, Z in [-68, +5] ft
    v_walls = []
    h_walls = []
    diag_segs = []

    for x1, y1, x2, y2, lw, rgb in segs:
        X1 = (x1 - A2_X0) / SCALE
        Z1 = -(y1 - A2_Y0) / SCALE
        X2 = (x2 - A2_X0) / SCALE
        Z2 = -(y2 - A2_Y0) / SCALE
        if not (-5 <= X1 <= 41 and -5 <= X2 <= 41 and -70 <= Z1 <= 6 and -70 <= Z2 <= 6):
            continue
        # Only wall/architectural line weights (ignore thin dim/hatch lw<=3 or dim lw==5? Wait: keep lw>=4 to inspect)
        dx = abs(X2 - X1)
        dy = abs(Z2 - Z1)
        L = math.hypot(dx, dy)
        if L < 0.25:  # skip tiny hatch/text strokes < 3"
            continue
        if dy < 0.005 and dx >= 0.3:
            h_walls.append((Z1, min(X1, X2), max(X1, X2), dx, lw))
        elif dx < 0.005 and dy >= 0.3:
            v_walls.append((X1, min(Z1, Z2), max(Z1, Z2), dy, lw))
        elif lw >= 6.0 and L >= 1.5:
            diag_segs.append((X1, Z1, X2, Z2, L, lw))

    # Group by line weight to understand AutoCAD layer conventions
    lw_counts = defaultdict(int)
    for item in v_walls + h_walls:
        lw_counts[item[4]] += 1
    print("A2 Lineweight distribution (L>=0.3ft):", dict(sorted(lw_counts.items())))

    # Print all architectural wall lines with lw >= 6.0
    print("\n=== A2 VERTICAL LINES (lw >= 6.0, L >= 1.0 ft) ===")
    v_by_x = defaultdict(list)
    for x, z1, z2, L, lw in v_walls:
        if lw >= 6.0 and L >= 0.8:
            v_by_x[round(x, 3)].append((round(z1, 3), round(z2, 3), round(L, 3), lw))
    for x in sorted(v_by_x):
        spans = sorted(v_by_x[x])
        print(f"  X={x:7.3f} ({fmt_ft(x):>9}): " + ", ".join(f"[{a:.3f},{b:.3f}] L={l:.2f}(lw{w:.0f})" for a,b,l,w in spans))

    print("\n=== A2 HORIZONTAL LINES (lw >= 6.0, L >= 1.0 ft) ===")
    h_by_z = defaultdict(list)
    for z, x1, x2, L, lw in h_walls:
        if lw >= 6.0 and L >= 0.8:
            h_by_z[round(z, 3)].append((round(x1, 3), round(x2, 3), round(L, 3), lw))
    for z in sorted(h_by_z):
        spans = sorted(h_by_z[z])
        print(f"  Z={z:7.3f} ({fmt_ft(z):>9}): " + ", ".join(f"[{a:.3f},{b:.3f}] L={l:.2f}(lw{w:.0f})" for a,b,l,w in spans))

    # Also inspect lw == 4.0 or 5.0 inside building for stairs, doors, windows!
    print("\n=== A2 STAIRS & DOORS CHECK (lw == 4 or 6, inside X=[13,22], Z=[-38,-22]) ===")
    stair_h = []
    for z, x1, x2, L, lw in h_walls:
        if -38 <= z <= -22 and 12 <= x1 <= 23 and 12 <= x2 <= 23 and 2.5 <= L <= 4.5:
            stair_h.append((round(z, 3), round(x1, 3), round(x2, 3), round(L, 3), lw))
    for s in sorted(set(stair_h)):
        print("  STAIR TREAD:", s)


def dump_a1_elevations():
    """Measure Front, Rear, Right, Left elevation heights on Sheet A1 (scale 3/16"=1'-0" -> 13.5 pt/ft, Left=1/8"=1'-0" -> 9 pt/ft)."""
    s1 = load_stream(1)
    segs = parse_segments(s1)
    print("\n=== SHEET A1 ELEVATIONS ANALYSIS ===")
    # Front elevation is roughly top-left: x in [50, 760], y in [1070, 1720]
    # Rear elevation is top-middle: x in [800, 1650], y in [1070, 1720]
    # Right elevation is mid-left: x in [50, 1150], y in [460, 1060]
    def inspect_box(name, xlo, xhi, ylo, yhi, scale_pt_per_ft):
        hs = []
        vs = []
        for x1, y1, x2, y2, lw, rgb in segs:
            if xlo <= x1 <= xhi and xlo <= x2 <= xhi and ylo <= y1 <= yhi and ylo <= y2 <= yhi:
                dx, dy = abs(x2 - x1), abs(y2 - y1)
                if dy < 0.05 and dx > 80:
                    hs.append((round(y1, 2), round(min(x1, x2), 1), round(max(x1, x2), 1), round(dx, 1), lw))
                elif dx < 0.05 and dy > 80:
                    vs.append((round(x1, 2), round(min(y1, y2), 1), round(max(y1, y2), 1), round(dy, 1), lw))
        print(f"\n--- {name} (scale={scale_pt_per_ft} pt/ft) ---")
        # Find prominent horizontal datum lines (long lines)
        by_y = defaultdict(list)
        for y, x1, x2, L, lw in hs:
            by_y[round(y, 1)].append((x1, x2, L, lw))
        # Sort by y
        ys = sorted(by_y.keys())
        y_base = None
        for y in ys:
            maxL = max(t[2] for t in by_y[y])
            if maxL > 300:
                if y_base is None:
                    y_base = y
                rel_ft = (y - y_base) / scale_pt_per_ft
                print(f"  y={y:7.1f} pt | rel={rel_ft:6.3f} ft ({fmt_ft(rel_ft):>9}) | maxL={maxL:5.1f} | segs={len(by_y[y])}")

    inspect_box("FRONT ELEVATION (3/16\"=1')", 40, 780, 1080, 1720, 13.5)
    inspect_box("REAR ELEVATION (3/16\"=1')", 800, 1650, 1080, 1720, 13.5)
    inspect_box("RIGHT ELEVATION (3/16\"=1')", 40, 1150, 460, 1065, 13.5)


if __name__ == "__main__":
    dump_basement_vectors()
    dump_a1_elevations()
