import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BatteryCharging,
  Box,
  Cpu,
  Download,
  Fan,
  Gauge,
  MoveUpRight,
  Radio,
  SlidersHorizontal,
  Trash2,
  Zap,
} from 'lucide-react';
import { DroneRpmTool, LipoFlightTool } from '../components/tools/DroneTools';
import { PwmServoTool, SensorTimingTool } from '../components/tools/ArduinoTools';
import { ArmKinematicsTool, WheelDriveTool } from '../components/tools/RoboticsMechanicsTools';
import { CircuitSuiteTool, ResistorColorTool } from '../components/tools/ElectronicsTools';
import { McuLab3DTool } from '../features/mcu_lab/presentation/McuLab3DTool';
import type { SavedLabEntry } from '../components/tools/ToolPrimitives';

type ModuleCategory = 'all' | 'uav' | 'arduino' | 'kinematics' | 'electronics';

interface ToolDefinition {
  id: string;
  name: string;
  shortDesc: string;
  category: Exclude<ModuleCategory, 'all'>;
  moduleLabel: string;
  icon: typeof Fan;
}

const TOOLS_CATALOG: ToolDefinition[] = [
  {
    id: 'drone-rpm',
    name: 'Drone Motor RPM & Pitch',
    shortDesc: 'KV × V, tip Mach, pitch speed & static thrust',
    category: 'uav',
    moduleLabel: 'UAV Propulsion',
    icon: Fan,
  },
  {
    id: 'lipo-flight',
    name: 'LiPo & Flight Time',
    shortDesc: 'Pack voltage, C-rating, T:W & 80% hover rule',
    category: 'uav',
    moduleLabel: 'UAV Power',
    icon: BatteryCharging,
  },
  {
    id: 'mcu-lab-3d',
    name: 'Arduino & ESP32 3D Lab',
    shortDesc: '3D simulator with breadboard, sensors & examples',
    category: 'arduino',
    moduleLabel: '3D Simulator',
    icon: Box,
  },
  {
    id: 'pwm-servo',
    name: 'PWM & Servo Pulse',
    shortDesc: '50 Hz servo angles, duty cycle & Arduino code',
    category: 'arduino',
    moduleLabel: 'Arduino Control',
    icon: SlidersHorizontal,
  },
  {
    id: 'sensor-timing',
    name: 'Ultrasonic & ADC',
    shortDesc: 'HC-SR04 echo timing & 10/12-bit ADC volts',
    category: 'arduino',
    moduleLabel: 'Sensors Lab',
    icon: Radio,
  },
  {
    id: 'wheel-drive',
    name: 'Robot Wheel Drive',
    shortDesc: 'Soccer & obstacle robot velocity and torque',
    category: 'kinematics',
    moduleLabel: 'Mobile Robotics',
    icon: Gauge,
  },
  {
    id: 'arm-kinematics',
    name: '2-DOF Arm Kinematics',
    shortDesc: 'Interactive IK angles & servo torque sizing',
    category: 'kinematics',
    moduleLabel: 'Mechanical Arm',
    icon: MoveUpRight,
  },
  {
    id: 'circuit-suite',
    name: "Ohm's Law, LED & Divider",
    shortDesc: 'Power margin, E24 LED resistor & 5V→3.3V',
    category: 'electronics',
    moduleLabel: 'Circuit Design',
    icon: Zap,
  },
  {
    id: 'resistor-code',
    name: 'Resistor Color Decoder',
    shortDesc: '4-band & 5-band axial color identifier',
    category: 'electronics',
    moduleLabel: 'Bench Components',
    icon: Cpu,
  },
];

const CATEGORIES: { id: ModuleCategory; label: string }[] = [
  { id: 'all', label: 'All Instruments (9)' },
  { id: 'uav', label: 'UAV & Drone' },
  { id: 'arduino', label: 'Arduino & Sensors' },
  { id: 'kinematics', label: 'Kinematics & Drive' },
  { id: 'electronics', label: 'Electronics' },
];

