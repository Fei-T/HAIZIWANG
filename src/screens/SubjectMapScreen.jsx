import { ChevronRight } from 'lucide-react';
import { ScreenHeader, Stars } from '../components/ui.jsx';
import { countQuestions } from '../game/subjects.js';

export default function SubjectMapScreen({ subject, records, onBack, onStart }) {
  const units = [];
  subject.levels.forEach((level) => {
    let group = units.find((u) => u.name === level.unit);
    if (!group) {
      group = { name: level.unit, levels: [] };
      units.push(group);
    }
    group.levels.push(level);
  });

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title={`${subject.emoji} ${subject.name}`} onBack={onBack} />
      <div className={`mb-4 rounded-3xl bg-gradient-to-br ${subject.gradient} p-4 text-white shadow-lg`}>
        <div className="text-sm font-bold opacity-90">{subject.badge}</div>
        <div className="text-xl font-black">{subject.levels.length} 关 · {countQuestions(subject)} 题</div>
        <div className="mt-1 text-xs font-semibold opacity-90">{subject.description}</div>
      </div>

      <div className="space-y-5">
        {units.map((unit) => (
          <div key={unit.name}>
            <h3 className="mb-2 text-sm font-black text-slate-700">{unit.name}</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {unit.levels.map((level) => {
                const key = `${subject.id}:${level.id}`;
                const stars = records[key] ?? 0;
                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => onStart(subject.id, level.id)}
                    className="flex min-h-[5.5rem] flex-col rounded-2xl border-2 border-white bg-white/90 p-3 text-left shadow-sm transition-transform active:scale-95"
                  >
                    <div className="flex items-start gap-1">
                      <span className="line-clamp-2 flex-1 text-sm font-black leading-snug text-slate-800">{level.name}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <Stars count={stars} />
                      <span className="text-[0.65rem] font-bold text-slate-400">{level.questions.length} 题</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
