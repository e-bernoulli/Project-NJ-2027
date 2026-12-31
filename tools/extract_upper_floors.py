#!/usr/bin/env python3
"""
Extract exact CAD vector coordinates (to <0.05") for:
- Floor 1 (Sheet A4 Left)
- Floor 2 (Sheet A4 Right)
- Floor 3 / Attic & Roof (Sheet A5 Right)
- Exact window/door/roof elevation heights from Sheet A1 (Front/Rear/Right Elevations)
"""
import math
from collections import defaultdict
from extract_vectors import load_stream, parse_segments

S = 18.0


def ft_in(v):
    s = "-" if v < 0 else ""
    a = abs(v)
    f = int(a + 1e-6)
    i = (a - f) * 12.0
    if i >= 11.97:
        f += 1
        i = 0.0
    return f"{s}{f}'-{i:04.1f}\""


def merge_spans(spans, gap=0.025):
    spans = sorted(spans)
    out = []
    for a, b in spans:
        if out and a <= out[-1][1] + gap:
            out[-1] = (out[-1][0], max(out[-1][1], b))
        else:
            out.append((a, b))
    return out


def dump_plan(page, x0, y0, title, out_lines, x_bounds=(-3.5, 39.5), z_bounds=(-65.0, 4.0)):
    segs = parse_segments(load_stream(page))
    v_raw = defaultdict(list)
    h_raw = defaultdict(list)
    h_doors = []
    v_doors = []
    diags = []

    for x1, y1, x2, y2, lw, rgb in segs:
        X1, Z1 = (x1 - x0) / S, -(y1 - y0) / S
        X2, Z2 = (x2 - x0) / S, -(y2 - y0) / S
        if not (x_bounds[0] <= X1 <= x_bounds[1] and x_bounds[0] <= X2 <= x_bounds[1]
                and z_bounds[0] <= Z1 <= z_bounds[1] and z_bounds[0] <= Z2 <= z_bounds[1]):
            continue
        dx, dy = abs(X2 - X1), abs(Z2 - Z1)
        L = math.hypot(dx, dy)
        if lw >= 6.0:
            if dy < 0.008 and dx >= 0.25:
                h_raw[(round(Z1, 3), lw)].append((min(X1, X2), max(X1, X2)))
                if lw == 6.0 and 1.5 <= dx <= 4.5:
                    h_doors.append((round(Z1, 3), round(min(X1, X2), 3), round(max(X1, X2), 3), round(dx, 3)))
            elif dx < 0.008 and dy >= 0.25:
                v_raw[(round(X1, 3), lw)].append((min(Z1, Z2), max(Z1, Z2)))
                if lw == 6.0 and 1.5 <= dy <= 4.5:
                    v_doors.append((round(X1, 3), round(min(Z1, Z2), 3), round(max(Z1, Z2), 3), round(dy, 3)))
            elif L >= 3.0 and dx > 0.3 and dy > 0.3:
                diags.append((round(X1, 2), round(Z1, 2), round(X2, 2), round(Z2, 2), round(L, 2), lw))

    out_lines.append(f"\n==================== {title} ====================")
    out_lines.append("--- VERTICAL LINES (lw >= 7 or major lw=6) ---")
    v_by_x = defaultdict(list)
    for (x, lw), sp in v_raw.items():
        for a, b in merge_spans(sp):
            if (lw >= 7.0 and b - a >= 0.6) or (lw == 6.0 and b - a >= 1.5):
                v_by_x[x].append((a, b, lw))
    for x in sorted(v_by_x):
        items = v_by_x[x]
        if len(items) > 10 and all(0.7 <= (b - a) <= 1.0 for a, b, _ in items):
            continue
        s_str = ", ".join(f"[{a:.3f}..{b:.3f}]({b-a:.2f}',w{w:.0f})" for a, b, w in sorted(items))
        out_lines.append(f"  X={x:7.3f} ({ft_in(x):>8}): {s_str}")

    out_lines.append("--- HORIZONTAL LINES (lw >= 7 or major lw=6) ---")
    h_by_z = defaultdict(list)
    for (z, lw), sp in h_raw.items():
        for a, b in merge_spans(sp):
            if (lw >= 7.0 and b - a >= 0.6) or (lw == 6.0 and b - a >= 1.5):
                h_by_z[z].append((a, b, lw))
    for z in sorted(h_by_z):
        items = h_by_z[z]
        if len(items) > 10 and all(0.7 <= (b - a) <= 1.0 for a, b, _ in items):
            continue
        s_str = ", ".join(f"[{a:.3f}..{b:.3f}]({b-a:.2f}',w{w:.0f})" for a, b, w in sorted(items))
        out_lines.append(f"  Z={z:7.3f} ({ft_in(z):>8}): {s_str}")

    # Find exact door leaves (parallel pairs separated by 0.10..0.18 ft with identical span!)
    out_lines.append("--- DOOR LEAVES (parallel double-line pairs ~1.5\" thick) ---")
    hs = sorted(set(h_doors))
    for i in range(len(hs)):
        z1, a1, b1, L1 = hs[i]
        for j in range(i + 1, len(hs)):
            z2, a2, b2, L2 = hs[j]
            if 0.08 <= z2 - z1 <= 0.19 and abs(a1 - a2) < 0.05 and abs(b1 - b2) < 0.05:
                out_lines.append(f"  H-LEAF Z=[{z1:.3f},{z2:.3f}] X=[{a1:.3f}..{b1:.3f}] L={L1:.3f}ft ({L1*12:.1f}\")")
    vs = sorted(set(v_doors))
    for i in range(len(vs)):
        x1, a1, b1, L1 = vs[i]
        for j in range(i + 1, len(vs)):
            x2, a2, b2, L2 = vs[j]
            if 0.08 <= x2 - x1 <= 0.19 and abs(a1 - a2) < 0.05 and abs(b1 - b2) < 0.05:
                out_lines.append(f"  V-LEAF X=[{x1:.3f},{x2:.3f}] Z=[{a1:.3f}..{b1:.3f}] L={L1:.3f}ft ({L1*12:.1f}\")")

    if diags:
        out_lines.append("--- DIAGONAL LINES (roof hips, stairs, deck rails) ---")
        for d in sorted(set(diags))[:30]:
            out_lines.append(f"  DIAG {d}")


