export type BoardId = 'arduino-uno' | 'esp32-devkit';

export type ComponentKind =
  | 'led'
  | 'servo'
  | 'ultrasonic'
  | 'oled'
  | 'dht22'
  | 'pot'
  | 'button'
  | 'buzzer';

export type MeterMode = 'DCV' | 'mA' | 'OHM' | 'CONT';

export interface Vec2 {
  x: number;
  z: number;
}

export interface PlacedComponent {
  id: string;
  kind: ComponentKind;
  label: string;
  position: Vec2;
  rotationY: number;
  props: {
    color?: string;
    resistanceOhm?: number;
  };
}

export interface WireConnection {
  id: string;
  fromPin: string;
  toComponentId: string;
  toTerminal: string;
  color: string;
}

export interface CircuitDocument {
  schemaVersion: 1;
  name: string;
  board: BoardId;
  components: PlacedComponent[];
  wires: WireConnection[];
  updatedAt: string;
}

export interface MultimeterState {
  enabled: boolean;
  mode: MeterMode;
  redProbe: string;
  blackProbe: string;
}

export interface SimulationParams {
  running: boolean;
  blinkHz: number;
  useManualLed: boolean;
  manualLedOn: boolean;
  buttonPressed: boolean;
  obstacleCm: number;
  servoAngleDeg: number;
  autoSweep: boolean;
  temperatureC: number;
  humidityPct: number;
  explodedAmount: number;
}

export interface MeterReading {
  display: string;
  unit: string;
  label: string;
  continuityBeep: boolean;
}

export interface TelemetrySnapshot {
  ledOn: boolean;
  pinVoltage: number;
  ledCurrentMa: number;
  echoUs: number;
  servoPulseUs: number;
  servoAngleDeg: number;
  alertActive: boolean;
  buzzerOn: boolean;
  oledLines: string[];
  meter: MeterReading;
}

export interface PinDef {
  id: string;
  label: string;
  role: 'power' | 'ground' | 'digital' | 'pwm' | 'analog' | 'i2c';
  /** Local position offset inside the board Group (x, y, z). */
  local: [number, number, number];
}

export interface ComponentCatalogItem {
  kind: ComponentKind;
  name: string;
  spec: string;
  terminals: string[];
  defaultColor: string;
}

export const BOARD_SPECS: Record<
  BoardId,
  { name: string; mcu: string; logicV: number; clock: string; wireless: string }
> = {
  'arduino-uno': {
    name: 'Arduino Uno R3',
    mcu: 'ATmega328P (8-bit AVR)',
    logicV: 5.0,
    clock: '16 MHz',
    wireless: 'USB Serial',
  },
  'esp32-devkit': {
    name: 'ESP32 DevKit V1',
    mcu: 'ESP32-WROOM-32',
    logicV: 3.3,
    clock: '240 MHz',
    wireless: 'Wi-Fi · BLE',
  },
};

export const COMPONENT_CATALOG: ComponentCatalogItem[] = [
  { kind: 'led', name: '5 mm LED + 220 Ω', spec: 'Vf 2.0 V · 20 mA', terminals: ['ANODE', 'CATHODE'], defaultColor: '#3b82f6' },
  { kind: 'servo', name: 'SG90 Micro Servo', spec: '1.8 kg·cm · 50 Hz', terminals: ['VCC', 'GND', 'SIG'], defaultColor: '#1d4ed8' },
  { kind: 'ultrasonic', name: 'HC-SR04 Ultrasonic', spec: '2–400 cm · 40 kHz', terminals: ['VCC', 'TRIG', 'ECHO', 'GND'], defaultColor: '#1e40af' },
  { kind: 'oled', name: '0.96″ I2C OLED', spec: '128×64 · 0x3C', terminals: ['VCC', 'GND', 'SCL', 'SDA'], defaultColor: '#172554' },
  { kind: 'dht22', name: 'DHT22 Sensor', spec: '−40..80 °C · %RH', terminals: ['VCC', 'DATA', 'GND'], defaultColor: '#e2e8f0' },
  { kind: 'pot', name: '10 kΩ Potentiometer', spec: 'Linear B10K', terminals: ['VCC', 'WIPER', 'GND'], defaultColor: '#1d4ed8' },
  { kind: 'button', name: 'Tactile Push Button', spec: 'Momentary NO', terminals: ['PIN1', 'PIN2'], defaultColor: '#ef4444' },
  { kind: 'buzzer', name: 'Active Piezo Buzzer', spec: '5 V / 3.3 V · 2.3 kHz', terminals: ['POS', 'NEG'], defaultColor: '#334155' },
];

