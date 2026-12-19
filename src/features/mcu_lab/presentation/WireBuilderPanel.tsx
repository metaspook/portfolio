import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  COMPONENT_CATALOG,
  WIRE_COLORS,
  type PinDef,
  type PlacedComponent,
  type WireConnection,
} from '../domain/circuitSchema';

interface WireBuilderPanelProps {
  boardName: string;
  pins: PinDef[];
  components: PlacedComponent[];
  wires: WireConnection[];
  selectedWireId: string | null;
  activeColor: string;
  onChangeActiveColor: (hex: string) => void;
  onSelectWire: (id: string) => void;
  onAddWire: (fromPin: string, toComponentId: string, toTerminal: string, color: string) => void;
  onRemoveWire: (id: string) => void;
  onUpdateWireColor: (id: string, color: string) => void;
}

/** Manages jumper wire connections with 3D click/drag sync, selection, recoloring & removal. */
export function WireBuilderPanel({
  boardName,
  pins,
  components,
  wires,
  selectedWireId,
  activeColor,
  onChangeActiveColor,
  onSelectWire,
  onAddWire,
  onRemoveWire,
  onUpdateWireColor,
}: WireBuilderPanelProps) {
  const [fromPin, setFromPin] = useState(pins[0]?.id ?? 'D13');
  const [targetCompId, setTargetCompId] = useState(components[0]?.id ?? '');

  const targetComp = components.find((c) => c.id === targetCompId) ?? components[0];
  const terminals =
    COMPONENT_CATALOG.find((c) => c.kind === targetComp?.kind)?.terminals ?? ['VCC'];
  const [toTerminal, setToTerminal] = useState(terminals[0]);

  useEffect(() => {
    if (!pins.some((p) => p.id === fromPin)) {
      setFromPin(pins[0]?.id ?? '');
    }
  }, [pins, fromPin]);

  useEffect(() => {
    if (!components.some((c) => c.id === targetCompId)) {
      setTargetCompId(components[0]?.id ?? '');
    }
  }, [components, targetCompId]);

  useEffect(() => {
    if (!terminals.includes(toTerminal)) {
      setToTerminal(terminals[0] ?? '');
    }
  }, [terminals, toTerminal]);

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-mono text-[#60A5FA]">
          Jumper Wires ({wires.length})
        </p>
        <p className="text-[11px] text-[#94A3B8]">
          Drag between 3D pin dots to wire, drag black plugs to move, or press Delete
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <label className="sm:col-span-3 space-y-1 text-[11px] font-mono text-[#94A3B8]">
          <span>{boardName.split(' ')[0]} Pin</span>
          <select
            value={fromPin}
            onChange={(e) => setFromPin(e.target.value)}
            className="w-full bg-[#161B26] border border-[#242E42] rounded-md px-2.5 py-2 text-xs text-[#F8FAFC]"
          >
            {pins.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-4 space-y-1 text-[11px] font-mono text-[#94A3B8]">
          <span>Component</span>
          <select
            value={targetComp?.id ?? ''}
            onChange={(e) => setTargetCompId(e.target.value)}
            disabled={components.length === 0}
            className="w-full bg-[#161B26] border border-[#242E42] rounded-md px-2.5 py-2 text-xs text-[#F8FAFC] disabled:opacity-50"
          >
            {components.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-3 space-y-1 text-[11px] font-mono text-[#94A3B8]">
          <span>Terminal</span>
          <select
            value={toTerminal}
            onChange={(e) => setToTerminal(e.target.value)}
            disabled={components.length === 0}
            className="w-full bg-[#161B26] border border-[#242E42] rounded-md px-2.5 py-2 text-xs text-[#F8FAFC] disabled:opacity-50"
          >
            {terminals.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          disabled={!targetComp}
          onClick={() => targetComp && onAddWire(fromPin, targetComp.id, toTerminal, activeColor)}
          className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#3B82F6] disabled:opacity-40 text-[#F8FAFC] rounded-md cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Wire</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-mono text-[#64748B]">Wire Color:</span>
        {WIRE_COLORS.map((wc) => (
          <button
            key={wc.hex}
            type="button"
            onClick={() => {
              onChangeActiveColor(wc.hex);
              if (selectedWireId) onUpdateWireColor(selectedWireId, wc.hex);
            }}
            aria-label={`Select ${wc.name} wire color`}
            className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
              activeColor === wc.hex ? 'border-white scale-110' : 'border-white/25'
            }`}
            style={{ backgroundColor: wc.hex }}
            title={wc.name}
          />
        ))}
      </div>

      {wires.length > 0 && (
        <ul className="divide-y divide-[#1F2737] max-h-40 overflow-y-auto pr-1">
          {wires.map((w) => {
            const compLabel =
              components.find((c) => c.id === w.toComponentId)?.label ?? w.toComponentId;
            const selected = w.id === selectedWireId;
            return (
              <li
                key={w.id}
                className={`py-2 px-2 rounded flex items-center justify-between gap-2 text-xs ${
                  selected ? 'bg-[#161E2E] text-[#F8FAFC]' : 'text-[#CBD5E1]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectWire(w.id)}
                  className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: w.color }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[#E2E8F0]">{w.fromPin}</span>
                  <span className="text-[#64748B]">→</span>
                  <span className="truncate">{compLabel}</span>
                  <span className="font-mono text-[11px] text-[#94A3B8]">({w.toTerminal})</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveWire(w.id)}
                  aria-label={`Remove wire ${w.fromPin} to ${w.toTerminal}`}
                  className="text-[#64748B] hover:text-[#EF4444] p-1 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
