import { Coins, Download, Gift, Puzzle, Settings } from 'lucide-react';
import { SUBJECTS, countQuestions } from '../game/subjects.js';
import { allPiecesCollected } from '../game/rewards.js';

export default function MenuScreen({ save, records, onSubject, onPuzzle, onReward, onSettings, onInstall }) {
  const pieces = SUBJECTS.filter((s) => save.daily.pieces[s.id].got).length;
  const ready = allPiecesCollected(save);
  const coupon = save.coupons.find((c) => c.status === 'pending');

  return (
    <div className="animate-rise">
      <header className="mb-4 flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 text-2xl shadow-lg">👑</div>
        <div className="flex-1 leading-tight">
          <h1 className="text-2xl font-black tracking-tight text-slate-800">落魄公主爱烧烤</h1>
          <p className="text-xs font-bold text-slate-500">二年级 · 语文 数学 英语 百科</p>
        </div>
        <button type="button" onClick={onSettings} className="icon-btn" aria-label="家长设置">
          <Settings className="h-6 w-6" />
        </button>
      </header>

      <div className="mb-4 rounded-3xl bg-gradient-to-br from-orange-400 to-rose-500 p-4 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div className="text-sm font-black">今日挑战</div>
          <div className="rounded-full bg-white/25 px-2.5 py-1 text-xs font-black">已过 {save.daily.passedCount} 关</div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs font-bold">
          <div className="rounded-2xl bg-white/20 py-2">
            <Coins className="mx-auto h-5 w-5" />
            2 关 = 1 元{save.daily.cashConfirmed ? ' ✓' : save.daily.cashEligible ? ' · 可领' : ''}
          </div>
          <button type="button" onClick={onPuzzle} className="rounded-2xl bg-white/20 py-2">
            <Puzzle className="mx-auto h-5 w-5" />
            拼片 {pieces}/4{ready ? ' · 去拼' : ''}
          </button>
        </div>
        {coupon && (
          <button type="button" onClick={onReward} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-white/95 py-2 text-sm font-black text-orange-600">
            <Gift className="h-4 w-4" /> 有烧烤券待家长确认
          </button>
        )}
      </div>

      <h2 className="mb-2 text-sm font-black text-slate-700">选择冒险岛</h2>
      <div className="grid grid-cols-2 gap-3">
        {SUBJECTS.map((subject, i) => {
          const earned = subject.levels.filter((level) => (records[`${subject.id}:${level.id}`] ?? 0) > 0).length;
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => onSubject(subject.id)}
              className={`relative flex min-h-[8.25rem] animate-rise flex-col overflow-hidden rounded-3xl bg-gradient-to-br ${subject.gradient} p-3.5 text-left text-white shadow-lg transition-transform active:scale-95`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <span className="absolute -right-2 -top-3 text-6xl font-black text-white/20">{subject.emoji}</span>
              <span className="text-lg font-black leading-tight">{subject.short}</span>
              <span className="mt-0.5 text-[0.65rem] font-bold leading-snug text-white/90">{subject.badge}</span>
              <span className="mt-1 line-clamp-2 text-[0.7rem] font-semibold text-white/80">{countQuestions(subject)} 题</span>
              <span className="mt-auto flex items-center justify-between pt-2 text-[0.7rem] font-black text-white/90">
                <span>{earned}/{subject.levels.length} 关</span>
                <span>{save.daily.pieces[subject.id].got ? '🧩 已得' : '🧩 待得'}</span>
              </span>
            </button>
          );
        })}
      </div>

      <button type="button" onClick={onReward} className="btn-soft mt-4 flex w-full items-center justify-center gap-2 py-3 text-sm font-black">
        <Gift className="h-4 w-4" /> 我的奖励 · 零花钱 {save.wallet.cash} 元 · 烧烤 {save.wallet.bbq} 次
      </button>

      {onInstall && (
        <button type="button" onClick={onInstall} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-2 text-xs font-bold text-slate-400">
          <Download className="h-4 w-4" /> 安装到手机桌面
        </button>
      )}
    </div>
  );
}
