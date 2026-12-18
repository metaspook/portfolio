import { useCallback, useEffect, useRef, useState } from 'react';
import {
  COMPONENT_CATALOG,
  STARTER_PRESETS,
  computeTelemetry,
  getBoardPins,
  parseCircuitJson,
  type BoardId,
  type CircuitDocument,
  type ComponentKind,
  type MultimeterState,
  type PlacedComponent,
  type SimulationParams,
  type TelemetrySnapshot,
  type Vec2,
} from '../domain/circuitSchema';
import { McuLabEngine } from '../infrastructure/mcuLabEngine';

const DEFAULT_PARAMS: SimulationParams = {
  running: true,
  blinkHz: 1.5,
  useManualLed: false,
  manualLedOn: true,
  buttonPressed: false,
  obstacleCm: 34,
  servoAngleDeg: 90,
  autoSweep: true,
  temperatureC: 26.5,
  humidityPct: 58,
  explodedAmount: 0,
};

const DEFAULT_METER: MultimeterState = {
  enabled: true,
  mode: 'DCV',
  redProbe: 'D13',
  blackProbe: 'GND',
};

const INITIAL_DOC = STARTER_PRESETS[0].build();

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}`;
}

function defaultProbesForBoard(board: BoardId): { redProbe: string; blackProbe: string } {
  return board === 'esp32-devkit'
    ? { redProbe: 'GPIO2', blackProbe: 'GND' }
    : { redProbe: 'D13', blackProbe: 'GND' };
}

/** Bridges React UI state with the persistent Three.js McuLabEngine via refs. */
export function useMcuLabController() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<McuLabEngine | null>(null);

  const [doc, setDoc] = useState<CircuitDocument>(INITIAL_DOC);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(
    INITIAL_DOC.components[0]?.id ?? null
  );
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [meter, setMeterState] = useState<MultimeterState>(DEFAULT_METER);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(() =>
    computeTelemetry(INITIAL_DOC, DEFAULT_PARAMS, DEFAULT_METER, 0)
  );

  const flash = useCallback((kind: 'ok' | 'error', text: string) => {
    setFeedback({ kind, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 3600);
  }, []);

  // Keep engine instance alive across state updates to prevent WebGL teardown
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const engine = new McuLabEngine(container, doc, params, meter, {
        onTelemetry: (snap) => setTelemetry(snap),
        onWebglError: (msg) => setWebglError(msg),
        onSelectComponent: (id) => setSelectedComponentId(id),
        onMoveComponent: (id, x, z) => {
          setDoc((prev) => ({
            ...prev,
            components: prev.components.map((c) =>
              c.id === id ? { ...c, position: { x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) } } : c
            ),
            updatedAt: new Date().toISOString(),
          }));
        },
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
    engineRef.current?.updateState(doc, params, meter, selectedComponentId);
  }, [doc, params, meter, selectedComponentId]);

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
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const updateParam = useCallback(
    <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => {
      setParams((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const setMeter = useCallback((patch: Partial<MultimeterState>) => {
    setMeterState((prev) => ({ ...prev, ...patch }));
  }, []);

  const setCircuitName = useCallback((name: string) => {
    setDoc((prev) => ({ ...prev, name, updatedAt: new Date().toISOString() }));
  }, []);

  const setBoard = useCallback((board: BoardId) => {
    const validPins = new Set(getBoardPins(board).map((p) => p.id));
    const defaults = defaultProbesForBoard(board);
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
              : defaults.redProbe,
        })),
        updatedAt: new Date().toISOString(),
      };
    });
    setMeterState((prev) => ({
      ...prev,
      redProbe: validPins.has(prev.redProbe) ? prev.redProbe : defaults.redProbe,
      blackProbe: validPins.has(prev.blackProbe) ? prev.blackProbe : defaults.blackProbe,
    }));
  }, []);

  const addComponent = useCallback(
    (kind: ComponentKind, position?: Vec2) => {
      const meta = COMPONENT_CATALOG.find((c) => c.kind === kind);
      if (!meta) return;
      const offset = (doc.components.length % 5) * 0.6;
      const comp: PlacedComponent = {
        id: makeId(kind),
        kind,
        label: meta.name.split(' ').slice(0, 2).join(' '),
        position: position ?? {
          x: Number((2.2 + offset).toFixed(2)),
          z: Number((-0.4 + ((doc.components.length % 3) * 0.7)).toFixed(2)),
        },
        rotationY: 0,
        props:
          kind === 'led'
            ? { color: meta.defaultColor, resistanceOhm: 220 }
            : {},
      };
      setDoc((prev) => ({
        ...prev,
        components: [...prev.components, comp],
        updatedAt: new Date().toISOString(),
      }));
      setSelectedComponentId(comp.id);
      flash('ok', `Added ${comp.label} to workbench.`);
    },
    [doc.components.length, flash]
  );

  const dropComponentAtClientPoint = useCallback(
    (kind: ComponentKind, clientX: number, clientY: number) => {
      const pos = engineRef.current?.projectClientToWorld(clientX, clientY) ?? { x: 3.6, z: 0.3 };
      addComponent(kind, { x: Number(pos.x.toFixed(2)), z: Number(pos.z.toFixed(2)) });
    },
    [addComponent]
  );

  const moveComponent = useCallback((id: string, x: number, z: number) => {
    setDoc((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id ? { ...c, position: { x, z } } : c
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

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
        wires: [
          ...prev.wires,
          { id: makeId('w'), fromPin, toComponentId, toTerminal, color },
        ],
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
  }, []);

  const loadPreset = useCallback(
    (presetId: string) => {
      const preset = STARTER_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const nextDoc = preset.build();
      setDoc(nextDoc);
      setSelectedComponentId(nextDoc.components[0]?.id ?? null);
      const defaults = defaultProbesForBoard(nextDoc.board);
      setMeterState((prev) => ({ ...prev, ...defaults }));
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
    setSelectedComponentId(null);
    flash('ok', 'Workbench cleared.');
  }, [flash]);

  const exportJsonFile = useCallback(() => {
    const slug =
      doc.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'circuit-project';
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
      setSelectedComponentId(parsed.components[0]?.id ?? null);
      const defaults = defaultProbesForBoard(parsed.board);
      setMeterState((prev) => ({ ...prev, ...defaults }));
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
    selectedComponentId,
    setSelectedComponentId,
    params,
    updateParam,
    meter,
    setMeter,
    telemetry,
    dockOpen,
    setDockOpen,
    webglError,
    feedback,
    addComponent,
    dropComponentAtClientPoint,
    moveComponent,
    rotateComponent,
    updateComponentProps,
    removeComponent,
    addWire,
    removeWire,
    loadPreset,
    clearCircuit,
    exportJsonFile,
    importJsonFile,
    resetCamera,
  };
}
