export type DisciplineId = 'math' | 'physics' | 'chemistry' | 'electronics';
export type SkillLevel = 'basic' | 'intermediate' | 'advanced';

export interface FoundationTopicItem {
  id: string;
  discipline: DisciplineId;
  level: SkillLevel;
  title: string;
  formula: string;
  analogy: string;
  summary: string;
  sectors: string[];
  sandboxKey?:
    | 'math-map'
    | 'math-geometry'
    | 'math-trig'
    | 'math-matrix'
    | 'math-diff'
    | 'math-prob'
    | 'phys-force'
    | 'chem-lipo'
    | 'elec-ohm';
}

export const LEVEL_LABELS: Record<SkillLevel, string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const FOUNDATION_TOPICS: FoundationTopicItem[] = [
  // MATH: Basic -> Intermediate -> Advanced
  {
    id: 'm-pre-algebra',
    discipline: 'math',
    level: 'basic',
    title: 'Pre-Algebra: Ratios, Scaling & Signed Numbers',
    formula: 'out = outMin + (x − inMin) × (outMax − outMin) / (inMax − inMin)',
    analogy: 'Like resizing a recipe from 2 servings to 8 servings without changing its taste.',
    summary: 'Converts raw sensor readings (0–1023 ADC) into real angles (0–180°), motor speeds (−255 to +255), or battery percentages.',
    sectors: ['Arduino / Automation', 'Robotic Arm', 'UAV / Drone'],
    sandboxKey: 'math-map',
  },
  {
    id: 'm-algebra',
    discipline: 'math',
    level: 'basic',
    title: 'Algebra: Linear Equations & Calibration Curves',
    formula: 'y = m · x + b',
    analogy: 'Like calibrating a kitchen scale so an empty bowl always reads exactly 0 g.',
    summary: 'Models motor KV × Voltage speed curves, sensor bias offsets (b), and proportional gain (m) before writing firmware.',
    sectors: ['UAV / Drone', 'Automation', 'Schematic / PCB'],
    sandboxKey: 'math-map',
  },
  {
    id: 'm-geometry',
    discipline: 'math',
    level: 'basic',
    title: 'Geometry: Perimeter, Area, Volume & Kerf',
    formula: 'V = L × W × H · C = 2πr · Area_cut = Area − kerf',
    analogy: 'Like measuring fabric before cutting so sleeves actually fit the jacket.',
    summary: 'Sizes 3D printed robot enclosures, CNC pocket depths, laser-cut acrylic plates, and wheel travel per revolution.',
    sectors: ['3D Printing', 'CNC & Laser Cut', 'Mobile Robotics'],
    sandboxKey: 'math-geometry',
  },
  {
    id: 'm-trig',
    discipline: 'math',
    level: 'intermediate',
    title: 'Trigonometry: Unit Circle, Sine, Cosine & atan2',
    formula: 'x = r · cos(θ) · y = r · sin(θ) · θ = atan2(y, x)',
    analogy: 'Like a clock hand sweeping around a face—its tip height is sine and side reach is cosine.',
    summary: 'Solves robotic arm inverse kinematics, quadcopter tilt thrust vectors, camera field-of-view, and wheel heading.',
    sectors: ['Robotic Arm', 'UAV / Drone', 'Python OpenCV'],
    sandboxKey: 'math-trig',
  },
  {
    id: 'm-linear-alg',
    discipline: 'math',
    level: 'intermediate',
    title: 'Linear Algebra: Vectors, Dot Products & Rotation Matrices',
    formula: 'R(θ) = [cos θ, −sin θ; sin θ, cos θ] · v′ = R(θ) · v',
    analogy: 'Like rotating a transparent tracing sheet over a map while keeping every landmark accurate.',
    summary: 'Powers 3D CAD meshes, OpenCV image warping/perspective transforms, robot coordinate frames, and neural-network layers.',
    sectors: ['Python OpenCV', 'AI Engineering', '3D Design', 'Robotic Arm'],
    sandboxKey: 'math-matrix',
  },
  {
    id: 'm-diff-eq',
    discipline: 'math',
    level: 'advanced',
    title: 'Difference Equations & Discrete Calculus (PID & Filters)',
    formula: 'y[k] = (1 − α) · y[k−1] + α · x[k] · u[k] = Kp·e[k] + Kd·(e[k]−e[k−1])',
    analogy: 'Like smoothly steering a bicycle by reacting to both how far off-center you are and how fast you drift.',
    summary: 'Digital computers run step-by-step every few milliseconds; difference equations filter noisy IMUs and stabilize drones & arms.',
    sectors: ['UAV / Drone', 'Automation', 'Robotic Arm', 'AI Engineering'],
    sandboxKey: 'math-diff',
  },
  {
    id: 'm-prob',
    discipline: 'math',
    level: 'advanced',
    title: 'Probability, Statistics & AI Confidence / IoU',
    formula: 'IoU = Area(Overlap) / Area(Union) · P(object | frame)',
    analogy: 'Like comparing two overlapping photo cutouts to score how tightly a box matches the real object.',
    summary: 'Tunes object detection confidence thresholds, rejects noisy sonar outliers, and underpins Kalman filters & ML loss functions.',
    sectors: ['Object Detection', 'AI Engineering', 'Python OpenCV'],
    sandboxKey: 'math-prob',
  },

  // PHYSICS: Basic -> Intermediate -> Advanced
  {
    id: 'p-kinematics',
    discipline: 'physics',
    level: 'basic',
    title: 'Kinematics: Position, Velocity & Acceleration',
    formula: 'v = Δx / Δt · a = Δv / Δt · d = ½ · a · t²',
    analogy: 'Like watching a car speedometer climb smoothly from a stoplight.',
    summary: 'Plans safe braking distances for rovers, CNC feedrates, and smooth robotic arm acceleration profiles without jerking gears.',
    sectors: ['Automation', 'CNC & Laser Cut', 'Robotic Arm'],
    sandboxKey: 'phys-force',
  },
  {
    id: 'p-newton',
    discipline: 'physics',
    level: 'basic',
    title: 'Newton’s Laws & Torque on Levers',
    formula: 'F = m · a · τ = F × r (N·m or kg·cm)',
    analogy: 'Holding a heavy book close to your chest feels easy; stretching your arm straight out makes it heavy.',
    summary: 'Sizes shoulder servos for robotic arms, DC gear motors for rovers, and structural mounts for 3D printed chassis.',
    sectors: ['Robotic Arm', '3D Printing', 'Automation'],
    sandboxKey: 'phys-force',
  },
  {
    id: 'p-aero',
    discipline: 'physics',
    level: 'intermediate',
    title: 'Aerodynamics: Thrust, Drag & Tip Mach Limit',
    formula: 'T ∝ ρ · D⁴ · RPM² · v_tip = π · D · RPM / 60',
    analogy: 'Like fanning yourself faster—larger blades or faster swings push exponentially more air.',
    summary: 'Balances quadcopter thrust-to-weight (≥ 2:1), propeller efficiency, noise, and tip speed limits below Mach 0.7.',
    sectors: ['UAV / Drone'],
  },
  {
    id: 'p-optics-acoustics',
    discipline: 'physics',
    level: 'intermediate',
    title: 'Optics & Acoustics: Camera FOV & Ultrasonic Echo',
    formula: 'FOV = 2 · atan(sensor / 2f) · d = (c · t_echo) / 2',
    analogy: 'Like a flashlight cone widening with distance, or hearing your voice echo back from a cliff.',
    summary: 'Chooses lens focal lengths for Python OpenCV & object detection and compensates HC-SR04 speed of sound for air temperature.',
    sectors: ['Python OpenCV', 'Object Detection', 'Automation'],
  },
  {
    id: 'p-thermal-stress',
    discipline: 'physics',
    level: 'advanced',
    title: 'Thermal Dissipation, CNC Kerf & Structural Stress',
    formula: 'ΔT = P_loss · R_θJA · σ = F / A · Safety Factor ≥ 2.5',
    analogy: 'Like cooling hot soup faster with a wide bowl instead of a narrow mug.',
    summary: 'Prevents overheating motor drivers/voltage regulators/edge GPUs and predicts bend stress in carbon/aluminum/3D-printed parts.',
    sectors: ['Schematic / PCB', 'CNC & Laser Cut', '3D Printing', 'AI Engineering'],
  },

  // CHEMISTRY: Basic -> Intermediate -> Advanced
  {
    id: 'c-semiconductors',
    discipline: 'chemistry',
    level: 'basic',
    title: 'Conductors, Insulators & Silicon Semiconductors',
    formula: 'Cu (low ρ) · FR4 (insulator) · Si + P/B (N/P-type)',
    analogy: 'Copper is a wide highway for electrons; doped silicon is a smart tollgate that turns flow on or off.',
    summary: 'Explains why PCBs use copper traces on fiberglass, how LEDs emit colored light, and how transistors form every CPU & AI chip.',
    sectors: ['Schematic / PCB', 'AI Engineering'],
  },
  {
    id: 'c-lipo',
    discipline: 'chemistry',
    level: 'basic',
    title: 'Battery Electrochemistry (LiPo & Li-ion)',
    formula: 'Nominal 3.7 V · Full 4.2 V · Storage 3.85 V · Min Safe 3.3 V',
    analogy: 'Like tiny lithium shuttles swimming between two shelves—pushing past empty permanently damages the shelves.',
    summary: 'Controls drone flight times, safe C-rating current draw, thermal runaway prevention, and the 80% discharge rule.',
    sectors: ['UAV / Drone', 'Mobile Robotics'],
    sandboxKey: 'chem-lipo',
  },
  {
    id: 'c-materials',
    discipline: 'chemistry',
    level: 'intermediate',
    title: 'Polymers & Fabrication Safety (3D Print / CNC / Laser)',
    formula: 'PLA (60 °C) · PETG (80 °C) · ABS (100 °C) · Never Laser PVC!',
    analogy: 'Choosing the right jacket for the weather—PLA stays indoors, PETG handles sun & rain, carbon fiber handles crashes.',
    summary: 'Matches filament/resin/aluminum alloys to load and heat, and flags toxic chlorine gas hazards when laser cutting PVC/vinyl.',
    sectors: ['3D Printing', 'CNC & Laser Cut', 'UAV / Drone'],
  },
  {
    id: 'c-pcb-chem',
    discipline: 'chemistry',
    level: 'advanced',
    title: 'PCB Etching, Solder Flux & Surface Finishes',
    formula: 'Cu + 2FeCl₃ → CuCl₂ + 2FeCl₂ · Flux removes CuO',
    analogy: 'Flux is soap for hot metal—without it, solder refuses to grip tarnished copper pads.',
    summary: 'Covers lead-free SAC305 vs leaded solder wetting, rosin flux activation, ENIG gold vs HASL finishes, and conformal coating against moisture.',
    sectors: ['Schematic / PCB', 'Automation'],
  },

  // ELECTRONICS: Basic -> Intermediate -> Advanced
  {
    id: 'e-ohms',
    discipline: 'electronics',
    level: 'basic',
    title: 'Closed Loops, Ohm’s Law & Power Margin',
    formula: 'V = I × R · P = V × I',
    analogy: 'Voltage is water pressure, current is flow rate, and resistance is a narrow section in the pipe.',
    summary: 'Prevents burned LEDs, overloaded Arduino pins, and undersized resistors in every circuit.',
    sectors: ['Schematic / PCB', 'Automation', 'Robotic Arm'],
    sandboxKey: 'elec-ohm',
  },
  {
    id: 'e-drivers',
    discipline: 'electronics',
    level: 'intermediate',
    title: 'MOSFETs, H-Bridges, Regulators & Flyback Diodes',
    formula: 'V_out = V_in × R2 / (R1 + R2) · V_spike = −L · (dI/dt)',
    analogy: 'A microcontroller pin is a light switch trigger; a MOSFET or H-bridge is the heavy relay running the motor.',
    summary: 'Protects 3.3 V ESP32/Pi pins with dividers, drives bidirectional motors safely, and snubs inductive voltage spikes.',
    sectors: ['Schematic / PCB', 'Automation', 'UAV / Drone'],
  },
  {
    id: 'e-protocols',
    discipline: 'electronics',
    level: 'intermediate',
    title: 'Embedded Signals: PWM, ADC, I2C, SPI, UART & CAN',
    formula: 'I2C (2-wire) · SPI (4-wire fast) · UART (TX/RX) · 50 Hz Servo PWM',
    analogy: 'Think of I2C as a polite group chat with addresses, and SPI as a fast direct megaphone line.',
    summary: 'Connects sensors, OLEDs, flight controllers, ESCs (DShot), industrial PLCs (RS-485/Modbus), and edge AI cameras.',
    sectors: ['Automation', 'UAV / Drone', 'Python OpenCV', 'Robotic Arm'],
  },
  {
    id: 'e-pcb',
    discipline: 'electronics',
    level: 'advanced',
    title: 'Schematic Capture & PCB Layout Best Practices',
    formula: 'Keep return paths short · 100 nF decoupling per IC · DRC clean',
    analogy: 'Like planning city streets with separate highways for heavy trucks (motors) and bike lanes (sensors).',
    summary: 'Covers ERC/DRC checks, IPC-2152 trace width for current, continuous GND copper pours, thermal vias, and Gerber/BOM fabrication export.',
    sectors: ['Schematic / PCB', 'CNC & Laser Cut', 'UAV / Drone'],
  },
];
