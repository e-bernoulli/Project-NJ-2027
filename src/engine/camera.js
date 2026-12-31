/**
 * Smooth Architectural Camera Controller
 * Supports damped Orbit/Pan/Zoom, First-Person WASD Walkthrough,
 * and smooth animated transitions to architectural camera presets.
 */

import * as THREE from 'three';

export class CameraController {
  constructor(perspCamera, orthoCamera, domElement) {
    this.perspCamera = perspCamera;
    this.orthoCamera = orthoCamera;
    this.camera = perspCamera;
    this.isOrtho = false;
    this.dom = domElement;
    this.mode = 'orbit'; // 'orbit' | 'walk'

    // Orbit spherical state around target
    this.target = new THREE.Vector3(18.0, 3.0, -27.5);
    this.desiredTarget = this.target.clone();
    this.spherical = new THREE.Spherical(78, 1.02, 0.52); // radius, phi (polar), theta (azimuth)
    this.desiredSpherical = this.spherical.clone();

    // First-person walkthrough state
    this.walkPos = new THREE.Vector3(14.7, 5.8, 8.0);
    this.walkYaw = Math.PI;   // looking toward -Z (into house)
    this.walkPitch = -0.05;
    this.keys = new Set();

    // Pointer + Multi-Touch Pinch interaction (Safari, Chrome, MacBook trackpad & iPad)
    this.pointers = new Map();
    this.dragging = false;
    this.dragButton = 0;
    this.dragMoved = false;
    this.lastX = 0;
    this.lastY = 0;
    this.lastPinchDist = 0;
    this.lastPinchMid = { x: 0, y: 0 };
    this.animating = false;

    // Optional UI sync callbacks for walkthrough HUD & live key highlights
    this.onModeChange = null;
    this.onKeysChange = null;

    this._bindEvents();
    this.update(1.0);
  }

  _bindEvents() {
    this.dom.addEventListener('contextmenu', e => e.preventDefault());
    // Prevent Safari macOS/iOS native pinch-zoom on the page canvas
    this.dom.addEventListener('gesturestart', e => e.preventDefault());
    this.dom.addEventListener('gesturechange', e => e.preventDefault());

    this.dom.addEventListener('pointerdown', e => {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.dragging = true;
      this.dragButton = e.button;
      this.dragMoved = false;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.animating = false;
      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        this.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.lastPinchMid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      }
      try { this.dom.setPointerCapture(e.pointerId); } catch {}
    });

