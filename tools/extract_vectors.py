#!/usr/bin/env python3
"""
Extract exact CAD vector line segments from 24_Marion_Ave_Plans.pdf.
Every drawing page uses AutoCAD vector streams at 0.12 pt (600 DPI) precision.
At architectural scale 1/4" = 1'-0", 1 foot = 18.0 PDF points (1 inch = 1.5 pt).
"""
import re
import zlib
import math
import json
import sys
from pathlib import Path

PDF_PATH = Path("/Users/david.hong/.gemini/antigravity/scratch/NJ_home_3d_model/source/24_Marion_Ave_Plans.pdf")

PAGE_STREAM_IDS = {
    1: 7,     # A1: Elevations, Site Plan & Zoning
    2: 597,   # A2: Basement Plan & Riser Diagrams
    3: 1148,  # A3: Foundation / Framing Plan
    4: 1392,  # A4: First & Second Floor Plan
    5: 1987,  # A5: 2nd Floor Ceiling & Attic/Roof Framing Plan
    6: 2322,  # A6: Basement & 1st Floor Electrical
    7: 2721,  # A7: 2nd Floor & Attic Electrical
}


def load_stream(page_num: int) -> str:
    data = PDF_PATH.read_bytes()
    oid = PAGE_STREAM_IDS[page_num]
    m = re.search(rf"\b{oid}\s+0\s+obj\b(.*?)endobj".encode(), data, re.S)
    if not m:
        raise RuntimeError(f"Object {oid} not found")
    body = m.group(1)
    sm = re.search(rb"stream\r?\n(.*?)\r?\nendstream", body, re.S)
    raw = sm.group(1)
    if b"/FlateDecode" in body:
        return zlib.decompress(raw).decode("latin1")
    return raw.decode("latin1")


def mat_mul(m1, m2):
    a1, b1, c1, d1, e1, f1 = m1
    a2, b2, c2, d2, e2, f2 = m2
    return (
        a1 * a2 + c1 * b2,
        b1 * a2 + d1 * b2,
        a1 * c2 + c1 * d2,
        b1 * c2 + d1 * d2,
        a1 * e2 + c1 * f2 + e1,
        b1 * e2 + d1 * f2 + f1,
    )


def apply_mat(m, x, y):
    a, b, c, d, e, f = m
    return (a * x + c * y + e, b * x + d * y + f)


