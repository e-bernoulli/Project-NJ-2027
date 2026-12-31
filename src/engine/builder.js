/**
 * Parametric 3D Architectural Model Builder (Full 3.5-Story House + Marion Ave Streetscape)
 * Supports chamfered sloped slabs, punched walls, multi-axis Andersen windows w/ transoms,
 * animated swing/slider/sectional-overhead doors, glass & metal railings, mansard-hip roof,
 * trees/hedges/bushes, full Marion Ave street & sidewalks, and 5-sheet PDF validation overlays.
 */

import * as THREE from 'three';
import { PROJECT } from '../data/project.js';
import { SITE } from '../data/site.js';

function addEdges(mesh, edgeMat, thresholdAngle = 22) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const line = new THREE.LineSegments(edges, edgeMat);
  line.raycast = () => {};
  mesh.add(line);
  return line;
}

function applyWorldBoxUVs(geo, cx, cy, cz) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) + cx;
    const py = pos.getY(i) + cy;
    const pz = pos.getZ(i) + cz;
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    if (ny > 0.5) uv.setXY(i, px, pz);
    else if (nx > 0.5) uv.setXY(i, pz, py);
    else uv.setXY(i, px, py);
  }
  uv.needsUpdate = true;
}

function makeBox(x1, x2, y1, y2, z1, z2, mat, edgeMat = null, castShadow = true) {
  const w = Math.abs(x2 - x1);
  const h = Math.abs(y2 - y1);
  const d = Math.abs(z2 - z1);
  if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null;
  const cx = (x1 + x2) * 0.5;
  const cy = (y1 + y2) * 0.5;
  const cz = (z1 + z2) * 0.5;
  const geo = new THREE.BoxGeometry(w, h, d);
  if (mat && mat.map && mat.userData?.worldUV) applyWorldBoxUVs(geo, cx, cy, cz);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, cy, cz);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

function makePolygonPrism(ptsXZ, y1, y2, mat, edgeMat = null, castShadow = true) {
  const h = y2 - y1;
  if (h <= 1e-4 || ptsXZ.length < 3) return null;
  const shape = new THREE.Shape();
  shape.moveTo(ptsXZ[0][0], -ptsXZ[0][1]);
  for (let i = 1; i < ptsXZ.length; i++) shape.lineTo(ptsXZ[i][0], -ptsXZ[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  if (mat && mat.map && mat.userData?.worldUV) {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), pos.getZ(i));
    uv.needsUpdate = true;
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y1;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

/**
 * Create a sloped arbitrary polygon prism (used for chamfered Garage slabs sloping 3" front-to-rear!).
 */
function makeSlopedPolygonSlab(ptsXZ, zFront, zRear, yFront, yRear, thickness, mat, edgeMat = null) {
  // Ensure CCW winding in (x, -z) for Shape triangulation
  const shape = new THREE.Shape();
  shape.moveTo(ptsXZ[0][0], -ptsXZ[0][1]);
  for (let i = 1; i < ptsXZ.length; i++) shape.lineTo(ptsXZ[i][0], -ptsXZ[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  // Shift each vertex Y linearly with Z between zFront (yFront) and zRear (yRear)
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const dz = zRear - zFront;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i); // currently in [0, thickness]
    const pz = pos.getZ(i);
    const t = Math.abs(dz) > 1e-5 ? (pz - zFront) / dz : 0;
    const yTop = yFront + (yRear - yFront) * t;
    pos.setY(i, yTop - thickness + py);
    uv.setXY(i, px, pz);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

function makeSlopedSlab(x1, x2, z1, z2, yAtZ1, yAtZ2, thickness, mat, edgeMat = null) {
  const verts = new Float32Array([
    x1, yAtZ1, z1,   x2, yAtZ1, z1,   x2, yAtZ2, z2,   x1, yAtZ2, z2,
    x1, yAtZ1 - thickness, z1,  x2, yAtZ1 - thickness, z1,  x2, yAtZ2 - thickness, z2,  x1, yAtZ2 - thickness, z2,
  ]);
  const uvs = new Float32Array([
    x1, z1,  x2, z1,  x2, z2,  x1, z2,
    x1, z1,  x2, z1,  x2, z2,  x1, z2,
  ]);
  const indices = [
    0, 3, 2, 0, 2, 1,
    4, 5, 6, 4, 6, 7,
    0, 1, 5, 0, 5, 4,
    2, 3, 7, 2, 7, 6,
    0, 4, 7, 0, 7, 3,
    1, 2, 6, 1, 6, 5,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat);
  return mesh;
}

function makeTriPlane(p0, p1, p2, mat, edgeMat = null) {
  const v = [p0, p1, p2].map(p => new THREE.Vector3(p[0], p[1], p[2]));
  const e1 = v[1].clone().sub(v[0]);
  const e2 = v[2].clone().sub(v[0]);
  const uAxis = e1.lengthSq() > 1e-8 ? e1.clone().normalize() : new THREE.Vector3(1, 0, 0);
  const normal = e1.clone().cross(e2).normalize();
  const vAxis = normal.clone().cross(uAxis).normalize();
  const uvArr = [];
  for (const pt of v) {
    const rel = pt.clone().sub(v[0]);
    uvArr.push(rel.dot(uAxis), rel.dot(vAxis));
  }
  const verts = new Float32Array([
    v[0].x, v[0].y, v[0].z,  v[1].x, v[1].y, v[1].z,  v[2].x, v[2].y, v[2].z,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvArr), 2));
  geo.setIndex([0, 1, 2]);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat, 12);
  return mesh;
}

function makeQuadPlane(p0, p1, p2, p3, mat, edgeMat = null) {
  // Quad from 4 Vector3/array points [p0, p1, p2, p3] with world-scaled planar UVs
  const v = [p0, p1, p2, p3].map(p => new THREE.Vector3(p[0], p[1], p[2]));
  const uAxis = v[1].clone().sub(v[0]).normalize();
  const normal = v[1].clone().sub(v[0]).cross(v[3].clone().sub(v[0])).normalize();
  const vAxis = normal.clone().cross(uAxis).normalize();
  const uvArr = [];
  for (const pt of v) {
    const rel = pt.clone().sub(v[0]);
    uvArr.push(rel.dot(uAxis), rel.dot(vAxis));
  }
  const verts = new Float32Array([
    v[0].x, v[0].y, v[0].z,  v[1].x, v[1].y, v[1].z,  v[2].x, v[2].y, v[2].z,  v[3].x, v[3].y, v[3].z,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvArr), 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (edgeMat) addEdges(mesh, edgeMat, 12);
  return mesh;
}

function makeTextSprite(text, bgColor = 'rgba(18,24,32,0.82)', textColor = '#eef2f6', fontSize = 24, depthTest = false) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const lines = text.split('\n');
  const maxW = Math.max(...lines.map(l => ctx.measureText(l).width));
  const padX = 16, padY = 10, lineH = fontSize * 1.24;
  canvas.width = Math.ceil(maxW + padX * 2);
  canvas.height = Math.ceil(lines.length * lineH + padY * 2);
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(0, 0, canvas.width, canvas.height, 9);
  } else {
    const r = 9, cw = canvas.width, ch = canvas.height;
    ctx.moveTo(r, 0); ctx.lineTo(cw - r, 0); ctx.quadraticCurveTo(cw, 0, cw, r);
    ctx.lineTo(cw, ch - r); ctx.quadraticCurveTo(cw, ch, cw - r, ch);
    ctx.lineTo(r, ch); ctx.quadraticCurveTo(0, ch, 0, ch - r);
    ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, padY + lineH * (i + 0.5)));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest });
  const sp = new THREE.Sprite(mat);
  const scale = 0.020;
  sp.scale.set(canvas.width * scale, canvas.height * scale, 1);
  sp.renderOrder = 20;
  return sp;
}

