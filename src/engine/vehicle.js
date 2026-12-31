/**
 * To-Scale 2021/2022 Pearl White Tesla Model Y (Pre-Juniper CAD Mesh)
 * 33,205 exterior triangles across 7 PBR material groups scaled to exact factory
 * dimensions: 15'-7" L (187.0") × 6'-8" W × 5'-4.9" H. Origin at ground center, nose -Z.
 */

import * as THREE from 'three';
import { makeBox } from './builder.js';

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
    const ph = makeBox(-3.15, 3.15, 0.55, 5.20, -7.79, 7.79, partMats.paint, null, true);
    if (ph) { ph.userData = meta; g.add(ph); }
    fetch('./assets/models/tesla_model_y_2021.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) populateFromData(data); })
      .catch(() => {});
  }

  return g;
}
