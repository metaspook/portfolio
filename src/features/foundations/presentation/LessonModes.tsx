import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, RotateCcw, XCircle } from 'lucide-react';
import type { FoundationTopicItem } from '../domain/foundationCurriculum';
import { LessonSandbox } from './LessonSandbox';

interface ReadPaneProps {
  lesson: FoundationTopicItem;
}

export function ReadPane({ lesson }: ReadPaneProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-[11px] font-mono text-[#60A5FA]">Core Concept</p>
        <p className="text-sm text-[#E2E8F0] leading-relaxed">{lesson.summary}</p>
      </div>

      <div className="bg-[#090C12] border border-[#1F2737] rounded-lg p-4 space-y-2">
        <p className="text-[11px] font-mono text-[#94A3B8]">Key Formula</p>
        <p className="font-mono text-sm text-[#FBBF24] overflow-x-auto whitespace-nowrap">
          {lesson.formula}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#090C12] border border-[#1F2737] rounded-lg p-4 space-y-1.5">
          <p className="text-[11px] font-mono text-[#34D399]">Worked Example</p>
          <p className="text-xs text-[#CBD5E1] leading-relaxed">{lesson.workedExample}</p>
        </div>
        <div className="bg-[#090C12] border border-[#1F2737] rounded-lg p-4 space-y-1.5">
          <p className="text-[11px] font-mono text-[#60A5FA]">Everyday Analogy</p>
          <p className="text-xs text-[#CBD5E1] leading-relaxed">{lesson.analogy}</p>
        </div>
      </div>

      {lesson.sandboxKey && (
        <div className="pt-2 space-y-2">
          <p className="text-[11px] font-mono text-[#94A3B8]">Try It Live</p>
          <LessonSandbox sandboxKey={lesson.sandboxKey} />
        </div>
      )}
    </div>
  );
}

interface WritePaneProps {
  lesson: FoundationTopicItem;
  note: string;
  scratchpad: string;
  onNoteChange: (val: string) => void;
  onScratchpadChange: (val: string) => void;
}

