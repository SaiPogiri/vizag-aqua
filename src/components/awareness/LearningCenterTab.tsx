import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import type {
  AwarenessLevel,
  LearningTopic,
  MythFactItem,
  QuizQuestion,
} from '../../types/awareness';
import type { Language } from '../../types/v2';

interface LearningCenterTabProps {
  lang: Language;
  topics: LearningTopic[];
  quizzes: QuizQuestion[];
  myths: MythFactItem[];
  completedTopicIds: string[];
  reviewedMythIds: string[];
  quizBestScores: Record<string, { score: number; total: number; answeredAt: string }>;
  onToggleTopicComplete: (topicId: string) => void;
  onMarkMythReviewed: (mythId: string) => void;
  onSaveQuizScore: (quizKey: string, score: number, total: number) => void;
}

export const LearningCenterTab: React.FC<LearningCenterTabProps> = ({
  lang,
  topics,
  quizzes,
  myths,
  completedTopicIds,
  reviewedMythIds,
  quizBestScores,
  onToggleTopicComplete,
  onMarkMythReviewed,
  onSaveQuizScore,
}) => {
  const te = lang === 'te';
  const [levelFilter, setLevelFilter] = useState<'all' | AwarenessLevel>('all');
  const [mode, setMode] = useState<'topics' | 'quiz' | 'myths'>('topics');

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);

  // Myth reveal state
  const [revealedMyths, setRevealedMyths] = useState<Record<string, boolean>>({});

  const filteredTopics = useMemo(
    () => topics.filter((tp) => levelFilter === 'all' || tp.level === levelFilter),
    [topics, levelFilter],
  );

  const filteredQuizzes = useMemo(
    () => quizzes.filter((q) => levelFilter === 'all' || q.level === levelFilter),
    [quizzes, levelFilter],
  );

  const quizKey = `quiz-${levelFilter}`;
  const bestRecord = quizBestScores[quizKey];

  const currentScore = useMemo(
    () => filteredQuizzes.reduce((acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0), 0),
    [filteredQuizzes, answers],
  );

  const levelLabel = (lv: AwarenessLevel) => {
    if (te) {
      return lv === 'beginner' ? 'ప్రారంభం' : lv === 'intermediate' ? 'మధ్యస్థం' : 'ఉన్నతం';
    }
    return lv.charAt(0).toUpperCase() + lv.slice(1);
  };

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#d8e3ee] bg-white p-1 dark:border-[#1e3552] dark:bg-[#0f2138]">
          {[
            { id: 'topics', label: te ? `పాఠ్యాంశాలు (${topics.length})` : `Topics (${topics.length})`, icon: BookOpen },
            { id: 'quiz', label: te ? 'క్విజ్' : 'Quizzes', icon: HelpCircle },
            { id: 'myths', label: te ? 'అపోహ vs వాస్తవం' : 'Myth vs Fact', icon: AlertCircle },
          ].map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id as typeof mode)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                    : 'text-[#334e68] hover:bg-[#f0f5fa] dark:text-[#cbd9e8] dark:hover:bg-[#152d4b]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {mode !== 'myths' && (
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  setLevelFilter(lv);
                  setSubmittedQuiz(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  levelFilter === lv
                    ? 'bg-[#0369a1] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                    : 'border border-[#d8e3ee] bg-white text-[#334e68] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#cbd9e8]'
                }`}
              >
                {lv === 'all' ? (te ? 'అన్నీ' : 'All Levels') : levelLabel(lv)}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === 'topics' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredTopics.map((tp) => {
            const done = completedTopicIds.includes(tp.id);
            return (
              <article
                key={tp.id}
                className={`flex flex-col justify-between gap-4 rounded-xl border bg-white p-5 dark:bg-[#0f2138] ${
                  done
                    ? 'border-[#0d9488]/60 dark:border-[#2dd4bf]/50'
                    : 'border-[#d8e3ee] dark:border-[#1e3552]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0369a1] dark:text-[#38bdf8]">
                      {levelLabel(tp.level)}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {te ? 'పూర్తయింది' : 'Completed'}
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                    {te ? tp.titleTe : tp.titleEn}
                  </h4>
                  <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
                    {te ? tp.summaryTe : tp.summaryEn}
                  </p>
                  <ul className="space-y-1.5 pl-5 text-xs leading-relaxed text-[#334e68] list-disc dark:text-[#cbd9e8]">
                    {(te ? tp.contentTe : tp.contentEn).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                  <div className="rounded-lg bg-[#f0f9ff] px-3.5 py-2.5 text-xs text-[#0b2545] dark:bg-[#071324] dark:text-[#e2eefb]">
                    <span className="font-semibold">{te ? 'శాస్త్రీయ గమనిక: ' : 'Scientific note: '}</span>
                    {te ? tp.scientificNoteTe : tp.scientificNoteEn}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef3f8] pt-3 dark:border-[#1a2f4a]">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {tp.sources.map((src) => (
                      <a
                        key={`${tp.id}-${src.name}`}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0369a1] hover:underline dark:text-[#38bdf8]"
                      >
                        {src.name}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleTopicComplete(tp.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                      done
                        ? 'bg-[#0d9488] text-white'
                        : 'bg-[#0b2545] text-white hover:bg-[#0369a1] dark:bg-[#38bdf8] dark:text-[#071324]'
                    }`}
                  >
                    {done
                      ? te ? 'పూర్తయింది ✓' : 'Done ✓'
                      : te ? 'పూర్తిగా గుర్తించండి' : 'Mark Completed'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {mode === 'quiz' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d8e3ee] bg-white px-5 py-3.5 text-sm dark:border-[#1e3552] dark:bg-[#0f2138]">
            <div>
              <span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                {te ? 'నీటి విజ్ఞాన క్విజ్' : 'Water Knowledge Quiz'}
              </span>
              <span className="ml-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
                ({filteredQuizzes.length} {te ? 'ప్రశ్నలు' : 'questions'})
              </span>
            </div>
            {bestRecord && (
              <span className="text-xs font-semibold tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
                {te ? 'ఉత్తమ స్కోర్: ' : 'Best local score: '}
                {bestRecord.score}/{bestRecord.total}
              </span>
            )}
          </div>

          {filteredQuizzes.map((q, qIdx) => {
            const options = te ? q.optionsTe : q.optionsEn;
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="space-y-3 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
              >
                <div className="text-xs font-semibold text-[#0369a1] dark:text-[#38bdf8]">
                  Q{qIdx + 1} · {levelLabel(q.level)}
                </div>
                <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                  {te ? q.questionTe : q.questionEn}
                </h4>
                <div className="space-y-2">
                  {options.map((opt, idx) => {
                    const selected = picked === idx;
                    let cls =
                      'border-[#d8e3ee] bg-[#f6f9fc] text-[#0b2545] hover:border-[#0369a1] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]';
                    if (submittedQuiz) {
                      if (idx === q.correctIndex) {
                        cls = 'border-[#0d9488] bg-[#ccfbf1]/50 text-[#0f766e] dark:bg-[#0f3530] dark:text-[#5eead4]';
                      } else if (selected && idx !== q.correctIndex) {
                        cls = 'border-[#dc2626] bg-[#fee2e2]/60 text-[#991b1b] dark:bg-[#3b1515] dark:text-[#fca5a5]';
                      }
                    } else if (selected) {
                      cls = 'border-[#0369a1] bg-[#e0f2fe] text-[#0b2545] dark:border-[#38bdf8] dark:bg-[#133252] dark:text-[#f0f6fc]';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={submittedQuiz}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                        className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submittedQuiz && (
                  <div
                    className={`rounded-lg px-4 py-2.5 text-xs ${
                      isCorrect
                        ? 'bg-[#ccfbf1]/40 text-[#0f766e] dark:bg-[#0d2e2b] dark:text-[#5eead4]'
                        : 'bg-[#fef3c7]/60 text-[#78350f] dark:bg-[#2a1f0a] dark:text-[#fde68a]'
                    }`}
                  >
                    <span className="font-semibold">
                      {isCorrect ? (te ? 'సరైన సమాధానం! ' : 'Correct! ') : (te ? 'వివరణ: ' : 'Explanation: ')}
                    </span>
                    {te ? q.explanationTe : q.explanationEn}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center gap-3">
            {!submittedQuiz ? (
              <button
                type="button"
                disabled={filteredQuizzes.length === 0}
                onClick={() => {
                  setSubmittedQuiz(true);
                  onSaveQuizScore(quizKey, currentScore, filteredQuizzes.length);
                }}
                className="rounded-lg bg-[#0369a1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#025686] disabled:opacity-50 dark:bg-[#38bdf8] dark:text-[#071324]"
              >
                {te ? 'సమాధానాలు తనిఖీ చేయండి' : 'Check Answers & Save Score'}
              </button>
            ) : (
              <>
                <span className="text-sm font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">
                  {te ? 'మీ స్కోర్: ' : 'Score: '}
                  {currentScore}/{filteredQuizzes.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmittedQuiz(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e3ee] bg-white px-4 py-2 text-sm font-medium text-[#0b2545] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#f0f6fc]"
                >
                  <RotateCcw className="h-4 w-4" />
                  {te ? 'మళ్లీ ప్రయత్నించండి' : 'Retake Quiz'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {mode === 'myths' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {myths.map((m) => {
            const revealed = Boolean(revealedMyths[m.id] || reviewedMythIds.includes(m.id));
            return (
              <article
                key={m.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
              >
                <div className="space-y-3">
                  <span className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24]">
                    {te ? 'ప్రకటన' : 'Statement'}
                  </span>
                  <h4 className="text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                    “{te ? m.mythTe : m.mythEn}”
                  </h4>

                  {revealed ? (
                    <div className="space-y-2 rounded-lg bg-[#f0f9ff] p-3.5 text-sm dark:bg-[#071324]">
                      <div
                        className={`text-xs font-bold uppercase ${
                          m.isTrueStatement
                            ? 'text-[#0d9488] dark:text-[#2dd4bf]'
                            : 'text-[#b91c1c] dark:text-[#f87171]'
                        }`}
                      >
                        {m.isTrueStatement
                          ? te ? 'వాస్తవం (నిజం)' : 'Fact (True)'
                          : te ? 'అపోహ (తప్పు)' : 'Myth (False)'}
                      </div>
                      <p className="text-xs leading-relaxed text-[#334e68] dark:text-[#cbd9e8]">
                        {te ? m.factTe : m.factEn}
                      </p>
                      <a
                        href={m.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0369a1] hover:underline dark:text-[#38bdf8]"
                      >
                        {m.source.name}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setRevealedMyths((prev) => ({ ...prev, [m.id]: true }));
                        onMarkMythReviewed(m.id);
                      }}
                      className="rounded-lg border border-[#0369a1] px-4 py-2 text-xs font-semibold text-[#0369a1] hover:bg-[#f0f9ff] dark:border-[#38bdf8] dark:text-[#38bdf8] dark:hover:bg-[#152d4b]"
                    >
                      {te ? 'అపోహా లేదా వాస్తవమా? చూడండి' : 'Reveal Myth vs Fact'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
