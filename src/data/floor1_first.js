/**
 * FLOOR 1: FIRST FLOOR, CANTILEVERED FRONT BAY WINDOWS & REAR COMPOSITE DECKS
 * Extracted directly from Sheet A4 Left (1/4"=1'-0", 18.0 pt/ft) and Sheet A1 Elevations (13.5 pt/ft).
 * Finished Floor = +10.333' (260.00'), Clear Ceiling = +19.333' (269.00', 9'-0" clear).
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.firstFloor;   // +10.333'
const Y1 = L.firstCeiling; // +19.333'
const DECK_Y = Y0 - 0.500; // DN 6" from 1st Floor onto exterior composite deck

export const FLOOR1_FIRST = {
  id: 'floor1',
  name: 'First Floor (Sheet A4)',
  shortName: '1st Floor',
  baseElev: Y0,
  ceilingElev: Y1,
  topElev: L.secondFloor,

  // 1. FLOOR SLABS (1'-2" I-joist assembly + 3/4" Select Red Oak hardwood + Powder Room tile + Rear Decks)
  slabs: [
    // Main 1st Floor Structural + Hardwood Deck (inset 0.05' inside exterior brick/Hardie cladding!)
    { id: 'f1_main_a_left', label: 'Unit A 1st Floor Oak Deck (Left)', unit: 'A', material: 'woodFloor',
      x1: -1.940, x2: 13.413, z1: -54.613, z2: -0.393, yTop: Y0, thickness: 1.14 },
    { id: 'f1_main_a_front', label: 'Unit A 1st Floor Front & Bay', unit: 'A', material: 'woodFloor',
      x1: 0.060, x2: 17.333, z1: -25.880, z2: -0.060, yTop: Y0, thickness: 1.14 },
    { id: 'f1_bay_a', label: 'Unit A Front Bay Cantilever (2\'-0")', unit: 'A', material: 'woodFloor',
      x1: 3.727, x2: 17.333, z1: -0.060, z2: 1.940, yTop: Y0, thickness: 1.14 },
    { id: 'f1_main_a_rear', label: 'Unit A 1st Floor Behind Stair', unit: 'A', material: 'woodFloor',
      x1: 13.413, x2: 17.333, z1: -54.613, z2: -37.713, yTop: Y0, thickness: 1.14 },
    // Powder Room Tile Inlay Unit A (Selections.pdf p.31 — Warm Grey Concrete Matte Floor)
    { id: 'f1_pwd_a', label: 'Unit A Powder Room Floor (Warm Grey Concrete)', unit: 'A', material: 'tilePowderFloor',
      x1: 11.413, x2: 16.913, z1: -21.587, z2: -16.753, yTop: Y0 + 0.02, thickness: 0.06 },

    // Right half Unit B (excluding stair opening X=17.747..21.247, Z=-37.713..-25.880)
    { id: 'f1_main_b_right', label: 'Unit B 1st Floor Oak Deck (Right)', unit: 'B', material: 'woodFloor',
      x1: 21.247, x2: 35.940, z1: -54.613, z2: -0.060, yTop: Y0, thickness: 1.14 },
    { id: 'f1_main_b_front', label: 'Unit B 1st Floor Front', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 21.247, z1: -25.880, z2: -0.060, yTop: Y0, thickness: 1.14 },
    { id: 'f1_bay_b', label: 'Unit B Front Bay Cantilever (2\'-0")', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 32.273, z1: -0.060, z2: 1.940, yTop: Y0, thickness: 1.14 },
    { id: 'f1_main_b_rear', label: 'Unit B 1st Floor Behind Stair', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 21.247, z1: -54.613, z2: -37.713, yTop: Y0, thickness: 1.14 },
    // Powder Room Tile Inlay Unit B
    { id: 'f1_pwd_b', label: 'Unit B Powder Room Tile', unit: 'B', material: 'tileBath',
      x1: 17.747, x2: 23.247, z1: -21.587, z2: -16.753, yTop: Y0 + 0.02, thickness: 0.06 },

    // Rear Exterior Composite Wood Decks (12'-0" × 8'-5" each, DN 6" from 1st Floor)
    { id: 'f1_deck_a', label: 'Unit A Rear Composite Wood Deck (12\'-0" × 8\'-4")', unit: 'A', material: 'deckComposite', isDeck: true,
      x1: 5.247, x2: 17.040, z1: -63.087, z2: -54.673, yTop: DECK_Y, thickness: 0.75 },
    { id: 'f1_deck_b', label: 'Unit B Rear Composite Wood Deck (12\'-0" × 8\'-4")', unit: 'B', material: 'deckComposite', isDeck: true,
      x1: 17.620, x2: 29.413, z1: -63.087, z2: -54.673, yTop: DECK_Y, thickness: 0.75 },
  ],

  // 2. WALLS WITH EXACT PUNCHED OPENINGS
  walls: [
    // --- FRONT EXTERIOR BRICK CORNER WINGS (Z = -0.880..0.000, continuous across rim joist from Bsmt Clg!) ---
    {
      id: 'f1_front_brick_a', name: '1st FL Front Brick Wing — Unit A', kind: 'exteriorBrick', unit: 'A',
      axis: 'x', z1: -0.880, z2: 0.000, x1: 0.000, x2: 3.667, y1: L.basementCeiling, y2: Y1,
      openings: [
        // Andersen C155 + AW251 (2'-0" W × 7'-2" H, sill +0'-7", head +7'-9")
        { id: 'op_f1_fa', a1: 1.000, a2: 3.000, y1: Y0 + 0.583, y2: Y0 + 7.750 },
      ],
    },
    // Left cantilever front return (X = -2.000..0.000, recessed 4" at Z=-0.880..-0.333, Hardie siding)
    {
      id: 'f1_front_cant_a', name: '1st FL Left Cantilever Front Return (2\'-0")', kind: 'exteriorHardie', unit: 'A',
      axis: 'x', z1: -0.880, z2: -0.333, x1: -2.000, x2: 0.000, y1: L.basementCeiling, y2: Y1, openings: [],
    },
    {
      id: 'f1_front_brick_b', name: '1st FL Front Brick Wing — Unit B', kind: 'exteriorBrick', unit: 'B',
      axis: 'x', z1: -0.880, z2: 0.000, x1: 32.333, x2: 36.000, y1: L.basementCeiling, y2: Y1,
      openings: [
        { id: 'op_f1_fb', a1: 32.993, a2: 34.993, y1: Y0 + 0.583, y2: Y0 + 7.750 },
      ],
    },

    // --- FRONT CANTILEVERED BAY WINDOWS (Hardie Panel Siding, Z = 0.000..+2.000) ---
    {
      id: 'f1_bay_side_a', name: '1st FL Front Bay Left Cheek', kind: 'exteriorHardie', unit: 'A',
      axis: 'z', x1: 3.667, x2: 4.207, z1: -0.333, z2: 2.000, y1: L.basementCeiling, y2: Y1, openings: [],
    },
    {
      id: 'f1_bay_side_b', name: '1st FL Front Bay Right Cheek', kind: 'exteriorHardie', unit: 'B',
      axis: 'z', x1: 31.787, x2: 32.333, z1: -0.333, z2: 2.000, y1: L.basementCeiling, y2: Y1, openings: [],
    },
    {
      id: 'f1_bay_front', name: '1st FL Front Bay Wall (Hardie Panel)', kind: 'exteriorHardie', unit: 'common',
      axis: 'x', z1: 1.453, z2: 2.000, x1: 4.207, x2: 31.787, y1: L.basementCeiling, y2: Y1,
      openings: [
        // Unit A Triple Bay (CW155 + P3555 + CW155 w/ AW251/351 below: 8'-0.5" W × 7'-2" H)
        { id: 'op_f1_baya', a1: 5.500, a2: 13.540, y1: Y0 + 0.583, y2: Y0 + 7.750 },
        // Unit B Triple Bay (CW155 + P4055 + CW155 w/ AW251/41 below: 8'-7.5" W × 7'-2" H)
        { id: 'op_f1_bayb', a1: 21.873, a2: 30.500, y1: Y0 + 0.583, y2: Y0 + 7.750 },
      ],
    },
    // Dark Charcoal Metal Accent Band between 1st & 2nd FL Bay Windows (Sheet A1 Front Elev!)
    {
      id: 'f1_metal_band', name: 'Front Bay Metal Accent Band (1st–2nd Spandrel)', kind: 'metalAccent', unit: 'common',
      axis: 'x', z1: 1.920, z2: 2.060, x1: 3.620, x2: 32.380, y1: Y1 - 0.10, y2: L.secondFloor + 0.10, openings: [],
    },

    // --- LEFT EXTERIOR WALL (UNIT A, HARDIE PANEL, X = -2.000..-1.460) ---
    // Rev 2026_Dec: Kitchen side window W1-LA3 removed per 24 Marion Left rev.pdf & IMG_2129.heic!
    {
      id: 'f1_ext_left', name: '1st FL Left Wall — Unit A (Hardie)', kind: 'exteriorHardie', unit: 'A',
      axis: 'z', x1: -2.000, x2: -1.460, z1: -54.673, z2: -0.333, y1: L.basementCeiling, y2: Y1,
      openings: [
        { id: 'op_f1_la1', a1: -11.420, a2: -5.420,  y1: Y0 + 2.000, y2: Y0 + 7.000 }, // Living P4050+C15
        { id: 'op_f1_la2', a1: -24.173, a2: -18.167, y1: Y0 + 2.000, y2: Y0 + 7.000 }, // Dining P4050+C15
        { id: 'op_f1_la4', a1: -44.753, a2: -42.753, y1: Y0 + 2.000, y2: Y0 + 7.000 }, // Family C15 front
        { id: 'op_f1_la5', a1: -53.587, a2: -51.587, y1: Y0 + 2.000, y2: Y0 + 7.000 }, // Family C15 rear
      ],
    },

    // --- RIGHT EXTERIOR WALL (UNIT B, HARDIE PANEL, X = 35.453..36.000) ---
    {
      id: 'f1_ext_right', name: '1st FL Right Wall — Unit B (Hardie)', kind: 'exteriorHardie', unit: 'B',
      axis: 'z', x1: 35.453, x2: 36.000, z1: -54.673, z2: 0.000, y1: L.basementCeiling, y2: Y1,
      openings: [
        { id: 'op_f1_rb1', a1: -11.420, a2: -5.420,  y1: Y0 + 2.000, y2: Y0 + 7.000 },
        { id: 'op_f1_rb2', a1: -24.173, a2: -18.167, y1: Y0 + 2.000, y2: Y0 + 7.000 },
        { id: 'op_f1_rb3', a1: -33.587, a2: -30.087, y1: Y0 + 3.583, y2: Y0 + 7.000 },
        { id: 'op_f1_rb4', a1: -44.753, a2: -42.753, y1: Y0 + 2.000, y2: Y0 + 7.000 },
        { id: 'op_f1_rb5', a1: -53.587, a2: -51.587, y1: Y0 + 2.000, y2: Y0 + 7.000 },
      ],
    },

    // --- REAR EXTERIOR WALL (HARDIE PANEL, Z = -54.673..-54.133) ---
    {
      id: 'f1_ext_rear', name: '1st FL Rear Wall (Hardie, 38\'-0")', kind: 'exteriorHardie', unit: 'common',
      axis: 'x', z1: -54.673, z2: -54.133, x1: -1.460, x2: 35.453, y1: L.basementCeiling, y2: Y1,
      openings: [
        // Andersen FWG 80611 (8'-0" W × 7'-0" H per A4 vectors & A1 Rear Elev)
        { id: 'op_f1_sla', a1: 6.787,  a2: 14.787, y1: Y0, y2: Y0 + 7.000 },
        { id: 'op_f1_slb', a1: 19.873, a2: 27.873, y1: Y0, y2: Y0 + 7.000 },
      ],
    },

    // --- 2-HR PARTY WALL (UL U336, X = 16.913..17.747, full depth -54.13..+1.45) ---
    {
      id: 'f1_party', name: '1st FL 2-Hr Party Wall (UL U336)', kind: 'partyWall', unit: 'common',
      axis: 'z', x1: 16.913, x2: 17.747, z1: -54.133, z2: 1.453, y1: Y0, y2: Y1, openings: [],
    },

    // --- UNIT A INTERIOR PARTITIONS (Powder Room, Family Closet, Kitchen Refrig Wing) ---
    { id: 'f1_pwd_a_west', name: 'Unit A Powder Room West Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 11.040, x2: 11.413, z1: -21.960, z2: -16.380, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_pwd_a_front', name: 'Unit A Powder Room Front Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -16.753, z2: -16.380, x1: 11.413, x2: 16.913, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_pwd_a_rear', name: 'Unit A Powder Room Entry Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -21.960, z2: -21.587, x1: 11.413, x2: 16.913, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f1_pwda', a1: 14.080, a2: 16.580, y1: Y0, y2: Y0 + 7.000 }] }, // 30"x84"

    // Unit A Family Closet shifted forward 1'-0" to Z=-43.84 so full 123" Kitchen Pantry fits cleanly!
    { id: 'f1_cl_a_west', name: 'Unit A Family Closet West Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 13.413, x2: 13.747, z1: -43.840, z2: -41.173, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_cl_a_rear', name: 'Unit A Family Closet Rear Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -43.840, z2: -43.467, x1: 13.747, x2: 16.913, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_cl_a_front', name: 'Unit A Family Closet Entry Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -41.547, z2: -41.173, x1: 13.747, x2: 16.913, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f1_cla', a1: 14.080, a2: 16.580, y1: Y0, y2: Y0 + 7.000 }] }, // 30"x84"

    // Unit A Revised Kitchen Dining Return Stub (45" = 3'-9" per 24 Marion Left rev.pdf; open Living→Dining→Kitchen sightline!)
    { id: 'f1_kit_wing_a', name: 'Unit A Kitchen 45" Return Stub Wall (Rev 2026)', kind: 'interior', unit: 'A',
      axis: 'x', z1: -27.340, z2: -26.960, x1: -1.460, x2: 2.290, y1: Y0, y2: Y1, openings: [] },

    // --- UNIT B INTERIOR PARTITIONS ---
    { id: 'f1_pwd_b_east', name: 'Unit B Powder Room East Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 23.247, x2: 23.620, z1: -21.960, z2: -16.380, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_pwd_b_front', name: 'Unit B Powder Room Front Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -16.753, z2: -16.380, x1: 17.747, x2: 23.247, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_pwd_b_rear', name: 'Unit B Powder Room Entry Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -21.960, z2: -21.587, x1: 17.747, x2: 23.247, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f1_pwdb', a1: 18.080, a2: 20.580, y1: Y0, y2: Y0 + 7.000 }] },

    { id: 'f1_cl_b_east', name: 'Unit B Family Closet East Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 20.913, x2: 21.247, z1: -44.840, z2: -42.173, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_cl_b_rear', name: 'Unit B Family Closet Rear Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -44.840, z2: -44.467, x1: 17.747, x2: 20.913, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_cl_b_front', name: 'Unit B Family Closet Entry Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -42.547, z2: -42.173, x1: 17.747, x2: 20.913, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f1_clb', a1: 18.080, a2: 20.580, y1: Y0, y2: Y0 + 7.000 }] },

    { id: 'f1_kit_wing_b', name: 'Unit B Kitchen / Dining Divider Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -27.340, z2: -26.960, x1: 27.080, x2: 35.453, y1: Y0, y2: Y1, openings: [] },
    { id: 'f1_kit_end_b', name: 'Unit B Kitchen Rear Stub Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -42.087, z2: -41.547, x1: 33.373, x2: 35.453, y1: Y0, y2: Y1, openings: [] },
  ],

  // 3. ALL 6 ANIMATED DOORS ON FLOOR 1 (2 Powder Rooms, 2 Closets, 2 Rear 8'-0" Andersen Sliders)
  doors: [
    // Unit A Powder Room: hinge (16.580, -21.587), closed along -X (PI), swings INWARD (+Z -> -PI/2) => delta = +PI/2
    { id: 'D1-A1', name: 'Unit A 1st FL Powder Room Door', unit: 'A', type: 'interior',
      callout: '30" × 84" Interior Door',
      hinge: [16.580, -21.587], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2, swingNote: 'Swings inward (+Z) into Powder Room' },
    // Unit B Powder Room: hinge (18.080, -21.587), closed along +X (0), swings INWARD (+Z -> -PI/2) => delta = -PI/2
    { id: 'D1-B1', name: 'Unit B 1st FL Powder Room Door', unit: 'B', type: 'interior',
      callout: '30" × 84" Interior Door',
      hinge: [18.080, -21.587], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: -Math.PI / 2, swingNote: 'Swings inward (+Z) into Powder Room' },

    // Unit A Family Closet: hinge (16.580, -41.173), closed along -X (PI), swings OUTWARD (+Z -> -PI/2) => delta = +PI/2
    { id: 'D1-A2', name: 'Unit A Family Room Closet Door', unit: 'A', type: 'interior',
      callout: '30" × 84" Closet Door',
      hinge: [16.580, -41.173], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2, swingNote: 'Swings outward (+Z) toward Kitchen/Stair Hall' },
    // Unit B Family Closet: hinge (18.080, -42.173), closed along +X (0), swings OUTWARD (+Z -> -PI/2) => delta = -PI/2
    { id: 'D1-B2', name: 'Unit B Family Room Closet Door', unit: 'B', type: 'interior',
      callout: '30" × 84" Closet Door',
      hinge: [18.080, -42.173], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (+Z) toward Kitchen/Stair Hall' },

    // Unit A Rear Gliding Patio Door (ANDERSEN FWG 80611: 8'-0" W × 7'-0" H, left glides right)
    { id: 'D1-A3', name: 'Unit A 1st FL Rear Deck Slider', unit: 'A', type: 'slider',
      callout: 'ANDERSEN FWG 80611 — 8\'-0" × 7\'-0" Gliding Door',
      x1: 6.787, x2: 14.787, z: -54.40, sillY: Y0, height: 7.000, slideDir: +1, activeSide: 'left',
      swingNote: 'Left panel glides right (+X) behind fixed right panel; 6" step down to composite deck' },
    // Unit B Rear Gliding Patio Door (ANDERSEN FWG 80611: 8'-0" W × 7'-0" H, right glides left)
    { id: 'D1-B3', name: 'Unit B 1st FL Rear Deck Slider', unit: 'B', type: 'slider',
      callout: 'ANDERSEN FWG 80611 — 8\'-0" × 7\'-0" (A4 note says 72"×84")',
      x1: 19.873, x2: 27.873, z: -54.40, sillY: Y0, height: 7.000, slideDir: -1, activeSide: 'right',
      swingNote: 'Right panel glides left (-X) behind fixed left panel; 6" step down to composite deck' },
  ],

  // 4. ALL 14 ANDERSEN WINDOWS ON FLOOR 1 (Front Bays, Front Brick Corners, Side Living/Dining/Kitchen/Family)
  windows: [
    // Front Brick Corners (axis: 'x'!)
    { id: 'W1-FA', name: 'Unit A 1st FL Front Corner Window', unit: 'A', model: 'ANDERSEN C155 + AW251',
      wallSide: 'front', axis: 'x', z: -0.44, x1: 1.000, x2: 3.000, sillY: Y0 + 0.583, height: 7.167,
      panes: 1, transomY: Y0 + 2.333, casement: true, note: '2\'-0" × 7\'-2" w/ tempered bottom awning (A1 Front Elev)' },
    { id: 'W1-FB', name: 'Unit B 1st FL Front Corner Window', unit: 'B', model: 'ANDERSEN C155 + AW251',
      wallSide: 'front', axis: 'x', z: -0.44, x1: 32.993, x2: 34.993, sillY: Y0 + 0.583, height: 7.167,
      panes: 1, transomY: Y0 + 2.333, casement: true, note: '2\'-0" × 7\'-2" w/ tempered bottom awning (A1 Front Elev)' },

    // Front Bay Triple Mulled Units (axis: 'x' at Z = +1.78)
    { id: 'W1-BAYA', name: 'Unit A 1st FL Front Bay Triple Window', unit: 'A', model: 'ANDERSEN CW155 + P3555 + CW155 w/ AW251/351',
      wallSide: 'front', axis: 'x', z: 1.78, x1: 5.500, x2: 13.540, sillY: Y0 + 0.583, height: 7.167,
      panes: 3, paneSplits: [7.833, 11.247], transomY: Y0 + 2.333, casement: true,
      note: '8\'-0½" × 7\'-2" bay assembly w/ tempered lower awnings, sill 7", head 7\'-9"' },
    { id: 'W1-BAYB', name: 'Unit B 1st FL Front Bay Triple Window', unit: 'B', model: 'ANDERSEN CW155 + P4055 + CW155 w/ AW251/41',
      wallSide: 'front', axis: 'x', z: 1.78, x1: 21.873, x2: 30.500, sillY: Y0 + 0.583, height: 7.167,
      panes: 3, paneSplits: [24.167, 28.167], transomY: Y0 + 2.333, casement: true,
      note: '8\'-7½" × 7\'-2" bay assembly w/ tempered lower awnings, sill 7", head 7\'-9"' },

    // Left Side Windows (Unit A, SSE facing, X = -1.78)
    { id: 'W1-LA1', name: 'Unit A Living Room Side Window', unit: 'A', model: 'ANDERSEN P4050 + C15',
      wallSide: 'left', axis: 'z', x: -1.78, z1: -11.420, z2: -5.420, sillY: Y0 + 2.000, height: 5.000,
      panes: 2, casement: true, note: '6\'-0" × 5\'-0" picture + casement, sill 2\'-0", head 7\'-0"' },
    { id: 'W1-LA2', name: 'Unit A Dining Room Side Window', unit: 'A', model: 'ANDERSEN P4050 + C15',
      wallSide: 'left', axis: 'z', x: -1.78, z1: -24.173, z2: -18.167, sillY: Y0 + 2.000, height: 5.000,
      panes: 2, casement: true, note: '6\'-0" × 5\'-0" picture + casement, sill 2\'-0", head 7\'-0"' },
    // W1-LA3 (Kitchen Sink Window) removed per Rev 2026_Dec (24 Marion Left rev.pdf & IMG_2129.heic)
    { id: 'W1-LA4', name: 'Unit A Family Room Front Window', unit: 'A', model: 'ANDERSEN C15',
      wallSide: 'left', axis: 'z', x: -1.78, z1: -44.753, z2: -42.753, sillY: Y0 + 2.000, height: 5.000,
      panes: 1, casement: true, note: '2\'-0" × 5\'-0" casement flanking fireplace, sill 2\'-0", head 7\'-0"' },
    { id: 'W1-LA5', name: 'Unit A Family Room Rear Window', unit: 'A', model: 'ANDERSEN C15',
      wallSide: 'left', axis: 'z', x: -1.78, z1: -53.587, z2: -51.587, sillY: Y0 + 2.000, height: 5.000,
      panes: 1, casement: true, note: '2\'-0" × 5\'-0" casement flanking fireplace, sill 2\'-0", head 7\'-0"' },

    // Right Side Windows (Unit B, NNW facing, X = 35.78)
    { id: 'W1-RB1', name: 'Unit B Living Room Side Window', unit: 'B', model: 'ANDERSEN P4050 + C15',
      wallSide: 'right', axis: 'z', x: 35.78, z1: -11.420, z2: -5.420, sillY: Y0 + 2.000, height: 5.000,
      panes: 2, casement: true, note: '6\'-0" × 5\'-0" picture + casement, sill 2\'-0", head 7\'-0"' },
    { id: 'W1-RB2', name: 'Unit B Dining Room Side Window', unit: 'B', model: 'ANDERSEN P4050 + C15',
      wallSide: 'right', axis: 'z', x: 35.78, z1: -24.173, z2: -18.167, sillY: Y0 + 2.000, height: 5.000,
      panes: 2, casement: true, note: '6\'-0" × 5\'-0" picture + casement, sill 2\'-0", head 7\'-0"' },
    { id: 'W1-RB3', name: 'Unit B Kitchen Sink Window', unit: 'B', model: 'ANDERSEN CN235 (TWIN)',
      wallSide: 'right', axis: 'z', x: 35.78, z1: -33.587, z2: -30.087, sillY: Y0 + 3.583, height: 3.417,
      panes: 2, casement: true, note: '3\'-6" × 3\'-5" above kitchen sink, sill 3\'-7", head 7\'-0"' },
    { id: 'W1-RB4', name: 'Unit B Family Room Front Window', unit: 'B', model: 'ANDERSEN C15',
      wallSide: 'right', axis: 'z', x: 35.78, z1: -44.753, z2: -42.753, sillY: Y0 + 2.000, height: 5.000,
      panes: 1, casement: true, note: '2\'-0" × 5\'-0" casement flanking fireplace, sill 2\'-0", head 7\'-0"' },
    { id: 'W1-RB5', name: 'Unit B Family Room Rear Window', unit: 'B', model: 'ANDERSEN C15',
      wallSide: 'right', axis: 'z', x: 35.78, z1: -53.587, z2: -51.587, sillY: Y0 + 2.000, height: 5.000,
      panes: 1, casement: true, note: '2\'-0" × 5\'-0" casement flanking fireplace, sill 2\'-0", head 7\'-0"' },
  ],

  // 5. STAIRS UP TO 2ND FLOOR (15 Risers: +10.333' -> +20.500')
  stairs: [
    { id: 'f1_stair_a', name: 'Unit A Stairs 1st→2nd (15 Risers)', unit: 'A',
      x1: 13.413, x2: 16.913, zStart: -25.880, treadRun: 0.8333, risers: 15,
      yStart: Y0, yEnd: L.secondFloor, direction: -1, railSide: 'left', fullRail: true },
    { id: 'f1_stair_b', name: 'Unit B Stairs 1st→2nd (15 Risers)', unit: 'B',
      x1: 17.747, x2: 21.247, zStart: -25.880, treadRun: 0.8333, risers: 15,
      yStart: Y0, yEnd: L.secondFloor, direction: -1, railSide: 'right', fullRail: true },
  ],

  // 6. REAR DECK RAILINGS (42" Code-Compliant Guardrails, Sheet A1 Rear Elev)
  railings: [
    // Unit A Rear Deck 3-sided guardrail + center divider
    { id: 'rail_deck_a1', kind: 'metalPicket', isDeck: true, pts: [[5.35, -54.75], [5.35, -62.95], [16.95, -62.95], [16.95, -54.75]], y: DECK_Y, height: 3.5 },
    // Unit B Rear Deck 3-sided guardrail
    { id: 'rail_deck_b1', kind: 'metalPicket', isDeck: true, pts: [[17.70, -54.75], [17.70, -62.95], [29.30, -62.95], [29.30, -54.75]], y: DECK_Y, height: 3.5 },
    // Open-to-below stairwell guardrails along kitchen/hall edges
    { id: 'rail_f1_stair_a', kind: 'metalPicket', pts: [[13.30, -25.88], [13.30, -37.65]], y: Y0, height: 3.0 },
    { id: 'rail_f1_stair_b', kind: 'metalPicket', pts: [[21.35, -25.88], [21.35, -37.65]], y: Y0, height: 3.0 },
  ],

  // 7. BUILT-INS (Unit A Rev 2026_Dec Option 2 + Unit B Original Plans)
  builtIns: [
    // Front Bay Window Seat (Unit A seat removed per IMG_2242.heic; Unit B kept)
    { id: 'f1_seat_b', kind: 'windowSeat', label: 'Unit B Living Bay Window Seat', unit: 'B',
      x1: 19.247, x2: 31.787, z1: -0.880, z2: 1.453, y1: Y0, height: 1.65 },

    // Unit A Living Room Fireplace Wall (SW Sanctuary Plaster + Flanking Oak Cabinets & Arched Niches + Wood-Slat Tray Ceiling!)
    { id: 'f1_lfp_a', kind: 'fireplaceChase', label: 'Unit A Living Fireplace (SW Sanctuary Plaster)', unit: 'A', bodyMat: 'interior',
      x1: 15.247, x2: 16.913, z1: -11.380, z2: -5.880, y1: Y0, y2: Y1, faceDir: -1 },
    { id: 'f1_larch_a1', kind: 'livingArches', label: 'Unit A Living Front Built-In & Arched Niche', unit: 'A',
      x1: 15.247, x2: 16.913, z1: -5.880, z2: -1.380, y1: Y0 },
    { id: 'f1_larch_a2', kind: 'livingArches', label: 'Unit A Living Rear Built-In & Arched Niche', unit: 'A',
      x1: 15.247, x2: 16.913, z1: -15.880, z2: -11.380, y1: Y0 },
    { id: 'f1_tray_a', kind: 'trayCeiling', label: 'Unit A Living Curved Wood-Slat Tray Ceiling', unit: 'A',
      x1: -1.460, x2: 15.247, z1: -15.500, z2: -0.880, inX1: 1.000, inX2: 13.000, inZ1: -13.500, inZ2: -3.000,
      y1: Y1 - 0.750, y2: Y1 },
    { id: 'f1_lfp_b', kind: 'fireplaceChase', label: 'Unit B Living Room Fireplace', unit: 'B',
      x1: 17.747, x2: 19.413, z1: -11.380, z2: -5.880, y1: Y0, y2: Y1, faceDir: +1 },

    // Family Room Fireplaces (Unit A: Epodex Cappuccino Microcement + 12'-1" Dark Walnut Hearth Ledge!)
    { id: 'f1_ffp_a', kind: 'fireplaceChase', label: 'Unit A Family Fireplace (Cappuccino Microcement)', unit: 'A', bodyMat: 'microcement',
      x1: -1.460, x2: -0.850, z1: -51.007, z2: -45.340, y1: Y0, y2: Y1, faceDir: +1 },
    { id: 'f1_fhearth_a', kind: 'boxTrim', label: 'Unit A Family 12\'-1" Dark Walnut Hearth Ledge', unit: 'A', material: 'walnutDark',
      x1: -1.460, x2: -0.210, z1: -54.133, z2: -42.050, y1: Y0 + 1.000, y2: Y0 + 1.250 },
    { id: 'f1_ffp_b', kind: 'fireplaceChase', label: 'Unit B Family Room Fireplace', unit: 'B',
      x1: 34.850, x2: 35.453, z1: -51.007, z2: -45.340, y1: Y0, y2: Y1, faceDir: -1 },

    // UNIT A REVISED KITCHEN (24 Marion Left rev.pdf + Option 2: Tafisa Prodigy Lowers, Salt of the Earth Uppers, Aston Natural Perim, Breccia Imperiale Island!)
    // 181" (15'-1") Straight Left Wall Run (Z = -27.423 .. -42.423)
    { id: 'f1_kpant_tall_a', kind: 'boxTrim', label: 'Unit A 14" Tall Utility Pantry (Salt of the Earth)', unit: 'A', material: 'walnutSalt',
      x1: -1.460, x2: 0.623, z1: -28.590, z2: -27.423, y1: Y0, y2: Y0 + 8.833 },
    { id: 'f1_kref_a', kind: 'appliance', label: 'Unit A 36¾" Built-In Refrigerator', unit: 'A',
      x1: -1.460, x2: 0.790, z1: -31.653, z2: -28.590, y1: Y0, height: 7.000 },
    { id: 'f1_kref_up_a', kind: 'boxTrim', label: 'Unit A Over-Fridge Cabinet (Salt of the Earth)', unit: 'A', material: 'walnutSalt',
      x1: -1.460, x2: 0.623, z1: -31.653, z2: -28.590, y1: Y0 + 7.000, y2: Y0 + 8.833 },
    { id: 'f1_kbase_a1', kind: 'cabinetCounter', label: 'Unit A 30¼" Base (Prodigy + Aston Natural)', unit: 'A', baseMat: 'cabinetWood', topMat: 'counterQuartz',
      x1: -1.460, x2: 0.623, z1: -34.173, z2: -31.653, y1: Y0, height: 3.000 },
    { id: 'f1_kback_a1', kind: 'boxTrim', label: 'Unit A Aston Natural Quartzite Backsplash', unit: 'A', material: 'counterQuartz', noEdge: true, shadow: false,
      x1: -1.460, x2: -1.380, z1: -42.423, z2: -31.653, y1: Y0 + 3.000, y2: Y0 + 4.750 },
    { id: 'f1_kup_a1', kind: 'boxTrim', label: 'Unit A Stacked Uppers (Salt of the Earth)', unit: 'A', material: 'walnutSalt',
      x1: -1.460, x2: -0.377, z1: -34.173, z2: -31.653, y1: Y0 + 4.750, y2: Y0 + 8.833 },
    { id: 'f1_kran_a', kind: 'appliance', label: 'Unit A 36" Wolf Range / Oven', unit: 'A',
      x1: -1.460, x2: 0.790, z1: -37.173, z2: -34.173, y1: Y0, height: 3.050 },
    { id: 'f1_khood_a', kind: 'boxTrim', label: 'Unit A 36" Box Range Hood (Salt of the Earth)', unit: 'A', material: 'walnutSalt',
      x1: -1.460, x2: 0.290, z1: -37.173, z2: -34.173, y1: Y0 + 5.583, y2: Y0 + 8.833 },
    { id: 'f1_kbase_a2', kind: 'cabinetCounter', label: 'Unit A 63" Base Run (Prodigy + Aston Natural)', unit: 'A', baseMat: 'cabinetWood', topMat: 'counterQuartz',
      x1: -1.460, x2: 0.623, z1: -42.423, z2: -37.173, y1: Y0, height: 3.000 },
    { id: 'f1_kup_a2', kind: 'boxTrim', label: 'Unit A 63" Stacked Uppers (Salt of the Earth)', unit: 'A', material: 'walnutSalt',
      x1: -1.460, x2: -0.377, z1: -42.423, z2: -37.173, y1: Y0 + 4.750, y2: Y0 + 8.833 },
    // 133" (11'-1") Revised Kitchen Island (Prodigy Base + Breccia Imperiale Espresso Stone Top + SB36 Undermount Sink!)
    { id: 'f1_kisl_a', kind: 'cabinetCounter', label: 'Unit A 133" Kitchen Island (Prodigy + Breccia Imperiale)', unit: 'A', baseMat: 'cabinetWood', topMat: 'brecciaStone',
      x1: 4.123, x2: 7.623, z1: -41.923, z2: -30.840, y1: Y0, height: 3.000,
      sink: { x1: 4.35, x2: 5.90, z1: -37.590, z2: -34.590 } },
    // 123" (10'-3") Left Kitchen Pantry Base-Only Run along Family Room Party Wall (24 Marion Left Kitchen Pantry 2.pdf!)
    { id: 'f1_kpant_123_a', kind: 'cabinetCounter', label: 'Unit A 123" Base Pantry Run (Prodigy + Aston Natural)', unit: 'A', baseMat: 'cabinetWood', topMat: 'counterQuartz',
      x1: 14.830, x2: 16.913, z1: -54.133, z2: -43.883, y1: Y0, height: 3.000 },

    // Unit B Kitchen Perimeter, Range, Sink, Refrig & 9'-2" Island
    { id: 'f1_kcnt_b', kind: 'cabinetCounter', label: 'Unit B Kitchen Perimeter Counter & Sink', unit: 'B',
      x1: 33.373, x2: 35.453, z1: -41.673, z2: -29.420, y1: Y0, height: 3.0,
      sink: { x1: 33.65, x2: 35.20, z1: -33.20, z2: -30.50 } },
    { id: 'f1_kran_b', kind: 'appliance', label: 'Unit B Gas Range / Oven', unit: 'B',
      x1: 33.200, x2: 35.453, z1: -39.840, z2: -37.340, y1: Y0, height: 3.05 },
    { id: 'f1_kref_b', kind: 'appliance', label: 'Unit B Refrigerator / Freezer', unit: 'B',
      x1: 27.207, x2: 30.453, z1: -29.340, z2: -27.340, y1: Y0, height: 7.0 },
    { id: 'f1_kcab_b2', kind: 'cabinetCounter', label: 'Unit B Pantry & Wall Counter', unit: 'B',
      x1: 30.453, x2: 33.373, z1: -29.420, z2: -27.340, y1: Y0, height: 3.0 },
    { id: 'f1_kisl_b', kind: 'cabinetCounter', label: 'Unit B Kitchen Island (9\'-2" × 3\'-0")', unit: 'B',
      x1: 27.373, x2: 30.373, z1: -41.673, z2: -32.507, y1: Y0, height: 3.0 },

    // Powder Room Fixtures (Unit A: Dark Ceppo Terrazzo full-height walls + Floating Fluted Oak Vanity!)
    { id: 'f1_pwd_w_a1', kind: 'boxTrim', label: 'Unit A Powder Ceppo Terrazzo West Wall', unit: 'A', material: 'tileCeppoDark', noEdge: true, shadow: false,
      x1: 11.413, x2: 11.470, z1: -21.587, z2: -16.753, y1: Y0, y2: Y1 },
    { id: 'f1_pwd_w_a2', kind: 'boxTrim', label: 'Unit A Powder Ceppo Terrazzo East Wall', unit: 'A', material: 'tileCeppoDark', noEdge: true, shadow: false,
      x1: 16.855, x2: 16.913, z1: -21.587, z2: -16.753, y1: Y0, y2: Y1 },
    { id: 'f1_pwd_w_a3', kind: 'boxTrim', label: 'Unit A Powder Ceppo Terrazzo Front Wall', unit: 'A', material: 'tileCeppoDark', noEdge: true, shadow: false,
      x1: 11.413, x2: 16.913, z1: -16.810, z2: -16.753, y1: Y0, y2: Y1 },
    { id: 'f1_pvan_a', kind: 'vanity', label: 'Unit A Floating Fluted Oak Powder Vanity', unit: 'A', baseMat: 'cabinetWood',
      x1: 14.080, x2: 16.913, z1: -18.587, z2: -16.753, y1: Y0 + 1.000, height: 2.000 },
    { id: 'f1_pwc_a', kind: 'toilet', label: 'Unit A Powder WC', unit: 'A',
      x: 12.60, z: -18.10, y1: Y0, rotY: Math.PI / 2 },
    { id: 'f1_pvan_b', kind: 'vanity', label: 'Unit B Powder Lavatory', unit: 'B',
      x1: 17.747, x2: 20.580, z1: -18.587, z2: -16.753, y1: Y0, height: 2.83 },
    { id: 'f1_pwc_b', kind: 'toilet', label: 'Unit B Powder WC', unit: 'B',
      x: 22.05, z: -18.10, y1: Y0, rotY: Math.PI / 2 },

    // Rear 1st-Floor Deck Center Privacy Divider Wall + Trim Cap (5'-0" above deck, Sheet A1 Rear Elev!)
    { id: 'f1_deck_divider', kind: 'deckDivider', label: 'Rear Deck 5\'-0" Privacy Divider Wall (Sheet A1)', unit: 'common',
      x1: 17.040, x2: 17.620, z1: -63.087, z2: -54.673, y1: DECK_Y, y2: 14.871, capY2: 15.004, capPad: 0.10 },
  ],

  rooms: [
    { id: 'f1_liv_a', name: 'Living Room (A)', unit: 'A', planDim: '18\'-4½" × 15\'-5"', center: [6.8, -8.5], y: Y0 },
    { id: 'f1_din_a', name: 'Dining Room (A)', unit: 'A', planDim: '12\'-6" × 11\'-0"', center: [4.8, -21.0], y: Y0 },
    { id: 'f1_kit_a', name: 'Kitchen (A)', unit: 'A', planDim: '14\'-10½" × 14\'-8"', center: [5.5, -36.5], y: Y0 },
    { id: 'f1_fam_a', name: 'Family Room (A)', unit: 'A', planDim: '18\'-4½" × 12\'-0½"', center: [7.0, -48.5], y: Y0 },
    { id: 'f1_liv_b', name: 'Living Room (B)', unit: 'B', planDim: '17\'-8½" × 15\'-5"', center: [27.5, -8.5], y: Y0 },
    { id: 'f1_din_b', name: 'Dining Room (B)', unit: 'B', planDim: '11\'-10" × 11\'-0"', center: [29.2, -21.0], y: Y0 },
    { id: 'f1_kit_b', name: 'Kitchen (B)', unit: 'B', planDim: '14\'-2½" × 14\'-8"', center: [28.5, -36.5], y: Y0 },
    { id: 'f1_fam_b', name: 'Family Room (B)', unit: 'B', planDim: '17\'-8½" × 12\'-3¾"', center: [27.0, -48.5], y: Y0 },
  ],
};
