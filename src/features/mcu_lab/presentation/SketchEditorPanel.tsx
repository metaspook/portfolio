import { useRef } from 'react';
import { Download, Play, RotateCcw, Square, Upload } from 'lucide-react';

interface SketchEditorPanelProps {
  boardName: string;
  code: string;
  isExample: boolean;
  isExampleModified: boolean;
  running: boolean;
  errors: string[];
  serialLogs: string[];
  onChangeCode: (next: string) => void;
  onRun: () => void;
  onStop: () => void;
  onResetExample: () => void;
  onUploadFile: (file: File) => void;
}

/** Editable, uploadable, executable Arduino/ESP32 sketch box with resettable example presets and Serial Monitor. */
export function SketchEditorPanel({
  boardName,
  code,
  isExample,
  isExampleModified,
  running,
  errors,
  serialLogs,
  onChangeCode,
  onRun,
  onStop,
  onResetExample,
  onUploadFile,
}: SketchEditorPanelProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lineCount = Math.max(1, code.split('\n').length);

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sketch.ino';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl overflow-hidden">
      <div className="px-4 py-2.5 bg-[#121824] border-b border-[#1F2737] flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-mono text-[#E2E8F0] truncate">
            {boardName} Sketch Editor <span className="text-[#64748B]">· {running ? 'Running' : 'Stopped'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={fileRef}
            type="file"
            accept=".ino,.cpp,.c,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFile(file);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3 h-3 text-[#60A5FA]" aria-hidden="true" />
            <span>Upload</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3 h-3" aria-hidden="true" />
            <span>.ino</span>
          </button>

          {isExample && (
            <button
              type="button"
              onClick={onResetExample}
              disabled={!isExampleModified}
              title={
                isExampleModified
                  ? 'Restore original example code'
                  : 'Example code matches the preset'
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#F59E0B] disabled:opacity-40 disabled:cursor-not-allowed rounded cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3 text-[#F59E0B]" aria-hidden="true" />
              <span>Reset Example</span>
            </button>
          )}

          {running ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#F8FAFC] bg-[#991B1B] hover:bg-[#DC2626] rounded cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3 h-3" aria-hidden="true" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRun}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#F8FAFC] bg-[#047857] hover:bg-[#10B981] rounded cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3 h-3" aria-hidden="true" />
              <span>Execute</span>
            </button>
          )}
        </div>
      </div>

      {/* Editable Code Surface with Line Numbers */}
      <div className="flex bg-[#090C12] max-h-72 overflow-auto font-mono text-xs leading-6">
        <div
          aria-hidden="true"
          className="select-none text-right px-3 py-3 text-[#475569] border-r border-[#1A2232] shrink-0 tabular-nums"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          aria-label="Editable Arduino sketch code"
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          spellCheck={false}
          rows={Math.min(18, Math.max(10, lineCount))}
          className="flex-1 bg-transparent text-[#E2E8F0] p-3 outline-none resize-none min-w-0 font-mono text-xs leading-6"
        />
      </div>

      {errors.length > 0 && (
        <div className="px-4 py-2 bg-[#2A1215] border-t border-[#7F1D1D] text-xs font-mono text-[#FCA5A5]">
          {errors.join(' ')}
        </div>
      )}

      {/* Serial Monitor Output */}
      <div className="border-t border-[#1F2737] bg-[#0B0F17] px-4 py-2.5">
        <p className="text-[11px] font-mono text-[#64748B] mb-1.5">Serial Monitor (115200 baud)</p>
        <div className="max-h-24 overflow-y-auto space-y-0.5 font-mono text-[11px] text-[#34D399]">
          {serialLogs.map((line, i) => (
            <div key={`${i}-${line.slice(0, 8)}`} className="truncate">
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