def parse_segments(stream: str):
    """Parse PDF path operators into line segments [(x1,y1,x2,y2,lw,rgb)] in PDF points."""
    tokens = re.findall(r"\[[^\]]*\]|/[A-Za-z0-9_.+-]+|-?\d+(?:\.\d+)?|[A-Za-z]+", stream)
    stack = []
    ctm_stack = []
    ctm = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
    lw = 1.0
    rgb = (0.0, 0.0, 0.0)
    cur = None
    start = None
    path_segs = []
    out = []

    i = 0
    n = len(tokens)
    while i < n:
        tok = tokens[i]
        i += 1
        if tok == "q":
            ctm_stack.append((ctm, lw, rgb))
            stack.clear()
        elif tok == "Q":
            if ctm_stack:
                ctm, lw, rgb = ctm_stack.pop()
            stack.clear()
        elif tok == "cm":
            if len(stack) >= 6:
                m = tuple(float(v) for v in stack[-6:])
                ctm = mat_mul(ctm, m)
            stack.clear()
        elif tok == "w":
            if stack:
                lw = float(stack[-1]) * math.hypot(ctm[0], ctm[1])
            stack.clear()
        elif tok in ("SC", "RG"):
            if len(stack) >= 3:
                rgb = tuple(round(float(v), 3) for v in stack[-3:])
            elif len(stack) == 1:
                g = round(float(stack[-1]), 3)
                rgb = (g, g, g)
            stack.clear()
        elif tok == "G":
            if stack:
                g = round(float(stack[-1]), 3)
                rgb = (g, g, g)
            stack.clear()
        elif tok == "m":
            if len(stack) >= 2:
                x, y = apply_mat(ctm, float(stack[-2]), float(stack[-1]))
                cur = (x, y)
                start = cur
            stack.clear()
        elif tok == "l":
            if len(stack) >= 2 and cur is not None:
                x, y = apply_mat(ctm, float(stack[-2]), float(stack[-1]))
                path_segs.append((cur[0], cur[1], x, y))
                cur = (x, y)
            stack.clear()
        elif tok == "re":
            if len(stack) >= 4:
                rx, ry, rw, rh = map(float, stack[-4:])
                p0 = apply_mat(ctm, rx, ry)
                p1 = apply_mat(ctm, rx + rw, ry)
                p2 = apply_mat(ctm, rx + rw, ry + rh)
                p3 = apply_mat(ctm, rx, ry + rh)
                path_segs.extend([
                    (p0[0], p0[1], p1[0], p1[1]),
                    (p1[0], p1[1], p2[0], p2[1]),
                    (p2[0], p2[1], p3[0], p3[1]),
                    (p3[0], p3[1], p0[0], p0[1]),
                ])
                cur = p0
                start = p0
            stack.clear()
        elif tok == "h":
            if cur is not None and start is not None and cur != start:
                path_segs.append((cur[0], cur[1], start[0], start[1]))
                cur = start
            stack.clear()
        elif tok in ("S", "s", "B", "b", "B*", "b*"):
            if tok in ("s", "b", "b*") and cur is not None and start is not None and cur != start:
                path_segs.append((cur[0], cur[1], start[0], start[1]))
            for seg in path_segs:
                out.append((*seg, round(lw, 3), rgb))
            path_segs.clear()
            cur = None
            start = None
            stack.clear()
        elif tok in ("f", "F", "f*", "n"):
            path_segs.clear()
            cur = None
            start = None
            stack.clear()
        elif tok in ("c", "v", "y"):
            # cubic bezier: approximate chord only if needed, update cur
            if len(stack) >= 2:
                x, y = apply_mat(ctm, float(stack[-2]), float(stack[-1]))
                cur = (x, y)
            stack.clear()
        elif re.match(r"^-?\d+(?:\.\d+)?$", tok):
            stack.append(tok)
        elif tok.startswith("/") or tok.startswith("["):
            stack.append(tok)
        else:
            stack.clear()
    return out


def analyze_page2_basement():
    s = load_stream(2)
    segs = parse_segments(s)
    print(f"Page 2 total segments: {len(segs)}")
    # Filter to Basement Plan region: x in [150, 1200], y in [150, 1650]
    h_lines = []
    v_lines = []
    for x1, y1, x2, y2, lw, rgb in segs:
        if not (150 <= x1 <= 1150 and 150 <= x2 <= 1150 and 120 <= y1 <= 1650 and 120 <= y2 <= 1650):
            continue
        dx = abs(x2 - x1)
        dy = abs(y2 - y1)
        if dy < 0.05 and dx > 5.0:
            h_lines.append((y1, min(x1, x2), max(x1, x2), dx, lw, rgb))
        elif dx < 0.05 and dy > 5.0:
            v_lines.append((x1, min(y1, y2), max(y1, y2), dy, lw, rgb))

    print(f"Basement H lines (>5pt): {len(h_lines)}, V lines (>5pt): {len(v_lines)}")
    print("\n--- Longest V lines (likely exterior & party walls & dim lines) ---")
    for x, y1, y2, L, lw, rgb in sorted(v_lines, key=lambda t: -t[3])[:35]:
        print(f"  x={x:8.3f} pt | y=[{y1:8.3f}, {y2:8.3f}] | L={L:7.3f} pt ({L/18.0:6.3f} ft) | lw={lw} rgb={rgb}")

    print("\n--- Longest H lines (likely front/rear walls & major partitions) ---")
    for y, x1, x2, L, lw, rgb in sorted(h_lines, key=lambda t: -t[3])[:35]:
        print(f"  y={y:8.3f} pt | x=[{x1:8.3f}, {x2:8.3f}] | L={L:7.3f} pt ({L/18.0:6.3f} ft) | lw={lw} rgb={rgb}")


if __name__ == "__main__":
    analyze_page2_basement()
