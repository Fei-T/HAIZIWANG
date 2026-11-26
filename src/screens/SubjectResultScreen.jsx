import { ArrowLeft, Puzzle, RotateCcw } from 'lucide-react';
import { Stars, Confetti } from '../components/ui.jsx';
import { getSubject } from '../game/subjects.js';

export default function SubjectResultScreen({ result, newPiece, onAgain, onMap, onPuzzle }) {
  const subject = getSubject(result.subjectId);
  const title = result.stars === 3 ? '太棒啦！' : result.stars === 2 ? '做得很好！' : result.stars === 1 ? '过关啦！' : '再试一次吧';

  return (
    <div className="my-auto text-center">
      {result.stars >= 2 && <Confetti pieces={30} />}
      <div className="text-4xl">{subject.emoji}</div>
      <h2 className="mt-1 text-3xl font-black text-slate-800">{title}</h2>
      <p className="mt-1 text-sm font-bold text-slate-500">{subject.short} · {result.levelName}</p>

      <div className="my-4 flex justify-center">
        <Stars count={result.stars} size="h-14 w-14" animate empty="fill-slate-100 text-slate-200" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-emerald-50 p-3">
          <div className="text-2xl font-black text-emerald-600">{result.right}/{result.total}</div>
          <div className="text-xs font-bold text-emerald-500">答对题数</div>
        </div>
        <div className="rounded-2xl bg-orange-50 p-3">
          <div className="text-2xl font-black text-orange-600">{result.accuracy}%</div>
          <div className="text-xs font-bold text-orange-500">正确率</div>
        </div>
      </div>

      {newPiece && (
        <div className="mt-4 animate-pop rounded-3xl bg-gradient-to-br from-amber-100 to-orange-100 p-4">
          <div className="text-3xl">🧩</div>
          <div className="mt-1 text-lg font-black text-orange-700">获得「{subject.short}」拼图片！</div>
          <p className="text-xs font-bold text-slate-500">四科各一片，就能拼出烧烤图</p>
          <button type="button" onClick={onPuzzle} className="btn-primary mt-2.5 flex w-full items-center justify-center gap-2 py-3">
            <Puzzle className="h-4 w-4" /> 去看看拼图册
          </button>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onMap} className="btn-soft py-3.5 text-base"><ArrowLeft className="h-5 w-5" /> 返回关卡</button>
        <button type="button" onClick={onAgain} className="btn-primary py-3.5 text-base"><RotateCcw className="h-5 w-5" /> 再玩一次</button>
      </div>
    </div>
  );
}
