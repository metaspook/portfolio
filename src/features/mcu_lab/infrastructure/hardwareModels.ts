import * as THREE from 'three';
import { ARDUINO_PINS, type ComponentKind } from '../domain/circuitSchema';
import {
  createAtmegaLabelTexture,
  createBoardSilkscreen,
  createBreadboardTexture,
  createEspShieldTexture,
  createPcbRoughnessMap,
} from './textures';

export interface LedRig {
  domeMat: THREE.MeshPhysicalMaterial;
  coreMat: THREE.MeshStandardMaterial;
  halo: THREE.PointLight | null;
}

export interface ArduinoModel {
  group: THREE.Group;
  pin13LedMat: THREE.MeshStandardMaterial;
  txLedMat: THREE.MeshStandardMaterial;
  powerLedMat: THREE.MeshStandardMaterial;
}

export interface Esp32Model {
  group: THREE.Group;
  gpio2LedMat: THREE.MeshStandardMaterial;
  powerLedMat: THREE.MeshStandardMaterial;
}

export interface ServoModel {
  group: THREE.Group;
  hornPivot: THREE.Group;
}

export interface UltrasonicModel {
  group: THREE.Group;
  waveRings: THREE.Mesh[];
  targetBlock: THREE.Mesh;
}

export interface PotModel {
  group: THREE.Group;
  knobPivot: THREE.Group;
}

export interface ButtonModel {
  group: THREE.Group;
  plunger: THREE.Mesh;
}

export interface BuzzerModel {
  group: THREE.Group;
  ring: THREE.Mesh;
}

const _mat4 = new THREE.Matrix4();

function setShadow(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function createRoundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hd = d / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function addCornerStandoffs(group: THREE.Group, positions: [number, number][]) {
  const geo = new THREE.CylinderGeometry(0.115, 0.135, 0.14, 16);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.92,
    roughness: 0.22,
  });
  positions.forEach(([x, z]) => {
    const post = new THREE.Mesh(geo, mat);
    post.position.set(x, 0.07, z);
    group.add(post);
  });
}

/** Returns local [x, y, z] terminal offset for accurate jumper wire attachment. */
export function getComponentTerminalLocal(
  kind: ComponentKind,
  terminal: string
): [number, number, number] {
  switch (kind) {
    case 'led':
      return terminal === 'ANODE' ? [-1.86, 0.14, 0] : [0.14, 0.14, 0];
    case 'servo':
      return terminal === 'VCC'
        ? [-0.3, 0.35, 0.36]
        : terminal === 'GND'
          ? [0.0, 0.35, 0.36]
          : [0.3, 0.35, 0.36];
    case 'ultrasonic':
      return terminal === 'VCC'
        ? [-0.38, 0.15, 0]
        : terminal === 'TRIG'
          ? [-0.13, 0.15, 0]
          : terminal === 'ECHO'
            ? [0.13, 0.15, 0]
            : [0.38, 0.15, 0];
    case 'oled':
      return terminal === 'VCC'
        ? [-0.38, 0.15, 0.08]
        : terminal === 'GND'
          ? [-0.13, 0.15, 0.08]
          : terminal === 'SCL'
            ? [0.13, 0.15, 0.08]
            : [0.38, 0.15, 0.08];
    case 'dht22':
      return terminal === 'VCC'
        ? [-0.3, 0.15, 0]
        : terminal === 'DATA'
          ? [0, 0.15, 0]
          : [0.3, 0.15, 0];
    case 'pot':
      return terminal === 'VCC'
        ? [-0.28, 0.12, 0.45]
        : terminal === 'WIPER'
          ? [0, 0.12, 0.45]
          : [0.28, 0.12, 0.45];
    case 'button':
      return terminal === 'PIN1' ? [-0.32, 0.12, 0.34] : [0.32, 0.12, 0.34];
    case 'buzzer':
      return terminal === 'POS' ? [-0.18, 0.12, 0.4] : [0.18, 0.12, 0.4];
  }
}

