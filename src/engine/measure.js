/**
 * Interactive 3D Tape Measure Tool
 * Click any two points in the 3D scene (walls, jambs, floor, PDF overlay) to inspect
 * exact architectural dimensions in feet-inches & decimal inches (<0.5" verification).
 */

import * as THREE from 'three';

export function formatFeetInches(ft) {
  const sign = ft < 0 ? '-' : '';
  const a = Math.abs(ft);
  let whole = Math.floor(a + 1e-6);
  let inches = (a - whole) * 12;
  if (inches >= 11.95) {
    whole += 1;
    inches = 0;
  }
  return `${sign}${whole}'-${inches.toFixed(1)}"`;
}

export class MeasureTool {
  constructor(scene, onUpdate) {
    this.scene = scene;
    this.onUpdate = onUpdate;
    this.active = false;
    this.points = [];
    this.group = new THREE.Group();
    this.group.name = 'MeasureTool';
    this.scene.add(this.group);

    this.pinGeo = new THREE.SphereGeometry(0.24, 16, 16);
    this.pinMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, depthTest: false });
    this.lineMat = new THREE.LineBasicMaterial({ color: 0xf43f5e, depthTest: false });
  }

  setActive(val) {
    this.active = val;
    if (!val) this.clear();
  }

  clear() {
    this.points = [];
    while (this.group.children.length) {
      const ch = this.group.children.pop();
      if (ch.geometry && ch.geometry !== this.pinGeo) ch.geometry.dispose();
    }
    this.onUpdate(null);
  }

  addPoint(vec3) {
    if (this.points.length >= 2) this.clear();
    const p = vec3.clone();
    this.points.push(p);

    const pin = new THREE.Mesh(this.pinGeo, this.pinMat);
    pin.position.copy(p);
    pin.renderOrder = 999;
    this.group.add(pin);

    if (this.points.length === 1) {
      this.onUpdate({ stage: 'p1', p1: p });
    } else if (this.points.length === 2) {
      const [a, b] = this.points;
      const lineGeo = new THREE.BufferGeometry().setFromPoints([a, b]);
      const line = new THREE.Line(lineGeo, this.lineMat);
      line.renderOrder = 998;
      this.group.add(line);

      const dx = Math.abs(b.x - a.x);
      const dy = Math.abs(b.y - a.y);
      const dz = Math.abs(b.z - a.z);
      const dist3d = a.distanceTo(b);
      const distHoriz = Math.hypot(dx, dz);
      this.onUpdate({
        stage: 'done',
        p1: a, p2: b,
        dx, dy, dz, dist3d, distHoriz,
        text3d: `${formatFeetInches(dist3d)} (${(dist3d * 12).toFixed(2)}")`,
        textHoriz: `${formatFeetInches(distHoriz)}`,
      });
    }
  }
}
