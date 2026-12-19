import { useState } from 'react';
import { MetricReadout, SaveResultButton, type ToolSaveProp } from '../../../components/tools/ToolPrimitives';
import { BeginnerTip, JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile } from '../../../shared/utils/jsonFile';

function computeCrc8(text: string): string {
  let crc = 0x00;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i);
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x80) !== 0 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return `0x${crc.toString(16).toUpperCase().padStart(2, '0')}`;
}

function safeEncodeBase64(input: string): string {
  try {
    const bytes = new TextEncoder().encode(input);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin);
  } catch {
    return 'Encoding error';
  }
}

function safeDecodeBase64(input: string): string {
  try {
    const bin = atob(input.trim());
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return 'Invalid Base64 text';
  }
}

/** Beginner-friendly Binary/Hex/ASCII visualizer plus Base64, URL, and CRC-8 Encoder/Decoder. */
export function EncoderDecoderTool({ onSaveResult }: ToolSaveProp) {
  const [tab, setTab] = useState<'bits' | 'text'>('bits');
  const [byteVal, setByteVal] = useState(42);
  const [plainText, setPlainText] = useState('CMD:ARM,90,120');
  const [codecMode, setCodecMode] = useState<'encode' | 'decode'>('encode');
  const [feedback, setFeedback] = useState<string | null>(null);

  const bits = Array.from({ length: 8 }, (_, idx) => {
    const weight = 1 << (7 - idx);
    return { bitIdx: 7 - idx, weight, on: (byteVal & weight) !== 0 };
  });

  const hexText = Array.from(plainText)
    .map((ch) => ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'))
    .join(' ');
  const base64Out = codecMode === 'encode' ? safeEncodeBase64(plainText) : safeDecodeBase64(plainText);
  const urlOut =
    codecMode === 'encode'
      ? encodeURIComponent(plainText)
      : (() => {
          try {
            return decodeURIComponent(plainText);
          } catch {
            return 'Invalid URL encoding';
          }
        })();
  const crc8 = computeCrc8(plainText);

  const handleExport = () => {
    downloadJsonFile('robotics-encoder-session.json', {
      schemaVersion: 1,
      type: 'robotics-encoder-decoder',
      byteVal,
      plainText,
      codecMode,
    });
    setFeedback('Exported encoder/decoder session JSON.');
  };

  const handleImport = async (file: File) => {
    const res = await readJsonFile<{ byteVal?: number; plainText?: string; codecMode?: 'encode' | 'decode' }>(file);
    if (res.error || !res.data) {
      setFeedback(res.error ?? 'Invalid JSON file.');
      return;
    }
    if (Number.isFinite(res.data.byteVal)) {
      setByteVal(Math.max(0, Math.min(255, Math.round(res.data.byteVal!))));
    }
    if (typeof res.data.plainText === 'string') setPlainText(res.data.plainText);
    if (res.data.codecMode === 'encode' || res.data.codecMode === 'decode') setCodecMode(res.data.codecMode);
    setFeedback('Imported encoder/decoder session.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">Data &amp; Protocol Utilities</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Binary Visualizer &amp; Encoders / Decoders
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <JsonIoButtons onExport={handleExport} onImportFile={(f) => void handleImport(f)} />
          <SaveResultButton
            onClick={() =>
              onSaveResult(
                tab === 'bits' ? 'Binary Byte Decoder' : 'Protocol Encoder',
                tab === 'bits'
                  ? `DEC ${byteVal} = 0b${byteVal.toString(2).padStart(8, '0')} = 0x${byteVal.toString(16).toUpperCase().padStart(2, '0')}`
                  : `"${plainText.slice(0, 24)}" · CRC-8 ${crc8}`
              )
            }
          />
        </div>
      </div>

      <div className="inline-flex p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('bits')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'bits' ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          8-Bit Binary / Hex / ASCII
        </button>
        <button
          type="button"
          onClick={() => setTab('text')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'text' ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          Base64 / URL / CRC-8 Packet
        </button>
      </div>

      {feedback && <p className="text-xs font-mono text-[#34D399]">{feedback}</p>}

      {tab === 'bits' ? (
        <div className="space-y-5">
          <BeginnerTip title="How microcontrollers count">
            Inside an Arduino or ESP32, every number is just <strong>8 tiny on/off switches (bits)</strong>. Click any bit button below to flip it between 0 (OFF) and 1 (ON) and watch Decimal, Hex, and ASCII update live!
          </BeginnerTip>

          {/* Interactive 8-bit toggle switches */}
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-mono text-[#94A3B8]">Click switches to toggle bits (MSB → LSB)</p>
              <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1]">
                <span>Decimal (0–255)</span>
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={byteVal}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    setByteVal(Number.isNaN(n) ? 0 : Math.max(0, Math.min(255, n)));
                  }}
                  className="w-20 bg-[#090B10] border border-[#242E42] rounded px-2 py-1 text-right font-mono tabular-nums text-[#F8FAFC]"
                />
              </label>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {bits.map((b) => (
                <button
                  key={b.bitIdx}
                  type="button"
                  onClick={() => setByteVal((v) => v ^ b.weight)}
                  className={`py-3 rounded-lg border text-center transition-colors cursor-pointer ${
                    b.on
                      ? 'bg-[#2563EB] border-[#60A5FA] text-[#F8FAFC]'
                      : 'bg-[#090B10] border-[#1F2737] text-[#64748B] hover:border-[#334155]'
                  }`}
                >
                  <p className="text-lg font-mono font-semibold leading-none">{b.on ? '1' : '0'}</p>
                  <p className="text-[10px] font-mono mt-1.5 opacity-80">{b.weight}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricReadout label="Decimal" value={String(byteVal)} subtext="Human base-10" />
            <MetricReadout
              label="Binary (Base-2)"
              value={byteVal.toString(2).padStart(8, '0')}
              subtext="Hardware pins"
            />
            <MetricReadout
              label="Hexadecimal"
              value={`0x${byteVal.toString(16).toUpperCase().padStart(2, '0')}`}
              subtext="I2C / register code"
            />
            <MetricReadout
              label="ASCII Character"
              value={byteVal >= 32 && byteVal <= 126 ? String.fromCharCode(byteVal) : 'CTRL'}
              subtext={byteVal >= 32 && byteVal <= 126 ? 'Printable char' : 'Control byte'}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <BeginnerTip title="Why robots use checksums & encoding">
            When sending commands over Bluetooth, Wi-Fi, or UART wires, static noise can flip a bit. A <strong>CRC-8 checksum</strong> adds a tiny fingerprint byte so the robot knows the message arrived intact.
          </BeginnerTip>

          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-[#94A3B8]">Input Message / Packet</span>
              <div className="inline-flex p-0.5 bg-[#090B10] border border-[#1F2737] rounded-md">
                {(['encode', 'decode'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCodecMode(m)}
                    className={`px-3 py-1 text-xs rounded cursor-pointer ${
                      codecMode === m ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {m === 'encode' ? 'Encode' : 'Decode'}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={plainText}
              onChange={(e) => setPlainText(e.target.value)}
              className="w-full bg-[#090B10] border border-[#242E42] rounded-lg px-3.5 py-2.5 text-sm font-mono text-[#F8FAFC]"
              placeholder="Enter robot command or encoded string..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-1">
              <p className="text-xs font-mono text-[#94A3B8]">Base64 {codecMode === 'encode' ? 'Encoded' : 'Decoded'}</p>
              <p className="text-sm font-mono text-[#F8FAFC] break-all">{base64Out || '—'}</p>
            </div>
            <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-1">
              <p className="text-xs font-mono text-[#94A3B8]">URL {codecMode === 'encode' ? 'Encoded' : 'Decoded'}</p>
              <p className="text-sm font-mono text-[#F8FAFC] break-all">{urlOut || '—'}</p>
            </div>
            <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-1">
              <p className="text-xs font-mono text-[#94A3B8]">Hex Bytes (UART Wire View)</p>
              <p className="text-sm font-mono text-[#60A5FA] break-all">{hexText || '—'}</p>
            </div>
            <MetricReadout
              label="CRC-8 Integrity Checksum"
              value={crc8}
              tone="good"
              subtext={`${plainText.length} bytes · Poly 0x07`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
