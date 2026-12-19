import { useRef } from 'react';
import { Download, Lightbulb, Upload } from 'lucide-react';

interface BeginnerTipProps {
  title?: string;
  children: React.ReactNode;
}

/** Plain-English helper callout designed for learners without a science background. */
export function BeginnerTip({
  title = 'In plain English',
  children,
}: BeginnerTipProps) {
  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-lg px-4 py-3 flex items-start gap-3">
      <Lightbulb className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0 text-xs text-[#CBD5E1] leading-relaxed">
        <span className="font-semibold text-[#F8FAFC] mr-1.5">{title}:</span>
        {children}
      </div>
    </div>
  );
}

interface JsonIoButtonsProps {
  exportLabel?: string;
  importLabel?: string;
  onExport: () => void;
  onImportFile: (file: File) => void;
}

/** Compact paired JSON Export/Import buttons with hidden file picker. */
export function JsonIoButtons({
  exportLabel = 'Export JSON',
  importLabel = 'Import JSON',
  onExport,
  onImportFile,
}: JsonIoButtonsProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="inline-flex items-center gap-2 shrink-0">
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImportFile(file);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={onExport}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#E2E8F0] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
        <span>{exportLabel}</span>
      </button>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#E2E8F0] bg-[#161B26] border border-[#242E42] hover:border-[#10B981] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
        <span>{importLabel}</span>
      </button>
    </div>
  );
}