const STORAGE_KEY = 'rec_workbench_saved_log_v1';

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTool = searchParams.get('tool');
  const validInitial = TOOLS_CATALOG.some((t) => t.id === initialTool)
    ? (initialTool as string)
    : 'drone-rpm';

  const [activeToolId, setActiveToolId] = useState<string>(validInitial);
  const [categoryFilter, setCategoryFilter] = useState<ModuleCategory>('all');
  const [savedLog, setSavedLog] = useState<SavedLabEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedLabEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const paramTool = searchParams.get('tool');
    if (paramTool && TOOLS_CATALOG.some((t) => t.id === paramTool)) {
      setActiveToolId(paramTool);
    }
  }, [searchParams]);

  const handleSelectTool = (toolId: string) => {
    setActiveToolId(toolId);
    setSearchParams({ tool: toolId }, { replace: true });
  };

  const handleSaveResult = (toolName: string, summary: string) => {
    const entry: SavedLabEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      toolName,
      summary,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setSavedLog((prev) => {
      const updated = [entry, ...prev].slice(0, 25);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
  };

  const handleDeleteEntry = (id: string) => {
    setSavedLog((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const handleClearLog = () => {
    setSavedLog([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleExportMarkdown = () => {
    if (savedLog.length === 0) return;
    const lines = [
      '# DIP Foundation REC — Engineering Lab Calculations',
      '',
      ...savedLog.map(
        (entry) => `- **${entry.toolName}** (${entry.timestamp}): ${entry.summary}`
      ),
      '',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rec-lab-calculations.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredTools =
    categoryFilter === 'all'
      ? TOOLS_CATALOG
      : TOOLS_CATALOG.filter((t) => t.category === categoryFilter);

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'drone-rpm':
        return <DroneRpmTool onSaveResult={handleSaveResult} />;
      case 'lipo-flight':
        return <LipoFlightTool onSaveResult={handleSaveResult} />;
      case 'mcu-lab-3d':
        return <McuLab3DTool onSaveResult={handleSaveResult} />;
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
        return <DroneRpmTool onSaveResult={handleSaveResult} />;
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-10 lg:py-12">
      {/* Workbench Header */}
      <header className="pb-8 border-b border-[#1F2737] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-2">
            DIP Foundation <span aria-hidden="true">·</span> Robotics Engineer Certification (REC Batch-5)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            REC Robotics Engineering Workbench
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2 max-w-[68ch] leading-relaxed">
            Calibrated web instruments for UAV propulsion, LiPo battery sizing, Arduino PWM &amp;
            ultrasonic sensors, soccer robot drive trains, 2-DOF robotic arm kinematics, and
            prototyping circuits.
          </p>
        </div>

        {/* Category Filter Tabs (Interactive Functional Buttons) */}
        <div
          role="tablist"
          aria-label="Filter instruments by course module"
          className="flex flex-wrap gap-1.5 p-1 bg-[#11151E] border border-[#1F2737] rounded-lg"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat.id}
              onClick={() => {
                setCategoryFilter(cat.id);
                const matching =
                  cat.id === 'all'
                    ? TOOLS_CATALOG
                    : TOOLS_CATALOG.filter((t) => t.category === cat.id);
                if (matching.length > 0 && !matching.some((t) => t.id === activeToolId)) {
                  handleSelectTool(matching[0].id);
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </header>

      {/* Asymmetric Split Console: Left Tool Selector + Right Active Instrument */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Instrument Rail */}
        <aside className="lg:col-span-3 space-y-6">
          <nav aria-label="REC Robotics Calculators" className="space-y-1.5">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;
              const isActive = tool.id === activeToolId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelectTool(tool.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${
                    isActive
                      ? 'bg-[#161E2E] border-[#3B82F6] text-[#F8FAFC]'
                      : 'bg-[#11151E] border-[#1F2737] text-[#CBD5E1] hover:border-[#2E3A52] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      isActive ? 'text-[#60A5FA]' : 'text-[#64748B]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight truncate">{tool.name}</p>
                    <p className="text-[11px] text-[#94A3B8] mt-1 leading-snug">
                      {tool.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Saved Lab Log Panel */}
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
                    title="Download Markdown for GitHub REC report"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
                  >
                    <Download className="w-3 h-3" aria-hidden="true" />
                    <span>Export .md</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearLog}
                    className="text-[11px] text-[#64748B] hover:text-[#F43F5E] cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {savedLog.length === 0 ? (
              <p className="text-xs text-[#64748B] leading-relaxed">
                Click <span className="text-[#CBD5E1]">Save Calculation</span> inside any tool to
                record readings locally and export them for your REC GitHub documentation.
              </p>
            ) : (
              <ul className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {savedLog.map((entry) => (
                  <li
                    key={entry.id}
                    className="pt-2.5 first:pt-0 border-t first:border-t-0 border-[#1F2737] flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#E2E8F0]">
                        {entry.toolName}{' '}
                        <span className="font-mono text-[10px] text-[#64748B]">
                          · {entry.timestamp}
                        </span>
                      </p>
                      <p className="text-[11px] font-mono text-[#94A3B8] mt-0.5 leading-snug break-words">
                        {entry.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(entry.id)}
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

        {/* Main Active Instrument Stage */}
        <section
          aria-label="Active Robotics Engineering Instrument"
          className="lg:col-span-9 bg-[#11151E]/90 backdrop-blur-sm border border-[#1F2737] rounded-xl p-6 sm:p-8"
        >
          {renderActiveTool()}
        </section>
      </div>
    </div>
  );
}