export const WIRE_COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Dark', hex: '#334155' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Green', hex: '#10b981' },
  { name: 'Violet', hex: '#8b5cf6' },
];

/** Exact local pin coordinates matching 3D female/male sockets on Arduino Uno R3. */
export const ARDUINO_PINS: PinDef[] = [
  // Top digital header bank (right-to-left 0..13, GND, AREF)
  { id: 'AREF', label: 'AREF', role: 'analog', local: [-1.05, 0.78, -2.28] },
  { id: 'GND_D', label: 'GND', role: 'ground', local: [-0.77, 0.78, -2.28] },
  { id: 'D13', label: 'D13', role: 'digital', local: [-0.49, 0.78, -2.28] },
  { id: 'D12', label: 'D12', role: 'digital', local: [-0.21, 0.78, -2.28] },
  { id: 'D11', label: 'D11~', role: 'pwm', local: [0.07, 0.78, -2.28] },
  { id: 'D10', label: 'D10~', role: 'pwm', local: [0.35, 0.78, -2.28] },
  { id: 'D9', label: 'D9~', role: 'pwm', local: [0.63, 0.78, -2.28] },
  { id: 'D8', label: 'D8', role: 'digital', local: [0.91, 0.78, -2.28] },
  { id: 'D7', label: 'D7', role: 'digital', local: [1.31, 0.78, -2.28] },
  { id: 'D6', label: 'D6~', role: 'pwm', local: [1.59, 0.78, -2.28] },
  { id: 'D5', label: 'D5~', role: 'pwm', local: [1.87, 0.78, -2.28] },
  { id: 'D4', label: 'D4', role: 'digital', local: [2.15, 0.78, -2.28] },
  { id: 'D3', label: 'D3~', role: 'pwm', local: [2.43, 0.78, -2.28] },
  { id: 'D2', label: 'D2', role: 'digital', local: [2.71, 0.78, -2.28] },
  { id: 'TX1', label: 'TX1', role: 'digital', local: [2.99, 0.78, -2.28] },
  { id: 'RX0', label: 'RX0', role: 'digital', local: [3.22, 0.78, -2.28] },
  // Bottom power bank
  { id: 'RST', label: 'RST', role: 'digital', local: [-0.82, 0.78, 2.28] },
  { id: '3V3', label: '3.3V', role: 'power', local: [-0.54, 0.78, 2.28] },
  { id: '5V', label: '5V', role: 'power', local: [-0.26, 0.78, 2.28] },
  { id: 'GND', label: 'GND', role: 'ground', local: [0.02, 0.78, 2.28] },
  { id: 'GND_2', label: 'GND', role: 'ground', local: [0.3, 0.78, 2.28] },
  { id: 'VIN', label: 'VIN', role: 'power', local: [0.58, 0.78, 2.28] },
  // Bottom analog bank
  { id: 'A0', label: 'A0', role: 'analog', local: [1.14, 0.78, 2.28] },
  { id: 'A1', label: 'A1', role: 'analog', local: [1.42, 0.78, 2.28] },
  { id: 'A2', label: 'A2', role: 'analog', local: [1.7, 0.78, 2.28] },
  { id: 'A3', label: 'A3', role: 'analog', local: [1.98, 0.78, 2.28] },
  { id: 'A4', label: 'A4/SDA', role: 'i2c', local: [2.26, 0.78, 2.28] },
  { id: 'A5', label: 'A5/SCL', role: 'i2c', local: [2.54, 0.78, 2.28] },
];

