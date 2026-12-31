/**
 * FLOOR 3: FINISHED ATTIC (3.5TH FLOOR), EXTERIOR ROOF BALCONIES & MANSARD-HIP ROOF
 * Extracted directly from Sheet A5 Right (1/4"=1'-0", 18.0 pt/ft) and Sheet A1 Elevations (13.5 pt/ft).
 * Attic Floor = +30.667' (280.33'), Clear Ceiling = +38.667' (288.33', 8'-0" clear), Roof Peak = +40.250'.
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const Y0 = L.atticFloor;   // +30.667'
const Y1 = L.atticCeiling; // +38.667'

export const FLOOR3_ATTIC = {
  id: 'attic',
  name: 'Attic & Roof Balconies (Sheet A5)',
  shortName: 'Attic / 3.5 FL',
  baseElev: Y0,
  ceilingElev: Y1,
  topElev: L.roofPeak,

  // 1. FLOOR SLABS (2nd-to-Attic 1'-2" Deck, Front Fiberglass Roof Balconies, Finished Attic Oak Floor)
  slabs: [
    // Front Exterior Roof Balconies (Fiberglass deck over 2nd FL, Z=-15.507..+2.000)
    // Unit A Balcony (18'-10" wide) + bay projection
    { id: 'f3_balc_a_main', label: 'Unit A Exterior Roof Balcony (18\'-10" × 17\'-6")', unit: 'A', material: 'balconyDeck', isDeck: true,
      x1: -2.000, x2: 16.833, z1: -15.507, z2: 0.000, yTop: Y0 - 0.15, thickness: 1.02 },
    { id: 'f3_balc_a_bay', label: 'Unit A Balcony Bay Deck', unit: 'A', material: 'balconyDeck', isDeck: true,
      x1: 3.667, x2: 16.833, z1: 0.000, z2: 2.000, yTop: Y0 - 0.15, thickness: 1.02 },
    // Unit B Balcony (18'-2" wide) + bay projection
    { id: 'f3_balc_b_main', label: 'Unit B Exterior Roof Balcony (18\'-2" × 17\'-6")', unit: 'B', material: 'balconyDeck', isDeck: true,
      x1: 17.833, x2: 36.000, z1: -15.507, z2: 0.000, yTop: Y0 - 0.15, thickness: 1.02 },
    { id: 'f3_balc_b_bay', label: 'Unit B Balcony Bay Deck', unit: 'B', material: 'balconyDeck', isDeck: true,
      x1: 17.833, x2: 32.333, z1: 0.000, z2: 2.000, yTop: Y0 - 0.15, thickness: 1.02 },

    // Finished Attic Oak Floor (excluding stairwells X=13.333..16.833 & 17.833..21.333, Z=-37.63..-27.42)
    { id: 'f3_attic_a_left', label: 'Unit A Finished Attic Floor', unit: 'A', material: 'woodFloor',
      x1: 3.420, x2: 13.333, z1: -35.007, z2: -15.507, yTop: Y0, thickness: 1.167 },
    { id: 'f3_attic_a_front', label: 'Unit A Attic Front Floor', unit: 'A', material: 'woodFloor',
      x1: 13.333, x2: 17.333, z1: -27.420, z2: -15.507, yTop: Y0, thickness: 1.167 },
    { id: 'f3_attic_a_rear', label: 'Unit A Attic Rear Hall', unit: 'A', material: 'woodFloor',
      x1: 9.087, x2: 17.333, z1: -42.087, z2: -37.633, yTop: Y0, thickness: 1.167 },
    { id: 'f3_attic_a_sidehall', label: 'Unit A Attic Side Hall', unit: 'A', material: 'woodFloor',
      x1: 9.087, x2: 13.333, z1: -37.633, z2: -35.007, yTop: Y0, thickness: 1.167 },
    { id: 'f3_pwd_a', label: 'Unit A Attic Powder Floor (Dark Charcoal Terrazzo)', unit: 'A', material: 'tileAtticFloor',
      x1: 3.793, x2: 9.087, z1: -34.467, z2: -29.460, yTop: Y0 + 0.02, thickness: 0.06 },

    { id: 'f3_attic_b_right', label: 'Unit B Finished Attic Floor', unit: 'B', material: 'woodFloor',
      x1: 21.333, x2: 31.587, z1: -35.007, z2: -15.507, yTop: Y0, thickness: 1.167 },
    { id: 'f3_attic_b_front', label: 'Unit B Attic Front Floor', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 21.333, z1: -27.420, z2: -15.507, yTop: Y0, thickness: 1.167 },
    { id: 'f3_attic_b_rear', label: 'Unit B Attic Rear Hall', unit: 'B', material: 'woodFloor',
      x1: 17.333, x2: 25.920, z1: -42.087, z2: -37.633, yTop: Y0, thickness: 1.167 },
    { id: 'f3_attic_b_sidehall', label: 'Unit B Attic Side Hall', unit: 'B', material: 'woodFloor',
      x1: 21.333, x2: 25.920, z1: -37.633, z2: -35.007, yTop: Y0, thickness: 1.167 },
    { id: 'f3_pwd_b', label: 'Unit B Attic Powder Tile', unit: 'B', material: 'tileBath',
      x1: 25.920, x2: 31.207, z1: -34.467, z2: -29.460, yTop: Y0 + 0.02, thickness: 0.06 },

    // Unfinished Side/Rear Attic Ceiling Deck over 2nd FL (under sloped hip roof)
    { id: 'f3_unfin_left', label: 'Left Unfinished Attic Deck', unit: 'A', material: 'concreteLight',
      x1: -2.000, x2: 3.420, z1: -54.673, z2: -15.507, yTop: Y0 - 0.15, thickness: 1.0 },
    { id: 'f3_unfin_right', label: 'Right Unfinished Attic Deck', unit: 'B', material: 'concreteLight',
      x1: 31.587, x2: 36.000, z1: -54.673, z2: -15.507, yTop: Y0 - 0.15, thickness: 1.0 },
    { id: 'f3_unfin_rear', label: 'Rear Unfinished Attic Deck', unit: 'common', material: 'concreteLight',
      x1: 3.420, x2: 31.587, z1: -54.673, z2: -42.087, yTop: Y0 - 0.15, thickness: 1.0 },
    { id: 'f3_unfin_rl', label: 'Rear-Left Attic Corner Deck', unit: 'A', material: 'concreteLight',
      x1: 3.420, x2: 9.087, z1: -42.087, z2: -35.007, yTop: Y0 - 0.15, thickness: 1.0 },
    { id: 'f3_unfin_rr', label: 'Rear-Right Attic Corner Deck', unit: 'B', material: 'concreteLight',
      x1: 25.920, x2: 31.587, z1: -42.087, z2: -35.007, yTop: Y0 - 0.15, thickness: 1.0 },
  ],

  // 2. ATTIC ENCLOSURE WALLS, BALCONY PRIVACY WALL & INTERIOR PARTITIONS
  walls: [
    // Front Attic Wall facing Exterior Roof Balconies (Z=-16.047..-15.507, X=3.420..31.587)
    {
      id: 'f3_front_wall', name: 'Attic Front Balcony Wall (Hardie)', kind: 'exteriorHardie', unit: 'common',
      axis: 'x', z1: -16.047, z2: -15.507, x1: 3.420, x2: 31.587, y1: Y0, y2: L.roofCapEave,
      openings: [
        // Unit A Balcony Slider (ANDERSEN FWG 6068: 6'-0" × 6'-8" over 6" curb)
        { id: 'op_f3_sla', a1: 7.420,  a2: 13.420, y1: Y0 + 0.500, y2: Y0 + 7.167 },
        // Unit B Balcony Slider (ANDERSEN FWG 6068: 6'-2" RO × 6'-8" over 6" curb)
        { id: 'op_f3_slb', a1: 21.753, a2: 27.920, y1: Y0 + 0.500, y2: Y0 + 7.167 },
      ],
    },
    // Attic Side Walls (X=3.420..3.793 & X=31.207..31.587)
    { id: 'f3_side_a', name: 'Attic West Wall — Unit A', kind: 'exteriorHardie', unit: 'A',
      axis: 'z', x1: 3.420, x2: 3.793, z1: -35.007, z2: -16.047, y1: Y0, y2: L.roofCapEave, openings: [] },
    { id: 'f3_side_b', name: 'Attic East Wall — Unit B', kind: 'exteriorHardie', unit: 'B',
      axis: 'z', x1: 31.207, x2: 31.587, z1: -35.007, z2: -16.047, y1: Y0, y2: L.roofCapEave, openings: [] },

    // Rear Powder Room Exterior Walls (Z=-35.007..-34.467, w/ Andersen AR 21 Awning Windows!)
    {
      id: 'f3_rear_pwda', name: 'Attic Rear Wall — Unit A Powder', kind: 'exteriorHardie', unit: 'A',
      axis: 'x', z1: -35.007, z2: -34.467, x1: 3.420, x2: 9.087, y1: Y0, y2: L.roofCapEave,
      openings: [
        // Andersen AR 21 awning window (2'-0" W × 1'-5" H, sill 5'-3", head 6'-8" per Rear Elev A1!)
        { id: 'op_f3_wa', a1: 4.420, a2: 6.420, y1: Y0 + 5.250, y2: Y0 + 6.667 },
      ],
    },
    {
      id: 'f3_rear_pwdb', name: 'Attic Rear Wall — Unit B Powder', kind: 'exteriorHardie', unit: 'B',
      axis: 'x', z1: -35.007, z2: -34.467, x1: 25.920, x2: 31.587, y1: Y0, y2: L.roofCapEave,
      openings: [
        { id: 'op_f3_wb', a1: 28.587, a2: 30.587, y1: Y0 + 5.250, y2: Y0 + 6.667 },
      ],
    },

    // Rear Stair Bulkhead Enclosure (X=9.087..25.920, Z=-42.087..-35.007)
    { id: 'f3_bulk_w', name: 'Attic Stair Bulkhead West Wall', kind: 'exteriorHardie', unit: 'A',
      axis: 'z', x1: 9.087, x2: 9.460, z1: -42.087, z2: -35.007, y1: Y0, y2: L.roofCapEave, openings: [] },
    { id: 'f3_bulk_e', name: 'Attic Stair Bulkhead East Wall', kind: 'exteriorHardie', unit: 'B',
      axis: 'z', x1: 25.540, x2: 25.920, z1: -42.087, z2: -35.007, y1: Y0, y2: L.roofCapEave, openings: [] },
    { id: 'f3_bulk_rear', name: 'Attic Stair Bulkhead Rear Wall', kind: 'exteriorHardie', unit: 'common',
      axis: 'x', z1: -42.087, z2: -41.547, x1: 9.087, x2: 25.920, y1: Y0, y2: L.roofCapEave, openings: [] },

    // 2-Hr Party Wall inside Attic (capped cleanly beneath sloped bulkhead roof membrane!)
    { id: 'f3_party', name: 'Attic 2-Hr Party Wall (UL U336)', kind: 'partyWall', unit: 'common',
      axis: 'z', x1: 16.833, x2: 17.833, z1: -41.547, z2: -16.047, y1: Y0, y2: Y1 + 0.65, openings: [] },

    // 6'-0" High Stucco Balcony Privacy Wall between Unit A & Unit B Roof Balconies!
    { id: 'f3_balc_privacy', name: 'Roof Balcony 6\'-0" Stucco Privacy Wall', kind: 'stuccoWall', unit: 'common',
      axis: 'z', x1: 16.833, x2: 17.833, z1: -15.507, z2: 2.000, y1: Y0 - 0.15, y2: Y0 + 5.85, openings: [] },

    // Attic Powder Room Interior Partitions
    { id: 'f3_pwda_f', name: 'Unit A Attic Powder Front Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -29.460, z2: -29.087, x1: 3.793, x2: 9.460, y1: Y0, y2: Y1, openings: [] },
    { id: 'f3_pwda_e', name: 'Unit A Attic Powder Door Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 9.087, x2: 9.460, z1: -34.467, z2: -29.460, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f3_pwda', a1: -34.133, a2: -31.793, y1: Y0, y2: Y0 + 6.667 }] }, // 28"x80"

    { id: 'f3_pwdb_f', name: 'Unit B Attic Powder Front Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -29.460, z2: -29.087, x1: 25.540, x2: 31.207, y1: Y0, y2: Y1, openings: [] },
    { id: 'f3_pwdb_w', name: 'Unit B Attic Powder Door Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 25.540, x2: 25.920, z1: -34.467, z2: -29.460, y1: Y0, y2: Y1,
      openings: [{ id: 'op_f3_pwdb', a1: -34.133, a2: -31.793, y1: Y0, y2: Y0 + 6.667 }] },
  ],

  // 3. ALL 4 ANIMATED DOORS IN ATTIC (2 Powder Room Doors + 2 Front Balcony Sliders!)
  doors: [
    // Unit A Attic Powder: hinge (9.087, -34.133), closed along +Z (-PI/2), swings INWARD (-X = -PI) => delta = -PI/2
    { id: 'D3-A1', name: 'Unit A Attic Powder Room Door', unit: 'A', type: 'interior', callout: '28" × 80" Powder Door',
      hinge: [9.087, -34.133], width: 2.333, height: 6.667, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2, swingNote: 'Swings inward (-X) into Powder Room' },
    // Unit B Attic Powder: hinge (25.920, -34.133), closed along +Z (-PI/2), swings INWARD (+X = 0) => delta = +PI/2
    { id: 'D3-B1', name: 'Unit B Attic Powder Room Door', unit: 'B', type: 'interior', callout: '28" × 80" Powder Door',
      hinge: [25.920, -34.133], width: 2.333, height: 6.667, sillY: Y0, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2, swingNote: 'Swings inward (+X) into Powder Room' },

    // Unit A Front Roof Balcony Slider (ANDERSEN FWG 6068, 6'-0" × 6'-8")
    { id: 'D3-A2', name: 'Unit A Roof Balcony Slider', unit: 'A', type: 'slider',
      callout: 'ANDERSEN FWG 6068 — 72" × 80" Balcony Slider',
      x1: 7.420, x2: 13.420, z: -15.72, sillY: Y0 + 0.500, height: 6.667, slideDir: -1, activeSide: 'right',
      swingNote: 'Opens onto ENE-facing Exterior Roof Balcony over 6" waterproof curb' },
    // Unit B Front Roof Balcony Slider (ANDERSEN FWG 6068)
    { id: 'D3-B2', name: 'Unit B Roof Balcony Slider', unit: 'B', type: 'slider',
      callout: 'ANDERSEN FWG 6068 — 72" × 80" Balcony Slider',
      x1: 21.753, x2: 27.920, z: -15.72, sillY: Y0 + 0.500, height: 6.667, slideDir: +1, activeSide: 'left',
      swingNote: 'Opens onto ENE-facing Exterior Roof Balcony over 6" waterproof curb' },
  ],

  // 4. ATTIC POWDER AWNING WINDOWS (ANDERSEN AR 21)
  windows: [
    { id: 'W3-RA', name: 'Unit A Attic Powder Window', unit: 'A', model: 'ANDERSEN AR 21',
      wallSide: 'rear', axis: 'x', z: -34.80, x1: 4.420, x2: 6.420, sillY: Y0 + 5.250, height: 1.417,
      panes: 1, tempered: true, casement: true, note: '2\'-0" × 1\'-5" awning window (sill 5\'-3", head 6\'-8" — A1 Rear Elev)' },
    { id: 'W3-RB', name: 'Unit B Attic Powder Window', unit: 'B', model: 'ANDERSEN AR 21',
      wallSide: 'rear', axis: 'x', z: -34.80, x1: 28.587, x2: 30.587, sillY: Y0 + 5.250, height: 1.417,
      panes: 1, tempered: true, casement: true, note: '2\'-0" × 1\'-5" awning window (sill 5\'-3", head 6\'-8" — A1 Rear Elev)' },
  ],

  stairs: [],

  // 5. EXTERIOR ROOF BALCONY 42" GLASS GUARDRAILS + INTERIOR ATTIC STAIR GUARDRAILS
  railings: [
    // Unit A Front Roof Balcony 42" Glass Guardrail (follows bay projection! Top = Y0 + 3.50 = 34.167')
    { id: 'rail_balc_a', kind: 'glassGuard', isDeck: true,
      pts: [[-1.90, -15.40], [-1.90, -0.10], [3.75, -0.10], [3.75, 1.90], [16.75, 1.90]],
      y: Y0 - 0.15, height: 3.65 },
    // Unit B Front Roof Balcony 42" Glass Guardrail
    { id: 'rail_balc_b', kind: 'glassGuard', isDeck: true,
      pts: [[17.92, 1.90], [32.25, 1.90], [32.25, -0.10], [35.90, -0.10], [35.90, -15.40]],
      y: Y0 - 0.15, height: 3.65 },
    // Interior Attic Stairwell Guardrails (around open stairs down to 2nd FL)
    { id: 'rail_f3_stair_a', kind: 'metalPicket',
      pts: [[16.80, -27.25], [13.25, -27.25], [13.25, -37.65]], y: Y0, height: 3.0 },
    { id: 'rail_f3_stair_b', kind: 'metalPicket',
      pts: [[17.85, -27.25], [21.40, -27.25], [21.40, -37.65]], y: Y0, height: 3.0 },
  ],

  // 6. ATTIC BUILT-INS (Beverage Centers + Sinks, Powder Rooms, Electric Fireplaces)
  builtIns: [
    { id: 'f3_bev_a', kind: 'cabinetCounter', label: 'Unit A Attic Beverage Center & Sink', unit: 'A',
      x1: 3.793, x2: 9.460, z1: -29.087, z2: -27.007, y1: Y0, height: 3.0,
      sink: { x1: 4.10, x2: 5.70, z1: -28.85, z2: -27.25 } },
    { id: 'f3_bev_b', kind: 'cabinetCounter', label: 'Unit B Attic Beverage Center & Sink', unit: 'B',
      x1: 25.540, x2: 31.207, z1: -29.087, z2: -27.007, y1: Y0, height: 3.0,
      sink: { x1: 29.30, x2: 30.90, z1: -28.85, z2: -27.25 } },

    { id: 'f3_fp_a', kind: 'fireplaceChase', label: 'Unit A Attic Electric Fireplace', unit: 'A',
      x1: 15.80, x2: 16.833, z1: -24.213, z2: -18.793, y1: Y0, y2: Y1, faceDir: -1 },
    { id: 'f3_fp_b', kind: 'fireplaceChase', label: 'Unit B Attic Electric Fireplace', unit: 'B',
      x1: 17.833, x2: 18.86, z1: -24.213, z2: -18.793, y1: Y0, y2: Y1, faceDir: +1 },

    { id: 'f3_pwdw_a1', kind: 'boxTrim', label: 'Unit A Attic Powder Warm Honey Tile Wall (West)', unit: 'A', material: 'tileAtticWall', noEdge: true, shadow: false,
      x1: 3.793, x2: 3.850, z1: -34.467, z2: -29.460, y1: Y0, y2: Y1 },
    { id: 'f3_pwdw_a2', kind: 'boxTrim', label: 'Unit A Attic Powder Warm Honey Tile Wall (Front)', unit: 'A', material: 'tileAtticWall', noEdge: true, shadow: false,
      x1: 3.793, x2: 9.087, z1: -29.520, z2: -29.460, y1: Y0, y2: Y1 },
    { id: 'f3_pvan_a', kind: 'vanity', label: 'Unit A Attic Powder Walnut Vanity', unit: 'A', baseMat: 'walnutSalt',
      x1: 6.667, x2: 9.087, z1: -31.380, z2: -29.547, y1: Y0, height: 2.83 },
    { id: 'f3_pwc_a', kind: 'toilet', label: 'Unit A Attic Powder WC', unit: 'A',
      x: 4.90, z: -31.20, y1: Y0, rotY: 0 },
    { id: 'f3_pvan_b', kind: 'vanity', label: 'Unit B Attic Powder Vanity', unit: 'B',
      x1: 25.920, x2: 28.333, z1: -31.380, z2: -29.547, y1: Y0, height: 2.83 },
    { id: 'f3_pwc_b', kind: 'toilet', label: 'Unit B Attic Powder WC', unit: 'B',
      x: 30.10, z: -31.20, y1: Y0, rotY: Math.PI },
  ],

  // 7. ARCHITECTURAL MANSARD-HIP SHINGLE ROOF + UPPER MEMBRANE CAP + FRONT PATIO OVERHANG (Sheet A5 + A1)
  roof: {
    eaveY: L.roofEave,          // 29.65' (lower shingle eave at 1'-0" overhang)
    eaveDropY: 29.05,           // 29.05' (rafter-tail / gutter drip tip on Front & Rear Elevations)
    rearHipTopY: 36.15,         // 36.15' (lower rear hip ridge behind stair bulkhead)
    capSoffitY: L.atticCeiling, // 38.667' (underside of upper fascia & front patio overhang soffit)
    capEaveY: 39.65,            // 39.65' (top of upper fascia / mansard top at X=2.85 & X=32.15)
    peakY: L.roofPeak,          // 40.25' (longitudinal center ridge along X=17.333 from Z=-9.507..-42.60)
    ridgeX: 17.333,             // Party wall centerline
    // Lower 1'-0" overhang perimeter (eaveBounds) + outer mansard shingle drip X
    eaveBounds: { xMin: -3.00, xMax: 37.00, xMinDrip: -3.35, xMaxDrip: 37.35, zFront: -15.507, zRear: -56.00 },
    // Upper attic roof cap perimeter (mansard terminates vertically at zFront=-15.507, zMid=-35.007)
    atticCore: { xMin: 2.85, xMax: 32.15, zFront: -15.507, zMid: -35.007 },
    // Front rooftop patio overhang (6'-0" projection: 5'-0" clear to posts + 1'-0" overhang)
    patioOverhang: {
      xMin: 2.85, xMax: 32.15, zBack: -15.507, zFront: -9.507,
      posts: [
        { x1: 3.420,  x2: 3.920,  y1: Y0 - 0.15, y2: L.atticCeiling, z1: -10.507, z2: -10.007 }, // Unit A Left
        { x1: 17.083, x2: 17.583, y1: Y0 + 5.85, y2: L.atticCeiling, z1: -10.507, z2: -10.007 }, // Center on Privacy Wall
        { x1: 31.087, x2: 31.587, y1: Y0 - 0.15, y2: L.atticCeiling, z1: -10.507, z2: -10.007 }, // Unit B Right
      ],
    },
    // Rear stair bulkhead cap (continues longitudinal ridge at Y=40.25' to Z=-42.60)
    bulkheadCore: { xMin: 8.80, xMax: 26.20, zMid: -35.007, zRear: -42.60 },
    frontEaveZ: 2.50,
  },

  rooms: [
    { id: 'f3_att_a', name: 'Finished Attic (A)', unit: 'A', planDim: '13\'-0½" × 13\'-0½"', center: [10.0, -21.5], y: Y0 },
    { id: 'f3_bal_a', name: 'Roof Balcony (A)', unit: 'A', planDim: '18\'-10" × 17\'-6"', center: [8.0, -7.0], y: Y0 },
    { id: 'f3_att_b', name: 'Finished Attic (B)', unit: 'B', planDim: '13\'-4½" × 13\'-0½"', center: [24.8, -21.5], y: Y0 },
    { id: 'f3_bal_b', name: 'Roof Balcony (B)', unit: 'B', planDim: '18\'-2" × 17\'-6"', center: [26.8, -7.0], y: Y0 },
  ],
};
