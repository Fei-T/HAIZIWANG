// 题库校验脚本：node scripts/verify-questions.mjs
// 直接 import 四个题库文件，检查关卡数、题量、选项、答案下标、id 与字段完整性。
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/data');

const subjects = [
  { name: '语文', file: 'chinese.js', exportName: 'chineseLevels', levelRange: [24, 28], perLevel: 5, totalRange: [120, 140] },
  { name: '数学', file: 'math.js', exportName: 'mathLevels', levelRange: [12, 14], perLevel: 6, totalRange: [72, 84] },
  { name: '英语', file: 'english.js', exportName: 'englishLevels', levelRange: [10, 10], perLevel: 6, totalRange: [60, 60] },
  { name: '百科', file: 'encyclopedia.js', exportName: 'encyclopediaLevels', levelRange: [10, 10], perLevel: 5, totalRange: [50, 50] },
];

const inRange = (value, [min, max]) => value >= min && value <= max;
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const allErrors = [];

for (const subject of subjects) {
  const { name, file, exportName, levelRange, perLevel, totalRange } = subject;
  const errors = [];
  let levels;

  try {
    const mod = await import(pathToFileURL(path.join(dataDir, file)).href);
    levels = mod[exportName];
  } catch (error) {
    errors.push(`${file}: 导入失败（${error.message}）`);
    levels = [];
  }

  if (!Array.isArray(levels)) {
    errors.push(`${file}: 导出 ${exportName} 不是数组`);
    levels = [];
  }

  const seenIds = new Set();
  let totalQuestions = 0;

  levels.forEach((level, levelIndex) => {
    const levelLabel = `${file} 第 ${levelIndex + 1} 关`;

    if (!level || typeof level !== 'object' || Array.isArray(level)) {
      errors.push(`${levelLabel}: 关卡不是对象`);
      return;
    }

    for (const field of ['id', 'name', 'unit']) {
      if (!isNonEmptyString(level[field])) {
        errors.push(`${levelLabel}: 字段 ${field} 非空校验失败`);
      }
    }

    if (isNonEmptyString(level.id)) {
      if (!/^l\d{2}$/.test(level.id)) {
        errors.push(`${levelLabel}: id "${level.id}" 格式不符合 l01、l02……`);
      }
      if (seenIds.has(level.id)) {
        errors.push(`${levelLabel}: id "${level.id}" 与本科目其他关卡重复`);
      } else {
        seenIds.add(level.id);
      }
    }

    const questions = level.questions;
    if (!Array.isArray(questions)) {
      errors.push(`${levelLabel}（${level.id || '无 id'}）: questions 不是数组`);
      return;
    }

    if (questions.length !== perLevel) {
      errors.push(`${levelLabel}（${level.id || '无 id'}）: 题量 ${questions.length}，应为 ${perLevel}`);
    }
    totalQuestions += questions.length;

    questions.forEach((question, questionIndex) => {
      const label = `${levelLabel}（${level.id || '无 id'}）第 ${questionIndex + 1} 题`;

      if (!question || typeof question !== 'object' || Array.isArray(question)) {
        errors.push(`${label}: 题目不是对象`);
        return;
      }
      if (!isNonEmptyString(question.q)) {
        errors.push(`${label}: 题干 q 为空`);
      }
      if (!isNonEmptyString(question.t)) {
        errors.push(`${label}: 讲解 t 为空`);
      }
      if (!Array.isArray(question.o)) {
        errors.push(`${label}: 选项 o 不是数组`);
        return;
      }
      if (question.o.length !== 4) {
        errors.push(`${label}: 选项个数 ${question.o.length}，应为 4`);
      }
      question.o.forEach((option, optionIndex) => {
        if (!isNonEmptyString(option)) {
          errors.push(`${label}: 第 ${optionIndex + 1} 个选项为空`);
        }
      });
      if (!Number.isInteger(question.a) || question.a < 0 || question.a > 3) {
        errors.push(`${label}: 正确答案下标 a=${question.a}，应在 0–3`);
      }
    });
  });

  if (!inRange(levels.length, levelRange)) {
    errors.push(`${file}: 关卡数 ${levels.length}，目标范围 ${levelRange[0]}–${levelRange[1]}`);
  }
  if (!inRange(totalQuestions, totalRange)) {
    errors.push(`${file}: 题量 ${totalQuestions}，目标范围 ${totalRange[0]}–${totalRange[1]}`);
  }

  const status = errors.length === 0 ? '通过' : '失败';
  console.log(
    `[${status}] ${name}：${levels.length} 关 / ${totalQuestions} 题 ` +
    `（关卡目标 ${levelRange[0]}–${levelRange[1]}，题量目标 ${totalRange[0]}–${totalRange[1]}）`
  );
  for (const error of errors) {
    console.log(`      错误：${error}`);
  }
  allErrors.push(...errors);
}

if (allErrors.length > 0) {
  console.error(`\n校验未通过：共 ${allErrors.length} 处错误。`);
  process.exit(1);
}

console.log('\nOK：四个科目题库全部通过校验。');
