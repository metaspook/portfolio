import { useState } from 'react';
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
  onAddWire: (fromPin: string, toComponentId: string, toTerminal: string, color: string) => void;
  onRemoveWire: (id: string) => void;
}

/** Interactive jumper wire builder and active netlist table. */
export function WireBuilderPanel({
  boardName,
  pins,
  components,
  wires,
  onAddWire,
  onRemoveWire,
}: WireBuilderPanelProps) {
  const [fromPin, setFromPin] = useState(pins[2]?.id ?? pins[0]?.id ?? 'D13');
  const [toCompId, setToCompId] = useState(components[0]?.id ?? '');
  const [color, setColor] = useState(WIRE_COLORS[2].hex);

  const resolvedCompId = components.some((c) => c.id === toCompId)
    ? toCompId
    : components[0]?.id ?? '';
  const targetComp = components.find((c) => c.id === resolvedCompId);
  const terminals = targetComp
    ? COMPONENT_CATALOG.find((m) => m.kind === targetComp.kind)?.terminals ?? ['PIN1']
    : [];
  const [toTerminal, setToTerminal] = useState(terminals[0] ?? '');
  const resolvedTerminal = terminals.includes(toTerminal) ? toTerminal : terminals[0] ?? '';
  const resolvedFromPin = pins.some((p) => p.id === fromPin) ? fromPin : pins[0]?.id ?? '';

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-mono text-[#94A3B8]">
          Jumper Wire Builder · {boardName}
        </p>
        <span className="text-[11px] font-mono text-[#64748B]">{wires.length} wires</span>
      </div>

      {/* Add Wire Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select
          aria-label="Source MCU pin"
          value={resolvedFromPin}
          onChange={(e) => setFromPin(e.target.value)}
          className="bg-[#161B26] border border-[#242E42] rounded-md px-2.5 py-1.5 text-xs text-[#F8FAFC] font-mono"
        >
          {pins.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Target component"
          value={resolvedCompId}
          onChange={(e) => setToCompId(e.target.value)}
          disabled={components.length === 0}
          className="bg-[#161B26] border border-[#242E42] rounded-md px-2.5 py-1.5 text-xs text-[#F8FAFC]"
        >
          {components.length === 0 ? (
            <option value="">No parts</option>
          ) : (
            components.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))
          )}
        </select>

        <select
          aria-label="Target terminal"
          value={resolvedTerminal}
          onChange={(e) => setToTerminal(e.target.value)}
          disabled={terminals.length === 0}
          className="bg-[#161B26] border border-[#242E42] rounded-md px-2.5 py-1.5 text-xs text-[#F8FAFC] font-mono"
        >
          {terminals.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Wire color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="flex-1 bg-[#161B26] border border-[#242E42] rounded-md px-2 py-1.5 text-xs text-[#F8FAFC]"
          >
            {WIRE_COLORS.map((wc) => (
              <option key={wc.hex} value={wc.hex}>
                {wc.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!resolvedCompId || !resolvedTerminal}
            onClick={() => onAddWire(resolvedFromPin, resolvedCompId, resolvedTerminal, color)}
            className="inline-flex items-center justify-center p-1.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 text-[#F8FAFC] cursor-pointer shrink-0"
            title="Add wire"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Active Wire List */}
      <div className="overflow-x-auto max-h-56 overflow-y-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#1F2737] text-[#64748B] font-mono">
              <th className="py-1.5 pr-3 font-medium">MCU Pin</th>
              <th className="py-1.5 pr-3 font-medium">Component</th>
              <th className="py-1.5 pr-3 font-medium">Terminal</th>
              <th className="py-1.5 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2737]">
            {wires.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-4 text-center text-[#64748B]">
                  No jumper wires connected yet.
                </td>
              </tr>
            ) : (
              wires.map((w) => {
                const comp = components.find((c) => c.id === w.toComponentId);
                return (
                  <tr key={w.id}>
                    <td className="py-2 pr-3 font-mono text-[#F8FAFC] whitespace-nowrap">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-sm mr-2 align-middle border border-white/20"
                        style={{ backgroundColor: w.color }}
                        aria-hidden="true"
                      />
                      {w.fromPin}
                    </td>
                    <td className="py-2 pr-3 text-[#CBD5E1]">{comp?.label ?? w.toComponentId}</td>
                    <td className="py-2 pr-3 font-mono text-[#94A3B8]">{w.toTerminal}</td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveWire(w.id)}
                        className="p-1 text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                        title="Remove wire"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
