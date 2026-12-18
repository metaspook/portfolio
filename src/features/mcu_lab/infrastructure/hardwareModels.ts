import * as THREE from 'three';
import {
  ARDUINO_PINS,
  ESP32_PINS,
  type ComponentKind,
} from '../domain/circuitSchema';
import {
  createBoardSilkscreen,
  createBreadboardTexture,
  createEspShieldTexture,
  createMultimeterFaceTexture,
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

export interface MultimeterModel {
  group: THREE.Group;
  dialPivot: THREE.Group;
  redJackWorldOffset: THREE.Vector3;
  blackJackWorldOffset: THREE.Vector3;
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

function addCornerStandoffs(group: THREE.Group, positions: [number, number][]) {
  const geo = new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.9,
    roughness: 0.25,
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

/** Builds a detailed Arduino Uno R3 with visible socket pins, collars, and 2x3 ICSP pins. */
export function buildArduinoUno(maxAnisotropy: number): ArduinoModel {
  const group = new THREE.Group();
  const pcbW = 6.8;
  const pcbD = 5.3;
  const pcbH = 0.16;
  const baseY = 0.14;

  addCornerStandoffs(group, [
    [-2.95, -2.2],
    [2.95, -2.2],
    [-2.95, 2.2],
    [2.95, 2.2],
  ]);

  const silk = createBoardSilkscreen('arduino', maxAnisotropy);
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x0b4c57, roughness: 0.55, metalness: 0.1 });
  const topMat = new THREE.MeshStandardMaterial({ map: silk, roughness: 0.42, metalness: 0.08 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, pcbH, pcbD), [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  pcb.position.y = baseY + pcbH / 2;
  group.add(pcb);

  const deckY = baseY + pcbH;

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.92,
    roughness: 0.22,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.92,
    roughness: 0.22,
  });
  const plasticDark = new THREE.MeshStandardMaterial({
    color: 0x171a21,
    roughness: 0.72,
    metalness: 0.08,
  });

  // USB-B Port
  const usbShell = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.05, 1.2), metalMat);
  usbShell.position.set(-2.95, deckY + 0.525, -0.85);
  group.add(usbShell);
  const usbRecess = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.72, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
  );
  usbRecess.position.set(-3.72, deckY + 0.525, -0.85);
  group.add(usbRecess);

  // DC Barrel Jack
  const dcJack = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.08, 0.92), plasticDark);
  dcJack.position.set(-2.85, deckY + 0.54, 1.55);
  group.add(dcJack);
  const dcHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16),
    new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.9 })
  );
  dcHole.rotation.z = Math.PI / 2;
  dcHole.position.set(-3.5, deckY + 0.54, 1.55);
  group.add(dcHole);

  // ATmega328P DIP-28 socket + IC + legs
  const socket = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 0.88), plasticDark);
  socket.position.set(1.05, deckY + 0.09, 0.82);
  group.add(socket);
  const atmega = new THREE.Mesh(
    new THREE.BoxGeometry(3.25, 0.2, 0.68),
    new THREE.MeshStandardMaterial({ color: 0x101218, roughness: 0.45, metalness: 0.12 })
  );
  atmega.position.set(1.05, deckY + 0.26, 0.82);
  group.add(atmega);

  const legGeo = new THREE.BoxGeometry(0.06, 0.24, 0.1);
  const icLegs = new THREE.InstancedMesh(legGeo, metalMat, 28);
  let idx = 0;
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 14; i++) {
      _mat4.makeTranslation(-0.45 + i * 0.23, deckY + 0.14, 0.82 + side * 0.38);
      icLegs.setMatrixAt(idx++, _mat4);
    }
  }
  icLegs.computeBoundingSphere();
  group.add(icLegs);

  // 16 MHz crystal & capacitors
  const crystal = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.38), metalMat);
  crystal.position.set(-0.85, deckY + 0.14, 0.4);
  group.add(crystal);
  const capGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.62, 16);
  const cap1 = new THREE.Mesh(capGeo, metalMat);
  cap1.position.set(-1.35, deckY + 0.31, 1.5);
  const cap2 = new THREE.Mesh(capGeo, metalMat);
  cap2.position.set(-0.7, deckY + 0.31, 1.5);
  group.add(cap1, cap2);

  // Reset button
  const btnBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.58), plasticDark);
  btnBase.position.set(-2.5, deckY + 0.11, -1.95);
  const btnCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
  );
  btnCap.position.set(-2.5, deckY + 0.26, -1.95);
  group.add(btnBase, btnCap);

  // Split black female header housings with clear spacing between banks
  const digitalBlock = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.46, 0.34), plasticDark);
  digitalBlock.position.set(-0.08, deckY + 0.23, -2.28);
  const digitalLowBlock = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.46, 0.34), plasticDark);
  digitalLowBlock.position.set(2.28, deckY + 0.23, -2.28);
  const powerBlock = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.46, 0.34), plasticDark);
  powerBlock.position.set(-0.12, deckY + 0.23, 2.28);
  const analogBlock = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.46, 0.34), plasticDark);
  analogBlock.position.set(1.84, deckY + 0.23, 2.28);
  group.add(digitalBlock, digitalLowBlock, powerBlock, analogBlock);

  // Clearly visible metallic socket collars + dark holes + brass pins for EVERY pin
  const collarGeo = new THREE.BoxGeometry(0.17, 0.04, 0.17);
  const holeGeo = new THREE.BoxGeometry(0.1, 0.05, 0.1);
  const pinShaftGeo = new THREE.BoxGeometry(0.055, 0.18, 0.055);
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.95 });

  const collars = new THREE.InstancedMesh(collarGeo, goldMat, ARDUINO_PINS.length);
  const holes = new THREE.InstancedMesh(holeGeo, holeMat, ARDUINO_PINS.length);
  const shafts = new THREE.InstancedMesh(pinShaftGeo, metalMat, ARDUINO_PINS.length);

  ARDUINO_PINS.forEach((pin, i) => {
    _mat4.makeTranslation(pin.local[0], deckY + 0.465, pin.local[2]);
    collars.setMatrixAt(i, _mat4);
    _mat4.makeTranslation(pin.local[0], deckY + 0.472, pin.local[2]);
    holes.setMatrixAt(i, _mat4);
    // Visible raised contact tip inside each socket
    _mat4.makeTranslation(pin.local[0], deckY + 0.46, pin.local[2]);
    shafts.setMatrixAt(i, _mat4);
  });
  collars.computeBoundingSphere();
  holes.computeBoundingSphere();
  shafts.computeBoundingSphere();
  group.add(collars, holes, shafts);

  // 2x3 ICSP male header pins on the right edge (bright brass)
  const icspBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.82), plasticDark);
  icspBase.position.set(2.82, deckY + 0.07, 0.05);
  group.add(icspBase);
  const icspPinGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.56, 8);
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
    emissiveIntensity: 1.8,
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