    this.dom.addEventListener('pointermove', e => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // 2-finger pinch-zoom + pan for touchscreens/iPad
      if (this.pointers.size === 2 && this.mode === 'orbit') {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const mid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
        if (this.lastPinchDist > 4 && dist > 4) {
          this.desiredSpherical.radius = Math.max(6, Math.min(260, this.desiredSpherical.radius * (this.lastPinchDist / dist)));
        }
        const mdx = mid.x - this.lastPinchMid.x;
        const mdy = mid.y - this.lastPinchMid.y;
        const panScale = this.desiredSpherical.radius * 0.0014;
        const right = new THREE.Vector3();
        const up = new THREE.Vector3();
        this.camera.matrix.extractBasis(right, up, new THREE.Vector3());
        this.desiredTarget.addScaledVector(right, -mdx * panScale);
        this.desiredTarget.addScaledVector(up, mdy * panScale);
        this.lastPinchDist = dist;
        this.lastPinchMid = mid;
        this.dragMoved = true;
        return;
      }

      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      if (Math.hypot(dx, dy) > 2) this.dragMoved = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;

      if (this.mode === 'walk') {
        this.walkYaw -= dx * 0.004;
        this.walkPitch = Math.max(-1.25, Math.min(1.25, this.walkPitch - dy * 0.004));
        return;
      }

      const isPan = this.dragButton === 2 || e.shiftKey || this.dragButton === 1;
      if (isPan) {
        const panScale = this.desiredSpherical.radius * 0.0014;
        const right = new THREE.Vector3();
        const up = new THREE.Vector3();
        this.camera.matrix.extractBasis(right, up, new THREE.Vector3());
        this.desiredTarget.addScaledVector(right, -dx * panScale);
        this.desiredTarget.addScaledVector(up, dy * panScale);
      } else {
        this.desiredSpherical.theta -= dx * 0.0065;
        this.desiredSpherical.phi = Math.max(0.04, Math.min(Math.PI * 0.50, this.desiredSpherical.phi - dy * 0.0065));
      }
    });

    const endPtr = e => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 1) {
        const rem = Array.from(this.pointers.values())[0];
        this.lastX = rem.x; this.lastY = rem.y;
      } else if (this.pointers.size === 0) {
        this.dragging = false;
      }
      try { this.dom.releasePointerCapture(e.pointerId); } catch {}
    };
    this.dom.addEventListener('pointerup', endPtr);
    this.dom.addEventListener('pointercancel', endPtr);

    this.dom.addEventListener('wheel', e => {
      e.preventDefault();
      this.animating = false;
      if (this.mode === 'walk') {
        const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.walkPitch, this.walkYaw, 0, 'YXZ'));
        this.walkPos.addScaledVector(dir, -e.deltaY * 0.02);
        return;
      }
      // Trackpad pinch sets ctrlKey=true in both Safari & Chrome
      const sens = e.ctrlKey ? 0.0065 : 0.0012;
      const factor = Math.exp(e.deltaY * sens);
      this.desiredSpherical.radius = Math.max(6, Math.min(260, this.desiredSpherical.radius * factor));
    }, { passive: false });

    window.addEventListener('keydown', e => {
      if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      this.keys.add(e.code);
      if (this.onKeysChange && this.mode === 'walk') this.onKeysChange(this.keys);
      if (e.code === 'Escape' && this.mode === 'walk') {
        this.setMode('orbit');
      }
    });
    window.addEventListener('keyup', e => {
      this.keys.delete(e.code);
      if (this.onKeysChange && this.mode === 'walk') this.onKeysChange(this.keys);
    });
  }

  setMode(mode, walkStart = null) {
    this.mode = mode;
    if (mode === 'walk') {
      if (walkStart) {
        this.walkPos.set(walkStart.pos[0], walkStart.pos[1], walkStart.pos[2]);
        this.walkYaw = walkStart.yaw ?? 0;
        this.walkPitch = walkStart.pitch ?? -0.05;
      } else {
        this.walkPos.copy(this.camera.position);
        this.walkPos.y = Math.max(5.5, Math.min(8.0, this.walkPos.y));
      }
    } else {
      // sync orbit target in front of walk camera
      const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.walkPitch, this.walkYaw, 0, 'YXZ'));
      this.desiredTarget.copy(this.walkPos).addScaledVector(dir, 14);
      const offset = this.walkPos.clone().sub(this.desiredTarget);
      this.desiredSpherical.setFromVector3(offset);
      this.spherical.copy(this.desiredSpherical);
      this.target.copy(this.desiredTarget);
    }
    if (this.onModeChange) this.onModeChange(this.mode);
  }

  setProjection(ortho) {
    this.isOrtho = !!ortho;
    this.camera = this.isOrtho ? this.orthoCamera : this.perspCamera;
    this.update(1.0);
  }

  flyTo(targetArr, radius, phi, theta, ortho = false) {
    this.mode = 'orbit';
    this.isOrtho = !!ortho;
    this.camera = this.isOrtho ? this.orthoCamera : this.perspCamera;
    this.desiredTarget.set(targetArr[0], targetArr[1], targetArr[2]);
    this.desiredSpherical.set(radius, phi, theta);
    this.animating = true;
  }

  setImmediate(targetArr, radius, phi, theta, ortho = false) {
    this.mode = 'orbit';
    this.isOrtho = !!ortho;
    this.camera = this.isOrtho ? this.orthoCamera : this.perspCamera;
    this.target.set(targetArr[0], targetArr[1], targetArr[2]);
    this.desiredTarget.copy(this.target);
    this.spherical.set(radius, phi, theta);
    this.desiredSpherical.copy(this.spherical);
    this.update(1.0);
  }

  update(dt = 0.016) {
    if (this.mode === 'walk') {
      this.isOrtho = false;
      this.camera = this.perspCamera;
      const speed = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) ? 24 : 11;
      const fwd = new THREE.Vector3(-Math.sin(this.walkYaw), 0, -Math.cos(this.walkYaw));
      const right = new THREE.Vector3(Math.cos(this.walkYaw), 0, -Math.sin(this.walkYaw));
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) this.walkPos.addScaledVector(fwd, speed * dt);
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) this.walkPos.addScaledVector(fwd, -speed * dt);
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) this.walkPos.addScaledVector(right, speed * dt);
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) this.walkPos.addScaledVector(right, -speed * dt);
      if (this.keys.has('KeyE')) this.walkPos.y += speed * 0.6 * dt;
      if (this.keys.has('KeyQ')) this.walkPos.y -= speed * 0.6 * dt;

      this.camera.position.copy(this.walkPos);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.walkPitch, this.walkYaw, 0, 'YXZ'));
      this.camera.quaternion.copy(q);
      return;
    }

    const alpha = Math.min(1, dt * 10);
    this.target.lerp(this.desiredTarget, alpha);
    this.spherical.radius += (this.desiredSpherical.radius - this.spherical.radius) * alpha;
    this.spherical.phi += (this.desiredSpherical.phi - this.spherical.phi) * alpha;
    // Shortest angular interpolation for theta
    let dTheta = this.desiredSpherical.theta - this.spherical.theta;
    while (dTheta > Math.PI) dTheta -= 2 * Math.PI;
    while (dTheta < -Math.PI) dTheta += 2 * Math.PI;
    this.spherical.theta += dTheta * alpha;

    const offset = new THREE.Vector3().setFromSpherical(this.spherical);
    this.camera.position.copy(this.target).add(offset);
    this.camera.lookAt(this.target);

    if (this.isOrtho) {
      const aspect = (this.dom.clientWidth || window.innerWidth) / Math.max(1, (this.dom.clientHeight || window.innerHeight));
      const halfH = this.spherical.radius * 0.45;
      this.orthoCamera.left = -halfH * aspect;
      this.orthoCamera.right = halfH * aspect;
      this.orthoCamera.top = halfH;
      this.orthoCamera.bottom = -halfH;
      this.orthoCamera.updateProjectionMatrix();
    }
  }
}