/** Builds a studio-realistic Arduino Uno R3 with beveled PCB, DIP-28 chip, USB-B tongue, caps & visible socket pins. */
export function buildArduinoUno(maxAnisotropy: number): ArduinoModel {
  const group = new THREE.Group();
  const pcbW = 6.9;
  const pcbD = 5.3;
  const pcbH = 0.15;
  const baseY = 0.14;

  addCornerStandoffs(group, [
    [-2.98, -2.2],
    [2.98, -2.0],
    [-2.98, 2.2],
    [2.98, 1.95],
  ]);

  // Beveled fiberglass PCB core
  const pcbShape = createRoundedRectShape(pcbW, pcbD, 0.18);
  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
    depth: pcbH,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  pcbGeo.rotateX(Math.PI / 2);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0a4d59,
    roughness: 0.56,
    metalness: 0.12,
  });
  const pcbBody = new THREE.Mesh(pcbGeo, coreMat);
  pcbBody.position.y = baseY + pcbH;
  group.add(pcbBody);

  // High-resolution silkscreen plate flush atop the PCB
  const silk = createBoardSilkscreen('arduino', maxAnisotropy);
  const roughMap = createPcbRoughnessMap();
  const silkPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(pcbW - 0.08, pcbD - 0.08),
    new THREE.MeshPhysicalMaterial({
      map: silk,
      roughnessMap: roughMap,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  silkPlate.rotation.x = -Math.PI / 2;
  silkPlate.position.y = baseY + pcbH + 0.028;
  group.add(silkPlate);

  const deckY = baseY + pcbH + 0.028;

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd9dee5,
    metalness: 0.95,
    roughness: 0.18,
  });
  const brushedMat = new THREE.MeshStandardMaterial({
    color: 0xc2c8d1,
    metalness: 0.9,
    roughness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.94,
    roughness: 0.2,
  });
  const plasticDark = new THREE.MeshStandardMaterial({
    color: 0x161920,
    roughness: 0.68,
    metalness: 0.08,
  });

  // Realistic stainless USB-B port with inner cavity & white plastic tongue
  const usbShell = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.08, 1.24), brushedMat);
  usbShell.position.set(-2.98, deckY + 0.54, -0.84);
  const usbLip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.16, 1.32), metalMat);
  usbLip.position.set(-3.78, deckY + 0.54, -0.84);
  const usbCavity = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.78, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.95 })
  );
  usbCavity.position.set(-3.76, deckY + 0.54, -0.84);
  const usbTongue = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.26, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })
  );
  usbTongue.position.set(-3.7, deckY + 0.56, -0.84);
  group.add(usbShell, usbLip, usbCavity, usbTongue);

  // DC Barrel Jack with inner bore & brass center pin
  const dcJack = new THREE.Mesh(new THREE.BoxGeometry(1.44, 1.1, 0.94), plasticDark);
  dcJack.position.set(-2.86, deckY + 0.55, 1.54);
  const dcRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.14, 20),
    new THREE.MeshStandardMaterial({ color: 0x262b35, roughness: 0.5 })
  );
  dcRing.rotation.z = Math.PI / 2;
  dcRing.position.set(-3.58, deckY + 0.55, 1.54);
  const dcBore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0x06080b, roughness: 0.95 })
  );
  dcBore.rotation.z = Math.PI / 2;
  dcBore.position.set(-3.59, deckY + 0.55, 1.54);
  const dcCenterPin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 12), metalMat);
  dcCenterPin.rotation.z = Math.PI / 2;
  dcCenterPin.position.set(-3.54, deckY + 0.55, 1.54);
  group.add(dcJack, dcRing, dcBore, dcCenterPin);

  // Voltage Regulator (NCP1117 SOT-223) with silver heatsink tab
  const regBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.42), plasticDark);
  regBody.position.set(-1.95, deckY + 0.08, 1.02);
  const regTab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.28), metalMat);
  regTab.position.set(-1.95, deckY + 0.03, 0.72);
  group.add(regBody, regTab);

  // ATmega16U2 USB-to-Serial QFN chip near USB port
  const u2Chip = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.56), plasticDark);
  u2Chip.position.set(-1.75, deckY + 0.055, -0.84);
  group.add(u2Chip);

  // ATmega328P DIP-28 socket + laser-etched chip + 28 metallic legs
  const socket = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.2, 0.94), plasticDark);
  socket.position.set(1.02, deckY + 0.1, 0.84);
  const chipTex = createAtmegaLabelTexture(maxAnisotropy);
  const chipSide = new THREE.MeshStandardMaterial({ color: 0x101319, roughness: 0.48, metalness: 0.12 });
  const chipTop = new THREE.MeshStandardMaterial({ map: chipTex, roughness: 0.42, metalness: 0.08 });
  const atmega = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.22, 0.72), [
    chipSide, chipSide, chipTop, chipSide, chipSide, chipSide,
  ]);
  atmega.position.set(1.02, deckY + 0.28, 0.84);
  group.add(socket, atmega);

  const legGeo = new THREE.BoxGeometry(0.055, 0.26, 0.1);
  const icLegs = new THREE.InstancedMesh(legGeo, metalMat, 28);
  let idx = 0;
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 14; i++) {
      _mat4.makeTranslation(-0.48 + i * 0.23, deckY + 0.16, 0.84 + side * 0.4);
      icLegs.setMatrixAt(idx++, _mat4);
    }
  }
  icLegs.computeBoundingSphere();
  group.add(icLegs);

  // 16 MHz crystal oscillator & twin electrolytic capacitors with black polarity bands
  const crystal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.4), metalMat);
  crystal.position.set(-0.92, deckY + 0.14, 0.36);
  group.add(crystal);

  const capGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.64, 24);
  const capStripeGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.62, 10, 1, false, -0.5, 1.0);
  const capStripeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 });
  [
    [-1.4, 1.52],
    [-0.72, 1.52],
  ].forEach(([cx, cz]) => {
    const cap = new THREE.Mesh(capGeo, brushedMat);
    cap.position.set(cx, deckY + 0.32, cz);
    const stripe = new THREE.Mesh(capStripeGeo, capStripeMat);
    stripe.position.set(cx, deckY + 0.32, cz);
    group.add(cap, stripe);
  });

  // Ceramic SMD bypass caps & resistor arrays scattered along bus traces
  const smdGeo = new THREE.BoxGeometry(0.16, 0.08, 0.09);
  const smdTan = new THREE.MeshStandardMaterial({ color: 0xc29a5b, roughness: 0.45 });
  const smds = new THREE.InstancedMesh(smdGeo, smdTan, 10);
  [
    [-1.2, -0.35], [-1.2, -0.15], [0.1, -1.2], [0.45, -1.2], [1.1, -1.35],
    [1.6, -1.15], [0.25, 0.05], [1.3, -0.15], [-0.4, 0.9], [1.9, -0.5],
  ].forEach(([sx, sz], i) => {
    _mat4.makeTranslation(sx, deckY + 0.04, sz);
    smds.setMatrixAt(i, _mat4);
  });
  smds.computeBoundingSphere();
  group.add(smds);

  // Tactile reset button with silver crimped housing & red cap
  const btnBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), plasticDark);
  btnBase.position.set(-2.54, deckY + 0.1, -1.96);
  const btnFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), metalMat);
  btnFrame.position.set(-2.54, deckY + 0.22, -1.96);
  const btnCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.18, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 })
  );
  btnCap.position.set(-2.54, deckY + 0.29, -1.96);
  group.add(btnBase, btnFrame, btnCap);

  // Split black female header banks
  const digitalHighBlock = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.48, 0.34), plasticDark);
  digitalHighBlock.position.set(-0.08, deckY + 0.24, -2.26);
  const digitalLowBlock = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.48, 0.34), plasticDark);
  digitalLowBlock.position.set(2.28, deckY + 0.24, -2.26);
  const powerBlock = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.48, 0.34), plasticDark);
  powerBlock.position.set(-0.26, deckY + 0.24, 2.26);
  const analogBlock = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.34), plasticDark);
  analogBlock.position.set(1.84, deckY + 0.24, 2.26);
  group.add(digitalHighBlock, digitalLowBlock, powerBlock, analogBlock);

  // Visible brass socket collars + deep black holes + raised inner metal contacts for EVERY Arduino pin
  const collarGeo = new THREE.BoxGeometry(0.18, 0.04, 0.18);
  const holeGeo = new THREE.BoxGeometry(0.11, 0.05, 0.11);
  const shaftGeo = new THREE.BoxGeometry(0.055, 0.16, 0.055);
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.96 });

  const collars = new THREE.InstancedMesh(collarGeo, goldMat, ARDUINO_PINS.length);
  const holes = new THREE.InstancedMesh(holeGeo, holeMat, ARDUINO_PINS.length);
  const shafts = new THREE.InstancedMesh(shaftGeo, metalMat, ARDUINO_PINS.length);
  ARDUINO_PINS.forEach((pin, i) => {
    _mat4.makeTranslation(pin.local[0], deckY + 0.485, pin.local[2]);
    collars.setMatrixAt(i, _mat4);
    _mat4.makeTranslation(pin.local[0], deckY + 0.492, pin.local[2]);
    holes.setMatrixAt(i, _mat4);
    _mat4.makeTranslation(pin.local[0], deckY + 0.46, pin.local[2]);
    shafts.setMatrixAt(i, _mat4);
  });
  collars.computeBoundingSphere();
  holes.computeBoundingSphere();
  shafts.computeBoundingSphere();
  group.add(collars, holes, shafts);

  // 2x3 ICSP male header pins
  const icspBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.82), plasticDark);
  icspBase.position.set(2.82, deckY + 0.07, 0.05);
  group.add(icspBase);
  const icspPinGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.56, 8);
  const icspPins = new THREE.InstancedMesh(icspPinGeo, goldMat, 6);
  let k = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      _mat4.makeTranslation(2.7 + c * 0.24, deckY + 0.28, -0.2 + r * 0.24);
      icspPins.setMatrixAt(k++, _mat4);
    }
  }
  icspPins.computeBoundingSphere();
  group.add(icspPins);

  // Onboard SMD LEDs
  const powerLedMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });
  const powerLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.12), powerLedMat);
  powerLed.position.set(2.15, deckY + 0.04, -0.78);

  const pin13LedMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.1,
    roughness: 0.2,
  });
  const pin13Led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.12), pin13LedMat);
  pin13Led.position.set(-1.35, deckY + 0.04, -1.35);

  const txLedMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.15,
    roughness: 0.2,
  });
  const txLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.12), txLedMat);
  txLed.position.set(-1.35, deckY + 0.04, -1.02);
  group.add(powerLed, pin13Led, txLed);

  setShadow(group, true, true);
  return { group, pin13LedMat, txLedMat, powerLedMat };
}

