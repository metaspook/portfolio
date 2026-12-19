import { useCallback, useEffect, useRef, useState } from 'react';
import {
  COMPONENT_CATALOG,
  STARTER_PRESETS,
  WIRE_COLORS,
  computeTelemetry,
  getBoardPins,
  parseCircuitJson,
  type BoardId,
  type CircuitDocument,
  type ComponentKind,
  type PlacedComponent,
  type SimulationParams,
  type TelemetrySnapshot,
  type Vec2,
} from '../domain/circuitSchema';
import { evaluateSketch } from '../domain/sketchInterpreter';
import { McuLabEngine } from '../infrastructure/mcuLabEngine';

const DEFAULT_PARAMS: SimulationParams = {
  running: true,
  blinkHz: 1.5,
  buttonPressed: false,
  obstacleCm: 34,
  servoAngleDeg: 90,
  autoSweep: true,
  potValue: 512,
  temperatureC: 26.5,
  humidityPct: 58,
  explodedAmount: 0,
};

const INITIAL_PRESET = STARTER_PRESETS[0];
const INITIAL_DOC = INITIAL_PRESET.build();

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Bridges React UI state, editable sketch execution, and the persistent Three.js McuLabEngine. */
export function useMcuLabController() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<McuLabEngine | null>(null);

  const [doc, setDoc] = useState<CircuitDocument>(INITIAL_DOC);
  const [activePresetId, setActivePresetId] = useState<string | null>(INITIAL_PRESET.id);
  const [code, setCode] = useState<string>(INITIAL_PRESET.exampleCode);
  const [sketchRunning, setSketchRunning] = useState(true);
  const [sketchErrors, setSketchErrors] = useState<string[]>([]);
  const [serialLogs, setSerialLogs] = useState<string[]>(['Serial Monitor @ 115200 baud ready.']);

  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(
    INITIAL_DOC.components[0]?.id ?? null
  );
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [activeWireColor, setActiveWireColor] = useState<string>(WIRE_COLORS[2].hex);
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(() =>
    computeTelemetry(INITIAL_DOC, DEFAULT_PARAMS, 0)
  );

  const wireColorRef = useRef(activeWireColor);
  wireColorRef.current = activeWireColor;

  const flash = useCallback((kind: 'ok' | 'error', text: string) => {
    setFeedback({ kind, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 3400);
  }, []);

  const appendSerial = useCallback((lines: string[]) => {
    setSerialLogs((prev) => {
      const ts = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const next = [...prev, ...lines.map((l) => `[${ts}] ${l}`)];
      return next.slice(-18);
    });
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const engine = new McuLabEngine(container, doc, params, {
        onTelemetry: (snap) => setTelemetry(snap),
        onWebglError: (msg) => setWebglError(msg),
        onSelectComponent: (id) => {
          setSelectedComponentId(id);
          if (id) setSelectedWireId(null);
        },
        onSelectWire: (id) => {
          setSelectedWireId(id);
          if (id) setSelectedComponentId(null);
        },
        onMoveComponent: (id, x, z) => {
          setDoc((prev) => ({
            ...prev,
            components: prev.components.map((c) =>
              c.id === id ? { ...c, position: { x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) } } : c
            ),
            updatedAt: new Date().toISOString(),
          }));
        },
        onAddWire: (fromPin, toComponentId, toTerminal) => {
          setDoc((prev) => ({
            ...prev,
            wires: [
              ...prev.wires,
              { id: makeId('w'), fromPin, toComponentId, toTerminal, color: wireColorRef.current },
            ],
            updatedAt: new Date().toISOString(),
          }));
          flash('ok', `Wired ${fromPin} → ${toTerminal}.`);
        },
        onRewireEndpoint: (wireId, patch) => {
          setDoc((prev) => ({
            ...prev,
            wires: prev.wires.map((w) => (w.id === wireId ? { ...w, ...patch } : w)),
            updatedAt: new Date().toISOString(),
          }));
          flash('ok', 'Reconnected wire endpoint.');
        },
        onPressButton: (_compId, pressed) => {
          setParams((prev) => ({ ...prev, buttonPressed: pressed }));
        },
        onSerialLines: (lines) => appendSerial(lines),
      });
      engineRef.current = engine;
    } catch {
      setWebglError('WebGL is unavailable in this browser environment.');
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.updateState(
      doc,
      params,
      selectedComponentId,
      selectedWireId,
      code,
      sketchRunning
    );
  }, [doc, params, selectedComponentId, selectedWireId, code, sketchRunning]);

  // Keyboard shortcuts: H toggles dock, Delete/Backspace removes selected wire
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedWireId) {
        setDoc((prev) => ({
          ...prev,
          wires: prev.wires.filter((w) => w.id !== selectedWireId),
          updatedAt: new Date().toISOString(),
        }));
        setSelectedWireId(null);
        flash('ok', 'Removed selected wire.');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedWireId, flash]);

  const updateParam = useCallback(
    <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => {
      setParams((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const setCircuitName = useCallback((name: string) => {
    setDoc((prev) => ({ ...prev, name, updatedAt: new Date().toISOString() }));
  }, []);

  const setBoard = useCallback((board: BoardId) => {
    const validPins = new Set(getBoardPins(board).map((p) => p.id));
    const fallbackPin = board === 'esp32-devkit' ? 'GPIO2' : 'D13';
    setDoc((prev) => {
      if (prev.board === board) return prev;
      return {
        ...prev,
        board,
        wires: prev.wires.map((w) => ({
          ...w,
          fromPin: validPins.has(w.fromPin)
            ? w.fromPin
            : w.fromPin.includes('GND')
              ? 'GND'
              : fallbackPin,
        })),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const addComponent = useCallback(
    (kind: ComponentKind, position?: Vec2) => {
      const meta = COMPONENT_CATALOG.find((c) => c.kind === kind);
      if (!meta) return;
      const offset = (doc.components.length % 5) * 0.55;
      const comp: PlacedComponent = {
        id: makeId(kind),
        kind,
        label: meta.name.split(' ').slice(0, 2).join(' '),
        position: position ?? {
          x: Number((2.2 + offset).toFixed(2)),
          z: Number((-0.4 + (doc.components.length % 3) * 0.68).toFixed(2)),
        },
        rotationY: 0,
        props: kind === 'led' ? { color: meta.defaultColor, resistanceOhm: 220 } : {},
      };
      setDoc((prev) => ({
        ...prev,
        components: [...prev.components, comp],
        updatedAt: new Date().toISOString(),
      }));
      setSelectedComponentId(comp.id);
      setSelectedWireId(null);
      flash('ok', `Added ${comp.label} to workbench.`);
    },
    [doc.components.length, flash]
  );

  const dropComponentAtClientPoint = useCallback(
    (kind: ComponentKind, clientX: number, clientY: number) => {
      const pos = engineRef.current?.projectClientToWorld(clientX, clientY) ?? { x: 3.85, z: 0.2 };
      addComponent(kind, { x: Number(pos.x.toFixed(2)), z: Number(pos.z.toFixed(2)) });
    },
    [addComponent]
  );

  const rotateComponent = useCallback((id: string, deltaRad: number) => {
    setDoc((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id ? { ...c, rotationY: c.rotationY + deltaRad } : c
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const updateComponentProps = useCallback(
    (id: string, patch: Partial<PlacedComponent['props']> & { label?: string }) => {
      setDoc((prev) => ({
        ...prev,
        components: prev.components.map((c) => {
          if (c.id !== id) return c;
          const { label, ...propPatch } = patch;
          return {
            ...c,
            label: label !== undefined ? label : c.label,
            props: { ...c.props, ...propPatch },
          };
        }),
        updatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const removeComponent = useCallback((id: string) => {
    setDoc((prev) => ({
      ...prev,
      components: prev.components.filter((c) => c.id !== id),
      wires: prev.wires.filter((w) => w.toComponentId !== id),
      updatedAt: new Date().toISOString(),
    }));
    setSelectedComponentId((curr) => (curr === id ? null : curr));
  }, []);

  const addWire = useCallback(
    (fromPin: string, toComponentId: string, toTerminal: string, color: string) => {
      if (!toComponentId || !fromPin || !toTerminal) return;
      setDoc((prev) => ({
        ...prev,
        wires: [...prev.wires, { id: makeId('w'), fromPin, toComponentId, toTerminal, color }],
        updatedAt: new Date().toISOString(),
      }));
      flash('ok', `Connected ${fromPin} → ${toTerminal}.`);
    },
    [flash]
  );

  const removeWire = useCallback((id: string) => {
    setDoc((prev) => ({
      ...prev,
      wires: prev.wires.filter((w) => w.id !== id),
      updatedAt: new Date().toISOString(),
    }));
    setSelectedWireId((curr) => (curr === id ? null : curr));
  }, []);

  const updateWireColor = useCallback((id: string, color: string) => {
    setDoc((prev) => ({
      ...prev,
      wires: prev.wires.map((w) => (w.id === id ? { ...w, color } : w)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const loadPreset = useCallback(
    (presetId: string) => {
      const preset = STARTER_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const nextDoc = preset.build();
      setDoc(nextDoc);
      setActivePresetId(preset.id);
      setCode(preset.exampleCode);
      setSketchErrors([]);
      setSketchRunning(true);
      setSelectedComponentId(nextDoc.components[0]?.id ?? null);
      setSelectedWireId(null);
      setSerialLogs([`Loaded example "${nextDoc.name}" and started sketch.`]);
      flash('ok', `Loaded "${nextDoc.name}".`);
    },
    [flash]
  );

  const clearCircuit = useCallback(() => {
    setDoc((prev) => ({
      ...prev,
      name: 'Untitled Circuit',
      components: [],
      wires: [],
      updatedAt: new Date().toISOString(),
    }));
    setActivePresetId(null);
    setSelectedComponentId(null);
    setSelectedWireId(null);
    flash('ok', 'Workbench cleared.');
  }, [flash]);

  const runSketch = useCallback(() => {
    const evalRes = evaluateSketch(code, {
      board: doc.board,
      buttonPressed: params.buttonPressed,
      obstacleCm: params.obstacleCm,
      temperatureC: params.temperatureC,
      potValue: params.potValue,
      elapsedSec: 0,
    });
    setSketchErrors(evalRes.errors);
    if (evalRes.errors.length > 0) {
      setSketchRunning(false);
      appendSerial([`Compile check failed: ${evalRes.errors[0]}`]);
      flash('error', evalRes.errors[0]);
      return;
    }
    setSketchRunning(true);
    setParams((prev) => ({ ...prev, running: true }));
    appendSerial(['Sketch uploaded & executing on virtual MCU.', ...evalRes.serialEvents]);
    flash('ok', 'Sketch uploaded and running.');
  }, [code, doc.board, params, appendSerial, flash]);

  const stopSketch = useCallback(() => {
    setSketchRunning(false);
    appendSerial(['Sketch execution paused.']);
  }, [appendSerial]);

  const activePreset = activePresetId ? STARTER_PRESETS.find((p) => p.id === activePresetId) : null;
  const isExampleModified = Boolean(activePreset && code !== activePreset.exampleCode);

  const resetExampleCode = useCallback(() => {
    if (!activePreset) return;
    setCode(activePreset.exampleCode);
    setSketchErrors([]);
    setSketchRunning(true);
    appendSerial([`Reset example code to "${activePreset.title}".`]);
    flash('ok', 'Example sketch restored.');
  }, [activePreset, appendSerial, flash]);

  const uploadSketchFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      setActivePresetId(null);
      setCode(text);
      setSketchErrors([]);
      setSketchRunning(false);
      appendSerial([`Uploaded sketch "${file.name}". Click Execute to run.`]);
      flash('ok', `Uploaded ${file.name}.`);
    },
    [appendSerial, flash]
  );

  const exportJsonFile = useCallback(() => {
    const slug =
      doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'circuit-project';
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('ok', `Exported ${slug}.json.`);
  }, [doc, flash]);

  const importJsonFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      const { doc: parsed, error } = parseCircuitJson(text);
      if (error || !parsed) {
        flash('error', error ?? 'Failed to load circuit JSON.');
        return;
      }
      setDoc(parsed);
      setActivePresetId(null);
      setSelectedComponentId(parsed.components[0]?.id ?? null);
      setSelectedWireId(null);
      flash('ok', `Imported "${parsed.name}" (${parsed.components.length} parts).`);
    },
    [flash]
  );

  const resetCamera = useCallback(() => {
    engineRef.current?.resetCamera();
  }, []);

  return {
    mountRef,
    doc,
    setCircuitName,
    setBoard,
    activePresetId,
    isExampleModified,
    code,
    setCode,
    sketchRunning,
    sketchErrors,
    serialLogs,
    runSketch,
    stopSketch,
    resetExampleCode,
    uploadSketchFile,
    selectedComponentId,
    setSelectedComponentId,
    selectedWireId,
    setSelectedWireId,
    activeWireColor,
    setActiveWireColor,
    params,
    updateParam,
    telemetry,
    dockOpen,
    setDockOpen,
    webglError,
    feedback,
    addComponent,
    dropComponentAtClientPoint,
    rotateComponent,
    updateComponentProps,
    removeComponent,
    addWire,
    removeWire,
    updateWireColor,
    loadPreset,
    clearCircuit,
    exportJsonFile,
    importJsonFile,
    resetCamera,
  };
}
