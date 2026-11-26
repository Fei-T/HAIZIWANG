import { Coins, FileText, Gift, Lock, Puzzle } from 'lucide-react';
import { ScreenHeader } from '../components/ui.jsx';
import { allPiecesCollected } from '../game/rewards.js';

function StatusPill({ ok, children }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-black ${ok ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
      {children}
    </span>
  );
}

export default function RewardScreen({ save, onBack, onPuzzle, onConfirmCash, onConfirmCoupon }) {
  const pendingCoupon = save.coupons.find((c) => c.status === 'pending');
  const confirmedCoupons = save.coupons.filter((c) => c.status === 'confirmed').slice(-4).reverse();
  const recentLogs = save.confirmLog.slice(-5).reverse();
  const ready = allPiecesCollected(save);

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title="我的奖励" onBack={onBack} />

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-amber-50 p-4 text-center">
          <Coins className="mx-auto h-7 w-7 text-amber-500" />
          <div className="mt-1 text-3xl font-black text-amber-700">{save.wallet.cash}</div>
          <div className="text-xs font-bold text-amber-600">累计零花钱（元）</div>
        </div>
        <div className="rounded-3xl bg-orange-50 p-4 text-center">
          <span className="text-3xl">🍢</span>
          <div className="mt-1 text-3xl font-black text-orange-600">{save.wallet.bbq}</div>
          <div className="text-xs font-bold text-orange-500">累计烧烤券</div>
        </div>
      </div>

      <div className="mt-4 rounded-3xl border-2 border-purple-100 bg-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-slate-800"><Coins className="h-5 w-5 text-amber-500" /> 今日 1 元</div>
          <StatusPill ok={save.daily.cashConfirmed}>{save.daily.cashConfirmed ? '已发放' : save.daily.cashEligible ? '可领取' : `${save.daily.passedCount}/2 关`}</StatusPill>
        </div>
        <p className="mt-1 text-xs font-semibold text-slate-500">今天闯过 2 关就能领 1 元，家长确认后到账。</p>
        {save.daily.cashEligible && !save.daily.cashConfirmed && (
          <button type="button" onClick={onConfirmCash} className="btn-primary mt-3 flex w-full items-center justify-center gap-2 py-3">
            <Lock className="h-4 w-4" /> 家长确认发放 1 元
          </button>
        )}
      </div>

      <div className="mt-3 rounded-3xl border-2 border-orange-100 bg-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-slate-800">🍢 烧烤券</div>
          <StatusPill ok={Boolean(pendingCoupon)}>{pendingCoupon ? '待确认' : '今天还没有'}</StatusPill>
        </div>
        <p className="mt-1 text-xs font-semibold text-slate-500">四科各得一片拼图，拼成烧烤图就能换一次烧烤。</p>

        {pendingCoupon ? (
          <div className="mt-3 animate-rise rounded-2xl bg-orange-50 p-3">
            <div className="text-sm font-black text-orange-700">{pendingCoupon.id}</div>
            <div className="text-xs font-bold text-slate-500">{pendingCoupon.date} · 待家长确认</div>
            <button type="button" onClick={() => onConfirmCoupon(pendingCoupon.id)} className="btn-primary mt-2.5 flex w-full items-center justify-center gap-2 py-3">
              <Lock className="h-4 w-4" /> 家长确认已买烧烤
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onPuzzle}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black ${ready ? 'btn-primary' : 'btn-soft text-slate-400'}`}
          >
            <Puzzle className="h-4 w-4" /> {ready ? '去拼烧烤图' : '去拼图册看看'}
          </button>
        )}
      </div>

      {(confirmedCoupons.length > 0 || recentLogs.length > 0) && (
        <div className="mt-3 rounded-3xl bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-black text-slate-700"><FileText className="h-4 w-4" /> 发放记录</div>
          <div className="mt-2 space-y-1.5">
            {recentLogs.map((log, i) => (
              <div key={log.id ?? i} className="flex justify-between text-xs font-semibold text-slate-500">
                <span>{log.kind === 'cash' ? '零花钱 +1 元' : '烧烤券 +1'}</span>
                <span>{new Date(log.at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            ))}
          </div>
          {confirmedCoupons.length > 0 && (
            <div className="mt-2 text-xs font-bold text-orange-500">已兑换 {confirmedCoupons.length} 次烧烤</div>
          )}
        </div>
      )}

      <div className="mt-auto pt-4 text-center text-[0.7rem] font-semibold text-slate-400">
        <Gift className="mr-1 inline h-3 w-3" /> 奖励由家长确认发放，数据只存在这台手机上
      </div>
    </div>
  );
}