/** Builds a detailed ESP32 DevKit V1 with beveled PCB, gold header pins, and RF shield. */
export function buildEsp32DevKit(maxAnisotropy: number): Esp32Model {
  const group = new THREE.Group();
  const pcbW = 5.4;
  const pcbD = 2.85;
  const pcbH = 0.14;
  const baseY = 0.4;

  const pcbShape = createRoundedRectShape(pcbW, pcbD, 0.12);
  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
    depth: pcbH,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  pcbGeo.rotateX(Math.PI / 2);
  const pcbMesh = new THREE.Mesh(
    pcbGeo,
    new THREE.MeshStandardMaterial({ color: 0x131720, roughness: 0.62, metalness: 0.12 })
  );
  pcbMesh.position.y = baseY + pcbH;
  group.add(pcbMesh);

  const silk = createBoardSilkscreen('esp32', maxAnisotropy);
  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(pcbW - 0.08, pcbD - 0.08),
    new THREE.MeshPhysicalMaterial({
      map: silk,
      roughness: 0.42,
      clearcoat: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = baseY + pcbH + 0.024;
  group.add(topPlate);

  const deckY = baseY + pcbH + 0.024;
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.94, roughness: 0.2 });
  const pinGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.72, 8);
  const pins = new THREE.InstancedMesh(pinGeo, goldMat, 30);
  const padGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.03, 12);
  const pads = new THREE.InstancedMesh(padGeo, goldMat, 30);
  let pIdx = 0;
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 15; i++) {
      const x = -2.22 + i * 0.315;
      const z = side * 1.18;
      _mat4.makeTranslation(x, 0.36, z);
      pins.setMatrixAt(pIdx, _mat4);
      _mat4.makeTranslation(x, deckY + 0.015, z);
      pads.setMatrixAt(pIdx, _mat4);
      pIdx++;
    }
  }
  pins.computeBoundingSphere();
  pads.computeBoundingSphere();
  group.add(pins, pads);

  const plasticDark = new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.78 });
  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.14, 0.2), plasticDark);
    strip.position.set(0, baseY - 0.07, side * 1.18);
    group.add(strip);
  }

  const shieldTex = createEspShieldTexture(maxAnisotropy);
  const shieldSideMat = new THREE.MeshStandardMaterial({ color: 0xb7beca, metalness: 0.9, roughness: 0.24 });
  const shieldTopMat = new THREE.MeshStandardMaterial({ map: shieldTex, metalness: 0.85, roughness: 0.28 });
  const rfCan = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 1.8), [
    shieldSideMat, shieldSideMat, shieldTopMat, shieldSideMat, shieldSideMat, shieldSideMat,
  ]);
  rfCan.position.set(0.65, deckY + 0.17, 0);
  group.add(rfCan);

  const antSubstrate = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.04, 1.72),
    new THREE.MeshStandardMaterial({ color: 0x141821, roughness: 0.5 })
  );
  antSubstrate.position.set(2.02, deckY + 0.02, 0);
  group.add(antSubstrate);

  const usbShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.28, 0.76),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.94, roughness: 0.2 })
  );
  usbShell.position.set(-2.55, deckY + 0.14, 0);
  group.add(usbShell);

  for (const zOff of [-0.72, 0.72]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.3), plasticDark);
    sw.position.set(-2.05, deckY + 0.08, zOff);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 })
    );
    cap.position.set(-2.05, deckY + 0.18, zOff);
    group.add(sw, cap);
  }

  const cp2102 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.54), plasticDark);
  cp2102.position.set(-1.35, deckY + 0.05, 0.15);
  const ams1117 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.44), plasticDark);
  ams1117.position.set(-1.15, deckY + 0.07, -0.68);
  group.add(cp2102, ams1117);

  const powerLedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });
  const pwrLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.1), powerLedMat);
  pwrLed.position.set(-1.7, deckY + 0.035, -0.25);

  const gpio2LedMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x3b82f6,
    emissiveIntensity: 0.1,
    roughness: 0.2,
  });
  const g2Led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.1), gpio2LedMat);
  g2Led.position.set(-1.7, deckY + 0.035, 0.35);
  group.add(pwrLed, g2Led);

  setShadow(group, true, true);
  return { group, gpio2LedMat, powerLedMat };
}

