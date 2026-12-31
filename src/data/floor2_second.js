/**
 * FLOOR 2: SECOND FLOOR (MASTER SUITES, INTERLOCKING Z-WALL WICS, BEDROOMS, BATHS, LAUNDRIES)
 * Extracted directly from Sheet A4 Right (1/4"=1'-0", 18.0 pt/ft) and Sheet A1 Elevations (13.5 pt/ft).
 * Finished Floor = +20.500' (270.17'), Clear Ceiling = +29.500' (279.17', 9'-0" clear).
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.secondFloor;   // +20.500'
const Y1 = L.secondCeiling; // +29.500'

export const FLOOR2_SECOND = {
  id: 'floor2',
  name: 'Second Floor (Sheet A4)',
  shortName: '2nd Floor',
  baseElev: Y0,
  ceilingElev: Y1,
  topElev: L.atticFloor,

  // 1. FLOOR SLABS (1'-2" I-joist assembly + Select Red Oak + Bath/Laundry Tile, stairwells open!)
  slabs: [
    // Unit A main oak deck (inset 0.06' inside exterior cladding!)
    { id: 'f2_main_a_left', label: 'Unit A 2nd Floor Oak Deck', unit: 'A', material: 'woodFloor',
      x1: -1.940, x2: 13.333, z1: -54.613, z2: -0.393, yTop: Y0, thickness: 1.14 },
    { id: 'f2_main_a_front', label: 'Unit A 2nd Floor Front & WIC', unit: 'A', material: 'woodFloor',
      x1: 0.060, x2: 17.333, z1: -25.880, z2: -0.060, yTop: Y0, thickness: 1.14 },
    { id: 'f2_bay_a', label: 'Unit A 2nd FL Bay Floor', unit: 'A', material: 'woodFloor',
      x1: 3.727, x2: 17.333, z1: -0.060, z2: 1.940, yTop: Y0, thickness: 1.14 },
    { id: 'f2_main_a_rear', label: 'Unit A 2nd FL Behind Stair', unit: 'A', material: 'woodFloor',
      x1: 13.333, x2: 17.333, z1: -54.613, z2: -37.713, yTop: Y0, thickness: 1.14 },
    // Tile overlays Unit A (Master Bath: Cream Porcelain w/ Travertine Inlay; Rear Bath: Cream Terrazzo!)
    { id: 'f2_mbath_a', label: 'Unit A Master Bath Floor (Cream Porcelain + Travertine Inlay)', unit: 'A', material: 'tileMasterFloor',
      x1: -1.460, x2: 9.420, z1: -25.960, z2: -16.047, yTop: Y0 + 0.02, thickness: 0.06 },
    { id: 'f2_laun_a', label: 'Unit A Laundry Tile', unit: 'A', material: 'tileLight',
      x1: 9.793, x2: 16.920, z1: -21.713, z2: -16.087, yTop: Y0 + 0.02, thickness: 0.06 },
    { id: 'f2_rbath_a', label: 'Unit A Rear Hall Bath Floor (Cream Terrazzo)', unit: 'A', material: 'tileTerrazzoCream',
      x1: 11.253, x2: 16.920, z1: -54.133, z2: -45.587, yTop: Y0 + 0.02, thickness: 0.06 },

    // Unit B main oak deck (inset 0.06' inside exterior cladding!)
    { id: 'f2_main_b_right', label: 'Unit B 2nd Floor Oak Deck', unit: 'B', material: 'woodFloor',
      x1: 21.333, x2: 35.940, z1: -54.613, z2: -0.060, yTop: Y0, thickness: 1.14 },
    { id: 'f2_main_b_front', label: 'Unit B 2nd Floor Front & WIC', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 21.333, z1: -25.880, z2: -0.060, yTop: Y0, thickness: 1.14 },
    { id: 'f2_bay_b', label: 'Unit B 2nd FL Bay Floor', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 32.273, z1: -0.060, z2: 1.940, yTop: Y0, thickness: 1.14 },
    { id: 'f2_main_b_rear', label: 'Unit B 2nd FL Behind Stair', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 21.333, z1: -54.613, z2: -37.713, yTop: Y0, thickness: 1.14 },
    // Tile overlays Unit B
    { id: 'f2_mbath_b', label: 'Unit B Master Bath Tile', unit: 'B', material: 'tileBath',
      x1: 25.253, x2: 35.460, z1: -25.960, z2: -16.047, yTop: Y0 + 0.02, thickness: 0.06 },
    { id: 'f2_laun_b', label: 'Unit B Laundry Tile', unit: 'B', material: 'tileLight',
      x1: 17.753, x2: 24.873, z1: -21.713, z2: -16.087, yTop: Y0 + 0.02, thickness: 0.06 },
    { id: 'f2_rbath_b', label: 'Unit B Rear Bath Tile', unit: 'B', material: 'tileBath',
      x1: 17.753, x2: 23.420, z1: -54.133, z2: -45.587, yTop: Y0 + 0.02, thickness: 0.06 },
  ],

  // 2. WALLS WITH EXACT PUNCHED OPENINGS
  walls: [
    // --- FRONT EXTERIOR BRICK WINGS + HARDIE BAY (continuous across rim joists!) ---
    {
      id: 'f2_front_brick_a', name: '2nd FL Front Brick Wing — Unit A', kind: 'exteriorBrick', unit: 'A',
      axis: 'x', z1: -0.880, z2: 0.000, x1: 0.000, x2: 3.667, y1: L.firstCeiling, y2: L.atticFloor - 0.15,
      openings: [
        // Andersen C14 (2'-0" W × 4'-0" H, sill +3'-0", head +7'-0" per Front Elev A1)
        { id: 'op_f2_fa', a1: 1.007, a2: 3.007, y1: Y0 + 3.000, y2: Y0 + 7.000 },
      ],
    },
    { id: 'f2_front_cant_a', name: '2nd FL Left Cantilever Return', kind: 'exteriorHardie', unit: 'A',
      axis: 'x', z1: -0.880, z2: -0.333, x1: -2.000, x2: 0.000, y1: L.firstCeiling, y2: L.atticFloor - 0.15, openings: [] },
    {
      id: 'f2_front_brick_b', name: '2nd FL Front Brick Wing — Unit B', kind: 'exteriorBrick', unit: 'B',
      axis: 'x', z1: -0.880, z2: 0.000, x1: 32.333, x2: 36.000, y1: L.firstCeiling, y2: L.atticFloor - 0.15,
      openings: [
        { id: 'op_f2_fb', a1: 33.000, a2: 35.000, y1: Y0 + 3.000, y2: Y0 + 7.000 },
      ],
    },
    { id: 'f2_bay_side_a', name: '2nd FL Front Bay Left Cheek', kind: 'exteriorHardie', unit: 'A',
      axis: 'z', x1: 3.667, x2: 4.207, z1: -0.333, z2: 2.000, y1: L.firstCeiling, y2: L.atticFloor - 0.15, openings: [] },
    { id: 'f2_bay_side_b', name: '2nd FL Front Bay Right Cheek', kind: 'exteriorHardie', unit: 'B',
      axis: 'z', x1: 31.793, x2: 32.333, z1: -0.333, z2: 2.000, y1: L.firstCeiling, y2: L.atticFloor - 0.15, openings: [] },
    {
      id: 'f2_bay_front', name: '2nd FL Front Bay Wall (Hardie)', kind: 'exteriorHardie', unit: 'common',
      axis: 'x', z1: 1.453, z2: 2.000, x1: 4.207, x2: 31.793, y1: L.firstCeiling, y2: L.atticFloor - 0.15,
      openings: [
        { id: 'op_f2_baya', a1: 5.500, a2: 13.540, y1: Y0 + 0.583, y2: Y0 + 7.750 },
        { id: 'op_f2_bayb', a1: 21.873, a2: 30.500, y1: Y0 + 0.583, y2: Y0 + 7.750 },
      ],
    },
    // Dark charcoal fascia trim band at top of 2nd FL front bay (under roof balcony slab)
    { id: 'f2_bay_cornice', name: '2nd FL Front Balcony Fascia Band', kind: 'metalAccent', unit: 'common',
      axis: 'x', z1: 1.920, z2: 2.150, x1: 3.550, x2: 32.450, y1: Y1, y2: L.atticFloor + 0.08, openings: [] },

    // --- LEFT & RIGHT SIDE WALLS (HARDIE PANEL) ---
    {
      id: 'f2_ext_left', name: '2nd FL Left Wall — Unit A (Hardie)', kind: 'exteriorHardie', unit: 'A',
      axis: 'z', x1: -2.000, x2: -1.460, z1: -54.673, z2: -0.333, y1: L.firstCeiling, y2: L.roofEave,
      openings: [
        { id: 'op_f2_la1', a1: -19.920, a2: -17.587, y1: Y0 + 3.000, y2: Y0 + 7.000 }, // Master Bath CW14 Tempered
        { id: 'op_f2_la2', a1: -35.173, a2: -30.507, y1: Y0 + 2.583, y2: Y0 + 7.000 }, // Mid Bed CW245 Egress
      ],
    },
    {
      id: 'f2_ext_right', name: '2nd FL Right Wall — Unit B (Hardie)', kind: 'exteriorHardie', unit: 'B',
      axis: 'z', x1: 35.460, x2: 36.000, z1: -54.673, z2: 0.000, y1: L.firstCeiling, y2: L.roofEave,
      openings: [
        { id: 'op_f2_rb1', a1: -19.920, a2: -17.587, y1: Y0 + 3.000, y2: Y0 + 7.000 },
        { id: 'op_f2_rb2', a1: -35.173, a2: -30.507, y1: Y0 + 2.583, y2: Y0 + 7.000 },
      ],
    },

    // --- REAR EXTERIOR WALL (HARDIE PANEL, 4 WINDOWS) ---
    {
      id: 'f2_ext_rear', name: '2nd FL Rear Wall (Hardie, 38\'-0")', kind: 'exteriorHardie', unit: 'common',
      axis: 'x', z1: -54.673, z2: -54.133, x1: -1.460, x2: 35.460, y1: L.firstCeiling, y2: L.roofEave,
      openings: [
        { id: 'op_f2_ra1', a1: 3.000,  a2: 7.667,  y1: Y0 + 2.583, y2: Y0 + 7.000 }, // Rear Bed A CW245 Egress
        { id: 'op_f2_ra2', a1: 11.667, a2: 13.833, y1: Y0 + 4.000, y2: Y0 + 7.000 }, // Rear Bath A C13
        { id: 'op_f2_rb1', a1: 20.833, a2: 23.000, y1: Y0 + 4.000, y2: Y0 + 7.000 }, // Rear Bath B C13
        { id: 'op_f2_rb2', a1: 27.000, a2: 31.667, y1: Y0 + 2.583, y2: Y0 + 7.000 }, // Rear Bed B CW245 Egress
      ],
    },

    // --- 2-HR PARTY WALL (REAR STRAIGHT + FRONT S-CURVE INTERLOCKING WICS!) ---
    { id: 'f2_party_rear', name: '2nd FL 2-Hr Party Wall (Rear)', kind: 'partyWall', unit: 'common',
      axis: 'z', x1: 16.920, x2: 17.753, z1: -54.133, z2: -15.500, y1: Y0, y2: Y1, openings: [] },
    // S-curve 2-hr Fire Separation around the interlocking Master Walk-In Closets!
    { id: 'f2_wic_back', name: 'Master WIC 2-Hr Rear Separation Wall', kind: 'partyWall', unit: 'common',
      axis: 'x', z1: -15.500, z2: -15.040, x1: 13.960, x2: 21.127, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_wic_west', name: 'Master WIC West Wall (Unit A Entry)', kind: 'partyWall', unit: 'A',
      axis: 'z', x1: 13.960, x2: 14.420, z1: -15.040, z2: 1.453, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_wica', a1: -3.713, a2: -1.213, y1: Y0, y2: Y0 + 7.000 }] }, // Unit A Front WIC 30"x84"
    { id: 'f2_wic_mid', name: 'Interlocking Master WIC 2-Hr Divider Wall', kind: 'partyWall', unit: 'common',
      axis: 'x', z1: -7.253, z2: -6.793, x1: 14.420, x2: 20.667, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_wic_east', name: 'Master WIC East Wall (Unit B Entry)', kind: 'partyWall', unit: 'B',
      axis: 'z', x1: 20.667, x2: 21.127, z1: -15.040, z2: 1.453, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_wicb', a1: -13.460, a2: -10.960, y1: Y0, y2: Y0 + 7.000 }] }, // Unit B Rear WIC 30"x84"

    // =========================================================================
    // UNIT A INTERIOR PARTITIONS (Exact Sheet A4 Right Vectors)
    // =========================================================================
    // Master Bed / Master Bath Wall (Z=-16.047..-15.500, X=-1.460..13.960)
    { id: 'f2_a_mb_wall', name: 'Unit A Master Bed / Bath & Entry Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -16.047, z2: -15.500, x1: -1.460, x2: 13.960, y1: Y0, y2: Y1,
      openings: [
        { id: 'op_f2_mbatha', a1: 2.253, a2: 4.753, y1: Y0, y2: Y0 + 7.000 },   // Master Bath 30"x84"
        { id: 'op_f2_mbeda',  a1: 10.373, a2: 13.040, y1: Y0, y2: Y0 + 7.000 }, // Master Bed Entry 32"x84"
      ] },
    // Master Bath East Wall (separating Bath from Laundry Hall, X=9.420..9.793)
    { id: 'f2_a_hall_w1', name: 'Unit A Master Bath / Hall Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 9.420, x2: 9.793, z1: -22.753, z2: -16.047, y1: Y0, y2: Y1, openings: [] },
    // Mid Linen + Mid Bed Hall Wall (X=9.420..9.793, Z=-42.213..-25.420)
    { id: 'f2_a_hall_w2', name: 'Unit A Hallway West Wall (Linen & Bedrooms)', kind: 'interior', unit: 'A',
      axis: 'z', x1: 9.420, x2: 9.793, z1: -45.587, z2: -22.753, y1: Y0, y2: Y1,
      openings: [
        { id: 'op_f2_lina1', a1: -25.420, a2: -22.753, y1: Y0, y2: Y0 + 7.000 }, // Mid Linen 32"x84"
        { id: 'op_f2_bed2a', a1: -38.840, a2: -36.173, y1: Y0, y2: Y0 + 7.000 }, // Mid Bed 32"x84"
        { id: 'op_f2_bed1a', a1: -44.880, a2: -42.213, y1: Y0, y2: Y0 + 7.000 }, // Rear Bed 32"x84"
      ] },
    // Master Bath / Mid Bed Partition (Z=-26.340..-25.960)
    { id: 'f2_a_mb_rear', name: 'Unit A Master Bath / Mid Bedroom Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -26.340, z2: -25.960, x1: -1.460, x2: 9.420, y1: Y0, y2: Y1, openings: [] },
    // Master Bath Shower/Linen Divider (X=7.293..7.667, Z=-25.96..-21.75)
    { id: 'f2_a_lin_w', name: 'Unit A Mid Linen Side Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 7.293, x2: 7.667, z1: -25.960, z2: -21.753, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_a_lin_f', name: 'Unit A Mid Linen Front Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -22.127, z2: -21.753, x1: 7.293, x2: 9.420, y1: Y0, y2: Y1, openings: [] },
    // Laundry Enclosure Unit A (Z=-22.087..-16.087, X=13.373..16.920)
    { id: 'f2_a_laun_r', name: 'Unit A Laundry Rear Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -22.087, z2: -21.713, x1: 13.373, x2: 16.920, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_a_laun_w', name: 'Unit A Laundry Door Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 13.373, x2: 13.753, z1: -21.713, z2: -16.087, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_launa', a1: -21.380, a2: -16.380, y1: Y0, y2: Y0 + 7.000 }] }, // (2)-30"x84" louvered

    // Back-to-Back Closets between Mid Bed & Rear Bed (Z=-41.920..-39.173)
    { id: 'f2_a_cl_rear', name: 'Unit A Rear Bedroom Closet Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -41.920, z2: -41.547, x1: -1.460, x2: 9.420, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_clra', a1: 4.793, a2: 8.793, y1: Y0, y2: Y0 + 7.000 }] }, // (2)-24"x84"
    { id: 'f2_a_cl_mid', name: 'Unit A Closet Center Divider', kind: 'interior', unit: 'A',
      axis: 'z', x1: 3.793, x2: 4.167, z1: -41.547, z2: -39.547, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_a_cl_front', name: 'Unit A Mid Bedroom Closet Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -39.547, z2: -39.173, x1: -1.460, x2: 9.420, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_clma', a1: -0.833, a2: 3.167, y1: Y0, y2: Y0 + 7.000 }] }, // (2)-24"x84"

    // Rear Bathroom & Rear Linen Unit A
    { id: 'f2_a_rbath_w', name: 'Unit A Rear Bath West Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 10.873, x2: 11.253, z1: -54.133, z2: -45.587, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_a_rbath_f', name: 'Unit A Rear Bath Entry Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -45.587, z2: -45.213, x1: 9.420, x2: 16.920, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_rbatha', a1: 11.540, a2: 14.040, y1: Y0, y2: Y0 + 7.000 }] }, // 30"x84"
    { id: 'f2_a_rlin_w', name: 'Unit A Rear Linen Front/Side Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 14.707, x2: 15.087, z1: -45.213, z2: -41.547, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_rlina', a1: -44.820, a2: -42.320, y1: Y0, y2: Y0 + 7.000 }] }, // 30"x84"
    { id: 'f2_a_rlin_f', name: 'Unit A Rear Linen South Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -41.920, z2: -41.547, x1: 14.707, x2: 16.920, y1: Y0, y2: Y1, openings: [] },

    // =========================================================================
    // UNIT B INTERIOR PARTITIONS (Exact Sheet A4 Right Vectors)
    // =========================================================================
    { id: 'f2_b_mb_wall', name: 'Unit B Master Bed / Bath & Entry Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -16.047, z2: -15.500, x1: 21.127, x2: 35.460, y1: Y0, y2: Y1,
      openings: [
        { id: 'op_f2_mbedb',  a1: 21.627, a2: 24.293, y1: Y0, y2: Y0 + 7.000 }, // Master Bed Entry 32"x84"
        { id: 'op_f2_mbathb', a1: 29.293, a2: 31.793, y1: Y0, y2: Y0 + 7.000 }, // Master Bath 30"x84"
      ] },
    { id: 'f2_b_hall_e1', name: 'Unit B Master Bath / Hall Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 24.873, x2: 25.253, z1: -22.753, z2: -16.047, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_b_hall_e2', name: 'Unit B Hallway East Wall (Linen & Bedrooms)', kind: 'interior', unit: 'B',
      axis: 'z', x1: 24.873, x2: 25.253, z1: -45.587, z2: -22.753, y1: Y0, y2: Y1,
      openings: [
        { id: 'op_f2_linb1', a1: -25.420, a2: -22.753, y1: Y0, y2: Y0 + 7.000 },
        { id: 'op_f2_bed2b', a1: -38.840, a2: -36.173, y1: Y0, y2: Y0 + 7.000 },
        { id: 'op_f2_bed1b', a1: -44.880, a2: -42.213, y1: Y0, y2: Y0 + 7.000 },
      ] },
    { id: 'f2_b_mb_rear', name: 'Unit B Master Bath / Mid Bedroom Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -26.340, z2: -25.960, x1: 25.253, x2: 35.460, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_b_lin_e', name: 'Unit B Mid Linen Side Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 27.000, x2: 27.373, z1: -25.960, z2: -21.753, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_b_lin_f', name: 'Unit B Mid Linen Front Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -22.127, z2: -21.753, x1: 25.253, x2: 27.373, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_b_laun_r', name: 'Unit B Laundry Rear Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -22.087, z2: -21.713, x1: 17.753, x2: 21.293, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_b_laun_e', name: 'Unit B Laundry Door Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 20.920, x2: 21.293, z1: -21.713, z2: -16.087, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_launb', a1: -21.380, a2: -16.380, y1: Y0, y2: Y0 + 7.000 }] },

    { id: 'f2_b_cl_rear', name: 'Unit B Rear Bedroom Closet Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -41.920, z2: -41.547, x1: 25.253, x2: 35.460, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_clrb', a1: 31.000, a2: 35.000, y1: Y0, y2: Y0 + 7.000 }] },
    { id: 'f2_b_cl_mid', name: 'Unit B Closet Center Divider', kind: 'interior', unit: 'B',
      axis: 'z', x1: 30.167, x2: 30.540, z1: -41.547, z2: -39.547, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_b_cl_front', name: 'Unit B Mid Bedroom Closet Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -39.547, z2: -39.173, x1: 25.253, x2: 35.460, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_clmb', a1: 25.713, a2: 29.713, y1: Y0, y2: Y0 + 7.000 }] },

    { id: 'f2_b_rbath_e', name: 'Unit B Rear Bath East Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 23.420, x2: 23.793, z1: -54.133, z2: -45.587, y1: Y0, y2: Y1, openings: [] },
    { id: 'f2_b_rbath_f', name: 'Unit B Rear Bath Entry Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -45.587, z2: -45.213, x1: 17.753, x2: 25.253, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_rbathb', a1: 20.627, a2: 23.127, y1: Y0, y2: Y0 + 7.000 }] },
    { id: 'f2_b_rlin_e', name: 'Unit B Rear Linen Entry Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 19.587, x2: 19.960, z1: -45.213, z2: -41.547, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f2_rlinb', a1: -44.820, a2: -42.320, y1: Y0, y2: Y0 + 7.000 }] },
    { id: 'f2_b_rlin_f', name: 'Unit B Rear Linen South Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -41.920, z2: -41.547, x1: 17.753, x2: 19.960, y1: Y0, y2: Y1, openings: [] },
  ],

  // 3. ALL 26 ANIMATED INTERIOR DOORS ON FLOOR 2 (Exact vector hinges & swing arcs!)
  doors: [
    // Unit A Doors (13 leaves)
    { id: 'D2-A1', name: 'Unit A Master Bedroom Entry Door', unit: 'A', type: 'interior', callout: '32" × 84" Master Entry',
      hinge: [13.040, -15.500], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2, swingNote: 'Swings inward (+Z) into Master Bedroom' },
    { id: 'D2-A2', name: 'Unit A Master Walk-In Closet Door', unit: 'A', type: 'interior', callout: '30" × 84" WIC Door',
      hinge: [13.960, -1.213], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings outward (-X) into Master Bedroom' },
    { id: 'D2-A3', name: 'Unit A Master Bath Door', unit: 'A', type: 'interior', callout: '30" × 84" Master Bath',
      hinge: [2.253, -16.047], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: Math.PI / 2, swingNote: 'Swings inward (-Z) into Master Bath' },
    { id: 'D2-A4L', name: 'Unit A Laundry Louvered Door (Rear)', unit: 'A', type: 'louvered', callout: '(2)-30" × 84" Louvered Pair',
      hinge: [13.373, -21.380], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (-X) into Laundry Hall' },
    { id: 'D2-A4R', name: 'Unit A Laundry Louvered Door (Front)', unit: 'A', type: 'louvered', callout: '(2)-30" × 84" Louvered Pair',
      hinge: [13.373, -16.380], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings outward (-X) into Laundry Hall' },
    { id: 'D2-A5', name: 'Unit A Mid Hall Linen Closet', unit: 'A', type: 'interior', callout: '32" × 84" Linen Door',
      hinge: [9.793, -25.420], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings outward (+X) into Hallway' },
    { id: 'D2-A6', name: 'Unit A Middle Bedroom Door', unit: 'A', type: 'interior', callout: '32" × 84" Bedroom Door',
      hinge: [9.420, -38.840], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2, swingNote: 'Swings inward (-X) into Middle Bedroom' },
    { id: 'D2-A7L', name: 'Unit A Mid Bed Closet (Left)', unit: 'A', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [-0.833, -39.173], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (+Z) into Middle Bedroom' },
    { id: 'D2-A7R', name: 'Unit A Mid Bed Closet (Right)', unit: 'A', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [3.167, -39.173], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2, swingNote: 'Swings outward (+Z) into Middle Bedroom' },
    { id: 'D2-A8', name: 'Unit A Rear Bedroom Door', unit: 'A', type: 'interior', callout: '32" × 84" Bedroom Door',
      hinge: [9.420, -42.213], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings inward (-X) into Rear Bedroom' },
    { id: 'D2-A9L', name: 'Unit A Rear Bed Closet (Left)', unit: 'A', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [4.793, -41.920], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: Math.PI / 2, swingNote: 'Swings outward (-Z) into Rear Bedroom' },
    { id: 'D2-A9R', name: 'Unit A Rear Bed Closet (Right)', unit: 'A', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [8.793, -41.920], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (-Z) into Rear Bedroom' },
    { id: 'D2-A10', name: 'Unit A Rear Hall Bath Door', unit: 'A', type: 'interior', callout: '30" × 84" Bath Door',
      hinge: [11.540, -45.587], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: Math.PI / 2, swingNote: 'Swings inward (-Z) into Rear Bathroom' },
    { id: 'D2-A11', name: 'Unit A Rear Linen Closet', unit: 'A', type: 'interior', callout: '30" × 84" Linen Door',
      hinge: [14.707, -44.820], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (-X) into Upper Hall' },

    // Unit B Doors (14 leaves — exact mirror)
    { id: 'D2-B1', name: 'Unit B Master Bedroom Entry Door', unit: 'B', type: 'interior', callout: '32" × 84" Master Entry',
      hinge: [21.627, -15.500], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: -Math.PI / 2, swingNote: 'Swings inward (+Z) into Master Bedroom' },
    { id: 'D2-B2', name: 'Unit B Master Walk-In Closet Door', unit: 'B', type: 'interior', callout: '30" × 84" WIC Door',
      hinge: [21.127, -13.460], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings outward (+X) into Master Bedroom' },
    { id: 'D2-B3', name: 'Unit B Master Bath Door', unit: 'B', type: 'interior', callout: '30" × 84" Master Bath',
      hinge: [31.793, -16.047], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: -Math.PI / 2, swingNote: 'Swings inward (-Z) into Master Bath' },
    { id: 'D2-B4L', name: 'Unit B Laundry Louvered Door (Rear)', unit: 'B', type: 'louvered', callout: '(2)-30" × 84" Louvered Pair',
      hinge: [21.293, -21.380], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings outward (+X) into Laundry Hall' },
    { id: 'D2-B4R', name: 'Unit B Laundry Louvered Door (Front)', unit: 'B', type: 'louvered', callout: '(2)-30" × 84" Louvered Pair',
      hinge: [21.293, -16.380], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (+X) into Laundry Hall' },
    { id: 'D2-B5', name: 'Unit B Mid Hall Linen Closet', unit: 'B', type: 'interior', callout: '32" × 84" Linen Door',
      hinge: [24.873, -25.420], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (-X) into Hallway' },
    { id: 'D2-B6', name: 'Unit B Middle Bedroom Door', unit: 'B', type: 'interior', callout: '32" × 84" Bedroom Door',
      hinge: [25.253, -38.840], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings inward (+X) into Middle Bedroom' },
    { id: 'D2-B7L', name: 'Unit B Mid Bed Closet (Left)', unit: 'B', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [25.713, -39.173], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (+Z) into Middle Bedroom' },
    { id: 'D2-B7R', name: 'Unit B Mid Bed Closet (Right)', unit: 'B', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [29.713, -39.173], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2, swingNote: 'Swings outward (+Z) into Middle Bedroom' },
    { id: 'D2-B8', name: 'Unit B Rear Bedroom Door', unit: 'B', type: 'interior', callout: '32" × 84" Bedroom Door',
      hinge: [25.253, -42.213], width: 2.667, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: -Math.PI / 2, swingNote: 'Swings inward (+X) into Rear Bedroom' },
    { id: 'D2-B9L', name: 'Unit B Rear Bed Closet (Left)', unit: 'B', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [31.000, -41.920], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: 0, swingDelta: Math.PI / 2, swingNote: 'Swings outward (-Z) into Rear Bedroom' },
    { id: 'D2-B9R', name: 'Unit B Rear Bed Closet (Right)', unit: 'B', type: 'interior', callout: '(2)-24" × 84" Closet Pair',
      hinge: [35.000, -41.920], width: 2.000, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: -Math.PI / 2, swingNote: 'Swings outward (-Z) into Rear Bedroom' },
    { id: 'D2-B10', name: 'Unit B Rear Hall Bath Door', unit: 'B', type: 'interior', callout: '30" × 84" Bath Door',
      hinge: [23.127, -45.587], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: -Math.PI / 2, swingNote: 'Swings inward (-Z) into Rear Bathroom' },
    { id: 'D2-B11', name: 'Unit B Rear Linen Closet', unit: 'B', type: 'interior', callout: '30" × 84" Linen Door',
      hinge: [19.960, -44.820], width: 2.500, height: 7.000, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings outward (+X) into Upper Hall' },
  ],

  // 4. ALL 12 ANDERSEN WINDOWS ON FLOOR 2
  windows: [
    // Front Brick Corners (ANDERSEN C14, sill 3'-0", head 7'-0")
    { id: 'W2-FA', name: 'Unit A 2nd FL Front Corner Window', unit: 'A', model: 'ANDERSEN C14',
      wallSide: 'front', axis: 'x', z: -0.44, x1: 1.007, x2: 3.007, sillY: Y0 + 3.000, height: 4.000,
      panes: 1, casement: true, note: '2\'-0" × 4\'-0", sill 3\'-0", head 7\'-0" (A1 Front Elev)' },
    { id: 'W2-FB', name: 'Unit B 2nd FL Front Corner Window', unit: 'B', model: 'ANDERSEN C14',
      wallSide: 'front', axis: 'x', z: -0.44, x1: 33.000, x2: 35.000, sillY: Y0 + 3.000, height: 4.000,
      panes: 1, casement: true, note: '2\'-0" × 4\'-0", sill 3\'-0", head 7\'-0" (A1 Front Elev)' },

    // Front Bay Triple Mulled Units (Egress Master Bedroom!)
    { id: 'W2-BAYA', name: 'Unit A Master Front Bay Triple Window', unit: 'A', model: 'ANDERSEN CW155(E) + P3555 + CW155(E) w/ AW',
      wallSide: 'front', axis: 'x', z: 1.78, x1: 5.500, x2: 13.540, sillY: Y0 + 0.583, height: 7.167,
      panes: 3, paneSplits: [7.833, 11.247], transomY: Y0 + 2.333, casement: true,
      note: '8\'-0½" × 7\'-2" egress bay w/ tempered bottom awnings' },
    { id: 'W2-BAYB', name: 'Unit B Master Front Bay Triple Window', unit: 'B', model: 'ANDERSEN CW155(E) + P4055 + CW155(E) w/ AW',
      wallSide: 'front', axis: 'x', z: 1.78, x1: 21.873, x2: 30.500, sillY: Y0 + 0.583, height: 7.167,
      panes: 3, paneSplits: [24.167, 28.167], transomY: Y0 + 2.333, casement: true,
      note: '8\'-7½" × 7\'-2" egress bay w/ tempered bottom awnings' },

    // Side Windows (Unit A Left & Unit B Right)
    { id: 'W2-LA1', name: 'Unit A Master Bath Window', unit: 'A', model: 'ANDERSEN CW14 (TEMPERED)',
      wallSide: 'left', axis: 'z', x: -1.78, z1: -19.920, z2: -17.587, sillY: Y0 + 3.000, height: 4.000,
      panes: 1, tempered: true, casement: true, note: '2\'-4" × 4\'-0" tempered frosted, sill 3\'-0", head 7\'-0"' },
    { id: 'W2-LA2', name: 'Unit A Mid Bedroom Egress Window', unit: 'A', model: 'ANDERSEN CW245 (EGRESS)',
      wallSide: 'left', axis: 'z', x: -1.78, z1: -35.173, z2: -30.507, sillY: Y0 + 2.583, height: 4.417,
      panes: 2, casement: true, note: '4\'-8" × 4\'-5" twin egress, sill 2\'-7", head 7\'-0"' },
    { id: 'W2-RB1', name: 'Unit B Master Bath Window', unit: 'B', model: 'ANDERSEN CW14 (TEMPERED)',
      wallSide: 'right', axis: 'z', x: 35.78, z1: -19.920, z2: -17.587, sillY: Y0 + 3.000, height: 4.000,
      panes: 1, tempered: true, casement: true, note: '2\'-4" × 4\'-0" tempered frosted, sill 3\'-0", head 7\'-0"' },
    { id: 'W2-RB2', name: 'Unit B Mid Bedroom Egress Window', unit: 'B', model: 'ANDERSEN CW245 (EGRESS)',
      wallSide: 'right', axis: 'z', x: 35.78, z1: -35.173, z2: -30.507, sillY: Y0 + 2.583, height: 4.417,
      panes: 2, casement: true, note: '4\'-8" × 4\'-5" twin egress, sill 2\'-7", head 7\'-0"' },

    // Rear Windows (Rear Beds CW245 Egress + Rear Baths C13)
    { id: 'W2-RA1', name: 'Unit A Rear Bedroom Egress Window', unit: 'A', model: 'ANDERSEN CW245 (EGRESS)',
      wallSide: 'rear', axis: 'x', z: -54.44, x1: 3.000, x2: 7.667, sillY: Y0 + 2.583, height: 4.417,
      panes: 2, casement: true, note: '4\'-8" × 4\'-5" twin egress, sill 2\'-7", head 7\'-0"' },
    { id: 'W2-RA2', name: 'Unit A Rear Bath Window', unit: 'A', model: 'ANDERSEN C13',
      wallSide: 'rear', axis: 'x', z: -54.44, x1: 11.667, x2: 13.833, sillY: Y0 + 4.000, height: 3.000,
      panes: 1, tempered: true, casement: true, note: '2\'-2" × 3\'-0" bath window, sill 4\'-0", head 7\'-0"' },
    { id: 'W2-RB3', name: 'Unit B Rear Bath Window', unit: 'B', model: 'ANDERSEN C13',
      wallSide: 'rear', axis: 'x', z: -54.44, x1: 20.833, x2: 23.000, sillY: Y0 + 4.000, height: 3.000,
      panes: 1, tempered: true, casement: true, note: '2\'-2" × 3\'-0" bath window, sill 4\'-0", head 7\'-0"' },
    { id: 'W2-RB4', name: 'Unit B Rear Bedroom Egress Window', unit: 'B', model: 'ANDERSEN CW245 (EGRESS)',
      wallSide: 'rear', axis: 'x', z: -54.44, x1: 27.000, x2: 31.667, sillY: Y0 + 2.583, height: 4.417,
      panes: 2, casement: true, note: '4\'-8" × 4\'-5" twin egress, sill 2\'-7", head 7\'-0"' },
  ],

  // 5. STAIRS UP TO ATTIC (15 Risers: +20.500' -> +30.667')
  stairs: [
    { id: 'f2_stair_a', name: 'Unit A Stairs 2nd→Attic (15 Risers)', unit: 'A',
      x1: 13.420, x2: 16.920, zStart: -25.880, treadRun: 0.8333, risers: 15,
      yStart: Y0, yEnd: L.atticFloor, direction: -1, railSide: 'left', fullRail: true },
    { id: 'f2_stair_b', name: 'Unit B Stairs 2nd→Attic (15 Risers)', unit: 'B',
      x1: 17.753, x2: 21.253, zStart: -25.880, treadRun: 0.8333, risers: 15,
      yStart: Y0, yEnd: L.atticFloor, direction: -1, railSide: 'right', fullRail: true },
  ],

  railings: [
    { id: 'rail_f2_stair_a', kind: 'metalPicket', pts: [[13.28, -25.88], [13.28, -37.65]], y: Y0, height: 3.0 },
    { id: 'rail_f2_stair_b', kind: 'metalPicket', pts: [[21.38, -25.88], [21.38, -37.65]], y: Y0, height: 3.0 },
  ],

  // 6. BUILT-INS (Unit A Rev 2026_Dec Option 2 + Unit B Original Plans)
  builtIns: [
    // Front Master Bay Window Seat (Unit A removed per IMG_2242/Selections p.22; Unit B kept)
    { id: 'f2_seat_b', kind: 'windowSeat', label: 'Unit B Master Bay Window Seat', unit: 'B',
      x1: 21.127, x2: 31.793, z1: -0.880, z2: 1.453, y1: Y0, height: 1.65 },

    // Unit A Master Bedroom Vertical Oak Slat Feature Wall (IMG_2135.heic, Selections p.21–22) & Limestone Mantel!
    { id: 'f2_mslat_a', kind: 'boxTrim', label: 'Unit A Master Bedroom Vertical Wood Slat Wall', unit: 'A', material: 'oakSlat',
      x1: -1.460, x2: -1.360, z1: -15.500, z2: -0.880, y1: Y0 + 0.458, y2: Y1 - 0.875 },
    { id: 'f2_mfp_a', kind: 'fireplaceChase', label: 'Unit A Master Limestone Fireplace Mantel', unit: 'A', bodyMat: 'limestone',
      x1: 12.800, x2: 13.960, z1: -10.667, z2: -5.833, y1: Y0, y2: Y0 + 4.167, faceDir: -1 },
    { id: 'f2_mhearth_a', kind: 'boxTrim', label: 'Unit A Master Limestone Flush Hearth', unit: 'A', material: 'limestone',
      x1: 12.200, x2: 13.960, z1: -11.100, z2: -5.400, y1: Y0, y2: Y0 + 0.080 },
    { id: 'f2_mfp_b', kind: 'fireplaceChase', label: 'Unit B Master Fireplace', unit: 'B',
      x1: 21.127, x2: 21.667, z1: -10.667, z2: -5.833, y1: Y0, y2: Y1, faceDir: +1 },

    // Unit A Master Bath Wet Room (IMG_2130.heic, Selections p.24–27: Travertine Walls, Oval Tub, Curb, Bench, Brass, Floating Oak Vanity!)
    { id: 'f2_mshw_a', kind: 'wetRoom', label: 'Unit A Master Wet Room (Freestanding Tub + Travertine + Brass)', unit: 'A',
      x1: -1.460, x2: 7.293, z1: -25.960, z2: -21.753, y1: Y0, y2: Y1 },
    { id: 'f2_mvan_a', kind: 'vanity', label: 'Unit A Floating White Oak Double Vanity', unit: 'A', baseMat: 'cabinetWood',
      x1: 7.587, x2: 9.420, z1: -21.753, z2: -16.047, y1: Y0 + 0.850, height: 1.980 },
    { id: 'f2_mwc_a', kind: 'toilet', label: 'Unit A Master WC', unit: 'A',
      x: 0.30, z: -17.30, y1: Y0, rotY: 0 },

    { id: 'f2_mshw_b', kind: 'shower', label: 'Unit B Master Walk-In Shower (7\'-9"×4\'-2")', unit: 'B',
      x1: 27.373, x2: 35.127, z1: -25.960, z2: -21.753, y1: Y0, glassZ: -21.753 },
    { id: 'f2_mvan_b', kind: 'vanity', label: 'Unit B Master Double Vanity', unit: 'B',
      x1: 25.253, x2: 27.087, z1: -21.753, z2: -16.047, y1: Y0, height: 2.83 },
    { id: 'f2_mwc_b', kind: 'toilet', label: 'Unit B Master WC', unit: 'B',
      x: 34.00, z: -17.30, y1: Y0, rotY: Math.PI },

    // Laundry Washers & Dryers
    { id: 'f2_wd_a1', kind: 'appliance', label: 'Unit A Washer & Gas Dryer', unit: 'A',
      x1: 14.10, x2: 16.70, z1: -21.40, z2: -16.40, y1: Y0, height: 3.2 },
    { id: 'f2_wd_b1', kind: 'appliance', label: 'Unit B Washer & Gas Dryer', unit: 'B',
      x1: 17.95, x2: 20.55, z1: -21.40, z2: -16.40, y1: Y0, height: 3.2 },

    // Rear Hall Bathrooms (Unit A: Cream Terrazzo + Vertical Fluted Sand Tub Tile + Floating Oak Vanity!)
    { id: 'f2_tub_a', kind: 'bathtub', label: 'Unit A Rear Tub & Fluted Sand Surround (5\'-0")', unit: 'A',
      x1: 14.253, x2: 16.920, z1: -54.133, z2: -49.133, y1: Y0, height: 1.65 },
    { id: 'f2_tubw_a1', kind: 'boxTrim', label: 'Unit A Rear Bath Fluted Sand Tub Wall (East)', unit: 'A', material: 'tileFlutedSand', noEdge: true, shadow: false,
      x1: 16.860, x2: 16.920, z1: -54.133, z2: -49.133, y1: Y0 + 1.65, y2: Y1 },
    { id: 'f2_tubw_a2', kind: 'boxTrim', label: 'Unit A Rear Bath Fluted Sand Tub Wall (Rear)', unit: 'A', material: 'tileFlutedSand', noEdge: true, shadow: false,
      x1: 14.253, x2: 16.920, z1: -54.133, z2: -54.070, y1: Y0 + 1.65, y2: Y1 },
    { id: 'f2_rvan_a', kind: 'vanity', label: 'Unit A Floating Oak Rear Bath Vanity', unit: 'A', baseMat: 'cabinetWood',
      x1: 14.920, x2: 16.920, z1: -48.753, z2: -45.587, y1: Y0 + 1.300, height: 1.650 },
    { id: 'f2_rwc_a', kind: 'toilet', label: 'Unit A Rear Bath WC', unit: 'A',
      x: 12.70, z: -52.90, y1: Y0, rotY: -Math.PI / 2 },

    { id: 'f2_tub_b', kind: 'bathtub', label: 'Unit B Rear Tub & Shower (5\'-0")', unit: 'B',
      x1: 17.753, x2: 20.420, z1: -54.133, z2: -49.133, y1: Y0, height: 1.65 },
    { id: 'f2_rvan_b', kind: 'vanity', label: 'Unit B Rear Bath Vanity', unit: 'B',
      x1: 17.753, x2: 19.753, z1: -48.753, z2: -45.587, y1: Y0, height: 2.83 },
    { id: 'f2_rwc_b', kind: 'toilet', label: 'Unit B Rear Bath WC', unit: 'B',
      x: 21.95, z: -52.90, y1: Y0, rotY: -Math.PI / 2 },
  ],

  rooms: [
    { id: 'f2_mb_a', name: 'Master Bedroom (A)', unit: 'A', planDim: '15\'-5" × 14\'-7½"', center: [6.2, -8.0], y: Y0 },
    { id: 'f2_mbth_a', name: 'Master Bath (A)', unit: 'A', planDim: '10\'-10½" × 9\'-10"', center: [4.2, -20.5], y: Y0 },
    { id: 'f2_b2_a', name: 'Mid Bedroom (A)', unit: 'A', planDim: '10\'-10½" × 11\'-9"', center: [4.0, -33.0], y: Y0 },
    { id: 'f2_b1_a', name: 'Rear Bedroom (A)', unit: 'A', planDim: '12\'-4" × 12\'-0½"', center: [4.5, -48.5], y: Y0 },
    { id: 'f2_mb_b', name: 'Master Bedroom (B)', unit: 'B', planDim: '14\'-4" × 14\'-7½"', center: [28.2, -8.0], y: Y0 },
    { id: 'f2_mbth_b', name: 'Master Bath (B)', unit: 'B', planDim: '10\'-2½" × 9\'-10"', center: [30.2, -20.5], y: Y0 },
    { id: 'f2_b2_b', name: 'Mid Bedroom (B)', unit: 'B', planDim: '10\'-2½" × 12\'-10"', center: [30.2, -33.0], y: Y0 },
    { id: 'f2_b1_b', name: 'Rear Bedroom (B)', unit: 'B', planDim: '11\'-8" × 12\'-2½"', center: [29.5, -48.5], y: Y0 },
  ],
};
