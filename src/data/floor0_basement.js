/**
 * FLOOR 0: BASEMENT & FOUNDATION GEOMETRY
 * Extracted directly from Sheet A2 (Basement Plan, 1/4"=1'-0" -> 18.0 pt/ft)
 * and Sheet A1 (Front, Rear, Right, Left Elevations, 3/16"=1'-0" -> 13.5 pt/ft).
 *
 * Accuracy: Every wall face, opening jamb, door leaf, hinge point, window frame,
 * stair tread, and rear platform matches the PDF vector stream within < 0.1".
 */

import { PROJECT } from './project.js';

const L = PROJECT.levels;
const H_CLG = L.basementCeiling; // +9.167' (258.83')

export const FLOOR0_BASEMENT = {
  id: 'basement',
  name: 'Basement & Foundation (Sheet A2)',
  shortName: 'Basement',
  baseElev: L.garageFront,
  rearElev: L.basementRear,
  ceilingElev: H_CLG,
  topElev: L.firstFloor,

  // =========================================================================
  // 1. FLOOR SLABS (Multi-level concrete & tile slabs + exterior stoops/patios)
  // =========================================================================
  slabs: [
    // Unit A Garage sloped slab: 5-sided polygon clipped strictly along 45° chamfer wall!
    // Chamfer inner face runs (11.220, -22.833) -> (12.333, -21.720)
    { id: 'slab_garage_a', label: 'Unit A Garage Slab (slopes 3", chamfered)', unit: 'A', material: 'concrete',
      slopedPolygon: [
        [0.000, 0.000], [12.333, 0.000], [12.333, -21.720], [11.220, -22.833], [0.000, -22.833],
      ],
      zFront: 0.000, zRear: -22.833, yFront: L.garageFront, yRear: L.garageRear, thickness: 0.5 },
    // Unit B Garage sloped slab: 5-sided polygon clipped strictly along 45° chamfer wall!
    // Chamfer inner face runs (23.040, -21.720) -> (24.153, -22.833)
    { id: 'slab_garage_b', label: 'Unit B Garage Slab (slopes 3", chamfered)', unit: 'B', material: 'concrete',
      slopedPolygon: [
        [23.040, 0.000], [36.000, 0.000], [36.000, -22.833], [24.153, -22.833], [23.040, -21.720],
      ],
      zFront: 0.000, zRear: -22.833, yFront: L.garageFront, yRear: L.garageRear, thickness: 0.5 },

    // Utility Rooms (level concrete slab at 249.67' = 0.000)
    { id: 'slab_util_a', label: 'Unit A Utility Slab', unit: 'A', material: 'concrete',
      x1: 0.000, x2: 6.727, z1: -26.667, z2: -22.833, yTop: L.garageRear, thickness: 0.5 },
    { id: 'slab_util_b', label: 'Unit B Utility Slab', unit: 'B', material: 'concrete',
      x1: 29.080, x2: 36.000, z1: -26.667, z2: -22.833, yTop: L.garageRear, thickness: 0.5 },

    // Front Entry Exterior Concrete Stoops (249.83' = +0.160)
    { id: 'stoop_a', label: 'Unit A Entry Stoop (249.83\')', unit: 'A', material: 'concreteLight',
      x1: 12.500, x2: 16.580, z1: -3.500, z2: 0.000, yTop: L.entryStoop, thickness: 0.7 },
    { id: 'stoop_b', label: 'Unit B Entry Stoop (249.83\')', unit: 'B', material: 'concreteLight',
      x1: 18.080, x2: 22.167, z1: -3.500, z2: 0.000, yTop: L.entryStoop, thickness: 0.7 },
    // Shared flared concrete entry apron in front of stoops (Z = 0..3.0)
    { id: 'stoop_apron', label: 'Entry Approach Pad', unit: 'common', material: 'concreteLight',
      polygon: [[12.500, 0.000], [22.167, 0.000], [21.333, 3.000], [13.333, 3.000]],
      yTop: 0.02, thickness: 0.5 },

    // Front Hallways & Front Closets (Tile floor at 250.17' = +0.500, clipped cleanly along 45° chamfer!)
    { id: 'slab_hall_a', label: 'Unit A Entry & Hallway (250.17\')', unit: 'A', material: 'tileLight',
      polygon: [
        [12.500, -3.500], [17.333, -3.500], [17.333, -31.127],
        [6.727, -31.127], [6.727, -23.020], [11.373, -23.020], [12.500, -21.873],
      ],
      yTop: L.hallway, thickness: 0.8 },
    { id: 'slab_hall_b', label: 'Unit B Entry & Hallway (250.17\')', unit: 'B', material: 'tileLight',
      polygon: [
        [17.333, -3.500], [22.850, -3.500], [22.850, -21.873],
        [24.000, -23.020], [29.080, -23.020], [29.080, -31.127], [17.333, -31.127],
      ],
      yTop: L.hallway, thickness: 0.8 },

    // Rear Basement Finished Slabs (250.83' = +1.167, +8" step up at Z=-31.127)
    // Slab under both stairwells (Hallway level +0.500 continuous under upper stair flights)
    { id: 'slab_under_stairs', label: 'Under-Stair Structural Slab', unit: 'common', material: 'tileLight',
      x1: 13.040, x2: 21.627, z1: -38.253, z2: -31.000, yTop: L.hallway, thickness: 0.9 },
    // Unit A Bathroom + Rear Passage (X = 0.413..13.413, Z = -36.460..-26.667) — Option 2 Dark Gold-Veined Slab
    { id: 'slab_bath_a', label: 'Unit A Bathroom Tile — Option 2 Veined Marble', unit: 'A', material: 'tileBsmtMarble',
      x1: 0.413, x2: 9.040, z1: -35.960, z2: -26.667, yTop: L.basementRear, thickness: 1.4 },
    { id: 'slab_pass_a', label: 'Unit A Rear Hall Transition', unit: 'A', material: 'tileLight',
      x1: 9.040, x2: 13.413, z1: -35.960, z2: -31.127, yTop: L.basementRear, thickness: 1.4 },
    // Unit A Recreation Room (X = 1.247..17.333, Z = -55.000..-35.587)
    { id: 'slab_rec_a', label: 'Unit A Rec Room Tile (250.83\')', unit: 'A', material: 'tileWarm',
      x1: 1.247, x2: 17.333, z1: -55.000, z2: -35.587, yTop: L.basementRear, thickness: 1.4 },

    // Unit B Bathroom + Rear Passage (X = 25.627..36.000, Z = -35.960..-26.667)
    { id: 'slab_bath_b', label: 'Unit B Bathroom Tile (250.83\')', unit: 'B', material: 'tileBath',
      x1: 25.627, x2: 36.000, z1: -35.960, z2: -26.667, yTop: L.basementRear, thickness: 1.4 },
    { id: 'slab_pass_b', label: 'Unit B Rear Hall Transition', unit: 'B', material: 'tileLight',
      x1: 21.247, x2: 25.627, z1: -35.960, z2: -31.127, yTop: L.basementRear, thickness: 1.4 },
    // Unit B Recreation Room (X = 17.333..36.000, Z = -55.000..-35.587)
    { id: 'slab_rec_b', label: 'Unit B Rec Room Tile (250.83\')', unit: 'B', material: 'tileWarm',
      x1: 17.333, x2: 36.000, z1: -55.000, z2: -35.587, yTop: L.basementRear, thickness: 1.4 },

    // Concrete Rear Platforms / Patios (250.33' = +0.667, DN 6" from Rec Room)
    { id: 'patio_a', label: 'Unit A Rear Concrete Platform (250.33\')', unit: 'A', material: 'concretePatio',
      x1: 7.580, x2: 17.333, z1: -61.007, z2: -55.000, yTop: L.rearPatio, thickness: 0.75 },
    { id: 'patio_b', label: 'Unit B Rear Concrete Platform (250.33\')', unit: 'B', material: 'concretePatio',
      x1: 17.333, x2: 27.080, z1: -61.007, z2: -55.000, yTop: L.rearPatio, thickness: 0.75 },
    // Unit B AC Condenser Concrete Pad (4'-0" x 4'-0")
    { id: 'ac_pad_b', label: 'Unit B AC Condenser Pad', unit: 'B', material: 'concreteLight',
      x1: 29.500, x2: 33.500, z1: -59.000, z2: -55.000, yTop: L.rearPatio - 0.15, thickness: 0.5 },
  ],

  // =========================================================================
  // 2. STRUCTURAL & PARTITION WALLS WITH EXACT PUNCHED OPENINGS
  // Every wall has exact [x1,x2,z1,z2] faces matching Sheet A2 CAD vectors (<0.1")
  // Openings along the wall span automatically punch full/partial voids!
  // =========================================================================
  walls: [
    // --- EXTERIOR FRONT MASONRY WALLS (Brick Veneer over CMU, thickness 10.5" = 0.873') ---
    {
      id: 'ext_front_a', name: 'Front Wall — Unit A Garage', kind: 'exteriorBrick', unit: 'A',
      axis: 'x', z1: -0.873, z2: 0.000, x1: 0.000, x2: 12.500, y1: L.garageFront, y2: H_CLG,
      openings: [
        // Garage door 9'-0" x 8'-0" (per A1 Front Elevation)
        { id: 'op_gar_a', a1: 1.667, a2: 10.667, y1: L.garageFront, y2: L.garageFront + 8.000 },
      ],
    },
    {
      id: 'ext_front_b', name: 'Front Wall — Unit B Garage', kind: 'exteriorBrick', unit: 'B',
      axis: 'x', z1: -0.873, z2: 0.000, x1: 22.167, x2: 36.000, y1: L.garageFront, y2: H_CLG,
      openings: [
        // Garage door 10'-0" x 8'-0" (per A1 Front Elevation)
        { id: 'op_gar_b', a1: 24.080, a2: 34.080, y1: L.garageFront, y2: L.garageFront + 8.000 },
      ],
    },
    // Entry alcove front headers (masonry arch beam above recessed entry opening at Z=0..-0.873)
    {
      id: 'ext_entry_hdr_a', name: 'Unit A Entry Alcove Header', kind: 'exteriorBrick', unit: 'A',
      axis: 'x', z1: -0.873, z2: 0.000, x1: 12.500, x2: 16.580, y1: 8.250, y2: H_CLG, openings: [],
    },
    {
      id: 'ext_entry_hdr_b', name: 'Unit B Entry Alcove Header', kind: 'exteriorBrick', unit: 'B',
      axis: 'x', z1: -0.873, z2: 0.000, x1: 18.080, x2: 22.167, y1: 8.250, y2: H_CLG, openings: [],
    },
    // Center brick pier separating Unit A & Unit B recessed entries
    {
      id: 'ext_entry_center_pier', name: 'Center Entry Brick Pier', kind: 'exteriorBrick', unit: 'common',
      axis: 'z', x1: 16.580, x2: 18.080, z1: -3.500, z2: 0.000, y1: L.garageFront, y2: H_CLG, openings: [],
    },
    // Unit A recessed entry left cheek wall & recessed entry door wall
    {
      id: 'ext_entry_cheek_a', name: 'Unit A Entry Left Cheek Wall', kind: 'exteriorBrick', unit: 'A',
      axis: 'z', x1: 11.627, x2: 12.500, z1: -4.373, z2: -0.873, y1: L.garageFront, y2: H_CLG, openings: [],
    },
    {
      id: 'ext_entry_wall_a', name: 'Unit A Recessed Entry Wall', kind: 'exteriorBrick', unit: 'A',
      axis: 'x', z1: -4.373, z2: -3.500, x1: 12.500, x2: 16.913, y1: L.entryStoop, y2: H_CLG,
      openings: [
        // 36"x84" Exterior Entry Door (opening 13.127..16.293, leaf 13.207..16.207)
        { id: 'op_entry_a', a1: 13.127, a2: 16.293, y1: L.hallway, y2: L.hallway + 7.000 },
      ],
    },
    // Unit B recessed entry right cheek wall & recessed entry door wall
    {
      id: 'ext_entry_cheek_b', name: 'Unit B Entry Right Cheek Wall', kind: 'exteriorBrick', unit: 'B',
      axis: 'z', x1: 22.167, x2: 23.040, z1: -4.373, z2: -0.873, y1: L.garageFront, y2: H_CLG, openings: [],
    },
    {
      id: 'ext_entry_wall_b', name: 'Unit B Recessed Entry Wall', kind: 'exteriorBrick', unit: 'B',
      axis: 'x', z1: -4.373, z2: -3.500, x1: 17.747, x2: 22.167, y1: L.entryStoop, y2: H_CLG,
      openings: [
        // 36"x84" Exterior Entry Door (opening 18.540..21.707, leaf 18.627..21.627)
        { id: 'op_entry_b', a1: 18.540, a2: 21.707, y1: L.hallway, y2: L.hallway + 7.000 },
      ],
    },

    // --- EXTERIOR LEFT WALL (UNIT A — DOUBLE JOG FOR STORM EASEMENT) ---
    {
      id: 'ext_left_1', name: 'Left Wall — Unit A Garage/Utility (X=0\'-0")', kind: 'exteriorBrick', unit: 'A',
      axis: 'z', x1: 0.000, x2: 0.873, z1: -27.000, z2: -0.873, y1: L.garageFront, y2: H_CLG, openings: [],
    },
    {
      id: 'ext_left_jog1', name: 'Left Wall Step-In #1 (+5.0")', kind: 'exteriorBrick', unit: 'A',
      axis: 'x', z1: -27.000, z2: -26.293, x1: 0.413, x2: 1.293, y1: L.garageRear, y2: H_CLG, openings: [],
    },
    {
      id: 'ext_left_2', name: 'Left Wall — Unit A Bath (X=+0\'-5")', kind: 'exteriorBrick', unit: 'A',
      axis: 'z', x1: 0.413, x2: 1.293, z1: -36.460, z2: -27.000, y1: L.garageRear, y2: H_CLG,
      openings: [
        // Andersen C135 Tempered (2'-0" W x 3'-5" H, sill 3'-3" above Rear Basement 1.167 -> 4.417..7.833)
        { id: 'op_win_bath_a', a1: -32.087, a2: -30.087, y1: L.basementRear + 3.250, y2: L.basementRear + 6.667 },
      ],
    },
    {
      id: 'ext_left_jog2', name: 'Left Wall Step-In #2 (+10.0")', kind: 'exteriorBrick', unit: 'A',
      axis: 'x', z1: -36.460, z2: -35.587, x1: 1.247, x2: 2.127, y1: L.basementRear - 0.5, y2: H_CLG, openings: [],
    },
    {
      id: 'ext_left_3', name: 'Left Wall — Unit A Rec Room (X=+1\'-3")', kind: 'exteriorBrick', unit: 'A',
      axis: 'z', x1: 1.247, x2: 2.127, z1: -55.000, z2: -36.460, y1: L.basementRear - 0.5, y2: H_CLG,
      openings: [
        // Andersen C24 Twin Casement #1 (4'-0" W x 4'-0" H, sill 2'-8" above 1.167 -> 3.833..7.833)
        { id: 'op_win_rec_a1', a1: -43.253, a2: -39.253, y1: L.basementRear + 2.667, y2: L.basementRear + 6.667 },
        // Andersen C24 Twin Casement #2 (4'-0" W x 4'-0" H)
        { id: 'op_win_rec_a2', a1: -53.000, a2: -49.000, y1: L.basementRear + 2.667, y2: L.basementRear + 6.667 },
      ],
    },

    // --- EXTERIOR RIGHT WALL (UNIT B — STRAIGHT 55'-0") ---
    {
      id: 'ext_right', name: 'Right Wall — Unit B Full Length (X=36\'-0")', kind: 'exteriorBrick', unit: 'B',
      axis: 'z', x1: 35.127, x2: 36.000, z1: -55.000, z2: -0.873, y1: L.garageFront, y2: H_CLG,
      openings: [
        // Andersen C135 Tempered (Bath)
        { id: 'op_win_bath_b', a1: -32.087, a2: -30.087, y1: L.basementRear + 3.250, y2: L.basementRear + 6.667 },
        // Andersen C24 Twin Casement #1 (Rec Room)
        { id: 'op_win_rec_b1', a1: -43.253, a2: -39.253, y1: L.basementRear + 2.667, y2: L.basementRear + 6.667 },
        // Andersen C24 Twin Casement #2 (Rec Room)
        { id: 'op_win_rec_b2', a1: -53.000, a2: -49.000, y1: L.basementRear + 2.667, y2: L.basementRear + 6.667 },
      ],
    },

    // --- EXTERIOR REAR WALL (34'-9" WIDE, Z = -55.000..-54.127) ---
    {
      id: 'ext_rear', name: 'Rear Wall — Rec Rooms (34\'-9")', kind: 'exteriorBrick', unit: 'common',
      axis: 'x', z1: -55.000, z2: -54.127, x1: 2.127, x2: 35.127, y1: L.rearPatio - 0.5, y2: H_CLG,
      openings: [
        // Unit A Rear Slider (Andersen PS6 72"x80", 6'-0" x 6'-8")
        { id: 'op_slider_a', a1: 8.080, a2: 14.080, y1: L.basementRear, y2: L.basementRear + 6.667 },
        // Unit B Rear Slider (Andersen PS6 72"x80", 6'-0" x 6'-8")
        { id: 'op_slider_b', a1: 20.580, a2: 26.580, y1: L.basementRear, y2: L.basementRear + 6.667 },
      ],
    },

    // --- 2-HR FIRE-RATED PARTY WALL (UNIT A / UNIT B SEPARATION) ---
    {
      id: 'party_wall', name: '2-Hr Fire-Rated Party Wall (UL U336 / 10" CMU)', kind: 'partyWall', unit: 'common',
      axis: 'z', x1: 16.913, x2: 17.747, z1: -54.127, z2: -3.500, y1: L.garageRear, y2: H_CLG, openings: [],
    },

    // =========================================================================
    // INTERIOR PARTITIONS — UNIT A (LEFT)
    // =========================================================================
    // Garage-to-Hallway 1-Hr Fire Wall (X=12.333..12.707)
    {
      id: 'int_gar_hall_a', name: 'Unit A Garage / Hallway 1-Hr Fire Wall', kind: 'fireWall', unit: 'A',
      axis: 'z', x1: 12.333, x2: 12.707, z1: -21.873, z2: -4.373, y1: L.garageFront, y2: H_CLG,
      openings: [
        // 36"x80" 1-Hr Fire Rated Self-Closing Door
        { id: 'op_fire_a', a1: -20.793, a2: -17.627, y1: L.hallway, y2: L.hallway + 6.667 },
      ],
    },
    // 45-degree chamfer corner wall linking Garage/Hallway to Utility/Closet
    {
      id: 'int_chamfer_a', name: 'Unit A Hallway Corner Chamfer', kind: 'fireWall', unit: 'A',
      polygon: [
        [11.220, -22.833], [12.333, -21.720], [12.707, -21.873], [11.373, -23.207],
      ],
      y1: L.garageRear, y2: H_CLG,
    },
    // Garage Rear Wall (Utility Room front + Front Closet front, Z=-23.207..-22.833)
    {
      id: 'int_gar_rear_a', name: 'Unit A Garage Rear / Utility 1-Hr Fire Wall', kind: 'fireWall', unit: 'A',
      axis: 'x', z1: -23.207, z2: -22.833, x1: 0.873, x2: 11.373, y1: L.garageRear, y2: H_CLG,
      openings: [
        // (2)-30"x80" Louvered Utility Room Double Doors (X=1.260..6.260, 5'-0" x 6'-8")
        { id: 'op_util_a', a1: 1.260, a2: 6.260, y1: L.garageRear, y2: L.garageRear + 6.667 },
      ],
    },
    // Utility Room / Front Closet divider (X=6.540..6.913)
    {
      id: 'int_util_cl_a', name: 'Unit A Utility / Closet Partition', kind: 'fireWall', unit: 'A',
      axis: 'z', x1: 6.540, x2: 6.913, z1: -26.293, z2: -23.207, y1: L.garageRear, y2: H_CLG, openings: [],
    },
    // Utility + Front Closet Rear Wall / Bath + Rear Closet Front Wall (Z=-26.667..-26.293)
    {
      id: 'int_util_bath_a', name: 'Unit A Utility / Bath Partition', kind: 'fireWall', unit: 'A',
      axis: 'x', z1: -26.667, z2: -26.293, x1: 0.873, x2: 8.667, y1: L.garageRear, y2: H_CLG, openings: [],
    },
    // Bath / Rear Closet divider (X=6.293..6.667)
    {
      id: 'int_bath_cl_a', name: 'Unit A Bath / Rear Closet Partition', kind: 'interior', unit: 'A',
      axis: 'z', x1: 6.293, x2: 6.667, z1: -31.627, z2: -26.667, y1: L.hallway, y2: H_CLG, openings: [],
    },
    // Rear Closet Rear Wall (Z=-31.627..-31.253)
    {
      id: 'int_rear_cl_a', name: 'Unit A Rear Closet Back Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -31.627, z2: -31.253, x1: 6.293, x2: 8.667, y1: L.hallway, y2: H_CLG, openings: [],
    },
    // Hallway West Wall (Closets + Bath entry, X=8.667..9.040, Z=-35.960..-23.207)
    {
      id: 'int_hall_side_a', name: 'Unit A Hallway Closets & Bath Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 8.667, x2: 9.040, z1: -35.960, z2: -23.207, y1: L.hallway, y2: H_CLG,
      openings: [
        // Front Coat Closet 30"x80" (Z=-26.000..-23.500)
        { id: 'op_cl1_a', a1: -26.000, a2: -23.500, y1: L.hallway, y2: L.hallway + 6.667 },
        // Rear Double Closet (2)-24"x80" (Z=-30.920..-26.920)
        { id: 'op_cl2_a', a1: -30.920, a2: -26.920, y1: L.hallway, y2: L.hallway + 6.667 },
        // Bathroom Door 30"x80" (Z=-35.253..-32.753, floor at Rear Basement +1.167)
        { id: 'op_bath_a', a1: -35.253, a2: -32.753, y1: L.basementRear, y2: L.basementRear + 6.667 },
      ],
    },
    // Bath / Rec Room Rear Wall (Z=-35.960..-35.587)
    {
      id: 'int_bath_rec_a', name: 'Unit A Bathroom / Rec Room Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -35.960, z2: -35.587, x1: 1.293, x2: 9.040, y1: L.basementRear, y2: H_CLG, openings: [],
    },
    // Hallway / Rec Room Door Wall (Z=-32.420..-32.040, X=9.040..13.040)
    {
      id: 'int_hall_rec_a', name: 'Unit A Hallway / Rec Room Partition', kind: 'interior', unit: 'A',
      axis: 'x', z1: -32.420, z2: -32.040, x1: 9.040, x2: 13.040, y1: L.basementRear, y2: H_CLG,
      openings: [
        // 32"x80" Rec Room Passage Door (X=10.040..12.707)
        { id: 'op_rec_a', a1: 10.040, a2: 12.707, y1: L.basementRear, y2: L.basementRear + 6.667 },
      ],
    },
    // Stairwell West Wall (full height beside upper stairs Z=-38.253..-31.227)
    {
      id: 'int_stair_side_a', name: 'Unit A Stairwell Enclosure Wall', kind: 'interior', unit: 'A',
      axis: 'z', x1: 13.040, x2: 13.413, z1: -38.253, z2: -31.227, y1: L.hallway, y2: H_CLG, openings: [],
    },
    // Stairwell Rear Wall (Z=-38.253..-37.713, X=13.040..16.913)
    {
      id: 'int_stair_rear_a', name: 'Unit A Stairwell Rear Wall', kind: 'interior', unit: 'A',
      axis: 'x', z1: -38.253, z2: -37.713, x1: 13.040, x2: 16.913, y1: L.basementRear, y2: H_CLG, openings: [],
    },

    // =========================================================================
    // INTERIOR PARTITIONS — UNIT B (RIGHT)
    // =========================================================================
    // Garage-to-Hallway 1-Hr Fire Wall (X=22.667..23.040)
    {
      id: 'int_gar_hall_b', name: 'Unit B Garage / Hallway 1-Hr Fire Wall', kind: 'fireWall', unit: 'B',
      axis: 'z', x1: 22.667, x2: 23.040, z1: -21.873, z2: -4.373, y1: L.garageFront, y2: H_CLG,
      openings: [
        // 36"x80" 1-Hr Fire Rated Self-Closing Door
        { id: 'op_fire_b', a1: -20.793, a2: -17.627, y1: L.hallway, y2: L.hallway + 6.667 },
      ],
    },
    // 45-degree chamfer corner wall
    {
      id: 'int_chamfer_b', name: 'Unit B Hallway Corner Chamfer', kind: 'fireWall', unit: 'B',
      polygon: [
        [23.040, -21.720], [24.153, -22.833], [24.000, -23.207], [22.667, -21.873],
      ],
      y1: L.garageRear, y2: H_CLG,
    },
    // Garage Rear Wall (Front Closet + Utility front, Z=-23.207..-22.833)
    {
      id: 'int_gar_rear_b', name: 'Unit B Garage Rear / Utility 1-Hr Fire Wall', kind: 'fireWall', unit: 'B',
      axis: 'x', z1: -23.207, z2: -22.833, x1: 24.000, x2: 35.127, y1: L.garageRear, y2: H_CLG,
      openings: [
        // (2)-30"x80" Louvered Utility Room Double Doors (X=29.727..34.727, 5'-0" x 6'-8")
        { id: 'op_util_b', a1: 29.727, a2: 34.727, y1: L.garageRear, y2: L.garageRear + 6.667 },
      ],
    },
    // Front Closet / Utility divider (X=29.080..29.460)
    {
      id: 'int_util_cl_b', name: 'Unit B Closet / Utility Partition', kind: 'fireWall', unit: 'B',
      axis: 'z', x1: 29.080, x2: 29.460, z1: -26.293, z2: -23.207, y1: L.garageRear, y2: H_CLG, openings: [],
    },
    // Utility + Front Closet Rear Wall / Bath + Rear Closet Front Wall (Z=-26.667..-26.293)
    {
      id: 'int_util_bath_b', name: 'Unit B Utility / Bath Partition', kind: 'fireWall', unit: 'B',
      axis: 'x', z1: -26.667, z2: -26.293, x1: 26.000, x2: 35.127, y1: L.garageRear, y2: H_CLG, openings: [],
    },
    // Rear Closet / Bath divider (X=29.080..29.460)
    {
      id: 'int_bath_cl_b', name: 'Unit B Rear Closet / Bath Partition', kind: 'interior', unit: 'B',
      axis: 'z', x1: 29.080, x2: 29.460, z1: -31.627, z2: -26.667, y1: L.hallway, y2: H_CLG, openings: [],
    },
    // Rear Closet Rear Wall (Z=-31.627..-31.253)
    {
      id: 'int_rear_cl_b', name: 'Unit B Rear Closet Back Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -31.627, z2: -31.253, x1: 26.000, x2: 29.460, y1: L.hallway, y2: H_CLG, openings: [],
    },
    // Hallway East Wall (Closets + Bath entry, X=25.627..26.000, Z=-35.960..-23.207)
    {
      id: 'int_hall_side_b', name: 'Unit B Hallway Closets & Bath Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 25.627, x2: 26.000, z1: -35.960, z2: -23.207, y1: L.hallway, y2: H_CLG,
      openings: [
        // Front Coat Closet 30"x80"
        { id: 'op_cl1_b', a1: -26.000, a2: -23.500, y1: L.hallway, y2: L.hallway + 6.667 },
        // Rear Double Closet (2)-24"x80"
        { id: 'op_cl2_b', a1: -30.920, a2: -26.920, y1: L.hallway, y2: L.hallway + 6.667 },
        // Bathroom Door 30"x80"
        { id: 'op_bath_b', a1: -35.253, a2: -32.753, y1: L.basementRear, y2: L.basementRear + 6.667 },
      ],
    },
    // Bath / Rec Room Rear Wall (Z=-35.960..-35.587)
    {
      id: 'int_bath_rec_b', name: 'Unit B Bathroom / Rec Room Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -35.960, z2: -35.587, x1: 25.627, x2: 35.127, y1: L.basementRear, y2: H_CLG, openings: [],
    },
    // Hallway / Rec Room Door Wall (Z=-32.420..-32.040, X=21.627..25.627)
    {
      id: 'int_hall_rec_b', name: 'Unit B Hallway / Rec Room Partition', kind: 'interior', unit: 'B',
      axis: 'x', z1: -32.420, z2: -32.040, x1: 21.627, x2: 25.627, y1: L.basementRear, y2: H_CLG,
      openings: [
        // 32"x80" Rec Room Passage Door (X=21.960..24.627)
        { id: 'op_rec_b', a1: 21.960, a2: 24.627, y1: L.basementRear, y2: L.basementRear + 6.667 },
      ],
    },
    // Stairwell East Wall
    {
      id: 'int_stair_side_b', name: 'Unit B Stairwell Enclosure Wall', kind: 'interior', unit: 'B',
      axis: 'z', x1: 21.247, x2: 21.627, z1: -38.253, z2: -31.227, y1: L.hallway, y2: H_CLG, openings: [],
    },
    // Stairwell Rear Wall
    {
      id: 'int_stair_rear_b', name: 'Unit B Stairwell Rear Wall', kind: 'interior', unit: 'B',
      axis: 'x', z1: -38.253, z2: -37.713, x1: 17.747, x2: 21.627, y1: L.basementRear, y2: H_CLG, openings: [],
    },
  ],

  // =========================================================================
  // 3. ALL 20 ANIMATED DOORS (Exact hinge coords, closed/open angles, types)
  // Convention for 'swing' doors:
  //   hinge: [x, z], width (ft), height (ft), sillY (ft), thickness (ft)
  //   closedAngle: radians in Three.js Y-up (0 = leaf extends along +X, PI/2 = along -Z, PI = along -X, -PI/2 = along +Z)
  //   swingDelta: radians rotation around +Y when opening (+CCW from above, -CW from above)
  //   CHECK: In Three.js right-handed Y-up, rotating (1,0,0) by angle theta around +Y gives (cos(theta), 0, -sin(theta))!
  //     theta = 0       -> (+1, 0,  0) = +X (right)
  //     theta = +PI/2   -> ( 0, 0, -1) = -Z (rear/up on plan)
  //     theta = +PI     -> (-1, 0,  0) = -X (left)
  //     theta = -PI/2   -> ( 0, 0, +1) = +Z (front/down on plan)
  // =========================================================================
  doors: [
    // --- GARAGE OVERHEAD SECTIONAL DOORS (2) ---
    {
      id: 'D-A1', name: 'Unit A Garage Overhead Door', unit: 'A', type: 'overhead',
      callout: '9\'-0" W × 8\'-0" H (A1 Elev; A2 note 7\'-0")',
      x1: 1.667, x2: 10.667, z: -0.95, sillY: L.garageFront, height: 8.000, panels: 4,
      swingNote: 'Sectional vertical roll-up onto ceiling tracks',
    },
    {
      id: 'D-B1', name: 'Unit B Garage Overhead Door', unit: 'B', type: 'overhead',
      callout: '10\'-0" W × 8\'-0" H (A1 Elev; A2 note 7\'-0")',
      x1: 24.080, x2: 34.080, z: -0.95, sillY: L.garageFront, height: 8.000, panels: 4,
      swingNote: 'Sectional vertical roll-up onto ceiling tracks',
    },

    // --- FRONT EXTERIOR ENTRY DOORS (2) ---
    // Unit A: hinge (16.207, -4.373), closed along -X (PI) to 13.207, opens to -Z (+PI/2) => delta = -PI/2
    {
      id: 'D-A2', name: 'Unit A Front Entry Door', unit: 'A', type: 'exteriorEntry',
      callout: '36" × 84" Exterior Entry Door',
      hinge: [16.207, -4.373], width: 3.000, height: 7.000, sillY: L.hallway, thickness: 0.146,
      closedAngle: Math.PI, swingDelta: -Math.PI / 2,
      swingNote: 'Right-hand inswing into Unit A Hallway',
    },
    // Unit B: hinge (18.627, -4.373), closed along +X (0) to 21.627, opens to -Z (+PI/2) => delta = +PI/2
    {
      id: 'D-B2', name: 'Unit B Front Entry Door', unit: 'B', type: 'exteriorEntry',
      callout: '36" × 84" Exterior Entry Door',
      hinge: [18.627, -4.373], width: 3.000, height: 7.000, sillY: L.hallway, thickness: 0.146,
      closedAngle: 0, swingDelta: Math.PI / 2,
      swingNote: 'Left-hand inswing into Unit B Hallway',
    },

    // --- GARAGE-TO-HALLWAY 1-HR FIRE-RATED DOORS (2) ---
    // Unit A: hinge (12.707, -17.707), closed along -Z (+PI/2) to -20.707, opens to +X (0) => delta = -PI/2
    {
      id: 'D-A3', name: 'Unit A Garage-to-Hallway Fire Door', unit: 'A', type: 'fireDoor',
      callout: '36" × 80" 1-Hr Fire-Rated Self-Closing',
      hinge: [12.707, -17.707], width: 3.000, height: 6.667, sillY: L.hallway, thickness: 0.146,
      closedAngle: Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'Swings inward (+X) into Hallway; 6" step down into Garage',
    },
    // Unit B: hinge (22.667, -17.707), closed along -Z (+PI/2) to -20.707, opens to -X (PI) => delta = +PI/2
    {
      id: 'D-B3', name: 'Unit B Garage-to-Hallway Fire Door', unit: 'B', type: 'fireDoor',
      callout: '36" × 80" 1-Hr Fire-Rated Self-Closing',
      hinge: [22.667, -17.707], width: 3.000, height: 6.667, sillY: L.hallway, thickness: 0.146,
      closedAngle: Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'Swings inward (-X) into Hallway; 6" step down into Garage',
    },

    // --- UTILITY ROOM DOUBLE LOUVERED DOORS (4 leaves) ---
    // Unit A Left leaf: hinge (1.260, -22.833), closed along +X (0), opens to +Z (-PI/2) => delta = -PI/2
    {
      id: 'D-A4L', name: 'Unit A Utility Louvered Door (Left)', unit: 'A', type: 'louvered',
      callout: '(2)-30" × 80" Louvered Double Door (Left)',
      hinge: [1.260, -22.833], width: 2.500, height: 6.667, sillY: L.garageRear, thickness: 0.125,
      closedAngle: 0, swingDelta: -Math.PI / 2,
      swingNote: 'Swings outward (+Z) into Garage',
    },
    // Unit A Right leaf: hinge (6.260, -22.833), closed along -X (PI), opens to +Z (-PI/2 = 3PI/2) => delta = +PI/2
    {
      id: 'D-A4R', name: 'Unit A Utility Louvered Door (Right)', unit: 'A', type: 'louvered',
      callout: '(2)-30" × 80" Louvered Double Door (Right)',
      hinge: [6.260, -22.833], width: 2.500, height: 6.667, sillY: L.garageRear, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2,
      swingNote: 'Swings outward (+Z) into Garage',
    },
    // Unit B Left leaf: hinge (29.727, -22.833), closed along +X (0), opens to +Z (-PI/2) => delta = -PI/2
    {
      id: 'D-B4L', name: 'Unit B Utility Louvered Door (Left)', unit: 'B', type: 'louvered',
      callout: '(2)-30" × 80" Louvered Double Door (Left)',
      hinge: [29.727, -22.833], width: 2.500, height: 6.667, sillY: L.garageRear, thickness: 0.125,
      closedAngle: 0, swingDelta: -Math.PI / 2,
      swingNote: 'Swings outward (+Z) into Garage',
    },
    // Unit B Right leaf: hinge (34.727, -22.833), closed along -X (PI), opens to +Z (-PI/2) => delta = +PI/2
    {
      id: 'D-B4R', name: 'Unit B Utility Louvered Door (Right)', unit: 'B', type: 'louvered',
      callout: '(2)-30" × 80" Louvered Double Door (Right)',
      hinge: [34.727, -22.833], width: 2.500, height: 6.667, sillY: L.garageRear, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: Math.PI / 2,
      swingNote: 'Swings outward (+Z) into Garage',
    },

    // --- FRONT HALLWAY COAT CLOSETS (2) ---
    // Unit A: hinge (9.040, -23.500), closed along -Z (+PI/2) to -26.000, opens to +X (0) => delta = -PI/2
    {
      id: 'D-A5', name: 'Unit A Front Coat Closet Door', unit: 'A', type: 'interior',
      callout: '30" × 80" Closet Door',
      hinge: [9.040, -23.500], width: 2.500, height: 6.667, sillY: L.hallway, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'Swings outward (+X) into Hallway',
    },
    // Unit B: hinge (25.627, -23.500), closed along -Z (+PI/2) to -26.000, opens to -X (PI) => delta = +PI/2
    {
      id: 'D-B5', name: 'Unit B Front Coat Closet Door', unit: 'B', type: 'interior',
      callout: '30" × 80" Closet Door',
      hinge: [25.627, -23.500], width: 2.500, height: 6.667, sillY: L.hallway, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'Swings outward (-X) into Hallway',
    },

    // --- REAR HALLWAY DOUBLE CLOSETS (4 leaves: 2×24" per unit) ---
    // Unit A Front leaf: hinge (9.040, -26.920), closed along -Z (+PI/2), opens to +X (0) => delta = -PI/2
    {
      id: 'D-A6F', name: 'Unit A Rear Closet Double Door (Front)', unit: 'A', type: 'interior',
      callout: '(2)-24" × 80" Closet Pair (Front Leaf)',
      hinge: [9.040, -26.920], width: 2.000, height: 6.667, sillY: L.hallway, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'Swings outward (+X) into Hallway',
    },
    // Unit A Rear leaf: hinge (9.040, -30.920), closed along +Z (-PI/2), opens to +X (0) => delta = +PI/2
    {
      id: 'D-A6R', name: 'Unit A Rear Closet Double Door (Rear)', unit: 'A', type: 'interior',
      callout: '(2)-24" × 80" Closet Pair (Rear Leaf)',
      hinge: [9.040, -30.920], width: 2.000, height: 6.667, sillY: L.hallway, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'Swings outward (+X) into Hallway',
    },
    // Unit B Front leaf: hinge (25.627, -26.920), closed along -Z (+PI/2), opens to -X (PI) => delta = +PI/2
    {
      id: 'D-B6F', name: 'Unit B Rear Closet Double Door (Front)', unit: 'B', type: 'interior',
      callout: '(2)-24" × 80" Closet Pair (Front Leaf)',
      hinge: [25.627, -26.920], width: 2.000, height: 6.667, sillY: L.hallway, thickness: 0.125,
      closedAngle: Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'Swings outward (-X) into Hallway',
    },
    // Unit B Rear leaf: hinge (25.627, -30.920), closed along +Z (-PI/2), opens to -X (PI = -PI) => delta = -PI/2
    {
      id: 'D-B6R', name: 'Unit B Rear Closet Double Door (Rear)', unit: 'B', type: 'interior',
      callout: '(2)-24" × 80" Closet Pair (Rear Leaf)',
      hinge: [25.627, -30.920], width: 2.000, height: 6.667, sillY: L.hallway, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'Swings outward (-X) into Hallway',
    },

    // --- HALLWAY-TO-REC ROOM PASSAGE DOORS (2) ---
    // Unit A: hinge (12.707, -32.420), closed along -X (PI) to 10.040, opens to -Z (+PI/2) => delta = -PI/2
    {
      id: 'D-A7', name: 'Unit A Rec Room Passage Door', unit: 'A', type: 'interior',
      callout: '32" × 80" Interior Door',
      hinge: [12.707, -32.420], width: 2.667, height: 6.667, sillY: L.basementRear, thickness: 0.125,
      closedAngle: Math.PI, swingDelta: -Math.PI / 2,
      swingNote: 'Swings inward (-Z) into Rec Room after 8" step up',
    },
    // Unit B: hinge (21.960, -32.420), closed along +X (0) to 24.627, opens to -Z (+PI/2) => delta = +PI/2
    {
      id: 'D-B7', name: 'Unit B Rec Room Passage Door', unit: 'B', type: 'interior',
      callout: '32" × 80" Interior Door',
      hinge: [21.960, -32.420], width: 2.667, height: 6.667, sillY: L.basementRear, thickness: 0.125,
      closedAngle: 0, swingDelta: Math.PI / 2,
      swingNote: 'Swings inward (-Z) into Rec Room after 8" step up',
    },

    // --- BATHROOM DOORS (2) ---
    // Unit A: hinge (8.667, -35.253), closed along +Z (-PI/2) to -32.753, opens to -X (-PI) => delta = -PI/2
    {
      id: 'D-A8', name: 'Unit A Basement Bathroom Door', unit: 'A', type: 'interior',
      callout: '30" × 80" Bathroom Door',
      hinge: [8.667, -35.253], width: 2.500, height: 6.667, sillY: L.basementRear, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: -Math.PI / 2,
      swingNote: 'Swings inward (-X) into Bathroom',
    },
    // Unit B: hinge (26.000, -35.253), closed along +Z (-PI/2) to -32.753, opens to +X (0) => delta = +PI/2
    {
      id: 'D-B8', name: 'Unit B Basement Bathroom Door', unit: 'B', type: 'interior',
      callout: '30" × 80" Bathroom Door',
      hinge: [26.000, -35.253], width: 2.500, height: 6.667, sillY: L.basementRear, thickness: 0.125,
      closedAngle: -Math.PI / 2, swingDelta: Math.PI / 2,
      swingNote: 'Swings inward (+X) into Bathroom',
    },

    // --- REAR SLIDING PATIO DOORS (2) ---
    // Unit A: X=8.080..14.080, Left fixed (8.187..11.127), Right active slides LEFT (-X)
    {
      id: 'D-A9', name: 'Unit A Rear Sliding Patio Door', unit: 'A', type: 'slider',
      callout: 'ANDERSEN PS6 — 72" × 80" Gliding Patio Door',
      x1: 8.080, x2: 14.080, z: -54.48, sillY: L.basementRear, height: 6.667,
      slideDir: -1, activeSide: 'right',
      swingNote: 'Right panel glides left (-X) behind fixed left panel; 6" step down to patio',
    },
    // Unit B: X=20.580..26.580, Right fixed (23.540..26.480), Left active slides RIGHT (+X)
    {
      id: 'D-B9', name: 'Unit B Rear Sliding Patio Door', unit: 'B', type: 'slider',
      callout: 'ANDERSEN PS6 — 72" × 80" Gliding Patio Door',
      x1: 20.580, x2: 26.580, z: -54.48, sillY: L.basementRear, height: 6.667,
      slideDir: +1, activeSide: 'left',
      swingNote: 'Left panel glides right (+X) behind fixed right panel; 6" step down to patio',
    },
  ],

  // =========================================================================
  // 4. ALL 6 ANDERSEN BASEMENT WINDOWS (Exact A2 plan + A1 elevation heights)
  // =========================================================================
  windows: [
    // Unit A Left Side (SSE facing — bright midday sun)
    {
      id: 'W-A1', name: 'Unit A Bath Window', unit: 'A', model: 'ANDERSEN C135 (TEMPERED)',
      wallSide: 'left', axis: 'z', x: 0.85, z1: -32.087, z2: -30.087,
      sillY: L.basementRear + 3.250, height: 3.417, panes: 1, tempered: true, casement: true,
      note: '2\'-0" W × 3\'-5" H, sill 3\'-3", head 6\'-8" (Sheet A1 Right/Left Elev)',
    },
    {
      id: 'W-A2', name: 'Unit A Rec Room Front Window', unit: 'A', model: 'ANDERSEN C24 (TWIN)',
      wallSide: 'left', axis: 'z', x: 1.68, z1: -43.253, z2: -39.253,
      sillY: L.basementRear + 2.667, height: 4.000, panes: 2, tempered: false, casement: true,
      note: '4\'-0" W × 4\'-0" H twin casement, sill 2\'-8", head 6\'-8" (Sheet A1)',
    },
    {
      id: 'W-A3', name: 'Unit A Rec Room Rear Window', unit: 'A', model: 'ANDERSEN C24 (TWIN)',
      wallSide: 'left', axis: 'z', x: 1.68, z1: -53.000, z2: -49.000,
      sillY: L.basementRear + 2.667, height: 4.000, panes: 2, tempered: false, casement: true,
      note: '4\'-0" W × 4\'-0" H twin casement, sill 2\'-8", head 6\'-8" (Sheet A1)',
    },
    // Unit B Right Side (NNW facing — north light)
    {
      id: 'W-B1', name: 'Unit B Bath Window', unit: 'B', model: 'ANDERSEN C135 (TEMPERED)',
      wallSide: 'right', axis: 'z', x: 35.56, z1: -32.087, z2: -30.087,
      sillY: L.basementRear + 3.250, height: 3.417, panes: 1, tempered: true, casement: true,
      note: '2\'-0" W × 3\'-5" H, sill 3\'-3", head 6\'-8" (Sheet A1 Right Elev)',
    },
    {
      id: 'W-B2', name: 'Unit B Rec Room Front Window', unit: 'B', model: 'ANDERSEN C24 (TWIN)',
      wallSide: 'right', axis: 'z', x: 35.56, z1: -43.253, z2: -39.253,
      sillY: L.basementRear + 2.667, height: 4.000, panes: 2, tempered: false, casement: true,
      note: '4\'-0" W × 4\'-0" H twin casement, sill 2\'-8", head 6\'-8" (Sheet A1 Right Elev)',
    },
    {
      id: 'W-B3', name: 'Unit B Rec Room Rear Window', unit: 'B', model: 'ANDERSEN C24 (TWIN)',
      wallSide: 'right', axis: 'z', x: 35.56, z1: -53.000, z2: -49.000,
      sillY: L.basementRear + 2.667, height: 4.000, panes: 2, tempered: false, casement: true,
      note: '4\'-0" W × 4\'-0" H twin casement, sill 2\'-8", head 6\'-8" (Sheet A1 Right Elev)',
    },
  ],

  // =========================================================================
  // 5. STAIRS & INTERIOR FLOOR STEP TRANSITIONS
  // =========================================================================
  stairs: [
    // Unit A Main Stairway: 15 risers from Hallway (+0.500') up to 1st Floor (+10.333')
    {
      id: 'stair_a', name: 'Unit A Stairs to 1st Floor (15 Risers)', unit: 'A',
      x1: 13.413, x2: 16.913, zStart: -25.873, treadRun: 0.8333, risers: 15,
      yStart: L.hallway, yEnd: L.firstFloor, direction: -1, railSide: 'left',
    },
    // Unit B Main Stairway: 15 risers from Hallway (+0.500') up to 1st Floor (+10.333')
    {
      id: 'stair_b', name: 'Unit B Stairs to 1st Floor (15 Risers)', unit: 'B',
      x1: 17.747, x2: 21.247, zStart: -25.873, treadRun: 0.8333, risers: 15,
      yStart: L.hallway, yEnd: L.firstFloor, direction: -1, railSide: 'right',
    },
  ],

  // =========================================================================
  // 6. BUILT-IN FIXTURES (Bathrooms, Fireplaces, Beverage Centers, Mechanicals, Deck Posts)
  // =========================================================================
  builtIns: [
    // --- UNIT A REC ROOM BUILT-INS (along party wall X=14.500..16.913) ---
    { id: 'bev_a', kind: 'cabinetCounter', label: 'Unit A Beverage Center & Sink', unit: 'A',
      x1: 14.500, x2: 16.580, z1: -54.127, z2: -48.380, y1: L.basementRear, height: 3.0,
      sink: { x1: 14.70, x2: 16.38, z1: -53.25, z2: -51.65 } },
    { id: 'fp_a', kind: 'fireplaceChase', label: 'Unit A Electric Fireplace Chase', unit: 'A',
      x1: 14.500, x2: 16.913, z1: -48.380, z2: -43.880, y1: L.basementRear, y2: H_CLG, faceDir: -1 },
    { id: 'media_a', kind: 'cabinetCounter', label: 'Unit A Built-In Media Millwork', unit: 'A',
      x1: 14.500, x2: 16.580, z1: -43.880, z2: -38.253, y1: L.basementRear, height: 2.5 },

    // --- UNIT B REC ROOM BUILT-INS (along party wall X=17.747..20.167) ---
    { id: 'bev_b', kind: 'cabinetCounter', label: 'Unit B Beverage Center & Sink', unit: 'B',
      x1: 18.080, x2: 20.167, z1: -54.127, z2: -48.380, y1: L.basementRear, height: 3.0,
      sink: { x1: 18.28, x2: 19.96, z1: -53.25, z2: -51.65 } },
    { id: 'fp_b', kind: 'fireplaceChase', label: 'Unit B Electric Fireplace Chase', unit: 'B',
      x1: 17.747, x2: 20.167, z1: -48.380, z2: -43.880, y1: L.basementRear, y2: H_CLG, faceDir: +1 },
    { id: 'media_b', kind: 'cabinetCounter', label: 'Unit B Built-In Media Millwork', unit: 'B',
      x1: 18.080, x2: 20.167, z1: -43.880, z2: -38.253, y1: L.basementRear, height: 2.5 },

    // --- UNIT A BATHROOM FIXTURES (Option 2: Dark Veined Marble + Cream Zellige + Ribbed Walnut Vanity) ---
    { id: 'shower_a', kind: 'shower', label: 'Unit A Walk-In Shower (5\'-0"×3\'-0", Veined Marble)', unit: 'A',
      x1: 1.293, x2: 6.293, z1: -29.707, z2: -26.667, y1: L.basementRear, glassZ: -29.707, panMat: 'tileBsmtMarble' },
    { id: 'bsmt_shw_w_a', kind: 'boxTrim', label: 'Unit A Bsmt Shower Marble Walls', unit: 'A', material: 'tileBsmtMarble', noEdge: true, shadow: false,
      x1: 1.293, x2: 1.360, z1: -29.707, z2: -26.667, y1: L.basementRear, y2: H_CLG },
    { id: 'bsmt_shw_n_a', kind: 'boxTrim', label: 'Unit A Bsmt Shower Rear Marble Wall', unit: 'A', material: 'tileBsmtMarble', noEdge: true, shadow: false,
      x1: 1.293, x2: 6.293, z1: -26.735, z2: -26.667, y1: L.basementRear, y2: H_CLG },
    { id: 'bsmt_zellige_a', kind: 'boxTrim', label: 'Unit A Bsmt Vanity Cream Zellige Wall', unit: 'A', material: 'tileZellige', noEdge: true, shadow: false,
      x1: 1.293, x2: 1.360, z1: -35.587, z2: -29.707, y1: L.basementRear, y2: H_CLG },
    { id: 'vanity_a', kind: 'vanity', label: 'Unit A Floating Ribbed Walnut Vanity', unit: 'A', baseMat: 'walnutSalt',
      x1: 1.293, x2: 3.127, z1: -35.587, z2: -32.420, y1: L.basementRear + 1.0, height: 1.83 },
    { id: 'wc_a', kind: 'toilet', label: 'Unit A Water Closet', unit: 'A',
      x: 2.30, z: -31.05, y1: L.basementRear, rotY: 0 },

    // --- UNIT A BASEMENT HALLWAY MUDROOM CUBBIES (Selections.pdf p.29 — Tafisa Salt of the Earth, 6'-9" W × 8'-0" H) ---
    { id: 'mudroom_cubbies_a', kind: 'mudroomCubbies', label: 'Unit A Hallway Mudroom Cubbies (6\'-9" × 8\'-0" · Walnut)', unit: 'A',
      x1: 15.913, x2: 16.913, z1: -15.500, z2: -8.750, y1: L.hallway, y2: L.hallway + 8.000 },

    // --- UNIT B BATHROOM FIXTURES ---
    { id: 'shower_b', kind: 'shower', label: 'Unit B Walk-In Shower (5\'-2"×3\'-0")', unit: 'B',
      x1: 29.460, x2: 35.127, z1: -29.707, z2: -26.667, y1: L.basementRear, glassZ: -29.707 },
    { id: 'vanity_b', kind: 'vanity', label: 'Unit B Bath Vanity & Lavatory', unit: 'B',
      x1: 33.293, x2: 35.127, z1: -35.587, z2: -32.420, y1: L.basementRear, height: 2.83 },
    { id: 'wc_b', kind: 'toilet', label: 'Unit B Water Closet', unit: 'B',
      x: 34.10, z: -31.05, y1: L.basementRear, rotY: Math.PI },

    // --- UTILITY ROOM MECHANICALS (Gas Boiler + Gas Water Heater + Central Vac) ---
    { id: 'boiler_a', kind: 'mechanical', label: 'Unit A Gas Boiler', unit: 'A',
      x1: 1.50, x2: 3.30, z1: -26.00, z2: -24.20, y1: L.garageRear, height: 3.5, style: 'boiler' },
    { id: 'wh_a', kind: 'cylinder', label: 'Unit A Gas Water Heater', unit: 'A',
      x: 4.90, z: -25.10, radius: 0.95, y1: L.garageRear, height: 5.2, style: 'waterHeater' },
    { id: 'boiler_b', kind: 'mechanical', label: 'Unit B Gas Boiler', unit: 'B',
      x1: 32.80, x2: 34.60, z1: -26.00, z2: -24.20, y1: L.garageRear, height: 3.5, style: 'boiler' },
    { id: 'wh_b', kind: 'cylinder', label: 'Unit B Gas Water Heater', unit: 'B',
      x: 31.10, z: -25.10, radius: 0.95, y1: L.garageRear, height: 5.2, style: 'waterHeater' },

    // --- EXTERIOR REAR AC CONDENSERS (Revised 11/28/25 locations on A2) ---
    { id: 'ac_a', kind: 'acCondenser', label: 'Unit A HVAC Condenser', unit: 'A',
      x1: 14.580, x2: 17.580, z1: -58.500, z2: -55.500, y1: L.rearPatio, height: 3.0 },
    { id: 'ac_b', kind: 'acCondenser', label: 'Unit B HVAC Condenser', unit: 'B',
      x1: 30.000, x2: 33.000, z1: -58.500, z2: -55.500, y1: L.rearPatio - 0.15, height: 3.0 },

    // --- 4 STAGGERED REAR DECK SUPPORT POSTS & DIAGONAL 3-2×12 DROP GIRDERS (11/20/25 Rev, A2/A3) ---
    // Staggered along -12° diagonal line clear of the 10'-0" Storm Water Easement!
    { id: 'post_a1', kind: 'deckPost', label: 'Unit A Deck 6×6 Post (Left · 2\'-10" off wall)', unit: 'A',
      x: 6.830, z: -57.837, size: 0.4583, y1: 0.25, y2: 9.083, pierTopY: 0.638 },
    { id: 'post_a2', kind: 'deckPost', label: 'Unit A Deck 6×6 Post (Right · 4\'-7" off wall)', unit: 'A',
      x: 15.830, z: -59.587, size: 0.4583, y1: 0.25, y2: 9.083, pierTopY: 0.667 },
    { id: 'post_b1', kind: 'deckPost', label: 'Unit B Deck 6×6 Post (Left · 5\'-2" off wall)', unit: 'B',
      x: 18.830, z: -60.170, size: 0.4583, y1: 0.25, y2: 9.083, pierTopY: 0.667 },
    { id: 'post_b2', kind: 'deckPost', label: 'Unit B Deck 6×6 Post (Right · 7\'-0" off wall)', unit: 'B',
      x: 27.830, z: -62.003, size: 0.4583, y1: 0.25, y2: 9.083, pierTopY: 0.407 },
    // P.T. 3-2×12 Diagonal Drop Girders (Sheet A3) supporting cantilevered rear deck joists
    { id: 'girder_a', kind: 'deckGirder', label: 'Unit A P.T. 3-2×12 Drop Girder (A3)', unit: 'A',
      p1: [5.40, -57.56], p2: [16.95, -59.80], y1: 8.143, y2: 9.10, width: 0.42 },
    { id: 'girder_b', kind: 'deckGirder', label: 'Unit B P.T. 3-2×12 Drop Girder (A3)', unit: 'B',
      p1: [17.70, -59.95], p2: [29.25, -62.28], y1: 8.143, y2: 9.10, width: 0.42 },
  ],

  // =========================================================================
  // 7. ROOM METADATA & LABELS (for Rooms Explorer + Click Inspection)
  // =========================================================================
  rooms: [
    { id: 'gar_a', name: 'Garage (Unit A)', unit: 'A', planDim: '10\'-9" × 21\'-11½"', center: [6.4, -11.5], y: L.garageRear, ceilingClear: '9\'-2" to 9\'-5"' },
    { id: 'hall_a', name: 'Entry & Hallway (Unit A)', unit: 'A', planDim: '4\'-1½" × 21\'-7"', center: [14.7, -14.5], y: L.hallway, ceilingClear: '8\'-8"' },
    { id: 'util_a', name: 'Utility Room (Unit A)', unit: 'A', planDim: '5\'-8" × 3\'-1"', center: [3.7, -24.8], y: L.garageRear, ceilingClear: '9\'-2"' },
    { id: 'bath_a', name: 'Bathroom (Unit A)', unit: 'A', planDim: '7\'-4½" × 8\'-11"', center: [4.2, -32.2], y: L.basementRear, ceilingClear: '8\'-0"' },
    { id: 'rec_a', name: 'Recreation Room (Unit A)', unit: 'A', planDim: '14\'-5½" × 18\'-2"', center: [8.5, -45.5], y: L.basementRear, ceilingClear: '8\'-0"' },
    { id: 'gar_b', name: 'Garage (Unit B)', unit: 'B', planDim: '12\'-1" × 21\'-11½"', center: [29.2, -11.5], y: L.garageRear, ceilingClear: '9\'-2" to 9\'-5"' },
    { id: 'hall_b', name: 'Entry & Hallway (Unit B)', unit: 'B', planDim: '4\'-10" × 21\'-7"', center: [20.2, -14.5], y: L.hallway, ceilingClear: '8\'-8"' },
    { id: 'util_b', name: 'Utility Room (Unit B)', unit: 'B', planDim: '5\'-8" × 3\'-1"', center: [32.3, -24.8], y: L.garageRear, ceilingClear: '9\'-2"' },
    { id: 'bath_b', name: 'Bathroom (Unit B)', unit: 'B', planDim: '9\'-1½" × 8\'-11"', center: [31.2, -32.2], y: L.basementRear, ceilingClear: '8\'-0"' },
    { id: 'rec_b', name: 'Recreation Room (Unit B)', unit: 'B', planDim: '17\'-0½" × 18\'-2"', center: [27.5, -45.5], y: L.basementRear, ceilingClear: '8\'-0"' },
  ],
};
