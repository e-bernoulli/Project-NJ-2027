/**
 * Parametric 3D Neighborhood Context Builders (Phase 1)
 * Solid watertight polygon/box neighbor buildings with roof types, depth-prepass opacity shells
 * (zero internal face bleed-through while keeping 100% solid shadows), instanced 6'-0" fences,
 * exterior porch/entry stairs, calibrated trees (>= 1'-0"), and Phase-2 visual details.
 */

import * as THREE from 'three';

const DEPTH_PREPASS_MAT = new THREE.MeshBasicMaterial({
  colorWrite: false,
  depthWrite: true,
});

function addEdgeLines(mesh, edgeMat, thresholdAngle = 22) {
  if (!edgeMat) return null;
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const line = new THREE.LineSegments(edges, edgeMat);
  line.raycast = () => {};
  line.userData.isNeighborEdge = true;
  mesh.add(line);
  return line;
}

function attachDepthPrepass(parent, mesh) {
  const prepass = new THREE.Mesh(mesh.geometry, DEPTH_PREPASS_MAT);
  prepass.position.copy(mesh.position);
  prepass.rotation.copy(mesh.rotation);
  prepass.scale.copy(mesh.scale);
  prepass.visible = false;
  prepass.castShadow = false;
  prepass.receiveShadow = false;
  prepass.renderOrder = -1;
  prepass.raycast = () => {};
  prepass.userData.isDepthPrepass = true;
  parent.add(prepass);
  return prepass;
}

function polygonBoundsXZ(pts) {
  let x1 = Infinity, x2 = -Infinity, z1 = Infinity, z2 = -Infinity;
  for (const [x, z] of pts) {
    if (x < x1) x1 = x;
    if (x > x2) x2 = x;
    if (z < z1) z1 = z;
    if (z > z2) z2 = z;
  }
  return { x1, x2, z1, z2 };
}

