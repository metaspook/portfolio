import * as THREE from 'three';

/** Creates a high-contrast silkscreen CanvasTexture for Arduino Uno R3 or ESP32 DevKit V1. */
export function createBoardSilkscreen(
  kind: 'arduino' | 'esp32',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (kind === 'arduino') {
      ctx.fillStyle = '#0e5d6b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Copper traces beneath solder mask
      ctx.strokeStyle = '#167d90';
      ctx.lineWidth = 4;
      for (let i = 0; i < 16; i++) {
        const x = 350 + i * 40;
        ctx.beginPath();
        ctx.moveTo(x, 60);
        ctx.lineTo(x, 200);
        ctx.lineTo(x + 18, 225);
        ctx.stroke();
      }
      for (let i = 0; i < 12; i++) {
        const x = 385 + i * 43;
        ctx.beginPath();
        ctx.moveTo(x, 708);
        ctx.lineTo(x, 560);
        ctx.stroke();
      }

      // Silkscreen branding
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText('UNO R3', 440, 290);
      ctx.font = 'bold 22px monospace';
      ctx.fillText('ATMEGA328P · 5V · 16MHz', 438, 326);

      // Crisp pin labels aligned right next to header sockets
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px monospace';
      ctx.textAlign = 'center';
      const topLabels = ['AREF', 'GND', '13', '12', '~11', '~10', '~9', '8', '7', '~6', '~5', '4', '~3', '2', 'TX', 'RX'];
      topLabels.forEach((lbl, idx) => {
        ctx.fillText(lbl, 353 + idx * 41, 108);
      });

      const powerLabels = ['RST', '3.3V', '5V', 'GND', 'GND', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
      powerLabels.forEach((lbl, idx) => {
        const x = idx < 6 ? 388 + idx * 42 : 684 + (idx - 6) * 42;
        ctx.fillText(lbl, x, 668);
      });

      // Header band highlight labels
      ctx.fillStyle = '#a5f3fc';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('DIGITAL (PWM ~)', 660, 138);
      ctx.fillText('POWER', 490, 640);
      ctx.fillText('ANALOG IN', 788, 640);

      // SMD LED markings
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('L', 255, 200);
      ctx.fillText('TX', 250, 244);
      ctx.fillText('RX', 250, 286);
      ctx.fillText('ON', 822, 224);
      ctx.fillText('ICSP', 885, 345);

      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
    } else {
      // ESP32 DevKit V1 matte charcoal PCB
      ctx.fillStyle = '#181c24';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#252c38';
      ctx.lineWidth = 3;
      for (let i = 0; i < 15; i++) {
        const y = 90 + i * 40;
        ctx.beginPath();
        ctx.moveTo(60, y);
        ctx.lineTo(220, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(800, y);
        ctx.lineTo(960, y);
        ctx.stroke();
      }

      // Gold edge rings
      ctx.fillStyle = '#eab308';
      for (let i = 0; i < 15; i++) {
        const y = 90 + i * 40;
        ctx.beginPath();
        ctx.arc(46, y, 8, 0, Math.PI * 2);
        ctx.arc(978, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // PCB Wi-Fi antenna trace
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(760, 200);
      ctx.lineTo(905, 200);
      ctx.lineTo(905, 250);
      ctx.lineTo(800, 250);
      ctx.lineTo(800, 300);
      ctx.lineTo(905, 300);
      ctx.lineTo(905, 350);
      ctx.lineTo(800, 350);
      ctx.lineTo(800, 400);
      ctx.lineTo(905, 400);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px monospace';
      ctx.fillText('ESP32', 360, 620);
      ctx.font = '20px monospace';
      ctx.fillText('DEVKIT V1 · 3.3V · Wi-Fi/BLE', 315, 660);

      ctx.font = 'bold 17px monospace';
      const leftPins = ['EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND', 'VIN'];
      const rightPins = ['D23', 'D22', 'TX0', 'RX0', 'D21', 'D19', 'D18', 'D5', 'TX2', 'RX2', 'D4', 'D2', 'D15', 'GND', '3V3'];
      leftPins.forEach((p, idx) => ctx.fillText(p, 74, 96 + idx * 40));
      rightPins.forEach((p, idx) => ctx.fillText(p, 902, 96 + idx * 40));
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Creates laser-etched brushed metal shield texture for ESP-WROOM-32. */
export function createEspShieldTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#aeb6c2';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESP-WROOM-32', 256, 220);
    ctx.font = '26px monospace';
    ctx.fillText('Wi-Fi + BT + BLE', 256, 275);
    ctx.font = '22px monospace';
    ctx.fillText('240 MHz DUAL CORE', 256, 325);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 125, 36, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Creates the 400-point breadboard top texture. */
export function createBreadboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e7e9ee';
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = '#d14343';
    ctx.fillRect(36, 28, 952, 6);
    ctx.fillRect(36, 444, 952, 6);
    ctx.fillStyle = '#2b6cb0';
    ctx.fillRect(36, 78, 952, 6);
    ctx.fillRect(36, 482, 952, 6);
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = '#d14343';
    ctx.fillText('+', 14, 40);
    ctx.fillText('+', 14, 456);
    ctx.fillStyle = '#2b6cb0';
    ctx.fillText('-', 14, 88);
    ctx.fillText('-', 14, 492);
    ctx.fillStyle = '#cbd0da';
    ctx.fillRect(0, 240, 1024, 32);
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 16px monospace';
    for (let col = 1; col <= 30; col += 5) {
      const x = 44 + (col - 1) * 32;
      ctx.fillText(String(col), x, 114);
      ctx.fillText(String(col), x, 415);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Creates dark anti-static ESD cutting mat grid texture. */
export function createWorkMatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#111622';
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 1024; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 1024);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1024, i);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 1024);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1024, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Creates soft radial contact shadow texture under grounded boards. */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Creates a dynamic CanvasTexture controller for the SSD1306 OLED screen. */
export function createOledDisplayCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  const drawLines = (lines: string[]) => {
    const key = lines.join('|');
    if (key === lastKey || !ctx) return;
    lastKey = key;
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(lines[0] ?? 'SSD1306 0x3C', 14, 24);
    ctx.fillRect(10, 32, 236, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px monospace';
    lines.slice(1).forEach((line, idx) => ctx.fillText(line, 14, 62 + idx * 28));
    texture.needsUpdate = true;
  };

  drawLines(['SSD1306 OLED', 'I2C: 0x3C OK', 'READY...']);
  return { texture, drawLines };
}

/** Creates a dynamic LCD CanvasTexture controller for the 3D Digital Multimeter. */
export function createMultimeterLcdCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  const draw = (mode: string, value: string, unit: string, sublabel: string) => {
    const key = `${mode}|${value}|${unit}|${sublabel}`;
    if (key === lastKey || !ctx) return;
    lastKey = key;

    // Classic backlit olive-sage LCD screen
    ctx.fillStyle = '#9aa88c';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#6f7c62';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 120);

    ctx.fillStyle = '#182015';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`MODE: ${mode}`, 14, 28);
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(value, 188, 86);
    ctx.textAlign = 'left';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(unit, 194, 82);
    ctx.font = '15px monospace';
    ctx.fillText(sublabel.slice(0, 24), 14, 112);

    texture.needsUpdate = true;
  };

  draw('DCV', '0.00', 'V DC', 'D13 → GND');
  return { texture, draw };
}

/** Creates printed dial scale labels for the 3D Digital Multimeter faceplate. */
export function createMultimeterFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 472, 472);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AUTO DMM', 256, 86);

    ctx.font = 'bold 28px monospace';
    ctx.fillStyle = '#facc15';
    ctx.fillText('DCV', 120, 210);
    ctx.fillText('mA', 390, 210);
    ctx.fillText('OHM', 120, 385);
    ctx.fillText('CONT', 390, 385);

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 295, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('V/Ω/mA', 160, 468);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('COM', 352, 468);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
