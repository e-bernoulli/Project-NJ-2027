/**
 * 24 Marion Ave, Cliffside Park, NJ — Complete 3.5-Story Interactive 3D Architectural Model
 * Application Controller:
 *  - All 4 Levels + Mansard-Hip Roof + Calibrated 3×3 Cliffside Park Neighborhood (8 homes + garages)
 *  - Live Map View (CartoDB Retina) & Earth View (ESRI Satellite) draped under the 3D model
 *  - 9 Pixel-Registered PDF Validation Overlays (5 Horizontal Plans + 4 Vertical Sheet A1 Elevations)
 *  - 24h Day/Night & Day-of-Year Sun-Shadow Simulator + Collapsible Categorized Layers
 */

import * as THREE from 'three';
import { PROJECT } from './data/project.js';
import { FLOOR0_BASEMENT } from './data/floor0_basement.js';
import { FLOOR1_FIRST } from './data/floor1_first.js';
import { FLOOR2_SECOND } from './data/floor2_second.js';
import { FLOOR3_ATTIC } from './data/floor3_attic_roof.js';
import { createMaterials } from './engine/materials.js';
import { CameraController } from './engine/camera.js';
import { computeSunPosition, computeSolarArcPoints, formatHour, dayOfYear, monthDayFromDoy } from './engine/solar.js';
import { buildSite, buildGeoGround, buildFloorLevel, buildPdfOverlay } from './engine/builder.js';
import { setNeighborOpacity as applyNeighborOpacity } from './engine/context.js';
import { buildRoof } from './engine/roof.js';
import { buildTeslaModelY } from './engine/vehicle.js';
import { MeasureTool, formatFeetInches } from './engine/measure.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FLOOR_DATA = [FLOOR0_BASEMENT, FLOOR1_FIRST, FLOOR2_SECOND, FLOOR3_ATTIC];

const OV_CHECK_MAP = {
  a1Site:      'chk-pdf-a1',
  a2Basement:  'chk-pdf-a2',
  a4Floor1:    'chk-pdf-a4f1',
  a4Floor2:    'chk-pdf-a4f2',
  a5Attic:     'chk-pdf-a5',
  a1ElevFront: 'chk-pdf-ef',
  a1ElevRear:  'chk-pdf-er',
  a1ElevRight: 'chk-pdf-eright',
  a1ElevLeft:  'chk-pdf-eleft',
};

class App {
  constructor() {
    this.canvas = document.getElementById('gl');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.localClippingEnabled = true;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdbe8f4);
    this.scene.fog = new THREE.FogExp2(0xdbe8f4, 0.0012);

    this.perspCamera = new THREE.PerspectiveCamera(45, 1, 0.25, 950);
    this.orthoCamera = new THREE.OrthographicCamera(-40, 40, 30, -30, 0.25, 950);
    this.camCtrl = new CameraController(this.perspCamera, this.orthoCamera, this.canvas);

