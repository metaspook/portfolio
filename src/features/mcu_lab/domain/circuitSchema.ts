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

export interface SimulationParams {
  running: boolean;
  blinkHz: number;
  buttonPressed: boolean;
  obstacleCm: number;
  servoAngleDeg: number;
  autoSweep: boolean;
  potValue: number;
  temperatureC: number;
  humidityPct: number;
  explodedAmount: number;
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
  pinStates: Record<string, boolean>;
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
  { kind: 'button', name: 'Tactile Push Button', spec: 'Momentary NO · Press in 3D', terminals: ['PIN1', 'PIN2'], defaultColor: '#ef4444' },
  { kind: 'servo', name: 'SG90 Micro Servo', spec: '1.8 kg·cm · 50 Hz', terminals: ['VCC', 'GND', 'SIG'], defaultColor: '#1d4ed8' },
  { kind: 'ultrasonic', name: 'HC-SR04 Ultrasonic', spec: '2–400 cm · 40 kHz', terminals: ['VCC', 'TRIG', 'ECHO', 'GND'], defaultColor: '#1e40af' },
  { kind: 'oled', name: '0.96″ I2C OLED', spec: '128×64 · 0x3C', terminals: ['VCC', 'GND', 'SCL', 'SDA'], defaultColor: '#172554' },
  { kind: 'dht22', name: 'DHT22 Sensor', spec: '−40..80 °C · %RH', terminals: ['VCC', 'DATA', 'GND'], defaultColor: '#e2e8f0' },
  { kind: 'pot', name: '10 kΩ Potentiometer', spec: 'Linear B10K', terminals: ['VCC', 'WIPER', 'GND'], defaultColor: '#1d4ed8' },
  { kind: 'buzzer', name: 'Active Piezo Buzzer', spec: '5 V / 3.3 V · 2.3 kHz', terminals: ['POS', 'NEG'], defaultColor: '#334155' },
];

export const WIRE_COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Slate', hex: '#334155' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Green', hex: '#10b981' },
  { name: 'Violet', hex: '#8b5cf6' },
];

/** Exact local pin coordinates matching 3D female socket housings on Arduino Uno R3. */
export const ARDUINO_PINS: PinDef[] = [
  { id: 'AREF', label: 'AREF', role: 'analog', local: [-1.06, 0.78, -2.26] },
  { id: 'GND_D', label: 'GND', role: 'ground', local: [-0.78, 0.78, -2.26] },
  { id: 'D13', label: 'D13', role: 'digital', local: [-0.5, 0.78, -2.26] },
  { id: 'D12', label: 'D12', role: 'digital', local: [-0.22, 0.78, -2.26] },
  { id: 'D11', label: 'D11~', role: 'pwm', local: [0.06, 0.78, -2.26] },
  { id: 'D10', label: 'D10~', role: 'pwm', local: [0.34, 0.78, -2.26] },
  { id: 'D9', label: 'D9~', role: 'pwm', local: [0.62, 0.78, -2.26] },
  { id: 'D8', label: 'D8', role: 'digital', local: [0.9, 0.78, -2.26] },
  { id: 'D7', label: 'D7', role: 'digital', local: [1.3, 0.78, -2.26] },
  { id: 'D6', label: 'D6~', role: 'pwm', local: [1.58, 0.78, -2.26] },
  { id: 'D5', label: 'D5~', role: 'pwm', local: [1.86, 0.78, -2.26] },
  { id: 'D4', label: 'D4', role: 'digital', local: [2.14, 0.78, -2.26] },
  { id: 'D3', label: 'D3~', role: 'pwm', local: [2.42, 0.78, -2.26] },
  { id: 'D2', label: 'D2', role: 'digital', local: [2.7, 0.78, -2.26] },
  { id: 'TX1', label: 'TX1', role: 'digital', local: [2.98, 0.78, -2.26] },
  { id: 'RX0', label: 'RX0', role: 'digital', local: [3.22, 0.78, -2.26] },
  { id: 'IOREF', label: 'IOREF', role: 'power', local: [-1.1, 0.78, 2.26] },
  { id: 'RST', label: 'RST', role: 'digital', local: [-0.82, 0.78, 2.26] },
  { id: '3V3', label: '3.3V', role: 'power', local: [-0.54, 0.78, 2.26] },
  { id: '5V', label: '5V', role: 'power', local: [-0.26, 0.78, 2.26] },
  { id: 'GND', label: 'GND', role: 'ground', local: [0.02, 0.78, 2.26] },
  { id: 'GND_2', label: 'GND', role: 'ground', local: [0.3, 0.78, 2.26] },
  { id: 'VIN', label: 'VIN', role: 'power', local: [0.58, 0.78, 2.26] },
  { id: 'A0', label: 'A0', role: 'analog', local: [1.14, 0.78, 2.26] },
  { id: 'A1', label: 'A1', role: 'analog', local: [1.42, 0.78, 2.26] },
  { id: 'A2', label: 'A2', role: 'analog', local: [1.7, 0.78, 2.26] },
  { id: 'A3', label: 'A3', role: 'analog', local: [1.98, 0.78, 2.26] },
  { id: 'A4', label: 'A4/SDA', role: 'i2c', local: [2.26, 0.78, 2.26] },
  { id: 'A5', label: 'A5/SCL', role: 'i2c', local: [2.54, 0.78, 2.26] },
];

