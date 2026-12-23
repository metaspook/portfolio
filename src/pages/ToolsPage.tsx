import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BatteryCharging,
  Binary,
  BookOpen,
  Box,
  Camera,
  CircuitBoard,
  Code2,
  Compass,
  Cpu,
  Download,
  Fan,
  Gauge,
  Hammer,
  MoveUpRight,
  Network,
  Radio,
  Scale,
  SlidersHorizontal,
  Trash2,
  Wrench,
  Zap,
} from 'lucide-react';
import { DroneRpmTool, LipoFlightTool } from '../components/tools/DroneTools';
import { PwmServoTool, SensorTimingTool } from '../components/tools/ArduinoTools';
import { ArmKinematicsTool, WheelDriveTool } from '../components/tools/RoboticsMechanicsTools';
import { CircuitSuiteTool, ResistorColorTool } from '../components/tools/ElectronicsTools';
import type { SavedLabEntry } from '../components/tools/ToolPrimitives';
import { ArchitecturesView } from '../features/architectures/presentation/ArchitecturesView';
import { FoundationsView } from '../features/foundations/presentation/FoundationsView';
import { ProgrammingView } from '../features/programming/presentation/ProgrammingView';
import { McuLab3DTool } from '../features/mcu_lab/presentation/McuLab3DTool';
import { Arm3DSimulator } from '../features/arm_sim/presentation/Arm3DSimulator';
import { Rover3DSimulator } from '../features/rover_sim/presentation/Rover3DSimulator';
import { UnitConverterTool } from '../features/utilities/presentation/UnitConverterTool';
import { EncoderDecoderTool } from '../features/utilities/presentation/EncoderDecoderTool';
import {
  FabricationCalcTool,
  PcbTraceTool,
  VisionFovTool,
} from '../features/utilities/presentation/EngineeringSectorTools';
import { JsonIoButtons } from '../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile } from '../shared/utils/jsonFile';

type PrimarySection = 'architectures' | 'foundation' | 'programming' | 'simulators' | 'utilities';

interface ToolDef {
  id: string;
  name: string;
  shortDesc: string;
  icon: typeof Fan;
}

const SECTIONS: { id: PrimarySection; label: string; icon: typeof Network }[] = [
  { id: 'architectures', label: 'Architectures', icon: Network },
  { id: 'foundation', label: 'Engineering Foundation', icon: BookOpen },
  { id: 'programming', label: 'Programming', icon: Code2 },
  { id: 'simulators', label: 'Simulators', icon: Box },
  { id: 'utilities', label: 'Utilities', icon: Wrench },
];

const SIMULATORS_LIST: ToolDef[] = [
  {
    id: 'mcu-lab-3d',
    name: 'Arduino & ESP32 3D Lab',
    shortDesc: 'Realistic boards, 3D wires, pressable button & runner',
    icon: Box,
  },
  {
    id: 'arm-3d',
    name: '3D Robotic Arm (IK)',
    shortDesc: 'Interactive 3-DOF arm, gripper & pick-and-place',
    icon: MoveUpRight,
  },
  {
    id: 'rover-3d',
    name: '3D Autonomous Rover',
    shortDesc: '4WD obstacle-avoid arena with live sonar beam',
    icon: Compass,
  },
];

