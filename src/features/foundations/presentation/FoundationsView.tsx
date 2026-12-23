import {
  Atom,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  FlaskConical,
  GraduationCap,
  PenLine,
  Zap,
} from 'lucide-react';
import {
  FOUNDATION_COURSES,
  FOUNDATION_TOPICS,
  LEVEL_LABELS,
  type DisciplineId,
  type StudyMode,
} from '../domain/foundationCurriculum';
import { useFoundationCourse } from '../application/useFoundationCourse';
import { ReadPane, StudyPane, WritePane } from './LessonModes';
import { JsonIoButtons } from '../../../shared/components/BeginnerTip';

const COURSE_ICONS: Record<DisciplineId, typeof Compass> = {
  math: Compass,
  physics: Atom,
  chemistry: FlaskConical,
  electronics: Zap,
};

const MODES: { id: StudyMode; label: string; icon: typeof BookOpen }[] = [
  { id: 'read', label: 'Read', icon: BookOpen },
  { id: 'write', label: 'Write', icon: PenLine },
  { id: 'study', label: 'Study', icon: GraduationCap },
];

/** Concise interactive Engineering Foundation courses with Read, Write, and Study modes. */
export function FoundationsView() {
  const course = useFoundationCourse();
  const activeCourse =
    FOUNDATION_COURSES.find((c) => c.id === course.discipline) ?? FOUNDATION_COURSES[0];
  const lesson = course.activeLesson;
  const isDone = lesson ? course.state.completed.includes(lesson.id) : false;
  const progressPct =
    course.courseTopics.length > 0
      ? Math.round((course.courseDoneCount / course.courseTopics.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-[#1F2737] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1 tabular-nums">
            4 Concise Courses <span aria-hidden="true">·</span> {course.state.completed.length}/{FOUNDATION_TOPICS.length} lessons done <span aria-hidden="true">·</span> {course.quizPassedCount} quizzes passed
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Engineering Foundation
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1 max-w-[66ch]">
            Concise, self-paced courses built for reading core concepts, writing notes and practice solutions, and studying with flashcards and quick checks.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <JsonIoButtons
            exportLabel="Export Study JSON"
            importLabel="Import JSON"
            onExport={course.exportStudyJson}
            onImportFile={(f) => void course.importStudyJson(f)}
          />
        </div>
      </div>

      {course.notice && <p className="text-xs font-mono text-[#34D399]">{course.notice}</p>}

      {/* 4 Course Selector Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {FOUNDATION_COURSES.map((item) => {
          const Icon = COURSE_ICONS[item.id];
          const active = item.id === course.discipline;
          const total = FOUNDATION_TOPICS.filter((t) => t.discipline === item.id).length;
          const done = FOUNDATION_TOPICS.filter(
            (t) => t.discipline === item.id && course.state.completed.includes(t.id)
          ).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => course.setDiscipline(item.id)}
              className={`text-left px-4 py-3 rounded-lg border transition-colors cursor-pointer flex flex-col gap-2 ${
                active
                  ? 'bg-[#161E2E] border-[#3B82F6] text-[#F8FAFC]'
                  : 'bg-[#0D1119] border-[#1F2737] text-[#CBD5E1] hover:border-[#2E3A52]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono text-[#60A5FA]">
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.code}</span>
                </span>
                <span className="text-[11px] font-mono text-[#94A3B8] tabular-nums">
                  {done}/{total}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">{item.shortTitle}</p>
                <p className="text-[11px] text-[#94A3B8] mt-0.5 truncate">{item.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Master-Detail Interactive Course Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Syllabus Rail */}
        <aside className="lg:col-span-4 bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#F8FAFC]">{activeCourse.title}</span>
              <span className="font-mono text-[#34D399] tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-1.5 bg-[#161E2E] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3B82F6] transition-transform origin-left"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
          </div>

          {/* Level Filter */}
          <div className="flex flex-wrap gap-1 p-1 bg-[#090C12] border border-[#1F2737] rounded-lg">
            {(['all', 'basic', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => course.setLevelFilter(lvl)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  course.levelFilter === lvl
                    ? 'bg-[#2563EB] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {lvl === 'all' ? 'All' : LEVEL_LABELS[lvl]}
              </button>
            ))}
          </div>

          {/* Lesson List */}
          <ol className="space-y-1.5">
            {course.visibleTopics.map((item, idx) => {
              const selected = item.id === lesson?.id;
              const completed = course.state.completed.includes(item.id);
              const hasNote = Boolean(course.state.notes[item.id]?.trim());
              const quizPassed = course.state.quizScores[item.id] === true;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => course.setActiveLessonId(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
                      selected
                        ? 'bg-[#161E2E] border-[#3B82F6] text-[#F8FAFC]'
                        : 'bg-[#090C12] border-[#1F2737] text-[#CBD5E1] hover:border-[#2E3A52]'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium leading-snug line-clamp-2">
                        <span className="font-mono text-[#64748B] mr-1.5 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {item.title}
                      </p>
                      <p className="text-[10px] font-mono text-[#94A3B8] mt-1 tabular-nums">
                        {LEVEL_LABELS[item.level]} · {item.readMinutes} min
                        {hasNote ? ' · Note' : ''}
                        {quizPassed ? ' · Passed' : ''}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Right Focused Lesson Stage */}
        {lesson && (
          <div className="lg:col-span-8 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 sm:p-6 space-y-5">
            {/* Lesson Header */}
            <div className="pb-4 border-b border-[#1F2737] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-mono text-[#60A5FA] tabular-nums">
                  {activeCourse.code} · {LEVEL_LABELS[lesson.level]} · {lesson.readMinutes} min · {lesson.sectors.join(' · ')}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#F8FAFC] leading-snug">
                  {lesson.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => course.toggleDone(lesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isDone
                    ? 'bg-[#0F261D] border-[#10B981] text-[#6EE7B7]'
                    : 'bg-[#090C12] border-[#242E42] text-[#CBD5E1] hover:border-[#10B981]'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isDone ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>

            {/* Read / Write / Study Mode Switcher */}
            <div
              role="tablist"
              aria-label="Lesson mode"
              className="inline-flex p-1 bg-[#090C12] border border-[#1F2737] rounded-lg gap-1"
            >
              {MODES.map((m) => {
                const Icon = m.icon;
                const active = course.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => course.setMode(m.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-[#F8FAFC]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Mode Content */}
            {course.mode === 'read' && <ReadPane lesson={lesson} />}
            {course.mode === 'write' && (
              <WritePane
                lesson={lesson}
                note={course.state.notes[lesson.id] ?? ''}
                scratchpad={course.state.scratchpads[lesson.id] ?? ''}
                onNoteChange={(val) => course.updateNote(lesson.id, val)}
                onScratchpadChange={(val) => course.updateScratchpad(lesson.id, val)}
              />
            )}
            {course.mode === 'study' && (
              <StudyPane
                lesson={lesson}
                quizResult={course.state.quizScores[lesson.id]}
                onQuizAnswer={(ok) => course.recordQuizResult(lesson.id, ok)}
                onNextLesson={
                  course.activeIndex < course.visibleTopics.length - 1
                    ? course.goNext
                    : undefined
                }
              />
            )}

            {/* Footer Prev / Next Navigation */}
            <div className="pt-4 border-t border-[#1F2737] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={course.goPrev}
                disabled={course.activeIndex <= 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1F2737] text-[#CBD5E1] hover:border-[#3B82F6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="text-[11px] font-mono text-[#64748B] tabular-nums">
                Lesson {course.activeIndex + 1} of {course.visibleTopics.length}
              </span>
              <button
                type="button"
                onClick={course.goNext}
                disabled={course.activeIndex >= course.visibleTopics.length - 1}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1F2737] text-[#CBD5E1] hover:border-[#3B82F6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
