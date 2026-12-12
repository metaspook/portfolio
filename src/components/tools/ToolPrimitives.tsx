import { useState } from 'react';
import { BookmarkPlus, Check, Copy } from 'lucide-react';

export interface SavedLabEntry {
  id: string;
  toolName: string;
  summary: string;
  timestamp: string;
}

export interface ToolSaveProp {
  onSaveResult: (toolName: string, summary: string) => void;
}

interface NumericSliderFieldProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  hint?: string;
}

export function NumericSliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  hint,
}: NumericSliderFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs font-medium text-[#CBD5E1]">{label}</label>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            value={Number.isFinite(value) ? value : 0}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const parsed = parseFloat(e.target.value);
              if (!Number.isNaN(parsed)) {
                onChange(parsed);
              }
            }}
            className="w-24 px-2.5 py-1 text-right text-xs font-mono tabular-nums text-[#F8FAFC] bg-[#090B10] border border-[#242E42] rounded-md focus:border-[#3B82F6]"
          />
          {unit && (
            <span className="text-xs font-mono text-[#64748B] min-w-[2.25rem]">
              {unit}
            </span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(Math.max(value, min), max)}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
        aria-label={label}
      />

      {hint && <p className="text-[11px] text-[#64748B]">{hint}</p>}
    </div>
  );
}

interface MetricReadoutProps {
  label: string;
  value: string;
  unit?: string;
  subtext?: string;
  tone?: 'default' | 'good' | 'warn' | 'danger';
}

export function MetricReadout({
  label,
  value,
  unit,
  subtext,
  tone = 'default',
}: MetricReadoutProps) {
  const toneClass =
    tone === 'good'
      ? 'text-[#10B981]'
      : tone === 'warn'
        ? 'text-[#F59E0B]'
        : tone === 'danger'
          ? 'text-[#F43F5E]'
          : 'text-[#F8FAFC]';

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-lg p-4">
      <p className="text-xs text-[#94A3B8] mb-1.5">{label}</p>
      <div className="flex items-baseline gap-1.5">
        <span
          className={`font-mono text-2xl font-semibold tabular-nums tracking-tight ${toneClass}`}
        >
          {value}
        </span>
        {unit && <span className="text-xs font-mono text-[#64748B]">{unit}</span>}
      </div>
      {subtext && (
        <p className="text-[11px] font-mono text-[#94A3B8] mt-1.5 leading-snug">
          {subtext}
        </p>
      )}
    </div>
  );
}

interface PresetOption {
  label: string;
  onSelect: () => void;
  active?: boolean;
}

export function PresetBar({
  label = 'Hardware Presets',
  presets,
}: {
  label?: string;
  presets: PresetOption[];
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-mono text-[#64748B]">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={preset.onSelect}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              preset.active
                ? 'bg-[#2563EB] text-[#F8FAFC]'
                : 'bg-[#161B26] text-[#CBD5E1] border border-[#242E42] hover:border-[#3B82F6] hover:text-[#F8FAFC]'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SaveResultButton({
  onClick,
}: {
  onClick: () => void;
}) {
  const [saved, setSaved] = useState(false);

  const handleClick = () => {
    onClick();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#E2E8F0] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] hover:text-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      {saved ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
          <span>Saved to Lab Log</span>
        </>
      ) : (
        <>
          <BookmarkPlus className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
          <span>Save Calculation</span>
        </>
      )}
    </button>
  );
}

export function CodeSnippetBox({
  title,
  code,
}: {
  title: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="bg-[#090B10] border border-[#1F2737] rounded-lg overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#1F2737] flex items-center justify-between gap-4">
        <span className="text-xs font-mono text-[#94A3B8]">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#60A5FA] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy Snippet</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-[#CBD5E1] overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
