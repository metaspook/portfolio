import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  MetricReadout,
  NumericSliderField,
  SaveResultButton,
  type ToolSaveProp,
} from '../../../components/tools/ToolPrimitives';
import { BeginnerTip, JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile, toFileSlug } from '../../../shared/utils/jsonFile';
import {
  DEFAULT_OBSTACLES,
  parseRoverArena,
  type ArenaObstacle,
  type RoverArenaDoc,
  type RoverSettings,
  type RoverTelemetry,
} from '../domain/roverDomain';
import { RoverSceneEngine } from '../infrastructure/roverSceneEngine';

/** Interactive 3D Autonomous 4WD Rover arena simulator with JSON import/export. */
export function Rover3DSimulator({ onSaveResult }: ToolSaveProp) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RoverSceneEngine | null>(null);

  const [name, setName] = useState('Obstacle Rover Arena');
  const [obstacles, setObstacles] = useState<ArenaObstacle[]>(DEFAULT_OBSTACLES);
  const [settings, setSettings] = useState<RoverSettings>({
    mode: 'auto',
    maxSpeed: 6,
    avoidDistCm: 55,
    running: true,
  });
  const [dockOpen, setDockOpen] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<RoverTelemetry>({
    distanceCm: 140,
    speedMs: 0,
    headingDeg: 0,
    stateLabel: 'Cruising Clear',
    posX: 0,
    posZ: 0,
  });

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new RoverSceneEngine(el, obstacles, settings, (t) => setTelemetry(t));
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.updateState(obstacles, settings);
  }, [obstacles, settings]);

  // Keyboard WASD / Arrow support in manual mode
  useEffect(() => {
    if (settings.mode !== 'manual') {
      engineRef.current?.setManualInput({ forward: 0, turn: 0 });
      return;
    }
    const pressed = new Set<string>();
    const sync = () => {
      const f = (pressed.has('w') || pressed.has('arrowup') ? 1 : 0) - (pressed.has('s') || pressed.has('arrowdown') ? 1 : 0);
      const t = (pressed.has('a') || pressed.has('arrowleft') ? 1 : 0) - (pressed.has('d') || pressed.has('arrowright') ? 1 : 0);
      engineRef.current?.setManualInput({ forward: f, turn: t });
    };
    const down = (e: KeyboardEvent) => {
      pressed.add(e.key.toLowerCase());
      sync();
    };
    const up = (e: KeyboardEvent) => {
      pressed.delete(e.key.toLowerCase());
      sync();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [settings.mode]);

  const addRandomObstacle = () => {
    const palette = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444'];
    const angle = Math.random() * Math.PI * 2;
    const dist = 5.5 + Math.random() * 8;
    setObstacles((prev) => [
      ...prev,
      {
        id: `obs-${Date.now().toString(36)}`,
        x: Number((Math.cos(angle) * dist).toFixed(1)),
        z: Number((Math.sin(angle) * dist).toFixed(1)),
        w: 2.8,
        d: 2.8,
        h: 3.0,
        color: palette[prev.length % palette.length],
      },
    ]);
  };

  const handleExport = () => {
    const doc: RoverArenaDoc = {
      schemaVersion: 1,
      type: 'autonomous-rover-3d',
      name,
      avoidDistCm: settings.avoidDistCm,
      maxSpeed: settings.maxSpeed,
      obstacles,
      updatedAt: new Date().toISOString(),
    };
    downloadJsonFile(`rover-${toFileSlug(name)}.json`, doc);
    setFeedback('Exported rover arena JSON.');
  };

  const handleImport = async (file: File) => {
    const res = await readJsonFile(file);
    if (res.error) {
      setFeedback(res.error);
      return;
    }
    const parsed = parseRoverArena(res.data);
    if (parsed.error || !parsed.doc) {
      setFeedback(parsed.error ?? 'Invalid arena JSON.');
      return;
    }
    setName(parsed.doc.name);
    setObstacles(parsed.doc.obstacles);
    setSettings((s) => ({
      ...s,
      avoidDistCm: parsed.doc!.avoidDistCm,
      maxSpeed: parsed.doc!.maxSpeed,
    }));
    setFeedback(`Imported "${parsed.doc.name}" (${parsed.doc.obstacles.length} blocks).`);
  };

  const driveBtn = (forward: number, turn: number) => ({
    onPointerDown: () => engineRef.current?.setManualInput({ forward, turn }),
    onPointerUp: () => engineRef.current?.setManualInput({ forward: 0, turn: 0 }),
    onPointerLeave: () => engineRef.current?.setManualInput({ forward: 0, turn: 0 }),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">3D Autonomous Robotics Simulator</p>
          <input
            type="text"
            aria-label="Arena name"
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
                '3D Rover Arena',
                `${telemetry.stateLabel} · Sonar ${telemetry.distanceCm.toFixed(0)} cm · Avoid @ ${settings.avoidDistCm} cm (${obstacles.length} obstacles)`
              )
            }
          />
        </div>
      </div>

      <BeginnerTip title="How an obstacle-avoiding rover thinks">
        The front green beam is an <strong>ultrasonic sensor (HC-SR04)</strong> measuring distance ahead. When the beam turns red (closer than the Avoid Distance), the rover follows one simple rule: <em>stop and pivot away</em>.
      </BeginnerTip>

      {feedback && <p className="text-xs font-mono text-[#34D399]">{feedback}</p>}

      <div className="relative w-full h-[460px] sm:h-[510px] rounded-xl overflow-hidden border border-[#1F2737] bg-[#0B1019]">
        <div ref={mountRef} className="w-full h-full" />

        <div className="absolute top-3.5 left-4 z-10 pointer-events-none bg-[rgba(9,11,16,0.82)] border border-[#1F2737] rounded-lg px-3.5 py-2">
          <p className="text-xs font-semibold text-[#F8FAFC]">{telemetry.stateLabel}</p>
          <p className="text-[11px] font-mono text-[#94A3B8] mt-0.5">
            Sonar {telemetry.distanceCm.toFixed(0)} cm · {settings.mode === 'auto' ? 'Auto Avoid' : 'Manual WASD'}
          </p>
        </div>

        <div
          className={`absolute left-1/2 -translate-x-1/2 z-10 w-[min(95%,760px)] flex flex-col items-center transition-transform duration-200 ${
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
            <div className="inline-flex p-0.5 bg-[#090B10] border border-[#1F2737] rounded-md">
              {(['auto', 'manual'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, mode: m }))}
                  className={`px-3 py-1 text-xs font-medium rounded cursor-pointer whitespace-nowrap ${
                    settings.mode === m ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8]'
                  }`}
                >
                  {m === 'auto' ? 'Auto Avoid' : 'Manual Drive'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={addRandomObstacle}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-[#161B26] border border-[#242E42] text-[#E2E8F0] rounded-md cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Add Obstacle</span>
              </button>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, running: !s.running }))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-[#161B26] border border-[#242E42] text-[#E2E8F0] rounded-md cursor-pointer whitespace-nowrap"
              >
                {settings.running ? <Pause className="w-3.5 h-3.5 text-[#60A5FA]" /> : <Play className="w-3.5 h-3.5 text-[#10B981]" />}
                <span>{settings.running ? 'Pause' : 'Run'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  engineRef.current?.resetRover();
                  setObstacles(DEFAULT_OBSTACLES);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-[#161B26] border border-[#242E42] text-[#CBD5E1] rounded-md cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricReadout
          label="Ultrasonic Reading"
          value={telemetry.distanceCm.toFixed(0)}
          unit="cm"
          tone={telemetry.distanceCm < settings.avoidDistCm ? 'danger' : 'good'}
        />
        <MetricReadout label="Ground Speed" value={telemetry.speedMs.toFixed(2)} unit="m/s" />
        <MetricReadout label="Heading" value={`${telemetry.headingDeg.toFixed(0)}°`} />
        <MetricReadout label="Obstacles" value={String(obstacles.length)} subtext="Boxes in arena" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
          <NumericSliderField
            label="Avoid Obstacle Distance"
            value={settings.avoidDistCm}
            onChange={(v) => setSettings((s) => ({ ...s, avoidDistCm: v }))}
            min={20}
            max={120}
            step={5}
            unit="cm"
          />
          <NumericSliderField
            label="Cruise Motor Speed"
            value={settings.maxSpeed}
            onChange={(v) => setSettings((s) => ({ ...s, maxSpeed: v }))}
            min={2}
            max={12}
            step={0.5}
            unit="u/s"
          />
        </div>

        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 flex flex-col items-center justify-center gap-2">
          <p className="text-xs font-mono text-[#94A3B8]">
            {settings.mode === 'manual' ? 'Drive with WASD or hold buttons' : 'Switch to Manual Drive to steer'}
          </p>
          <button
            type="button"
            disabled={settings.mode !== 'manual'}
            {...driveBtn(1, 0)}
            className="w-11 h-11 rounded-lg bg-[#161B26] border border-[#242E42] disabled:opacity-40 flex items-center justify-center cursor-pointer"
            aria-label="Drive forward"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={settings.mode !== 'manual'}
              {...driveBtn(0, 1)}
              className="w-11 h-11 rounded-lg bg-[#161B26] border border-[#242E42] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              aria-label="Turn left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={settings.mode !== 'manual'}
              {...driveBtn(-1, 0)}
              className="w-11 h-11 rounded-lg bg-[#161B26] border border-[#242E42] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              aria-label="Reverse"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={settings.mode !== 'manual'}
              {...driveBtn(0, -1)}
              className="w-11 h-11 rounded-lg bg-[#161B26] border border-[#242E42] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              aria-label="Turn right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