/** Builds a realistic beveled 400-point solderless breadboard with dovetail tabs, power rails & recessed silver spring clips. */
export function buildBreadboard(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const bbW = 8.4;
  const bbD = 4.28;
  const bbH = 0.6;

  // Molded warm cream ABS body with chamfered edges
  const bodyShape = createRoundedRectShape(bbW, bbD, 0.1);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: bbH - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  bodyGeo.rotateX(Math.PI / 2);
  const absMat = new THREE.MeshStandardMaterial({
    color: 0xe6e2d8,
    roughness: 0.56,
    metalness: 0.04,
  });
  const body = new THREE.Mesh(bodyGeo, absMat);
  body.position.y = bbH;
  group.add(body);

  // Subtle side interlocking dovetail tabs (like real MB-102 breadboards)
  const tabGeo = new THREE.BoxGeometry(0.24, 0.42, 0.42);
  [-1.2, 0, 1.2].forEach((zOff) => {
    const tab = new THREE.Mesh(tabGeo, absMat);
    tab.position.set(-bbW / 2 - 0.09, 0.25, zOff);
    group.add(tab);
  });

  // Bottom dark rubber/foam adhesive pad rim
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(bbW - 0.14, 0.04, bbD - 0.14),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
  );
  pad.position.y = 0.02;
  group.add(pad);

  // Crisp printed top plate texture (row letters, col numbers, +/- stripes)
  const topTex = createBreadboardTexture(maxAnisotropy);
  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(bbW - 0.08, bbD - 0.08),
    new THREE.MeshStandardMaterial({
      map: topTex,
      roughness: 0.54,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = bbH + 0.041;
  group.add(topPlate);

  // Instanced tie-point dark recesses + glistening silver spring-clip contacts
  const socketRowsZ = [-0.95, -0.78, -0.61, -0.44, -0.27, 0.27, 0.44, 0.61, 0.78, 0.95];
  const cols = 30;
  const totalMain = socketRowsZ.length * cols;
  const railZ = [-1.85, -1.62, 1.62, 1.85];
  const railCols = 25;
  const totalRail = railZ.length * railCols;
  const totalHoles = totalMain + totalRail;

  const holeGeo = new THREE.BoxGeometry(0.11, 0.02, 0.11);
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x1a1f29, roughness: 0.92 });
  const clipGeo = new THREE.BoxGeometry(0.05, 0.022, 0.075);
  const clipMat = new THREE.MeshStandardMaterial({ color: 0xb8c0cc, metalness: 0.92, roughness: 0.25 });

  const holes = new THREE.InstancedMesh(holeGeo, holeMat, totalHoles);
  const clips = new THREE.InstancedMesh(clipGeo, clipMat, totalHoles);
  let idx = 0;

  for (let c = 0; c < cols; c++) {
    const x = -3.65 + c * 0.252;
    for (const z of socketRowsZ) {
      _mat4.makeTranslation(x, bbH + 0.048, z);
      holes.setMatrixAt(idx, _mat4);
      _mat4.makeTranslation(x, bbH + 0.043, z);
      clips.setMatrixAt(idx, _mat4);
      idx++;
    }
  }
  for (let c = 0; c < railCols; c++) {
    const groupGap = Math.floor(c / 5) * 0.12;
    const x = -3.45 + c * 0.26 + groupGap;
    for (const z of railZ) {
      _mat4.makeTranslation(x, bbH + 0.048, z);
      holes.setMatrixAt(idx, _mat4);
      _mat4.makeTranslation(x, bbH + 0.043, z);
      clips.setMatrixAt(idx, _mat4);
      idx++;
    }
  }
  holes.computeBoundingSphere();
  clips.computeBoundingSphere();
  group.add(holes, clips);

  setShadow(group, true, true);
  return group;
}