def dump_a1_upper_elevations(out_lines):
    """Extract exact window/door sill & head Y values and roof slopes from Sheet A1 Elevations."""
    segs = parse_segments(load_stream(1))
    out_lines.append("\n==================== SHEET A1 UPPER ELEVATION HEIGHTS ====================")
    # Front Elev: 1st FL y=1295.3, 2nd FL y=1432.6, Attic y=1570.0, Roof Peak y=1699.3 (13.5 pt/ft)
    # Rear Elev: same Y datums!
    # Right Elev: 1st FL y=663.8, 2nd FL y=801.1, Attic y=938.4, Roof Peak y=1067.8 (13.5 pt/ft)
    def show_openings(name, xlo, xhi, ylo, yhi, y_ref, ref_label):
        out_lines.append(f"\n--- {name} (ref {ref_label} = y {y_ref}) ---")
        # Find rectangles/vertical sides of windows/doors (lw>=6)
        boxes = []
        # Collect unique horizontal bands with multiple equal segments
        by_y = defaultdict(list)
        for x1, y1, x2, y2, lw, rgb in segs:
            if xlo <= x1 <= xhi and xlo <= x2 <= xhi and ylo <= y1 <= yhi and ylo <= y2 <= yhi:
                if abs(y2 - y1) < 0.05 and 10 <= abs(x2 - x1) <= 220 and lw >= 6.0:
                    by_y[round(y1, 1)].append((round(min(x1, x2), 1), round(max(x1, x2), 1), round(abs(x2 - x1), 1)))
        for y in sorted(by_y):
            rel = (y - y_ref) / 13.5
            spans = sorted(set(by_y[y]))
            if len(spans) <= 12:
                out_lines.append(f"  y={y:6.1f} (rel={rel:+6.3f}ft = {ft_in(rel):>8}): {spans[:6]}")

    show_openings("FRONT ELEV 1st FL", 160, 660, 1295, 1420, 1295.3, "1ST FL")
    show_openings("FRONT ELEV 2nd FL", 160, 660, 1432, 1560, 1432.6, "2ND FL")
    show_openings("FRONT ELEV ATTIC & ROOF", 140, 680, 1565, 1705, 1570.0, "ATTIC FL")
    show_openings("REAR ELEV 1st/2nd/ATTIC", 960, 1500, 1295, 1705, 1295.3, "1ST FL")
    show_openings("RIGHT ELEV 1st/2nd/ATTIC", 150, 960, 660, 1070, 663.8, "1ST FL")


if __name__ == "__main__":
    lines = []
    dump_plan(4, 268.800, 417.600, "FLOOR 1 — SHEET A4 LEFT", lines)
    dump_plan(4, 1280.520, 417.600, "FLOOR 2 — SHEET A4 RIGHT", lines)
    dump_plan(5, 1311.480, 551.280, "FLOOR 3 / ATTIC & ROOF — SHEET A5 RIGHT", lines, x_bounds=(-4.0, 40.0), z_bounds=(-60.0, 5.0))
    dump_a1_upper_elevations(lines)
    out = "/Users/david.hong/.gemini/antigravity/scratch/NJ_home_3d_model/tools/upper_floors_vectors_dump.txt"
    with open(out, "w") as f:
        f.write("\n".join(lines) + "\n")
    print(f"Wrote {len(lines)} lines to {out}")
