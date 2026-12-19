export type LangId = 'cpp' | 'python' | 'dart';
export type ProgLevel = 'basic' | 'intermediate' | 'advanced';

export interface ProgLesson {
  id: string;
  lang: LangId;
  level: ProgLevel;
  title: string;
  sectors: string[];
  summary: string;
  code: string;
}

export interface LangSpec {
  id: LangId;
  label: string;
  tagline: string;
  version: string;
  lintTitle: string;
  lintConfig: string;
}

export const LANG_SPECS: LangSpec[] = [
  {
    id: 'cpp',
    label: 'C / C++',
    tagline: 'Embedded Arduino, ESP32, Drones & Real-Time Arm Control',
    version: 'C++20 / C++23',
    lintTitle: '.clang-tidy (Embedded Safety & Modern C++)',
    lintConfig: `Checks: >
  -*,bugprone-*,cert-*,cppcoreguidelines-*,modernize-*,
  performance-*,readability-identifier-naming
WarningsAsErrors: 'bugprone-*,cert-*'
CheckOptions:
  - { key: readability-identifier-naming.VariableCase, value: camelBack }
  - { key: readability-identifier-naming.ConstantCase, value: UPPER_CASE }`,
  },
  {
    id: 'python',
    label: 'Python',
    tagline: 'OpenCV Vision, Object Detection, Automation & AI Engineering',
    version: 'Python 3.12+ / 3.13',
    lintTitle: 'pyproject.toml (Ruff + Strict Mypy)',
    lintConfig: `[tool.ruff]
target-version = "py312"
line-length = 100
lint.select = ["E", "F", "I", "UP", "B", "SIM", "ANN", "PERF"]

[tool.mypy]
python_version = "3.12"
strict = true
disallow_untyped_defs = true`,
  },
  {
    id: 'dart',
    label: 'Dart / Flutter',
    tagline: 'Cross-Platform Robot Control Apps, Telemetry & BLE/Wi-Fi UI',
    version: 'Dart 3.5+ / Flutter 3',
    lintTitle: 'analysis_options.yaml (Very Good / Strict Lints)',
    lintConfig: `include: package:flutter_lints/flutter.yaml
analyzer:
  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true
linter:
  rules:
    - prefer_final_locals
    - always_declare_return_types
    - avoid_print
    - unawaited_futures
    - use_super_parameters`,
  },
];