/** Builds a 5mm LED + axial 220Ω resistor assembly. */
export function buildLedWithResistor(
  isSoftwareGl: boolean,
  hexColor = '#3b82f6'
): { group: THREE.Group; rig: LedRig } {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.94, roughness: 0.2 });

  const legGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8);
  const anode = new THREE.Mesh(legGeo, metalMat);
  anode.position.set(-0.14, 0.36, 0);
  const cathode = new THREE.Mesh(legGeo, metalMat);
  cathode.position.set(0.14, 0.36, 0);
  group.add(anode, cathode);

  const colorObj = new THREE.Color(hexColor);
  const coreMat = new THREE.MeshStandardMaterial({
    color: colorObj,
    emissive: colorObj,
    emissiveIntensity: 0.15,
    roughness: 0.2,
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.24, 12), coreMat);
  core.position.set(0, 0.85, 0);
  group.add(core);

  const domeMat = new THREE.MeshPhysicalMaterial({
    color: colorObj.clone().lerp(new THREE.Color('#ffffff'), 0.35),
    emissive: colorObj,
    emissiveIntensity: 0.05,
    roughness: 0.08,
    clearcoat: 1.0,
    transmission: isSoftwareGl ? 0 : 0.82,
    transparent: true,
    opacity: isSoftwareGl ? 0.56 : 1.0,
    ior: 1.5,
    thickness: 0.35,
    depthWrite: false,
  });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 20), domeMat);
  rim.position.y = 0.72;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.42, 20), domeMat);
  barrel.position.y = 0.96;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat
  );
  cap.position.y = 1.17;
  cap.renderOrder = 2;
  barrel.renderOrder = 2;
  group.add(rim, barrel, cap);

  // Axial 220Ω resistor
  const resGroup = new THREE.Group();
  resGroup.position.set(-1.18, 0.22, 0);
  const resBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.72, 16),
    new THREE.MeshStandardMaterial({ color: 0xd6b78d, roughness: 0.55 })
  );
  resBody.rotation.z = Math.PI / 2;
  resGroup.add(resBody);

  [
    { x: -0.22, color: 0xdc2626 },
    { x: -0.09, color: 0xdc2626 },
    { x: 0.04, color: 0x78350f },
    { x: 0.22, color: 0xca8a04 },
  ].forEach((b) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.055, 16),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.45 })
    );
    band.rotation.z = Math.PI / 2;
    band.position.x = b.x;
    resGroup.add(band);
  });

  for (const dir of [-1, 1]) {
    const horiz = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), metalMat);
    horiz.rotation.z = Math.PI / 2;
    horiz.position.set(dir * 0.52, 0, 0);
    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 8), metalMat);
    vert.position.set(dir * 0.68, -0.11, 0);
    resGroup.add(horiz, vert);
  }
  group.add(resGroup);

  const halo = isSoftwareGl ? null : new THREE.PointLight(colorObj, 0, 5.5, 2);
  if (halo) {
    halo.position.set(0, 1.35, 0);
    group.add(halo);
  }

  return { group, rig: { domeMat, coreMat, halo } };
}

