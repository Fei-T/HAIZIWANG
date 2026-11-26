import { Info, Lock, RotateCcw } from 'lucide-react';
import { ScreenHeader } from '../components/ui.jsx';

export default function SettingsScreen({ pinNotice, onChangePin, onReset, onBack }) {
  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title="家长专区" onBack={onBack} />

      {pinNotice && (
        <div className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
          已保存。
        </div>
      )}

      <button type="button" onClick={onChangePin} className="flex items-center gap-3 rounded-3xl border-2 border-purple-100 bg-white p-4 text-left">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-brand-purple"><Lock className="h-5 w-5" /></span>
        <span className="flex-1">
          <span className="block text-base font-black text-slate-800">家长密码</span>
          <span className="block text-xs font-semibold text-slate-500">用于确认零花钱和烧烤券</span>
        </span>
      </button>

      <button type="button" onClick={onReset} className="mt-3 flex items-center gap-3 rounded-3xl border-2 border-rose-100 bg-white p-4 text-left">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-500"><RotateCcw className="h-5 w-5" /></span>
        <span className="flex-1">
          <span className="block text-base font-black text-slate-800">清除进度</span>
          <span className="block text-xs font-semibold text-slate-500">星级、零花钱、烧烤券和账本都会清空</span>
        </span>
      </button>

      <div className="mt-5 rounded-3xl bg-slate-50 p-4">
        <div className="flex items-center gap-2 text-sm font-black text-slate-700"><Info className="h-4 w-4" /> 隐私说明</div>
        <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-500">
          这个游戏完全离线运行，没有账号、没有广告、不上传任何数据。所有进度只保存在当前手机的浏览器存储空间里。家长密码只是儿童锁，不是安全机制。
        </p>
      </div>

      <div className="mt-auto pt-5 text-center text-[0.7rem] font-bold text-slate-400">落魄公主爱烧烤 · 家庭自用版</div>
    </div>
  );
}
