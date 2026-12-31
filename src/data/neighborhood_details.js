/**
 * Visual-delta neighborhood details populated from Google Maps 2026 aerial + Street View audit
 * (`tools/gis_cache/streetview_notes.json`) aligned to Sheet A1 survey (`tools/gis_cache/survey_a1.json`).
 * All dimensions in feet (1.0 unit = 1'-0"). Coordinate origin matches src/data/project.js.
 * Poles remain empty because utility poles are already rendered from SITE.streetscape.utilityPoles.
 */

export const NEIGHBORHOOD_DETAILS = {
  // Uniform 6'-0" perimeter fencing (InstancedMesh, shadow-casting, clear of 24 Marion driveways & sidewalks)
  fences: [
    {
      id: 'fence_24_rear_nw',
      heightFt: 6.0,
      style: 'vinyl',
      yBase: 0.4,
      points: [[20.0, -80.0], [40.0, -80.0]],
    },
    {
      id: 'fence_24_rear_se',
      heightFt: 6.0,
      style: 'wood',
      yBase: 0.4,
      points: [[-10.0, -80.0], [20.0, -80.0]],
    },
    {
      id: 'fence_left_rear_side',
      heightFt: 6.0,
      style: 'wood',
      yBase: 0.2,
      points: [[-10.0, -80.0], [-10.0, -41.65]],
    },
    {
      id: 'fence_left_rear_lot',
      heightFt: 6.0,
      style: 'vinyl',
      yBase: 0.3,
      points: [[-60.0, -80.0], [-10.0, -80.0]],
    },
    {
      id: 'fence_right_rear_lot',
      heightFt: 6.0,
      style: 'vinyl',
      yBase: 0.3,
      points: [[40.0, -80.0], [92.0, -80.0]],
    },
    {
      id: 'fence_rear_241_se',
      heightFt: 6.0,
      style: 'vinyl',
      yBase: 0.3,
      points: [[42.0, -165.0], [42.0, -80.0]],
    },
    {
      id: 'fence_rear_233_se',
      heightFt: 6.0,
      style: 'vinyl',
      yBase: 0.3,
      points: [[-55.0, -168.0], [-55.0, -80.0]],
    },
    {
      id: 'fence_rear_233_237_div',
      heightFt: 6.0,
      style: 'wood',
      yBase: 0.3,
      points: [[-10.0, -162.0], [-10.0, -80.0]],
    },
    {
      id: 'fence_across_23_27_div',
      heightFt: 6.0,
      style: 'wood',
      yBase: -1.4,
      points: [[-7.5, 85.0], [-7.5, 138.0]],
    },
    {
      id: 'fence_across_27_29_div',
      heightFt: 6.0,
      style: 'wood',
      yBase: -1.4,
      points: [[41.3, 85.0], [41.3, 138.0]],
    },
  ],

  // Tier-1 exterior entrance staircases for the 5 Marion Ave neighbors (clear of main house walls)
  stairs: [
    {
      id: 'stairs_neighbor_left',
      buildingId: 'neighbor_left',
      x: -18.5,
      z: 9.58,
      yBottom: -1.35,
      yTop: 1.40,
      widthFt: 5.0,
      depthFt: 5.0,
      steps: 5,
      dir: '-z',
    },
    {
      id: 'stairs_neighbor_right',
      buildingId: 'neighbor_right',
      x: 63.8,
      z: 5.65,
      yBottom: -1.25,
      yTop: 4.50,
      widthFt: 5.5,
      depthFt: 11.0,
      steps: 11,
      dir: '-z',
    },
    {
      id: 'stairs_across_left',
      buildingId: 'across_left',
      x: -34.2,
      z: 82.8,
      yBottom: -1.30,
      yTop: 1.45,
      widthFt: 5.0,
      depthFt: 5.0,
      steps: 5,
      dir: '+z',
    },
    {
      id: 'stairs_across_center',
      buildingId: 'across_center',
      x: 5.2,
      z: 82.17,
      yBottom: -1.35,
      yTop: 2.85,
      widthFt: 4.5,
      depthFt: 8.0,
      steps: 8,
      dir: '+z',
    },
    {
      id: 'stairs_across_right',
      buildingId: 'across_right',
      x: 58.0,
      z: 80.5,
      yBottom: -1.35,
      yTop: 3.35,
      widthFt: 5.0,
      depthFt: 9.0,
      steps: 9,
      dir: '+z',
    },
  ],

  // Tier-1 front entrance walkways connecting Marion Ave sidewalks to each neighbor's front stairs
  walkways: [
    {
      id: 'walk_neighbor_left',
      buildingId: 'neighbor_left',
      yBase: -1.65,
      polygon: [[-21.0, 12.08], [-16.0, 12.08], [-16.0, 23.25], [-21.0, 23.25]],
    },
    {
      id: 'walk_neighbor_right',
      buildingId: 'neighbor_right',
      yBase: -1.60,
      polygon: [[61.0, 11.15], [66.6, 11.15], [66.6, 23.25], [61.0, 23.25]],
    },
    {
      id: 'walk_across_left',
      buildingId: 'across_left',
      yBase: -1.55,
      polygon: [[-36.7, 65.167], [-31.7, 65.167], [-31.7, 80.3], [-36.7, 80.3]],
    },
    {
      id: 'walk_across_center',
      buildingId: 'across_center',
      yBase: -1.55,
      polygon: [[2.9, 65.167], [7.5, 65.167], [7.5, 78.17], [2.9, 78.17]],
    },
    {
      id: 'walk_across_right',
      buildingId: 'across_right',
      yBase: -1.55,
      polygon: [[55.5, 65.167], [60.5, 65.167], [60.5, 76.0], [55.5, 76.0]],
    },
  ],

  // Tier-1 flanking & across-street neighbor driveways connecting Marion Ave curb to garage/side
  driveways: [
    {
      id: 'drv_neighbor_left_se',
      buildingId: 'neighbor_left',
      yFront: -1.73,
      yRear: -0.50,
      dropCurb: [-46.5, -36.5],
      polygon: [[-46.5, -62.2], [-36.5, -62.2], [-36.5, 23.25], [-46.5, 23.25]],
    },
    {
      id: 'drv_neighbor_right_se',
      buildingId: 'neighbor_right',
      yFront: -1.73,
      yRear: -0.90,
      dropCurb: [44.0, 54.0],
      polygon: [[44.0, 0.15], [54.0, 0.15], [54.0, 23.25], [44.0, 23.25]],
    },
    {
      id: 'drv_neighbor_right_nw',
      buildingId: 'neighbor_right',
      yFront: -1.73,
      yRear: -0.90,
      dropCurb: [73.5, 85.0],
      polygon: [[73.5, 0.15], [85.0, 0.15], [85.0, 23.25], [73.5, 23.25]],
    },
    {
      id: 'drv_across_left_se',
      buildingId: 'across_left',
      yFront: -1.73,
      yRear: -1.10,
      dropCurb: [-64.5, -55.3],
      polygon: [[-64.5, 65.167], [-55.3, 65.167], [-55.3, 118.0], [-64.5, 118.0]],
    },
    {
      id: 'drv_across_center_nw',
      buildingId: 'across_center',
      yFront: -1.73,
      yRear: -1.10,
      dropCurb: [23.5, 36.5],
      polygon: [[23.5, 65.167], [36.5, 65.167], [36.5, 80.89], [23.5, 80.89]],
    },
    {
      id: 'drv_across_right_nw',
      buildingId: 'across_right',
      yFront: -1.73,
      yRear: -1.10,
      dropCurb: [72.0, 86.5],
      polygon: [[72.0, 65.167], [86.5, 65.167], [86.5, 85.0], [72.0, 85.0]],
    },
  ],

  // Tier-1 ornamental shrubs/bushes strictly with heightFt >= 1.0
  bushes: [
    // 20-22 Marion Ave (SE flanking): 2-4 ft front shrubs & 3-5 ft NW-side bushes
    { id: 'bush_nl_front_1', x: -24.5, z: 9.2, y: -1.1, heightFt: 3.0, r: 1.8 },
    { id: 'bush_nl_front_2', x: -29.5, z: 9.2, y: -1.1, heightFt: 3.2, r: 1.9 },
    { id: 'bush_nl_side_1', x: -11.4, z: 12.0, y: -1.2, heightFt: 4.0, r: 1.5 },
    { id: 'bush_nl_side_2', x: -11.4, z: 16.5, y: -1.4, heightFt: 4.5, r: 1.6 },
    // 26-28 Marion Ave (NW flanking): low front shrubs & taller border shrubs near 24 line
    { id: 'bush_nr_front_1', x: 58.0, z: 3.0, y: -1.0, heightFt: 2.8, r: 1.7 },
    { id: 'bush_nr_front_2', x: 69.5, z: 3.0, y: -1.0, heightFt: 2.8, r: 1.7 },
    { id: 'bush_nr_line_1', x: 42.2, z: -12.0, y: -0.6, heightFt: 6.0, r: 2.2 },
    { id: 'bush_nr_line_2', x: 42.2, z: -24.0, y: -0.4, heightFt: 6.5, r: 2.4 },
    // 23-25 Marion Ave (across SE): 2-4 ft rounded front shrubs
    { id: 'bush_al_front_1', x: -24.0, z: 82.8, y: -1.4, heightFt: 3.0, r: 1.9 },
    { id: 'bush_al_front_2', x: -45.0, z: 82.8, y: -1.4, heightFt: 3.2, r: 2.0 },
    // 27 Marion Ave (across center): low front shrubs
    { id: 'bush_ac_front_1', x: 16.5, z: 78.6, y: -1.4, heightFt: 2.2, r: 1.5 },
    { id: 'bush_ac_front_2', x: 20.5, z: 78.6, y: -1.4, heightFt: 2.2, r: 1.5 },
    // 29 Marion Ave (across NW): SE corner hedge/shrubs
    { id: 'bush_ar_se_1', x: 49.0, z: 82.2, y: -1.4, heightFt: 3.0, r: 1.8 },
    { id: 'bush_ar_se_2', x: 52.5, z: 82.2, y: -1.4, heightFt: 3.2, r: 1.8 },
  ],

  // Intentionally empty: Marion Ave utility poles are already rendered from SITE.streetscape.utilityPoles
  poles: [],
};