/** Builds an animated SG90 micro servo. */
export function buildSg90Servo(isSoftwareGl: boolean): ServoModel {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    roughness: 0.22,
    clearcoat: 0.6,
    transparent: true,
    opacity: isSoftwareGl ? 0.85 : 0.92,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.38, 0.72), bodyMat);
  body.position.y = 0.69;
  const ears = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.72), bodyMat);
  ears.position.y = 1.02;
  const gearBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 20), bodyMat);
  gearBoss.position.set(0.34, 1.48, 0);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.2, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
  );
  shaft.position.set(0.34, 1.66, 0);
  group.add(body, ears, gearBoss, shaft);

  const hornPivot = new THREE.Group();
  hornPivot.position.set(0.34, 1.72, 0);
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16), hornMat);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.22), hornMat);
  arm.position.set(0.55, 0, 0);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12), hornMat);
  tip.position.set(1.16, 0, 0);
  hornPivot.add(hub, arm, tip);
  group.add(hornPivot);

  setShadow(group, true, true);
  return { group, hornPivot };
}

/** Builds an HC-SR04 ultrasonic sensor with acoustic rings & target block. */
export function buildUltrasonicSensor(): UltrasonicModel {
  const group = new THREE.Group();
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 1.2, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.45 })
  );
  pcb.position.y = 0.85;
  group.add(pcb);

  const metalMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.92, roughness: 0.22 });
  const meshFace = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  for (const xOff of [-0.72, 0.72]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.65, 24), metalMat);
    can.rotation.x = Math.PI / 2;
    can.position.set(xOff, 0.85, 0.4);
    const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24), meshFace);
    grille.rotation.x = Math.PI / 2;
    grille.position.set(xOff, 0.85, 0.72);
    group.add(can, grille);
  }

  const pinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.2 });
  for (let i = 0; i < 4; i++) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.45, 8), pinMat);
    pin.position.set(-0.375 + i * 0.25, 0.16, 0);
    group.add(pin);
  }

  const waveRings: THREE.Mesh[] = [];
  const ringGeo = new THREE.TorusGeometry(0.45, 0.024, 8, 32);
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, mat);
    ring.position.set(0, 0.85, 1.2 + i * 0.9);
    waveRings.push(ring);
    group.add(ring);
  }

  const targetBlock = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.6, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
  );
  targetBlock.position.set(0, 0.8, 3.6);
  group.add(targetBlock);

  setShadow(group, true, true);
  return { group, waveRings, targetBlock };
}

