import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  MetricReadout,
  NumericSliderField,
  SaveResultButton,
  type ToolSaveProp,
} from '../../../components/tools/ToolPrimitives';
import { BeginnerTip, JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile, toFileSlug } from '../../../shared/utils/jsonFile';
import {
  DEFAULT_ARM_CONFIG,
  DEFAULT_WAYPOINTS,
  parseArmProject,
  solveArmIk,
  type ArmConfig,
  type ArmProjectDoc,
  type ArmWaypoint,
} from '../domain/armKinematics';
import { ArmSceneEngine } from '../infrastructure/armSceneEngine';

/** Interactive 3D Robotic Arm Kinematics simulator with pick-and-place demo and JSON waypoints. */
export function Arm3DSimulator({ onSaveResult }: ToolSaveProp) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ArmSceneEngine | null>(null);

  const [name, setName] = useState('Pick & Place Arm');
  const [config, setConfig] = useState<ArmConfig>(DEFAULT_ARM_CONFIG);
  const [target, setTarget] = useState({ x: 14, y: 15, z: 0 });
  const [gripperOpen, setGripperOpen] = useState(1);
  const [waypoints, setWaypoints] = useState<ArmWaypoint[]>(DEFAULT_WAYPOINTS);
  const [demoRunning, setDemoRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [dockOpen, setDockOpen] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const ik = solveArmIk(target, config);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new ArmSceneEngine(el, target, config, gripperOpen);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.updateState(target, config, gripperOpen);
  }, [target, config, gripperOpen]);

  useEffect(() => {
    if (!demoRunning || waypoints.length === 0) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        const next = (prev + 1) % waypoints.length;
        const wp = waypoints[next];
        setTarget({ x: wp.x, y: wp.y, z: wp.z });
        setGripperOpen(wp.gripperOpen);
        return next;
      });
    }, 1850);
    return () => window.clearInterval(id);
  }, [demoRunning, waypoints]);

  const handleExport = () => {
    const doc: ArmProjectDoc = {
      schemaVersion: 1,
      type: 'robotic-arm-3d',
      name,
      config,
      waypoints,
      updatedAt: new Date().toISOString(),
    };
    downloadJsonFile(`arm-${toFileSlug(name)}.json`, doc);
    setFeedback('Exported arm waypoints JSON.');
  };

  const handleImport = async (file: File) => {
    const res = await readJsonFile(file);
    if (res.error) {
      setFeedback(res.error);
      return;
    }
    const parsed = parseArmProject(res.data);
    if (parsed.error || !parsed.doc) {
      setFeedback(parsed.error ?? 'Invalid arm JSON.');
      return;
    }
    setName(parsed.doc.name);
    setConfig(parsed.doc.config);
    setWaypoints(parsed.doc.waypoints);
    setFeedback(`Imported "${parsed.doc.name}" (${parsed.doc.waypoints.length} steps).`);
  };

  const recordWaypoint = () => {
    const wp: ArmWaypoint = {
      id: `wp-${Date.now().toString(36)}`,
      label: `Step ${waypoints.length + 1}`,
      x: target.x,
      y: target.y,
      z: target.z,
      gripperOpen,
    };
    setWaypoints((prev) => [...prev, wp]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">3D Kinematics Simulator</p>
          <input
            type="text"
            aria-label="Arm project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-transparent border-b border-transparent focus:border-[#3B82F6] outline-none font-display text-2xl font-semibold text-[#F8FAFC]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <JsonIoButtons onExport={handleExport} onImportFile={(f) => void handleImport(f)} />
          <SaveResultButton
            onClick={() =>
              onSaveResult(
                '3D Robotic Arm',
                `(${target.x}, ${target.y}, ${target.z}) cm → Base ${ik.baseDeg.toFixed(0)}°, Shoulder ${ik.shoulderDeg.toFixed(0)}°, Elbow ${ik.elbowDeg.toFixed(0)}°`
              )
            }
          />
        </div>
      </div>

      <BeginnerTip title="How inverse kinematics works">
        Instead of guessing three separate servo angles, just tell the robot <strong>where the glowing green dot should go (X, Y, Z)</strong>.
        The arm automatically calculates the exact Base, Shoulder, and Elbow angles in real time. Click <strong>Play Demo</strong> to watch it grab the orange cube!
      </BeginnerTip>

      {feedback && <p className="text-xs font-mono text-[#34D399]">{feedback}</p>}

      {/* 3D Viewport */}
      <div className="relative w-full h-[460px] sm:h-[510px] rounded-xl overflow-hidden border border-[#1F2737] bg-[#0B1019]">
        <div ref={mountRef} className="w-full h-full" />

        <div className="absolute top-3.5 left-4 z-10 pointer-events-none bg-[rgba(9,11,16,0.82)] border border-[#1F2737] rounded-lg px-3.5 py-2">
          <p className="text-xs font-semibold text-[#F8FAFC]">3-DOF Articulated Arm</p>
          <p className="text-[11px] font-mono text-[#94A3B8] mt-0.5">
            {ik.reachable ? 'Target Reachable' : 'Clamped — Out of Reach'} · Max {ik.maxReachCm} cm
          </p>
        </div>

        {/* Collapsible Bottom Dock */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 z-10 w-[min(95%,720px)] flex flex-col items-center transition-transform duration-200 ${
            dockOpen ? 'bottom-3.5 translate-y-0' : 'bottom-3.5 translate-y-[calc(100%-28px)]'
          }`}
        >
          <button
            type="button"
            onClick={() => setDockOpen((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono text-[#CBD5E1] bg-[rgba(13,17,25,0.92)] border border-b-0 border-[#242E42] rounded-t-md cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          <div className="w-full bg-[rgba(13,17,25,0.94)] border border-[#242E42] rounded-lg px-4 py-2 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setDemoRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#2563EB] hover:bg-[#3B82F6] text-[#F8FAFC] rounded-md cursor-pointer whitespace-nowrap"
            >
              {demoRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{demoRunning ? 'Stop Demo' : 'Play Pick & Place'}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfig((c) => ({ ...c, elbowUp: !c.elbowUp }))}
              className="px-3 py-1.5 text-xs font-medium bg-[#161B26] border border-[#242E42] text-[#E2E8F0] rounded-md cursor-pointer whitespace-nowrap"
            >
              Elbow: {config.elbowUp ? 'Up' : 'Down'}
            </button>

            <button
              type="button"
              onClick={() => setGripperOpen((g) => (g > 0.5 ? 0.15 : 1))}
              className="px-3 py-1.5 text-xs font-medium bg-[#161B26] border border-[#242E42] text-[#E2E8F0] rounded-md cursor-pointer whitespace-nowrap"
            >
              Gripper: {gripperOpen > 0.5 ? 'Open' : 'Closed'}
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.resetCamera()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-[#161B26] border border-[#242E42] text-[#CBD5E1] rounded-md cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset View</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Angle Readouts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricReadout label="Base Yaw" value={`${ik.baseDeg.toFixed(1)}°`} subtext={`${ik.baseServoUs} µs PWM`} />
        <MetricReadout label="Shoulder" value={`${ik.shoulderDeg.toFixed(1)}°`} subtext={`${ik.shoulderServoUs} µs PWM`} />
        <MetricReadout label="Elbow" value={`${ik.elbowDeg.toFixed(1)}°`} subtext={`${ik.elbowServoUs} µs PWM`} />
        <MetricReadout
          label="Reach Distance"
          value={ik.distCm.toFixed(1)}
          unit="cm"
          tone={ik.reachable ? 'good' : 'warn'}
          subtext={`Max ${ik.maxReachCm} cm`}
        />
      </div>

      {/* Sliders & Waypoint Program */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
          <p className="text-xs font-mono text-[#94A3B8]">Target Position (cm)</p>
          <NumericSliderField label="Forward / Back (X)" value={target.x} onChange={(x) => { setDemoRunning(false); setTarget((t) => ({ ...t, x })); }} min={-20} max={24} step={0.5} unit="cm" />
          <NumericSliderField label="Height Up / Down (Y)" value={target.y} onChange={(y) => { setDemoRunning(false); setTarget((t) => ({ ...t, y })); }} min={2} max={28} step={0.5} unit="cm" />
          <NumericSliderField label="Left / Right (Z)" value={target.z} onChange={(z) => { setDemoRunning(false); setTarget((t) => ({ ...t, z })); }} min={-20} max={20} step={0.5} unit="cm" />
          <NumericSliderField label="Gripper Opening" value={gripperOpen * 100} onChange={(v) => setGripperOpen(v / 100)} min={0} max={100} step={5} unit="%" />
        </div>

        <div className="xl:col-span-6 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-[#94A3B8]">Saved Motion Waypoints ({waypoints.length})</p>
            <button
              type="button"
              onClick={recordWaypoint}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] text-[#F8FAFC] rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span>Record Pose</span>
            </button>
          </div>

          <div className="divide-y divide-[#1F2737] max-h-60 overflow-y-auto">
            {waypoints.map((wp, idx) => (
              <div key={wp.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setDemoRunning(false);
                    setStepIdx(idx);
                    setTarget({ x: wp.x, y: wp.y, z: wp.z });
                    setGripperOpen(wp.gripperOpen);
                  }}
                  className={`text-left flex-1 truncate cursor-pointer ${
                    idx === stepIdx && demoRunning ? 'text-[#60A5FA] font-semibold' : 'text-[#E2E8F0] hover:text-[#60A5FA]'
                  }`}
                >
                  {idx + 1}. {wp.label}{' '}
                  <span className="font-mono text-[11px] text-[#64748B]">
                    ({wp.x}, {wp.y}, {wp.z}) cm
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setWaypoints((prev) => prev.filter((item) => item.id !== wp.id))}
                  className="p-1 text-[#64748B] hover:text-[#F43F5E] cursor-pointer"
                  aria-label="Remove waypoint"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