/** Builds a detailed ESP32 DevKit V1 with visible top-and-bottom gold header pins. */
export function buildEsp32DevKit(maxAnisotropy: number): Esp32Model {
  const group = new THREE.Group();
  const pcbW = 5.4;
  const pcbD = 2.85;
  const pcbH = 0.16;
  const baseY = 0.42;

  const silk = createBoardSilkscreen('esp32', maxAnisotropy);
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.65, metalness: 0.1 });
  const topMat = new THREE.MeshStandardMaterial({ map: silk, roughness: 0.48, metalness: 0.1 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, pcbH, pcbD), [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  pcb.position.y = baseY + pcbH / 2;
  group.add(pcb);

  const deckY = baseY + pcbH;
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.94,
    roughness: 0.2,
  });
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

  // Subtle black plastic strip beneath pins
  const plasticDark = new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.78 });
  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.14, 0.2), plasticDark);
    strip.position.set(0, baseY - 0.07, side * 1.18);
    group.add(strip);
  }

  // Highlighted usable pin sockets
  void ESP32_PINS;

  const shieldTex = createEspShieldTexture(maxAnisotropy);
  const shieldSideMat = new THREE.MeshStandardMaterial({ color: 0xb7beca, metalness: 0.9, roughness: 0.24 });
  const shieldTopMat = new THREE.MeshStandardMaterial({ map: shieldTex, metalness: 0.85, roughness: 0.28 });
  const rfCan = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 1.8), [
    shieldSideMat,
    shieldSideMat,
    shieldTopMat,
    shieldSideMat,
    shieldSideMat,
    shieldSideMat,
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

/** Builds a 400-point breadboard with instanced tie-point holes. */
export function buildBreadboard(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const bbW = 8.4;
  const bbD = 4.2;
  const bbH = 0.6;

  const tex = createBreadboardTexture(maxAnisotropy);
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xd8dbe2, roughness: 0.62 });
  const topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.56 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(bbW, bbH, bbD), [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  body.position.y = bbH / 2;
  group.add(body);

  const holeGeo = new THREE.BoxGeometry(0.09, 0.02, 0.09);
  const holeMat = new THREE.MeshStandardMaterial({
    color: 0x1e2430,
    roughness: 0.9,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const rowsZ = [-1.05, -0.8, -0.55, -0.3, 0.3, 0.55, 0.8, 1.05];
  const cols = 28;
  const holes = new THREE.InstancedMesh(holeGeo, holeMat, rowsZ.length * cols);
  let idx = 0;
  for (let c = 0; c < cols; c++) {
    const x = -3.72 + c * 0.275;
    for (const z of rowsZ) {
      _mat4.makeTranslation(x, bbH + 0.008, z);
      holes.setMatrixAt(idx++, _mat4);
    }
  }
  holes.computeBoundingSphere();
  group.add(holes);

  setShadow(group, true, true);
  return group;
}

/** Builds a 5mm LED + 220Ω resistor assembly. */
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

/** Builds a tactile momentary push button module. */
export function buildPushButton(): ButtonModel {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.28, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  base.position.y = 0.14;
  const metalPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.08, 0.72),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.28 })
  );
  metalPlate.position.y = 0.32;
  const plunger = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.24, 16),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
  );
  plunger.position.y = 0.46;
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

