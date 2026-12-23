import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateFabJob,
  calculatePcbTraceWidth,
  calculateVisionFov,
} from '../src/features/utilities/domain/sectorCalcs.ts';
import {
  BOARD_SPECS,
  STARTER_PRESETS,
  computeTelemetry,
  getBoardPins,
  parseCircuitJson,
} from '../src/features/mcu_lab/domain/circuitSchema.ts';
import { evaluateSketch } from '../src/features/mcu_lab/domain/sketchInterpreter.ts';
import {
  FOUNDATION_COURSES,
  FOUNDATION_TOPICS,
  emptyStudyState,
  parseStudyStateJson,
} from '../src/features/foundations/domain/foundationCurriculum.ts';

describe('sectorCalcs', () => {
  it('computes wider trace on internal layer than external layer', () => {
    const ext = calculatePcbTraceWidth({ currentAmps: 2, tempRiseC: 10, copperOz: 1, internalLayer: false });
    const intl = calculatePcbTraceWidth({ currentAmps: 2, tempRiseC: 10, copperOz: 1, internalLayer: true });
    assert.ok(ext.widthMm > 0 && intl.widthMm > ext.widthMm);
    assert.equal(ext.safeViaCount, 2);
  });

  it('computes horizontal FOV and px/cm resolution for OpenCV/YOLO', () => {
    const wide = calculateVisionFov({ sensorWidthMm: 3.6, focalLengthMm: 2.8, frameWidthPx: 1280, targetDistanceM: 2 });
    const tele = calculateVisionFov({ sensorWidthMm: 3.6, focalLengthMm: 6, frameWidthPx: 1280, targetDistanceM: 2 });
    assert.ok(wide.fovDeg > tele.fovDeg);
    assert.ok(tele.pxPerCm > wide.pxPerCm);
  });

  it('estimates filament mass, print duration, and laser kerf compensation', () => {
    const job = calculateFabJob({ volumeCm3: 20, infillPct: 40, densityGcm3: 1.24, kerfMm: 0.2, targetSlotMm: 3.0 });
    assert.ok(job.massGrams > 10 && job.printMinutesEst >= 5);
    assert.equal(Number(job.laserCompensatedSlotMm.toFixed(2)), 2.8);
  });
});

describe('circuitSchema', () => {
  it('exposes pins and specs for Arduino Uno and ESP32', () => {
    assert.equal(BOARD_SPECS['arduino-uno'].logicV, 5.0);
    assert.equal(BOARD_SPECS['esp32-devkit'].logicV, 3.3);
    assert.ok(getBoardPins('arduino-uno').some((p) => p.id === 'D13'));
    assert.ok(getBoardPins('esp32-devkit').some((p) => p.id === 'GPIO2'));
  });

  it('parses valid circuit JSON and rejects malformed or incomplete payloads', () => {
    const sample = STARTER_PRESETS[0].build();
    const ok = parseCircuitJson(JSON.stringify(sample));
    assert.ok(ok.doc && ok.doc.components.length === sample.components.length);
    assert.ok(parseCircuitJson('{bad json').error);
    assert.ok(parseCircuitJson('{}').error);
    assert.ok(parseCircuitJson('null').error);
  });

  it('computes telemetry for LED/button, ultrasonic, DHT22, and sketch overrides', () => {
    const baseParams = {
      running: true,
      blinkHz: 1,
      buttonPressed: true,
      obstacleCm: 15,
      servoAngleDeg: 45,
      autoSweep: false,
      potValue: 512,
      temperatureC: 32,
      humidityPct: 55,
      explodedAmount: 0,
    };

    const ledDoc = STARTER_PRESETS[0].build();
    const tLed = computeTelemetry(ledDoc, baseParams, 0.2);
    assert.equal(tLed.ledOn, true);
    assert.ok(tLed.ledCurrentMa > 0);
    assert.match(tLed.oledLines[0], /ARDUINO/);

    const usDoc = STARTER_PRESETS[1].build();
    const tUs = computeTelemetry(usDoc, baseParams, 0.2, undefined, 120, true);
    assert.equal(tUs.buzzerOn, true);
    assert.equal(tUs.servoAngleDeg, 120);
    assert.match(tUs.oledLines[3], /OBSTACLE/);

    const espDoc = STARTER_PRESETS[3].build();
    const tEsp = computeTelemetry(espDoc, baseParams, 0.2, { GPIO2: false }, null, false);
    assert.equal(tEsp.ledOn, false);
    assert.equal(tEsp.alertActive, true);
    assert.equal(tEsp.buzzerOn, false);
    assert.match(tEsp.oledLines[0], /ESP32/);
  });
});

