import { useMemo, useState } from 'react';
import {
  FOUNDATION_TOPICS,
  emptyStudyState,
  parseStudyStateJson,
  type DisciplineId,
  type FoundationStudyState,
  type SkillLevel,
  type StudyMode,
} from '../domain/foundationCurriculum';
import { downloadJsonFile, readJsonFile } from '../../../shared/utils/jsonFile';

const STORAGE_KEY = 'engineering_foundation_study_v1';
const LEGACY_PROGRESS_KEY = 'robotics_foundation_progress_v1';

function loadInitialState(): FoundationStudyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseStudyStateJson(JSON.parse(raw));
      if (parsed) return parsed;
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (legacyRaw) {
      const completed = JSON.parse(legacyRaw);
      if (Array.isArray(completed)) {
        return {
          ...emptyStudyState(),
          completed: completed.filter((id): id is string => typeof id === 'string'),
        };
      }
    }
  } catch {
    // Fallback to clean empty state when storage is unavailable
  }
  return emptyStudyState();
}

function saveState(next: FoundationStudyState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

/** Application controller for Engineering Foundation courses, notes, practice & study quizzes. */
export function useFoundationCourse() {
  const [discipline, setDisciplineState] = useState<DisciplineId>('math');
  const [levelFilter, setLevelFilterState] = useState<'all' | SkillLevel>('all');
  const [mode, setMode] = useState<StudyMode>('read');
  const [state, setState] = useState<FoundationStudyState>(loadInitialState);
  const [activeLessonId, setActiveLessonId] = useState<string>('m-pre-algebra');
  const [notice, setNotice] = useState<string | null>(null);

  const courseTopics = useMemo(
    () => FOUNDATION_TOPICS.filter((t) => t.discipline === discipline),
    [discipline]
  );

  const visibleTopics = useMemo(
    () =>
      courseTopics.filter((t) => levelFilter === 'all' || t.level === levelFilter),
    [courseTopics, levelFilter]
  );

  const activeLesson = useMemo(() => {
    return (
      visibleTopics.find((t) => t.id === activeLessonId) ??
      visibleTopics[0] ??
      courseTopics[0]
    );
  }, [visibleTopics, courseTopics, activeLessonId]);

  const activeIndex = visibleTopics.findIndex((t) => t.id === activeLesson?.id);

  const commit = (updater: (prev: FoundationStudyState) => FoundationStudyState) => {
    setState((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  };

  const setDiscipline = (next: DisciplineId) => {
    setDisciplineState(next);
    setLevelFilterState('all');
    const first = FOUNDATION_TOPICS.find((t) => t.discipline === next);
    if (first) setActiveLessonId(first.id);
    setNotice(null);
  };

  const setLevelFilter = (next: 'all' | SkillLevel) => {
    setLevelFilterState(next);
    const matches = FOUNDATION_TOPICS.filter(
      (t) => t.discipline === discipline && (next === 'all' || t.level === next)
    );
    if (matches.length > 0 && !matches.some((t) => t.id === activeLessonId)) {
      setActiveLessonId(matches[0].id);
    }
  };

  const goPrev = () => {
    if (activeIndex > 0) setActiveLessonId(visibleTopics[activeIndex - 1].id);
  };

  const goNext = () => {
    if (activeIndex >= 0 && activeIndex < visibleTopics.length - 1) {
      setActiveLessonId(visibleTopics[activeIndex + 1].id);
    }
  };

  const toggleDone = (id: string) => {
    commit((prev) => ({
      ...prev,
      completed: prev.completed.includes(id)
        ? prev.completed.filter((x) => x !== id)
        : [...prev.completed, id],
    }));
  };

  const updateNote = (id: string, text: string) => {
    commit((prev) => ({ ...prev, notes: { ...prev.notes, [id]: text } }));
  };

  const updateScratchpad = (id: string, text: string) => {
    commit((prev) => ({ ...prev, scratchpads: { ...prev.scratchpads, [id]: text } }));
  };

  const recordQuizResult = (id: string, correct: boolean) => {
    commit((prev) => ({
      ...prev,
      quizScores: { ...prev.quizScores, [id]: correct },
      completed:
        correct && !prev.completed.includes(id)
          ? [...prev.completed, id]
          : prev.completed,
    }));
  };

  const exportStudyJson = () => {
    downloadJsonFile('engineering-foundation-study.json', {
      schemaVersion: 1,
      type: 'engineering-foundation-study',
      ...state,
      updatedAt: new Date().toISOString(),
    });
    setNotice('Exported notes, answers, and course progress.');
  };

  const importStudyJson = async (file: File) => {
    const res = await readJsonFile<unknown>(file);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    const parsed = parseStudyStateJson(res.data);
    if (!parsed) {
      setNotice('Invalid Engineering Foundation JSON file.');
      return;
    }
    setState(parsed);
    saveState(parsed);
    setNotice(
      `Imported ${parsed.completed.length} completed lessons and ${Object.keys(parsed.notes).filter((k) => parsed.notes[k]?.trim()).length} notes.`
    );
  };

  const courseDoneCount = courseTopics.filter((t) => state.completed.includes(t.id)).length;
  const quizPassedCount = Object.values(state.quizScores).filter(Boolean).length;

  return {
    discipline,
    setDiscipline,
    levelFilter,
    setLevelFilter,
    mode,
    setMode,
    state,
    courseTopics,
    visibleTopics,
    activeLesson,
    activeIndex,
    setActiveLessonId,
    goPrev,
    goNext,
    toggleDone,
    updateNote,
    updateScratchpad,
    recordQuizResult,
    exportStudyJson,
    importStudyJson,
    courseDoneCount,
    quizPassedCount,
    notice,
  };
}
