import type { BoardId } from './circuitSchema';

export interface SketchEnv {
  board: BoardId;
  buttonPressed: boolean;
  obstacleCm: number;
  temperatureC: number;
  potValue: number;
  elapsedSec: number;
}

export interface SketchEvalResult {
  pinStates: Record<string, boolean>;
  servoAngleDeg: number | null;
  buzzerOn: boolean | null;
  serialEvents: string[];
  errors: string[];
}

function normalizePin(raw: string, constants: Record<string, string>, board: BoardId): string {
  const token = (constants[raw.trim()] ?? raw.trim()).replace(/^["']|["']$/g, '');
  if (/^(D\d+|GPIO\d+|A\d+|TX1|RX0)$/.test(token)) return token;
  if (/^\d+$/.test(token)) {
    return board === 'esp32-devkit' ? `GPIO${token}` : `D${token}`;
  }
  return token;
}

function evalCondition(cond: string, env: SketchEnv, constants: Record<string, string>): boolean {
  const c = cond.trim();
  if (/digitalRead\s*\([^)]+\)\s*==\s*HIGH/i.test(c)) return env.buttonPressed;
  if (/digitalRead\s*\([^)]+\)\s*==\s*LOW/i.test(c)) return !env.buttonPressed;
  if (/buttonPressed/i.test(c)) return env.buttonPressed;

  const distMatch = c.match(/distanceCm\s*([<>]=?)\s*(\d+(?:\.\d+)?)/i);
  if (distMatch) {
    const val = Number(distMatch[2]);
    if (distMatch[1] === '<') return env.obstacleCm < val;
    if (distMatch[1] === '<=') return env.obstacleCm <= val;
    if (distMatch[1] === '>') return env.obstacleCm > val;
    return env.obstacleCm >= val;
  }

  const tempMatch = c.match(/tempC\s*([<>]=?)\s*(\d+(?:\.\d+)?)/i);
  if (tempMatch) {
    const val = Number(tempMatch[2]);
    if (tempMatch[1] === '<') return env.temperatureC < val;
    if (tempMatch[1] === '<=') return env.temperatureC <= val;
    if (tempMatch[1] === '>') return env.temperatureC > val;
    return env.temperatureC >= val;
  }

  void constants;
  return false;
}

function extractBlock(source: string, headerRegex: RegExp): string {
  const match = headerRegex.exec(source);
  if (!match) return '';
  const openIdx = source.indexOf('{', match.index);
  if (openIdx === -1) return '';
  let depth = 0;
  for (let i = openIdx; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(openIdx + 1, i);
    }
  }
  return '';
}

function parseStatements(
  body: string,
  env: SketchEnv,
  constants: Record<string, string>,
  out: SketchEvalResult
) {
  // Handle simple top-level if (...) { ... } else { ... }
  let remaining = body;
  const ifRegex = /if\s*\(([^)]+)\)\s*\{([^{}]*)\}(?:\s*else\s*\{([^{}]*)\})?/g;
  const selectedBranches: string[] = [];
  remaining = remaining.replace(ifRegex, (_m, cond: string, thenBlk: string, elseBlk?: string) => {
    const branch = evalCondition(cond, env, constants) ? thenBlk : (elseBlk ?? '');
    selectedBranches.push(branch);
    return '';
  });

  const activeText = [remaining, ...selectedBranches].join('\n');

  // If the active block has HIGH -> delay -> LOW blink pattern, oscillate smoothly
  const delayMatches = [...activeText.matchAll(/delay\s*\(\s*(\d+)\s*\)/g)].map((m) => Number(m[1]));
  const hasBlinkPair =
    /digitalWrite\s*\([^,]+,\s*HIGH\s*\)/.test(activeText) &&
    /digitalWrite\s*\([^,]+,\s*LOW\s*\)/.test(activeText) &&
    delayMatches.length >= 1;

  if (hasBlinkPair) {
    const periodSec = Math.max(0.25, ((delayMatches[0] ?? 450) + (delayMatches[1] ?? delayMatches[0] ?? 450)) / 1000);
    const highPhase = (env.elapsedSec % periodSec) < periodSec / 2;
    const dwMatch = activeText.match(/digitalWrite\s*\(\s*([^,\s)]+)\s*,\s*(?:HIGH|LOW)\s*\)/);
    if (dwMatch) {
      const pin = normalizePin(dwMatch[1], constants, env.board);
      out.pinStates[pin] = highPhase;
    }
  } else {
    for (const m of activeText.matchAll(/digitalWrite\s*\(\s*([^,\s)]+)\s*,\s*(HIGH|LOW|1|0|true|false)\s*\)/gi)) {
      const pin = normalizePin(m[1], constants, env.board);
      const val = /^(HIGH|1|true)$/i.test(m[2]);
      out.pinStates[pin] = val;
    }
  }

  // Servo write (either literal angle or map(analogRead(...), 0, 1023, 0, 180))
  if (/\.write\s*\(\s*angle\s*\)/.test(activeText) && /analogRead/i.test(body)) {
    out.servoAngleDeg = Math.round((env.potValue / 1023) * 180);
  } else {
    for (const m of activeText.matchAll(/\.write\s*\(\s*(\d+)\s*\)/g)) {
      out.servoAngleDeg = Math.max(0, Math.min(180, Number(m[1])));
    }
  }

  // Piezo tone / noTone
  if (/\btone\s*\(/.test(activeText)) out.buzzerOn = true;
  if (/\bnoTone\s*\(/.test(activeText)) out.buzzerOn = false;

  // Serial output lines
  for (const m of activeText.matchAll(/Serial\.println\s*\(\s*["']([^"']+)["']\s*\)/g)) {
    out.serialEvents.push(m[1]);
  }
}

/** Lightweight, safe parser & evaluator for beginner Arduino/ESP32 sketches. */
export function evaluateSketch(code: string, env: SketchEnv): SketchEvalResult {
  const result: SketchEvalResult = {
    pinStates: {},
    servoAngleDeg: null,
    buzzerOn: null,
    serialEvents: [],
    errors: [],
  };

  const clean = code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  const openBraces = (clean.match(/\{/g) ?? []).length;
  const closeBraces = (clean.match(/\}/g) ?? []).length;
  if (openBraces !== closeBraces) {
    result.errors.push(`Mismatched braces: ${openBraces} '{' vs ${closeBraces} '}'.`);
    return result;
  }

  const constants: Record<string, string> = {};
  for (const m of clean.matchAll(/(?:constexpr|const)?\s*(?:int|uint8_t)\s+(\w+)\s*=\s*(A\d+|\d+)/g)) {
    constants[m[1]] = m[2];
  }
  for (const m of clean.matchAll(/#define\s+(\w+)\s+(A\d+|\d+)/g)) {
    constants[m[1]] = m[2];
  }

  const setupBody = extractBlock(clean, /void\s+setup\s*\(\s*\)/);
  const loopBody = extractBlock(clean, /void\s+loop\s*\(\s*\)/);
  if (!setupBody && !loopBody) {
    result.errors.push('Define void setup() { ... } and void loop() { ... } to execute.');
    return result;
  }

  parseStatements(setupBody, env, constants, result);
  parseStatements(loopBody, env, constants, result);
  return result;
}
