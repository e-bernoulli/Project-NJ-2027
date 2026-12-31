/**
 * Procedural Architectural Materials & Canvas Textures
 * Clean, high-craft shaded style with crisp CAD edges and zero external asset dependencies.
 */

import * as THREE from 'three';

function makeCanvasTexture(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createMaterials() {
  // 1. Running-bond Architectural Brick Veneer (warm modern charcoal/reddish-buff NJ brick)
  const brickTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8c3ba'; // mortar
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const cols = 6;
    const rh = h / rows;
    const cw = w / cols;
    const mortar = 3;
    const palette = ['#9c5a44', '#a46149', '#8f513d', '#ab6a51', '#955641', '#884c39'];
    let seed = 42;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + offset + mortar * 0.5;
        const y = r * rh + mortar * 0.5;
        ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
        ctx.fillRect(x, y, cw - mortar, rh - mortar);
        // subtle texture variation
        ctx.fillStyle = `rgba(255,255,255,${(rand() * 0.06).toFixed(3)})`;
        ctx.fillRect(x, y, cw - mortar, (rh - mortar) * 0.45);
      }
    }
  }, 0.25, 0.25);

  // 2. Concrete (brushed garage slab & patio)
  const concreteTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b9bcc0';
    ctx.fillRect(0, 0, w, h);
    let seed = 11;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (let i = 0; i < 1800; i++) {
      const v = Math.floor(170 + rand() * 32);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(rand() * w, rand() * h, 3, 2);
    }
    // expansion joint subtle grid
    ctx.strokeStyle = 'rgba(90,94,100,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }, 0.16, 0.16);

  // 3. Large-format Ceramic Tile (Rec Room / Hallway / Bath)
  const makeTileTex = (baseHex, groutHex, tilesPerCell = 4) => makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = groutHex;
    ctx.fillRect(0, 0, w, h);
    const step = w / tilesPerCell;
    for (let r = 0; r < tilesPerCell; r++) {
      for (let c = 0; c < tilesPerCell; c++) {
        ctx.fillStyle = baseHex;
        ctx.fillRect(c * step + 1.5, r * step + 1.5, step - 3, step - 3);
      }
    }
  }, 0.25, 0.25);

  // 4. Interlocking Paver Driveway
  const paverTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6f7378';
    ctx.fillRect(0, 0, w, h);
    const rows = 8, cols = 4;
    const rh = h / rows, cw = w / cols;
    const tones = ['#9aa0a6', '#8f969d', '#a2a7ad', '#888f96'];
    let k = 0;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = tones[(k++) % tones.length];
        ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }, 0.35, 0.35);

  // 5. Grass Lawn
  const grassTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6c8c58';
    ctx.fillRect(0, 0, w, h);
    let seed = 99;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(130,165,98,0.35)' : 'rgba(78,108,60,0.35)';
      ctx.fillRect(rand() * w, rand() * h, 2, 4);
    }
  }, 0.12, 0.12);

  // 6. Louvered Utility Door Slats
  const louverTex = makeCanvasTexture(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e8e5de';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8c3b8';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    for (let y = 18; y < h - 18; y += 8) {
      ctx.fillStyle = '#b9b4a8';
      ctx.fillRect(14, y, w - 28, 3);
      ctx.fillStyle = '#f4f2ec';
      ctx.fillRect(14, y + 3, w - 28, 2);
    }
  }, 1, 1);

  // 7. Crisp Light-Grey Hardie Panel Siding (Modern Cliffside Park palette — Sheet A1 Wall Type 2)
  const hardieTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d3d7dc';
    ctx.fillRect(0, 0, w, h);
    // Horizontal architectural reveal joints & subtle lap variation
    const rows = 16;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.fillStyle = r % 2 === 0 ? '#d8dce0' : '#cfd4da';
      ctx.fillRect(0, y, w, rh - 2);
      ctx.fillStyle = '#aeb5be';
      ctx.fillRect(0, y + rh - 2, w, 2);
    }
    // Subtle vertical panel seam
    ctx.fillStyle = 'rgba(130,140,152,0.35)';
    ctx.fillRect(w * 0.5 - 1, 0, 2, h);
  }, 0.14, 0.14);

  // 8. Architectural Fiberglass Roof Shingles (Charcoal)
  const shingleTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2d3238';
    ctx.fillRect(0, 0, w, h);
    const rows = 12, cols = 6;
    const rh = h / rows, cw = w / cols;
    const shades = ['#343a42', '#2c3239', '#3a414a', '#30363e', '#282d33'];
    let k = 7;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.45);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = shades[(k * 13 + r * 3 + c * 5 + 99) % shades.length];
        ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 3);
        ctx.fillStyle = '#1d2126';
        ctx.fillRect(c * cw + off, (r + 1) * rh - 3, cw, 3);
      }
      k++;
    }
  }, 0.22, 0.22);

  // 9. Light Natural White Oak Wide-Plank Flooring (Selections.pdf Option 2 + IMG_2128/2129/2242)
  const oakFloorTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cbb292';
    ctx.fillRect(0, 0, w, h);
    const strips = 12;
    const sh = h / strips;
    const tones = ['#d3bc9d', '#cbb292', '#d7c2a6', '#bfa382', '#cfb798'];
    for (let r = 0; r < strips; r++) {
      ctx.fillStyle = tones[(r * 7 + 3) % tones.length];
      ctx.fillRect(0, r * sh + 1, w, sh - 1);
      ctx.fillStyle = 'rgba(110,85,58,0.18)';
      ctx.fillRect(0, r * sh, w, 1.4);
      const jointX = ((r * 137) % 420) + 40;
      ctx.fillRect(jointX, r * sh, 1.4, sh);
    }
  }, 0.18, 0.18);

  // 11. Acoustic Vertical Wood Slat Wall / Ceiling Texture (IMG_2128/2135, Selections.pdf)
  const slatTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3b2d21';
    ctx.fillRect(0, 0, w, h);
    const n = 16;
    const sw = w / n;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#b19472' : '#a48766';
      ctx.fillRect(i * sw + 2, 0, sw - 4, h);
    }
  }, 0.55, 0.25);

  // 12. Option 2 Veined Stone Textures (Breccia Imperiale Island + Porcelanosa Aston Natural)
  const makeStoneTex = (base, v1, v2) => makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = v1; ctx.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i * 31) % h);
      ctx.bezierCurveTo(w * 0.35, (i * 53) % h, w * 0.7, (i * 19 + 40) % h, w, (i * 41 + 20) % h);
      ctx.stroke();
    }
    ctx.strokeStyle = v2; ctx.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 37) % w, 0);
      ctx.quadraticCurveTo(w * 0.5, (i * 47) % h, (i * 61 + 80) % w, h);
      ctx.stroke();
    }
  }, 0.28, 0.28);
  const brecciaTex = makeStoneTex('#4c3e30', 'rgba(213,206,196,0.45)', 'rgba(169,141,108,0.40)');
  const astonTex   = makeStoneTex('#c4b9a8', 'rgba(156,140,120,0.35)', 'rgba(229,224,216,0.45)');
  const travTex    = makeStoneTex('#b29475', 'rgba(150,119,88,0.38)', 'rgba(204,178,150,0.38)');

  // 10. Composite Rear Wood Decking (5/4" Composite Decking — Sheet A4)
  const deckTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5e5750';
    ctx.fillRect(0, 0, w, h);
    const boards = 8;
    const bh = h / boards;
    for (let r = 0; r < boards; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#7c746c' : '#746c64';
      ctx.fillRect(0, r * bh + 2, w, bh - 3);
    }
  }, 0.25, 0.25);

  const worldMat = (opts) => {
    const m = new THREE.MeshStandardMaterial(opts);
    m.userData.worldUV = true;
    return m;
  };

  return {
    exteriorBrick: worldMat({
      map: brickTex, roughness: 0.85, metalness: 0.02,
    }),
    exteriorBrickXray: new THREE.MeshStandardMaterial({
      color: 0x9c5a44, transparent: true, opacity: 0.20, depthWrite: false, roughness: 0.7,
    }),
    exteriorHardie: worldMat({
      map: hardieTex, roughness: 0.72, metalness: 0.04,
    }),
    exteriorHardieXray: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1, transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.6,
    }),
    metalAccent: new THREE.MeshStandardMaterial({
      color: 0x2d333b, roughness: 0.36, metalness: 0.55,
    }),
    roofShingle: worldMat({
      map: shingleTex, roughness: 0.88, metalness: 0.05, side: THREE.DoubleSide,
    }),
    roofMembrane: new THREE.MeshStandardMaterial({
      color: 0x626a73, roughness: 0.86, metalness: 0.05, side: THREE.DoubleSide,
    }),
    balconyDeck: new THREE.MeshStandardMaterial({
      color: 0x9da5ae, roughness: 0.75, metalness: 0.05,
    }),
    balconyGlass: new THREE.MeshPhysicalMaterial({
      color: 0xbce0f2, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.08, side: THREE.DoubleSide,
    }),
    stuccoWall: new THREE.MeshStandardMaterial({
      color: 0xd8dce0, roughness: 0.88,
    }),
    woodFloor: worldMat({ map: oakFloorTex, roughness: 0.48 }),
    deckComposite: worldMat({ map: deckTex, roughness: 0.76 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x4f7d3e, roughness: 0.92 }),
    foliageDark: new THREE.MeshStandardMaterial({ color: 0x3b6330, roughness: 0.94 }),
    hedgeGreen: new THREE.MeshStandardMaterial({ color: 0x3e6934, roughness: 0.95 }),
    treeBark: new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.95 }),
    poleWood: new THREE.MeshStandardMaterial({ color: 0x6c5846, roughness: 0.9 }),
    lampGlow: new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xfde68a, emissiveIntensity: 0.5 }),
    applianceSteel: new THREE.MeshStandardMaterial({ color: 0xb9c2cc, roughness: 0.28, metalness: 0.72 }),
    tubWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.18 }),
    partyWall: new THREE.MeshStandardMaterial({
      color: 0xd9d5cd, roughness: 0.9, metalness: 0.0,
    }),
    fireWall: new THREE.MeshStandardMaterial({
      color: 0xe7e4dd, roughness: 0.88, metalness: 0.0,
    }),
    interior: new THREE.MeshStandardMaterial({
      color: 0xebe8e0, roughness: 0.75, metalness: 0.0, // SW 9583 Sanctuary
    }),
    ceilingVilla: new THREE.MeshStandardMaterial({
      color: 0xf3f0e8, roughness: 0.92, metalness: 0.0, // SW 7551 Greek Villa
    }),

    // Floors & Site
    concrete: worldMat({ map: concreteTex, roughness: 0.92 }),
    concreteLight: new THREE.MeshStandardMaterial({ color: 0xd5d7da, roughness: 0.88 }),
    concretePatio: new THREE.MeshStandardMaterial({ color: 0xc9c6bf, roughness: 0.9 }),
    tileLight: worldMat({ map: makeTileTex('#e9e6df', '#c6c1b7', 4), roughness: 0.55 }),
    tileWarm: worldMat({ map: makeTileTex('#ded4c5', '#b9ae9e', 3), roughness: 0.55 }),
    tileBath: worldMat({ map: makeTileTex('#e5ecee', '#bfd0d5', 5), roughness: 0.4 }),
    paver: worldMat({ map: paverTex, roughness: 0.88 }),
    grass: worldMat({ map: grassTex, roughness: 0.96 }),
    planterSoil: new THREE.MeshStandardMaterial({ color: 0x5c4b3c, roughness: 0.98 }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x45494f, roughness: 0.94 }),
    sidewalk: new THREE.MeshStandardMaterial({ color: 0xcfd2d6, roughness: 0.9 }),

    // Doors & Windows
    doorExterior: new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.45, metalness: 0.15 }),
    doorFire: new THREE.MeshStandardMaterial({ color: 0xc9d0d6, roughness: 0.55, metalness: 0.12 }),
    doorInterior: new THREE.MeshStandardMaterial({ color: 0xe5e1d7, roughness: 0.45, metalness: 0.02 }), // SW 9583 Sanctuary
    doorLouver: new THREE.MeshStandardMaterial({ map: louverTex, roughness: 0.6 }),
    doorGarage: new THREE.MeshStandardMaterial({ color: 0x333940, roughness: 0.42, metalness: 0.2 }),
    doorGarageGlass: new THREE.MeshPhysicalMaterial({
      color: 0x9bc4d8, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.1,
    }),
    doorHardware: new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.34, metalness: 0.78 }), // Kwikset Milan Matte Black (Opt 2)
    windowFrame: new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.4, metalness: 0.2 }),
    windowTrim: new THREE.MeshStandardMaterial({ color: 0xf2f0eb, roughness: 0.6 }),
    windowGlass: new THREE.MeshPhysicalMaterial({
      color: 0xaad4ea, transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.05,
      side: THREE.DoubleSide,
    }),
    windowGlassTempered: new THREE.MeshPhysicalMaterial({
      color: 0xcbe5ef, transparent: true, opacity: 0.55, roughness: 0.28, metalness: 0.02,
      side: THREE.DoubleSide,
    }),

    // Stairs & Built-ins
    woodOak: new THREE.MeshStandardMaterial({ color: 0xb98b5b, roughness: 0.55 }),
    woodPT: new THREE.MeshStandardMaterial({ color: 0x8f7758, roughness: 0.82 }),
    stairRiser: new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.7 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x2e343b, roughness: 0.38, metalness: 0.75 }),
    cabinetWood: new THREE.MeshStandardMaterial({ color: 0xb29f84, roughness: 0.55 }), // Option 2: Tafisa Prodigy (White Oak)
    walnutSalt: new THREE.MeshStandardMaterial({ color: 0x886f54, roughness: 0.50 }),  // Option 2: Tafisa Salt of the Earth (Walnut)
    walnutDark: new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.45 }),  // Family Rm Hearth Ledge
    counterQuartz: new THREE.MeshStandardMaterial({ map: astonTex, roughness: 0.26, metalness: 0.02 }), // Option 2: Porcelanosa Aston Natural
    brecciaStone: new THREE.MeshStandardMaterial({ map: brecciaTex, roughness: 0.22, metalness: 0.04 }), // Option 2: Breccia Imperiale Island
    oakSlat: worldMat({ map: slatTex, roughness: 0.60 }),                              // Living Tray & Master Slat Wall
    microcement: new THREE.MeshStandardMaterial({ color: 0xbfb4a1, roughness: 0.85 }), // Epodex Cappuccino Microcement
    limestone: new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.68 }),   // Master FP Limestone Mantel
    brassBrushed: new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.30, metalness: 0.86 }), // Master Bath Brass
    travertine: worldMat({ map: travTex, roughness: 0.42 }),                           // Master Wet Room Travertine
    tileMasterFloor: worldMat({ map: makeTileTex('#e6e0d8', '#d4b68c', 4), roughness: 0.45 }),
    tileCeppoDark: worldMat({ map: makeTileTex('#8b817a', '#746b64', 4), roughness: 0.48 }),
    tilePowderFloor: worldMat({ map: makeTileTex('#aba39e', '#948c87', 4), roughness: 0.62 }),
    tileTerrazzoCream: worldMat({ map: makeTileTex('#e4d8d0', '#cdbdb2', 4), roughness: 0.45 }),
    tileFlutedSand: worldMat({ map: makeTileTex('#d3bea9', '#bfa68e', 8), roughness: 0.48 }),
    tileBsmtMarble: worldMat({ map: makeTileTex('#8f8a83', '#c8b496', 3), roughness: 0.38 }),
    tileZellige: worldMat({ map: makeTileTex('#d2cac1', '#bbb2a8', 8), roughness: 0.30 }),
    tileAtticFloor: worldMat({ map: makeTileTex('#6d6664', '#554f4d', 4), roughness: 0.55 }),
    tileAtticWall: worldMat({ map: makeTileTex('#e5d3bf', '#cfb9a0', 4), roughness: 0.35 }),
    ceramicWhite: new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.22 }),
    fireplaceBody: new THREE.MeshStandardMaterial({ color: 0x24282d, roughness: 0.5, metalness: 0.3 }),
    fireplaceGlow: new THREE.MeshStandardMaterial({
      color: 0xff8c3a, emissive: 0xd95b14, emissiveIntensity: 0.85, roughness: 0.4,
    }),
    showerGlass: new THREE.MeshPhysicalMaterial({
      color: 0xd8eff5, transparent: true, opacity: 0.28, roughness: 0.08, side: THREE.DoubleSide,
    }),
    mechanicalGrey: new THREE.MeshStandardMaterial({ color: 0x7e8891, roughness: 0.45, metalness: 0.4 }),
    waterHeaterBlue: new THREE.MeshStandardMaterial({ color: 0x4c6e8a, roughness: 0.4, metalness: 0.35 }),
    acUnit: new THREE.MeshStandardMaterial({ color: 0x8c9298, roughness: 0.55, metalness: 0.35 }),

    // Context & Overlays (Neighboring buildings default 100% solid opaque with solid shadows)
    neighborMass: new THREE.MeshStandardMaterial({
      color: 0xc2c8cf, transparent: false, opacity: 1.0, depthWrite: true, roughness: 0.85,
    }),
    neighborRoof: new THREE.MeshStandardMaterial({
      color: 0x7d858e, transparent: false, opacity: 1.0, depthWrite: true, roughness: 0.9,
    }),
    neighborTrim: new THREE.MeshStandardMaterial({
      color: 0xdbe1e7, roughness: 0.82,
    }),
    neighborConcrete: new THREE.MeshStandardMaterial({
      color: 0xb7bdc4, roughness: 0.92,
    }),
    fenceWood: new THREE.MeshStandardMaterial({
      color: 0x7d6348, roughness: 0.9,
    }),
    fenceVinyl: new THREE.MeshStandardMaterial({
      color: 0xe6e9ed, roughness: 0.72,
    }),
    edgeDark: new THREE.LineBasicMaterial({ color: 0x1c232b, transparent: true, opacity: 0.42 }),
    edgeLight: new THREE.LineBasicMaterial({ color: 0x3a4654, transparent: true, opacity: 0.28 }),
    swingArc: new THREE.LineBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.85 }),
    easementLine: new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 1.5, gapSize: 0.8, transparent: true, opacity: 0.85 }),
    lotLine: new THREE.LineDashedMaterial({ color: 0x10b981, dashSize: 2.0, gapSize: 1.0 }),
    highlightMat: new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, transparent: true, opacity: 0.55,
    }),
  };
}