/** Builds a 0.96" I2C OLED display driven by a dynamic CanvasTexture. */
export function buildOledModule(oledTexture: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 1.55, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.48 })
  );
  pcb.position.y = 0.95;
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.08, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.25 })
  );
  bezel.position.set(0, 0.9, 0.08);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.82),
    new THREE.MeshStandardMaterial({
      map: oledTexture,
      emissiveMap: oledTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.18,
    })
  );
  screen.position.set(0, 0.91, 0.156);
  group.add(pcb, bezel, screen);

  const pinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.2 });
  for (let i = 0; i < 4; i++) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 8), pinMat);
    pin.position.set(-0.375 + i * 0.25, 0.14, 0);
    group.add(pin);
  }
  setShadow(group, true, true);
  return group;
}

/** Builds a DHT22 temperature/humidity sensor module. */
export function buildDht22Module(): THREE.Group {
  const group = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.4, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 })
  );
  housing.position.y = 0.98;
  group.add(housing);

  const slotMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.04), slotMat);
      slot.position.set(-0.26 + c * 0.26, 0.72 + r * 0.28, 0.275);
      group.add(slot);
    }
  }
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.2 });
  for (let i = 0; i < 4; i++) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.48, 8), pinMat);
    pin.position.set(-0.3 + i * 0.2, 0.18, 0);
    group.add(pin);
  }
  setShadow(group, true, true);
  return group;
}