export function WritePane({
  lesson,
  note,
  scratchpad,
  onNoteChange,
  onScratchpadChange,
}: WritePaneProps) {
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setShowSolution(false);
  }, [lesson.id]);

  const appendTemplate = (snippet: string) => {
    onNoteChange(note ? `${note.trimEnd()}\n\n${snippet}` : snippet);
  };

  return (
    <div className="space-y-5">
      {/* Guided Practice Prompt + Scratchpad */}
      <div className="bg-[#090C12] border border-[#1F2737] rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-mono text-[#F59E0B]">Practice Exercise</p>
          <button
            type="button"
            onClick={() => setShowSolution((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
          >
            {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showSolution ? 'Hide Solution' : 'Check Solution'}</span>
          </button>
        </div>

        <p className="text-sm text-[#E2E8F0] leading-relaxed">{lesson.practicePrompt}</p>

        <textarea
          value={scratchpad}
          onChange={(e) => onScratchpadChange(e.target.value)}
          rows={3}
          placeholder="Work through your steps or calculation here..."
          className="w-full bg-[#0D1119] border border-[#1F2737] focus:border-[#3B82F6] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[#E2E8F0] placeholder-[#64748B] outline-none resize-y"
        />

        {showSolution && (
          <div className="pt-2 border-t border-[#1F2737] text-xs font-mono text-[#34D399] leading-relaxed">
            <span className="text-[#94A3B8] mr-1.5">Solution:</span>
            {lesson.practiceSolution}
          </div>
        )}
      </div>

      {/* Personal Study Notes */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={`note-${lesson.id}`} className="text-[11px] font-mono text-[#60A5FA]">
            Personal Notes (auto-saved locally)
          </label>
          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <button
              type="button"
              onClick={() => appendTemplate(`Formula: ${lesson.formula}`)}
              className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              + Formula
            </button>
            <button
              type="button"
              onClick={() => appendTemplate('Key takeaway: ')}
              className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              + Takeaway
            </button>
            <button
              type="button"
              onClick={() => appendTemplate('Question to revisit: ')}
              className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              + Question
            </button>
          </div>
        </div>

        <textarea
          id={`note-${lesson.id}`}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          rows={6}
          placeholder="Summarize this lesson in your own words, list edge cases, or jot project ideas..."
          className="w-full bg-[#090C12] border border-[#1F2737] focus:border-[#3B82F6] rounded-lg px-4 py-3 text-sm text-[#E2E8F0] placeholder-[#64748B] leading-relaxed outline-none resize-y"
        />

        <p className="text-[11px] font-mono text-[#64748B] tabular-nums">
          {note.trim() ? `${note.trim().split(/\s+/).length} words` : 'No notes yet'} · Saved automatically &amp; included in JSON Export
        </p>
      </div>
    </div>
  );
}

interface StudyPaneProps {
  lesson: FoundationTopicItem;
  quizResult?: boolean;
  onQuizAnswer: (correct: boolean) => void;
  onNextLesson?: () => void;
}

export function StudyPane({
  lesson,
  quizResult,
  onQuizAnswer,
  onNextLesson,
}: StudyPaneProps) {
  const [flipped, setFlipped] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setFlipped(false);
    setSelected(null);
  }, [lesson.id]);

  const isAnswered = selected !== null;
  const isCorrect = selected === lesson.quiz.answerIndex;

  const chooseOption = (idx: number) => {
    setSelected(idx);
    onQuizAnswer(idx === lesson.quiz.answerIndex);
  };

  return (
    <div className="space-y-6">
      {/* Active Recall Flashcard */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-mono text-[#60A5FA]">Recall Flashcard</p>
          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{flipped ? 'Show Prompt' : 'Reveal Answer'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setFlipped((prev) => !prev)}
          className="w-full text-left min-h-[120px] bg-[#090C12] hover:bg-[#0B101A] border border-[#1F2737] hover:border-[#3B82F6] rounded-xl p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
        >
          <span className="text-[10px] font-mono text-[#64748B]">
            {flipped ? 'ANSWER — CLICK TO FLIP BACK' : 'QUESTION — CLICK TO REVEAL'}
          </span>
          <p className={`text-sm leading-relaxed ${flipped ? 'text-[#34D399]' : 'text-[#F8FAFC] font-medium'}`}>
            {flipped ? lesson.flashcardBack : lesson.flashcardFront}
          </p>
          {flipped && (
            <span className="font-mono text-xs text-[#FBBF24]">{lesson.formula}</span>
          )}
        </button>
      </div>

      {/* Mastery Check Quiz */}
      <div className="bg-[#090C12] border border-[#1F2737] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-mono text-[#F59E0B]">Quick Check</p>
          {quizResult !== undefined && (
            <span
              className={`text-[11px] font-mono ${quizResult ? 'text-[#34D399]' : 'text-[#F87171]'}`}
            >
              {quizResult ? 'Passed previously' : 'Retry recommended'}
            </span>
          )}
        </div>

        <p className="text-sm font-medium text-[#F8FAFC] leading-relaxed">
          {lesson.quiz.question}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {lesson.quiz.options.map((opt, idx) => {
            const picked = selected === idx;
            const correctOpt = idx === lesson.quiz.answerIndex;
            let tone = 'bg-[#0D1119] border-[#1F2737] text-[#CBD5E1] hover:border-[#3B82F6]';
            if (isAnswered) {
              if (correctOpt) tone = 'bg-[#0F261D] border-[#10B981] text-[#6EE7B7]';
              else if (picked) tone = 'bg-[#2A1417] border-[#EF4444] text-[#FCA5A5]';
              else tone = 'bg-[#0D1119] border-[#1F2737] text-[#64748B]';
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => chooseOption(idx)}
                className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${tone}`}
              >
                <span className="font-mono mr-2 text-[#64748B]">{String.fromCharCode(65 + idx)}.</span>
                {opt}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="pt-3 border-t border-[#1F2737] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2 text-xs leading-relaxed">
              {isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <p className="text-[#CBD5E1]">
                <span className={`font-semibold mr-1 ${isCorrect ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                  {isCorrect ? 'Correct!' : 'Not quite.'}
                </span>
                {lesson.quiz.explanation}
              </p>
            </div>
            {isCorrect && onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#F8FAFC] bg-[#2563EB] hover:bg-[#3B82F6] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Next Lesson →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