/** Exact local pin coordinates matching ESP32 DevKit V1 (30-pin). */
export const ESP32_PINS: PinDef[] = [
  { id: 'EN', label: 'EN', role: 'digital', local: [-2.22, 0.64, -1.18] },
  { id: 'GPIO34', label: 'GPIO34', role: 'analog', local: [-1.27, 0.64, -1.18] },
  { id: 'GPIO32', label: 'GPIO32', role: 'analog', local: [-0.64, 0.64, -1.18] },
  { id: 'GPIO25', label: 'GPIO25', role: 'pwm', local: [-0.01, 0.64, -1.18] },
  { id: 'GPIO14', label: 'GPIO14', role: 'pwm', local: [0.94, 0.64, -1.18] },
  { id: 'GPIO13', label: 'GPIO13', role: 'pwm', local: [1.57, 0.64, -1.18] },
  { id: 'GND', label: 'GND', role: 'ground', local: [1.88, 0.64, -1.18] },
  { id: 'VIN', label: 'VIN', role: 'power', local: [2.2, 0.64, -1.18] },
  { id: 'GPIO22', label: 'GPIO22', role: 'i2c', local: [-1.9, 0.64, 1.18] },
  { id: 'GPIO21', label: 'GPIO21', role: 'i2c', local: [-0.95, 0.64, 1.18] },
  { id: 'GPIO18', label: 'GPIO18', role: 'digital', local: [-0.32, 0.64, 1.18] },
  { id: 'GPIO5', label: 'GPIO5', role: 'pwm', local: [0.0, 0.64, 1.18] },
  { id: 'GPIO4', label: 'GPIO4', role: 'digital', local: [0.94, 0.64, 1.18] },
  { id: 'GPIO2', label: 'GPIO2', role: 'digital', local: [1.26, 0.64, 1.18] },
  { id: 'GND_2', label: 'GND', role: 'ground', local: [1.88, 0.64, 1.18] },
  { id: '3V3', label: '3V3', role: 'power', local: [2.2, 0.64, 1.18] },
];

export function getBoardPins(board: BoardId): PinDef[] {
  return board === 'arduino-uno' ? ARDUINO_PINS : ESP32_PINS;
}

export const BOARD_ORIGIN: [number, number, number] = [-4.2, 0, 0.2];
export const BB_ORIGIN: [number, number, number] = [3.85, 0, 0.2];
export const BB_DECK_Y = 0.64;

export interface StarterPreset {
  id: string;
  title: string;
  exampleCode: string;
  build: () => CircuitDocument;
}

