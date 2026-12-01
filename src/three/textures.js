import * as THREE from 'three';

// Petit PRNG déterministe pour que les textures « peintes » soient stables.
function rng(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function toTexture(canvas, repeat = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

// Route façon lavis : papier gris, coups de brosse sèche, bords à l'encre, vibreurs rouges.
export function makeRoadTexture() {
  const W = 256;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const r = rng(11);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#E5E7EB';
  g.fillRect(22, 0, W - 44, H);
  // brosse sèche (traits verticaux qui bouclent)
  for (let i = 0; i < 320; i++) {
    const x = 24 + r() * (W - 48);
    const y = r() * H;
    const len = 30 + r() * 120;
    g.strokeStyle = `rgba(75,85,99,${0.05 + r() * 0.2})`;
    g.lineWidth = 0.5 + r() * 2.5;
    for (const off of [0, -H, H]) {
      g.beginPath();
      g.moveTo(x, y + off);
      g.lineTo(x + (r() - 0.5) * 5, y + len + off);
      g.stroke();
    }
  }
  // vibreurs rouge / blanc
  for (let y = 0; y < H; y += 64) {
    g.fillStyle = '#FF0000';
    g.fillRect(0, y, 20, 32);
    g.fillRect(W - 20, y, 20, 32);
  }
  // bords à l'encre, tremblés
  g.fillStyle = '#000';
  for (let y = 0; y < H; y += 2) {
    const w1 = 2.5 + Math.sin(y * 0.09) * 1.2 + r() * 1.2;
    const w2 = 2.5 + Math.cos(y * 0.07) * 1.2 + r() * 1.2;
    g.fillRect(20, y, w1, 2);
    g.fillRect(W - 20 - w2, y, w2, 2);
  }
  // pointillés centraux au pinceau
  for (let y = 40; y < H; y += 128) {
    g.fillStyle = 'rgba(0,0,0,.85)';
    g.beginPath();
    g.moveTo(126, y);
    g.quadraticCurveTo(131, y + 30, 128, y + 62);
    g.lineTo(125, y + 62);
    g.quadraticCurveTo(123, y + 30, 126, y);
    g.fill();
  }
  return toTexture(c, true);
}

export function makeCheckerTexture(cols = 14, rows = 2) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round((512 / cols) * rows);
  const g = c.getContext('2d');
  const s = 512 / cols;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      g.fillStyle = (x + y) % 2 ? '#000' : '#fff';
      g.fillRect(x * s, y * s, s, s);
    }
  return toTexture(c);
}

// Tache d'encre (fumée de dérapage)
export function makeBlotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = rng(3);
  for (let i = 0; i < 14; i++) {
    const x = 64 + (r() - 0.5) * 50;
    const y = 64 + (r() - 0.5) * 50;
    const rad = 14 + r() * 26;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, 'rgba(0,0,0,.55)');
    grd.addColorStop(0.6, 'rgba(0,0,0,.25)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  return toTexture(c);
}

export function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.9)');
  grd.addColorStop(0.5, 'rgba(0,0,0,.45)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return toTexture(c);
}

// Sceau hanko : carré rouge, kanji blanc, bords irréguliers.
export function makeHankoTexture(char = '速') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = rng(char.charCodeAt(0));
  g.fillStyle = '#FF0000';
  g.beginPath();
  g.moveTo(8 + r() * 4, 8 + r() * 4);
  g.lineTo(120 - r() * 4, 8 + r() * 4);
  g.lineTo(120 - r() * 4, 120 - r() * 4);
  g.lineTo(8 + r() * 4, 120 - r() * 4);
  g.closePath();
  g.fill();
  g.fillStyle = '#fff';
  g.font = '900 84px "Noto Serif JP", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(char, 64, 68);
  // usure du tampon
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.6})`;
    g.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 3);
  }
  return toTexture(c);
}
