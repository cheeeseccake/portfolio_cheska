import * as THREE from 'three';

function setupTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich warm sunlit meadow green (prevents washed-out glare under ACES)
  ctx.fillStyle = '#6f9256';
  ctx.fillRect(0, 0, 512, 512);

  const palette = ['#63864c', '#799d5f', '#5d7f46', '#82a666'];
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.34;
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    const r = 18 + (i % 38);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 950; i++) {
    const x = (i * 73 + (i % 13) * 19) % 512;
    const y = (i * 139 + (i % 7) * 31) % 512;
    ctx.fillStyle = i % 2 === 0 ? '#4a6b36' : '#94b572';
    ctx.fillRect(x, y, 2, 7 + (i % 5));
  }

  ctx.globalAlpha = 1;
  return setupTexture(canvas, anisotropy, 16, 16);
}

export function createRoadTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Warm sandy path so it separates crisply from the meadow grass
  ctx.fillStyle = '#e5cba0';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = (i * 59) % 256;
    const y = (i * 107) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#d2b483' : '#f2dfc0';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  return setupTexture(canvas, anisotropy, 4, 4);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(38, 30, 22, 0.62)');
  grad.addColorStop(0.55, 'rgba(38, 30, 22, 0.28)');
  grad.addColorStop(1, 'rgba(38, 30, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createZonePadTexture(
  number: string,
  label: string,
  accentCss: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  // Warm cream base circle with subtle outer rim
  ctx.fillStyle = '#F7F0E2';
  ctx.beginPath();
  ctx.arc(256, 256, 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 16;
  ctx.setLineDash([30, 18]);
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = accentCss;
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  ctx.arc(256, 256, 188, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = accentCss;
  ctx.font = '700 66px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(number, 256, 206);

  ctx.fillStyle = '#382B21';
  ctx.font = '700 46px "Playfair Display", Georgia, serif';
  ctx.fillText(label, 256, 284);

  ctx.fillStyle = '#574638';
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillText('CLICK TO VISIT', 256, 344);

  return setupTexture(canvas, anisotropy);
}

export function createSignpostTexture(
  number: string,
  title: string,
  subtitle: string,
  accentCss: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F7F0E2';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = accentCss;
  ctx.font = '700 28px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${number} · ${subtitle.toUpperCase()}`, 256, 76);

  ctx.fillStyle = '#382B21';
  ctx.font = '700 44px "Playfair Display", Georgia, serif';
  ctx.fillText(title, 256, 146);

  ctx.fillStyle = '#574638';
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.fillText('Click to explore', 256, 202);

  return setupTexture(canvas, anisotropy);
}

export function createProjectBoardTexture(
  title: string,
  subtitle: string,
  tech: string,
  accentCss: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F7F0E2';
  ctx.fillRect(0, 0, 512, 360);

  ctx.fillStyle = accentCss;
  ctx.fillRect(0, 0, 512, 22);

  ctx.strokeStyle = '#382B21';
  ctx.globalAlpha = 0.18;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 40, 472, 298);
  ctx.globalAlpha = 1;

  ctx.fillStyle = accentCss;
  ctx.font = '700 20px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BCP HRMS MODULE', 42, 86);

  ctx.fillStyle = '#382B21';
  ctx.font = '700 34px "Playfair Display", Georgia, serif';
  wrapCanvasText(ctx, title, 42, 138, 428, 42);

  ctx.fillStyle = '#574638';
  ctx.font = '500 20px "DM Sans", sans-serif';
  wrapCanvasText(ctx, subtitle, 42, 232, 428, 28);

  ctx.fillStyle = '#3E5C36';
  ctx.font = '700 18px "DM Sans", sans-serif';
  ctx.fillText(tech, 42, 308);

  return setupTexture(canvas, anisotropy);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = words[i] + ' ';
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, curY);
}