    // Horizontal section cut plane (clips building geometry above cutY; site/street/neighbors stay untouched)
    this.clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 999);
    this.mats = createMaterials();
    this._attachClipping(this.mats);

    this._setupLights();

    // Build Site, Marion Ave + Wayne Ave Streetscape, Landscaping, Compass & 3×3 Neighborhood
    this.site = buildSite(this.mats);
    this.scene.add(
      this.site.lotGroup,
      this.site.streetGroup,
      this.site.landscapeGroup,
      this.site.easementGroup,
      this.site.neighborsGroup,
      this.site.oppositeGroup,
      this.site.rearNeighborsGroup,
      this.site.fencesGroup,
      this.site.detailsGroup,
      this.site.compassGroup
    );

    // Build Live Satellite (Earth) & Street Map Ground Layer (draped directly beneath 3D model!)
    this.geoGround = buildGeoGround();
    this.scene.add(this.geoGround.group);
    this.geoMode = 'ground';

    // Build To-Scale 2022 White Tesla Model Y (Scale Reference — Unit A Driveway by default!)
    this.refCar = buildTeslaModelY();
    this.carLoc = 'driveway';
    this.scene.add(this.refCar);
    this.setCarLocation('driveway', false);

    // Build All 4 Building Levels + Roof
    this.buildingGroup = new THREE.Group();
    this.buildingGroup.name = 'BuildingAllLevels';
    this.floors = {};
    this.allDoorControllers = [];
    this.allWindowControllers = [];

    for (const fd of FLOOR_DATA) {
      const lvl = buildFloorLevel(fd, this.mats);
      if (fd.roof) {
        lvl.roofGroup = buildRoof(fd.roof, this.mats);
        lvl.root.add(lvl.roofGroup);
      }
      lvl.labelsGroup.visible = false;
      this.floors[fd.id] = lvl;
      this.buildingGroup.add(lvl.root);
      this.allDoorControllers.push(...lvl.doorControllers);
      this.allWindowControllers.push(...lvl.windowControllers);
    }
    this.scene.add(this.buildingGroup);

    // Build All 9 Pixel-Registered PDF Validation Overlays (5 Plans + 4 Vertical Elevations)
    const pr = PROJECT.pdfRegistration;
    this.overlays = {
      a1Site:      buildPdfOverlay(pr.a1Site),
      a2Basement:  buildPdfOverlay(pr.a2Basement),
      a4Floor1:    buildPdfOverlay(pr.a4Floor1),
      a4Floor2:    buildPdfOverlay(pr.a4Floor2),
      a5Attic:     buildPdfOverlay(pr.a5Attic),
      a1ElevFront: buildPdfOverlay(pr.a1ElevFront),
      a1ElevRear:  buildPdfOverlay(pr.a1ElevRear),
      a1ElevRight: buildPdfOverlay(pr.a1ElevRight),
      a1ElevLeft:  buildPdfOverlay(pr.a1ElevLeft),
    };
    for (const ov of Object.values(this.overlays)) {
      ov.mesh.visible = false;
      this.scene.add(ov.mesh);
    }

    this.measure = new MeasureTool(this.scene, info => this._renderMeasureReadout(info));

    this.solar = { month: 6, day: 21, hour: 10.5, playing: false, speed: 1.8 };
    this._lastArcKey = '';
    this.doorAnimDemo = false;
    this.demoPhase = 0;
    this.dwFilter = 'all';

    // Default pose: Exterior/Garage closed, interior swing doors open 40°
    this.allDoorControllers.forEach(c => {
      const isExt = c.data.type === 'overhead' || c.data.type === 'slider' || c.data.type === 'exteriorEntry';
      c.setTarget(isExt ? 0.0 : 0.40);
      c.currentOpen = c.targetOpen;
      c.update(1.0);
    });

    // Opening camera: Full 3.5-story exterior isometric with Marion Ave street & flanking/across neighbors
    this.camCtrl.setImmediate([18, 12, 6], 124, 1.14, 0.42, false);

    this.raycaster = new THREE.Raycaster();
    this.pointerDownPos = { x: 0, y: 0 };
    this._setupPicking();
    this._setupUI();
    this._syncDateUI();
    this._updateSolar();

    this.resize();
    window.addEventListener('resize', () => this.resize());

    window.__app = this;
    const q = new URLSearchParams(window.location.search);
    this.snapMode = q.get('snap') === '1';
    this._applyUrlParams();

    this.lastTime = performance.now();
    if (this.snapMode) {
      const renderOnce = () => {
        this.camCtrl.update(0);
        this.renderer.render(this.scene, this.camCtrl.camera);
      };
      requestAnimationFrame(renderOnce);
      setInterval(() => requestAnimationFrame(renderOnce), 350);
      THREE.DefaultLoadingManager.onLoad = () => requestAnimationFrame(renderOnce);
    } else {
      this._loop(this.lastTime);
    }
  }

  _attachClipping(mats) {
    const clipKeys = [
      'exteriorBrick', 'exteriorBrickXray', 'exteriorHardie', 'exteriorHardieXray',
      'metalAccent', 'roofShingle', 'roofMembrane', 'balconyDeck', 'balconyGlass', 'stuccoWall',
      'partyWall', 'fireWall', 'interior', 'woodFloor', 'deckComposite', 'woodPT',
      'concrete', 'concreteLight', 'concretePatio', 'tileLight', 'tileWarm', 'tileBath',
      'doorExterior', 'doorFire', 'doorInterior', 'doorLouver', 'doorGarage', 'doorGarageGlass', 'doorHardware',
      'windowFrame', 'windowTrim', 'windowGlass', 'windowGlassTempered',
      'woodOak', 'stairRiser', 'metalDark', 'cabinetWood', 'walnutSalt', 'walnutDark',
      'counterQuartz', 'brecciaStone', 'oakSlat', 'microcement', 'limestone', 'brassBrushed', 'travertine',
      'ceilingVilla', 'tileMasterFloor', 'tileCeppoDark', 'tilePowderFloor', 'tileTerrazzoCream',
      'tileFlutedSand', 'tileBsmtMarble', 'tileZellige', 'tileAtticFloor', 'tileAtticWall', 'ceramicWhite',
      'applianceSteel', 'tubWhite', 'fireplaceBody', 'fireplaceGlow', 'showerGlass',
      'mechanicalGrey', 'waterHeaterBlue', 'acUnit',
    ];
    for (const k of clipKeys) {
      if (mats[k]) mats[k].clippingPlanes = [this.clipPlane];
    }
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x7c7468, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e4, 2.15);
    this.sunLight.castShadow = true;
    const shadowSize = Math.min(4096, this.renderer.capabilities.maxTextureSize || 2048);
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 520;
    const d = 165; // Tightened 3×3 neighborhood shadow frustum for crisp stairs/fences/poles shadows
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0003;
    this.sunLight.shadow.normalBias = 0.03;
    this.sunLight.target.position.set(18, 12, -16);
    this.scene.add(this.sunLight, this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight(0xc2dcf5, 0.36);
    this.fillLight.position.set(-45, 65, 45);
    this.scene.add(this.fillLight);

    this.solarVizGroup = new THREE.Group();
    this.sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    this.solarVizGroup.add(this.sunOrb);

    this.sunRayLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
      new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 2.8, gapSize: 1.8, transparent: true, opacity: 0.7 })
    );
    this.solarVizGroup.add(this.sunRayLine);

    this.sunArcLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.75 })
    );
    this.solarVizGroup.add(this.sunArcLine);
    this.scene.add(this.solarVizGroup);
  }

  setNeighborOpacity(v) {
    const val = Math.max(0, Math.min(1, Number(v)));
    applyNeighborOpacity([
      this.site.neighborsGroup,
      this.site.oppositeGroup,
      this.site.rearNeighborsGroup,
    ], val);
    const lbl = document.getElementById('neighbor-opacity-val');
    if (lbl) lbl.textContent = `${Math.round(val * 100)}%`;
  }

  // Switch between 'ground' (3D Architectural), 'map' (Live ESRI Parcel & Street Map), and 'earth' (Live ESRI Satellite)
  setGeoMode(mode) {
    this.geoMode = mode;
    const isGeo = mode === 'map' || mode === 'earth';
    this.geoGround.mapLayer.mesh.visible = (mode === 'map');
    this.geoGround.earthLayer.mesh.visible = (mode === 'earth');

    // When showing real Satellite / Map ground, hide synthetic grass & asphalt streets so imagery shines cleanly
    // while keeping our 3D house, driveways, 3×3 neighbor massing, and cast shadows directly overlaid!
    this.site.lotGroup.visible = !isGeo;
    this.site.streetGroup.visible = !isGeo;
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
    setChk('chk-lot', !isGeo);
    setChk('chk-street', !isGeo);

    document.querySelectorAll('#geo-mode-bar button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.geo === mode);
    });

    const elStatus = document.getElementById('geo-status');
    const triggerSnap = () => {
      if (this.snapMode) {
        requestAnimationFrame(() => {
          this.camCtrl.update(0);
          this.renderer.render(this.scene, this.camCtrl.camera);
        });
      }
    };

    if (mode === 'ground') {
      if (elStatus) elStatus.textContent = '3D Ground';
    } else if (mode === 'map') {
      if (elStatus) elStatus.textContent = 'Map Overlay';
      this.geoGround.mapLayer.ensureLoaded(msg => { if (elStatus) elStatus.textContent = msg; }, triggerSnap);
    } else if (mode === 'earth') {
      if (elStatus) elStatus.textContent = 'Satellite Overlay';
      this.geoGround.earthLayer.ensureLoaded(msg => { if (elStatus) elStatus.textContent = msg; }, triggerSnap);
    }
    triggerSnap();
  }

  // Place 2022 White Tesla Model Y flush on sloped Unit A Driveway or inside Unit A Garage
  setCarLocation(loc, openGarage = false) {
    this.carLoc = loc === 'garage' ? 'garage' : 'driveway';
    if (!this.refCar) return;
    if (this.carLoc === 'garage') {
      // Unit A Garage opening center X=6.167, sloped slab yFront=-0.250 (Z=0) -> yRear=0.000 (Z=-22.833)
      const z = -11.50;
      const y = -0.250 + (Math.abs(z) / 22.833) * 0.250;
      this.refCar.position.set(6.167, y, z);
      this.refCar.rotation.set(0.01095, 0, 0);
      if (openGarage) {
        const garA = this.allDoorControllers.find(c => c.id === 'D-A1');
        if (garA && garA.targetOpen < 0.5) garA.setTarget(0.85);
      }
    } else {
      // Unit A Paver Driveway aligned with garage door X=6.167, Z=+11.20 (bumpers +3.41..+18.99 clear of sidewalk!)
      // Driveway slopes from yRear=-0.26 (Z=0) down to yFront=-1.65 (Z=23.25)
      const z = 11.20;
      const y = -0.26 - (z / 23.25) * 1.39;
      this.refCar.position.set(6.167, y, z);
      this.refCar.rotation.set(Math.atan2(1.39, 23.25), 0, 0);
    }
    document.querySelectorAll('#car-loc-bar button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.carLoc === this.carLoc);
    });
  }

  _syncDateUI() {
    const doy = dayOfYear(this.solar.month, this.solar.day);
    const elDoy = document.getElementById('sun-doy');
    const elDoyVal = document.getElementById('doy-val');
    const elM = document.getElementById('sun-month');
    const elD = document.getElementById('sun-day');
    if (elDoy) elDoy.value = String(doy);
    if (elDoyVal) elDoyVal.textContent = `Day ${doy} · ${MONTHS[this.solar.month - 1]} ${this.solar.day}`;
    if (elM) elM.value = String(this.solar.month);
    if (elD) elD.value = String(this.solar.day);
  }

  _updateDayNightSliderTrack(pos) {
    const track = document.getElementById('daynight-track');
    const mkRise = document.getElementById('marker-rise');
    const mkSet = document.getElementById('marker-set');
    const lblRise = document.getElementById('lbl-rise');
    const lblSet = document.getElementById('lbl-set');
    const elDayLen = document.getElementById('daylen-val');
    const pill = document.getElementById('sun-phase-pill');

    const risePct = Math.max(0, Math.min(100, (pos.sunriseHour / 24) * 100));
    const setPct = Math.max(0, Math.min(100, (pos.sunsetHour / 24) * 100));
    const dawnStart = Math.max(0, risePct - 3.6);
    const dawnEnd = Math.min(50, risePct + 2.4);
    const noonPct = (risePct + setPct) * 0.5;
    const duskStart = Math.max(50, setPct - 2.4);
    const duskEnd = Math.min(100, setPct + 3.6);

    if (track) {
      track.style.background =
        `linear-gradient(90deg, ` +
        `#0f1b38 0%, #172554 ${dawnStart.toFixed(1)}%, ` +
        `#ea580c ${risePct.toFixed(1)}%, #38bdf8 ${dawnEnd.toFixed(1)}%, ` +
        `#fde047 ${noonPct.toFixed(1)}%, ` +
        `#38bdf8 ${duskStart.toFixed(1)}%, #ea580c ${setPct.toFixed(1)}%, ` +
        `#172554 ${duskEnd.toFixed(1)}%, #0f1b38 100%)`;
    }
    if (mkRise) mkRise.style.left = `${risePct.toFixed(2)}%`;
    if (mkSet) mkSet.style.left = `${setPct.toFixed(2)}%`;
    if (lblRise) lblRise.textContent = `☀ ${formatHour(pos.sunriseHour)}`;
    if (lblSet) lblSet.textContent = `☾ ${formatHour(pos.sunsetHour)}`;

    const dayHrs = Math.max(0, pos.sunsetHour - pos.sunriseHour);
    const dh = Math.floor(dayHrs);
    const dm = Math.round((dayHrs - dh) * 60);
    if (elDayLen) elDayLen.textContent = `${dh}h ${String(dm).padStart(2, '0')}m Daylight`;

    if (pill) {
      pill.classList.remove('day', 'twilight', 'night');
      if (pos.altitudeDeg > 4) {
        pill.classList.add('day'); pill.textContent = 'Daylight';
      } else if (pos.altitudeDeg > -6) {
        pill.classList.add('twilight'); pill.textContent = this.solar.hour < 12 ? 'Dawn / Sunrise' : 'Sunset / Dusk';
      } else {
        pill.classList.add('night'); pill.textContent = 'Nighttime';
      }
    }
  }

  _updateSolar() {
    const pos = computeSunPosition(this.solar.month, this.solar.day, this.solar.hour);
    const center = new THREE.Vector3(18, 12, -20.0);
    const sunDist = 210;
    const sunPos = center.clone().addScaledVector(pos.direction, sunDist);

    this.sunLight.position.copy(sunPos);

    const alt = pos.altitudeDeg;
    const above = alt > 0;
    this.sunLight.visible = above;
    if (above) {
      const t = Math.min(1, alt / 25);
      this.sunLight.intensity = 0.55 + 1.80 * t;
      this.sunLight.color.setHSL(0.09 + 0.03 * t, 0.72 - 0.52 * t, 0.88 + 0.10 * t);
      this.hemiLight.intensity = 0.42 + 0.36 * t;
      const skyCol = new THREE.Color().setHSL(0.57, 0.45 - 0.1 * (1 - t), 0.72 + 0.18 * t);
      this.scene.background.copy(skyCol);
      this.scene.fog.color.copy(skyCol);
      this.mats.lampGlow.emissiveIntensity = 0.15;
    } else if (alt > -7) {
      const tw = (alt + 7) / 7;
      this.hemiLight.intensity = 0.24 + 0.18 * tw;
      const skyCol = new THREE.Color().setHSL(0.62, 0.42, 0.14 + 0.22 * tw);
      this.scene.background.copy(skyCol);
      this.scene.fog.color.copy(skyCol);
      this.mats.lampGlow.emissiveIntensity = 0.85;
    } else {
      this.hemiLight.intensity = 0.22;
      this.scene.background.setHex(0x0f172a);
      this.scene.fog.color.setHex(0x0f172a);
      this.mats.lampGlow.emissiveIntensity = 1.4;
    }

    const arcRadius = 128;
    const orbPos = center.clone().addScaledVector(pos.direction, arcRadius);
    this.sunOrb.position.copy(orbPos);
    this.sunOrb.visible = above;

    this.sunRayLine.visible = above;
    if (above) {
      const posAttr = this.sunRayLine.geometry.getAttribute('position');
      if (posAttr && posAttr.count === 2) {
        posAttr.setXYZ(0, center.x, center.y, center.z);
        posAttr.setXYZ(1, orbPos.x, orbPos.y, orbPos.z);
        posAttr.needsUpdate = true;
        this.sunRayLine.geometry.computeBoundingSphere();
      } else {
        this.sunRayLine.geometry.dispose();
        this.sunRayLine.geometry = new THREE.BufferGeometry().setFromPoints([center, orbPos]);
      }
      this.sunRayLine.computeLineDistances();
    }

    // Rebuild 3D solar arc geometry cleanly ONLY when date changes (prevents stale WebGL buffer size/drawRange bugs!)
    const arcKey = `${this.solar.month}-${this.solar.day}`;
    if (arcKey !== this._lastArcKey) {
      this._lastArcKey = arcKey;
      const arcPts = computeSolarArcPoints(this.solar.month, this.solar.day, arcRadius, center);
      this.sunArcLine.geometry.dispose();
      this.sunArcLine.geometry = new THREE.BufferGeometry().setFromPoints(arcPts);
    }

    this._updateDayNightSliderTrack(pos);

    const elTime = document.getElementById('sun-time-readout');
    const elMeta = document.getElementById('sun-meta-readout');
    if (elTime) elTime.textContent = `${MONTHS[this.solar.month - 1]} ${this.solar.day} · ${formatHour(this.solar.hour)} ${pos.tzLabel}`;
    if (elMeta) {
      elMeta.textContent = above
        ? `Alt ${pos.altitudeDeg.toFixed(1)}° · Az ${pos.azimuthDeg.toFixed(1)}° (${pos.compassLabel}) · Rise ${formatHour(pos.sunriseHour)} · Set ${formatHour(pos.sunsetHour)}`
        : `Below horizon (Alt ${pos.altitudeDeg.toFixed(1)}°) · Sunrise ${formatHour(pos.sunriseHour)} · Sunset ${formatHour(pos.sunsetHour)}`;
    }
  }

  setFloorPeel(mode) {
    const map = {
      basement: { b: true,  f1: false, f2: false, f3: false, roof: false, label: 'Basement Only' },
      floor1:   { b: true,  f1: true,  f2: false, f3: false, roof: false, label: 'Up to 1st Floor' },
      floor2:   { b: true,  f1: true,  f2: true,  f3: false, roof: false, label: 'Up to 2nd Floor' },
      attic:    { b: true,  f1: true,  f2: true,  f3: true,  roof: false, label: 'Up to Attic (No Roof)' },
      full:     { b: true,  f1: true,  f2: true,  f3: true,  roof: true,  label: 'Full Exterior' },
    };
    const s = map[mode] || map.full;
    this.floors.basement.root.visible = s.b;
    this.floors.floor1.root.visible = s.f1;
    this.floors.floor2.root.visible = s.f2;
    this.floors.attic.root.visible = s.f3;
    if (this.floors.attic.roofGroup) this.floors.attic.roofGroup.visible = s.roof;

    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
    setChk('chk-lvl-basement', s.b);
    setChk('chk-lvl-floor1', s.f1);
    setChk('chk-lvl-floor2', s.f2);
    setChk('chk-lvl-attic', s.f3);
    setChk('chk-lvl-roof', s.roof);

    document.querySelectorAll('#floor-peel-bar button').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.peel === mode);
    });
    const elVal = document.getElementById('peel-val');
    if (elVal) elVal.textContent = s.label;

    this._applyCut(42.0);
  }

  _applyCut(ft) {
    const cutSlider = document.getElementById('cut-slider');
    const cutVal = document.getElementById('cut-val');
    if (cutSlider) cutSlider.value = String(ft);
    if (ft >= 41.9) {
      this.clipPlane.constant = 999;
      if (cutVal) cutVal.textContent = 'Full Height';
    } else {
      this.clipPlane.constant = ft;
      if (cutVal) cutVal.textContent = formatFeetInches(ft);
    }
  }

  _setOnlyOverlay(ovKey) {
    for (const [k, ov] of Object.entries(this.overlays)) {
      const active = k === ovKey;
      ov.mesh.visible = active;
      const el = document.getElementById(OV_CHECK_MAP[k]);
      if (el) el.checked = active;
    }
  }

  launchAuditMode(floorId, immediate = false) {
    const cfg = {
      basement: { peel: 'basement', ovKey: 'a2Basement', cutY: 4.5,  ovY: 4.6,  tx: 16.0, tz: -28.0, r: 78 },
      floor1:   { peel: 'floor1',   ovKey: 'a4Floor1',   cutY: 14.8, ovY: 14.9, tx: 16.0, tz: -28.0, r: 78 },
      floor2:   { peel: 'floor2',   ovKey: 'a4Floor2',   cutY: 25.0, ovY: 25.1, tx: 16.0, tz: -28.0, r: 78 },
      attic:    { peel: 'attic',    ovKey: 'a5Attic',    cutY: 35.0, ovY: 35.1, tx: 16.0, tz: -26.0, r: 78 },
    }[floorId];
    if (!cfg) return;

    this.setGeoMode('ground');
    this.setFloorPeel(cfg.peel);
    this._applyCut(cfg.cutY);
    this._setOnlyOverlay(cfg.ovKey);

    const activeOv = this.overlays[cfg.ovKey];
    activeOv.ensureLoaded(() => {
      if (this.snapMode) {
        requestAnimationFrame(() => {
          this.camCtrl.update(0);
          this.renderer.render(this.scene, this.camCtrl.camera);
        });
      }
    });
    activeOv.mesh.position.y = cfg.ovY;
    activeOv.setTheme(document.getElementById('pdf-theme')?.value || 'magenta');

    for (const lvl of Object.values(this.floors)) lvl.labelsGroup.visible = false;
    this.site.neighborsGroup.visible = false;
    this.site.oppositeGroup.visible = false;
    this.site.rearNeighborsGroup.visible = false;
    this.site.landscapeGroup.visible = false;
    ['chk-labels', 'chk-neighbors', 'chk-opposite', 'chk-rear-neighbors', 'chk-trees'].forEach(id => {
      const el = document.getElementById(id); if (el) el.checked = false;
    });

    const fl = this.floors[floorId];
    fl.doorControllers.forEach(c => {
      c.setTarget(c.data.type === 'overhead' || c.data.type === 'slider' ? 0 : 1.0);
      if (immediate) { c.currentOpen = c.targetOpen; c.update(1.0); }
    });

    if (immediate) this.camCtrl.setImmediate([cfg.tx, cfg.cutY - 3, cfg.tz], cfg.r, 0.002, 0.0, true);
    else this.camCtrl.flyTo([cfg.tx, cfg.cutY - 3, cfg.tz], cfg.r, 0.002, 0.0, true);
  }

  // Zero-parallax Orthographic Vertical Elevation Audit Mode (All 4 Sheet A1 Elevations!)
  // Camera targets offset slightly so the full facade + dimension lines sit centered clear of the left sidebar.
  launchElevationAudit(ovKey, immediate = false) {
    const cfg = {
      a1ElevFront: { t: [12.5, 17.5, 0.0],   r: 72, phi: Math.PI / 2, theta: 0.0 },
      a1ElevRear:  { t: [22.5, 17.5, -55.0], r: 72, phi: Math.PI / 2, theta: Math.PI },
      a1ElevRight: { t: [36.0, 17.5, -18.5], r: 88, phi: Math.PI / 2, theta: Math.PI / 2 },
      a1ElevLeft:  { t: [0.0,  17.5, -39.5], r: 88, phi: Math.PI / 2, theta: -Math.PI / 2 },
    }[ovKey];
    if (!cfg) return;

    this.setGeoMode('ground');
    this.setFloorPeel('full');
    this._applyCut(42.0);
    this._setOnlyOverlay(ovKey);

    const activeOv = this.overlays[ovKey];
    activeOv.ensureLoaded(() => {
      if (this.snapMode) {
        requestAnimationFrame(() => {
          this.camCtrl.update(0);
          this.renderer.render(this.scene, this.camCtrl.camera);
        });
      }
    });
    activeOv.setTheme(document.getElementById('pdf-theme')?.value || 'magenta');

    // Temporarily hide surrounding trees, poles, neighbors & street so the vertical facade + CAD lines are unobstructed!
    this.site.neighborsGroup.visible = false;
    this.site.oppositeGroup.visible = false;
    this.site.rearNeighborsGroup.visible = false;
    this.site.fencesGroup.visible = false;
    this.site.detailsGroup.visible = false;
    this.site.landscapeGroup.visible = false;
    this.site.streetGroup.visible = false;
    this.site.compassGroup.visible = false;
    this.solarVizGroup.visible = false;
    if (this.refCar) this.refCar.visible = false;
    ['chk-neighbors', 'chk-opposite', 'chk-rear-neighbors', 'chk-fences', 'chk-trees', 'chk-street', 'chk-compass', 'chk-car'].forEach(id => {
      const el = document.getElementById(id); if (el) el.checked = false;
    });

    // Close garage & sliders cleanly to match Sheet A1 elevation drawing!
    this.allDoorControllers.forEach(c => {
      const isExt = c.data.type === 'overhead' || c.data.type === 'slider' || c.data.type === 'exteriorEntry';
      if (isExt) {
        c.setTarget(0.0);
        if (immediate) { c.currentOpen = 0.0; c.update(1.0); }
      }
    });

    if (immediate) this.camCtrl.setImmediate(cfg.t, cfg.r, cfg.phi, cfg.theta, true);
    else this.camCtrl.flyTo(cfg.t, cfg.r, cfg.phi, cfg.theta, true);
  }

  exitAuditMode() {
    this._setOnlyOverlay(null);
    this.site.neighborsGroup.visible = true;
    this.site.oppositeGroup.visible = true;
    this.site.rearNeighborsGroup.visible = true;
    this.site.fencesGroup.visible = true;
    this.site.detailsGroup.visible = true;
    this.site.landscapeGroup.visible = true;
    this.site.streetGroup.visible = (this.geoMode === 'ground');
    this.site.compassGroup.visible = true;
    this.solarVizGroup.visible = true;
    if (this.refCar) this.refCar.visible = true;
    ['chk-neighbors', 'chk-opposite', 'chk-rear-neighbors', 'chk-fences', 'chk-trees', 'chk-compass', 'chk-car'].forEach(id => {
      const el = document.getElementById(id); if (el) el.checked = true;
    });
    const stChk = document.getElementById('chk-street');
    if (stChk) stChk.checked = (this.geoMode === 'ground');
    this.setFloorPeel('full');
    this.setCameraPreset('iso');
  }

  _applyUrlParams() {
    const q = new URLSearchParams(window.location.search);
    const view = q.get('view');
    if (!view) return;

    if (view === 'audit_f0' || view === 'audit') {
      this.launchAuditMode('basement', true);
    } else if (view === 'audit_f1') {
      this.launchAuditMode('floor1', true);
    } else if (view === 'audit_f2') {
      this.launchAuditMode('floor2', true);
    } else if (view === 'audit_f3') {
      this.launchAuditMode('attic', true);
    } else if (view === 'audit_ef') {
      this.launchElevationAudit('a1ElevFront', true);
    } else if (view === 'audit_er') {
      this.launchElevationAudit('a1ElevRear', true);
    } else if (view === 'audit_eright') {
      this.launchElevationAudit('a1ElevRight', true);
    } else if (view === 'audit_eleft') {
      this.launchElevationAudit('a1ElevLeft', true);
    } else if (view === 'block3x3') {
      this.solar = { month: 6, day: 21, hour: 15.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([18, 8, -18], 245, 0.90, 0.50, false);
    } else if (view === 'earth') {
      this.setGeoMode('earth');
      this.solar = { month: 6, day: 21, hour: 14.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([18, 8, -18], 185, 0.78, 0.42, false);
    } else if (view === 'map') {
      this.setGeoMode('map');
      this.solar = { month: 6, day: 21, hour: 11.0, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      const [nx, nz] = PROJECT.geo.northVec;
      this.camCtrl.setImmediate([18, 8, -18], 260, 0.002, Math.atan2(-nx, -nz), true);
    } else if (view === 'street') {
      this.solar = { month: 6, day: 21, hour: 9.25, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      const garA = this.allDoorControllers.find(c => c.id === 'D-A1');
      if (garA) { garA.setTarget(0.7); garA.currentOpen = 0.7; garA.update(1.0); }
      this.camCtrl.setImmediate([18, 11, 10], 128, 1.14, 0.36, false);
    } else if (view === 'rear') {
      this.solar = { month: 6, day: 21, hour: 16.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      const sl1A = this.allDoorControllers.find(c => c.id === 'D1-A2');
      if (sl1A) { sl1A.setTarget(1.0); sl1A.currentOpen = 1.0; sl1A.update(1.0); }
      this.camCtrl.setImmediate([18, 18, -36], 94, 1.20, Math.PI + 0.38, false);
    } else if (view === 'side') {
      this.solar = { month: 6, day: 21, hour: 13.5, playing: false, speed: 1.8 };
      this._syncDateUI(); this._updateSolar();
      this.camCtrl.setImmediate([18, 18, -26], 102, 1.18, -1.05, false);
    } else if (view === 'sun_ui') {
      document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'sun'));
      document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'pane-sun'));
      this.solar = { month: 6, day: 21, hour: 15.5, playing: false, speed: 1.8 };
      this._syncDateUI();
      const hEl = document.getElementById('sun-hour'); if (hEl) hEl.value = '15.5';
      this._updateSolar();
      this.camCtrl.setImmediate([18, 16, -20], 108, 1.08, 0.45, false);
    }
  }

  _setupPicking() {
    this.canvas.addEventListener('pointerdown', e => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', e => {
      if (e.button !== 0) return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 5) return;

      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camCtrl.camera);

      const isVisible = obj => {
        let cur = obj;
        while (cur) { if (!cur.visible) return false; cur = cur.parent; }
        return true;
      };

      if (this.measure.active) {
        const targets = [this.buildingGroup, this.site.lotGroup, this.site.streetGroup, this.geoGround.group];
        for (const ov of Object.values(this.overlays)) if (ov.mesh.visible) targets.unshift(ov.mesh);
        const hits = this.raycaster.intersectObjects(targets, true)
          .filter(h => h.object.isMesh && isVisible(h.object) && h.point.y <= this.clipPlane.constant + 0.05);
        if (hits.length) this.measure.addPoint(hits[0].point);
        return;
      }

      const targets = [
        this.buildingGroup, this.site.lotGroup, this.site.streetGroup,
        this.site.neighborsGroup, this.site.oppositeGroup, this.site.rearNeighborsGroup,
      ];
      const hits = this.raycaster.intersectObjects(targets, true)
        .filter(h => isVisible(h.object) && h.object.userData?.inspectType && h.point.y <= this.clipPlane.constant + 0.05);

      if (!hits.length) return;
      const u = hits[0].object.userData;

      if (u.inspectType === 'door') {
        const ctrl = this.allDoorControllers.find(c => c.id === u.doorId);
        if (ctrl) {
          const state = ctrl.toggle();
          this._showInspector(u.title, `${u.callout}\n${u.detail}\nState: ${state > 0.5 ? 'OPEN (click to close)' : 'CLOSED (click to open)'}`);
        }
      } else if (u.inspectType === 'window') {
        const ctrl = this.allWindowControllers.find(c => c.id === u.windowId);
        if (ctrl) {
          const state = ctrl.toggle();
          this._showInspector(u.title, `${u.detail}\nCasement: ${state > 0.5 ? 'CRANKED OPEN 45°' : 'CLOSED'}`);
        }
      } else if (u.inspectType === 'wall') {
        const thk = u.thickness ? ` · Thickness ${(u.thickness * 12).toFixed(1)}"` : '';
        this._showInspector(u.title, `Unit ${u.unit || 'Common'} · Assembly: ${u.kind}${thk}`);
      } else {
        this._showInspector(u.title || 'Element', u.detail || '');
      }
    });
  }

  _showInspector(title, body) {
    const box = document.getElementById('inspector-toast');
    if (!box) return;
    box.querySelector('.it-title').textContent = title;
    box.querySelector('.it-body').textContent = body;
    box.classList.add('show');
  }

  _renderMeasureReadout(info) {
    const el = document.getElementById('measure-readout');
    if (!el) return;
    if (!info) {
      el.textContent = this.measure.active ? 'Click 1st point on model or PDF overlay…' : 'Measure tool off';
      return;
    }
    if (info.stage === 'p1') {
      el.textContent = `P1: (${formatFeetInches(info.p1.x)}, ${formatFeetInches(info.p1.z)}) — Click 2nd point…`;
    } else {
      el.innerHTML = `<b>Dist:</b> ${info.text3d}<br><b>Plan:</b> ${info.textHoriz} &nbsp;|&nbsp; ΔX ${formatFeetInches(info.dx)} · ΔZ ${formatFeetInches(info.dz)} · ΔY ${formatFeetInches(info.dy)}`;
    }
  }

  setCameraPreset(key) {
    const [nx, nz] = PROJECT.geo.northVec;
    const northTheta = Math.atan2(-nx, -nz);
    const presets = {
      iso:      { t: [18, 12, 6],    r: 124, phi: 1.14, theta: 0.42 },
      block3x3: { t: [18, 8, -18],   r: 245, phi: 0.90, theta: 0.50 },
      street:   { t: [18, 11, 10],   r: 128, phi: 1.14, theta: 0.36 },
      rear:     { t: [18, 18, -36],  r: 94,  phi: 1.20, theta: Math.PI + 0.38 },
      left:     { t: [8, 18, -27.5], r: 96,  phi: 1.32, theta: -Math.PI / 2 },
      right:    { t: [28, 18, -27.5],r: 96,  phi: 1.32, theta: Math.PI / 2 },
      plan:     { t: [16, 10, -27.5],r: 84,  phi: 0.002, theta: 0.0, ortho: true },
      northUp:  { t: [18, 10, -20.0],r: 240, phi: 0.002, theta: northTheta, ortho: true },
    };
    const p = presets[key];
    if (p) this.camCtrl.flyTo(p.t, p.r, p.phi, p.theta, !!p.ortho);
  }

  _getFilteredDoors() {
    if (this.dwFilter === 'all') return this.allDoorControllers;
    return this.allDoorControllers.filter(c => c.floorId === this.dwFilter);
  }

  _getFilteredWindows() {
    if (this.dwFilter === 'all') return this.allWindowControllers;
    return this.allWindowControllers.filter(w => w.floorId === this.dwFilter);
  }

  _renderDoorWindowSchedule() {
    const dwList = document.getElementById('door-window-list');
    const heading = document.getElementById('dw-sched-heading');
    if (!dwList) return;
    dwList.innerHTML = '';
    const doors = this._getFilteredDoors();
    const wins = this._getFilteredWindows();
    if (heading) {
      const lbl = this.dwFilter === 'all' ? 'Full House' : this.floors[this.dwFilter]?.data.shortName || this.dwFilter;
      heading.textContent = `${lbl} (${doors.length} Doors · ${wins.length} Windows)`;
    }

    doors.forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'sched-item';
      btn.innerHTML = `<span class="tag ${c.data.unit === 'A' ? 'ua' : 'ub'}">${c.id}</span><span><b>${c.data.name}</b><br><small>${c.data.callout}</small></span>`;
      btn.addEventListener('click', () => {
        const st = c.toggle();
        this._showInspector(c.data.name, `${c.data.callout}\n${c.data.swingNote}\nState: ${st > 0.5 ? 'OPEN' : 'CLOSED'}`);
      });
      dwList.appendChild(btn);
    });

    wins.forEach(w => {
      const btn = document.createElement('button');
      btn.className = 'sched-item';
      btn.innerHTML = `<span class="tag win">${w.id}</span><span><b>${w.data.name}</b><br><small>${w.data.model}</small></span>`;
      btn.addEventListener('click', () => {
        const st = w.toggle();
        this._showInspector(`${w.data.name} — ${w.data.model}`, `${w.data.note}\nCasement: ${st > 0.5 ? 'OPEN 45°' : 'CLOSED'}`);
      });
      dwList.appendChild(btn);
    });
  }

  _setupUI() {
    // Sidebar Collapse / Expand Toggle
    document.getElementById('btn-hide-sidebar')?.addEventListener('click', () => document.body.classList.add('sidebar-hidden'));
    document.getElementById('btn-show-sidebar')?.addEventListener('click', () => document.body.classList.remove('sidebar-hidden'));

    // Tabs
    document.querySelectorAll('#tabs button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#tabs button').forEach(b => b.classList.remove('on'));
        document.querySelectorAll('.pane').forEach(p => p.classList.remove('on'));
        btn.classList.add('on');
        document.getElementById(`pane-${btn.dataset.tab}`).classList.add('on');
      });
    });

    // Ground / Map / Earth Mode Switcher
    document.querySelectorAll('#geo-mode-bar button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setGeoMode(btn.dataset.geo);
        if (btn.dataset.geo === 'map') this.setCameraPreset('northUp');
        else if (btn.dataset.geo === 'earth') this.setCameraPreset('block3x3');
      });
    });

    // Show Floors Up To Peeler Bar
    document.querySelectorAll('#floor-peel-bar button').forEach(btn => {
      btn.addEventListener('click', () => this.setFloorPeel(btn.dataset.peel));
    });

    // Camera presets
    document.querySelectorAll('[data-cam]').forEach(btn => {
      btn.addEventListener('click', () => this.setCameraPreset(btn.dataset.cam));
    });

    // Expand All / Collapse All Layer Categories
    document.getElementById('btn-layers-expand')?.addEventListener('click', () => {
      document.querySelectorAll('#pane-view .layer-cat').forEach(d => { d.open = true; });
    });
    document.getElementById('btn-layers-collapse')?.addEventListener('click', () => {
      document.querySelectorAll('#pane-view .layer-cat').forEach(d => { d.open = false; });
    });

    // Walkthrough / Teleport + Visual WASD Infographic HUD
    const walkBtn = document.getElementById('btn-walk-mode');
    const walkGuide = document.getElementById('walk-guide');
    const hintBar = document.getElementById('hint-bar');
    const syncWalkUI = mode => {
      const isWalk = mode === 'walk';
      if (walkBtn) {
        walkBtn.classList.toggle('on', isWalk);
        walkBtn.textContent = isWalk ? 'Exit Walkthrough (Esc)' : 'Walkthrough (WASD)';
      }
      if (walkGuide) walkGuide.classList.toggle('show', isWalk);
      if (hintBar) {
        hintBar.innerHTML = isWalk
          ? 'WASD: Move &nbsp;·&nbsp; Q / E: Down / Up &nbsp;·&nbsp; Shift: 2× Speed &nbsp;·&nbsp; Drag: Look &nbsp;·&nbsp; Esc: Exit'
          : 'Left-drag: Orbit &nbsp;·&nbsp; Right-drag / Shift-drag: Pan &nbsp;·&nbsp; Scroll / Pinch: Zoom &nbsp;·&nbsp; Click any Door or Window to animate';
      }
      if (!isWalk && walkGuide) {
        walkGuide.querySelectorAll('.kbd.active').forEach(k => k.classList.remove('active'));
      }
    };
    this.camCtrl.onModeChange = syncWalkUI;
    this.camCtrl.onKeysChange = keys => {
      if (!walkGuide) return;
      const keyMap = {
        KeyW: keys.has('KeyW') || keys.has('ArrowUp'),
        KeyS: keys.has('KeyS') || keys.has('ArrowDown'),
        KeyA: keys.has('KeyA') || keys.has('ArrowLeft'),
        KeyD: keys.has('KeyD') || keys.has('ArrowRight'),
        KeyQ: keys.has('KeyQ'),
        KeyE: keys.has('KeyE'),
        ShiftLeft: keys.has('ShiftLeft') || keys.has('ShiftRight'),
      };
      for (const [code, pressed] of Object.entries(keyMap)) {
        walkGuide.querySelector(`.kbd[data-key="${code}"]`)?.classList.toggle('active', pressed);
      }
    };
    document.getElementById('btn-walk-exit-hud')?.addEventListener('click', () => this.camCtrl.setMode('orbit'));

    walkBtn?.addEventListener('click', () => {
      if (this.camCtrl.mode === 'orbit') {
        this.camCtrl.setMode('walk', { pos: [14.7, 5.8, 28.0], yaw: 0, pitch: 0.08 });
      } else {
        this.camCtrl.setMode('orbit');
      }
    });

    document.querySelectorAll('[data-teleport]').forEach(btn => {
      btn.addEventListener('click', () => {
        const spots = {
          street: { pos: [17.3, 4.5, 30.0],  yaw: 0, pitch: 0.16 },
          entryA: { pos: [14.7, 5.8, 6.0],   yaw: 0, pitch: -0.04 },
          livA:   { pos: [7.5,  15.8, -8.0], yaw: 0, pitch: -0.04 },
          deckA:  { pos: [11.0, 15.4, -60.0],yaw: Math.PI, pitch: -0.05 },
          mbrA:   { pos: [8.0,  26.0, -7.0], yaw: 0, pitch: -0.05 },
          balcA:  { pos: [9.0,  36.0, -6.0], yaw: Math.PI, pitch: -0.06 },
        };
        const sp = spots[btn.dataset.teleport];
        if (sp) this.camCtrl.setMode('walk', sp);
      });
    });

    // Horizontal Section Cut Slider
    document.getElementById('cut-slider')?.addEventListener('input', e => this._applyCut(parseFloat(e.target.value)));
    document.querySelectorAll('[data-cut]').forEach(btn => {
      btn.addEventListener('click', () => this._applyCut(parseFloat(btn.dataset.cut)));
    });

    // Categorized Layer Checkboxes
    const bindChk = (id, fn) => document.getElementById(id)?.addEventListener('change', e => fn(e.target.checked));
    const allLevels = () => Object.values(this.floors);

    // 1. Building Levels
    bindChk('chk-lvl-basement', on => { this.floors.basement.root.visible = on; });
    bindChk('chk-lvl-floor1',   on => { this.floors.floor1.root.visible = on; });
    bindChk('chk-lvl-floor2',   on => { this.floors.floor2.root.visible = on; });
    bindChk('chk-lvl-attic',    on => { this.floors.attic.root.visible = on; });
    bindChk('chk-lvl-roof',     on => { if (this.floors.attic.roofGroup) this.floors.attic.roofGroup.visible = on; });

    // 2. Architectural Elements
    bindChk('chk-ext-xray', on => {
      for (const lvl of allLevels()) {
        lvl.extWallsGroup.traverse(o => {
          if (!o.isMesh) return;
          const k = o.userData?.kind;
          if (k === 'exteriorBrick') o.material = on ? this.mats.exteriorBrickXray : this.mats.exteriorBrick;
          else if (k === 'exteriorHardie' || k === 'stuccoWall') o.material = on ? this.mats.exteriorHardieXray : this.mats[k];
        });
      }
    });
    bindChk('chk-int-walls', on => { allLevels().forEach(l => { l.intWallsGroup.visible = on; }); });
    bindChk('chk-doors',     on => { allLevels().forEach(l => { l.doorsGroup.visible = on; }); });
    bindChk('chk-windows',   on => { allLevels().forEach(l => { l.windowsGroup.visible = on; }); });
    bindChk('chk-stairs',    on => { allLevels().forEach(l => { l.stairsGroup.visible = on; l.railGroup.visible = on; }); });
    bindChk('chk-decks',     on => { allLevels().forEach(l => { l.decksGroup.visible = on; l.deckRailGroup.visible = on; }); });
    bindChk('chk-builtins',  on => { allLevels().forEach(l => { l.builtInsGroup.visible = on; }); });

    // 3. 3×3 Site & Neighborhood
    bindChk('chk-lot',            on => { this.site.lotGroup.visible = on; });
    bindChk('chk-street',         on => { this.site.streetGroup.visible = on; });
    bindChk('chk-trees',          on => { this.site.landscapeGroup.visible = on; });
    bindChk('chk-car',            on => { if (this.refCar) this.refCar.visible = on; });
    document.querySelectorAll('#car-loc-bar button').forEach(btn => {
      btn.addEventListener('click', () => this.setCarLocation(btn.dataset.carLoc, true));
    });
    bindChk('chk-neighbors',      on => { this.site.neighborsGroup.visible = on; });
    bindChk('chk-opposite',       on => { this.site.oppositeGroup.visible = on; });
    bindChk('chk-rear-neighbors', on => { this.site.rearNeighborsGroup.visible = on; });
    bindChk('chk-fences',         on => { this.site.fencesGroup.visible = on; });
    bindChk('chk-easement',       on => { this.site.easementGroup.visible = on; });
    const nbOpacitySlider = document.getElementById('neighbor-opacity');
    if (nbOpacitySlider) {
      nbOpacitySlider.addEventListener('input', e => this.setNeighborOpacity(e.target.value));
    }

    // 4. Annotations & Lighting
    bindChk('chk-swings',  on => { allLevels().forEach(l => { l.swingArcsGroup.visible = on; }); });
    bindChk('chk-compass', on => { this.site.compassGroup.visible = on; this.solarVizGroup.visible = on; });
    bindChk('chk-labels',  on => { allLevels().forEach(l => { l.labelsGroup.visible = on; }); });
    bindChk('chk-shadows', on => { this.renderer.shadowMap.enabled = on; this.sunLight.castShadow = on; });

    // Sun-Shadow Controls
    const doySlider = document.getElementById('sun-doy');
    const hourSlider = document.getElementById('sun-hour');
    const monthSelect = document.getElementById('sun-month');
    const dayInput = document.getElementById('sun-day');
    const playBtn = document.getElementById('btn-sun-play');

    const highlightSeason = (m, d) => {
      const map = { winter: [12, 21], spring: [3, 20], summer: [6, 21], fall: [9, 22] };
      document.querySelectorAll('[data-season]').forEach(b => {
        const [sm, sd] = map[b.dataset.season];
        b.classList.toggle('on', sm === m && sd === d);
      });
    };

    const clampDay = (m, d) => {
      const maxD = new Date(Date.UTC(2026, m, 0)).getUTCDate();
      return Math.max(1, Math.min(maxD, d));
    };
    const onDoyChange = e => {
      const { month, day } = monthDayFromDoy(parseInt(e.target.value, 10));
      this.solar.month = month; this.solar.day = day;
      this._syncDateUI(); highlightSeason(month, day); this._updateSolar();
    };
    doySlider?.addEventListener('input', onDoyChange);
    doySlider?.addEventListener('change', onDoyChange);
    monthSelect?.addEventListener('change', e => {
      this.solar.month = parseInt(e.target.value, 10);
      this.solar.day = clampDay(this.solar.month, this.solar.day);
      this._syncDateUI(); highlightSeason(this.solar.month, this.solar.day); this._updateSolar();
    });
    dayInput?.addEventListener('change', e => {
      this.solar.day = clampDay(this.solar.month, parseInt(e.target.value, 10) || 21);
      this._syncDateUI(); highlightSeason(this.solar.month, this.solar.day); this._updateSolar();
    });
    document.querySelectorAll('[data-season]').forEach(btn => {
      btn.addEventListener('click', () => {
        const map = { winter: [12, 21], spring: [3, 20], summer: [6, 21], fall: [9, 22] };
        const [m, d] = map[btn.dataset.season];
        this.solar.month = m; this.solar.day = d;
        this._syncDateUI(); highlightSeason(m, d); this._updateSolar();
      });
    });
    hourSlider?.addEventListener('input', e => {
      this.solar.hour = parseFloat(e.target.value); this._updateSolar();
    });
    playBtn?.addEventListener('click', () => {
      this.solar.playing = !this.solar.playing;
      // If starting playback during pitch-black night on any date, jump smoothly to dawn so shadows animate immediately!
      if (this.solar.playing) {
        const p = computeSunPosition(this.solar.month, this.solar.day, this.solar.hour);
        if (p.altitudeDeg < -6) {
          this.solar.hour = Math.max(0, p.sunriseHour - 0.35);
          if (hourSlider) hourSlider.value = this.solar.hour.toFixed(1);
          this._updateSolar();
        }
      }
      playBtn.classList.toggle('on', this.solar.playing);
      playBtn.textContent = this.solar.playing ? 'Pause Sun Cycle' : 'Play 24h Sun Cycle';
    });

    // Door & Window Controls + Floor Filter
    document.querySelectorAll('#dw-floor-filter button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.dwFilter = btn.dataset.dwFloor;
        document.querySelectorAll('#dw-floor-filter button').forEach(b => b.classList.toggle('on', b === btn));
        this._renderDoorWindowSchedule();
      });
    });
    this._renderDoorWindowSchedule();

    document.getElementById('btn-doors-open')?.addEventListener('click', () => {
      this.doorAnimDemo = false; this._getFilteredDoors().forEach(c => c.setTarget(1.0));
    });
    document.getElementById('btn-doors-plan')?.addEventListener('click', () => {
      this.doorAnimDemo = false;
      this._getFilteredDoors().forEach(c => c.setTarget(c.data.type === 'overhead' || c.data.type === 'slider' ? 0 : 1.0));
    });
    document.getElementById('btn-doors-close')?.addEventListener('click', () => {
      this.doorAnimDemo = false; this._getFilteredDoors().forEach(c => c.setTarget(0.0));
    });
    document.getElementById('btn-doors-demo')?.addEventListener('click', e => {
      this.doorAnimDemo = !this.doorAnimDemo; e.target.classList.toggle('on', this.doorAnimDemo);
    });
    document.getElementById('btn-wins-toggle')?.addEventListener('click', () => {
      const list = this._getFilteredWindows();
      const anyClosed = list.some(w => w.targetOpen < 0.5);
      list.forEach(w => w.setTarget(anyClosed ? 1 : 0));
    });

    // PDF Overlay Validation Controls (5 Plans + 4 Elevations!)
    document.querySelectorAll('[data-audit]').forEach(btn => {
      btn.addEventListener('click', () => this.launchAuditMode(btn.dataset.audit, false));
    });
    document.querySelectorAll('[data-audit-elev]').forEach(btn => {
      btn.addEventListener('click', () => this.launchElevationAudit(btn.dataset.auditElev, false));
    });
    document.getElementById('btn-exit-audit')?.addEventListener('click', () => this.exitAuditMode());

    for (const [ovKey, chkId] of Object.entries(OV_CHECK_MAP)) {
      bindChk(chkId, on => {
        const ov = this.overlays[ovKey];
        if (on) ov.ensureLoaded();
        ov.mesh.visible = on;
      });
    }

    document.getElementById('pdf-opacity')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      for (const ov of Object.values(this.overlays)) ov.uniforms.uOpacity.value = v;
    });
    document.getElementById('pdf-theme')?.addEventListener('change', e => {
      for (const ov of Object.values(this.overlays)) ov.setTheme(e.target.value);
    });
    document.getElementById('pdf-elev')?.addEventListener('change', e => {
      const mode = e.target.value;
      const offset = mode === 'floor' ? 0.08 : mode === 'mid' ? 4.55 : 8.80;
      this.overlays.a2Basement.mesh.position.y = (mode === 'floor' ? 1.22 : mode === 'mid' ? 4.60 : 9.24);
      this.overlays.a4Floor1.mesh.position.y = PROJECT.levels.firstFloor + offset;
      this.overlays.a4Floor2.mesh.position.y = PROJECT.levels.secondFloor + offset;
      this.overlays.a5Attic.mesh.position.y = PROJECT.levels.atticFloor + Math.min(offset, 7.9);
    });

    // Tape Measure
    const measBtn = document.getElementById('btn-measure');
    measBtn?.addEventListener('click', () => {
      const next = !this.measure.active;
      this.measure.setActive(next);
      measBtn.classList.toggle('on', next);
      measBtn.textContent = next ? 'Stop Measuring' : 'Tape Measure (2-Point)';
      this._renderMeasureReadout(null);
    });

    // Verification & Conflict Log
    const vlog = document.getElementById('verify-log');
    if (vlog) {
      for (const item of PROJECT.verificationLog) {
        const div = document.createElement('div');
        div.className = `vlog-card ${item.severity}`;
        div.innerHTML = `<div class="vlog-hdr"><span class="vbadge ${item.severity}">${item.id}</span><span class="vsheet">${item.sheet}</span></div><div class="vlog-title">${item.title}</div><div class="vlog-body">${item.resolution}</div>`;
        vlog.appendChild(div);
      }
    }
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.perspCamera.aspect = w / h;
    this.perspCamera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.camCtrl.update(0);
  }

  _loop(now) {
    requestAnimationFrame(t => this._loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.solar.playing) {
      const curPos = computeSunPosition(this.solar.month, this.solar.day, this.solar.hour);
      // Smoothly speed through deep nighttime (3.5×) so Winter/Spring/Fall cycles don't stall in darkness
      const mult = curPos.altitudeDeg < -6 ? 3.5 : 1.0;
      this.solar.hour = (this.solar.hour + dt * this.solar.speed * mult) % 24.0;
      const slider = document.getElementById('sun-hour');
      if (slider) slider.value = this.solar.hour.toFixed(1);
      this._updateSolar();
    }

    if (this.doorAnimDemo) {
      this.demoPhase += dt * 1.1;
      const wave = 0.5 - 0.5 * Math.cos(this.demoPhase);
      this._getFilteredDoors().forEach((c, idx) => {
        const local = 0.5 - 0.5 * Math.cos(this.demoPhase + idx * 0.2);
        c.setTarget(c.data.type === 'overhead' ? wave : local);
      });
    }

    for (const c of this.allDoorControllers) c.update(dt);
    for (const w of this.allWindowControllers) w.update(dt);

    this.camCtrl.update(dt);
    this.renderer.render(this.scene, this.camCtrl.camera);
  }
}

const bootApp = () => { if (!window.__app) new App(); };
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootApp);
else bootApp();
