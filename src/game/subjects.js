import { chineseLevels } from '../data/chinese.js';
import { mathLevels } from '../data/math.js';
import { englishLevels } from '../data/english.js';
import { encyclopediaLevels } from '../data/encyclopedia.js';

// 四大版块。level.id 是稳定 ID，不用数组下标，避免以后插课导致星级/拼图片错位。
export const SUBJECTS = [
  {
    id: 'chinese',
    name: '语文森林',
    short: '语文',
    emoji: '📖',
    badge: '部编版二上',
    description: '一课一关，边玩边复习课文',
    gradient: 'from-orange-400 to-amber-500',
    levels: chineseLevels,
  },
  {
    id: 'math',
    name: '数学城堡',
    short: '数学',
    emoji: '🔢',
    badge: '人教二上',
    description: '100以内加减 · 表内乘法 · 认识时间',
    gradient: 'from-sky-400 to-blue-500',
    levels: mathLevels,
  },
  {
    id: 'english',
    name: '英语海湾',
    short: '英语',
    emoji: '🔤',
    badge: '二年级主题',
    description: '字母 · 单词 · 简单对话',
    gradient: 'from-emerald-400 to-teal-500',
    levels: englishLevels,
  },
  {
    id: 'encyclopedia',
    name: '百科山谷',
    short: '百科',
    emoji: '🔭',
    badge: '课外拓展',
    description: '动物 · 天文 · 安全 · 科学',
    gradient: 'from-violet-400 to-purple-500',
    levels: encyclopediaLevels,
  },
];

export const getSubject = (id) => SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];

export function findLevel(subjectId, levelId) {
  const subject = getSubject(subjectId);
  return subject.levels.find((l) => l.id === levelId) ?? subject.levels[0];
}

export function countQuestions(subject) {
  return subject.levels.reduce((sum, level) => sum + level.questions.length, 0);
}
