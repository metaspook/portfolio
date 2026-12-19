import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { BeginnerTip, JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile, toFileSlug } from '../../../shared/utils/jsonFile';
import {
  ARCHITECTURES,
  SIGNAL_META,
  type ArchitectureExportDoc,
  type SignalKind,
} from '../domain/architectureData';

function edgePath(
  from: { x: number; y: number; w: number; h: number },
  to: { x: number; y: number; w: number; h: number },
  edgeId: string
): { d: string; lx: number; ly: number } {
  const fx = from.x + from.w / 2;
  const fy = from.y + from.h / 2;
  const tx = to.x + to.w / 2;
  const ty = to.y + to.h / 2;

  // Vertical power drop
  if (Math.abs(from.y - to.y) > 40 && from.y < to.y && edgeId !== 'e5') {
    const startX = fx;
    const startY = from.y + from.h;
    const endX = tx;
    const endY = to.y;
    const midY = (startY + endY) / 2;
    return {
      d: `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`,
      lx: (startX + endX) / 2,
      ly: midY - 6,
    };
  }
  // Feedback loop curve back to sensors
  if (edgeId === 'e5') {
    const startX = from.x + from.w / 2;
    const startY = from.y + from.h;
    const endX = to.x + to.w;
    const endY = to.y + to.h / 2;
    return {
      d: `M ${startX} ${startY} Q ${startX} ${endY}, ${endX} ${endY}`,
      lx: startX - 38,
      ly: endY - 8,
    };
  }
  if (edgeId === 'e6') {
    const startX = from.x;
    const startY = from.y + from.h / 2;
    const endX = to.x + to.w / 2;
    const endY = to.y + to.h;
    return {
      d: `M ${startX} ${startY} Q ${endX} ${startY}, ${endX} ${endY}`,
      lx: endX + 46,
      ly: startY - 8,
    };
  }

  // Left-to-right main flow
  const startX = from.x + from.w;
  const startY = fy;
  const endX = to.x;
  const endY = ty;
  return {
    d: `M ${startX} ${startY} L ${endX} ${endY}`,
    lx: (startX + endX) / 2,
    ly: startY - 10,
  };
}

