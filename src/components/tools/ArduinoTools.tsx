import { useState } from 'react';
import {
  CodeSnippetBox,
  MetricReadout,
  NumericSliderField,
  PresetBar,
  SaveResultButton,
  type ToolSaveProp,
} from './ToolPrimitives';

export function PwmServoTool({ onSaveResult }: ToolSaveProp) {
  const [mode, setMode] = useState<'servo' | 'pwm'>('servo');

  // Servo state
  const [angleDeg, setAngleDeg] = useState(90);
  const [minUs, setMinUs] = useState(544);
  const [maxUs, setMaxUs] = useState(2400);
  const [servoFreqHz, setServoFreqHz] = useState(50);

  // General PWM state
  const [pwmFreqHz, setPwmFreqHz] = useState(490);
  const [dutyPct, setDutyPct] = useState(50);
  const [bitDepth, setBitDepth] = useState(8);
  const [logicV, setLogicV] = useState(5.0);

  const periodUs =
    mode === 'servo'
      ? 1_000_000 / Math.max(servoFreqHz, 1)
      : 1_000_000 / Math.max(pwmFreqHz, 1);

  const pulseHighUs =
    mode === 'servo'
      ? minUs + (angleDeg / 180) * (maxUs - minUs)
      : periodUs * (dutyPct / 100);

  const pulseLowUs = Math.max(0, periodUs - pulseHighUs);
  const activeDutyPct = mode === 'servo' ? (pulseHighUs / periodUs) * 100 : dutyPct;
  const maxCounts = Math.pow(2, bitDepth) - 1;
  const rawPwmCount = Math.round((activeDutyPct / 100) * maxCounts);
  const avgVoltage = logicV * (activeDutyPct / 100);

  const arduinoSnippet =
    mode === 'servo'
      ? `#include <Servo.h>\nServo armServo;\n\nvoid setup() {\n  armServo.attach(9, ${minUs}, ${maxUs});\n}\n\nvoid loop() {\n  armServo.writeMicroseconds(${Math.round(pulseHighUs)}); // ${angleDeg}°\n}`
      : `// ${bitDepth}-bit PWM @ ${pwmFreqHz} Hz (${activeDutyPct.toFixed(1)}% duty)\nconst int pwmPin = 9;\n\nvoid setup() {\n  pinMode(pwmPin, OUTPUT);\n  analogWrite(pwmPin, ${rawPwmCount}); // ${avgVoltage.toFixed(2)} V avg\n}`;

  // Build 2-cycle oscilloscope square wave SVG
  const svgW = 420;
  const svgH = 120;
  const cycleW = 180;
  const startX = 30;
  const yHigh = 28;
  const yLow = 92;
  const visualDuty = Math.min(Math.max(activeDutyPct / 100, 0.04), 0.96);
  const highW = cycleW * visualDuty;

  const wavePath = [
    `M ${startX} ${yLow}`,
    `L ${startX} ${yHigh}`,
    `L ${startX + highW} ${yHigh}`,
    `L ${startX + highW} ${yLow}`,
    `L ${startX + cycleW} ${yLow}`,
    `L ${startX + cycleW} ${yHigh}`,
    `L ${startX + cycleW + highW} ${yHigh}`,
    `L ${startX + cycleW + highW} ${yLow}`,
    `L ${startX + cycleW * 2} ${yLow}`,
  ].join(' ');

  // Servo horn rotation angle (-90 to +90 deg visually)
  const hornRad = ((angleDeg - 90) * Math.PI) / 180;
  const hornX = 75 + Math.sin(hornRad) * 44;
  const hornY = 78 - Math.cos(hornRad) * 44;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">Arduino &amp; Actuator Control</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            PWM Duty Cycle &amp; Servo Pulse Width Calculator
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              mode === 'servo' ? 'Servo Pulse Width' : 'Arduino PWM',
              mode === 'servo'
                ? `${angleDeg}° (${minUs}–${maxUs} µs @ ${servoFreqHz} Hz) → Pulse ${Math.round(pulseHighUs)} µs (${activeDutyPct.toFixed(2)}% duty)`
                : `${pwmFreqHz} Hz · ${bitDepth}-bit · ${dutyPct}% duty → count ${rawPwmCount}/${maxCounts}, ${avgVoltage.toFixed(2)} V avg`
            )
          }
        />
      </div>

      {/* Mode Switch */}
      <div className="inline-flex p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
        <button
          type="button"
          onClick={() => setMode('servo')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            mode === 'servo'
              ? 'bg-[#2563EB] text-[#F8FAFC]'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          Servo Control (50 Hz)
        </button>
        <button
          type="button"
          onClick={() => setMode('pwm')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            mode === 'pwm'
              ? 'bg-[#2563EB] text-[#F8FAFC]'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          General PWM / Motor Driver
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
          {mode === 'servo' ? (
            <>
              <PresetBar
                label="Servo Calibration Presets"
                presets={[
                  {
                    label: 'Arduino Default (544–2400 µs)',
                    active: minUs === 544 && maxUs === 2400,
                    onSelect: () => {
                      setMinUs(544);
                      setMaxUs(2400);
                      setServoFreqHz(50);
                    },
                  },
                  {
                    label: 'Standard RC (1000–2000 µs)',
                    active: minUs === 1000 && maxUs === 2000,
                    onSelect: () => {
                      setMinUs(1000);
                      setMaxUs(2000);
                      setServoFreqHz(50);
                    },
                  },
                  {
                    label: 'MG996R Wide (500–2500 µs)',
                    active: minUs === 500 && maxUs === 2500,
                    onSelect: () => {
                      setMinUs(500);
                      setMaxUs(2500);
                      setServoFreqHz(50);
                    },
                  },
                ]}
              />

              <NumericSliderField
                label="Target Servo Angle"
                value={angleDeg}
                onChange={setAngleDeg}
                min={0}
                max={180}
                step={1}
                unit="deg"
              />
              <NumericSliderField
                label="Minimum Pulse (0°)"
                value={minUs}
                onChange={setMinUs}
                min={400}
                max={1200}
                step={4}
                unit="µs"
              />
              <NumericSliderField
                label="Maximum Pulse (180°)"
                value={maxUs}
                onChange={setMaxUs}
                min={1800}
                max={2600}
                step={10}
                unit="µs"
              />
              <NumericSliderField
                label="Refresh Frequency"
                value={servoFreqHz}
                onChange={setServoFreqHz}
                min={50}
                max={330}
                step={10}
                unit="Hz"
                hint="Analog servos use 50 Hz (20 ms period); digital servos accept up to 330 Hz."
              />
            </>
          ) : (
            <>
              <PresetBar
                label="MCU Timer Presets"
                presets={[
                  {
                    label: 'Uno Pin 9/10 (490 Hz · 8-bit)',
                    active: pwmFreqHz === 490 && bitDepth === 8,
                    onSelect: () => {
                      setPwmFreqHz(490);
                      setBitDepth(8);
                      setLogicV(5.0);
                    },
                  },
                  {
                    label: 'Uno Pin 5/6 (980 Hz · 8-bit)',
                    active: pwmFreqHz === 980 && bitDepth === 8,
                    onSelect: () => {
                      setPwmFreqHz(980);
                      setBitDepth(8);
                      setLogicV(5.0);
                    },
                  },
                  {
                    label: 'ESP32 LEDC (5 kHz · 10-bit)',
                    active: pwmFreqHz === 5000 && bitDepth === 10,
                    onSelect: () => {
                      setPwmFreqHz(5000);
                      setBitDepth(10);
                      setLogicV(3.3);
                    },
                  },
                ]}
              />

              <NumericSliderField
                label="Duty Cycle"
                value={dutyPct}
                onChange={setDutyPct}
                min={0}
                max={100}
                step={1}
                unit="%"
              />
              <NumericSliderField
                label="PWM Frequency"
                value={pwmFreqHz}
                onChange={setPwmFreqHz}
                min={50}
                max={20000}
                step={10}
                unit="Hz"
              />
              <div className="space-y-2">
                <span className="text-xs font-medium text-[#CBD5E1]">Timer Resolution</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[8, 10, 12].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBitDepth(b)}
                      className={`py-1.5 text-xs font-mono rounded-md cursor-pointer ${
                        bitDepth === b
                          ? 'bg-[#2563EB] text-[#F8FAFC]'
                          : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42]'
                      }`}
                    >
                      {b}-bit ({Math.pow(2, b) - 1})
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-xs font-medium text-[#CBD5E1]">Logic Voltage</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[5.0, 3.3].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setLogicV(v)}
                      className={`py-1.5 text-xs font-mono rounded-md cursor-pointer ${
                        logicV === v
                          ? 'bg-[#2563EB] text-[#F8FAFC]'
                          : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42]'
                      }`}
                    >
                      {v.toFixed(1)} V
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricReadout
              label="Pulse High Time (t_on)"
              value={pulseHighUs >= 1000 ? pulseHighUs.toFixed(0) : pulseHighUs.toFixed(1)}
              unit="µs"
              subtext={`Period T = ${(periodUs / 1000).toFixed(2)} ms · t_off = ${pulseLowUs.toFixed(0)} µs`}
            />
            <MetricReadout
              label={mode === 'servo' ? 'Duty Cycle @ 50 Hz' : 'Raw Timer Value'}
              value={mode === 'servo' ? activeDutyPct.toFixed(2) : String(rawPwmCount)}
              unit={mode === 'servo' ? '%' : `/ ${maxCounts}`}
              subtext={
                mode === 'servo'
                  ? `Angle: ${angleDeg}° across ${maxUs - minUs} µs span`
                  : `Effective Avg Voltage: ${avgVoltage.toFixed(2)} V`
              }
            />
          </div>

          {/* Oscilloscope + Optional Servo Dial */}
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className={mode === 'servo' ? 'sm:col-span-8' : 'sm:col-span-12'}>
                <p className="text-xs font-mono text-[#94A3B8] mb-2">
                  Oscilloscope Trace (2 Cycles)
                </p>
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label="PWM square waveform"
                >
                  <line x1="20" y1={yHigh} x2={svgW - 10} y2={yHigh} stroke="#1F2737" strokeDasharray="3 3" />
                  <line x1="20" y1={yLow} x2={svgW - 10} y2={yLow} stroke="#1F2737" />
                  <text x="8" y={yHigh + 4} fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono">
                    HI
                  </text>
                  <text x="8" y={yLow + 4} fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono">
                    0V
                  </text>
                  <path d={wavePath} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinejoin="round" />
                  <text
                    x={startX + cycleW / 2}
                    y={112}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="IBM Plex Mono"
                  >
                    T = {(periodUs / 1000).toFixed(2)} ms · Duty {activeDutyPct.toFixed(1)}%
                  </text>
                </svg>
              </div>

              {mode === 'servo' && (
                <div className="sm:col-span-4 flex flex-col items-center border-t sm:border-t-0 sm:border-l border-[#1F2737] pt-4 sm:pt-0 sm:pl-4">
                  <p className="text-xs font-mono text-[#94A3B8] mb-1">Servo Horn</p>
                  <svg viewBox="0 0 150 105" className="w-36 h-auto" role="img" aria-label="Servo horn angle indicator">
                    <path
                      d="M 25 78 A 50 50 0 0 1 125 78"
                      fill="none"
                      stroke="#1F2737"
                      strokeWidth="2"
                    />
                    <line
                      x1="75"
                      y1="78"
                      x2={hornX}
                      y2={hornY}
                      stroke="#3B82F6"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <circle cx="75" cy="78" r="8" fill="#161B26" stroke="#60A5FA" strokeWidth="2" />
                    <text x="16" y="96" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono">
                      0°
                    </text>
                    <text x="75" y="20" textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono">
                      90°
                    </text>
                    <text x="122" y="96" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono">
                      180°
                    </text>
                  </svg>
                </div>
              )}
            </div>
          </div>

          <CodeSnippetBox title="Arduino C++ Implementation" code={arduinoSnippet} />
        </div>
      </div>
    </div>
  );
}

export function SensorTimingTool({ onSaveResult }: ToolSaveProp) {
  const [subMode, setSubMode] = useState<'ultrasonic' | 'adc'>('ultrasonic');

  // HC-SR04 state
  const [echoUs, setEchoUs] = useState(1165);
  const [tempC, setTempC] = useState(28);

  // ADC state
  const [adcBits, setAdcBits] = useState(10);
  const [vRef, setVRef] = useState(5.0);
  const [adcRaw, setAdcRaw] = useState(512);

  // Ultrasonic math
  const speedOfSoundMs = 331.3 + 0.606 * tempC;
  const speedCmPerUs = speedOfSoundMs / 10000;
  const distanceCm = (echoUs * speedCmPerUs) / 2;
  const distanceIn = distanceCm / 2.54;
  const inValidRange = distanceCm >= 2 && distanceCm <= 400;

  // ADC math
  const maxAdc = Math.pow(2, adcBits) - 1;
  const clampedAdc = Math.min(adcRaw, maxAdc);
  const measuredV = (clampedAdc / maxAdc) * vRef;
  const resolutionMv = (vRef / maxAdc) * 1000;

  const targetX = Math.min(360, 75 + (Math.min(distanceCm, 400) / 400) * 285);

  const ultrasonicCode = `// HC-SR04 Obstacle Sensor (Temp-compensated @ ${tempC}°C)
long duration = pulseIn(ECHO_PIN, HIGH, 30000);
float speedCmPerUs = ${(speedCmPerUs).toFixed(5)}; // ${speedOfSoundMs.toFixed(1)} m/s
float distanceCm = (duration * speedCmPerUs) / 2.0;`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">Obstacle Avoiding Robot &amp; Sensors</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            HC-SR04 Ultrasonic Timing &amp; ADC Converter
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              subMode === 'ultrasonic' ? 'HC-SR04 Ultrasonic' : 'MCU ADC Converter',
              subMode === 'ultrasonic'
                ? `Echo ${echoUs} µs @ ${tempC}°C (${speedOfSoundMs.toFixed(1)} m/s) → ${distanceCm.toFixed(1)} cm`
                : `${adcBits}-bit ADC (${vRef}V ref) · Raw ${clampedAdc} → ${measuredV.toFixed(3)} V (${resolutionMv.toFixed(2)} mV/step)`
            )
          }
        />
      </div>

      <div className="inline-flex p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
        <button
          type="button"
          onClick={() => setSubMode('ultrasonic')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            subMode === 'ultrasonic'
              ? 'bg-[#2563EB] text-[#F8FAFC]'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          HC-SR04 Ultrasonic
        </button>
        <button
          type="button"
          onClick={() => setSubMode('adc')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            subMode === 'adc'
              ? 'bg-[#2563EB] text-[#F8FAFC]'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          ADC Counts ↔ Voltage
        </button>
      </div>

      {subMode === 'ultrasonic' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
            <NumericSliderField
              label="Echo Pulse Duration"
              value={echoUs}
              onChange={setEchoUs}
              min={100}
              max={25000}
              step={10}
              unit="µs"
              hint="Round-trip flight time returned by Arduino pulseIn()."
            />
            <NumericSliderField
              label="Ambient Air Temperature"
              value={tempC}
              onChange={setTempC}
              min={0}
              max={45}
              step={1}
              unit="°C"
              hint="Speed of sound rises by 0.606 m/s per °C (Dhaka lab avg ~28°C)."
            />
          </div>

          <div className="xl:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MetricReadout
                label="Measured Distance"
                value={distanceCm.toFixed(1)}
                unit="cm"
                subtext={`${(distanceCm / 100).toFixed(3)} m · ${distanceIn.toFixed(1)} in`}
                tone={inValidRange ? 'good' : 'warn'}
              />
              <MetricReadout
                label="Acoustic Velocity"
                value={speedOfSoundMs.toFixed(1)}
                unit="m/s"
                subtext={
                  inValidRange
                    ? 'Within HC-SR04 2–400 cm Spec'
                    : 'Outside Nominal 2–400 cm Range'
                }
              />
            </div>

            <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
              <p className="text-xs font-mono text-[#94A3B8] mb-2">
                Ultrasonic 15° Beam &amp; Target Reflection
              </p>
              <svg viewBox="0 0 400 100" className="w-full h-auto" role="img" aria-label="Ultrasonic beam reflection">
                {/* Sensor block */}
                <rect x="16" y="30" width="34" height="40" rx="4" fill="#161B26" stroke="#3B82F6" strokeWidth="1.5" />
                <circle cx="33" cy="41" r="6" fill="#090B10" stroke="#60A5FA" />
                <circle cx="33" cy="59" r="6" fill="#090B10" stroke="#60A5FA" />
                {/* Beam cone */}
                <polygon
                  points={`50,50 ${targetX},22 ${targetX},78`}
                  fill="#3B82F6"
                  fillOpacity="0.12"
                />
                {/* Outbound & return waves */}
                <line x1="50" y1="44" x2={targetX} y2="44" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="5 3" />
                <line x1={targetX} y1="56" x2="50" y2="56" stroke="#10B981" strokeWidth="1.5" strokeDasharray="5 3" />
                {/* Obstacle wall */}
                <rect x={targetX} y="16" width="8" height="68" rx="2" fill="#CBD5E1" />
                <text
                  x={(50 + targetX) / 2}
                  y="92"
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="10"
                  fontFamily="IBM Plex Mono"
                >
                  d = {distanceCm.toFixed(1)} cm ({echoUs} µs round-trip)
                </text>
              </svg>
            </div>

            <CodeSnippetBox title="Temperature-Compensated Arduino Snippet" code={ultrasonicCode} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
            <PresetBar
              label="Board ADC Profiles"
              presets={[
                {
                  label: 'Arduino Uno (10-bit · 5V)',
                  active: adcBits === 10 && vRef === 5.0,
                  onSelect: () => {
                    setAdcBits(10);
                    setVRef(5.0);
                    setAdcRaw(512);
                  },
                },
                {
                  label: 'ESP32 / STM32 (12-bit · 3.3V)',
                  active: adcBits === 12 && vRef === 3.3,
                  onSelect: () => {
                    setAdcBits(12);
                    setVRef(3.3);
                    setAdcRaw(2048);
                  },
                },
              ]}
            />

            <NumericSliderField
              label="Raw ADC Reading"
              value={clampedAdc}
              onChange={setAdcRaw}
              min={0}
              max={maxAdc}
              step={1}
              unit="LSB"
            />
            <NumericSliderField
              label="Reference Voltage (Vref)"
              value={vRef}
              onChange={setVRef}
              min={1.1}
              max={5.5}
              step={0.1}
              unit="V"
            />
          </div>

          <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            <MetricReadout
              label="Measured Input Voltage"
              value={measuredV.toFixed(3)}
              unit="V"
              subtext={`${(measuredV * 1000).toFixed(1)} mV (${((clampedAdc / maxAdc) * 100).toFixed(1)}% of full scale)`}
            />
            <MetricReadout
              label="Step Resolution (1 LSB)"
              value={resolutionMv.toFixed(2)}
              unit="mV"
              subtext={`${adcBits}-bit ADC · ${maxAdc + 1} discrete levels`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