/** Exact local pin coordinates matching ESP32 DevKit V1 (30-pin). */
export const ESP32_PINS: PinDef[] = [
  { id: 'EN', label: 'EN', role: 'digital', local: [-2.22, 0.65, -1.18] },
  { id: 'GPIO34', label: 'GPIO34', role: 'analog', local: [-1.27, 0.65, -1.18] },
  { id: 'GPIO32', label: 'GPIO32', role: 'analog', local: [-0.64, 0.65, -1.18] },
  { id: 'GPIO25', label: 'GPIO25', role: 'pwm', local: [-0.01, 0.65, -1.18] },
  { id: 'GPIO14', label: 'GPIO14', role: 'pwm', local: [0.94, 0.65, -1.18] },
  { id: 'GPIO13', label: 'GPIO13', role: 'pwm', local: [1.57, 0.65, -1.18] },
  { id: 'GND', label: 'GND', role: 'ground', local: [1.88, 0.65, -1.18] },
  { id: 'VIN', label: 'VIN', role: 'power', local: [2.2, 0.65, -1.18] },
  { id: 'GPIO22', label: 'GPIO22', role: 'i2c', local: [-1.9, 0.65, 1.18] },
  { id: 'GPIO21', label: 'GPIO21', role: 'i2c', local: [-0.95, 0.65, 1.18] },
  { id: 'GPIO18', label: 'GPIO18', role: 'digital', local: [-0.32, 0.65, 1.18] },
  { id: 'GPIO5', label: 'GPIO5', role: 'pwm', local: [0.0, 0.65, 1.18] },
  { id: 'GPIO4', label: 'GPIO4', role: 'digital', local: [0.94, 0.65, 1.18] },
  { id: 'GPIO2', label: 'GPIO2', role: 'digital', local: [1.26, 0.65, 1.18] },
  { id: 'GND_2', label: 'GND', role: 'ground', local: [1.88, 0.65, 1.18] },
  { id: '3V3', label: '3V3', role: 'power', local: [2.2, 0.65, 1.18] },
];

export function getBoardPins(board: BoardId): PinDef[] {
  return board === 'arduino-uno' ? ARDUINO_PINS : ESP32_PINS;
}

export const BOARD_ORIGIN: [number, number, number] = [-4.35, 0, 0.3];
export const BB_ORIGIN: [number, number, number] = [3.6, 0, 0.3];
export const BB_DECK_Y = 0.6;

