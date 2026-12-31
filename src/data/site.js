/**
 * Site Plan, Full Marion Ave + Wayne Ave Streetscape & Calibrated 3×3 Neighborhood Context
 * Lot, driveways, easement & flanking adjacent dwellings extracted from Sheet A1 (7.2 pt/ft).
 * All 8 surrounding 3×3 buildings (2 flanking, 3 across Marion Ave, 3 rear on Wayne Ave)
 * plus detached garages calibrated directly from OpenStreetMap & ESRI Satellite imagery.
 */

export const SITE = {
  lot: {
    xMin: -10.000, // 10'-0" left side yard (8'-0" to cantilevered 1st/2nd floor)
    xMax: 40.000,  // 4'-0" right side yard
    zMin: -80.000, // 25'-0" rear yard behind basement wall Z=-55
    zMax: 20.000,  // 20'-0" front setback to Marion Ave ROW
  },

  driveways: [
    { id: 'driveway_a', label: 'Unit A Paver Driveway (19\'-0")', x1: -5.667, x2: 13.333, z1: 0.0, z2: 23.25, yFront: -1.65, yRear: -0.26 },
    { id: 'driveway_b', label: 'Unit B Paver Driveway (18\'-8")', x1: 21.333, x2: 40.000, z1: 0.0, z2: 23.25, yFront: -1.65, yRear: -0.26 },
  ],

  walkways: [
    { id: 'center_walk', label: 'Center Concrete Walk (3\'-4")', x1: 15.667, x2: 19.000, z1: 3.0, z2: 23.25, yFront: -1.64, yRear: -0.22 },
  ],

  planters: [
    { id: 'planter_left', x1: -10.0, x2: -5.667, z1: 0.0, z2: 20.0 },
    { id: 'planter_mid_a', x1: 13.333, x2: 15.667, z1: 3.0, z2: 20.0 },
    { id: 'planter_mid_b', x1: 19.000, x2: 21.333, z1: 3.0, z2: 20.0 },
  ],

  // Full Marion Ave 40' right-of-way (front) + Wayne Ave (rear parallel street behind 3×3 block)
  streetscape: {
    xMin: -135,
    xMax: 165,
    // Near side (24 Marion Ave side — Sheet A1 surveyed CAD vectors & spot elevs)
    nearPlantStrip: { z1: 20.00, z2: 23.250, y: -1.68 },
    nearSidewalk:   { z1: 23.250, z2: 27.167, y: -1.78 },
    nearCurb:       { z1: 27.167, z2: 27.667, yTop: -1.73, yRoad: -2.05 },
    // Marion Avenue asphalt carriageway (30.0' curb-to-curb within 40' ROW)
    road: {
      name: 'Marion Avenue (40\' ROW · 30.0\' Curb-to-Curb)',
      z1: 27.667, z2: 57.667, y: -2.05,
      dropCurbs: [
        { x1: -5.667, x2: 13.333, label: '19\'-0" Drop Curb (Unit A)' },
        { x1: 21.333, x2: 40.000, label: '18\'-8" Drop Curb (Unit B)' },
      ],
    },
    // Opposite side of Marion Ave (curb, parkway grass strip, opposite concrete sidewalk)
    farCurb:       { z1: 57.667, z2: 58.167, yTop: -1.73, yRoad: -2.05 },
    farPlantStrip: { z1: 58.167, z2: 61.167, y: -1.65 },
    farSidewalk:   { z1: 61.167, z2: 65.167, y: -1.62 },
    // Rear parallel street (Wayne Avenue — OSM calibrated centerline Z ≈ -200)
    rearRoad: {
      name: 'Wayne Avenue (Rear Parallel Street)',
      nearSidewalkZ: [-184.5, -180.5],
      roadZ: [-214.5, -184.5],
      farSidewalkZ: [-218.5, -214.5],
      yRoad: -0.25,
      yWalk: 0.15,
    },
    // Utility poles with streetlamps along SW Marion Ave curb (Sheet A1 pole @ X=17.85, Z=26.45 + Street View spacing)
    utilityPoles: [
      { x: 17.85, z: 26.45, height: 28, armDir: +1 },
      { x: -95.0, z: 26.45, height: 28, armDir: +1 },
      { x: 120.0, z: 26.45, height: 28, armDir: +1 },
    ],
  },

  // Landscaping: street trees, rear shade trees, right-edge hedges (shown on Sheet A1!) & planter bushes
  landscaping: {
    trees: [
      // Street trees along Marion Ave (near & opposite parkway strips, clear of driveways)
      { x: -16.5, z: 21.5, y: -1.6, trunkH: 8.5, crownR: 8.5, heightFt: 20.4, style: 'maple' },
      { x: 47.0, z: 21.5, y: -1.6, trunkH: 8.0, crownR: 7.5, heightFt: 18.5, style: 'oak' },
      { x: -8.0, z: 60.0, y: -1.6, trunkH: 9.0, crownR: 9.0, heightFt: 21.6, style: 'maple' },
      { x: 32.0, z: 60.0, y: -1.6, trunkH: 8.5, crownR: 8.0, heightFt: 19.7, style: 'oak' },
      { x: 64.0, z: 60.0, y: -1.6, trunkH: 9.5, crownR: 9.5, heightFt: 22.8, style: 'maple' },
      // Rear yard & neighborhood shade trees (framing rear lot perimeter clear of patios/decks)
      { x: -13.0, z: -76.5, y: 0.4, trunkH: 10.0, crownR: 10.0, heightFt: 24.0, style: 'oak' },
      { x: 43.0, z: -77.5, y: 0.4, trunkH: 9.0, crownR: 9.0, heightFt: 21.6, style: 'maple' },
      { x: 16.0, z: -93.0, y: 0.5, trunkH: 11.0, crownR: 10.0, heightFt: 25.0, style: 'oak' },
      { x: -24.0, z: -64.0, y: 0.3, trunkH: 9.5, crownR: 9.0, heightFt: 22.1, style: 'maple' },
      { x: 56.0, z: -66.0, y: 0.2, trunkH: 9.0, crownR: 9.0, heightFt: 21.6, style: 'oak' },
    ],
    hedges: [
      { x1: 39.8, x2: 42.3, z1: -0.1, z2: 22.8, y: -0.9, height: 4.5, label: 'Existing Right Lot-Line Hedge (Sheet A1)' },
      { x1: -9.5, x2: 39.5, z1: -79.5, z2: -77.8, y: 0.5, height: 5.5, label: 'Rear Property Privacy Hedge' },
    ],
    bushes: [
      { x: -7.8, z: 3.5, y: -0.5, r: 1.6 },
      { x: -7.8, z: 8.0, y: -0.8, r: 1.5 },
      { x: -7.8, z: 12.5, y: -1.1, r: 1.6 },
      { x: -7.8, z: 16.5, y: -1.4, r: 1.4 },
      { x: 14.5, z: 5.5, y: -0.5, r: 1.05 },
      { x: 14.5, z: 10.5, y: -0.9, r: 1.0 },
      { x: 14.5, z: 15.5, y: -1.3, r: 1.05 },
      { x: 20.1, z: 5.5, y: -0.5, r: 1.05 },
      { x: 20.1, z: 10.5, y: -0.9, r: 1.0 },
      { x: 20.1, z: 15.5, y: -1.3, r: 1.05 },
      { x: 3.5, z: -57.5, y: 0.5, r: 1.7 },
      { x: 35.5, z: -58.5, y: 0.2, r: 1.5 },
    ],
  },

  easementPolygon: [
    [-6.5, 20.0],
    [-6.5, -56.5],
    [35.5, -80.0],
    [40.0, -80.0],
    [40.0, -70.0],
    [3.5, -50.0],
    [3.5, 20.0],
  ],

  // =========================================================================
  // 3×3 SURROUNDING NEIGHBORHOOD (ALL 8 SURROUNDING HOMES + REAR GARAGES)
  // Calibrated from Sheet A1 Survey + OpenStreetMap + ESRI Satellite Imagery
  // =========================================================================

  // 1. FLANKING DWELLINGS (Left SE & Right NW on Marion Ave — Sheet A1 Survey + OSM)
  adjacentDwellings: [
    {
      id: 'neighbor_left',
      name: 'Flanking Left Dwelling (~20-22 Marion Ave · SE)',
      note: 'Footprint from Sheet A1 survey (1.7\' past left lot line, front ±12\'-11" setback). Gable roof per Street View. Height ~29.5\'.',
      roofType: 'gable',
      boxes: [
        { x1: -36.5, x2: -11.7, z1: -31.25, z2: -0.53, y1: -1.5, y2: 22.5 },
        { x1: -35.0, x2: -12.73, z1: -0.53, z2: 7.08, y1: -1.5, y2: 20.5 },
        { x1: -36.5, x2: -12.38, z1: -41.65, z2: -31.25, y1: -1.5, y2: 21.5 },
      ],
      roofPeakY: 29.5,
      roofBounds: { x1: -36.5, x2: -11.7, z1: -41.65, z2: -0.53, eaveY: 22.5 },
    },
    {
      id: 'flank_left_gar',
      name: 'Flanking Left Detached Garage (OSM 806098208)',
      note: 'Calibrated OpenStreetMap detached rear garage behind left neighbor.',
      roofType: 'gable',
      polygon: [[-47.76, -80.5], [-47.76, -62.2], [-34.2, -62.2], [-34.2, -80.5]],
      y1: -0.5, eaveY: 10.0, roofPeakY: 14.0,
      roofBounds: { x1: -47.76, x2: -34.2, z1: -80.5, z2: -62.2, eaveY: 10.0 },
    },
    {
      id: 'neighbor_right',
      name: 'Flanking Right Dwelling (~26-28 Marion Ave · NW)',
      note: 'Left face from Sheet A1 survey (X=44.18\', 4.18\' past right lot line); full duplex width from OSM 781003363. Hip roof per Street View. Height ~32\'.',
      roofType: 'hip',
      boxes: [
        { x1: 44.18, x2: 83.5, z1: -50.05, z2: 0.15, y1: -1.5, y2: 24.5 },
      ],
      roofPeakY: 32.0,
      roofBounds: { x1: 44.18, x2: 83.5, z1: -50.05, z2: 0.15, eaveY: 24.5 },
    },
  ],

  // 2. ACROSS-THE-STREET DWELLINGS (3 Homes on NE side of Marion Ave — Morning Sun Shadow Context)
  oppositeDwellings: [
    {
      id: 'across_left',
      name: 'Across-Street Left (~23-25 Marion Ave · OSM 781003357)',
      note: 'Calibrated OpenStreetMap footprint (42\'×52\' residential duplex across Marion Ave). Hip roof per Street View. Height ~31\'.',
      roofType: 'hip',
      boxes: [{ x1: -55.3, x2: -13.1, z1: 85.3, z2: 137.2, y1: -2.0, y2: 23.5 }],
      roofPeakY: 31.0,
      roofBounds: { x1: -55.3, x2: -13.1, z1: 85.3, z2: 137.2, eaveY: 23.5 },
    },
    {
      id: 'across_center',
      name: 'Across-Street Center (27 Marion Ave · OSM 805562880)',
      note: 'Calibrated 6-vertex OpenStreetMap footprint directly across from 24 Marion Ave. Hip roof per Street View. Height ~34\'.',
      roofType: 'hip',
      polygon: [[12.2, 80.89], [36.97, 81.03], [36.53, 133.21], [-2.01, 133.0], [-1.6, 86.17], [12.15, 86.21]],
      y1: -2.0, eaveY: 26.0,
      roofPeakY: 34.0,
      roofBounds: { x1: -2.01, x2: 36.97, z1: 80.89, z2: 133.21, eaveY: 26.0 },
    },
    {
      id: 'across_right',
      name: 'Across-Street Right (~29 Marion Ave · OSM 805562879)',
      note: 'Calibrated OpenStreetMap footprint (41\'×53\' residential duplex across Marion Ave). Gable roof per Street View. Height ~31\'.',
      roofType: 'gable',
      boxes: [{ x1: 45.7, x2: 86.7, z1: 85.0, z2: 138.3, y1: -2.0, y2: 23.5 }],
      roofPeakY: 31.0,
      roofBounds: { x1: 45.7, x2: 86.7, z1: 85.0, z2: 138.3, eaveY: 23.5 },
    },
  ],

  // 3. REAR NEIGHBORING DWELLINGS (3 Homes + 2 Garages on Wayne Ave — Afternoon SW Shadow Context)
  rearDwellings: [
    {
      id: 'rear_left',
      name: 'Rear-Left Residence (233 Wayne Ave · OSM 806098190)',
      note: 'Calibrated 6-vertex OpenStreetMap footprint facing Wayne Ave. Hip roof per Street View. Height ~29\'.',
      roofType: 'hip',
      polygon: [[-43.24, -105.22], [-43.53, -166.8], [-16.95, -167.02], [-16.7, -115.76], [-26.6, -115.7], [-26.55, -105.38]],
      y1: -0.5, eaveY: 22.0,
      roofPeakY: 29.0,
      roofBounds: { x1: -43.53, x2: -16.7, z1: -167.02, z2: -105.22, eaveY: 22.0 },
    },
    {
      id: 'rear_left_gar',
      name: 'Rear-Left Detached Garage (OSM 806098191)',
      note: 'Calibrated OpenStreetMap detached garage along rear lot line.',
      roofType: 'gable',
      boxes: [{ x1: -34.1, x2: -11.4, z1: -104.3, z2: -82.4, y1: -0.3, y2: 10.0 }],
      roofPeakY: 14.0,
      roofBounds: { x1: -34.1, x2: -11.4, z1: -104.3, z2: -82.4, eaveY: 10.0 },
    },
    {
      id: 'rear_center',
      name: 'Rear-Center Residence (237-239 Wayne Ave · OSM 806098189)',
      note: 'Calibrated 6-vertex OpenStreetMap footprint directly behind 24 Marion Ave. Flat roof per Street View. Height ~24.5\'.',
      roofType: 'flat',
      polygon: [[35.7, -162.79], [11.0, -162.94], [10.97, -159.81], [-5.14, -159.9], [-5.64, -109.49], [35.17, -109.26]],
      y1: -0.5, eaveY: 24.0,
      roofPeakY: 24.5,
      roofBounds: { x1: -5.64, x2: 35.7, z1: -162.94, z2: -109.26, eaveY: 24.0 },
    },
    {
      id: 'rear_right',
      name: 'Rear-Right Residence (241 Wayne Ave · OSM 806098187)',
      note: 'Calibrated OpenStreetMap footprint (29\'×33\' rear-right neighbor facing Wayne Ave). Hip roof per Street View. Height ~29\'.',
      roofType: 'hip',
      boxes: [{ x1: 52.6, x2: 81.7, z1: -161.2, z2: -128.3, y1: -0.5, y2: 22.0 }],
      roofPeakY: 29.0,
      roofBounds: { x1: 52.6, x2: 81.7, z1: -161.2, z2: -128.3, eaveY: 22.0 },
    },
    {
      id: 'rear_right_gar',
      name: 'Rear-Right Detached Garage (241 Wayne Ave · OSM 806098188)',
      note: 'Calibrated 6-vertex OpenStreetMap detached 1-car hip-roofed garage behind right neighbor.',
      roofType: 'hip',
      polygon: [[62.25, -83.0], [88.68, -82.59], [89.05, -102.8], [68.27, -103.12], [68.13, -95.67], [62.51, -95.77]],
      y1: -0.3, eaveY: 10.0,
      roofPeakY: 14.0,
      roofBounds: { x1: 62.25, x2: 89.05, z1: -103.12, z2: -82.59, eaveY: 10.0 },
    },
  ],
};