/** Builds a realistic yellow-holstered 3D Digital Multimeter with rotating dial and LCD. */
export function buildMultimeter(
  lcdTexture: THREE.CanvasTexture,
  maxAnisotropy: number
): MultimeterModel {
  const group = new THREE.Group();

  // Protective yellow rubber holster
  const holster = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.68, 4.1),
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.68, metalness: 0.05 })
  );
  holster.position.y = 0.34;
  group.add(holster);

  // Dark recessed faceplate
  const faceTex = createMultimeterFaceTexture(maxAnisotropy);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.5 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.16, 3.75), [
    sideMat,
    sideMat,
    faceMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  body.position.y = 0.72;
  group.add(body);

  // Dynamic LCD screen
  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(1.88, 0.96),
    new THREE.MeshStandardMaterial({
      map: lcdTexture,
      emissiveMap: lcdTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.28,
      roughness: 0.18,
    })
  );
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.set(0, 0.81, -1.06);
  group.add(lcd);

  // Rotating mode selector dial
  const dialPivot = new THREE.Group();
  dialPivot.position.set(0, 0.81, 0.35);
  const dialBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.6, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  const dialRidge = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.2, 0.98),
    new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.42 })
  );
  dialRidge.position.y = 0.1;
  const pointerDot = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.22, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
  );
  pointerDot.position.set(0, 0.11, -0.34);
  dialPivot.add(dialBase, dialRidge, pointerDot);
  group.add(dialPivot);

  // Banana jack sockets (Red V/Ω/mA & Black COM)
  const redJack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
  );
  redJack.position.set(-0.52, 0.81, 1.48);
  const blackJack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  blackJack.position.set(0.52, 0.81, 1.48);
  group.add(redJack, blackJack);

  setShadow(group, true, true);
  return {
    group,
    dialPivot,
    redJackWorldOffset: new THREE.Vector3(-0.52, 0.86, 1.48),
    blackJackWorldOffset: new THREE.Vector3(0.52, 0.86, 1.48),
  };
}

/** Builds a smooth curved jumper wire or multimeter test lead. */
export function buildJumperWire(
  start: THREE.Vector3,
  end: THREE.Vector3,
  hexColor: string,
  arcHeight = 1.6,
  radius = 0.045
): THREE.Mesh {
  const mid1 = new THREE.Vector3().lerpVectors(start, end, 0.28);
  const mid2 = new THREE.Vector3().lerpVectors(start, end, 0.72);
  mid1.y = Math.max(start.y, end.y) + arcHeight;
  mid2.y = Math.max(start.y, end.y) + arcHeight;
  const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, end]);
  const geo = new THREE.TubeGeometry(curve, 24, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({ color: hexColor, roughness: 0.42, metalness: 0.08 });
  const wire = new THREE.Mesh(geo, mat);
  wire.castShadow = true;
  return wire;
}