/** Starter editable circuit presets loaded directly into the sandbox graph. */
export const STARTER_PRESETS: { id: string; title: string; build: () => CircuitDocument }[] = [
  {
    id: 'led-blink',
    title: 'LED Blink',
    build: () => ({
      schemaVersion: 1,
      name: 'LED Blink & Resistor',
      board: 'arduino-uno',
      components: [
        { id: 'led-1', kind: 'led', label: 'Status LED', position: { x: 3.1, z: -0.2 }, rotationY: 0, props: { color: '#3b82f6', resistanceOhm: 220 } },
        { id: 'btn-1', kind: 'button', label: 'Manual Button', position: { x: 5.5, z: 0.7 }, rotationY: 0, props: {} },
      ],
      wires: [
        { id: 'w-1', fromPin: 'D13', toComponentId: 'led-1', toTerminal: 'ANODE', color: '#3b82f6' },
        { id: 'w-2', fromPin: 'GND', toComponentId: 'led-1', toTerminal: 'CATHODE', color: '#334155' },
        { id: 'w-3', fromPin: 'D2', toComponentId: 'btn-1', toTerminal: 'PIN1', color: '#f59e0b' },
      ],
      updatedAt: new Date().toISOString(),
    }),
  },
  {
    id: 'ultrasonic-oled',
    title: 'Ultrasonic + OLED',
    build: () => ({
      schemaVersion: 1,
      name: 'HC-SR04 Rangefinder & OLED',
      board: 'arduino-uno',
      components: [
        { id: 'us-1', kind: 'ultrasonic', label: 'HC-SR04', position: { x: 1.9, z: 0.2 }, rotationY: 0, props: {} },
        { id: 'oled-1', kind: 'oled', label: 'SSD1306 OLED', position: { x: 5.6, z: 0.35 }, rotationY: 0, props: {} },
      ],
      wires: [
        { id: 'w-1', fromPin: '5V', toComponentId: 'us-1', toTerminal: 'VCC', color: '#ef4444' },
        { id: 'w-2', fromPin: 'D9', toComponentId: 'us-1', toTerminal: 'TRIG', color: '#f59e0b' },
        { id: 'w-3', fromPin: 'D10', toComponentId: 'us-1', toTerminal: 'ECHO', color: '#10b981' },
        { id: 'w-4', fromPin: 'GND', toComponentId: 'us-1', toTerminal: 'GND', color: '#334155' },
        { id: 'w-5', fromPin: 'A4', toComponentId: 'oled-1', toTerminal: 'SDA', color: '#8b5cf6' },
        { id: 'w-6', fromPin: 'A5', toComponentId: 'oled-1', toTerminal: 'SCL', color: '#3b82f6' },
      ],
      updatedAt: new Date().toISOString(),
    }),
  },
  {
    id: 'servo-sweep',
    title: 'Servo + Pot',
    build: () => ({
      schemaVersion: 1,
      name: 'SG90 Servo & Potentiometer',
      board: 'arduino-uno',
      components: [
        { id: 'srv-1', kind: 'servo', label: 'SG90 Servo', position: { x: 4.8, z: -0.35 }, rotationY: 0, props: {} },
        { id: 'pot-1', kind: 'pot', label: '10k Dial', position: { x: 1.95, z: 0.6 }, rotationY: 0, props: {} },
      ],
      wires: [
        { id: 'w-1', fromPin: '5V', toComponentId: 'srv-1', toTerminal: 'VCC', color: '#ef4444' },
        { id: 'w-2', fromPin: 'GND', toComponentId: 'srv-1', toTerminal: 'GND', color: '#334155' },
        { id: 'w-3', fromPin: 'D9', toComponentId: 'srv-1', toTerminal: 'SIG', color: '#f59e0b' },
        { id: 'w-4', fromPin: 'A0', toComponentId: 'pot-1', toTerminal: 'WIPER', color: '#3b82f6' },
      ],
      updatedAt: new Date().toISOString(),
    }),
  },
  {
    id: 'esp32-climate',
    title: 'ESP32 Climate Lab',
    build: () => ({
      schemaVersion: 1,
      name: 'ESP32 DHT22 Climate Monitor',
      board: 'esp32-devkit',
      components: [
        { id: 'dht-1', kind: 'dht22', label: 'DHT22', position: { x: 1.75, z: 0.25 }, rotationY: 0, props: {} },
        { id: 'led-1', kind: 'led', label: 'Alert LED', position: { x: 3.7, z: -0.55 }, rotationY: 0, props: { color: '#ef4444', resistanceOhm: 220 } },
        { id: 'buz-1', kind: 'buzzer', label: 'Alarm Buzzer', position: { x: 3.9, z: 1.05 }, rotationY: 0, props: {} },
        { id: 'oled-1', kind: 'oled', label: 'SSD1306 OLED', position: { x: 5.85, z: 0.25 }, rotationY: 0, props: {} },
      ],
      wires: [
        { id: 'w-1', fromPin: '3V3', toComponentId: 'dht-1', toTerminal: 'VCC', color: '#ef4444' },
        { id: 'w-2', fromPin: 'GPIO4', toComponentId: 'dht-1', toTerminal: 'DATA', color: '#10b981' },
        { id: 'w-3', fromPin: 'GPIO2', toComponentId: 'led-1', toTerminal: 'ANODE', color: '#f59e0b' },
        { id: 'w-4', fromPin: 'GND', toComponentId: 'led-1', toTerminal: 'CATHODE', color: '#334155' },
        { id: 'w-5', fromPin: 'GPIO21', toComponentId: 'oled-1', toTerminal: 'SDA', color: '#8b5cf6' },
        { id: 'w-6', fromPin: 'GPIO22', toComponentId: 'oled-1', toTerminal: 'SCL', color: '#3b82f6' },
      ],
      updatedAt: new Date().toISOString(),
    }),
  },
];

