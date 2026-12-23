export type DisciplineId = 'math' | 'physics' | 'chemistry' | 'electronics';
export type SkillLevel = 'basic' | 'intermediate' | 'advanced';
export type StudyMode = 'read' | 'write' | 'study';

export type SandboxKey =
  | 'math-map'
  | 'math-geometry'
  | 'math-trig'
  | 'math-matrix'
  | 'math-diff'
  | 'math-prob'
  | 'phys-force'
  | 'chem-lipo'
  | 'elec-ohm';

export interface LessonQuiz {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface FoundationTopicItem {
  id: string;
  discipline: DisciplineId;
  level: SkillLevel;
  title: string;
  readMinutes: number;
  formula: string;
  analogy: string;
  summary: string;
  workedExample: string;
  practicePrompt: string;
  practiceSolution: string;
  flashcardFront: string;
  flashcardBack: string;
  quiz: LessonQuiz;
  sectors: string[];
  sandboxKey?: SandboxKey;
}

export interface FoundationCourseMeta {
  id: DisciplineId;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
}

export interface FoundationStudyState {
  completed: string[];
  notes: Record<string, string>;
  scratchpads: Record<string, string>;
  quizScores: Record<string, boolean>;
}

export const LEVEL_LABELS: Record<SkillLevel, string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const FOUNDATION_COURSES: FoundationCourseMeta[] = [
  {
    id: 'math',
    code: 'ENG-101',
    title: 'Engineering Mathematics',
    shortTitle: 'Mathematics',
    subtitle: 'Pre-Algebra → Algebra → Linear Algebra → Difference Eq.',
  },
  {
    id: 'physics',
    code: 'ENG-102',
    title: 'Engineering Physics',
    shortTitle: 'Physics',
    subtitle: 'Kinematics, Torque, Aero, Optics & Thermal Stress',
  },
  {
    id: 'chemistry',
    code: 'ENG-103',
    title: 'Engineering Chemistry',
    shortTitle: 'Chemistry',
    subtitle: 'Semiconductors, LiPo Cells, Materials & PCB Etching',
  },
  {
    id: 'electronics',
    code: 'ENG-104',
    title: 'Engineering Electronics',
    shortTitle: 'Electronics',
    subtitle: 'Ohm’s Law, Drivers, Embedded Buses & PCB Layout',
  },
];

export const FOUNDATION_TOPICS: FoundationTopicItem[] = [
  // ENG-101: MATHEMATICS
  {
    id: 'm-pre-algebra',
    discipline: 'math',
    level: 'basic',
    title: 'Pre-Algebra: Ratios, Scaling & Signed Numbers',
    readMinutes: 4,
    formula: 'out = outMin + (x − inMin) × (outMax − outMin) / (inMax − inMin)',
    analogy: 'Like resizing a recipe from 2 servings to 8 servings without changing its taste.',
    summary: 'Converts raw sensor numbers (0–1023 ADC) into real angles (0–180°), motor speeds (−255 to +255), or battery percentages.',
    workedExample: 'Input x = 512 on a 0–1023 pin mapped to 0–180° → 0 + (512 × 180) / 1023 ≈ 90.1° (center).',
    practicePrompt: 'Map raw ADC reading x = 256 (0–1023) to a PWM duty range of 0–255.',
    practiceSolution: 'out = 256 × 255 / 1023 ≈ 63.8 → PWM value 64 (~25% duty cycle).',
    flashcardFront: 'What happens to a signed speed value when you reverse a robot wheel?',
    flashcardBack: 'Its sign flips (e.g., +180 forward becomes −180 reverse), keeping the same speed magnitude.',
    quiz: {
      question: 'A sensor reads 0–1023 and maps to 0–100%. What percentage is raw value 512?',
      options: ['25%', '50%', '75%', '100%'],
      answerIndex: 1,
      explanation: '512 is half of 1023 (512 / 1023 ≈ 0.5005), so it maps to 50%.',
    },
    sectors: ['Arduino / Automation', 'Robotic Arm', 'UAV / Drone'],
    sandboxKey: 'math-map',
  },
  {
    id: 'm-algebra',
    discipline: 'math',
    level: 'basic',
    title: 'Algebra: Linear Equations & Calibration Curves',
    readMinutes: 4,
    formula: 'y = m · x + b',
    analogy: 'Like calibrating a kitchen scale so an empty bowl always reads exactly 0 g.',
    summary: 'Models motor KV × Voltage speed curves, sensor bias offsets (b), and proportional gain (m) before writing firmware.',
    workedExample: 'A 1000 KV motor on 11.1 V (3S) spins ~11,100 RPM no-load (slope m = 1000, offset b = 0).',
    practicePrompt: 'A temperature sensor outputs 0.5 V at 0 °C and rises 0.01 V/°C. Find voltage at 30 °C.',
    practiceSolution: 'V = 0.01 × 30 + 0.5 = 0.80 V.',
    flashcardFront: 'In y = m·x + b, what do m and b represent on a real sensor?',
    flashcardBack: 'm is sensitivity (scale per unit) and b is the zero-point offset (bias).',
    quiz: {
      question: 'If y = 2x + 5 and raw input x = 10, what is the calibrated output y?',
      options: ['15', '20', '25', '52'],
      answerIndex: 2,
      explanation: 'Substitute x = 10: 2(10) + 5 = 25.',
    },
    sectors: ['UAV / Drone', 'Automation', 'Schematic / PCB'],
    sandboxKey: 'math-map',
  },
  {
    id: 'm-geometry',
    discipline: 'math',
    level: 'basic',
    title: 'Geometry: Perimeter, Area, Volume & Kerf',
    readMinutes: 5,
    formula: 'V = L × W × H · C = 2πr · Slot_CAD = Target − kerf',
    analogy: 'Like measuring fabric before cutting so sleeves actually fit the jacket.',
    summary: 'Sizes 3D printed robot enclosures, CNC pocket depths, laser-cut acrylic plates, and wheel travel per revolution.',
    workedExample: 'A 65 mm diameter wheel has circumference C = π × 65 ≈ 204 mm per full turn.',
    practicePrompt: 'You need a 3.0 mm press-fit slot on a laser cutter with 0.2 mm kerf. What slot width do you draw in CAD?',
    practiceSolution: 'Slot_CAD = 3.0 − 0.2 = 2.8 mm so the beam vaporizes it out to 3.0 mm.',
    flashcardFront: 'Why subtract laser kerf from an inner hole/slot width?',
    flashcardBack: 'The laser beam removes extra material along the edge, making holes wider unless drawn slightly smaller.',
    quiz: {
      question: 'A rectangular plate is 100 mm × 50 mm × 4 mm. What is its volume in cm³?',
      options: ['2 cm³', '20 cm³', '200 cm³', '2000 cm³'],
      answerIndex: 1,
      explanation: '10 cm × 5 cm × 0.4 cm = 20 cm³ (divide mm³ by 1000).',
    },
    sectors: ['3D Printing', 'CNC & Laser Cut', 'Mobile Robotics'],
    sandboxKey: 'math-geometry',
  },
  {
    id: 'm-trig',
    discipline: 'math',
    level: 'intermediate',
    title: 'Trigonometry: Unit Circle, Sine, Cosine & atan2',
    readMinutes: 6,
    formula: 'x = r · cos(θ) · y = r · sin(θ) · θ = atan2(y, x)',
    analogy: 'Like a clock hand sweeping around a face—its tip height is sine and side reach is cosine.',
    summary: 'Solves robotic arm inverse kinematics, quadcopter tilt thrust vectors, camera field-of-view, and wheel heading.',
    workedExample: 'A 10 cm arm link tilted at θ = 60° reaches x = 10·cos(60°) = 5 cm out and y = 10·sin(60°) ≈ 8.66 cm up.',
    practicePrompt: 'Find the angle θ = atan2(y, x) when target coordinates are x = 4 cm, y = 4 cm.',
    practiceSolution: 'atan2(4, 4) = 45° (π/4 radians).',
    flashcardFront: 'Why prefer atan2(y, x) over atan(y / x) in robot code?',
    flashcardBack: 'atan2 handles x = 0 without dividing by zero and preserves the exact quadrant (all 360°).',
    quiz: {
      question: 'At θ = 0°, what are cos(θ) and sin(θ)?',
      options: ['0 and 1', '1 and 0', '0.707 and 0.707', '−1 and 0'],
      answerIndex: 1,
      explanation: 'At 0° the unit vector points straight along +X: x = cos(0°) = 1, y = sin(0°) = 0.',
    },
    sectors: ['Robotic Arm', 'UAV / Drone', 'Python OpenCV'],
    sandboxKey: 'math-trig',
  },
  {
    id: 'm-linear-alg',
    discipline: 'math',
    level: 'intermediate',
    title: 'Linear Algebra: Vectors, Dot Products & Rotation Matrices',
    readMinutes: 6,
    formula: 'R(θ) = [cos θ, −sin θ; sin θ, cos θ] · v′ = R(θ) · v',
    analogy: 'Like rotating a transparent tracing sheet over a map while keeping every landmark accurate.',
    summary: 'Powers 3D CAD meshes, OpenCV image warping/perspective transforms, robot coordinate frames, and neural-network layers.',
    workedExample: 'Rotating vector (1, 0) by θ = 90° gives R(90°)·(1,0) = (cos 90°, sin 90°) = (0, 1).',
    practicePrompt: 'Compute the dot product of a = (3, 4) and b = (2, −1).',
    practiceSolution: 'a · b = 3(2) + 4(−1) = 6 − 4 = 2.',
    flashcardFront: 'What does a dot product of zero tell you about two vectors?',
    flashcardBack: 'They are perpendicular (90° apart / orthogonal).',
    quiz: {
      question: 'Rotating vector (0, 1) counterclockwise by 90° yields which vector?',
      options: ['(1, 0)', '(−1, 0)', '(0, −1)', '(1, 1)'],
      answerIndex: 1,
      explanation: '+Y rotated 90° CCW lands on −X, i.e., (−1, 0).',
    },
    sectors: ['Python OpenCV', 'AI Engineering', '3D Design', 'Robotic Arm'],
    sandboxKey: 'math-matrix',
  },
  {
    id: 'm-diff-eq',
    discipline: 'math',
    level: 'advanced',
    title: 'Difference Equations & Discrete Control (PID & Filters)',
    readMinutes: 7,
    formula: 'y[k] = (1 − α)·y[k−1] + α·x[k] · u[k] = Kp·e[k] + Kd·(e[k]−e[k−1])',
    analogy: 'Like smoothly steering a bicycle by reacting to both how far off-center you are and how fast you drift.',
    summary: 'Digital computers run step-by-step every few milliseconds; difference equations filter noisy IMUs and stabilize drones & arms.',
    workedExample: 'If previous filtered value y[k−1] = 10, new reading x[k] = 20, α = 0.2 → y[k] = 0.8(10) + 0.2(20) = 12.',
    practicePrompt: 'With α = 0.5, y[0] = 0, and constant step input x = 10, compute y[1] and y[2].',
    practiceSolution: 'y[1] = 0.5(0) + 0.5(10) = 5; y[2] = 0.5(5) + 0.5(10) = 7.5.',
    flashcardFront: 'What changes when you lower α from 0.8 to 0.1 in an exponential filter?',
    flashcardBack: 'Noise becomes much smoother, but the signal responds slower (more lag).',
    quiz: {
      question: 'In a PID controller, which term reacts to how fast the error is changing?',
      options: ['Proportional (P)', 'Integral (I)', 'Derivative (D)', 'Feedforward'],
      answerIndex: 2,
      explanation: 'Derivative (Kd·Δe/Δt) dampens overshoot by opposing rapid error changes.',
    },
    sectors: ['UAV / Drone', 'Automation', 'Robotic Arm', 'AI Engineering'],
    sandboxKey: 'math-diff',
  },
  {
    id: 'm-prob',
    discipline: 'math',
    level: 'advanced',
    title: 'Probability, Statistics & AI Confidence / IoU',
    readMinutes: 6,
    formula: 'IoU = Area(Overlap) / Area(Union) · P(object | frame)',
    analogy: 'Like comparing two overlapping photo cutouts to score how tightly a box matches the real object.',
    summary: 'Tunes object detection confidence thresholds, rejects noisy sonar outliers, and underpins Kalman filters & ML loss functions.',
    workedExample: 'If two boxes overlap by 40 px² and their combined union is 80 px², IoU = 40 / 80 = 0.50 (50%).',
    practicePrompt: 'Increasing YOLO confidence threshold from 0.30 to 0.75 reduces false alarms. What is the trade-off?',
    practiceSolution: 'Recall drops—some real low-contrast or distant objects will be missed.',
    flashcardFront: 'What is a typical minimum IoU used to count a detection box as a true match?',
    flashcardBack: '0.50 (mAP@50), or averaged from 0.50 to 0.95 for stricter localization.',
    quiz: {
      question: 'Raising an object detector’s confidence threshold mainly reduces what?',
      options: ['Camera FPS', 'False positives (false alarms)', 'Image resolution', 'Battery voltage'],
      answerIndex: 1,
      explanation: 'Stricter thresholds filter out low-confidence false alarms at the risk of missing faint objects.',
    },
    sectors: ['Object Detection', 'AI Engineering', 'Python OpenCV'],
    sandboxKey: 'math-prob',
  },

  // ENG-102: PHYSICS
  {
    id: 'p-kinematics',
    discipline: 'physics',
    level: 'basic',
    title: 'Kinematics: Position, Velocity & Acceleration',
    readMinutes: 4,
    formula: 'v = Δx / Δt · a = Δv / Δt · d = ½ · a · t²',
    analogy: 'Like watching a car speedometer climb smoothly from a stoplight.',
    summary: 'Plans safe braking distances for rovers, CNC feedrates, and smooth robotic arm acceleration profiles without jerking gears.',
    workedExample: 'A rover accelerates from 0 to 2 m/s in 4 s → a = 2 / 4 = 0.5 m/s², covering d = 0.5×0.5×16 = 4 m.',
    practicePrompt: 'A CNC spindle travels 300 mm in 6 seconds. Find its feedrate in mm/s and mm/min.',
    practiceSolution: '300 / 6 = 50 mm/s → 50 × 60 = 3000 mm/min.',
    flashcardFront: 'Why use trapezoidal acceleration ramps instead of jumping straight to full speed?',
    flashcardBack: 'Sudden acceleration spikes torque and inertia, stripping plastic gears or losing stepper steps.',
    quiz: {
      question: 'If a robot moves 6 meters in 3 seconds at constant speed, what is its velocity?',
      options: ['0.5 m/s', '2 m/s', '9 m/s', '18 m/s'],
      answerIndex: 1,
      explanation: 'v = Δx / Δt = 6 / 3 = 2 m/s.',
    },
    sectors: ['Automation', 'CNC & Laser Cut', 'Robotic Arm'],
    sandboxKey: 'phys-force',
  },
  {
    id: 'p-newton',
    discipline: 'physics',
    level: 'basic',
    title: 'Newton’s Laws & Torque on Levers',
    readMinutes: 5,
    formula: 'F = m · a · τ = F × r (N·m or kg·cm)',
    analogy: 'Holding a heavy book close to your chest feels easy; stretching your arm straight out makes it heavy.',
    summary: 'Sizes shoulder servos for robotic arms, DC gear motors for rovers, and structural mounts for 3D printed chassis.',
    workedExample: '0.2 kg mass on a 20 cm arm → τ = 0.2 kg × 20 cm = 4.0 kg·cm (choose ≥ 8 kg·cm servo for 2× margin).',
    practicePrompt: 'How much torque does a 0.5 kg payload need at a horizontal arm reach of 15 cm?',
    practiceSolution: 'τ = 0.5 × 15 = 7.5 kg·cm (plus arm link weight).',
    flashcardFront: 'Why double the required servo torque compared to your static calculation?',
    flashcardBack: 'To handle dynamic acceleration, arm link weight, voltage sag, and avoid stalling/overheating.',
    quiz: {
      question: 'Doubling the length of a horizontal robot arm while keeping payload fixed does what to shoulder torque?',
      options: ['Halves it', 'Keeps it equal', 'Doubles it', 'Quadruples it'],
      answerIndex: 2,
      explanation: 'Torque τ = F × r scales linearly with lever arm distance r.',
    },
    sectors: ['Robotic Arm', '3D Printing', 'Automation'],
    sandboxKey: 'phys-force',
  },
  {
    id: 'p-aero',
    discipline: 'physics',
    level: 'intermediate',
    title: 'Aerodynamics: Thrust, Drag & Tip Mach Limit',
    readMinutes: 5,
    formula: 'T ∝ ρ · D⁴ · RPM² · v_tip = π · D · RPM / 60',
    analogy: 'Like fanning yourself faster—larger blades or faster swings push exponentially more air.',
    summary: 'Balances quadcopter thrust-to-weight (≥ 2:1), propeller efficiency, noise, and tip speed limits below Mach 0.7.',
    workedExample: 'A 1 kg quadcopter needs ≥ 2 kg total thrust across 4 motors → ≥ 500 g thrust per motor.',
    practicePrompt: 'If a 500 g drone runs 4 motors, what is the minimum thrust per motor for a 2:1 ratio?',
    practiceSolution: 'Total = 1000 g → 1000 / 4 = 250 g per motor.',
    flashcardFront: 'Why is a 2:1 thrust-to-weight ratio the baseline for quadcopters?',
    flashcardBack: 'Hovering sits near 50% throttle, leaving headroom to climb, recover from wind, and maneuver.',
    quiz: {
      question: 'For a 2:1 thrust-to-weight ratio, a quadcopter hovers near what throttle?',
      options: ['15%', '25%', '50%', '90%'],
      answerIndex: 2,
      explanation: 'At 2:1 max thrust, half of total thrust balances gravity for level hover.',
    },
    sectors: ['UAV / Drone'],
  },
  {
    id: 'p-optics-acoustics',
    discipline: 'physics',
    level: 'intermediate',
    title: 'Optics & Acoustics: Camera FOV & Ultrasonic Echo',
    readMinutes: 5,
    formula: 'FOV = 2 · atan(sensor / 2f) · d = (c · t_echo) / 2',
    analogy: 'Like a flashlight cone widening with distance, or hearing your voice echo back from a cliff.',
    summary: 'Chooses lens focal lengths for Python OpenCV & object detection and compensates HC-SR04 speed of sound for air temperature.',
    workedExample: 'An ultrasonic pulse returns in 1000 µs (c ≈ 0.0343 cm/µs) → d = (0.0343 × 1000) / 2 ≈ 17.2 cm.',
    practicePrompt: 'Why divide by 2 in the ultrasonic distance formula?',
    practiceSolution: 'Sound travels from sensor to object AND back to the sensor—twice the one-way distance.',
    flashcardFront: 'Does a longer focal length lens give a wider or narrower field of view?',
    flashcardBack: 'Narrower (more zoom, more pixels per cm on distant targets).',
    quiz: {
      question: 'Why does the ultrasonic formula divide sound travel distance by 2?',
      options: ['Two transducers are used', 'Wave travels out and back', 'Echo is half speed', 'Timer runs at 2×'],
      answerIndex: 1,
      explanation: 'Echo time measures the round trip, so dividing by 2 gives one-way range.',
    },
    sectors: ['Python OpenCV', 'Object Detection', 'Automation'],
  },
  {
    id: 'p-thermal-stress',
    discipline: 'physics',
    level: 'advanced',
    title: 'Thermal Dissipation, CNC Kerf & Structural Stress',
    readMinutes: 6,
    formula: 'ΔT = P_loss · R_θJA · σ = F / A · Safety Factor ≥ 2.5',
    analogy: 'Like cooling hot soup faster with a wide bowl instead of a narrow mug.',
    summary: 'Prevents overheating motor drivers/voltage regulators/edge GPUs and predicts bend stress in carbon/aluminum/3D-printed parts.',
    workedExample: 'Linear regulator dropping 12 V → 5 V at 0.5 A burns P = (12 − 5) × 0.5 = 3.5 W as heat (switch to a buck converter!).',
    practicePrompt: 'Calculate heat dissipated by a 7805 regulator dropping 9 V to 5 V at 0.4 A.',
    practiceSolution: 'P = (9 − 5) × 0.4 = 1.6 W.',
    flashcardFront: 'Why prefer a buck converter over a linear regulator for high-current drops?',
    flashcardBack: 'Linear regulators burn excess voltage as heat; buck converters switch efficiently (85–95%).',
    quiz: {
      question: 'A 12 V to 5 V linear regulator supplying 1 A turns how much power into heat?',
      options: ['1 W', '5 W', '7 W', '12 W'],
      answerIndex: 2,
      explanation: 'P_loss = (V_in − V_out) × I = (12 − 5) × 1 = 7 W.',
    },
    sectors: ['Schematic / PCB', 'CNC & Laser Cut', '3D Printing', 'AI Engineering'],
  },

  // ENG-103: CHEMISTRY
  {
    id: 'c-semiconductors',
    discipline: 'chemistry',
    level: 'basic',
    title: 'Conductors, Insulators & Silicon Semiconductors',
    readMinutes: 4,
    formula: 'Cu (low ρ) · FR4 (insulator) · Si + P/B (N/P-type)',
    analogy: 'Copper is a wide highway for electrons; doped silicon is a smart tollgate that turns flow on or off.',
    summary: 'Explains why PCBs use copper traces on fiberglass, how LEDs emit colored light, and how transistors form every CPU & AI chip.',
    workedExample: 'A silicon diode drops ~0.7 V forward, whereas a blue LED drops ~3.0 V due to wider semiconductor bandgap.',
    practicePrompt: 'Why do PCBs sandwich copper foil onto FR4 fiberglass instead of bare metal?',
    practiceSolution: 'FR4 insulates neighboring traces electrically while keeping the board rigid and heat-resistant.',
    flashcardFront: 'What determines an LED’s emitted color and forward voltage?',
    flashcardBack: 'The semiconductor material’s energy bandgap.',
    quiz: {
      question: 'Which material serves as the insulating structural base of most standard PCBs?',
      options: ['Copper', 'FR4 fiberglass-epoxy', 'Pure silicon', 'Lead solder'],
      answerIndex: 1,
      explanation: 'FR4 is flame-retardant woven fiberglass + epoxy that insulates copper layers.',
    },
    sectors: ['Schematic / PCB', 'AI Engineering'],
  },
  {
    id: 'c-lipo',
    discipline: 'chemistry',
    level: 'basic',
    title: 'Battery Electrochemistry (LiPo & Li-ion)',
    readMinutes: 5,
    formula: 'Nominal 3.7 V · Full 4.2 V · Storage 3.85 V · Min Safe 3.3 V',
    analogy: 'Like tiny lithium shuttles swimming between two shelves—pushing past empty permanently damages the shelves.',
    summary: 'Controls drone flight times, safe C-rating current draw, thermal runaway prevention, and the 80% discharge rule.',
    workedExample: 'A 4S LiPo (4 cells in series) is 16.8 V full, 14.8 V nominal, and 15.4 V at safe storage charge.',
    practicePrompt: 'Calculate the maximum continuous safe current of a 2200 mAh (2.2 Ah) 30C LiPo pack.',
    practiceSolution: '2.2 Ah × 30C = 66 A continuous.',
    flashcardFront: 'What voltage per cell should you store a LiPo pack at for more than a week?',
    flashcardBack: '3.80–3.85 V per cell to slow chemical degradation and swelling.',
    quiz: {
      question: 'What is the full charge voltage of a 3S LiPo battery?',
      options: ['11.1 V', '12.6 V', '14.8 V', '16.8 V'],
      answerIndex: 1,
      explanation: 'Each LiPo cell charges to 4.2 V max: 3 × 4.2 = 12.6 V.',
    },
    sectors: ['UAV / Drone', 'Mobile Robotics'],
    sandboxKey: 'chem-lipo',
  },
  {
    id: 'c-materials',
    discipline: 'chemistry',
    level: 'intermediate',
    title: 'Polymers & Fabrication Safety (3D Print / CNC / Laser)',
    readMinutes: 5,
    formula: 'PLA (60 °C) · PETG (80 °C) · ABS (100 °C) · Never Laser PVC!',
    analogy: 'Choosing the right jacket for the weather—PLA stays indoors, PETG handles sun & rain, carbon fiber handles crashes.',
    summary: 'Matches filament/resin/aluminum alloys to load and heat, and flags toxic chlorine gas hazards when laser cutting PVC/vinyl.',
    workedExample: 'A robot servo mount near a hot motor should be printed in PETG or ABS instead of PLA, which warps near 60 °C.',
    practicePrompt: 'Why is cutting PVC or vinyl on a CO₂ laser strictly forbidden?',
    practiceSolution: 'Heat decomposes PVC into hydrogen chloride / chlorine gas—toxic to breathe and corrosive to laser optics.',
    flashcardFront: 'Which common filament is stronger against sunlight and outdoor heat than PLA?',
    flashcardBack: 'PETG (or ASA/ABS in an enclosed printer).',
    quiz: {
      question: 'Which material must NEVER be cut with a laser cutter due to toxic chlorine gas?',
      options: ['Cast acrylic', 'Birch plywood', 'PVC / Vinyl', 'Cardboard'],
      answerIndex: 2,
      explanation: 'PVC releases hydrogen chloride gas when burned, harming lungs and ruining metal optics.',
    },
    sectors: ['3D Printing', 'CNC & Laser Cut', 'UAV / Drone'],
  },
  {
    id: 'c-pcb-chem',
    discipline: 'chemistry',
    level: 'advanced',
    title: 'PCB Etching, Solder Flux & Surface Finishes',
    readMinutes: 5,
    formula: 'Cu + 2FeCl₃ → CuCl₂ + 2FeCl₂ · Flux removes CuO',
    analogy: 'Flux is soap for hot metal—without it, solder refuses to grip tarnished copper pads.',
    summary: 'Covers lead-free SAC305 vs leaded solder wetting, rosin flux activation, ENIG gold vs HASL finishes, and conformal coating against moisture.',
    workedExample: 'A dull grey, blobby solder joint usually means oxidized pads or a cold iron—add fresh flux and reheat cleanly.',
    practicePrompt: 'Why do fine-pitch SMD chips prefer flat ENIG gold finish over HASL?',
    practiceSolution: 'ENIG pads stay completely flat and resist oxidation, preventing tombstoning and bridging.',
    flashcardFront: 'What is the chemical job of solder flux?',
    flashcardBack: 'Dissolve surface metal oxides so molten solder bonds cleanly to copper.',
    quiz: {
      question: 'What happens if you solder copper pads with no flux?',
      options: ['Copper turns to gold', 'Oxides prevent proper wetting', 'Voltage increases', 'Board cools faster'],
      answerIndex: 1,
      explanation: 'Oxide layers block molten solder from wetting and forming an intermetallic bond.',
    },
    sectors: ['Schematic / PCB', 'Automation'],
  },

  // ENG-104: ELECTRONICS
  {
    id: 'e-ohms',
    discipline: 'electronics',
    level: 'basic',
    title: 'Closed Loops, Ohm’s Law & Power Margin',
    readMinutes: 4,
    formula: 'V = I × R · P = V × I',
    analogy: 'Voltage is water pressure, current is flow rate, and resistance is a narrow section in the pipe.',
    summary: 'Prevents burned LEDs, overloaded Arduino pins, and undersized resistors in every circuit.',
    workedExample: 'Red LED (Vf = 2 V) on 5 V pin at 15 mA → R = (5 − 2) / 0.015 = 200 Ω (use standard 220 Ω).',
    practicePrompt: 'Find the minimum resistor for a 3.0 V blue LED driven from a 5 V pin at 10 mA.',
    practiceSolution: 'R = (5 − 3) / 0.010 = 200 Ω (220 Ω standard).',
    flashcardFront: 'Why must a circuit always form a closed loop back to GND?',
    flashcardBack: 'Current only flows when electrons have a continuous return path from positive back to ground.',
    quiz: {
      question: 'A 5 V supply feeds a 250 Ω resistor directly to GND. What current flows?',
      options: ['5 mA', '20 mA', '50 mA', '1250 mA'],
      answerIndex: 1,
      explanation: 'I = V / R = 5 / 250 = 0.02 A = 20 mA.',
    },
    sectors: ['Schematic / PCB', 'Automation', 'Robotic Arm'],
    sandboxKey: 'elec-ohm',
  },
  {
    id: 'e-drivers',
    discipline: 'electronics',
    level: 'intermediate',
    title: 'MOSFETs, H-Bridges, Regulators & Flyback Diodes',
    readMinutes: 6,
    formula: 'V_out = V_in × R2 / (R1 + R2) · V_spike = −L · (dI/dt)',
    analogy: 'A microcontroller pin is a light switch trigger; a MOSFET or H-bridge is the heavy relay running the motor.',
    summary: 'Protects 3.3 V ESP32/Pi pins with dividers, drives bidirectional motors safely, and snubs inductive voltage spikes.',
    workedExample: 'A voltage divider with R1 = 10 kΩ and R2 = 20 kΩ steps 5 V down to 5 × 20 / 30 = 3.33 V (safe for ESP32).',
    practicePrompt: 'Why wire a diode backwards (cathode to +V) across a relay coil or DC motor?',
    practiceSolution: 'When switched off, inductive collapse sends a reverse spike—the flyback diode loops it safely away from the MOSFET.',
    flashcardFront: 'Never connect a DC motor directly to an Arduino or ESP32 GPIO pin. Why?',
    flashcardBack: 'Motors draw hundreds of mA to amps (far over 20–40 mA pin limit) and kick back destructive voltage spikes.',
    quiz: {
      question: 'What protects a switching transistor from inductive voltage spikes when turning off a relay coil?',
      options: ['Pull-up resistor', 'Flyback diode', 'Fuse', 'LED'],
      answerIndex: 1,
      explanation: 'A flyback (freewheeling) diode clamps the reverse EMF spike safely across the coil.',
    },
    sectors: ['Schematic / PCB', 'Automation', 'UAV / Drone'],
  },
  {
    id: 'e-protocols',
    discipline: 'electronics',
    level: 'intermediate',
    title: 'Embedded Signals: PWM, ADC, I2C, SPI, UART & CAN',
    readMinutes: 6,
    formula: 'I2C (2-wire) · SPI (4-wire fast) · UART (TX/RX) · 50 Hz Servo PWM',
    analogy: 'Think of I2C as a polite group chat with addresses, and SPI as a fast direct megaphone line.',
    summary: 'Connects sensors, OLEDs, flight controllers, ESCs (DShot), industrial PLCs (RS-485/Modbus), and edge AI cameras.',
    workedExample: 'An SSD1306 OLED (0x3C) and MPU6050 IMU (0x68) share just 2 wires (SDA/SCL) on the same I2C bus.',
    practicePrompt: 'Which two wires are crossed when linking UART between two boards?',
    practiceSolution: 'Connect TX of board A to RX of board B, and RX of board A to TX of board B (plus shared GND).',
    flashcardFront: 'When should you pick SPI over I2C?',
    flashcardBack: 'When you need high speed (displays, SD cards, fast IMUs) and have extra chip-select (CS) pins.',
    quiz: {
      question: 'Which bus lets dozens of sensors share just two signal lines using device addresses?',
      options: ['SPI', 'I2C', 'UART', 'PWM'],
      answerIndex: 1,
      explanation: 'I2C uses SDA + SCL with 7-bit device addresses so multiple peripherals share one bus.',
    },
    sectors: ['Automation', 'UAV / Drone', 'Python OpenCV', 'Robotic Arm'],
  },
  {
    id: 'e-pcb',
    discipline: 'electronics',
    level: 'advanced',
    title: 'Schematic Capture & PCB Layout Best Practices',
    readMinutes: 7,
    formula: 'Short return paths · 100 nF decoupling per IC · ERC + DRC clean',
    analogy: 'Like planning city streets with separate highways for heavy trucks (motors) and bike lanes (sensors).',
    summary: 'Covers ERC/DRC checks, IPC-2152 trace width for current, continuous GND copper pours, thermal vias, and Gerber/BOM fabrication export.',
    workedExample: 'Place a 100 nF ceramic capacitor right next to each IC’s VCC/GND pins to swallow sharp switching spikes.',
    practicePrompt: 'Why keep a solid ground plane underneath high-speed SPI/clock signals?',
    practiceSolution: 'It gives return currents the shortest, lowest-inductance path directly under the trace, cutting EMI noise.',
    flashcardFront: 'What is the difference between ERC and DRC in KiCad?',
    flashcardBack: 'ERC checks schematic wiring logic (unconnected pins, power conflicts); DRC checks physical PCB spacing and rules.',
    quiz: {
      question: 'Which capacitor value is placed right beside almost every IC power pin to decouple switching noise?',
      options: ['1 pF', '100 nF (0.1 µF)', '1000 µF', '1 F supercap'],
      answerIndex: 1,
      explanation: 'A 100 nF ceramic cap right at VCC/GND suppresses high-frequency switching transients.',
    },
    sectors: ['Schematic / PCB', 'CNC & Laser Cut', 'UAV / Drone'],
  },
];

export function emptyStudyState(): FoundationStudyState {
  return { completed: [], notes: {}, scratchpads: {}, quizScores: {} };
}

/** Validates imported JSON into a safe FoundationStudyState object. */
export function parseStudyStateJson(raw: unknown): FoundationStudyState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<FoundationStudyState>;
  if (!Array.isArray(obj.completed)) return null;

  const sanitizeStringMap = (input: unknown): Record<string, string> => {
    if (!input || typeof input !== 'object') return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(input)) {
      if (typeof v === 'string') out[k] = v.slice(0, 8000);
    }
    return out;
  };

  const sanitizeBoolMap = (input: unknown): Record<string, boolean> => {
    if (!input || typeof input !== 'object') return {};
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(input)) {
      if (typeof v === 'boolean') out[k] = v;
    }
    return out;
  };

  return {
    completed: obj.completed.filter((id): id is string => typeof id === 'string'),
    notes: sanitizeStringMap(obj.notes),
    scratchpads: sanitizeStringMap(obj.scratchpads),
    quizScores: sanitizeBoolMap(obj.quizScores),
  };
}