/** Interactive beginner-friendly robot architecture explorer with animated signal flows and JSON notes. */
export function ArchitecturesView() {
  const [archId, setArchId] = useState(ARCHITECTURES[0].id);
  const arch = ARCHITECTURES.find((a) => a.id === archId) ?? ARCHITECTURES[0];
  const [selectedNodeId, setSelectedNodeId] = useState(arch.nodes[1]?.id ?? arch.nodes[0].id);
  const [animateFlow, setAnimateFlow] = useState(true);
  const [visibleSignals, setVisibleSignals] = useState<Record<SignalKind, boolean>>({
    power: true,
    data: true,
    control: true,
  });
  const [customNotes, setCustomNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedNode = arch.nodes.find((n) => n.id === selectedNodeId) ?? arch.nodes[0];

  const handleSelectArch = (id: string) => {
    const next = ARCHITECTURES.find((a) => a.id === id) ?? ARCHITECTURES[0];
    setArchId(next.id);
    setSelectedNodeId(next.nodes[1]?.id ?? next.nodes[0].id);
  };

  const handleExport = () => {
    const payload: ArchitectureExportDoc = {
      schemaVersion: 1,
      type: 'robotics-architecture-notes',
      architectureId: arch.id,
      customNotes,
      updatedAt: new Date().toISOString(),
    };
    downloadJsonFile(`architecture-${toFileSlug(arch.shortTitle)}.json`, payload);
    setFeedback(`Saved ${arch.shortTitle} notes to JSON.`);
  };

  const handleImport = async (file: File) => {
    const res = await readJsonFile<Partial<ArchitectureExportDoc>>(file);
    if (res.error || !res.data) {
      setFeedback(res.error ?? 'Invalid JSON file.');
      return;
    }
    if (res.data.architectureId && ARCHITECTURES.some((a) => a.id === res.data?.architectureId)) {
      handleSelectArch(res.data.architectureId);
    }
    if (res.data.customNotes && typeof res.data.customNotes === 'object') {
      setCustomNotes((prev) => ({ ...prev, ...res.data?.customNotes }));
    }
    setFeedback('Imported architecture notes.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">System Blueprints</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Robotics Architectures
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1 max-w-[62ch]">
            Click any block in the animated diagram to understand what it does using everyday analogies.
          </p>
        </div>

        <JsonIoButtons onExport={handleExport} onImportFile={(f) => void handleImport(f)} />
      </div>

      {/* Architecture Switcher + Flow Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
          {ARCHITECTURES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => handleSelectArch(a.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                a.id === arch.id
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {a.shortTitle}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['power', 'data', 'control'] as SignalKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() =>
                setVisibleSignals((prev) => ({ ...prev, [kind]: !prev[kind] }))
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                visibleSignals[kind]
                  ? 'bg-[#161B26] border-[#2E3A52] text-[#F1F5F9]'
                  : 'bg-[#090B10] border-[#1F2737] text-[#64748B]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{
                  backgroundColor: visibleSignals[kind] ? SIGNAL_META[kind].color : '#334155',
                }}
                aria-hidden="true"
              />
              <span>{SIGNAL_META[kind].label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setAnimateFlow((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md cursor-pointer whitespace-nowrap"
          >
            {animateFlow ? (
              <>
                <Pause className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>Pause Flow</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                <span>Play Flow</span>
              </>
            )}
          </button>
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-mono text-[#34D399]">{feedback}</p>
      )}

      {/* Interactive Animated Diagram Stage */}
      <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">{arch.title}</h3>
          <span className="text-xs text-[#94A3B8]">{arch.summary}</span>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 880 380"
            className="w-full min-w-[680px] h-auto select-none"
            role="img"
            aria-label={`${arch.title} interactive block diagram`}
          >
            <defs>
              {(['power', 'data', 'control'] as SignalKind[]).map((kind) => (
                <marker
                  key={kind}
                  id={`arrow-${kind}`}
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M 0 1 L 7 4 L 0 7 z" fill={SIGNAL_META[kind].color} />
                </marker>
              ))}
            </defs>

            {/* Animated Signal Connections */}
            {arch.edges.map((edge) => {
              if (!visibleSignals[edge.kind]) return null;
              const from = arch.nodes.find((n) => n.id === edge.from);
              const to = arch.nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;
              const { d, lx, ly } = edgePath(from, to, edge.id);
              const color = SIGNAL_META[edge.kind].color;
              return (
                <g key={edge.id}>
                  <path d={d} fill="none" stroke={color} strokeOpacity="0.22" strokeWidth="4" />
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth="2.2"
                    markerEnd={`url(#arrow-${edge.kind})`}
                    className={animateFlow ? 'animate-flow-dash' : undefined}
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    fill={color}
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {edge.label}
                  </text>
                </g>
              );
            })}

            {/* Clickable Subsystem Blocks */}
            {arch.nodes.map((node) => {
              const active = node.id === selectedNode.id;
              const accent =
                node.layer === 'power'
                  ? '#F59E0B'
                  : node.layer === 'sense'
                    ? '#10B981'
                    : node.layer === 'think'
                      ? '#3B82F6'
                      : '#93C5FD';
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={node.h}
                    rx="10"
                    fill={active ? '#172236' : '#121722'}
                    stroke={active ? accent : '#2A3447'}
                    strokeWidth={active ? 2.4 : 1.4}
                  />
                  <text
                    x={node.x + node.w / 2}
                    y={node.y + node.h / 2 - 6}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="13.5"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x + node.w / 2}
                    y={node.y + node.h / 2 + 14}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Block Plain-English Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
              {selectedNode.label}
            </h3>
            <span className="text-xs font-mono text-[#60A5FA]">
              Human analogy: {selectedNode.analogy}
            </span>
          </div>
          <p className="text-sm text-[#CBD5E1] leading-relaxed">
            {selectedNode.plainSummary}
          </p>
          <p className="text-xs text-[#94A3B8]">
            <span className="text-[#F1F5F9] font-medium">Real-world examples: </span>
            {selectedNode.examples}
          </p>
          <BeginnerTip>{selectedNode.beginnerTip}</BeginnerTip>
        </div>

        <div className="lg:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-3">
          <label
            htmlFor="arch-custom-note"
            className="text-xs font-mono text-[#94A3B8] block"
          >
            Your Design Note · {selectedNode.label}
          </label>
          <textarea
            id="arch-custom-note"
            rows={4}
            placeholder="Write which exact part, pin, or power supply you plan to use here..."
            value={customNotes[`${arch.id}:${selectedNode.id}`] ?? ''}
            onChange={(e) =>
              setCustomNotes((prev) => ({
                ...prev,
                [`${arch.id}:${selectedNode.id}`]: e.target.value,
              }))
            }
            className="w-full bg-[#090B10] border border-[#242E42] rounded-lg px-3 py-2 text-xs text-[#F1F5F9] leading-relaxed resize-none focus:border-[#3B82F6] outline-none"
          />
          <p className="text-[11px] text-[#64748B]">
            Use Export JSON above to save all your architecture notes for later or share with a teammate.
          </p>
        </div>
      </div>
    </div>
  );
}