export const PROG_LESSONS: ProgLesson[] = [
  // C / C++
  {
    id: 'cpp-basic',
    lang: 'cpp',
    level: 'basic',
    title: 'Typed Constants, GPIO & Non-Blocking millis() Blink',
    sectors: ['Arduino / Automation', 'Schematic / PCB'],
    summary: 'Avoid delay() so sensors and buttons stay responsive while blinking LEDs or driving buzzers.',
    code: `#include <Arduino.h>

constexpr uint8_t LED_PIN = 13;
constexpr uint32_t INTERVAL_MS = 400;
uint32_t lastToggleMs = 0;
bool ledHigh = false;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  const uint32_t now = millis();
  if (now - lastToggleMs >= INTERVAL_MS) {
    lastToggleMs = now;
    ledHigh = !ledHigh;
    digitalWrite(LED_PIN, ledHigh ? HIGH : LOW);
  }
}`,
  },
  {
    id: 'cpp-inter',
    lang: 'cpp',
    level: 'intermediate',
    title: 'Discrete PID Controller Class (constexpr + std::clamp)',
    sectors: ['UAV / Drone', 'Robotic Arm', 'Automation'],
    summary: 'Clean, reusable C++17/20 PID loop with anti-windup clamping for drones, rovers, and servo arms.',
    code: `#include <algorithm>

class PidController {
 public:
  constexpr PidController(float kp, float ki, float kd, float outMax)
      : kp_(kp), ki_(ki), kd_(kd), outMax_(outMax) {}

  [[nodiscard]] float step(float target, float actual, float dt) noexcept {
    const float err = target - actual;
    integral_ = std::clamp(integral_ + err * dt, -outMax_, outMax_);
    const float deriv = dt > 0.0f ? (err - prevErr_) / dt : 0.0f;
    prevErr_ = err;
    return std::clamp(kp_ * err + ki_ * integral_ + kd_ * deriv, -outMax_, outMax_);
  }

 private:
  float kp_, ki_, kd_, outMax_;
  float integral_ = 0.0f;
  float prevErr_ = 0.0f;
};`,
  },
  {
    id: 'cpp-adv',
    lang: 'cpp',
    level: 'advanced',
    title: 'Zero-Allocation Telemetry Frame Parsing with std::span',
    sectors: ['UAV / Drone', 'Automation', 'Robotic Arm'],
    summary: 'Modern C++20 spans eliminate heap allocations and buffer-overflow bugs on microcontrollers.',
    code: `#include <cstdint>
#include <span>

struct ImuSample {
  int16_t rollDegX10;
  int16_t pitchDegX10;
  uint8_t crc;
};

[[nodiscard]] constexpr uint8_t crc8(std::span<const uint8_t> bytes) noexcept {
  uint8_t crc = 0x00;
  for (const uint8_t b : bytes) {
    crc ^= b;
    for (int i = 0; i < 8; ++i) {
      crc = (crc & 0x80) ? static_cast<uint8_t>((crc << 1) ^ 0x07) : static_cast<uint8_t>(crc << 1);
    }
  }
  return crc;
}`,
  },

  // PYTHON
  {
    id: 'py-basic',
    lang: 'python',
    level: 'basic',
    title: 'Modern Type Hints, Dataclasses & Safe Serial Reads',
    sectors: ['Automation', 'Robotic Arm'],
    summary: 'Use frozen dataclasses and PEP 604 unions (`|`) for crisp, bug-free robot telemetry scripts.',
    code: `from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class DistanceReading:
    cm: float
    sensor: str = "HC-SR04"

def classify_zone(reading: DistanceReading, stop_cm: float = 20.0) -> str:
    if reading.cm <= 0:
        return "invalid"
    if reading.cm < stop_cm:
        return "stop"
    return "clear"

print(classify_zone(DistanceReading(cm=14.5)))  # -> stop`,
  },
  {
    id: 'py-inter',
    lang: 'python',
    level: 'intermediate',
    title: 'Python OpenCV Color & Contour Tracking Pipeline',
    sectors: ['Python OpenCV', 'Object Detection', 'Automation'],
    summary: 'Convert BGR → HSV, mask target color, denoise, and compute object centroid `(cx, cy)` for aiming or sorting.',
    code: `import cv2
import numpy as np

def find_target_center(frame: np.ndarray) -> tuple[int, int] | None:
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, (100, 140, 80), (130, 255, 255))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return None
    largest = max(contours, key=cv2.contourArea)
    m = cv2.moments(largest)
    return (int(m["m10"] / m["m00"]), int(m["m01"] / m["m00"])) if m["m00"] > 0 else None`,
  },
  {
    id: 'py-adv',
    lang: 'python',
    level: 'advanced',
    title: 'AI Engineering: Edge Object Detection + Pattern Matching',
    sectors: ['Object Detection', 'AI Engineering', 'UAV / Drone'],
    summary: 'Combine typed inference records with `match`/`case` dispatch to steer drones or pick-and-place arms safely.',
    code: `from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class Detection:
    label: str
    confidence: float
    bbox_xywh: tuple[int, int, int, int]

def decide_action(det: Detection, min_conf: float = 0.65) -> str:
    if det.confidence < min_conf:
        return "ignore_low_confidence"
    match det.label:
        case "person":
            return "halt_and_alert"
        case "workpiece":
            return "dispatch_arm_pick"
        case "landing_pad":
            return "align_drone_center"
        case _:
            return "log_unknown"`,
  },

  // DART / FLUTTER
  {
    id: 'dart-basic',
    lang: 'dart',
    level: 'basic',
    title: 'Dart 3 Records & Null-Safe Sensor Formatting',
    sectors: ['UAV / Drone', 'Automation'],
    summary: 'Return multiple strongly typed telemetry values from one clean function using Dart 3 records.',
    code: `({double volts, bool lowBattery}) checkPack(double rawVolts, int cells) {
  final safeMin = cells * 3.5;
  return (volts: rawVolts, lowBattery: rawVolts < safeMin);
}

void main() {
  final status = checkPack(11.4, 3);
  final label = status.lowBattery ? 'LAND NOW' : 'OK';
  assert(label == 'OK');
}`,
  },
  {
    id: 'dart-inter',
    lang: 'dart',
    level: 'intermediate',
    title: 'Sealed Classes & Exhaustive Robot Command State',
    sectors: ['Robotic Arm', 'Automation', 'UAV / Drone'],
    summary: 'The compiler forces you to handle every robot state—eliminating forgotten UI or safety branches.',
    code: `sealed class RobotState {
  const RobotState();
}

final class Idle extends RobotState { const Idle(); }
final class Moving extends RobotState {
  const Moving({required this.targetX, required this.targetY});
  final double targetX;
  final double targetY;
}
final class Fault extends RobotState {
  const Fault(this.reason);
  final String reason;
}

String describe(RobotState state) => switch (state) {
  Idle() => 'Standby',
  Moving(:final targetX, :final targetY) => 'Moving to ($targetX, $targetY)',
  Fault(:final reason) => 'Emergency Stop: $reason',
};`,
  },
  {
    id: 'dart-adv',
    lang: 'dart',
    level: 'advanced',
    title: 'FFCA Layered Stream Repository for Live Robot Telemetry',
    sectors: ['AI Engineering', 'Object Detection', 'Automation'],
    summary: 'Separate transport streams (BLE/WebSocket) from presentation widgets for maintainable, testable Flutter apps.',
    code: `abstract interface class TelemetryRepository {
  Stream<Map<String, Object?>> watchFrames();
  Future<void> sendCommand(String verb, Map<String, Object?> args);
}

final class WatchTelemetryUseCase {
  const WatchTelemetryUseCase(this._repo);
  final TelemetryRepository _repo;

  Stream<double> watchBatteryVolts() => _repo
      .watchFrames()
      .map((frame) => (frame['batteryV'] as num?)?.toDouble() ?? 0.0)
      .distinct();
}`,
  },
];
