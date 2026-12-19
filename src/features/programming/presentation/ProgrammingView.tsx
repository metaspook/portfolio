import { useState } from 'react';
import { CheckCircle2, Circle, Code2, ShieldCheck } from 'lucide-react';
import { CodeSnippetBox } from '../../../components/tools/ToolPrimitives';
import { JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile } from '../../../shared/utils/jsonFile';
import {
  LANG_SPECS,
  PROG_LESSONS,
  type LangId,
  type ProgLevel,
} from '../domain/programmingCurriculum';

const PROG_PROGRESS_KEY = 'robotics_prog_progress_v1';

/** Interactive Basic-to-Advanced Programming hub for C/C++, Python (OpenCV/AI), and Dart/Flutter. */
export function ProgrammingView() {
  const [lang, setLang] = useState<LangId>('cpp');
  const [level, setLevel] = useState<'all' | ProgLevel>('all');
  const [done, setDone] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(PROG_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [notice, setNotice] = useState<string | null>(null);

  const spec = LANG_SPECS.find((l) => l.id === lang) ?? LANG_SPECS[0];
  const lessons = PROG_LESSONS.filter(
    (item) => item.lang === lang && (level === 'all' || item.level === level)
  );

  const toggleDone = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    try {
      window.localStorage.setItem(PROG_PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota
    }
  };

  const handleExport = () => {
    downloadJsonFile('robotics-programming-progress.json', {
      schemaVersion: 1,
      type: 'robotics-programming-progress',
      completed: done,
      updatedAt: new Date().toISOString(),
    });
    setNotice('Exported programming progress JSON.');
  };

  const handleImport = async (file: File) => {
    const res = await readJsonFile<{ completed?: string[] }>(file);
    if (res.error || !res.data || !Array.isArray(res.data.completed)) {
      setNotice(res.error ?? 'Invalid progress JSON.');
      return;
    }
    const clean = res.data.completed.filter((id): id is string => typeof id === 'string');
    setDone(clean);
    try {
      window.localStorage.setItem(PROG_PROGRESS_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota
    }
    setNotice(`Imported ${clean.length} completed lessons.`);
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#1F2737] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">
            Modern Language Features &amp; Strict Linting <span aria-hidden="true">·</span> {done.length}/{PROG_LESSONS.length} done
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Robotics Programming
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1 max-w-[68ch]">
            Production-ready C/C++, Python (OpenCV, Object Detection &amp; AI), and Dart/Flutter lessons
            structured from Basic to Advanced with recommended linter configurations.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <JsonIoButtons onExport={handleExport} onImportFile={(f) => void handleImport(f)} />
        </div>
      </div>

      {notice && <p className="text-xs font-mono text-[#34D399]">{notice}</p>}

      {/* Language Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {LANG_SPECS.map((item) => {
          const active = item.id === lang;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLang(item.id)}
              className={`text-left px-4 py-3.5 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${
                active
                  ? 'bg-[#161E2E] border-[#3B82F6] text-[#F8FAFC]'
                  : 'bg-[#0D1119] border-[#1F2737] text-[#CBD5E1] hover:border-[#2E3A52]'
              }`}
            >
              <Code2
                className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-[#60A5FA]' : 'text-[#64748B]'}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">
                  {item.label}{' '}
                  <span className="font-mono text-[11px] font-normal text-[#94A3B8]">· {item.version}</span>
                </p>
                <p className="text-[11px] text-[#94A3B8] mt-1 leading-snug">{item.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Level Filter */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg w-fit">
        {(['all', 'basic', 'intermediate', 'advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevel(lvl)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              level === lvl ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {lvl === 'all' ? 'All Tiers' : lvl.charAt(0).toUpperCase() + lvl.slice(1)}
          </button>
        ))}
      </div>

      {/* Lesson Cards + Modern Code Snippets */}
      <div className="space-y-5">
        {lessons.map((lesson) => {
          const isDone = done.includes(lesson.id);
          return (
            <article
              key={lesson.id}
              className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono text-[#60A5FA]">
                    {lesson.level.charAt(0).toUpperCase() + lesson.level.slice(1)}{' '}
                    <span aria-hidden="true">·</span> {lesson.sectors.join(' · ')}
                  </p>
                  <h3 className="text-base font-semibold text-[#F8FAFC] mt-0.5">{lesson.title}</h3>
                  <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">{lesson.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleDone(lesson.id)}
                  aria-label={`Mark ${lesson.title} ${isDone ? 'incomplete' : 'complete'}`}
                  className="text-[#94A3B8] hover:text-[#34D399] shrink-0 cursor-pointer"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
              </div>
              <CodeSnippetBox title={`${spec.label} · ${lesson.title}`} code={lesson.code} />
            </article>
          );
        })}
      </div>

      {/* Recommended Strict Linting Rules */}
      <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
          <ShieldCheck className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
          <span>Recommended Linting Rules — {spec.label}</span>
        </div>
        <CodeSnippetBox title={spec.lintTitle} code={spec.lintConfig} />
      </div>
    </div>
  );
}