function makeSolidPolygonPrism(ptsXZ, y1, y2, mat, edgeMat = null) {
  const h = y2 - y1;
  if (h <= 1e-4 || !ptsXZ || ptsXZ.length < 3) return null;
  const shape = new THREE.Shape();
  shape.moveTo(ptsXZ[0][0], -ptsXZ[0][1]);
  for (let i = 1; i < ptsXZ.length; i++) shape.lineTo(ptsXZ[i][0], -ptsXZ[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y1;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.isNeighborShell = true;
  addEdgeLines(mesh, edgeMat);
  return mesh;
}

function makeSolidBox(x1, x2, y1, y2, z1, z2, mat, edgeMat = null) {
  const w = Math.abs(x2 - x1);
  const h = Math.abs(y2 - y1);
  const d = Math.abs(z2 - z1);
  if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null;
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.isNeighborShell = true;
  addEdgeLines(mesh, edgeMat);
  return mesh;
}

function makeGableGeo(w, d, h, alongZ = true) {
  const shape = new THREE.Shape();
  if (alongZ) {
    shape.moveTo(-w * 0.5, 0);
    shape.lineTo(w * 0.5, 0);
    shape.lineTo(0, h);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d * 0.5);
    return geo;
  }
  shape.moveTo(-d * 0.5, 0);
  shape.lineTo(d * 0.5, 0);
  shape.lineTo(0, h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
  geo.translate(0, 0, -w * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

function makeHipOrMansardGeo(w, d, h, isMansard = false) {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const positions = [];
  const pushTri = (a, b, c) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  const pushQuad = (a, b, c, dPt) => {
    pushTri(a, b, c);
    pushTri(a, c, dPt);
  };

  const b0 = [-hw, 0, -hd];
  const b1 = [hw, 0, -hd];
  const b2 = [hw, 0, hd];
  const b3 = [-hw, 0, hd];

  if (isMansard) {
    const insetX = Math.min(hw * 0.28, 3.0);
    const insetZ = Math.min(hd * 0.28, 3.0);
    const t0 = [-(hw - insetX), h, -(hd - insetZ)];
    const t1 = [hw - insetX, h, -(hd - insetZ)];
    const t2 = [hw - insetX, h, hd - insetZ];
    const t3 = [-(hw - insetX), h, hd - insetZ];
    pushQuad(b0, b3, t3, t0);
    pushQuad(b1, t1, t2, b2);
    pushQuad(b0, t0, t1, b1);
    pushQuad(b3, b2, t2, t3);
    pushQuad(t0, t3, t2, t1);
    pushQuad(b0, b1, b2, b3);
  } else if (d >= w) {
    const rHalf = Math.max(0.05, hd - hw);
    const r0 = [0, h, -rHalf];
    const r1 = [0, h, rHalf];
    pushQuad(b0, b3, r1, r0);
    pushQuad(b1, r0, r1, b2);
    pushTri(b0, r0, b1);
    pushTri(b3, b2, r1);
    pushQuad(b0, b1, b2, b3);
  } else {
    const rHalf = Math.max(0.05, hw - hd);
    const r0 = [-rHalf, h, 0];
    const r1 = [rHalf, h, 0];
    pushQuad(b0, r0, r1, b1);
    pushQuad(b3, b2, r1, r0);
    pushTri(b0, b3, r0);
    pushTri(b1, r1, b2);
    pushQuad(b0, b1, b2, b3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function makeShedGeo(w, d, h) {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const positions = [];
  const pushTri = (a, b, c) => positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  const pushQuad = (a, b, c, dPt) => { pushTri(a, b, c); pushTri(a, c, dPt); };

  const b0 = [-hw, 0, -hd];
  const b1 = [hw, 0, -hd];
  const b2 = [hw, 0, hd];
  const b3 = [-hw, 0, hd];
  const t0 = [-hw, h, -hd];
  const t1 = [hw, h, -hd];

  // Sloped top, vertical back, 2 triangular sides, flat bottom
  pushQuad(t0, b3, b2, t1);
  pushQuad(b0, t0, t1, b1);
  pushTri(b0, b3, t0);
  pushTri(b1, t1, b2);
  pushQuad(b0, b1, b2, b3);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildRoofMeshes(rb, peakY, roofType, roofMat, edgeMat, meta, targetGroup) {
  const w = Math.abs(rb.x2 - rb.x1);
  const d = Math.abs(rb.z2 - rb.z1);
  const h = peakY - rb.eaveY;
  const cx = (rb.x1 + rb.x2) * 0.5;
  const cz = (rb.z1 + rb.z2) * 0.5;
  const type = String(roofType || 'gable').toLowerCase();

  if (type === 'flat' || h <= 0.25) {
    const cap = makeSolidBox(rb.x1, rb.x2, rb.eaveY, rb.eaveY + 0.35, rb.z1, rb.z2, roofMat, edgeMat);
    if (cap) {
      cap.userData = { ...cap.userData, ...meta };
      targetGroup.add(cap);
      attachDepthPrepass(targetGroup, cap);
    }
    return;
  }

  let geo;
  if (type === 'hip') geo = makeHipOrMansardGeo(w, d, h, false);
  else if (type === 'mansard') geo = makeHipOrMansardGeo(w, d, h, true);
  else if (type === 'shed') geo = makeShedGeo(w, d, h);
  else geo = makeGableGeo(w, d, h, d >= w || type === 'gable' || type === 'gabled' || type === 'cross_gable');

  const rMesh = new THREE.Mesh(geo, roofMat);
  rMesh.position.set(cx, rb.eaveY, cz);
  rMesh.castShadow = true;
  rMesh.receiveShadow = true;
  rMesh.userData = { isNeighborShell: true, ...meta };
  addEdgeLines(rMesh, edgeMat);
  targetGroup.add(rMesh);
  attachDepthPrepass(targetGroup, rMesh);

  if (type === 'cross_gable') {
    const crossGeo = makeGableGeo(w * 0.92, d * 0.58, h * 0.92, false);
    const cMesh = new THREE.Mesh(crossGeo, roofMat);
    cMesh.position.set(cx, rb.eaveY, cz);
    cMesh.castShadow = true;
    cMesh.receiveShadow = true;
    cMesh.userData = { isNeighborShell: true, ...meta };
    addEdgeLines(cMesh, edgeMat);
    targetGroup.add(cMesh);
    attachDepthPrepass(targetGroup, cMesh);
  }
}

/**
 * Build a solid watertight neighboring building volume + roof + depth-prepass opacity shells.
 */
export function buildPolygonBuilding(nb, mats, options = {}) {
  const g = new THREE.Group();
  g.name = nb.id || nb.name || nb.address || 'NeighborBuilding';

  const wallMat = options.wallMat || mats.neighborMass;
  const roofMat = options.roofMat || mats.neighborRoof;
  const edgeMat = options.edgeMat || mats.edgeLight;
  const meta = {
    inspectType: 'neighbor',
    title: nb.name || nb.address || nb.id || 'Neighbor',
    detail: nb.note || nb.role || (nb.tier ? `Tier-${nb.tier} context` : ''),
  };

  const y1 = nb.y1 ?? nb.yGround ?? -1.0;
  const eaveY = nb.eaveY ?? nb.roofBounds?.eaveY ?? 22.0;

  if (nb.polygon && nb.polygon.length >= 3) {
    const pm = makeSolidPolygonPrism(nb.polygon, y1, eaveY, wallMat, edgeMat);
    if (pm) {
      pm.userData = { ...pm.userData, ...meta };
      g.add(pm);
      attachDepthPrepass(g, pm);
    }
  }

  for (const b of nb.boxes || []) {
    const bm = makeSolidBox(b.x1, b.x2, b.y1, b.y2, b.z1, b.z2, wallMat, edgeMat);
    if (bm) {
      bm.userData = { ...bm.userData, ...meta };
      g.add(bm);
      attachDepthPrepass(g, bm);
    }
  }

  const peakY = nb.roofPeakY ?? nb.ridgeY ?? eaveY;
  if (nb.roofBounds) {
    buildRoofMeshes(nb.roofBounds, peakY, nb.roofType, roofMat, edgeMat, meta, g);
  } else if (nb.polygon && nb.polygon.length >= 3 && (nb.roofType || peakY > eaveY + 0.1)) {
    const bounds = polygonBoundsXZ(nb.polygon);
    buildRoofMeshes({ ...bounds, eaveY }, peakY, nb.roofType || 'gable', roofMat, edgeMat, meta, g);
  }

  return g;
}

/**
 * Build a neighboring building exterior entrance/porch staircase.
 */
export function buildExteriorStair(st, mats) {
  const g = new THREE.Group();
  g.name = st.id || 'ExteriorStair';
  const steps = Math.max(1, Math.round(st.steps || 4));
  const totalH = st.yTop - st.yBottom;
  const stepH = totalH / steps;
  const widthFt = st.widthFt || 4.0;
  const depthFt = st.depthFt || 4.0;
  const run = depthFt / steps;
  const dir = String(st.dir || '+z').toLowerCase();
  const mat = mats.neighborConcrete || mats.concreteLight || mats.neighborMass;

  for (let i = 0; i < steps; i++) {
    const topY = st.yBottom + (i + 1) * stepH;
    let x1, x2, z1, z2;
    if (dir === '+z') {
      x1 = st.x - widthFt * 0.5; x2 = st.x + widthFt * 0.5;
      z1 = st.z - depthFt * 0.5 + i * run; z2 = st.z + depthFt * 0.5;
    } else if (dir === '-z') {
      x1 = st.x - widthFt * 0.5; x2 = st.x + widthFt * 0.5;
      z1 = st.z - depthFt * 0.5; z2 = st.z + depthFt * 0.5 - i * run;
    } else if (dir === '+x') {
      z1 = st.z - widthFt * 0.5; z2 = st.z + widthFt * 0.5;
      x1 = st.x - depthFt * 0.5 + i * run; x2 = st.x + depthFt * 0.5;
    } else {
      z1 = st.z - widthFt * 0.5; z2 = st.z + widthFt * 0.5;
      x1 = st.x - depthFt * 0.5; x2 = st.x + depthFt * 0.5 - i * run;
    }
    const m = makeSolidBox(x1, x2, st.yBottom, topY, z1, z2, mat, mats.edgeLight);
    if (m) {
      m.userData = { inspectType: 'site', title: st.id || 'Exterior Stair', detail: `${steps} risers` };
      g.add(m);
    }
  }
  return g;
}

/**
 * Build uniform 6'-0" height perimeter fences using THREE.InstancedMesh (posts + panels).
 */
export function buildFenceRuns(fences, mats) {
  const g = new THREE.Group();
  g.name = 'SurroundingFences';
  if (!fences || !fences.length) return g;

  const byStyle = {
    wood: { posts: [], panels: [], mat: mats.fenceWood || mats.poleWood },
    vinyl: { posts: [], panels: [], mat: mats.fenceVinyl || mats.neighborTrim },
  };

  for (const f of fences) {
    const pts = f.points || [];
    if (pts.length < 2) continue;
    const h = f.heightFt ?? 6.0;
    const yBase = f.yBase ?? 0.0;
    const key = String(f.style || 'wood').toLowerCase().includes('vinyl') ? 'vinyl' : 'wood';
    const bucket = byStyle[key];

    for (let i = 0; i < pts.length; i++) {
      const [px, pz] = pts[i];
      bucket.posts.push({ x: px, y: yBase + h * 0.5, z: pz, h });
      if (i < pts.length - 1) {
        const [nx, nz] = pts[i + 1];
        const dx = nx - px;
        const dz = nz - pz;
        const len = Math.hypot(dx, dz);
        if (len > 0.25) {
          bucket.panels.push({
            x: (px + nx) * 0.5,
            y: yBase + (h - 0.12) * 0.5,
            z: (pz + nz) * 0.5,
            len,
            h: h - 0.15,
            angle: Math.atan2(dx, dz),
          });
        }
      }
    }
  }

  const dummy = new THREE.Object3D();
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

  for (const key of Object.keys(byStyle)) {
    const { posts, panels, mat } = byStyle[key];
    if (posts.length) {
      const postIM = new THREE.InstancedMesh(unitBoxGeo, mat, posts.length);
      postIM.castShadow = true;
      postIM.receiveShadow = true;
      postIM.name = `FencePosts_${key}`;
      posts.forEach((p, idx) => {
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.32, p.h, 0.32);
        dummy.updateMatrix();
        postIM.setMatrixAt(idx, dummy.matrix);
      });
      postIM.instanceMatrix.needsUpdate = true;
      postIM.computeBoundingSphere();
      g.add(postIM);
    }
    if (panels.length) {
      const panelIM = new THREE.InstancedMesh(unitBoxGeo, mat, panels.length);
      panelIM.castShadow = true;
      panelIM.receiveShadow = true;
      panelIM.name = `FencePanels_${key}`;
      panels.forEach((pn, idx) => {
        dummy.position.set(pn.x, pn.y, pn.z);
        dummy.rotation.set(0, pn.angle, 0);
        dummy.scale.set(0.12, pn.h, pn.len);
        dummy.updateMatrix();
        panelIM.setMatrixAt(idx, dummy.matrix);
      });
      panelIM.instanceMatrix.needsUpdate = true;
      panelIM.computeBoundingSphere();
      g.add(panelIM);
    }
  }

  return g;
}

/**
 * Build a calibrated tree strictly skipping any specimen with heightFt < 1.0.
 */
export function buildCalibratedTree(t, mats) {
  if (!t) return null;
  const crownR = t.crownR ?? 4.0;
  const trunkH = t.trunkH ?? Math.max(0.5, (t.heightFt ?? 12.0) - crownR * 1.4);
  const heightFt = t.heightFt ?? (trunkH + crownR * 1.8);
  if (heightFt < 1.0) return null;

  const tg = new THREE.Group();
  tg.name = t.id || 'CalibratedTree';

  const trunkRTop = Math.min(0.55, Math.max(0.12, crownR * 0.08));
  const trunkRBot = Math.min(0.85, Math.max(0.18, crownR * 0.13));
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkRTop, trunkRBot, Math.max(0.3, trunkH), 8),
    mats.treeBark
  );
  trunk.position.set(t.x, t.y + Math.max(0.3, trunkH) * 0.5, t.z);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tg.add(trunk);

  const folMat = t.style === 'maple' ? mats.foliageLight : mats.foliageDark;
  const lobes = [
    [0, trunkH + crownR * 0.55, 0, crownR * 0.85],
    [crownR * 0.42, trunkH + crownR * 0.25, crownR * 0.22, crownR * 0.65],
    [-crownR * 0.40, trunkH + crownR * 0.30, -crownR * 0.25, crownR * 0.68],
    [0.1 * crownR, trunkH + crownR * 0.95, -0.1 * crownR, crownR * 0.62],
  ];
  for (const [ox, oy, oz, rad] of lobes) {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(Math.max(0.35, rad), 1), folMat);
    sp.position.set(t.x + ox, t.y + oy, t.z + oz);
    sp.castShadow = true;
    sp.receiveShadow = true;
    tg.add(sp);
  }
  return tg;
}

/**
 * Build Phase-2 visual delta details: fences (InstancedMesh), stairs, walkways, driveways,
 * bushes (heightFt >= 1.0), and utility poles.
 */
export function buildContextDetails(details, mats) {
  const fencesGroup = buildFenceRuns(details?.fences || [], mats);
  const detailsGroup = new THREE.Group();
  detailsGroup.name = 'NeighborhoodDetails';

  if (!details) return { fencesGroup, detailsGroup };

  for (const st of details.stairs || []) {
    detailsGroup.add(buildExteriorStair(st, mats));
  }

  for (const wk of details.walkways || []) {
    if (!wk.polygon || wk.polygon.length < 3) continue;
    const wm = makeSolidPolygonPrism(wk.polygon, (wk.yBase ?? 0) - 0.15, (wk.yBase ?? 0) + 0.05, mats.neighborConcrete || mats.sidewalk, mats.edgeLight);
    if (wm) {
      wm.castShadow = false;
      wm.userData = { inspectType: 'site', title: wk.id || 'Walkway', detail: wk.buildingId || '' };
      detailsGroup.add(wm);
    }
  }

  for (const drv of details.driveways || []) {
    if (!drv.polygon || drv.polygon.length < 3) continue;
    const yAvg = ((drv.yFront ?? 0) + (drv.yRear ?? 0)) * 0.5;
    const dm = makeSolidPolygonPrism(drv.polygon, yAvg - 0.2, yAvg + 0.04, mats.asphalt || mats.neighborConcrete, mats.edgeLight);
    if (dm) {
      dm.castShadow = false;
      dm.userData = { inspectType: 'site', title: drv.id || 'Driveway', detail: drv.buildingId || '' };
      detailsGroup.add(dm);
    }
  }

  for (const b of details.bushes || []) {
    if (!b || (b.heightFt ?? 0) < 1.0) continue;
    const r = b.r ?? Math.max(0.5, b.heightFt * 0.55);
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mats.foliageLight);
    const sy = Math.max(0.4, (b.heightFt / (r * 2)));
    sp.scale.set(1.0, sy, 1.0);
    sp.position.set(b.x, (b.y ?? 0) + b.heightFt * 0.5, b.z);
    sp.castShadow = true;
    sp.receiveShadow = true;
    detailsGroup.add(sp);
  }

  for (const p of details.poles || []) {
    const h = p.heightFt ?? 30.0;
    const yBase = p.yBase ?? 0.0;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, h, 8), mats.poleWood);
    pole.position.set(p.x, yBase + h * 0.5, p.z);
    pole.castShadow = true;
    pole.receiveShadow = true;
    detailsGroup.add(pole);
  }

  return { fencesGroup, detailsGroup };
}

/**
 * Set opacity for NEIGHBORING BUILDINGS ONLY while keeping cast shadows 100% solid.
 * - opacity >= 0.995: opaque, depthWrite=true, depth-prepass hidden.
 * - 0.005 < opacity < 0.995: transparent, depthWrite=false, depth-prepass visible (no self-blend).
 * - opacity <= 0.005: colorWrite=false, opacity=0.0, visible=true (invisible visually, solid shadow!).
 */
export function setNeighborOpacity(groups, opacity) {
  const v = Math.max(0, Math.min(1, Number(opacity)));
  const isOpaque = v >= 0.995;
  const isHidden = v <= 0.005;
  const touchedMats = new Set();

  for (const grp of groups || []) {
    if (!grp) continue;
    grp.traverse(obj => {
      if (obj.userData?.isDepthPrepass) {
        obj.visible = !isOpaque && !isHidden;
        return;
      }
      if (obj.userData?.isNeighborEdge) {
        obj.visible = !isHidden;
        return;
      }
      if (obj.isMesh && obj.userData?.isNeighborShell && obj.material) {
        obj.visible = true;
        obj.castShadow = true;
        obj.renderOrder = isOpaque ? 0 : 1;
        touchedMats.add(obj.material);
      }
    });
  }

  for (const mat of touchedMats) {
    const prevTransparent = mat.transparent;
    const prevColorWrite = mat.colorWrite;
    if (isOpaque) {
      mat.transparent = false;
      mat.depthWrite = true;
      mat.colorWrite = true;
      mat.opacity = 1.0;
    } else if (isHidden) {
      mat.transparent = true;
      mat.depthWrite = false;
      mat.colorWrite = false;
      mat.opacity = 0.0;
    } else {
      mat.transparent = true;
      mat.depthWrite = false;
      mat.colorWrite = true;
      mat.opacity = v;
    }
    if (mat.transparent !== prevTransparent || mat.colorWrite !== prevColorWrite) {
      mat.needsUpdate = true;
    }
  }
}
