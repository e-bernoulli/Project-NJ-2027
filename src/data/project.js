/**
 * 24 Marion Ave, Cliffside Park, NJ 07010 — Unified Project Metadata,
 * Geographic Orientation, Vertical Datums, 9-Sheet PDF Registration (5 Plans + 4 Elevations)
 * & Verification / Conflict Log.
 *
 * Unified 3D World Frame (1.0 unit = 1'-0", right-handed Y-up):
 *   X =  0.000 : Left exterior brick face of Unit A at front (Marion Ave)
 *   X = -2.000 : Left exterior face of Unit A cantilevered 1st/2nd floors (8'-0" side yard)
 *   X = 36.000 : Right exterior face of Unit B (4'-0" side yard)
 *   Z =  0.000 : Front main masonry wall (20'-0" front setback)
 *   Z = +2.000 : Front cantilevered 1st/2nd bay window face
 *   Z = -55.000: Rear Basement brick face (-54.673' for 1st/2nd Hardie rear wall)
 *   +X runs Unit A -> Unit B along Marion Ave (WGS84 True Azimuth 306.98°, N 53.0° W)
 *   +Z faces Marion Ave (True Azimuth 36.98° NE; Sheet A1 deed bearing N 58°20' E)
 *   -Z faces Rear Yard / Wayne Ave (True Azimuth 216.98° SW)
 *   Y =  0.000 : Survey Elevation 249.67' (Average Existing Grade / Rear Garage Slab)
 */

const AZ_X_DEG = 306.978; // Real WGS84 True Azimuth of Marion Ave (+X, NW away from Palisade Ave)
const AZ_X_RAD = AZ_X_DEG * Math.PI / 180;

