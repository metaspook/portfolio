import { useState } from 'react';
import { Atom, CheckCircle2, Circle, Compass, FlaskConical, Zap } from 'lucide-react';
import {
  FOUNDATION_TOPICS,
  LEVEL_LABELS,
  type DisciplineId,
  type SkillLevel,
} from '../domain/foundationCurriculum';
import { MathFoundation } from './MathFoundation';
import {
  MathDiffEqSandbox,
  MathGeometrySandbox,
  MathMapSandbox,
  MathMatrixSandbox,
  MathProbabilitySandbox,
} from './MathAdvancedSandboxes';
import { PhysicsFoundation } from './PhysicsFoundation';
import { ChemistryFoundation } from './ChemistryFoundation';
import { ElectronicsFoundation } from './ElectronicsFoundation';
import { JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile } from '../../../shared/utils/jsonFile';

const PROGRESS_KEY = 'robotics_foundation_progress_v1';

const DISCIPLINES: { id: DisciplineId; label: string; subtitle: string; icon: typeof Compass }[] = [
  { id: 'math', label: 'Math', subtitle: 'Pre-Algebra → Difference Eq.', icon: Compass },
  { id: 'physics', label: 'Physics', subtitle: 'Motion → Aero & Optics', icon: Atom },
  { id: 'chemistry', label: 'Chemistry', subtitle: 'Semiconductors → LiPo & PCB', icon: FlaskConical },
  { id: 'electronics', label: 'Electronics', subtitle: 'Ohm’s Law → Protocols & PCB', icon: Zap },
];

/** Complete Basic-to-Advanced Foundation hub spanning all robotics sciences and sectors. */
export function FoundationsView() {
  const [discipline, setDiscipline] = useState<DisciplineId>('math');
  const [levelFilter, setLevelFilter] = useState<'all' | SkillLevel>('all');
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [notice, setNotice] = useState<string | null>(null);

  const toggleDone = (id: string) => {
    const next = completed.includes(id)
      ? completed.filter((x) => x !== id)
      : [...completed, id];
    setCompleted(next);
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota
    }
  };

  const handleExport = () => {
    downloadJsonFile('robotics-foundation-progress.json', {
      schemaVersion: 1,
      type: 'robotics-foundation-progress',
      completed,
      updatedAt: new Date().toISOString(),
    });
    setNotice('Exported progress JSON.');
  };

  const handleImport = async (file: File) => {
    const res = await readJsonFile<{ completed?: string[] }>(file);
    if (res.error || !res.data || !Array.isArray(res.data.completed)) {
      setNotice(res.error ?? 'Invalid progress JSON.');
      return;
    }
    const clean = res.data.completed.filter((id): id is string => typeof id === 'string');
    setCompleted(clean);
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota
    }
    setNotice(`Imported ${clean.length} completed lessons.`);
  };

  const visibleTopics = FOUNDATION_TOPICS.filter(
    (t) => t.discipline === discipline && (levelFilter === 'all' || t.level === levelFilter)
  );

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#1F2737] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">
            Basic → Intermediate → Advanced <span aria-hidden="true">·</span> {completed.length}/{FOUNDATION_TOPICS.length} done
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Robotics Foundation
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1 max-w-[68ch]">
            Step-by-step interactive science lessons covering PCB design, 3D printing/CNC/laser cutting,
            UAVs, OpenCV, automation, object detection, robotic arm control, and AI engineering.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <JsonIoButtons onExport={handleExport} onImportFile={(f) => void handleImport(f)} />
        </div>
      </div>

      {notice && <p className="text-xs font-mono text-[#34D399]">{notice}</p>}

      {/* Discipline Switcher */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {DISCIPLINES.map((t) => {
          const Icon = t.icon;
          const active = t.id === discipline;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setDiscipline(t.id)}
              className={`text-left px-4 py-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${
                active
                  ? 'bg-[#161E2E] border-[#3B82F6] text-[#F8FAFC]'
                  : 'bg-[#0D1119] border-[#1F2737] text-[#CBD5E1] hover:border-[#2E3A52]'
              }`}
            >
              <Icon
                className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-[#60A5FA]' : 'text-[#64748B]'}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">{t.label}</p>
                <p className="text-[11px] text-[#94A3B8] mt-0.5 truncate">{t.subtitle}</p>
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
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              levelFilter === lvl
                ? 'bg-[#2563EB] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {lvl === 'all' ? 'All Levels' : LEVEL_LABELS[lvl]}
          </button>
        ))}
      </div>

      {/* Interactive Structured Curriculum List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleTopics.map((item) => {
          const isDone = completed.includes(item.id);
          return (
            <article
              key={item.id}
              className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono text-[#60A5FA]">
                    {LEVEL_LABELS[item.level]} <span aria-hidden="true">·</span> {item.sectors.join(' · ')}
                  </p>
                  <h3 className="text-sm font-semibold text-[#F8FAFC] mt-1">{item.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => toggleDone(item.id)}
                  aria-label={`Mark ${item.title} ${isDone ? 'incomplete' : 'complete'}`}
                  className="text-[#94A3B8] hover:text-[#34D399] shrink-0 cursor-pointer"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
              </div>
              <p className="font-mono text-xs text-[#FBBF24] bg-[#090C12] border border-[#1F2737] rounded px-3 py-1.5 overflow-x-auto">
                {item.formula}
              </p>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">{item.summary}</p>
              <p className="text-[11px] text-[#94A3B8]">
                <span className="text-[#60A5FA] font-medium">Everyday analogy:</span> {item.analogy}
              </p>
            </article>
          );
        })}
      </div>

      {/* Discipline-Specific Live Interactive Sandboxes */}
      {discipline === 'math' && (
        <div className="space-y-5">
          {(levelFilter === 'all' || levelFilter === 'basic') && (
            <>
              <MathMapSandbox />
              <MathGeometrySandbox />
            </>
          )}
          {(levelFilter === 'all' || levelFilter === 'intermediate') && (
            <>
              <MathFoundation />
              <MathMatrixSandbox />
            </>
          )}
          {(levelFilter === 'all' || levelFilter === 'advanced') && (
            <>
              <MathDiffEqSandbox />
              <MathProbabilitySandbox />
            </>
          )}
        </div>
      )}
      {discipline === 'physics' && <PhysicsFoundation />}
      {discipline === 'chemistry' && <ChemistryFoundation />}
      {discipline === 'electronics' && <ElectronicsFoundation />}
    </div>
  );
}