/** Validates an imported JSON object into a safe CircuitDocument. */
export function parseCircuitJson(raw: string): { doc?: CircuitDocument; error?: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<CircuitDocument>;
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Invalid JSON file format.' };
    }
    const board: BoardId =
      parsed.board === 'esp32-devkit' ? 'esp32-devkit' : 'arduino-uno';
    const validKinds = new Set<ComponentKind>(COMPONENT_CATALOG.map((c) => c.kind));
    if (!Array.isArray(parsed.components) || !Array.isArray(parsed.wires)) {
      return { error: 'JSON must contain components and wires arrays.' };
    }

    const components: PlacedComponent[] = parsed.components
      .filter((c): c is PlacedComponent => Boolean(c && typeof c.id === 'string' && validKinds.has(c.kind)))
      .map((c) => ({
        id: c.id,
        kind: c.kind,
        label: typeof c.label === 'string' ? c.label.slice(0, 40) : c.kind.toUpperCase(),
        position: {
          x: Number.isFinite(c.position?.x) ? Math.max(-2, Math.min(9.5, c.position.x)) : 3.5,
          z: Number.isFinite(c.position?.z) ? Math.max(-4.5, Math.min(5.5, c.position.z)) : 0,
        },
        rotationY: Number.isFinite(c.rotationY) ? c.rotationY : 0,
        props: {
          color: typeof c.props?.color === 'string' ? c.props.color : undefined,
          resistanceOhm: Number.isFinite(c.props?.resistanceOhm) ? c.props.resistanceOhm : 220,
        },
      }));

    const compIds = new Set(components.map((c) => c.id));
    const wires: WireConnection[] = parsed.wires
      .filter((w): w is WireConnection => Boolean(w && typeof w.id === 'string' && compIds.has(w.toComponentId)))
      .map((w) => ({
        id: w.id,
        fromPin: String(w.fromPin || 'D13'),
        toComponentId: w.toComponentId,
        toTerminal: String(w.toTerminal || 'ANODE'),
        color: typeof w.color === 'string' ? w.color : '#3b82f6',
      }));

    return {
      doc: {
        schemaVersion: 1,
        name: typeof parsed.name === 'string' ? parsed.name.slice(0, 60) : 'Imported Circuit',
        board,
        components,
        wires,
        updatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { error: 'Could not parse JSON file. Verify syntax.' };
  }
}