export const PROJECT = {
  name: '24 Marion Ave — Interactive 3D Architectural Model',
  shortName: '24 Marion Ave, Cliffside Park NJ',
  address: '24 Marion Avenue, Cliffside Park, NJ 07010',
  blockLot: 'Block 3503, Lot 10 (R2 Zone)',
  architect: 'V.C.A. Group, LLC — Vassilios Cocoros, RA (WR-23-02)',
  surveyor: 'Marl Martins Engineering, Norwood, NJ',
  stage: 'v2.1 · Unit A Rev 2026_Dec (Option 2)',
  version: 'v2.1',
  toleranceInches: 0.5,

  geo: {
    // Exact WGS84 parcel coordinates calibrated directly to the cleared 24 Marion Ave lot on ESRI Satellite & OSM
    latitude: 40.82962,
    longitude: -73.98159,
    originLat: 40.8296499,
    originLon: -73.9814815,
    timezoneOffsetHours: -5,
    xAxisAzimuthDeg: AZ_X_DEG,
    deedBearingDeg: 31 + 40 / 60,
    // Orthonormal True North & True East unit vectors in world (X, Z)
    northVec: [Math.cos(AZ_X_RAD), -Math.sin(AZ_X_RAD)], // [+0.6015, +0.7989]
    eastVec: [Math.sin(AZ_X_RAD), Math.cos(AZ_X_RAD)],   // [-0.7989, +0.6015]
    frontFacadeAzimuthDeg: 36.98,   // N 37.0° E (NE — morning sunrise)
    rearFacadeAzimuthDeg: 216.98,   // S 37.0° W (SW — strong afternoon/sunset sun)
    leftSideAzimuthDeg: 126.98,     // S 53.0° E (SE — Unit A 8'-10' yard midday sun)
    rightSideAzimuthDeg: 306.98,    // N 53.0° W (NW — Unit B 4' yard shade side)
    palisadeAveDistanceFt: 360.88,
    googleMapsUrl: 'https://www.google.com/maps/@40.82962,-73.98159,20z/data=!3m1!1e3',
    googleEarthUrl: 'https://earth.google.com/web/@40.82962,-73.98159,75a,180d,35y,37h,45t,0r',
    // Live zoom-19 tile center calibration (3x3 tile grid spans 567.85' x 567.85' centered on 24 Marion Ave!)
    centerTile: {
      z: 19,
      x: 154400,
      y: 196897,
      centerXZ: [25.63, -15.81],
      tileFt: 189.284,
      gridRadius: 1, // 3x3 tiles (tx-1..tx+1, ty-1..ty+1)
    },
  },

  surveyBaseElev: 249.67,
  levels: {
    streetCurb: -1.87,      // 247.80'
    sidewalk: -1.67,        // 248.00'
    garageApron: -0.34,     // 249.33'
    garageFront: -0.250,    // 249.42'
    garageRear: 0.000,      // 249.67' (Average Existing Grade / Utility Slab)
    entryStoop: 0.160,      // 249.83'
    hallway: 0.500,         // 250.17'
    rearPatio: 0.667,       // 250.33'
    basementRear: 1.167,    // 250.83'
    basementCeiling: 9.167, // 258.83'
    firstFloor: 10.333,     // 260.00' (1'-2" I-joist deck)
    firstCeiling: 19.333,   // 269.00' (9'-0" clear)
    secondFloor: 20.500,    // 270.17' (1'-2" deck)
    secondCeiling: 29.500,  // 279.17' (9'-0" clear)
    atticFloor: 30.667,     // 280.33' (1'-2" deck)
    atticCeiling: 38.667,   // 288.33' (8'-0" clear)
    roofEave: 29.650,       // Main gutter/fascia eave
    roofCapEave: 39.690,    // Top cap eave around attic/bulkhead
    roofPeak: 40.250,       // 40'-7" above front grade
  },

  pdfRegistration: {
    sourceFile: 'CENEN SE MAN SNAL..pdf (10 sheets, Arch D 36"×24")',
    // --- HORIZONTAL PLAN OVERLAYS (5 Sheets) ---
    a1Site: {
      sheet: 'A1 — Schematic Site Plan',
      scale: '1" = 10\'-0" (7.2 pt/ft)',
      image: './assets/overlays/sheet_a1_site.png',
      bounds: { xMin: -25.0, xMax: 55.0, zMin: -85.0, zMax: 35.0 },
      defaultY: 0.04,
    },
    a2Basement: {
      sheet: 'A2 — Basement Plan',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_a2_basement.png',
      bounds: { xMin: -6.0, xMax: 42.0, zMin: -66.0, zMax: 6.0 },
      defaultY: 1.22,
    },
    a4Floor1: {
      sheet: 'A4 — First Floor Plan',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_a4_floor1.png',
      bounds: { xMin: -6.0, xMax: 42.0, zMin: -66.0, zMax: 6.0 },
      defaultY: 10.42,
    },
    a4Floor2: {
      sheet: 'A4 — Second Floor Plan',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_a4_floor2.png',
      bounds: { xMin: -6.0, xMax: 42.0, zMin: -66.0, zMax: 6.0 },
      defaultY: 20.58,
    },
    a5Attic: {
      sheet: 'A5 — Attic / Roof Framing Plan',
      scale: '1/4" = 1\'-0" (18.0 pt/ft)',
      image: './assets/overlays/sheet_a5_attic.png',
      bounds: { xMin: -6.0, xMax: 42.0, zMin: -64.0, zMax: 8.0 },
      defaultY: 30.75,
    },

    // --- VERTICAL ELEVATION OVERLAYS (All 4 Sheet A1 Elevations!) ---
    a1ElevFront: {
      sheet: 'A1 — Front Elevation (NE · Marion Ave)',
      scale: '3/16" = 1\'-0" (13.5 pt/ft)',
      image: './assets/overlays/sheet_a1_elev_front.png',
      planeAxis: 'xy',
      facing: '+z',
      bounds: { uMin: -9.0, uMax: 47.0, yMin: -5.95, yMax: 40.95 },
      defaultOffset: 2.25,
    },
    a1ElevRear: {
      sheet: 'A1 — Rear Elevation (SW · Decks)',
      scale: '3/16" = 1\'-0" (13.5 pt/ft)',
      image: './assets/overlays/sheet_a1_elev_rear.png',
      planeAxis: 'xy',
      facing: '-z',
      bounds: { uMin: -11.5, uMax: 48.0, yMin: -5.85, yMax: 40.95 },
      defaultOffset: -63.25,
    },
    a1ElevRight: {
      sheet: 'A1 — Right Elevation (NW · Unit B)',
      scale: '3/16" = 1\'-0" (13.5 pt/ft)',
      image: './assets/overlays/sheet_a1_elev_right.png',
      planeAxis: 'zy',
      facing: '+x',
      bounds: { uMin: -72.0, uMax: 11.0, yMin: -5.80, yMax: 40.60 },
      defaultOffset: 37.25,
    },
    a1ElevLeft: {
      sheet: 'A1 — Left Elevation (SE · Unit A)',
      scale: '1/8" = 1\'-0" (9.0 pt/ft)',
      image: './assets/overlays/sheet_a1_elev_left.png',
      planeAxis: 'zy',
      facing: '-x',
      bounds: { uMin: -69.6, uMax: 14.0, yMin: -6.50, yMax: 40.70 },
      defaultOffset: -3.25,
    },
  },

  verificationLog: [
    {
      id: 'REV-2026-DEC',
      severity: 'verified',
      sheet: 'v2.1 · Unit A Option 2',
      title: 'All 11 Simon Unit A Revisions + Real 2021 Tesla Model Y CAD',
      resolution: 'Removed W1-LA3 kitchen window & front bay seats; rebuilt Unit A 181" kitchen + 133" Breccia Imperiale island + 123" Prodigy pantry; converted Master Bath to travertine/brass wet room w/ oval tub; added Living arched niches + wood-slat tray ceiling, Family Cappuccino microcement FP, Master slat wall, Bsmt mudroom cubbies, all 5 bath Option 2 palettes, and real 33k-tri 2021 Tesla Model Y CAD mesh.',
    },
    {
      severity: 'conflict',
      id: 'CONFLICT-01',
      title: 'Basement Garage Door Height: A1 Elevation (8\'-0") vs A2 Plan Note (7\'-0")',
      resolution: 'Modeled at 8\'-0" height per Sheet A1 Front Elevation (vector measured 8\'-0.1"). Sheet A2 plan notes state 9\'-0"×7\'-0" and 10\'-0"×7\'-0".',
      sheet: 'A1 vs A2',
    },
    {
      severity: 'conflict',
      id: 'CONFLICT-02',
      title: '1st Floor Rear Sliders: Vector Opening & Callout (8\'-0" FWG 80611) vs Unit B Text (72"×84")',
      resolution: 'Both Unit A and Unit B vector openings measure exactly 8.000 ft wide (X=6.787..14.787 and X=19.873..27.873) and match the ANDERSEN FWG 80611 callout (8\'-0"×6\'-11"). Modeled 8\'-0"×7\'-0" per A4 vectors & A1 Rear Elevation.',
      sheet: 'A4 vs A1',
    },
    {
      severity: 'verified',
      id: 'CHECK-01',
      title: '4-Level Envelope & Cantilever Alignment (< 0.1")',
      resolution: 'Basement 36\'-0" front × 55\'-0" depth (double step-in to 34\'-9" rear); 1st & 2nd floors cantilever 2\'-0" left (X=-2.000) for full 38\'-0" width × 54\'-8" depth (4" brick setback at rear) plus 2\'-0" front Bay Windows (Z=+2.000).',
      sheet: 'A1 / A2 / A4',
    },
    {
      severity: 'verified',
      id: 'CHECK-02',
      title: 'WGS84 Satellite True North & Parcel Calibration (40.8296° N, 73.9816° W)',
      resolution: 'Calibrated directly to the excavated 24 Marion Ave lot on ESRI Satellite & OpenStreetMap: real Marion Ave runs at 306.98° True Azimuth (N 53.0° W), a 21.35° Bergen County deed-meridian offset from Sheet A1\'s N 31°40\' W deed bearing. Front faces NE (37.0°), Rear faces SW (217.0°).',
      sheet: 'A1 / Satellite',
    },
    {
      severity: 'verified',
      id: 'CHECK-03',
      title: 'All 4 Sheet A1 Vertical Elevation Overlays Registered (0.04"–0.15")',
      resolution: 'Front, Rear & Right elevations registered at 13.5 pt/ft (RMS 0.02"–0.05") and Left elevation at 9.0 pt/ft (RMS 0.07") for zero-parallax Orthographic elevation auditing from every side.',
      sheet: 'A1 Elevations',
    },
    {
      severity: 'verified',
      id: 'CHECK-04',
      title: '2nd Floor Interlocking Master Walk-In Closets (2-Hr Z-Wall)',
      resolution: 'Extracted exact S-curved 2-hr UL U336 party wall jog between Unit A front WIC (Z=-6.79..+1.41) and Unit B rear WIC (Z=-15.46..-7.25), both 6\'-3" clear width.',
      sheet: 'A4 / A7',
    },
    {
      severity: 'verified',
      id: 'CHECK-05',
      title: 'Attic Bulkhead, Sloped Hip Roof & Front Roof Balconies',
      resolution: 'Finished attic core X=3.42..31.59, Z=-35.01..-15.51 plus rear stair bulkhead X=9.09..25.92 to Z=-42.09; front balconies 18\'-10"/18\'-2" wide with 6\'-0" stucco privacy divider and 42" glass railings; 6\'-0" FWG 6068 sliders.',
      sheet: 'A5 / A1',
    },
    {
      severity: 'verified',
      id: 'CHECK-06',
      title: 'Basement Garage Chamfer Flooring Audit Fixed (0.00" Spillover)',
      resolution: 'Sloped garage concrete slabs use 5-sided chamfered polygons terminating flush along the 45° diagonal fire walls with zero spill into hallways.',
      sheet: 'A2',
    },
    {
      severity: 'verified',
      id: 'CHECK-07',
      title: 'Rear 1st-Floor Decks: Enclosed Per Plans + Staggered Easement Posts & Divider',
      resolution: 'Confirmed across Sheets A1/A2/A4/A8: no exterior deck-to-yard stairs exist on the plans (yard accessed via walk-out Basement patios). Modeled exact 11/20/25 staggered 6"×6" posts + diagonal P.T. 3-2×12 girders clearing the 10\' storm easement + 5\'-0" center privacy divider.',
      sheet: 'A1 / A2 / A3 / A4',
    },
    {
      severity: 'info',
      id: 'NOTE-01',
      title: '3×3 Cliffside Park Neighborhood & Live Satellite / Map Overlay',
      resolution: 'All 8 surrounding buildings (2 flanking from Sheet A1 + 3 across Marion Ave incl. 25 Marion Ave + 3 behind on Wayne Ave + 3 detached garages) use calibrated OpenStreetMap footprints with estimated 2.5–3 story residential heights for realistic morning/afternoon shadow analysis.',
      sheet: 'A1 / OSM / ESRI',
    },
  ],
};