// =============================================================================
// 1. SITE, FULL MARION AVE STREETSCAPE, TREES/SHRUBS, COMPASS & NEIGHBORS
// =============================================================================
export function buildSite(mats) {
  const lotGroup = new THREE.Group(); lotGroup.name = 'SiteLot';
  const streetGroup = new THREE.Group(); streetGroup.name = 'StreetSidewalk';
  const landscapeGroup = new THREE.Group(); landscapeGroup.name = 'Landscaping';
  const easementGroup = new THREE.Group(); easementGroup.name = 'StormEasement';
  const neighborsGroup = new THREE.Group(); neighborsGroup.name = 'FlankingDwellings';
  const oppositeGroup = new THREE.Group(); oppositeGroup.name = 'AcrossStreetDwellings';
  const rearNeighborsGroup = new THREE.Group(); rearNeighborsGroup.name = 'RearDwellings';

  // Surrounding ground planes covering the entire 3×3 neighborhood (split cleanly around Marion Ave & Wayne Ave!)
  const sc = SITE.streetscape;
  const bgGroundMid = makeSlopedSlab(sc.xMin, sc.xMax, sc.rearRoad.nearSidewalkZ[1], 20.00, 0.35, -1.78, 2.0, mats.grass);
  lotGroup.add(bgGroundMid);
  const bgGroundFar = makeBox(sc.xMin, sc.xMax, -3.70, -1.70, 65.50, 210.0, mats.grass, null, false);
  lotGroup.add(bgGroundFar);
  const bgGroundRear = makeBox(sc.xMin, sc.xMax, -1.80, 0.10, -280.0, sc.rearRoad.farSidewalkZ[0], mats.grass, null, false);
  lotGroup.add(bgGroundRear);

  // 24 Marion Ave 50'x100' Parcel Grass Base (sloping cleanly to -1.72' at ROW Z=20.0)
  const lot = SITE.lot;
  const lotTerrain = makeSlopedSlab(lot.xMin, lot.xMax, lot.zMin, lot.zMax, 0.40, -1.72, 1.5, mats.grass);
  lotGroup.add(lotTerrain);

  // Front Paver Driveways & Center Concrete Walk & Planters
  for (const drv of SITE.driveways) {
    const m = makeSlopedSlab(drv.x1, drv.x2, drv.z1, drv.z2, drv.yRear, drv.yFront, 0.35, mats.paver, mats.edgeLight);
    m.userData = { inspectType: 'site', title: drv.label, detail: `Width ${(drv.x2 - drv.x1).toFixed(2)}' × Depth ${(drv.z2 - drv.z1).toFixed(2)}'` };
    lotGroup.add(m);
  }
  for (const wk of SITE.walkways) {
    lotGroup.add(makeSlopedSlab(wk.x1, wk.x2, wk.z1, wk.z2, wk.yRear, wk.yFront, 0.35, mats.sidewalk, mats.edgeLight));
  }
  for (const pl of SITE.planters) {
    lotGroup.add(makeSlopedSlab(pl.x1, pl.x2, pl.z1, pl.z2, -0.35, -1.55, 0.3, mats.planterSoil));
  }

  // Lot Boundary Dashed Outline (50'-0" × 100'-0")
  const lotPts = [
    new THREE.Vector3(lot.xMin, 0.6, lot.zMin), new THREE.Vector3(lot.xMax, 0.6, lot.zMin),
    new THREE.Vector3(lot.xMax, -1.5, lot.zMax), new THREE.Vector3(lot.xMin, -1.5, lot.zMax),
    new THREE.Vector3(lot.xMin, 0.6, lot.zMin),
  ];
  const lotLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lotPts), mats.lotLine);
  lotLine.computeLineDistances();
  lotGroup.add(lotLine);

  // --- FULL MARION AVENUE + WAYNE AVENUE STREETSCAPE ---
  // Near parkway grass strip (Z=20.00..23.25) & Near concrete sidewalk (Z=23.25..27.25)
  streetGroup.add(makeBox(sc.xMin, sc.xMax, sc.nearPlantStrip.y - 0.50, sc.nearPlantStrip.y, sc.nearPlantStrip.z1, sc.nearPlantStrip.z2, mats.grass, null, false));
  streetGroup.add(makeBox(sc.xMin, sc.xMax, sc.nearSidewalk.y - 0.45, sc.nearSidewalk.y, sc.nearSidewalk.z1, sc.nearSidewalk.z2, mats.sidewalk, mats.edgeLight, false));
  // Concrete sidewalk expansion joints every 5'
  for (let sx = sc.xMin + 5; sx < sc.xMax; sx += 5) {
    streetGroup.add(makeBox(sx - 0.03, sx + 0.03, sc.nearSidewalk.y - 0.01, sc.nearSidewalk.y + 0.01, sc.nearSidewalk.z1, sc.nearSidewalk.z2, mats.asphalt, null, false));
    streetGroup.add(makeBox(sx - 0.03, sx + 0.03, sc.farSidewalk.y - 0.01, sc.farSidewalk.y + 0.01, sc.farSidewalk.z1, sc.farSidewalk.z2, mats.asphalt, null, false));
  }
  // Near curb (split around the two driveway drop-curb aprons!)
  const dcA = sc.road.dropCurbs[0], dcB = sc.road.dropCurbs[1];
  const curbSpans = [
    [sc.xMin, dcA.x1], [dcA.x2, dcB.x1], [dcB.x2, sc.xMax],
  ];
  for (const [cx1, cx2] of curbSpans) {
    streetGroup.add(makeBox(cx1, cx2, sc.nearCurb.yRoad, sc.nearCurb.yTop, sc.nearCurb.z1, sc.nearCurb.z2, mats.concreteLight, mats.edgeLight, false));
  }
  // Depressed driveway aprons across drop curbs
  for (const dc of sc.road.dropCurbs) {
    streetGroup.add(makeSlopedSlab(dc.x1, dc.x2, sc.nearCurb.z1, sc.nearCurb.z2, sc.nearSidewalk.y, sc.nearCurb.yRoad + 0.08, 0.3, mats.concreteLight, mats.edgeLight));
  }
  // Marion Ave Asphalt Roadway
  const road = makeBox(sc.xMin, sc.xMax, sc.road.y - 0.5, sc.road.y, sc.road.z1, sc.road.z2, mats.asphalt, null, false);
  road.userData = { inspectType: 'site', title: sc.road.name, detail: 'Bearing S 31°40\'00" E · Palisade Ave 360.88\' to left (SSE)' };
  streetGroup.add(road);
  // Subtle dashed yellow street center line
  const rMidZ = (sc.road.z1 + sc.road.z2) * 0.5;
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  for (let x = sc.xMin + 5; x < sc.xMax - 5; x += 14) {
    streetGroup.add(makeBox(x, x + 7, sc.road.y + 0.01, sc.road.y + 0.03, rMidZ - 0.22, rMidZ + 0.22, stripeMat, null, false));
  }
  // Opposite Curb, Parkway Grass Strip & Far Concrete Sidewalk
  streetGroup.add(makeBox(sc.xMin, sc.xMax, sc.farCurb.yRoad, sc.farCurb.yTop, sc.farCurb.z1, sc.farCurb.z2, mats.concreteLight, mats.edgeLight, false));
  streetGroup.add(makeBox(sc.xMin, sc.xMax, sc.farPlantStrip.y - 0.50, sc.farPlantStrip.y, sc.farPlantStrip.z1, sc.farPlantStrip.z2, mats.grass, null, false));
  streetGroup.add(makeBox(sc.xMin, sc.xMax, sc.farSidewalk.y - 0.45, sc.farSidewalk.y, sc.farSidewalk.z1, sc.farSidewalk.z2, mats.sidewalk, mats.edgeLight, false));

  // Utility Poles & Streetlamps along Marion Ave
  for (const p of sc.utilityPoles) {
    const pg = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, p.height, 10), mats.poleWood);
    pole.position.set(p.x, sc.nearSidewalk.y + p.height * 0.5, p.z);
    pole.castShadow = true;
    pg.add(pole);
    // Cross-arm & cobra-head streetlamp extending over street (+Z)
    pg.add(makeBox(p.x - 2.6, p.x + 2.6, sc.nearSidewalk.y + p.height - 2.0, sc.nearSidewalk.y + p.height - 1.65, p.z - 0.2, p.z + 0.2, mats.poleWood));
    pg.add(makeBox(p.x - 0.12, p.x + 0.12, sc.nearSidewalk.y + p.height - 4.2, sc.nearSidewalk.y + p.height - 3.95, p.z, p.z + 5.5, mats.metalDark));
    pg.add(makeBox(p.x - 0.45, p.x + 0.45, sc.nearSidewalk.y + p.height - 4.45, sc.nearSidewalk.y + p.height - 4.05, p.z + 4.8, p.z + 6.0, mats.lampGlow, null, false));
    streetGroup.add(pg);
  }
  // Overhead utility wires between poles
  for (let i = 0; i < sc.utilityPoles.length - 1; i++) {
    const a = sc.utilityPoles[i], b = sc.utilityPoles[i + 1];
    for (const dx of [-2.0, 2.0]) {
      const pts = [];
      for (let t = 0; t <= 12; t++) {
        const u = t / 12;
        const sag = 1.4 * Math.sin(u * Math.PI);
        pts.push(new THREE.Vector3(a.x + (b.x - a.x) * u, sc.nearSidewalk.y + a.height - 1.8 - sag, a.z + dx * 0.12));
      }
      streetGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.6 })));
    }
  }

  // Street & Palisade Ave directional labels (depthTest=true so they never shine through the house from behind!)
  const streetLbl = makeTextSprite('MARION AVENUE  (N 53° W  ↔  S 53° E)\nFront Facade Faces NE (37.0°)', 'rgba(20,27,36,0.88)', '#f8fafc', 22, true);
  streetLbl.position.set(18, 2.2, 42.5);
  streetLbl.scale.multiplyScalar(1.3);
  streetGroup.add(streetLbl);

  const palLbl = makeTextSprite('← Palisade Ave (360.9\' SE)', 'rgba(36,94,143,0.9)', '#ffffff', 20, true);
  palLbl.position.set(-28, 2.2, 42.5);
  streetGroup.add(palLbl);

  // Rear parallel street (Wayne Avenue behind the 3 rear neighbor homes)
  if (sc.rearRoad) {
    const rr = sc.rearRoad;
    const rw = makeBox(sc.xMin, sc.xMax, rr.yRoad - 0.5, rr.yRoad, rr.roadZ[0], rr.roadZ[1], mats.asphalt, null, false);
    rw.userData = { inspectType: 'site', title: rr.name, detail: 'Parallel residential street behind rear 3×3 neighborhood' };
    streetGroup.add(rw);
    streetGroup.add(makeBox(sc.xMin, sc.xMax, rr.yWalk - 0.45, rr.yWalk, rr.nearSidewalkZ[0], rr.nearSidewalkZ[1], mats.sidewalk, mats.edgeLight, false));
    streetGroup.add(makeBox(sc.xMin, sc.xMax, rr.yWalk - 0.45, rr.yWalk, rr.farSidewalkZ[0], rr.farSidewalkZ[1], mats.sidewalk, mats.edgeLight, false));
    const rrMidZ = (rr.roadZ[0] + rr.roadZ[1]) * 0.5;
    for (let x = sc.xMin + 5; x < sc.xMax - 5; x += 14) {
      streetGroup.add(makeBox(x, x + 7, rr.yRoad + 0.01, rr.yRoad + 0.03, rrMidZ - 0.22, rrMidZ + 0.22, stripeMat, null, false));
    }
    const wLbl = makeTextSprite('WAYNE AVENUE (Rear Block)', 'rgba(20,27,36,0.85)', '#e2e8f0', 20, true);
    wLbl.position.set(18, 2.2, rrMidZ);
    streetGroup.add(wLbl);
  }

  // --- LANDSCAPING: TREES, HEDGES & ORNAMENTAL PLANTER SHRUBS ---
  for (const t of SITE.landscaping.trees) {
    const tg = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, t.trunkH, 8), mats.treeBark);
    trunk.position.set(t.x, t.y + t.trunkH * 0.5, t.z);
    trunk.castShadow = true;
    tg.add(trunk);
    // Multi-lobe organic foliage crown
    const folMat = t.style === 'maple' ? mats.foliageLight : mats.foliageDark;
    const lobes = [
      [0, t.trunkH + t.crownR * 0.55, 0, t.crownR * 0.85],
      [t.crownR * 0.42, t.trunkH + t.crownR * 0.25, t.crownR * 0.22, t.crownR * 0.65],
      [-t.crownR * 0.40, t.trunkH + t.crownR * 0.30, -t.crownR * 0.25, t.crownR * 0.68],
      [0.1 * t.crownR, t.trunkH + t.crownR * 0.95, -0.1 * t.crownR, t.crownR * 0.62],
    ];
    for (const [ox, oy, oz, rad] of lobes) {
      const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), folMat);
      sp.position.set(t.x + ox, t.y + oy, t.z + oz);
      sp.castShadow = true;
      sp.receiveShadow = true;
      tg.add(sp);
    }
    landscapeGroup.add(tg);
  }

  for (const hg of SITE.landscaping.hedges) {
    const m = makeBox(hg.x1, hg.x2, hg.y, hg.y + hg.height, hg.z1, hg.z2, mats.hedgeGreen, mats.edgeLight, true);
    if (m) {
      m.userData = { inspectType: 'site', title: hg.label, detail: `Height ~${hg.height}' privacy hedge` };
      landscapeGroup.add(m);
    }
  }

  for (const b of SITE.landscaping.bushes) {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(b.r, 1), mats.foliageLight);
    sp.scale.set(1.0, 0.72, 1.0);
    sp.position.set(b.x, b.y + b.r * 0.55, b.z);
    sp.castShadow = true;
    sp.receiveShadow = true;
    landscapeGroup.add(sp);
  }

  // --- STORM WATER EASEMENT ---
  const easePts = SITE.easementPolygon.map(([x, z]) => new THREE.Vector3(x, z < -30 ? 0.85 : -0.2, z));
  easePts.push(easePts[0].clone());
  const easeLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(easePts), mats.easementLine);
  easeLine.computeLineDistances();
  easementGroup.add(easeLine);

  // --- COMPASS ROSE ---
  const compassGroup = buildCompassRose();

  // --- 3×3 SURROUNDING NEIGHBORHOOD DWELLINGS (ALL 8 HOMES + GARAGES ON BY DEFAULT FOR SHADOWS!) ---
  const buildNeighborList = (list, targetGroup) => {
    for (const nb of list || []) {
      const g = new THREE.Group();
      if (nb.polygon) {
        const pm = makePolygonPrism(nb.polygon, nb.y1 ?? -1.0, nb.eaveY ?? 22.0, mats.neighborMass, mats.edgeLight, true);
        if (pm) { pm.userData = { inspectType: 'neighbor', title: nb.name, detail: nb.note }; g.add(pm); }
      }
      for (const b of nb.boxes || []) {
        const m = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, mats.neighborMass, mats.edgeLight, true);
        if (m) { m.userData = { inspectType: 'neighbor', title: nb.name, detail: nb.note }; g.add(m); }
      }
      if (nb.roofBounds) {
        const rb = nb.roofBounds;
        const rx = (rb.x1 + rb.x2) * 0.5, rw = rb.x2 - rb.x1, rd = rb.z2 - rb.z1, rh = nb.roofPeakY - rb.eaveY;
        const roofShape = new THREE.Shape();
        roofShape.moveTo(-rw / 2, 0); roofShape.lineTo(rw / 2, 0); roofShape.lineTo(0, rh); roofShape.closePath();
        const rMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: rd, bevelEnabled: false }), mats.neighborRoof);
        rMesh.position.set(rx, rb.eaveY, rb.z1);
        rMesh.castShadow = true; rMesh.receiveShadow = true;
        addEdges(rMesh, mats.edgeLight);
        rMesh.userData = { inspectType: 'neighbor', title: nb.name, detail: nb.note };
        g.add(rMesh);
      }
      targetGroup.add(g);
    }
  };
  buildNeighborList(SITE.adjacentDwellings, neighborsGroup);
  buildNeighborList(SITE.oppositeDwellings, oppositeGroup);
  buildNeighborList(SITE.rearDwellings, rearNeighborsGroup);
  // All 3×3 neighborhood groups ON by default for complete morning/midday/afternoon shadow analysis!
  neighborsGroup.visible = true;
  oppositeGroup.visible = true;
  rearNeighborsGroup.visible = true;

  return { lotGroup, streetGroup, landscapeGroup, easementGroup, neighborsGroup, oppositeGroup, rearNeighborsGroup, compassGroup };
}