/** Generates starter Arduino/ESP32 C++ code reflecting the placed components. */
export function generateSketchCode(doc: CircuitDocument): string {
  const isEsp = doc.board === 'esp32-devkit';
  const lines: string[] = [
    `// ${doc.name} — ${BOARD_SPECS[doc.board].name}`,
    `// Components: ${doc.components.length} · Wires: ${doc.wires.length}`,
  ];

  const hasServo = doc.components.some((c) => c.kind === 'servo');
  const hasOled = doc.components.some((c) => c.kind === 'oled');
  const hasDht = doc.components.some((c) => c.kind === 'dht22');

  if (hasServo) lines.push(isEsp ? '#include <ESP32Servo.h>' : '#include <Servo.h>');
  if (hasOled) lines.push('#include <Wire.h>', '#include <Adafruit_SSD1306.h>');
  if (hasDht) lines.push('#include <DHT.h>');

  const ledWire = doc.wires.find((w) =>
    doc.components.some((c) => c.id === w.toComponentId && c.kind === 'led') && w.toTerminal === 'ANODE'
  );
  const ledPin = (ledWire?.fromPin ?? (isEsp ? 'GPIO2' : 'D13')).replace(/^(GPIO|D)/, '');
  lines.push('', `constexpr int LED_PIN = ${/^\d+$/.test(ledPin) ? ledPin : isEsp ? 2 : 13};`);
  if (hasServo) lines.push('Servo servo1;');
  if (hasOled) lines.push('Adafruit_SSD1306 oled(128, 64, &Wire, -1);');
  if (hasDht) lines.push('DHT dht(4, DHT22);');

  lines.push('', 'void setup() {', '  Serial.begin(115200);', '  pinMode(LED_PIN, OUTPUT);');
  if (hasServo) lines.push(isEsp ? '  servo1.attach(13, 544, 2400);' : '  servo1.attach(9, 544, 2400);');
  if (hasOled) lines.push(isEsp ? '  Wire.begin(21, 22);' : '  Wire.begin();', '  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);');
  if (hasDht) lines.push('  dht.begin();');
  lines.push('}', '', 'void loop() {', '  digitalWrite(LED_PIN, HIGH);', '  delay(350);', '  digitalWrite(LED_PIN, LOW);', '  delay(350);', '}');
  return lines.join('\n');
}