/** Builds a rotary 10 kΩ potentiometer. */
export function buildPotentiometer(): PotModel {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.5, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 })
  );
  base.position.y = 0.25;
  group.add(base);

  const knobPivot = new THREE.Group();
  knobPivot.position.y = 0.5;
  const knob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.72, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52 })
  );
  knob.position.y = 0.36;
  const indicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.06, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  indicator.position.set(0, 0.73, -0.14);
  knobPivot.add(knob, indicator);
  group.add(knobPivot);
  setShadow(group, true, true);
  return { group, knobPivot };
}

/** Builds a realistic tactile momentary push button with rivets, pins, and directly pressable plunger. */
export function buildPushButton(compId: string): ButtonModel {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.32, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.65 })
  );
  base.position.y = 0.16;

  const metalMat = new THREE.MeshStandardMaterial({ color: 0xcfd6df, metalness: 0.9, roughness: 0.26 });
  const metalPlate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.8), metalMat);
  metalPlate.position.y = 0.34;

  // Four corner crimped rivets
  [[-0.31, -0.31], [0.31, -0.31], [-0.31, 0.31], [0.31, 0.31]].forEach(([rx, rz]) => {
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 10), metalMat);
    rivet.position.set(rx, 0.38, rz);
    group.add(rivet);
  });

  // Bent silver legs
  const legGeo = new THREE.BoxGeometry(0.06, 0.2, 0.08);
  [[-0.32, -0.42], [0.32, -0.42], [-0.32, 0.42], [0.32, 0.42]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, metalMat);
    leg.position.set(lx, 0.08, lz);
    group.add(leg);
  });

  const plunger = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.26, 0.26, 20),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.34 })
  );
  plunger.position.y = 0.48;
  // Tagged specifically so clicking the cap presses the button instead of dragging it
  plunger.userData.buttonPlungerId = compId;
  group.add(base, metalPlate, plunger);
  setShadow(group, true, true);
  return { group, plunger };
}

/** Builds an active piezo buzzer with sound wave ring indicator. */
export function buildPiezoBuzzer(): BuzzerModel {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.56, 24),
    new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.48 })
  );
  body.position.y = 0.28;
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.25 })
  );
  hole.position.y = 0.56;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.028, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0, depthWrite: false })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.65;
  group.add(body, hole, ring);
  setShadow(group, true, true);
  return { group, ring };
}

/** Builds a smooth jumper wire with black Dupont connector housings and draggable endpoint handles. */
export function buildJumperWireWithPlugs(
  start: THREE.Vector3,
  end: THREE.Vector3,
  hexColor: string,
  arcHeight: number,
  wireId: string,
  selected: boolean
): THREE.Group {
  const group = new THREE.Group();
  const mid1 = new THREE.Vector3().lerpVectors(start, end, 0.28);
  const mid2 = new THREE.Vector3().lerpVectors(start, end, 0.72);
  mid1.y = Math.max(start.y, end.y) + arcHeight;
  mid2.y = Math.max(start.y, end.y) + arcHeight;

  const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, end]);
  const geo = new THREE.TubeGeometry(curve, 24, selected ? 0.058 : 0.045, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color: hexColor,
    emissive: selected ? new THREE.Color(hexColor) : new THREE.Color(0x000000),
    emissiveIntensity: selected ? 0.55 : 0,
    roughness: 0.38,
    metalness: 0.08,
  });
  const tube = new THREE.Mesh(geo, mat);
  tube.castShadow = true;
  tube.userData.wireId = wireId;
  group.add(tube);

  // Dupont connector housings on both ends
  const plugMat = new THREE.MeshStandardMaterial({
    color: selected ? 0x3b82f6 : 0x161922,
    roughness: 0.55,
  });
  const plugGeo = new THREE.BoxGeometry(0.16, 0.34, 0.16);

  const startPlug = new THREE.Mesh(plugGeo, plugMat);
  startPlug.position.set(start.x, start.y + 0.13, start.z);
  startPlug.userData.wireHandle = { wireId, end: 'pin' };

  const endPlug = new THREE.Mesh(plugGeo, plugMat);
  endPlug.position.set(end.x, end.y + 0.13, end.z);
  endPlug.userData.wireHandle = { wireId, end: 'terminal' };

  group.add(startPlug, endPlug);
  return group;
}