/** Starter editable circuit presets with matching resettable example sketches. */
export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: 'led-button',
    title: 'LED + Button',
    exampleCode: `// LED Blink & Tactile Button Control
constexpr int LED_PIN = 13;
constexpr int BTN_PIN = 2;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BTN_PIN, INPUT);
  Serial.println("Ready: press the red 3D button!");
}

void loop() {
  if (digitalRead(BTN_PIN) == HIGH) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("Button PRESSED -> LED ON");
  } else {
    digitalWrite(LED_PIN, HIGH);
    delay(450);
    digitalWrite(LED_PIN, LOW);
    delay(450);
  }
}`,
    build: () => ({
      schemaVersion: 1,
      name: 'LED Blink & Push Button',
      board: 'arduino-uno',
      components: [
        { id: 'led-1', kind: 'led', label: 'Status LED', position: { x: 2.8, z: -0.35 }, rotationY: 0, props: { color: '#3b82f6', resistanceOhm: 220 } },
        { id: 'btn-1', kind: 'button', label: 'Red Button', position: { x: 5.55, z: 0.45 }, rotationY: 0, props: {} },
      ],
      wires: [
        { id: 'w-1', fromPin: 'D13', toComponentId: 'led-1', toTerminal: 'ANODE', color: '#3b82f6' },
        { id: 'w-2', fromPin: 'GND', toComponentId: 'led-1', toTerminal: 'CATHODE', color: '#334155' },
        { id: 'w-3', fromPin: 'D2', toComponentId: 'btn-1', toTerminal: 'PIN1', color: '#f59e0b' },
        { id: 'w-4', fromPin: '5V', toComponentId: 'btn-1', toTerminal: 'PIN2', color: '#ef4444' },
      ],
      updatedAt: new Date().toISOString(),
    }),
  },
  {
    id: 'ultrasonic-oled',
    title: 'Ultrasonic + OLED',
    exampleCode: `// HC-SR04 Rangefinder & SSD1306 OLED
#include <Wire.h>
#include <Adafruit_SSD1306.h>

constexpr int TRIG_PIN = 9;
constexpr int ECHO_PIN = 10;
constexpr int BUZ_PIN = 8;

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZ_PIN, OUTPUT);
  Serial.println("HC-SR04 Sonar Online");
}

void loop() {
  if (distanceCm < 22) {
    tone(BUZ_PIN, 2300);
    Serial.println("ALERT: Obstacle nearby!");
  } else {
    noTone(BUZ_PIN);
    Serial.println("Path clear");
  }
  delay(500);
}`,
    build: () => ({
      schemaVersion: 1,
      name: 'HC-SR04 Rangefinder & OLED',
      board: 'arduino-uno',
      components: [
        { id: 'us-1', kind: 'ultrasonic', label: 'HC-SR04', position: { x: 1.9, z: 0.25 }, rotationY: 0, props: {} },
        { id: 'oled-1', kind: 'oled', label: 'SSD1306 OLED', position: { x: 5.5, z: 0.1 }, rotationY: 0, props: {} },
        { id: 'buz-1', kind: 'buzzer', label: 'Alert Buzzer', position: { x: 6.5, z: 1.3 }, rotationY: 0, props: {} },
      ],
      wires: [
        { id: 'w-1', fromPin: '5V', toComponentId: 'us-1', toTerminal: 'VCC', color: '#ef4444' },
        { id: 'w-2', fromPin: 'D9', toComponentId: 'us-1', toTerminal: 'TRIG', color: '#f59e0b' },
        { id: 'w-3', fromPin: 'D10', toComponentId: 'us-1', toTerminal: 'ECHO', color: '#10b981' },
        { id: 'w-4', fromPin: 'GND', toComponentId: 'us-1', toTerminal: 'GND', color: '#334155' },
        { id: 'w-5', fromPin: 'A4', toComponentId: 'oled-1', toTerminal: 'SDA', color: '#8b5cf6' },
        { id: 'w-6', fromPin: 'A5', toComponentId: 'oled-1', toTerminal: 'SCL', color: '#3b82f6' },
        { id: 'w-7', fromPin: 'D8', toComponentId: 'buz-1', toTerminal: 'POS', color: '#ef4444' },
      ],
      updatedAt: new Date().toISOString(),
    }),
  },
  {
    id: 'servo-sweep',
    title: 'Servo + Pot',
    exampleCode: `// SG90 Servo Sweep Driven by Potentiometer
#include <Servo.h>

Servo servo1;
constexpr int POT_PIN = A0;

void setup() {
  Serial.begin(115200);
  servo1.attach(9, 544, 2400);
  Serial.println("Servo attached on D9");
}

void loop() {
  int angle = map(analogRead(POT_PIN), 0, 1023, 0, 180);
  servo1.write(angle);
  Serial.println("Servo angle updated");
  delay(200);
}`,
    build: () => ({
      schemaVersion: 1,
      name: 'SG90 Servo & Potentiometer',
      board: 'arduino-uno',
      components: [
        { id: 'srv-1', kind: 'servo', label: 'SG90 Servo', position: { x: 4.9, z: -0.25 }, rotationY: 0, props: {} },
        { id: 'pot-1', kind: 'pot', label: '10k Dial', position: { x: 1.95, z: 0.65 }, rotationY: 0, props: {} },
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
    exampleCode: `// ESP32 DHT22 Climate Monitor & Alert
#include <DHT.h>
#include <Wire.h>

constexpr int LED_PIN = 2;
constexpr int BUZ_PIN = 5;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZ_PIN, OUTPUT);
  Serial.println("ESP32 Climate Node Active");
}

void loop() {
  if (tempC >= 30) {
    digitalWrite(LED_PIN, HIGH);
    tone(BUZ_PIN, 2300);
    Serial.println("WARN: High temperature alert");
  } else {
    digitalWrite(LED_PIN, LOW);
    noTone(BUZ_PIN);
    Serial.println("Temp nominal");
  }
  delay(600);
}`,
    build: () => ({
      schemaVersion: 1,
      name: 'ESP32 DHT22 Climate Monitor',
      board: 'esp32-devkit',
      components: [
        { id: 'dht-1', kind: 'dht22', label: 'DHT22', position: { x: 1.75, z: 0.2 }, rotationY: 0, props: {} },
        { id: 'led-1', kind: 'led', label: 'Alert LED', position: { x: 3.7, z: -0.55 }, rotationY: 0, props: { color: '#ef4444', resistanceOhm: 220 } },
        { id: 'buz-1', kind: 'buzzer', label: 'Alarm Buzzer', position: { x: 3.9, z: 1.05 }, rotationY: 0, props: {} },
        { id: 'oled-1', kind: 'oled', label: 'SSD1306 OLED', position: { x: 5.85, z: 0.2 }, rotationY: 0, props: {} },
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
          x: Number.isFinite(c.position?.x) ? Math.max(-1.0, Math.min(8.6, c.position.x)) : 3.6,
          z: Number.isFinite(c.position?.z) ? Math.max(-3.8, Math.min(4.8, c.position.z)) : 0,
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

/** Computes real-time LED, servo, ultrasonic, buzzer, and OLED telemetry from circuit state. */
export function computeTelemetry(
  doc: CircuitDocument,
  params: SimulationParams,
  elapsedSec: number,
  sketchPins?: Record<string, boolean>,
  sketchServoDeg?: number | null,
  sketchBuzzer?: boolean | null
): TelemetrySnapshot {
  const logicV = BOARD_SPECS[doc.board].logicV;
  const hasDht = doc.components.some((c) => c.kind === 'dht22');
  const hasUs = doc.components.some((c) => c.kind === 'ultrasonic');
  const hasBuzzer = doc.components.some((c) => c.kind === 'buzzer');
  const ledComp = doc.components.find((c) => c.kind === 'led');
  const resistorOhm = ledComp?.props.resistanceOhm ?? 220;

  const ledWire = doc.wires.find(
    (w) =>
      doc.components.some((c) => c.id === w.toComponentId && c.kind === 'led') &&
      w.toTerminal === 'ANODE'
  );
  const ledPinKey = ledWire?.fromPin ?? (doc.board === 'esp32-devkit' ? 'GPIO2' : 'D13');

  const blinkOn = Math.sin(elapsedSec * params.blinkHz * Math.PI * 2) >= 0;
  const alertActive = hasDht && params.temperatureC >= 30;
  const sketchDrivenLed = sketchPins ? sketchPins[ledPinKey] : undefined;

  const ledOn =
    sketchDrivenLed !== undefined
      ? sketchDrivenLed
      : hasDht
        ? alertActive || params.buttonPressed
        : blinkOn || params.buttonPressed;

  const speedCmPerUs = (331.3 + 0.606 * params.temperatureC) / 10000;
  const echoUs = (params.obstacleCm * 2) / speedCmPerUs;
  const servoAngleDeg =
    sketchServoDeg !== null && sketchServoDeg !== undefined
      ? sketchServoDeg
      : params.autoSweep
        ? 90 + Math.sin(elapsedSec * 1.6) * 78
        : params.servoAngleDeg;
  const servoPulseUs = 544 + (servoAngleDeg / 180) * (2400 - 544);
  const ledCurrentMa = ledOn ? Math.max(0, ((logicV - 2.0) / resistorOhm) * 1000) : 0;
  const buzzerOn =
    sketchBuzzer !== null && sketchBuzzer !== undefined
      ? hasBuzzer && sketchBuzzer
      : hasBuzzer && (alertActive || params.buttonPressed || (hasUs && params.obstacleCm < 20));

  const pinStates: Record<string, boolean> = {
    ...(sketchPins ?? {}),
    [ledPinKey]: ledOn,
    D13: doc.board === 'arduino-uno' ? ledOn : Boolean(sketchPins?.D13),
    GPIO2: doc.board === 'esp32-devkit' ? ledOn : Boolean(sketchPins?.GPIO2),
  };

  const oledLines = hasUs
    ? [
        doc.board === 'esp32-devkit' ? 'ESP32  HC-SR04' : 'UNO R3 HC-SR04',
        `DIST: ${params.obstacleCm.toFixed(1)} cm`,
        `ECHO: ${Math.round(echoUs)} us`,
        params.obstacleCm < 22 ? 'STATE: OBSTACLE!' : 'STATE: CLEAR',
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
          `BTN : ${params.buttonPressed ? 'PRESSED' : 'OPEN'}`,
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
    pinStates,
  };
}