describe('sketchInterpreter', () => {
  const baseEnv = {
    board: 'arduino-uno' as const,
    buttonPressed: false,
    obstacleCm: 12,
    temperatureC: 35,
    potValue: 512,
    elapsedSec: 0.1,
  };

  it('catches mismatched braces and missing setup/loop', () => {
    assert.ok(evaluateSketch('void setup() { pinMode(13, OUTPUT);', baseEnv).errors.length > 0);
    assert.ok(evaluateSketch('int x = 1;', baseEnv).errors.length > 0);
  });

  it('evaluates button, blink delay, servo map, ultrasonic tone, and Serial output', () => {
    const ledPreset = STARTER_PRESETS[0].exampleCode;
    const pressed = evaluateSketch(ledPreset, { ...baseEnv, buttonPressed: true });
    assert.equal(pressed.pinStates.D13, true);
    assert.ok(pressed.serialEvents.some((l) => l.includes('PRESSED')));

    const blinkLow = evaluateSketch(ledPreset, { ...baseEnv, buttonPressed: false, elapsedSec: 0.65 });
    assert.equal(blinkLow.pinStates.D13, false);

    const sonar = evaluateSketch(STARTER_PRESETS[1].exampleCode, baseEnv);
    assert.equal(sonar.buzzerOn, true);

    const sonarClear = evaluateSketch(STARTER_PRESETS[1].exampleCode, { ...baseEnv, obstacleCm: 50 });
    assert.equal(sonarClear.buzzerOn, false);

    const servo = evaluateSketch(STARTER_PRESETS[2].exampleCode, { ...baseEnv, potValue: 1023 });
    assert.equal(servo.servoAngleDeg, 180);

    const climate = evaluateSketch(STARTER_PRESETS[3].exampleCode, { ...baseEnv, board: 'esp32-devkit', temperatureC: 31 });
    assert.equal(climate.pinStates.GPIO2, true);
    assert.equal(climate.buzzerOn, true);

    const cool = evaluateSketch(STARTER_PRESETS[3].exampleCode, { ...baseEnv, board: 'esp32-devkit', temperatureC: 22 });
    assert.equal(cool.pinStates.GPIO2, false);
    assert.equal(cool.buzzerOn, false);
  });
});

describe('foundationCurriculum', () => {
  it('defines 4 Engineering Foundation courses with complete Read/Write/Study metadata', () => {
    assert.equal(FOUNDATION_COURSES.length, 4);
    assert.equal(FOUNDATION_TOPICS.length, 20);
    const ids = new Set<string>();
    for (const topic of FOUNDATION_TOPICS) {
      assert.ok(!ids.has(topic.id), `duplicate id ${topic.id}`);
      ids.add(topic.id);
      assert.ok(topic.workedExample.length > 0 && topic.practicePrompt.length > 0);
      assert.ok(topic.practiceSolution.length > 0 && topic.flashcardFront.length > 0);
      assert.ok(topic.quiz.options.length === 4 && topic.quiz.answerIndex >= 0 && topic.quiz.answerIndex < 4);
    }
  });

  it('validates and sanitizes Engineering Foundation study JSON payloads', () => {
    const empty = emptyStudyState();
    assert.deepEqual(empty.completed, []);
    assert.equal(parseStudyStateJson(null), null);
    assert.equal(parseStudyStateJson({}), null);

    const parsed = parseStudyStateJson({
      completed: ['m-pre-algebra', 42],
      notes: { 'm-pre-algebra': 'Key note', bad: 123 },
      scratchpads: { 'm-pre-algebra': 'step 1' },
      quizScores: { 'm-pre-algebra': true, bad: 'yes' },
    });
    assert.deepEqual(parsed, {
      completed: ['m-pre-algebra'],
      notes: { 'm-pre-algebra': 'Key note' },
      scratchpads: { 'm-pre-algebra': 'step 1' },
      quizScores: { 'm-pre-algebra': true },
    });
  });
});