// =============================================================================
// 1B. LIVE SATELLITE (EARTH) & STREET MAP GROUND OVERLAY (3×3 ZOOM-19 TILES)
// Rotated to exact WGS84 True North so 24 Marion Ave sits dead-center on its
// real excavated lot and casts live NOAA sun shadows onto aerial imagery!
// =============================================================================
export function buildGeoGround() {
  const ct = PROJECT.geo.centerTile;
  const gridN = ct.gridRadius * 2 + 1; // 3×3 tiles
  const worldSpan = ct.tileFt * gridN; // 567.852 ft × 567.852 ft
  const azXRad = PROJECT.geo.xAxisAzimuthDeg * Math.PI / 180;
  const rotY = azXRad - Math.PI / 2;

  const makeLayer = (kind) => {
    const tilePx = 256; // ESRI World Imagery & ESRI World Topo Parcel/Street Map (256px, CORS *, zero API key)
    const canvas = document.createElement('canvas');
    canvas.width = tilePx * gridN;
    canvas.height = tilePx * gridN;
    const ctx = canvas.getContext('2d');

    // Clean architectural offline fallback base (visible immediately & if offline!)
    ctx.fillStyle = kind === 'map' ? '#ebe7de' : '#4a5a44';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = kind === 'map' ? '#cbd5e1' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= gridN; i++) {
      ctx.beginPath(); ctx.moveTo(i * tilePx, 0); ctx.lineTo(i * tilePx, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * tilePx); ctx.lineTo(canvas.width, i * tilePx); ctx.stroke();
    }
    ctx.fillStyle = kind === 'map' ? '#64748b' : '#e2e8f0';
    ctx.font = `600 ${Math.round(tilePx * 0.09)}px -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(kind === 'map' ? 'Loading Live Street Map Tiles…' : 'Loading Live Satellite Imagery…', canvas.width / 2, canvas.height / 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const geo = new THREE.PlaneGeometry(worldSpan, worldSpan);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.94, metalness: 0.0,
      polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(ct.centerXZ[0], -1.64, ct.centerXZ[1]);
    mesh.rotation.y = rotY;
    mesh.receiveShadow = true;
    mesh.visible = false;

    let started = false;
    let okCount = 0;
    let failCount = 0;
    const total = gridN * gridN;

    const ensureLoaded = (onStatus = null, onTile = null) => {
      if (started) return;
      started = true;
      if (onStatus) onStatus('Loading live tiles…');
      for (let dy = -ct.gridRadius; dy <= ct.gridRadius; dy++) {
        for (let dx = -ct.gridRadius; dx <= ct.gridRadius; dx++) {
          const tx = ct.x + dx;
          const ty = ct.y + dy;
          const gx = dx + ct.gridRadius;
          const gy = dy + ct.gridRadius;
          const url = kind === 'earth'
            ? `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${ct.z}/${ty}/${tx}`
            : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${ct.z}/${ty}/${tx}`;
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            ctx.drawImage(img, gx * tilePx, gy * tilePx, tilePx, tilePx);
            tex.needsUpdate = true;
            okCount++;
            if (onTile) onTile();
            if (onStatus) {
              onStatus(okCount === total
                ? (kind === 'earth' ? 'Live ESRI Satellite · Aligned to 24 Marion Ave' : 'Live ESRI Parcel & Street Map · Aligned to 24 Marion Ave')
                : `Loaded ${okCount}/${total} tiles…`);
            }
          };
          img.onerror = () => {
            failCount++;
            if (okCount + failCount === total && okCount === 0 && onStatus) {
              onStatus('Offline — live tiles require internet connection');
            }
          };
          img.src = url;
        }
      }
    };

    return { mesh, ensureLoaded };
  };

  const mapLayer = makeLayer('map');
  const earthLayer = makeLayer('earth');
  const group = new THREE.Group();
  group.name = 'GeoMapEarthGround';
  group.add(mapLayer.mesh, earthLayer.mesh);

  return { group, mapLayer, earthLayer };
}

function buildCompassRose() {
  const g = new THREE.Group();
  const cx = 18.0, cz = -27.5, radius = 66.0, y = 0.25;
  const [nx, nz] = PROJECT.geo.northVec;
  const [ex, ez] = PROJECT.geo.eastVec;

  const ringPts = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(cx + Math.cos(a) * radius, y, cz + Math.sin(a) * radius));
  }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts),
    new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })));

  const cardinals = [
    { label: 'TRUE NORTH\n0°', vx: nx, vz: nz, bg: 'rgba(220,38,38,0.92)', fg: '#ffffff' },
    { label: 'EAST\n90° (Sunrise)', vx: ex, vz: ez, bg: 'rgba(217,119,6,0.88)', fg: '#ffffff' },
    { label: 'SOUTH\n180° (Midday)', vx: -nx, vz: -nz, bg: 'rgba(30,41,59,0.85)', fg: '#f8fafc' },
    { label: 'WEST\n270° (Sunset)', vx: -ex, vz: -ez, bg: 'rgba(124,58,237,0.88)', fg: '#ffffff' },
  ];
  for (const c of cardinals) {
    const sp = makeTextSprite(c.label, c.bg, c.fg, 22, true);
    sp.position.set(cx + c.vx * (radius + 5.5), y + 3.2, cz + c.vz * (radius + 5.5));
    g.add(sp);
    const tickGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(cx + c.vx * (radius - 3), y, cz + c.vz * (radius - 3)),
      new THREE.Vector3(cx + c.vx * (radius + 2), y, cz + c.vz * (radius + 2)),
    ]);
    g.add(new THREE.Line(tickGeo, new THREE.LineBasicMaterial({ color: c.label.startsWith('TRUE') ? 0xef4444 : 0x64748b })));
  }

  const arrowHelper = new THREE.ArrowHelper(new THREE.Vector3(nx, 0, nz).normalize(), new THREE.Vector3(47, 0.4, 15), 11, 0xdc2626, 3.2, 2.0);
  g.add(arrowHelper);
  return g;
}

// =============================================================================
// 2. WALLS WITH TRUE PUNCHED OPENINGS
// =============================================================================
export function buildWallWithOpenings(w, mats) {
  const group = new THREE.Group();
  group.name = w.id;
  const mat = mats[w.kind] || mats.interior;
  const edgeMat = (w.kind === 'exteriorBrick' || w.kind === 'exteriorHardie' || w.kind === 'metalAccent') ? mats.edgeDark : mats.edgeLight;

  if (w.polygon) {
    const m = makePolygonPrism(w.polygon, w.y1, w.y2, mat, edgeMat, true);
    if (m) {
      m.userData = { inspectType: 'wall', id: w.id, title: w.name, unit: w.unit, kind: w.kind };
      group.add(m);
    }
    return group;
  }

  const isX = w.axis === 'x';
  const spanMin = isX ? w.x1 : w.z1;
  const spanMax = isX ? w.x2 : w.z2;
  const ops = (w.openings || []).slice().sort((a, b) => a.a1 - b.a1);

  const addSeg = (a1, a2, y1, y2) => {
    if (a2 - a1 < 0.005 || y2 - y1 < 0.005) return;
    const m = isX
      ? makeBox(a1, a2, y1, y2, w.z1, w.z2, mat, edgeMat, true)
      : makeBox(w.x1, w.x2, y1, y2, a1, a2, mat, edgeMat, true);
    if (m) {
      m.userData = {
        inspectType: 'wall', id: w.id, title: w.name, unit: w.unit, kind: w.kind,
        thickness: isX ? (w.z2 - w.z1) : (w.x2 - w.x1),
      };
      group.add(m);
    }
  };

  let cur = spanMin;
  for (const op of ops) {
    const oa1 = Math.max(spanMin, op.a1);
    const oa2 = Math.min(spanMax, op.a2);
    if (oa1 > cur) addSeg(cur, oa1, w.y1, w.y2);
    if (op.y1 > w.y1 + 0.01) addSeg(oa1, oa2, w.y1, op.y1);
    if (op.y2 < w.y2 - 0.01) addSeg(oa1, oa2, op.y2, w.y2);
    cur = Math.max(cur, oa2);
  }
  if (cur < spanMax) addSeg(cur, spanMax, w.y1, w.y2);
  return group;
}

