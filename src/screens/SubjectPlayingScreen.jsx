import { Check, X, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatTime } from '../game/scoring.js';
import { getSubject } from '../game/subjects.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function SubjectPlayingScreen({ game, onSubmit, onQuit }) {
  const [now, setNow] = useState(Date.now());
  const subject = getSubject(game.subjectId);
  const q = game.questions[game.index];
  const { feedback } = game;
  const answered = game.index + (feedback ? 1 : 0);
  const progress = (answered / game.questions.length) * 100;

  useEffect(() => {
    if (feedback) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [feedback]);

  const elapsed = game.time + (feedback ? 0 : Math.max(0, (now - game.questionStartedAt) / 1000));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onQuit} className="icon-btn shrink-0" aria-label="退出"><X className="h-6 w-6" /></button>
        <div className="flex-1">
          <div className="mb-1 flex justify-between text-xs font-bold text-slate-500">
            <span>{subject.emoji} {subject.short} · 第 {game.index + 1} / {game.questions.length} 题</span>
            <span>答对 {game.correct}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-purple-100">
            <div className="h-full rounded-full bg-gradient-to-r from-orange-400 to-rose-500 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-orange-50 px-3 py-2 font-extrabold tabular-nums text-orange-600">
          <Timer className="h-4 w-4" /> {formatTime(elapsed)}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center py-4" key={game.index}>
        <p className="mb-5 text-center text-[clamp(1.25rem,4.2vh,1.75rem)] font-black leading-snug text-slate-800">
          {q.q}
        </p>
        <div className="grid gap-3">
          {q.o.map((option, i) => {
            const isAnswer = feedback && i === q.a;
            const isWrongPick = feedback && !feedback.isCorrect && i === feedback.value;
            const base = 'flex min-h-[3.75rem] items-center gap-3 rounded-2xl border-4 px-4 text-left text-base font-black transition-colors';
            const state = feedback
              ? isAnswer ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : isWrongPick ? 'border-rose-400 bg-rose-50 text-rose-600'
                  : 'border-slate-100 bg-white text-slate-400'
              : 'border-purple-100 bg-white text-slate-700 active:border-orange-300 active:bg-orange-50';
            return (
              <button
                key={i}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => onSubmit(i)}
                className={`${base} ${state}`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-black text-slate-500">
                  {LETTERS[i]}
                </span>
                <span className="flex-1 leading-snug">{option}</span>
                {isAnswer && <Check className="h-5 w-5" />}
              </button>
            );
          })}
        </div>

        <div className="mt-4 min-h-[4.5rem] rounded-2xl bg-slate-50 p-3 text-sm font-semibold leading-snug text-slate-600">
          {feedback ? (
            <span className={feedback.isCorrect ? 'text-emerald-600' : 'text-rose-600'}>
              {feedback.isCorrect ? '答对啦！' : `正确答案是 ${LETTERS[q.a]}。`}
              <span className="block text-slate-600">{q.t}</span>
            </span>
          ) : (
            <span className="text-slate-400">选一个你认为正确的答案吧。</span>
          )}
        </div>
      </div>
    </div>
  );
}
