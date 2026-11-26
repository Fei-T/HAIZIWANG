import { Gift, Lock, Sparkles } from 'lucide-react';
import { ScreenHeader, Confetti } from '../components/ui.jsx';
import PuzzleBoard from '../components/PuzzleBoard.jsx';
import { PUZZLE_SLOTS } from '../game/puzzleData.js';
import { SUBJECTS } from '../game/subjects.js';
import { allPiecesCollected } from '../game/rewards.js';

export default function PuzzleScreen({ save, onBack, onPlaced, onAssembled, onToRewards }) {
  const ready = allPiecesCollected(save);
  const assembled = Boolean(save.puzzle.assembledAt);
  const coupon = save.coupons.find((c) => c.id === save.puzzle.lastCouponId);
  const collected = PUZZLE_SLOTS.filter((slot) => save.daily.pieces[slot.subjectId].got).length;

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title="拼出烧烤图" onBack={onBack} />

      {assembled && <Confetti pieces={26} />}

      <div className="mb-3 flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-2.5 text-sm font-bold text-orange-700">
        <span>今日拼片 {collected}/4</span>
        <span className={ready ? 'text-emerald-600' : ''}>{ready ? '四科集齐啦！' : '四科各过一关就能拼'}</span>
      </div>

      <PuzzleBoard
        pieces={save.daily.pieces}
        placed={save.puzzle.placed}
        onPlaced={onPlaced}
        onComplete={onAssembled}
      />

      {!ready && !assembled && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-500">
          <Lock className="h-4 w-4 shrink-0" />
          还差 {4 - collected} 片。去语文、数学、英语、百科各闯过一关吧！
        </div>
      )}

      {ready && !assembled && (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-sm font-bold text-orange-600">
          <Sparkles className="h-4 w-4" /> 把碎片拖到正确的位置，拼好就有烧烤券啦
        </p>
      )}

      {assembled && (
        <div className="mt-4 animate-pop rounded-3xl bg-gradient-to-br from-amber-100 to-orange-100 p-4 text-center shadow-lg">
          <Gift className="mx-auto h-10 w-10 text-orange-500" />
          <h3 className="mt-1 text-xl font-black text-slate-800">烧烤券到手！</h3>
          <p className="mt-1 text-sm font-bold text-slate-500">{coupon?.id ?? '今日烧烤券'} · 待家长确认</p>
          <button type="button" onClick={onToRewards} className="btn-primary mt-3 w-full py-3 text-base">
            去找爸爸妈妈确认
          </button>
        </div>
      )}

      <div className="mt-4 grid grid-cols-4 gap-1.5">
        {SUBJECTS.map((subject) => {
          const got = save.daily.pieces[subject.id].got;
          return (
            <div key={subject.id} className={`rounded-xl px-1 py-2 text-center text-[0.7rem] font-black ${got ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
              <div className="text-xl">{subject.emoji}</div>
              {subject.short}{got ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
}