// =============================================================================
// 3. ANIMATED DOORS (SWING, SLIDER, ARTICULATED OVERHEAD GARAGE)
// =============================================================================
export function buildDoors(doorsData, mats, floorId) {
  const doorsGroup = new THREE.Group();
  const swingArcsGroup = new THREE.Group();
  const controllers = [];

  for (const d of doorsData || []) {
    const meta = {
      inspectType: 'door', doorId: d.id, floorId,
      title: d.name, callout: d.callout, unit: d.unit, detail: d.swingNote,
    };
    let ctrl;
    if (d.type === 'overhead') ctrl = buildOverheadGarageDoor(d, mats, meta);
    else if (d.type === 'slider') ctrl = buildSlidingPatioDoor(d, mats, meta);
    else ctrl = buildSwingDoor(d, mats, meta);

    ctrl.floorId = floorId;
    doorsGroup.add(ctrl.group);
    if (ctrl.arcLine) swingArcsGroup.add(ctrl.arcLine);
    controllers.push(ctrl);
  }
  return { doorsGroup, swingArcsGroup, controllers };
}

function buildSwingDoor(d, mats, meta) {
  const group = new THREE.Group();
  const leafMat = d.type === 'exteriorEntry' ? mats.doorExterior
    : d.type === 'fireDoor' ? mats.doorFire
    : d.type === 'louvered' ? mats.doorLouver
    : mats.doorInterior;

  const pivot = new THREE.Group();
  pivot.position.set(d.hinge[0], d.sillY, d.hinge[1]);
  pivot.rotation.y = d.closedAngle;

  const t = d.thickness || 0.125;
  const leaf = makeBox(0, d.width, 0.02, d.height - 0.02, -t / 2, t / 2, leafMat, mats.edgeDark, true);
  leaf.userData = meta;
  pivot.add(leaf);

  const hx = d.width - 0.25, hy = 3.0;
  const h1 = makeBox(hx - 0.24, hx + 0.07, hy - 0.05, hy + 0.05, t / 2, t / 2 + 0.13, mats.doorHardware, null, false);
  const h2 = makeBox(hx - 0.24, hx + 0.07, hy - 0.05, hy + 0.05, -t / 2 - 0.13, -t / 2, mats.doorHardware, null, false);
  h1.userData = meta; h2.userData = meta;
  pivot.add(h1, h2);

  if (d.type === 'exteriorEntry') {
    const lite = makeBox(0.65, d.width - 0.65, 1.4, d.height - 0.7, -t / 2 - 0.015, t / 2 + 0.015, mats.doorGarageGlass, mats.edgeDark, false);
    lite.userData = meta;
    pivot.add(lite);
  }
  group.add(pivot);

  const arcPts = [];
  const arcY = d.sillY + 0.06;
  for (let i = 0; i <= 18; i++) {
    const a = d.closedAngle + (d.swingDelta * i) / 18;
    arcPts.push(new THREE.Vector3(d.hinge[0] + Math.cos(a) * d.width, arcY, d.hinge[1] - Math.sin(a) * d.width));
  }
  arcPts.push(new THREE.Vector3(d.hinge[0], arcY, d.hinge[1]));
  const arcLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), mats.swingArc);
  arcLine.raycast = () => {};

  return {
    id: d.id, data: d, group, arcLine, targetOpen: 0, currentOpen: 0,
    setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
    toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
    update(dt) {
      this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 7.5);
      pivot.rotation.y = d.closedAngle + d.swingDelta * this.currentOpen;
    },
  };
}

function buildSlidingPatioDoor(d, mats, meta) {
  const group = new THREE.Group();
  const w = d.x2 - d.x1, halfW = w * 0.5, frameT = 0.22;
  const parts = [
    makeBox(d.x1, d.x1 + frameT, d.sillY, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x2 - frameT, d.x2, d.sillY, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x1, d.x2, d.sillY + d.height - frameT, d.sillY + d.height, d.z - 0.24, d.z + 0.24, mats.windowFrame, mats.edgeDark),
    makeBox(d.x1, d.x2, d.sillY, d.sillY + 0.14, d.z - 0.27, d.z + 0.27, mats.windowFrame, mats.edgeDark),
  ];
  parts.forEach(m => { if (m) { m.userData = meta; group.add(m); } });

  const makePanel = (px1, px2, pz) => {
    const pg = new THREE.Group();
    const st = 0.22, h0 = d.sillY + 0.14, h1 = d.sillY + d.height - frameT;
    [
      makeBox(px1, px1 + st, h0, h1, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px2 - st, px2, h0, h1, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px1 + st, px2 - st, h0, h0 + st, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px1 + st, px2 - st, h1 - st, h1, pz - 0.06, pz + 0.06, mats.windowFrame, mats.edgeDark),
      makeBox(px1 + st, px2 - st, h0 + st, h1 - st, pz - 0.02, pz + 0.02, mats.windowGlass, null, false),
    ].forEach(p => { if (p) { p.userData = meta; pg.add(p); } });
    return pg;
  };

  const fixedIsLeft = d.activeSide === 'right';
  const fixedPanel = makePanel(fixedIsLeft ? d.x1 + 0.10 : d.x1 + halfW - 0.10, fixedIsLeft ? d.x1 + halfW + 0.10 : d.x2 - 0.10, d.z - 0.08);
  const activePanel = makePanel(fixedIsLeft ? d.x1 + halfW - 0.10 : d.x1 + 0.10, fixedIsLeft ? d.x2 - 0.10 : d.x1 + halfW + 0.10, d.z + 0.08);
  const hx = fixedIsLeft ? (d.x1 + halfW + 0.05) : (d.x1 + halfW - 0.05);
  const handle = makeBox(hx - 0.05, hx + 0.05, d.sillY + 2.8, d.sillY + 3.6, d.z + 0.14, d.z + 0.26, mats.doorHardware, null, false);
  handle.userData = meta;
  activePanel.add(handle);
  group.add(fixedPanel, activePanel);

  const maxSlide = halfW - 0.35;
  return {
    id: d.id, data: d, group, arcLine: null, targetOpen: 0, currentOpen: 0,
    setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
    toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
    update(dt) {
      this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 6.5);
      activePanel.position.x = d.slideDir * maxSlide * this.currentOpen;
    },
  };
}

function buildOverheadGarageDoor(d, mats, meta) {
  const group = new THREE.Group();
  const w = d.x2 - d.x1, cx = (d.x1 + d.x2) * 0.5;
  const nPanels = d.panels || 4, panelH = d.height / nPanels;
  const trackY = d.sillY + d.height + 0.45, curveR = 0.85, trackDepth = d.height + 1.0;

  for (const tx of [d.x1 + 0.08, d.x2 - 0.08]) {
    group.add(makeBox(tx - 0.05, tx + 0.05, d.sillY, trackY - curveR, d.z - 0.25, d.z - 0.10, mats.metalDark, null, false));
    group.add(makeBox(tx - 0.05, tx + 0.05, trackY - 0.06, trackY + 0.06, d.z - trackDepth, d.z - curveR, mats.metalDark, null, false));
  }

  const panels = [];
  for (let i = 0; i < nPanels; i++) {
    const pg = new THREE.Group();
    const body = makeBox(-w / 2 + 0.04, w / 2 - 0.04, -panelH / 2 + 0.02, panelH / 2 - 0.02, -0.09, 0.09, mats.doorGarage, mats.edgeDark, true);
    body.userData = meta; pg.add(body);
    if (i === nPanels - 1) {
      const nLites = 4, gap = 0.35, liteW = (w - gap * (nLites + 1)) / nLites;
      for (let k = 0; k < nLites; k++) {
        const lx1 = -w / 2 + gap + k * (liteW + gap);
        const lite = makeBox(lx1, lx1 + liteW, -panelH * 0.3, panelH * 0.3, -0.105, 0.105, mats.doorGarageGlass, mats.edgeDark, false);
        lite.userData = meta; pg.add(lite);
      }
    }
    group.add(pg);
    panels.push({ group: pg, baseS: (i + 0.5) * panelH });
  }

  const vLen = d.height - curveR, arcLen = (Math.PI / 2) * curveR;
  const placeOnTrack = (p, s) => {
    if (s <= vLen) { p.group.position.set(cx, d.sillY + s, d.z); p.group.rotation.x = 0; }
    else if (s <= vLen + arcLen) {
      const ang = (s - vLen) / curveR;
      p.group.position.set(cx, d.sillY + vLen + Math.sin(ang) * curveR, d.z - (1 - Math.cos(ang)) * curveR);
      p.group.rotation.x = -ang;
    } else {
      const horiz = s - (vLen + arcLen);
      p.group.position.set(cx, d.sillY + vLen + curveR, d.z - curveR - horiz);
      p.group.rotation.x = -Math.PI / 2;
    }
  };

  const ctrl = {
    id: d.id, data: d, group, arcLine: null, targetOpen: 0, currentOpen: 0,
    setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
    toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
    update(dt) {
      this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 4.5);
      const travel = this.currentOpen * (d.height + 0.4);
      for (const p of panels) placeOnTrack(p, p.baseS + travel);
    },
  };
  ctrl.update(1.0);
  return ctrl;
}

