import * as THREE from 'three';

export function createSnowTrackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich icy teal-blue road base with deeper blue edge shadows (never overly white)
  const baseGrad = ctx.createLinearGradient(0, 0, 512, 0);
  baseGrad.addColorStop(0.0, '#185470');
  baseGrad.addColorStop(0.07, '#1f6c8e');
  baseGrad.addColorStop(0.22, '#2782a6');
  baseGrad.addColorStop(0.5, '#2f92b6');
  baseGrad.addColorStop(0.78, '#2782a6');
  baseGrad.addColorStop(0.93, '#1f6c8e');
  baseGrad.addColorStop(1.0, '#185470');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle frozen ice texture: soft sheen streaks and delicate frost veins
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 16 + Math.random() * 48;
    const h = 3 + Math.random() * 6;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(170, 232, 248, 0.11)'
        : i % 3 === 1
          ? 'rgba(18, 66, 92, 0.14)'
          : 'rgba(225, 248, 255, 0.08)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle diagonal ice crystal facets along the frozen road
  ctx.strokeStyle = 'rgba(186, 238, 252, 0.12)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) {
    const x = 30 + Math.random() * 452;
    const y = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 44, y + 24 + Math.random() * 42);
    ctx.stroke();
  }

  // Three clearly defined running lane subtle turquoise sheen bands
  const laneCenters = [88, 256, 424];
  for (const cx of laneCenters) {
    const laneGrad = ctx.createLinearGradient(cx - 56, 0, cx + 56, 0);
    laneGrad.addColorStop(0, 'rgba(102, 217, 242, 0)');
    laneGrad.addColorStop(0.5, 'rgba(124, 224, 246, 0.16)');
    laneGrad.addColorStop(1, 'rgba(102, 217, 242, 0)');
    ctx.fillStyle = laneGrad;
    ctx.fillRect(cx - 56, 0, 112, 512);
  }

  // Soft cyan lane divider dashes
  const laneMarkers = [172, 340];
  for (const lx of laneMarkers) {
    ctx.fillStyle = 'rgba(148, 236, 255, 0.58)';
    for (let y = 16; y < 512; y += 64) {
      ctx.beginPath();
      ctx.roundRect(lx - 3, y, 6, 32, 3);
      ctx.fill();
    }
  }

  // Crisp snow-white outer trim edges transitioning into rounded snow borders
  ctx.fillStyle = 'rgba(240, 248, 255, 0.72)';
  ctx.fillRect(0, 0, 12, 512);
  ctx.fillRect(500, 0, 12, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createFrozenRiverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep Arctic teal to turquoise frozen lake gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#145874');
  grad.addColorStop(0.5, '#1e7b9c');
  grad.addColorStop(1, '#186785');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle frozen sheen patches
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(134, 224, 245, 0.14)' : 'rgba(12, 56, 78, 0.16)';
    ctx.beginPath();
    ctx.ellipse(x, y, 26 + Math.random() * 44, 10 + Math.random() * 18, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp icy glaze lines
  ctx.strokeStyle = 'rgba(196, 244, 255, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 24 + Math.random() * 464;
    const y = 24 + Math.random() * 464;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 34, y + 40);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich Arctic blue zenith -> powder blue mid-sky -> subtle sunlit golden-teal horizon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0.0, '#3e84ba');
  skyGrad.addColorStop(0.24, '#62a8d8');
  skyGrad.addColorStop(0.44, '#92cae8');
  skyGrad.addColorStop(0.54, '#cbe4f2');
  skyGrad.addColorStop(0.63, '#e8e4d4');
  skyGrad.addColorStop(1.0, '#8fb8d6');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle warm golden-orange sunlit glow near horizon
  const sunGlow = ctx.createRadialGradient(170, 268, 12, 170, 268, 185);
  sunGlow.addColorStop(0, 'rgba(255, 224, 156, 0.62)');
  sunGlow.addColorStop(0.45, 'rgba(253, 212, 148, 0.22)');
  sunGlow.addColorStop(1, 'rgba(253, 212, 148, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 80, 420, 320);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  // Deeper Arctic slate-blue shadow for crisp grounding on teal ice & snow
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(18, 48, 78, 0.48)');
  grad.addColorStop(0.58, 'rgba(28, 68, 104, 0.2)');
  grad.addColorStop(1, 'rgba(28, 68, 104, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSnowflakeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 28);
  grad.addColorStop(0, 'rgba(248, 252, 255, 0.92)');
  grad.addColorStop(0.5, 'rgba(232, 246, 255, 0.55)');
  grad.addColorStop(1, 'rgba(232, 246, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFrozenRiverTrackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Glossy translucent turquoise-to-cerulean frozen river main corridor
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0.0, '#166586');
  grad.addColorStop(0.08, '#1b85ad');
  grad.addColorStop(0.26, '#2bb4d8');
  grad.addColorStop(0.5, '#42c9e6');
  grad.addColorStop(0.74, '#2bb4d8');
  grad.addColorStop(0.92, '#1b85ad');
  grad.addColorStop(1.0, '#166586');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle flowing underwater ice reflections & light bands
  for (let i = 0; i < 60; i++) {
    const x = 24 + Math.random() * 464;
    const y = Math.random() * 512;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(205, 250, 255, 0.16)' : 'rgba(11, 68, 94, 0.14)';
    ctx.beginPath();
    ctx.ellipse(x, y, 8 + Math.random() * 14, 24 + Math.random() * 55, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp skate-glaze streaks along travel direction
  ctx.strokeStyle = 'rgba(232, 252, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    const x = 36 + Math.random() * 440;
    const y = Math.random() * 460;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 14, y + 38 + Math.random() * 55);
    ctx.stroke();
  }

  // Soft frost lane shimmer guides
  for (const lx of [172, 340]) {
    ctx.fillStyle = 'rgba(218, 250, 255, 0.34)';
    for (let y = 10; y < 512; y += 64) {
      ctx.beginPath();
      ctx.roundRect(lx - 2, y, 4, 34, 2);
      ctx.fill();
    }
  }

  // Snow-dusted icy riverbank borders
  ctx.fillStyle = 'rgba(242, 250, 255, 0.78)';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(498, 0, 14, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createDownhillSlopeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Crisp alpine powder snow with cool powder-blue slope shading
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0.0, '#6aa9cf');
  grad.addColorStop(0.09, '#9bcce8');
  grad.addColorStop(0.28, '#cde7f7');
  grad.addColorStop(0.5, '#e8f5fc');
  grad.addColorStop(0.72, '#cde7f7');
  grad.addColorStop(0.91, '#9bcce8');
  grad.addColorStop(1.0, '#6aa9cf');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle carved snowboard tracks & speed lines down the slope
  ctx.strokeStyle = 'rgba(72, 145, 192, 0.24)';
  ctx.lineWidth = 4;
  for (const cx of [88, 256, 424]) {
    ctx.beginPath();
    ctx.moveTo(cx - 14, 0);
    ctx.bezierCurveTo(cx - 26, 170, cx + 12, 340, cx - 14, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 14, 0);
    ctx.bezierCurveTo(cx + 2, 170, cx + 34, 340, cx + 14, 512);
    ctx.stroke();
  }

  // Soft snow sparkle flecks
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createIceCrackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 256);

  // Glowing turquoise fracture core
  const glow = ctx.createRadialGradient(128, 128, 6, 128, 128, 112);
  glow.addColorStop(0, 'rgba(125, 243, 255, 0.58)');
  glow.addColorStop(0.55, 'rgba(34, 195, 222, 0.26)');
  glow.addColorStop(1, 'rgba(34, 195, 222, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  // Jagged branching ice crack lines
  const rays = 9;
  for (let i = 0; i < rays; i++) {
    const baseAngle = (i / rays) * Math.PI * 2 + 0.2;
    let x = 128;
    let y = 128;
    ctx.strokeStyle = i % 2 === 0 ? '#0c4a6e' : '#e0faff';
    ctx.lineWidth = i % 2 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 1; s <= 4; s++) {
      const ang = baseAngle + Math.sin(s * 2.1 + i) * 0.35;
      x += Math.cos(ang) * 24;
      y += Math.sin(ang) * 24;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOceanSandTrackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich stylized sunlit turquoise-sand ocean floor (tiled seamlessly in all directions, zero road markings)
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0.0, '#187599');
  grad.addColorStop(0.35, '#228eb3');
  grad.addColorStop(0.7, '#1b81a6');
  grad.addColorStop(1.0, '#187599');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft wavy seabed sand ripples across the ocean floor
  for (let y = 0; y < 512; y += 32) {
    ctx.strokeStyle = y % 64 === 0 ? 'rgba(148, 238, 255, 0.16)' : 'rgba(9, 60, 88, 0.16)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const wy = y + Math.sin((x / 512) * Math.PI * 4 + y * 0.1) * 7;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  // Organic sunlit caustic dapples & smooth pebble variations
  for (let i = 0; i < 85; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(182, 248, 255, 0.14)' : 'rgba(8, 52, 80, 0.14)';
    ctx.beginPath();
    ctx.ellipse(x, y, 18 + Math.random() * 34, 8 + Math.random() * 14, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSunRayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(210, 252, 255, 0.55)');
  grad.addColorStop(0.55, 'rgba(145, 236, 255, 0.22)');
  grad.addColorStop(1.0, 'rgba(145, 236, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  // Soft horizontal fade at left/right edges
  const sideMask = ctx.createLinearGradient(0, 0, 128, 0);
  sideMask.addColorStop(0.0, 'rgba(0,0,0,1)');
  sideMask.addColorStop(0.3, 'rgba(0,0,0,0)');
  sideMask.addColorStop(0.7, 'rgba(0,0,0,0)');
  sideMask.addColorStop(1.0, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = sideMask;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
