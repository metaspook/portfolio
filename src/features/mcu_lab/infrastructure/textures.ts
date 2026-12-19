import * as THREE from 'three';

/** Creates a high-detail silkscreen CanvasTexture for Arduino Uno R3 or ESP32 DevKit V1. */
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
      // Authentic Arduino Uno teal solder mask with subtle radial studio shading
      const grad = ctx.createLinearGradient(0, 0, 1024, 768);
      grad.addColorStop(0, '#096373');
      grad.addColorStop(0.5, '#0b5664');
      grad.addColorStop(1, '#084854');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle copper pour traces visible under solder mask
      ctx.strokeStyle = 'rgba(26, 138, 158, 0.55)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 16; i++) {
        const x = 350 + i * 41;
        ctx.beginPath();
        ctx.moveTo(x, 60);
        ctx.lineTo(x, 185);
        ctx.lineTo(x + (i % 2 === 0 ? -18 : 18), 230);
        ctx.lineTo(x + (i % 2 === 0 ? -18 : 18), 350);
        ctx.stroke();
      }
      for (let i = 0; i < 12; i++) {
        const x = 382 + i * 42;
        ctx.beginPath();
        ctx.moveTo(x, 708);
        ctx.lineTo(x, 560);
        ctx.lineTo(x - 16, 515);
        ctx.stroke();
      }

      // Ground plane outline ring
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

      // Authentic board branding & emblem
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('UNO', 460, 290);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(412, 272, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(372, 272, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = 'bold 20px monospace';
      ctx.fillText('R3  ·  MADE IN LAB', 462, 322);
      ctx.fillStyle = 'rgba(241,245,249,0.75)';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('ATmega328P  ·  5V  ·  16 MHz', 462, 348);

      // Header pin silkscreen numbers & bank brackets
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px monospace';
      ctx.textAlign = 'center';
      const topLabels = ['AREF', 'GND', '13', '12', '~11', '~10', '~9', '8', '7', '~6', '~5', '4', '~3', '2', 'TX→1', 'RX←0'];
      topLabels.forEach((lbl, idx) => {
        ctx.save();
        ctx.translate(351 + idx * 41, 118);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(lbl, 0, 5);
        ctx.restore();
      });

      const bottomLabels = ['IOREF', 'RESET', '3.3V', '5V', 'GND', 'GND', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
      bottomLabels.forEach((lbl, idx) => {
        const x = idx < 7 ? 344 + idx * 42 : 684 + (idx - 7) * 42;
        ctx.save();
        ctx.translate(x, 652);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(lbl, 0, 5);
        ctx.restore();
      });

      // Bank label plates
      ctx.fillStyle = '#a5f3fc';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('DIGITAL  (PWM ~)', 660, 178);
      ctx.fillText('POWER', 474, 594);
      ctx.fillText('ANALOG IN', 788, 594);

      // White divider box around PWM bank
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(336, 158);
      ctx.lineTo(975, 158);
      ctx.stroke();

      // SMD LED & ICSP silkscreen
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 17px monospace';
      ctx.fillText('L', 252, 198);
      ctx.fillText('TX', 246, 240);
      ctx.fillText('RX', 246, 282);
      ctx.fillText('ON', 820, 224);
      ctx.fillText('ICSP', 880, 318);
      ctx.fillText('RESET', 80, 146);

      // Gold mounting pad rings printed into silkscreen
      ctx.fillStyle = '#d4af37';
      [
        [68, 60],
        [68, 708],
        [956, 108],
        [956, 652],
      ].forEach(([mx, my]) => {
        ctx.beginPath();
        ctx.arc(mx, my, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#090b10';
        ctx.beginPath();
        ctx.arc(mx, my, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d4af37';
      });
    } else {
      // ESP32 DevKit V1 matte charcoal PCB
      ctx.fillStyle = '#171b24';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#262f3e';
      ctx.lineWidth = 3;
      for (let i = 0; i < 15; i++) {
        const y = 90 + i * 40;
        ctx.beginPath();
        ctx.moveTo(60, y);
        ctx.lineTo(240, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(780, y);
        ctx.lineTo(960, y);
        ctx.stroke();
      }

      ctx.fillStyle = '#eab308';
      for (let i = 0; i < 15; i++) {
        const y = 90 + i * 40;
        ctx.beginPath();
        ctx.arc(46, y, 8, 0, Math.PI * 2);
        ctx.arc(978, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = '#d4af37';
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

/** Creates subtle PCB roughness variation map so copper traces gleam softly under studio lighting. */
export function createPcbRoughnessMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#4a4a4a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const x = 175 + i * 20;
      ctx.beginPath();
      ctx.moveTo(x, 30);
      ctx.lineTo(x, 120);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** Creates laser-etched top label texture for the DIP-28 ATmega328P chip. */
export function createAtmegaLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#111419';
    ctx.fillRect(0, 0, 512, 128);
    // Semicircular orientation notch on left edge
    ctx.fillStyle = '#07090c';
    ctx.beginPath();
    ctx.arc(0, 64, 24, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    // Pin 1 dimple
    ctx.beginPath();
    ctx.arc(46, 98, 9, 0, Math.PI * 2);
    ctx.fill();
    // Laser-etched part number
    ctx.fillStyle = '#a3aab6';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('ATMEGA328P-PU', 100, 58);
    ctx.fillStyle = '#737b87';
    ctx.font = '20px monospace';
    ctx.fillText('2418  MICROCHIP  16MHz', 100, 92);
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

/** Creates a realistic 400-point solderless breadboard top plate texture with row/col printing. */
export function createBreadboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm cream ABS plastic instead of flat grey
    ctx.fillStyle = '#ece9e0';
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle molded edge darkening
    ctx.strokeStyle = '#d3cec2';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 1014, 502);

    // Power rail dividing grooves
    ctx.fillStyle = '#dedad0';
    ctx.fillRect(0, 98, 1024, 6);
    ctx.fillRect(0, 408, 1024, 6);

    // Red (+) and Blue (-) power rail stripes
    ctx.fillStyle = '#d93838';
    ctx.fillRect(42, 22, 940, 5);
    ctx.fillRect(42, 434, 940, 5);
    ctx.fillStyle = '#2663c7';
    ctx.fillRect(42, 82, 940, 5);
    ctx.fillRect(42, 488, 940, 5);

    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = '#d93838';
    ctx.fillText('+', 16, 36);
    ctx.fillText('+', 992, 36);
    ctx.fillText('+', 16, 448);
    ctx.fillText('+', 992, 448);
    ctx.fillStyle = '#2663c7';
    ctx.fillText('−', 16, 92);
    ctx.fillText('−', 992, 92);
    ctx.fillText('−', 16, 496);
    ctx.fillText('−', 992, 496);

    // Center DIP IC trough groove
    ctx.fillStyle = '#d5d1c6';
    ctx.fillRect(0, 238, 1024, 36);
    ctx.fillStyle = '#c5c0b4';
    ctx.fillRect(0, 238, 1024, 4);
    ctx.fillRect(0, 270, 1024, 4);

    // Crisp printed column numbers 1..30
    ctx.fillStyle = '#5f6470';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    for (let col = 1; col <= 30; col++) {
      if (col === 1 || col % 5 === 0) {
        const x = 66 + (col - 1) * 30.8;
        ctx.fillText(String(col), x, 120);
        ctx.fillText(String(col), x, 398);
      }
    }

    // Printed row letters a..e and f..j
    ctx.font = 'bold 13px monospace';
    ['a', 'b', 'c', 'd', 'e'].forEach((ch, i) => {
      const y = 140 + i * 20;
      ctx.fillText(ch, 26, y);
      ctx.fillText(ch, 998, y);
    });
    ['f', 'g', 'h', 'i', 'j'].forEach((ch, i) => {
      const y = 294 + i * 20;
      ctx.fillText(ch, 26, y);
      ctx.fillText(ch, 998, y);
    });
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
    ctx.fillStyle = '#111822';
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