// =============================================================================
// 4. ANDERSEN WINDOWS (BOTH X-AXIS & Z-AXIS, MULTI-PANE BAYS & TRANSOMS)
// =============================================================================
export function buildWindows(windowsData, mats, floorId) {
  const group = new THREE.Group();
  const controllers = [];

  for (const win of windowsData || []) {
    const wg = new THREE.Group();
    const meta = {
      inspectType: 'window', windowId: win.id, floorId,
      title: `${win.name} — ${win.model}`, callout: win.model, unit: win.unit, detail: win.note,
    };

    const isX = win.axis === 'x';
    const a1 = isX ? win.x1 : win.z1;
    const a2 = isX ? win.x2 : win.z2;
    const posPerp = isX ? win.z : win.x;
    const frameD = 0.56, jambT = 0.14;
    const glassMat = win.tempered ? mats.windowGlassTempered : mats.windowGlass;
    const outSign = (win.wallSide === 'left' || win.wallSide === 'rear') ? -1 : +1;

    const addBoxAxis = (u1, u2, y1, y2, v1, v2, mat, edge = mats.edgeDark, cast = true) => {
      const m = isX
        ? makeBox(u1, u2, y1, y2, posPerp + v1, posPerp + v2, mat, edge, cast)
        : makeBox(posPerp + v1, posPerp + v2, y1, y2, u1, u2, mat, edge, cast);
      if (m) { m.userData = meta; wg.add(m); }
    };

    // Perimeter frame + exterior sill trim
    addBoxAxis(a1, a1 + jambT, win.sillY, win.sillY + win.height, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a2 - jambT, a2, win.sillY, win.sillY + win.height, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a1, a2, win.sillY + win.height - jambT, win.sillY + win.height, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a1, a2, win.sillY, win.sillY + jambT, -frameD / 2, frameD / 2, mats.windowFrame);
    addBoxAxis(a1 - 0.12, a2 + 0.12, win.sillY - 0.12, win.sillY + 0.03, outSign * 0.28 - 0.14, outSign * 0.28 + 0.14, mats.concreteLight);

    // Horizontal transom bar (for Front Bay Windows w/ lower tempered awnings!)
    if (win.transomY) {
      addBoxAxis(a1 + jambT, a2 - jambT, win.transomY - 0.08, win.transomY + 0.08, -frameD / 2, frameD / 2, mats.windowFrame);
    }

    // Pane divisions (exact splits or equal widths)
    const splits = win.paneSplits
      ? [a1 + jambT, ...win.paneSplits, a2 - jambT]
      : Array.from({ length: (win.panes || 1) + 1 }, (_, i) => a1 + jambT + ((a2 - a1 - 2 * jambT) * i) / (win.panes || 1));

    // Mullion bars between panes
    for (let i = 1; i < splits.length - 1; i++) {
      addBoxAxis(splits[i] - 0.07, splits[i] + 0.07, win.sillY + jambT, win.sillY + win.height - jambT, -frameD / 2, frameD / 2, mats.windowFrame);
    }

    // Hinged casement sashes
    const sashes = [];
    const h0 = win.sillY + jambT, h1 = win.sillY + win.height - jambT;
    const sh = h1 - h0;
    const nPanes = splits.length - 1;

    for (let p = 0; p < nPanes; p++) {
      const p1 = splits[p] + (p > 0 ? 0.07 : 0);
      const p2 = splits[p + 1] - (p < nPanes - 1 ? 0.07 : 0);
      const pw = p2 - p1;
      const isCenterPicture = (nPanes === 3 && p === 1);

      if (isCenterPicture) {
        // Fixed center picture window in triple bay!
        addBoxAxis(p1, p2, h0, h1, -0.03, 0.03, glassMat, null, false);
        continue;
      }

      const hingeAtP1 = (p === 0);
      const hu = hingeAtP1 ? p1 : p2;
      const pivot = new THREE.Group();
      if (isX) pivot.position.set(hu, h0, posPerp + outSign * 0.10);
      else pivot.position.set(posPerp + outSign * 0.10, h0, hu);

      const dir = hingeAtP1 ? 1 : -1;
      const sLo = Math.min(0, dir * pw), sHi = Math.max(0, dir * pw);
      const st = 0.10;
      const mk = (uLo, uHi, yLo, yHi, vLo, vHi, m, edge = mats.edgeDark) => {
        const mesh = isX
          ? makeBox(uLo, uHi, yLo, yHi, vLo, vHi, m, edge, false)
          : makeBox(vLo, vHi, yLo, yHi, uLo, uHi, m, edge, false);
        if (mesh) { mesh.userData = meta; pivot.add(mesh); }
      };
      mk(sLo, sLo + st, 0, sh, -0.06, 0.06, mats.windowFrame);
      mk(sHi - st, sHi, 0, sh, -0.06, 0.06, mats.windowFrame);
      mk(sLo, sHi, 0, st, -0.06, 0.06, mats.windowFrame);
      mk(sLo, sHi, sh - st, sh, -0.06, 0.06, mats.windowFrame);
      mk(sLo + st, sHi - st, st, sh - st, -0.02, 0.02, glassMat, null);
      wg.add(pivot);

      // Outward crank direction around +Y (opposite sign for X-wall vs Z-wall in right-handed Y-up)
      const openSign = isX
        ? (hingeAtP1 ? -1 : 1) * outSign
        : (hingeAtP1 ? 1 : -1) * outSign;
      sashes.push({ pivot, maxAngle: openSign * (Math.PI * 0.24) });
    }

    group.add(wg);
    controllers.push({
      id: win.id, floorId, data: win, group: wg, targetOpen: 0, currentOpen: 0,
      toggle() { this.targetOpen = this.targetOpen > 0.5 ? 0 : 1; return this.targetOpen; },
      setTarget(v) { this.targetOpen = Math.max(0, Math.min(1, v)); },
      update(dt) {
        this.currentOpen += (this.targetOpen - this.currentOpen) * Math.min(1, dt * 6);
        for (const s of sashes) s.pivot.rotation.y = s.maxAngle * this.currentOpen;
      },
    });
  }
  return { windowsGroup: group, controllers };
}

// =============================================================================
// 5. STAIRS & RAILINGS (METAL PICKET + 42" GLASS ROOF BALCONY GUARDRAILS)
// =============================================================================
export function buildStairs(stairsData, mats) {
  const group = new THREE.Group();
  for (const st of stairsData || []) {
    const sg = new THREE.Group();
    const riserH = (st.yEnd - st.yStart) / st.risers;
    const treadCount = st.risers - 1;
    const meta = {
      inspectType: 'stair', title: st.name, unit: st.unit,
      detail: `${st.risers} risers @ ${(riserH * 12).toFixed(2)}" × ${(st.treadRun * 12).toFixed(1)}" run`,
    };
    for (let i = 0; i < treadCount; i++) {
      const zFront = st.zStart + st.direction * i * st.treadRun;
      const zBack = zFront + st.direction * st.treadRun;
      const zMin = Math.min(zFront, zBack), zMax = Math.max(zFront, zBack);
      const yTop = st.yStart + (i + 1) * riserH, yBase = st.yStart + i * riserH;
      const riser = makeBox(st.x1, st.x2, Math.max(st.yStart, yBase - 0.55), yTop - 0.08, zMin, zMax, mats.stairRiser, mats.edgeLight, true);
      if (riser) { riser.userData = meta; sg.add(riser); }
      const tread = makeBox(st.x1, st.x2, yTop - 0.08, yTop, st.direction < 0 ? zMin : zMin - 0.08, st.direction < 0 ? zMax + 0.08 : zMax, mats.woodOak, mats.edgeDark, true);
      if (tread) { tread.userData = meta; sg.add(tread); }
    }
    const railX = st.railSide === 'left' ? st.x1 + 0.12 : st.x2 - 0.12;
    const openSteps = st.fullRail ? treadCount : 6;
    const pStart = new THREE.Vector3(railX, st.yStart + 3.0, st.zStart);
    const pEnd = new THREE.Vector3(railX, st.yStart + openSteps * riserH + 3.0, st.zStart + st.direction * openSteps * st.treadRun);
    const railMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, pStart.distanceTo(pEnd)), mats.metalDark);
    railMesh.position.copy(pStart).add(pEnd).multiplyScalar(0.5);
    railMesh.lookAt(pEnd);
    sg.add(railMesh);
    for (let k = 0; k <= openSteps; k += 2) {
      const bz = st.zStart + st.direction * k * st.treadRun;
      const by0 = st.yStart + k * riserH;
      sg.add(makeBox(railX - 0.05, railX + 0.05, by0, by0 + 3.0, bz - 0.05, bz + 0.05, mats.metalDark, null, false));
    }
    group.add(sg);
  }
  return group;
}

export function buildRailings(railingsData, mats) {
  const railGroup = new THREE.Group();
  const deckRailGroup = new THREE.Group();

  for (const r of railingsData || []) {
    const target = r.isDeck ? deckRailGroup : railGroup;
    const pts = r.pts;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 0.05) continue;
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const ang = Math.atan2(-(z2 - z1), x2 - x1);

      const segG = new THREE.Group();
      segG.position.set(cx, r.y, cz);
      segG.rotation.y = ang;

      // Top cap rail + bottom rail
      segG.add(makeBox(-len / 2, len / 2, r.height - 0.14, r.height, -0.09, 0.09, mats.metalDark, null, true));
      segG.add(makeBox(-len / 2, len / 2, 0.08, 0.22, -0.07, 0.07, mats.metalDark, null, false));

      if (r.kind === 'glassGuard') {
        // Tempered architectural glass panel + vertical metal stanchions every ~5'
        segG.add(makeBox(-len / 2 + 0.08, len / 2 - 0.08, 0.20, r.height - 0.14, -0.03, 0.03, mats.balconyGlass, null, false));
        const nPosts = Math.max(2, Math.ceil(len / 5.0) + 1);
        for (let k = 0; k < nPosts; k++) {
          const px = -len / 2 + (len * k) / (nPosts - 1);
          segG.add(makeBox(px - 0.08, px + 0.08, 0, r.height, -0.09, 0.09, mats.metalDark, null, true));
        }
      } else {
        // Vertical metal pickets @ 6" O.C. + end posts
        const step = 0.55;
        for (let px = -len / 2; px <= len / 2 + 0.01; px += step) {
          const w = (Math.abs(px + len / 2) < 0.05 || Math.abs(px - len / 2) < 0.05) ? 0.14 : 0.045;
          segG.add(makeBox(px - w / 2, px + w / 2, 0, r.height, -w / 2, w / 2, mats.metalDark, null, false));
        }
      }
      target.add(segG);
    }
  }
  return { railGroup, deckRailGroup };
}

