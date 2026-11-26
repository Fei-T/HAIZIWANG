// 四科 -> 烧烤拼图四象限。顺序固定，孩子容易形成稳定记忆。
export const PUZZLE_SLOTS = [
  {
    subjectId: 'chinese',
    label: '左上',
    position: '0% 0%',
    posClass: 'bbq-pos-tl',
    className: 'left-0 top-0',
    color: '#f97316',
  },
  {
    subjectId: 'math',
    label: '右上',
    position: '100% 0%',
    posClass: 'bbq-pos-tr',
    className: 'right-0 top-0',
    color: '#0ea5e9',
  },
  {
    subjectId: 'english',
    label: '左下',
    position: '0% 100%',
    posClass: 'bbq-pos-bl',
    className: 'left-0 bottom-0',
    color: '#10b981',
  },
  {
    subjectId: 'encyclopedia',
    label: '右下',
    position: '100% 100%',
    posClass: 'bbq-pos-br',
    className: 'right-0 bottom-0',
    color: '#8b5cf6',
  },
];

export const getSlot = (subjectId) => PUZZLE_SLOTS.find((s) => s.subjectId === subjectId);
