import { useEffect, useRef } from 'react';
import './PuzzleBoard.css';
import { PUZZLE_SLOTS } from '../game/puzzleData.js';
import { SUBJECTS } from '../game/subjects.js';

/**
 * 四片拖拽拼图。pieces = { chinese:{got}, ... }, placed = { chinese:bool, ... }
 * 只使用 Pointer Events，鼠标和触屏一套逻辑。
 */
export default function PuzzleBoard({ pieces, placed, onPlaced, onComplete }) {
  const boardRef = useRef(null);
  const slotRefs = useRef({});
  const dragRef = useRef(null);
  const posRef = useRef({});
  const completedRef = useRef(false);

  useEffect(() => {
    Object.values(posRef.current).forEach((p) => { p.x = 0; p.y = 0; });
  }, [placed]);

  useEffect(() => {
    const done = PUZZLE_SLOTS.every((slot) => placed[slot.subjectId]);
    if (!done) {
      completedRef.current = false;
      return undefined;
    }
    if (completedRef.current) return undefined;
    completedRef.current = true;
    const id = setTimeout(() => onComplete?.(), 700);
    return () => clearTimeout(id);
  }, [placed, onComplete]);

  const onPointerDown = (event, subjectId) => {
    if (placed[subjectId]) return;
    const el = event.currentTarget;
    const base = posRef.current[subjectId] ?? { x: 0, y: 0 };
    dragRef.current = { id: event.pointerId, subjectId, x: event.clientX, y: event.clientY, baseX: base.x, baseY: base.y };
    el.style.transition = 'none';
    try { el.setPointerCapture(event.pointerId); } catch { /* ignore */ }
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const x = drag.baseX + event.clientX - drag.x;
    const y = drag.baseY + event.clientY - drag.y;
    posRef.current[drag.subjectId] = { x, y };
    event.currentTarget.style.transform = `translate(${x}px, ${y}px)`;
  };

  const finishDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;

    const el = event.currentTarget;
    el.style.transition = '';
    const board = boardRef.current?.getBoundingClientRect();
    const slot = slotRefs.current[drag.subjectId]?.getBoundingClientRect();
    const piece = el.getBoundingClientRect();
    let snap = false;

    if (board && slot) {
      const pcx = piece.left + piece.width / 2;
      const pcy = piece.top + piece.height / 2;
      const scx = slot.left + slot.width / 2;
      const scy = slot.top + slot.height / 2;
      const distance = Math.hypot(pcx - scx, pcy - scy);
      snap = distance <= board.width * 0.12;
    }

    if (snap) {
      posRef.current[drag.subjectId] = { x: 0, y: 0 };
      el.style.transform = '';
      onPlaced?.(drag.subjectId);
    } else {
      posRef.current[drag.subjectId] = { x: drag.baseX, y: drag.baseY };
      el.style.transform = `translate(${drag.baseX}px, ${drag.baseY}px)`;
    }
  };

  const subjectFor = (id) => SUBJECTS.find((s) => s.id === id);

  return (
    <div className="w-full">
      <div
        ref={boardRef}
        className="relative mx-auto aspect-square w-full max-w-[358px] overflow-hidden rounded-3xl border-4 border-orange-200 bg-orange-50 shadow-inner"
      >
        {PUZZLE_SLOTS.map((slot) => {
          const done = Boolean(placed[slot.subjectId]);
          const subject = subjectFor(slot.subjectId);
          return (
            <div
              key={slot.subjectId}
              ref={(node) => { slotRefs.current[slot.subjectId] = node; }}
              className={`absolute flex h-1/2 w-1/2 items-center justify-center border-2 border-dashed ${slot.className} ${done ? 'border-transparent' : 'border-orange-300/70'}`}
              aria-label={`${subject?.short ?? ''}拼图位置：${slot.label}`}
            >
              {done ? (
                <div className={`bbq-piece ${slot.posClass} h-full w-full animate-pop`} />
              ) : (
                <span className="text-4xl opacity-20" style={{ color: slot.color }}>{subject?.emoji}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {PUZZLE_SLOTS.map((slot) => {
          const subject = subjectFor(slot.subjectId);
          const got = Boolean(pieces[slot.subjectId]?.got);
          const done = Boolean(placed[slot.subjectId]);

          if (!got) {
            return (
              <div key={slot.subjectId} className="flex h-20 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-sm font-bold text-slate-400">
                🔒 {subject?.short}拼片
              </div>
            );
          }

          if (done) {
            return (
              <div key={slot.subjectId} className="flex h-20 items-center justify-center rounded-2xl bg-emerald-50 text-sm font-black text-emerald-600">
                ✓ {subject?.short}已拼好
              </div>
            );
          }

          return (
            <div
              key={slot.subjectId}
              onPointerDown={(e) => onPointerDown(e, slot.subjectId)}
              onPointerMove={onPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              className={`bbq-piece ${slot.posClass} h-20 cursor-grab overflow-hidden rounded-2xl border-4 border-white bg-orange-100 shadow-lg active:cursor-grabbing`}
              style={{ touchAction: 'none', willChange: 'transform' }}
              role="button"
              tabIndex={0}
              aria-label={`拖动${subject?.short}拼片到${slot.label}`}
            >
              <span className="flex h-full w-full items-end justify-center bg-gradient-to-t from-black/25 to-transparent pb-1 text-xs font-black text-white drop-shadow">
                {subject?.emoji} {subject?.short}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