const UTILITIES_LIST: ToolDef[] = [
  {
    id: 'pcb-trace',
    name: 'PCB Trace & Via Calc',
    shortDesc: 'IPC-2221 trace width, copper oz & via sizing',
    icon: CircuitBoard,
  },
  {
    id: 'fabrication-calc',
    name: '3D Print, CNC & Laser',
    shortDesc: 'Filament mass, kerf slot & laser safety check',
    icon: Hammer,
  },
  {
    id: 'vision-fov',
    name: 'OpenCV FOV & Detection',
    shortDesc: 'Lens angle, px/cm & YOLO min target check',
    icon: Camera,
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    shortDesc: 'Length, angle, torque, speed, power & temp',
    icon: Scale,
  },
  {
    id: 'encoders-decoders',
    name: 'Encoders & Decoders',
    shortDesc: '8-bit binary, hex, ASCII, Base64, URL & CRC-8',
    icon: Binary,
  },
  {
    id: 'drone-rpm',
    name: 'Drone Motor RPM & Pitch',
    shortDesc: 'KV × V, spinning prop, tip Mach & static thrust',
    icon: Fan,
  },
  {
    id: 'lipo-flight',
    name: 'LiPo & Flight Time',
    shortDesc: 'Pack voltage, C-rating, T:W & 80% safe rule',
    icon: BatteryCharging,
  },
  {
    id: 'pwm-servo',
    name: 'PWM & Servo Pulse',
    shortDesc: '50 Hz servo angles, duty cycle & Arduino code',
    icon: SlidersHorizontal,
  },
  {
    id: 'sensor-timing',
    name: 'Ultrasonic & ADC',
    shortDesc: 'HC-SR04 echo timing & 10/12-bit ADC volts',
    icon: Radio,
  },
  {
    id: 'wheel-drive',
    name: 'Robot Wheel Drive',
    shortDesc: 'Soccer & obstacle robot velocity and torque',
    icon: Gauge,
  },
  {
    id: 'arm-kinematics',
    name: '2-DOF Arm Calculator',
    shortDesc: 'Clickable 2D IK plane & servo torque sizing',
    icon: MoveUpRight,
  },
  {
    id: 'circuit-suite',
    name: "Ohm's Law, LED & Divider",
    shortDesc: 'Power margin, E24 LED resistor & 5V→3.3V',
    icon: Zap,
  },
  {
    id: 'resistor-code',
    name: 'Resistor Color Decoder',
    shortDesc: '4/5-band visual decoder + reverse Ω lookup',
    icon: Cpu,
  },
];

const STORAGE_KEY = 'robotics_engineering_log_v1';