// =============================================================================
// 6. BUILT-INS (KITCHENS, BATHS, TUBS, FIREPLACES, WINDOW SEATS, APPLIANCES)
// =============================================================================
export function buildBuiltIns(items, mats) {
  const group = new THREE.Group();
  for (const b of items || []) {
    const meta = { inspectType: 'fixture', title: b.label, unit: b.unit, detail: b.kind };
    let mesh = null;

    if (b.kind === 'cabinetCounter') {
      const fg = new THREE.Group();
      const bMat = (b.baseMat && mats[b.baseMat]) || mats.cabinetWood;
      const tMat = (b.topMat && mats[b.topMat]) || mats.counterQuartz;
      const base = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height - 0.12, b.z1, b.z2, bMat, mats.edgeDark);
      const top = makeBox(b.x1 - 0.04, b.x2 + 0.04, b.y1 + b.height - 0.12, b.y1 + b.height, b.z1 - 0.04, b.z2 + 0.04, tMat, mats.edgeDark);
      [base, top].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      if (b.sink) {
        const sk = makeBox(b.sink.x1, b.sink.x2, b.y1 + b.height - 0.05, b.y1 + b.height + 0.02, b.sink.z1, b.sink.z2, mats.metalDark, mats.edgeDark, false);
        sk.userData = meta; fg.add(sk);
      }
      mesh = fg;
    } else if (b.kind === 'boxTrim') {
      const m = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, (b.material && mats[b.material]) || mats.walnutSalt, b.noEdge ? null : mats.edgeLight, b.shadow !== false);
      if (m) { m.userData = meta; mesh = m; }
    } else if (b.kind === 'trayCeiling') {
      const fg = new THREE.Group();
      const cMat = mats.ceilingVilla || mats.interior;
      const sMat = mats.oakSlat || mats.woodOak;
      // 4 perimeter drywall soffit bands around recessed wood-slat inlay
      const bands = [
        [b.x1, b.x2, b.z1, b.inZ1], [b.x1, b.x2, b.inZ2, b.z2],
        [b.x1, b.inX1, b.inZ1, b.inZ2], [b.inX2, b.x2, b.inZ1, b.inZ2],
      ];
      for (const [bx1, bx2, bz1, bz2] of bands) {
        const bm = makeBox(bx1, bx2, b.y1, b.y2, bz1, bz2, cMat, mats.edgeLight, false);
        if (bm) { bm.userData = meta; fg.add(bm); }
      }
      // Recessed warm oak acoustic slat ceiling panel
      const slat = makeBox(b.inX1, b.inX2, b.y2 - 0.10, b.y2, b.inZ1, b.inZ2, sMat, mats.edgeDark, false);
      if (slat) { slat.userData = meta; fg.add(slat); }
      mesh = fg;
    } else if (b.kind === 'livingArches') {
      const fg = new THREE.Group();
      const cabMat = mats.cabinetWood;
      const nicheMat = mats.interior;
      // Base cabinet + top counter + 3 open shelves inside recessed flanking niche
      const cab = makeBox(b.x1, b.x2, b.y1, b.y1 + 2.75, b.z1, b.z2, cabMat, mats.edgeDark);
      const back = makeBox(b.x2 - 0.12, b.x2, b.y1 + 2.75, b.y1 + 8.00, b.z1 + 0.25, b.z2 - 0.25, nicheMat, mats.edgeLight, false);
      if (cab) { cab.userData = meta; fg.add(cab); }
      if (back) { back.userData = meta; fg.add(back); }
      for (const sy of [3.95, 5.20, 6.45]) {
        const sh = makeBox(b.x1 + 0.12, b.x2 - 0.10, b.y1 + sy, b.y1 + sy + 0.12, b.z1 + 0.30, b.z2 - 0.30, cabMat, mats.edgeLight, false);
        if (sh) { sh.userData = meta; fg.add(sh); }
      }
      mesh = fg;
    } else if (b.kind === 'wetRoom') {
      const fg = new THREE.Group();
      const tMat = mats.travertine || mats.tileWarm;
      const bMat = mats.brassBrushed || mats.metalDark;
      // Continuous white quartz curb + frameless glass + brass top/side channels
      const curb = makeBox(b.x1, b.x2, b.y1, b.y1 + 0.333, b.z2 - 0.16, b.z2 + 0.16, mats.ceramicWhite, mats.edgeLight);
      const glass = makeBox(b.x1, b.x2, b.y1 + 0.333, b.y1 + 8.00, b.z2 - 0.04, b.z2 + 0.04, mats.showerGlass, null, false);
      const bRail = makeBox(b.x1, b.x2, b.y1 + 7.95, b.y1 + 8.05, b.z2 - 0.06, b.z2 + 0.06, bMat, null, false);
      // Travertine walls (West, Rear, East)
      const wW = makeBox(b.x1, b.x1 + 0.08, b.y1, b.y2, b.z1, b.z2, tMat, null, false);
      const wR = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z1 + 0.08, tMat, null, false);
      const wE = makeBox(b.x2 - 0.08, b.x2, b.y1, b.y2, b.z1, b.z2, tMat, null, false);
      // Built-in travertine shower bench on East wall
      const bench = makeBox(b.x2 - 1.50, b.x2 - 0.08, b.y1, b.y1 + 1.50, b.z1 + 0.08, b.z2 - 0.18, tMat, mats.edgeDark);
      // Freestanding matte white oval soaking tub on West end + brushed brass floor filler
      const tub = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.02, 1.90, 24), mats.tubWhite);
      tub.scale.set(1.0, 1.0, 1.55);
      tub.position.set(b.x1 + 1.45, b.y1 + 0.95, (b.z1 + b.z2) * 0.5);
      tub.castShadow = true; tub.receiveShadow = true;
      const filler = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.75, 10), bMat);
      filler.position.set(b.x1 + 0.55, b.y1 + 1.38, b.z2 - 0.55);
      [curb, glass, bRail, wW, wR, wE, bench, tub, filler].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'mudroomCubbies') {
      const fg = new THREE.Group();
      const wMat = mats.walnutSalt || mats.cabinetWood;
      // Twin 1'-3" tall lockers (front & rear ends) + center 4'-3" bench, open shoe shelf & upper cabinets
      const l1 = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z1 + 1.25, wMat, mats.edgeDark);
      const l2 = makeBox(b.x1, b.x2, b.y1, b.y2, b.z2 - 1.25, b.z2, wMat, mats.edgeDark);
      const back = makeBox(b.x2 - 0.08, b.x2, b.y1, b.y2, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeLight, false);
      const bench = makeBox(b.x1, b.x2, b.y1 + 1.35, b.y1 + 1.55, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeDark);
      const shoe = makeBox(b.x1 + 0.08, b.x2, b.y1 + 0.45, b.y1 + 0.55, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeLight, false);
      const upper = makeBox(b.x1, b.x2, b.y2 - 1.50, b.y2, b.z1 + 1.25, b.z2 - 1.25, wMat, mats.edgeDark);
      [l1, l2, back, bench, shoe, upper].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'windowSeat') {
      const fg = new THREE.Group();
      const base = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height - 0.15, b.z1, b.z2, mats.interior, mats.edgeLight);
      const cap = makeBox(b.x1, b.x2, b.y1 + b.height - 0.15, b.y1 + b.height, b.z1, b.z2, mats.woodOak, mats.edgeDark);
      [base, cap].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'appliance') {
      mesh = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.applianceSteel, mats.edgeDark);
      if (mesh) mesh.userData = meta;
    } else if (b.kind === 'bathtub') {
      const fg = new THREE.Group();
      const outer = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.tubWhite, mats.edgeDark);
      const basin = makeBox(b.x1 + 0.35, b.x2 - 0.35, b.y1 + b.height - 0.05, b.y1 + b.height + 0.02, b.z1 + 0.4, b.z2 - 0.4, mats.tileBath, mats.edgeLight, false);
      [outer, basin].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'fireplaceChase') {
      const fg = new THREE.Group();
      const chase = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, (b.bodyMat && mats[b.bodyMat]) || mats.interior, mats.edgeDark);
      chase.userData = meta; fg.add(chase);
      const fx = b.faceDir < 0 ? b.x1 - 0.04 : b.x2 + 0.04;
      const box = makeBox(fx - 0.06, fx + 0.06, b.y1 + 1.4, b.y1 + 2.8, b.z1 + 0.65, b.z2 - 0.65, mats.fireplaceBody, mats.edgeDark, false);
      const glow = makeBox(fx + b.faceDir * 0.04, fx + b.faceDir * 0.07, b.y1 + 1.55, b.y1 + 2.45, b.z1 + 0.85, b.z2 - 0.85, mats.fireplaceGlow, null, false);
      box.userData = meta; glow.userData = meta; fg.add(box, glow);
      mesh = fg;
    } else if (b.kind === 'shower') {
      const fg = new THREE.Group();
      const pan = makeBox(b.x1, b.x2, b.y1, b.y1 + 0.22, b.z1, b.z2, (b.panMat && mats[b.panMat]) || mats.ceramicWhite, mats.edgeLight, false);
      const glass = makeBox(b.x1, b.x2, b.y1 + 0.22, b.y1 + 7.0, b.glassZ - 0.04, b.glassZ + 0.04, mats.showerGlass, mats.edgeLight, false);
      pan.userData = meta; glass.userData = meta; fg.add(pan, glass);
      mesh = fg;
    } else if (b.kind === 'vanity') {
      const fg = new THREE.Group();
      const vMat = (b.baseMat && mats[b.baseMat]) || mats.cabinetWood;
      const tMat = (b.topMat && mats[b.topMat]) || mats.counterQuartz;
      const cab = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height - 0.1, b.z1, b.z2, vMat, mats.edgeDark);
      const top = makeBox(b.x1, b.x2, b.y1 + b.height - 0.1, b.y1 + b.height, b.z1, b.z2, tMat, mats.edgeDark);
      const cx = (b.x1 + b.x2) * 0.5, cz = (b.z1 + b.z2) * 0.5;
      const bowl = makeBox(cx - 0.45, cx + 0.45, b.y1 + b.height - 0.03, b.y1 + b.height + 0.03, cz - 0.55, cz + 0.55, mats.ceramicWhite, mats.edgeLight, false);
      [cab, top, bowl].forEach(m => { if (m) { m.userData = meta; fg.add(m); } });
      mesh = fg;
    } else if (b.kind === 'toilet') {
      const fg = new THREE.Group();
      fg.position.set(b.x, b.y1, b.z);
      fg.rotation.y = b.rotY || 0;
      const tank = makeBox(-0.90, -0.28, 1.15, 2.55, -0.68, 0.68, mats.ceramicWhite, mats.edgeLight);
      const base = makeBox(-0.80, 0.80, 0, 1.30, -0.55, 0.55, mats.ceramicWhite, mats.edgeLight);
      tank.userData = meta; base.userData = meta; fg.add(tank, base);
      mesh = fg;
    } else if (b.kind === 'mechanical') {
      mesh = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.mechanicalGrey, mats.edgeDark);
      if (mesh) mesh.userData = meta;
    } else if (b.kind === 'cylinder') {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(b.radius, b.radius, b.height, 20), mats.waterHeaterBlue);
      cyl.position.set(b.x, b.y1 + b.height * 0.5, b.z);
      cyl.castShadow = true; cyl.receiveShadow = true;
      addEdges(cyl, mats.edgeDark, 30);
      cyl.userData = meta;
      mesh = cyl;
    } else if (b.kind === 'acCondenser') {
      const fg = new THREE.Group();
      const box = makeBox(b.x1, b.x2, b.y1, b.y1 + b.height, b.z1, b.z2, mats.acUnit, mats.edgeDark);
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 20), mats.metalDark);
      fan.position.set((b.x1 + b.x2) * 0.5, b.y1 + b.height + 0.04, (b.z1 + b.z2) * 0.5);
      box.userData = meta; fan.userData = meta; fg.add(box, fan);
      mesh = fg;
    } else if (b.kind === 'deckPost') {
      const fg = new THREE.Group();
      const hs = b.size * 0.5;
      const post = makeBox(b.x - hs, b.x + hs, b.y1, b.y2, b.z - hs, b.z + hs, mats.woodPT, mats.edgeDark, true);
      if (post) { post.userData = meta; fg.add(post); }
      // 18" dia concrete pier footing top collar (Sheet A2/A3)
      if (b.pierTopY !== undefined) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.55, 16), mats.concreteLight);
        pier.position.set(b.x, b.pierTopY - 0.25, b.z);
        pier.receiveShadow = true;
        pier.userData = meta;
        fg.add(pier);
      }
      mesh = fg;
    } else if (b.kind === 'deckGirder') {
      const dx = b.p2[0] - b.p1[0], dz = b.p2[1] - b.p1[1];
      const len = Math.hypot(dx, dz);
      const h = b.y2 - b.y1;
      const gMesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, b.width || 0.42), mats.woodPT);
      gMesh.position.set((b.p1[0] + b.p2[0]) * 0.5, (b.y1 + b.y2) * 0.5, (b.p1[1] + b.p2[1]) * 0.5);
      gMesh.rotation.y = Math.atan2(-dz, dx);
      gMesh.castShadow = true; gMesh.receiveShadow = true;
      addEdges(gMesh, mats.edgeDark);
      gMesh.userData = meta;
      mesh = gMesh;
    } else if (b.kind === 'deckDivider') {
      const fg = new THREE.Group();
      const body = makeBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, mats.stuccoWall, mats.edgeDark, true);
      const pad = b.capPad || 0.08;
      const cap = makeBox(b.x1 - pad, b.x2 + pad, b.y2, b.capY2 || (b.y2 + 0.14), b.z1 - pad, b.z2 + pad, mats.metalAccent, mats.edgeDark, true);
      if (body) { body.userData = meta; fg.add(body); }
      if (cap) { cap.userData = meta; fg.add(cap); }
      mesh = fg;
    }
    if (mesh) group.add(mesh);
  }
  return group;
}