/** Computes real-time node voltage, current, resistance, and continuity for the 3D DMM. */
export function computeTelemetry(
  doc: CircuitDocument,
  params: SimulationParams,
  meter: MultimeterState,
  elapsedSec: number
): TelemetrySnapshot {
  const logicV = BOARD_SPECS[doc.board].logicV;
  const hasDht = doc.components.some((c) => c.kind === 'dht22');
  const hasUs = doc.components.some((c) => c.kind === 'ultrasonic');
  const hasBuzzer = doc.components.some((c) => c.kind === 'buzzer');
  const ledComp = doc.components.find((c) => c.kind === 'led');
  const resistorOhm = ledComp?.props.resistanceOhm ?? 220;

  const blinkOn = Math.sin(elapsedSec * params.blinkHz * Math.PI * 2) >= 0;
  const alertActive = hasDht && params.temperatureC >= 30;
  const ledOn = params.useManualLed
    ? params.manualLedOn || params.buttonPressed
    : hasDht
      ? alertActive || params.buttonPressed
      : blinkOn || params.buttonPressed;

  const speedCmPerUs = (331.3 + 0.606 * params.temperatureC) / 10000;
  const echoUs = (params.obstacleCm * 2) / speedCmPerUs;
  const servoAngleDeg = params.autoSweep
    ? 90 + Math.sin(elapsedSec * 1.6) * 78
    : params.servoAngleDeg;
  const servoPulseUs = 544 + (servoAngleDeg / 180) * (2400 - 544);
  const ledCurrentMa = ledOn ? Math.max(0, ((logicV - 2.0) / resistorOhm) * 1000) : 0;
  const buzzerOn = hasBuzzer && (alertActive || params.buttonPressed || (hasUs && params.obstacleCm < 15));

  // Pin voltage map for DMM probes
  const nodeVoltage = (pin: string): number => {
    if (pin === 'GND' || pin === 'GND_2' || pin === 'GND_D') return 0;
    if (pin === '5V' || pin === 'VIN') return 5.0;
    if (pin === '3V3') return 3.3;
    if (pin === 'D13' || pin === 'GPIO2') return ledOn ? logicV : 0.02;
    if (pin === 'D9' || pin === 'GPIO13') return logicV * (servoPulseUs / 20000);
    if (pin === 'A0' || pin === 'GPIO34') return logicV * (servoAngleDeg / 180);
    if (pin === 'D10' || pin === 'GPIO18') return logicV * Math.min(1, echoUs / 30000);
    if (pin === 'D4' || pin === 'GPIO4') return logicV * 0.96;
    if (pin === 'A4' || pin === 'A5' || pin === 'GPIO21' || pin === 'GPIO22') return logicV * 0.88;
    if (pin === 'D2' || pin === 'GPIO5') return params.buttonPressed ? logicV : 0;
    return ledOn ? logicV : 0;
  };

  const vDiff = nodeVoltage(meter.redProbe) - nodeVoltage(meter.blackProbe);
  const isSameNode =
    meter.redProbe === meter.blackProbe ||
    (meter.redProbe.startsWith('GND') && meter.blackProbe.startsWith('GND'));

  let meterReading: MeterReading;
  if (meter.mode === 'DCV') {
    meterReading = {
      display: `${vDiff < 0 ? '-' : ''}${Math.abs(vDiff).toFixed(2)}`,
      unit: 'V DC',
      label: `${meter.redProbe} → ${meter.blackProbe}`,
      continuityBeep: false,
    };
  } else if (meter.mode === 'mA') {
    const iMa =
      Math.abs(vDiff) < 0.05
        ? 0
        : meter.redProbe === 'D13' || meter.redProbe === 'GPIO2'
          ? ledCurrentMa
          : (Math.abs(vDiff) / resistorOhm) * 1000;
    meterReading = {
      display: iMa.toFixed(1),
      unit: 'mA',
      label: `Series @ ${resistorOhm} Ω`,
      continuityBeep: false,
    };
  } else if (meter.mode === 'OHM') {
    const ohm = isSameNode ? 0.2 : meter.redProbe.includes('GND') || meter.blackProbe.includes('GND') ? resistorOhm : 10000;
    meterReading = {
      display: ohm >= 1000 ? (ohm / 1000).toFixed(2) : ohm.toFixed(1),
      unit: ohm >= 1000 ? 'kΩ' : 'Ω',
      label: isSameNode ? 'Direct Short' : 'Est. Load R',
      continuityBeep: false,
    };
  } else {
    meterReading = {
      display: isSameNode ? '0.00' : 'OL',
      unit: isSameNode ? 'Ω · BEEP' : 'OPEN',
      label: isSameNode ? 'Continuity OK' : 'No Continuity',
      continuityBeep: isSameNode,
    };
  }

  const oledLines = hasUs
    ? [
        doc.board === 'esp32-devkit' ? 'ESP32  HC-SR04' : 'UNO R3 HC-SR04',
        `DIST: ${params.obstacleCm.toFixed(1)} cm`,
        `ECHO: ${Math.round(echoUs)} us`,
        params.obstacleCm < 20 ? 'STATE: OBSTACLE!' : 'STATE: CLEAR',
      ]
    : hasDht
      ? [
          doc.board === 'esp32-devkit' ? 'ESP32  DHT22' : 'UNO R3 DHT22',
          `TEMP: ${params.temperatureC.toFixed(1)} C`,
          `HUM : ${params.humidityPct.toFixed(0)} %RH`,
          alertActive ? 'ALERT: HIGH TEMP' : 'STATUS: NOMINAL',
        ]
      : [
          doc.board === 'esp32-devkit' ? 'ESP32  DEVKIT' : 'ARDUINO UNO R3',
          `LED : ${ledOn ? 'HIGH' : 'LOW'}`,
          `V   : ${vDiff.toFixed(2)} V`,
          `I   : ${ledCurrentMa.toFixed(1)} mA`,
        ];

  return {
    ledOn,
    pinVoltage: ledOn ? logicV : 0,
    ledCurrentMa,
    echoUs,
    servoPulseUs,
    servoAngleDeg,
    alertActive,
    buzzerOn,
    oledLines,
    meter: meterReading,
  };
}
