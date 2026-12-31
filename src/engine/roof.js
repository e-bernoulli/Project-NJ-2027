/**
 * Architectural Mansard-Hip Shingle Roof, Upper Cap & Front Rooftop Patio Overhang (Sheet A5 + A1)
 */

import * as THREE from 'three';
import { makeBox, makeTriPlane, makeQuadPlane } from './builder.js';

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
  addPlane([eb.xMin, yE, eb.zRear], [eb.xMax, yE, eb.zRear], [25.920, yRearTop, -42.087], [9.087, yRearTop, -42.087], mats.roofShingle);
  addPlane([eb.xMin, yE, ac.zMid], [eb.xMin, yE, eb.zRear], [9.087, yRearTop, -42.087], [9.087, yRearTop, ac.zMid], mats.roofShingle);
  addPlane([eb.xMax, yE, eb.zRear], [eb.xMax, yE, ac.zMid], [25.920, yRearTop, ac.zMid], [25.920, yRearTop, -42.087], mats.roofShingle);

  // 3. Front & Rear Mansard Gable Cheek Returns (double-sided Hardie triangles closing mansard ends cleanly)
  const cheekMat = mats.exteriorHardie.clone();
  cheekMat.side = THREE.DoubleSide;
  addTri([eb.xMinDrip, yEDrop, eb.zFront], [ac.xMin, yEDrop, eb.zFront], [ac.xMin, yT, ac.zFront], cheekMat);
  addTri([ac.xMax, yEDrop, eb.zFront], [eb.xMaxDrip, yEDrop, eb.zFront], [ac.xMax, yT, ac.zFront], cheekMat);
  addTri([eb.xMin, yE, ac.zMid], [ac.xMin, 33.10, ac.zMid], [ac.xMin, yT, ac.zMid], cheekMat);
  addTri([eb.xMax, yE, ac.zMid], [ac.xMax, yT, ac.zMid], [ac.xMax, 32.82, ac.zMid], cheekMat);

  // 4. Continuous Longitudinal-Ridge Upper Membrane Cap (Ridge along X=17.333 at Y=40.25' from Z=-9.507..-42.60!)
  const capFrontZ = po ? po.zFront : ac.zFront;
  addPlane([ac.xMin, yT, capFrontZ], [xR, yP, capFrontZ], [xR, yP, ac.zMid], [ac.xMin, yT, ac.zMid], mats.roofMembrane);
  addPlane([xR, yP, capFrontZ], [ac.xMax, yT, capFrontZ], [ac.xMax, yT, ac.zMid], [xR, yP, ac.zMid], mats.roofMembrane);
  const yBkEave = yP - ((xR - bk.xMin) / (xR - ac.xMin)) * (yP - yT);
  addPlane([bk.xMin, yBkEave, ac.zMid], [xR, yP, ac.zMid], [xR, yP, bk.zRear], [bk.xMin, yBkEave, bk.zRear], mats.roofMembrane);
  addPlane([xR, yP, ac.zMid], [bk.xMax, yBkEave, ac.zMid], [bk.xMax, yBkEave, bk.zRear], [xR, yP, bk.zRear], mats.roofMembrane);

  // Front & Rear Gable/Rake End-Cap Triangles closing the longitudinal ridge cap cleanly
  const capEndMat = mats.metalAccent.clone();
  capEndMat.side = THREE.DoubleSide;
  addTri([ac.xMin, yT, capFrontZ], [ac.xMax, yT, capFrontZ], [xR, yP, capFrontZ], capEndMat);
  addTri([bk.xMax, yBkEave, bk.zRear], [bk.xMin, yBkEave, bk.zRear], [xR, yP, bk.zRear], capEndMat);
  addPlane([ac.xMin, yS, ac.zMid], [bk.xMin, yS, ac.zMid], [bk.xMin, yBkEave, ac.zMid], [ac.xMin, yT, ac.zMid], capEndMat);
  addPlane([bk.xMax, yS, ac.zMid], [ac.xMax, yS, ac.zMid], [ac.xMax, yT, ac.zMid], [bk.xMax, yBkEave, ac.zMid], capEndMat);

  // 5. Front Rooftop Patio Overhang Soffit, Fascia Band (Y=38.67..39.65) & 3 Support Columns (Sheet A1 & A5!)
  if (po) {
    const pSoffit = makeBox(po.xMin, po.xMax, yS, yS + 0.14, po.zBack, po.zFront, mats.interior, mats.edgeDark, true);
    if (pSoffit) { pSoffit.userData = meta; g.add(pSoffit); }
    g.add(makeBox(po.xMin - 0.08, po.xMax + 0.08, yS, yT, po.zFront - 0.14, po.zFront + 0.08, mats.metalAccent, mats.edgeDark));
    g.add(makeBox(po.xMin - 0.08, po.xMin + 0.14, yS, yT, po.zBack, po.zFront, mats.metalAccent, mats.edgeDark));
    g.add(makeBox(po.xMax - 0.14, po.xMax + 0.08, yS, yT, po.zBack, po.zFront, mats.metalAccent, mats.edgeDark));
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
  g.add(makeBox(eb.xMin - 0.08, eb.xMin + 0.18, yE - fh, yE + 0.08, eb.zRear, eb.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(eb.xMax - 0.18, eb.xMax + 0.08, yE - fh, yE + 0.08, eb.zRear, eb.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(eb.xMin - 0.08, eb.xMax + 0.08, yE - fh, yE + 0.08, eb.zRear - 0.08, eb.zRear + 0.18, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(ac.xMin - 0.08, ac.xMin + 0.14, yS, yT, ac.zMid, ac.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(ac.xMax - 0.14, ac.xMax + 0.08, yS, yT, ac.zMid, ac.zFront, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(bk.xMin - 0.08, bk.xMin + 0.14, yS, yBkEave, bk.zRear, ac.zMid, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(bk.xMax - 0.14, bk.xMax + 0.08, yS, yBkEave, bk.zRear, ac.zMid, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(bk.xMin - 0.08, bk.xMax + 0.08, yS, yBkEave, bk.zRear - 0.10, bk.zRear + 0.12, mats.metalAccent, mats.edgeDark));
  g.add(makeBox(eb.xMin, -2.0, yE - fh, yE - fh + 0.15, eb.zRear, eb.zFront, mats.interior, null, false));
  g.add(makeBox(36.0, eb.xMax, yE - fh, yE - fh + 0.15, eb.zRear, eb.zFront, mats.interior, null, false));
  g.add(makeBox(eb.xMin, eb.xMax, yE - fh, yE - fh + 0.15, eb.zRear, -54.67, mats.interior, null, false));

  return g;
}