// =============================================================================
// 7. ARCHITECTURAL MANSARD-HIP SHINGLE ROOF & BULKHEAD CAP (SHEET A5 + A1)
// =============================================================================
export function buildRoof(roofSpec, mats) {
  const g = new THREE.Group();
  g.name = 'RoofAssembly';
  const r = roofSpec;
  const eb = r.eaveBounds;
  const ac = r.atticCore;
  const bk = r.bulkheadCore;
  const po = r.patioOverhang;
  const yE = r.eaveY;                      // 29.65'
  const yEDrop = r.eaveDropY ?? 29.05;     // 29.05' (rafter-tail / gutter drip tip)
  const yRearTop = r.rearHipTopY ?? 36.15; // 36.15' (lower rear hip ridge behind bulkhead)
  const yS = r.capSoffitY ?? 38.667;       // 38.667' (upper fascia bottom & patio overhang soffit)
  const yT = r.capEaveY ?? 39.65;          // 39.65' (upper fascia top / mansard top)
  const yP = r.peakY ?? 40.25;             // 40.25' (longitudinal center ridge along X=17.333)
  const xR = r.ridgeX ?? 17.333;
  const meta = { inspectType: 'roof', title: 'Mansard-Hip Roof & Front Rooftop Patio Overhang', detail: '30-yr fiberglass shingles, 6\'-0" covered front patio overhang w/ 3 posts, longitudinal 40\'-7" peak' };

  const addPlane = (p0, p1, p2, p3, mat) => {
    const m = makeQuadPlane(p0, p1, p2, p3, mat, mats.edgeDark);
    m.userData = meta;
    g.add(m);
  };
  const addTri = (p0, p1, p2, mat) => {
    const m = makeTriPlane(p0, p1, p2, mat, mats.edgeDark);
    m.userData = meta;
    g.add(m);
  };

  // 1. Left & Right Side Mansard Slopes (Dead-vertical front at Z=-15.507, rear at Z=-35.007, extending to drip tip!)
  addPlane([eb.xMinDrip, yEDrop, eb.zFront], [eb.xMinDrip, yEDrop, ac.zMid], [ac.xMin, yT, ac.zMid], [ac.xMin, yT, ac.zFront], mats.roofShingle);
  addPlane([eb.xMaxDrip, yEDrop, ac.zMid], [eb.xMaxDrip, yEDrop, eb.zFront], [ac.xMax, yT, ac.zFront], [ac.xMax, yT, ac.zMid], mats.roofShingle);

  // 2. Lower Rear 45° Hip Shingle Roof (True coplanar hip planes — no flat shelf under AR 21 powder windows!)
  // Center rear slope behind stair bulkhead (eave Z=-56.00 -> bulkhead Z=-42.087 at Y=36.15')
  addPlane([eb.xMin, yE, eb.zRear], [eb.xMax, yE, eb.zRear], [25.920, yRearTop, -42.087], [9.087, yRearTop, -42.087], mats.roofShingle);
  // Left & Right rear side-hips (single mathematically coplanar quads sloping smoothly down to side eaves!)
  addPlane([eb.xMin, yE, ac.zMid], [eb.xMin, yE, eb.zRear], [9.087, yRearTop, -42.087], [9.087, yRearTop, ac.zMid], mats.roofShingle);
  addPlane([eb.xMax, yE, eb.zRear], [eb.xMax, yE, ac.zMid], [25.920, yRearTop, ac.zMid], [25.920, yRearTop, -42.087], mats.roofShingle);

  // 3. Front & Rear Mansard Gable Cheek Returns (double-sided Hardie triangles closing mansard ends cleanly)
  const cheekMat = mats.exteriorHardie.clone();
  cheekMat.side = THREE.DoubleSide;
  // Front balcony cheeks at Z=-15.507
  addTri([eb.xMinDrip, yEDrop, eb.zFront], [ac.xMin, yEDrop, eb.zFront], [ac.xMin, yT, ac.zFront], cheekMat);
  addTri([ac.xMax, yEDrop, eb.zFront], [eb.xMaxDrip, yEDrop, eb.zFront], [ac.xMax, yT, ac.zFront], cheekMat);
  // Rear mansard cheeks at Z=-35.007 (closing step from sloped rear hip up to mansard top yT)
  addTri([eb.xMin, yE, ac.zMid], [ac.xMin, 33.10, ac.zMid], [ac.xMin, yT, ac.zMid], cheekMat);
  addTri([eb.xMax, yE, ac.zMid], [ac.xMax, yT, ac.zMid], [ac.xMax, 32.82, ac.zMid], cheekMat);

  // 4. Continuous Longitudinal-Ridge Upper Membrane Cap (Ridge along X=17.333 at Y=40.25' from Z=-9.507..-42.60!)
  const capFrontZ = po ? po.zFront : ac.zFront;
  // Main Attic + Front Rooftop Patio Overhang Left & Right Cap Slopes
  addPlane([ac.xMin, yT, capFrontZ], [xR, yP, capFrontZ], [xR, yP, ac.zMid], [ac.xMin, yT, ac.zMid], mats.roofMembrane);
  addPlane([xR, yP, capFrontZ], [ac.xMax, yT, capFrontZ], [ac.xMax, yT, ac.zMid], [xR, yP, ac.zMid], mats.roofMembrane);
  // Rear Stair Bulkhead Cap (continues same longitudinal ridge plane Y=40.25' cleanly to Z=-42.60!)
  const yBkEave = yP - ((xR - bk.xMin) / (xR - ac.xMin)) * (yP - yT);
  addPlane([bk.xMin, yBkEave, ac.zMid], [xR, yP, ac.zMid], [xR, yP, bk.zRear], [bk.xMin, yBkEave, bk.zRear], mats.roofMembrane);
  addPlane([xR, yP, ac.zMid], [bk.xMax, yBkEave, ac.zMid], [bk.xMax, yBkEave, bk.zRear], [xR, yP, bk.zRear], mats.roofMembrane);

  // Front & Rear Gable/Rake End-Cap Triangles closing the longitudinal ridge cap cleanly
  const capEndMat = mats.metalAccent.clone();
  capEndMat.side = THREE.DoubleSide;
  addTri([ac.xMin, yT, capFrontZ], [ac.xMax, yT, capFrontZ], [xR, yP, capFrontZ], capEndMat);
  addTri([bk.xMax, yBkEave, bk.zRear], [bk.xMin, yBkEave, bk.zRear], [xR, yP, bk.zRear], capEndMat);
  // Rear attic wing end-caps at Z=-35.007 flanking the bulkhead
  addPlane([ac.xMin, yS, ac.zMid], [bk.xMin, yS, ac.zMid], [bk.xMin, yBkEave, ac.zMid], [ac.xMin, yT, ac.zMid], capEndMat);
  addPlane([bk.xMax, yS, ac.zMid], [ac.xMax, yS, ac.zMid], [ac.xMax, yT, ac.zMid], [bk.xMax, yBkEave, ac.zMid], capEndMat);

  // 5. Front Rooftop Patio Overhang Soffit, Fascia Band (Y=38.67..39.65) & 3 Support Columns (Sheet A1 & A5!)
  if (po) {
    // Underside patio overhang ceiling soffit (flush with CLG. Y=38.67')
    const pSoffit = makeBox(po.xMin, po.xMax, yS, yS + 0.14, po.zBack, po.zFront, mats.interior, mats.edgeDark, true);
    if (pSoffit) { pSoffit.userData = meta; g.add(pSoffit); }
    // Front & side overhang perimeter fascia (Y=38.67..39.65, 0.98' tall covering 2×12 framing)
    g.add(makeBox(po.xMin - 0.08, po.xMax + 0.08, yS, yT, po.zFront - 0.14, po.zFront + 0.08, mats.metalAccent, mats.edgeDark));
    g.add(makeBox(po.xMin - 0.08, po.xMin + 0.14, yS, yT, po.zBack, po.zFront, mats.metalAccent, mats.edgeDark));
    g.add(makeBox(po.xMax - 0.14, po.xMax + 0.08, yS, yT, po.zBack, po.zFront, mats.metalAccent, mats.edgeDark));
    // 3 Wrapped 6"×6" Support Columns at Z=-10.507..-10.007 (Unit A Left, Center on Privacy Wall, Unit B Right)
    for (const p of po.posts || []) {
      const col = makeBox(p.x1, p.x2, p.y1, p.y2, p.z1, p.z2, mats.exteriorHardie, mats.edgeDark, true);
      if (col) {
        col.userData = { inspectType: 'roof', title: 'Rooftop Patio Overhang Column (6"×6")', detail: 'Supports 6\'-0" covered front roof balcony overhang (Sheet A1 & A5)' };
        g.add(col);
      }
    }
  }

  // 6. Dark Charcoal Perimeter Fascia, Upper Attic/Bulkhead Cornice & Vented Soffits
  const fh = 0.65;
  // Lower eave perimeter fascia & gutters
  g.add(makeBox(eb.xMin - 0.08, eb.xMin + 0.18, yE - fh, yE + 0.08, eb.zRear, eb.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(eb.xMax - 0.18, eb.xMax + 0.08, yE - fh, yE + 0.08, eb.zRear, eb.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(eb.xMin - 0.08, eb.xMax + 0.08, yE - fh, yE + 0.08, eb.zRear - 0.08, eb.zRear + 0.18, mats.metalAccent, mats.edgeDark));
  // Upper attic & bulkhead fascia band (Y=38.67..39.65 / yBkEave)
  g.add(makeBox(ac.xMin - 0.08, ac.xMin + 0.14, yS, yT, ac.zMid, ac.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(ac.xMax - 0.14, ac.xMax + 0.08, yS, yT, ac.zMid, ac.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(bk.xMin - 0.08, bk.xMin + 0.14, yS, yBkEave, bk.zRear, ac.zMid, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(bk.xMax - 0.14, bk.xMax + 0.08, yS, yBkEave, bk.zRear, ac.zMid, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(bk.xMin - 0.08, bk.xMax + 0.08, yS, yBkEave, bk.zRear - 0.10, bk.zRear + 0.12, mats.metalAccent, mats.edgeDark));
  // Underside vented soffits closing the 1'-0" lower eave overhangs cleanly
  g.add(makeBox(eb.xMin, -2.0, yE - fh, yE - fh + 0.15, eb.zRear, eb.zFront, mats.interior, null, false));
  g.add(makeBox(36.0, eb.xMax, yE - fh, yE - fh + 0.15, eb.zRear, eb.zFront, mats.interior, null, false));
  g.add(makeBox(eb.xMin, eb.xMax, yE - fh, yE - fh + 0.15, eb.zRear, -54.67, mats.interior, null, false));

  return g;
}

// =============================================================================
// 8. PIXEL-REGISTERED PDF VALIDATION OVERLAY SHADER
// =============================================================================
export function buildPdfOverlay(regConfig) {
  const isVertical = !!regConfig.planeAxis;
  // Lightweight 1x1 white placeholder until sheet is toggled visible (instant page load + file:// safe!)
  const placeholder = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  placeholder.needsUpdate = true;

  const uniforms = {
    uMap: { value: placeholder },
    uOpacity: { value: 0.92 },
    uTint: { value: new THREE.Color(0xd90077) },
    uPaperAlpha: { value: 0.0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform sampler2D uMap; uniform float uOpacity; uniform vec3 uTint; uniform float uPaperAlpha;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(uMap, vUv);
        float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        float ink = smoothstep(0.93, 0.45, lum);
        vec3 col = mix(vec3(1.0), uTint, ink);
        float alpha = mix(uPaperAlpha, 1.0, ink) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  let geo, mesh;
  if (isVertical) {
    const { uMin, uMax, yMin, yMax } = regConfig.bounds;
    geo = new THREE.PlaneGeometry(uMax - uMin, yMax - yMin);
    mesh = new THREE.Mesh(geo, mat);
    const uMid = (uMin + uMax) * 0.5;
    const yMid = (yMin + yMax) * 0.5;
    if (regConfig.facing === '+z') {
      mesh.rotation.y = 0;
      mesh.position.set(uMid, yMid, regConfig.defaultOffset);
    } else if (regConfig.facing === '-z') {
      mesh.rotation.y = Math.PI;
      mesh.position.set(uMid, yMid, regConfig.defaultOffset);
    } else if (regConfig.facing === '+x') {
      mesh.rotation.y = Math.PI / 2;
      mesh.position.set(regConfig.defaultOffset, yMid, uMid);
    } else {
      mesh.rotation.y = -Math.PI / 2;
      mesh.position.set(regConfig.defaultOffset, yMid, uMid);
    }
  } else {
    const { xMin, xMax, zMin, zMax } = regConfig.bounds;
    geo = new THREE.PlaneGeometry(xMax - xMin, zMax - zMin);
    geo.rotateX(-Math.PI / 2);
    mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((xMin + xMax) * 0.5, regConfig.defaultY, (zMin + zMax) * 0.5);
  }
  mesh.renderOrder = 50;
  mesh.visible = false;

  let loaded = false;
  const ensureLoaded = (onReady = null) => {
    if (loaded) { if (onReady) onReady(); return; }
    loaded = true;
    const inlineMap = typeof window !== 'undefined' ? window.__INLINE_OVERLAYS : null;
    const src = (inlineMap && inlineMap[regConfig.image]) || regConfig.image;
    const img = new Image();
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      uniforms.uMap.value = tex;
      if (onReady) onReady();
    };
    img.src = src;
  };

  return {
    mesh, uniforms, ensureLoaded, isVertical, regConfig,
    setOffset(val) {
      if (!isVertical) mesh.position.y = val;
      else if (regConfig.planeAxis === 'xy') mesh.position.z = val;
      else mesh.position.x = val;
    },
    setTheme(theme) {
      if (theme === 'magenta') { uniforms.uTint.value.setHex(0xd90077); uniforms.uPaperAlpha.value = 0.0; }
      else if (theme === 'cyan') { uniforms.uTint.value.setHex(0x0284c7); uniforms.uPaperAlpha.value = 0.0; }
      else { uniforms.uTint.value.setHex(0x0f172a); uniforms.uPaperAlpha.value = 0.52; }
    },
  };
}

// =============================================================================
// 9. UNIFIED FLOOR LEVEL BUILDER (WORKS FOR BASEMENT, 1ST, 2ND, AND ATTIC!)
// =============================================================================
export function buildFloorLevel(floorData, mats) {
  const root = new THREE.Group();
  root.name = `Level_${floorData.id}`;

  const slabsGroup = new THREE.Group();
  const decksGroup = new THREE.Group();
  for (const s of floorData.slabs || []) {
    const mat = mats[s.material] || mats.concrete;
    let m = null;
    if (s.slopedPolygon) {
      m = makeSlopedPolygonSlab(s.slopedPolygon, s.zFront, s.zRear, s.yFront, s.yRear, s.thickness, mat, mats.edgeLight);
    } else if (s.polygon) {
      m = makePolygonPrism(s.polygon, s.yTop - s.thickness, s.yTop, mat, mats.edgeLight, false);
    } else if (s.yFront !== undefined) {
      m = makeSlopedSlab(s.x1, s.x2, s.z1, s.z2, s.yRear, s.yFront, s.thickness, mat, mats.edgeLight);
    } else {
      m = makeBox(s.x1, s.x2, s.yTop - s.thickness, s.yTop, s.z1, s.z2, mat, mats.edgeLight, !!s.isDeck);
    }
    if (m) {
      m.userData = { inspectType: 'slab', title: s.label, unit: s.unit };
      (s.isDeck ? decksGroup : slabsGroup).add(m);
    }
  }
  root.add(slabsGroup, decksGroup);

  const extWallsGroup = new THREE.Group();
  const intWallsGroup = new THREE.Group();
  for (const w of floorData.walls || []) {
    const wg = buildWallWithOpenings(w, mats);
    const isExt = ['exteriorBrick', 'exteriorHardie', 'metalAccent', 'stuccoWall'].includes(w.kind);
    (isExt ? extWallsGroup : intWallsGroup).add(wg);
  }
  root.add(extWallsGroup, intWallsGroup);

  const { doorsGroup, swingArcsGroup, controllers: doorControllers } = buildDoors(floorData.doors, mats, floorData.id);
  root.add(doorsGroup, swingArcsGroup);

  const { windowsGroup, controllers: windowControllers } = buildWindows(floorData.windows, mats, floorData.id);
  root.add(windowsGroup);

  const stairsGroup = buildStairs(floorData.stairs, mats);
  root.add(stairsGroup);

  const { railGroup, deckRailGroup } = buildRailings(floorData.railings, mats);
  root.add(railGroup, deckRailGroup);

  const builtInsGroup = buildBuiltIns(floorData.builtIns, mats);
  root.add(builtInsGroup);

  const labelsGroup = new THREE.Group();
  for (const r of floorData.rooms || []) {
    const bg = r.unit === 'A' ? 'rgba(14,116,144,0.88)' : 'rgba(126,34,120,0.88)';
    const sp = makeTextSprite(`${r.name}\n${r.planDim}`, bg, '#ffffff', 20);
    sp.position.set(r.center[0], r.y + 4.4, r.center[1]);
    labelsGroup.add(sp);
  }
  root.add(labelsGroup);

  let roofGroup = null;
  if (floorData.roof) {
    roofGroup = buildRoof(floorData.roof, mats);
    root.add(roofGroup);
  }

  return {
    id: floorData.id,
    data: floorData,
    root,
    slabsGroup,
    decksGroup,
    extWallsGroup,
    intWallsGroup,
    doorsGroup,
    swingArcsGroup,
    windowsGroup,
    stairsGroup,
    railGroup,
    deckRailGroup,
    builtInsGroup,
    labelsGroup,
    roofGroup,
    doorControllers,
    windowControllers,
  };
}

// =============================================================================
// 10. TO-SCALE 2021/2022 PEARL WHITE TESLA MODEL Y (PRE-JUNIPER CAD MESH!)
// Real exterior CAD geometry (33,205 tris across 7 PBR material groups)
// scaled to exact factory dimensions: 15'-7" L (187.0") × 6'-8" W × 5'-4.9" H.
// Local origin: (0, 0, 0) at center of ground contact plane; nose faces -Z.
// =============================================================================
export function buildTeslaModelY(onReady = null) {
  const g = new THREE.Group();
  g.name = 'TeslaModelY2022';

  const meta = {
    inspectType: 'vehicle',
    title: '2021–2022 Tesla Model Y (Pre-Juniper CAD · Pearl White)',
    detail: '15\'-7" L (187.0") × 6\'-3.6" Body / 6\'-11.8" w/ Mirrors × 5\'-4" H · Real 33k-tri CAD Mesh',
  };

  const partMats = {
    paint: new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.18, metalness: 0.18, side: THREE.DoubleSide }),
    glass: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.45, side: THREE.DoubleSide }),
    trim:  new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: 0.65, metalness: 0.12, side: THREE.DoubleSide }),
    tire:  new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.92, metalness: 0.02, side: THREE.DoubleSide }),
    rim:   new THREE.MeshStandardMaterial({ color: 0x2b313b, roughness: 0.30, metalness: 0.65, side: THREE.DoubleSide }),
    drl:   new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2f1ff, emissiveIntensity: 0.85, roughness: 0.12, side: THREE.DoubleSide }),
    tail:  new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xb91c1c, emissiveIntensity: 0.75, roughness: 0.20, side: THREE.DoubleSide }),
  };

  const populateFromData = (data) => {
    while (g.children.length) g.remove(g.children[0]);
    const inv = 1 / (data.scaleFt || 1000);
    for (const [key, p] of Object.entries(data.parts || {})) {
      if (!p.v || !p.v.length || !p.i || !p.i.length) continue;
      const pos = new Float32Array(p.v.length);
      for (let k = 0; k < p.v.length; k++) pos[k] = p.v[k] * inv;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setIndex(p.i);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, partMats[key] || partMats.trim);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData = meta;
      g.add(m);
    }
    if (onReady) onReady();
  };

  const inlineMesh = typeof window !== 'undefined' ? window.__INLINE_TESLA_MODEL_Y : null;
  if (inlineMesh) {
    populateFromData(inlineMesh);
  } else {
    // Lightweight placeholder shadow-box while JSON streams over HTTP (<40ms)
    const ph = makeBox(-3.15, 3.15, 0.55, 5.20, -7.79, 7.79, partMats.paint, null, true);
    if (ph) { ph.userData = meta; g.add(ph); }
    fetch('./assets/models/tesla_model_y_2021.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) populateFromData(data); })
      .catch(() => {});
  }

  return g;
}