function resolveSection(paramSection: string | null, paramTool: string | null): PrimarySection {
  if (
    paramSection === 'architectures' ||
    paramSection === 'foundation' ||
    paramSection === 'programming' ||
    paramSection === 'simulators' ||
    paramSection === 'utilities'
  ) {
    return paramSection;
  }
  if (paramTool && SIMULATORS_LIST.some((s) => s.id === paramTool)) return 'simulators';
  if (paramTool && UTILITIES_LIST.some((u) => u.id === paramTool)) return 'utilities';
  return 'architectures';
}

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [section, setSection] = useState<PrimarySection>(() =>
    resolveSection(searchParams.get('section'), searchParams.get('tool'))
  );
  const [simId, setSimId] = useState<string>(() => {
    const t = searchParams.get('tool');
    return t && SIMULATORS_LIST.some((s) => s.id === t) ? t : 'mcu-lab-3d';
  });
  const [utilId, setUtilId] = useState<string>(() => {
    const t = searchParams.get('tool');
    return t && UTILITIES_LIST.some((u) => u.id === t) ? t : 'pcb-trace';
  });
  const [savedLog, setSavedLog] = useState<SavedLabEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem('rec_workbench_saved_log_v1');
      return raw ? (JSON.parse(raw) as SavedLabEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [logNotice, setLogNotice] = useState<string | null>(null);

  useEffect(() => {
    const s = searchParams.get('section');
    const t = searchParams.get('tool');
    if (s || t) {
      const next = resolveSection(s, t);
      setSection(next);
      if (t && SIMULATORS_LIST.some((item) => item.id === t)) setSimId(t);
      if (t && UTILITIES_LIST.some((item) => item.id === t)) setUtilId(t);
    }
  }, [searchParams]);

  const selectSection = (next: PrimarySection) => {
    setSection(next);
    if (next === 'simulators') setSearchParams({ section: next, tool: simId }, { replace: true });
    else if (next === 'utilities') setSearchParams({ section: next, tool: utilId }, { replace: true });
    else setSearchParams({ section: next }, { replace: true });
  };

  const persistLog = (entries: SavedLabEntry[]) => {
    setSavedLog(entries);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSaveResult = (toolName: string, summary: string) => {
    const entry: SavedLabEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      toolName,
      summary,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    persistLog([entry, ...savedLog].slice(0, 40));
  };

  const handleExportLogJson = () => {
    downloadJsonFile('robotics-lab-log.json', {
      schemaVersion: 1,
      type: 'robotics-lab-log',
      entries: savedLog,
      exportedAt: new Date().toISOString(),
    });
    setLogNotice('Exported lab log JSON.');
  };

  const handleImportLogJson = async (file: File) => {
    const res = await readJsonFile<{ entries?: SavedLabEntry[] }>(file);
    if (res.error || !res.data || !Array.isArray(res.data.entries)) {
      setLogNotice(res.error ?? 'Invalid lab log JSON.');
      return;
    }
    const valid = res.data.entries.filter(
      (e): e is SavedLabEntry => Boolean(e && typeof e.toolName === 'string' && typeof e.summary === 'string')
    );
    persistLog([...valid, ...savedLog].slice(0, 40));
    setLogNotice(`Imported ${valid.length} entries.`);
  };

  const handleExportMarkdown = () => {
    if (savedLog.length === 0) return;
    const lines = [
      '# Robotics Engineering — Saved Calculations',
      '',
      ...savedLog.map((e) => `- **${e.toolName}** (${e.timestamp}): ${e.summary}`),
      '',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'robotics-engineering-log.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSimulator = () => {
    switch (simId) {
      case 'arm-3d':
        return <Arm3DSimulator onSaveResult={handleSaveResult} />;
      case 'rover-3d':
        return <Rover3DSimulator onSaveResult={handleSaveResult} />;
      default:
        return <McuLab3DTool onSaveResult={handleSaveResult} />;
    }
  };

  const renderUtility = () => {
    switch (utilId) {
      case 'pcb-trace':
        return <PcbTraceTool onSaveResult={handleSaveResult} />;
      case 'fabrication-calc':
        return <FabricationCalcTool onSaveResult={handleSaveResult} />;
      case 'vision-fov':
        return <VisionFovTool onSaveResult={handleSaveResult} />;
      case 'unit-converter':
        return <UnitConverterTool onSaveResult={handleSaveResult} />;
      case 'encoders-decoders':
        return <EncoderDecoderTool onSaveResult={handleSaveResult} />;
      case 'drone-rpm':
        return <DroneRpmTool onSaveResult={handleSaveResult} />;
      case 'lipo-flight':
        return <LipoFlightTool onSaveResult={handleSaveResult} />;
      case 'pwm-servo':
        return <PwmServoTool onSaveResult={handleSaveResult} />;
      case 'sensor-timing':
        return <SensorTimingTool onSaveResult={handleSaveResult} />;
      case 'wheel-drive':
        return <WheelDriveTool onSaveResult={handleSaveResult} />;
      case 'arm-kinematics':
        return <ArmKinematicsTool onSaveResult={handleSaveResult} />;
      case 'circuit-suite':
        return <CircuitSuiteTool onSaveResult={handleSaveResult} />;
      case 'resistor-code':
        return <ResistorColorTool onSaveResult={handleSaveResult} />;
      default:
        return <PcbTraceTool onSaveResult={handleSaveResult} />;
    }
  };

  const showSidebar = section === 'simulators' || section === 'utilities';
  const sidebarItems = section === 'simulators' ? SIMULATORS_LIST : UTILITIES_LIST;
  const activeSidebarId = section === 'simulators' ? simId : utilId;

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-10 lg:py-12">
      {/* Page Header + Primary 4-Section Menu */}
      <header className="pb-8 border-b border-[#1F2737] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-2">
            Learn <span aria-hidden="true">·</span> Simulate <span aria-hidden="true">·</span> Calculate
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            Robotics Engineering
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2 max-w-[68ch] leading-relaxed">
            Interactive hub across PCB/CAD/CNC/Laser, UAVs, OpenCV &amp; Object Detection, Robotic Arms,
            Automation, and AI—with Basic-to-Advanced Foundations, Programming, 3D Simulators, and Utilities.
          </p>
        </div>

        <nav
          role="tablist"
          aria-label="Robotics Engineering sections"
          className="flex flex-wrap gap-1.5 p-1 bg-[#11151E] border border-[#1F2737] rounded-lg shrink-0"
        >
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = sec.id === section;
            return (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectSection(sec.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Stage */}
      <div className={`mt-8 grid grid-cols-1 gap-6 items-start ${showSidebar ? 'lg:grid-cols-12' : ''}`}>
        {showSidebar && (
          <aside className="lg:col-span-3 space-y-6">
            <nav
              aria-label={section === 'simulators' ? '3D Simulators' : 'Engineering Utilities'}
              className="space-y-1.5"
            >
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeSidebarId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (section === 'simulators') setSimId(item.id);
                      else setUtilId(item.id);
                      setSearchParams({ section, tool: item.id }, { replace: true });
                    }}
                    className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${
                      isActive
                        ? 'bg-[#161E2E] border-[#3B82F6] text-[#F8FAFC]'
                        : 'bg-[#11151E] border-[#1F2737] text-[#CBD5E1] hover:border-[#2E3A52] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${isActive ? 'text-[#60A5FA]' : 'text-[#64748B]'}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-tight truncate">{item.name}</p>
                      <p className="text-[11px] text-[#94A3B8] mt-1 leading-snug">{item.shortDesc}</p>
                    </div>
                  </button>
                );
              })}
            </nav>

            {/* Shared Lab Log with JSON Import/Export + Markdown Export */}
            <div className="bg-[#11151E] border border-[#1F2737] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-mono text-[#94A3B8]">
                  Saved Lab Log ({savedLog.length})
                </p>
                {savedLog.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportMarkdown}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
                    >
                      <Download className="w-3 h-3" aria-hidden="true" />
                      <span>.md</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => persistLog([])}
                      className="text-[11px] text-[#64748B] hover:text-[#F43F5E] cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <JsonIoButtons
                  exportLabel="Export"
                  importLabel="Import"
                  onExport={handleExportLogJson}
                  onImportFile={(f) => void handleImportLogJson(f)}
                />
              </div>

              {logNotice && <p className="text-[11px] font-mono text-[#34D399]">{logNotice}</p>}

              {savedLog.length === 0 ? (
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Click <span className="text-[#CBD5E1]">Save Calculation</span> in any simulator or utility to keep notes locally or export as JSON.
                </p>
              ) : (
                <ul className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {savedLog.map((entry) => (
                    <li
                      key={entry.id}
                      className="pt-2.5 first:pt-0 border-t first:border-t-0 border-[#1F2737] flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#E2E8F0]">
                          {entry.toolName}{' '}
                          <span className="font-mono text-[10px] text-[#64748B]">· {entry.timestamp}</span>
                        </p>
                        <p className="text-[11px] font-mono text-[#94A3B8] mt-0.5 leading-snug break-words">
                          {entry.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => persistLog(savedLog.filter((item) => item.id !== entry.id))}
                        aria-label={`Remove ${entry.toolName} entry`}
                        className="text-[#64748B] hover:text-[#F43F5E] p-1 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        )}

        <section
          aria-label="Active Robotics Engineering view"
          className={`${showSidebar ? 'lg:col-span-9' : 'w-full'} bg-[#11151E]/90 backdrop-blur-sm border border-[#1F2737] rounded-xl p-6 sm:p-8`}
        >
          {section === 'architectures' && <ArchitecturesView />}
          {section === 'foundation' && <FoundationsView />}
          {section === 'programming' && <ProgrammingView />}
          {section === 'simulators' && renderSimulator()}
          {section === 'utilities' && renderUtility()}
        </section>
      </div>
    </div>
  );
}
