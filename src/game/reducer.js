import { generateQuestion } from './questions.js';
import { calculatePerformance } from './scoring.js';
import { getLevel } from './levels.js';
import { mergeRecord } from './content.js';

// Screens: menu | subject-map | subject-playing | subject-result | puzzle | reward
//          | parent-gate | settings | duo-setup | playing | handover | result
export const initialState = { screen: 'menu', game: null, result: null, subjectId: null };

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

// Static question banks: shuffle question order and option order, remapping the answer index.
function prepareQuestions(questions) {
  return shuffle(questions).map((q) => {
    const options = shuffle(q.o.map((text, index) => ({ text, correct: index === q.a })));
    return {
      ...q,
      o: options.map((o) => o.text),
      a: options.findIndex((o) => o.correct),
    };
  });
}

function buildSubjectResult(game, now) {
  const total = game.questions.length;
  const accuracy = total ? Math.round((game.correct / total) * 100) : 0;
  const stars = accuracy === 100 ? 3 : accuracy >= 80 ? 2 : accuracy >= 60 ? 1 : 0;
  return {
    mode: 'subject',
    subjectId: game.subjectId,
    levelId: game.levelId,
    levelName: game.levelName,
    roundId: game.roundId,
    correct: game.correct,
    total,
    accuracy,
    stars,
    time: game.time + Math.max(0, (now - game.questionStartedAt) / 1000),
  };
}

// Reward whose level matches the round; otherwise the closest smaller one.
function pickReward(rewards, rank) {
  const exact = rewards.filter((r) => r.rank === rank);
  if (exact.length) return pick(exact);
  const smaller = rewards.filter((r) => r.rank > rank).sort((a, b) => a.rank - b.rank);
  if (smaller.length) return pick(smaller.filter((r) => r.rank === smaller[0].rank));
  return null;
}

function buildResult(game, { rewards, penalties, records }) {
  const players = game.players.map((p) => ({
    ...p,
    performance: calculatePerformance(p.correct, game.perPlayer, p.time, getLevel(p.level).target),
  }));

  if (game.mode === 'duo') {
    const [a, b] = players;
    const winner = a.performance.points === b.performance.points ? null
      : a.performance.points > b.performance.points ? 0 : 1;
    return { mode: 'duo', players, winner };
  }

  const [solo] = players;
  const perf = solo.performance;
  const goodRound = perf.rank <= 3;
  const { records: nextRecords, isNewRecord } = mergeRecord(records, solo.level, perf);
  return {
    mode: 'solo',
    level: solo.level,
    players,
    isNewRecord,
    records: nextRecords,
    reward: goodRound ? pickReward(rewards, perf.rank) : null,
    task: !goodRound && penalties.length ? pick(penalties) : null,
  };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'NAVIGATE':
      return {
        ...state,
        screen: action.screen,
        subjectId: action.subjectId ?? state.subjectId,
        game: action.screen === 'playing' || action.screen === 'subject-playing' ? state.game : null,
        result: ['subject-result', 'result'].includes(action.screen) ? state.result : null,
      };

    // ---- 四科静态题闯关 ----
    case 'START_SUBJECT':
      return {
        ...state,
        screen: 'subject-playing',
        subjectId: action.subjectId,
        result: null,
        game: {
          mode: 'subject',
          subjectId: action.subjectId,
          levelId: action.levelId,
          levelName: action.levelName,
          roundId: `${action.now}-${Math.random().toString(36).slice(2, 8)}`,
          questions: prepareQuestions(action.questions),
          index: 0,
          correct: 0,
          time: 0,
          feedback: null,
          questionStartedAt: action.now,
        },
      };

    case 'ANSWER_SUBJECT': {
      const { game } = state;
      if (!game || game.mode !== 'subject' || game.feedback || action.value === '') return state;
      const q = game.questions[game.index];
      const isCorrect = Number(action.value) === q.a;
      return {
        ...state,
        game: {
          ...game,
          correct: game.correct + (isCorrect ? 1 : 0),
          feedback: { isCorrect, value: Number(action.value), answer: q.a, tip: q.t },
        },
      };
    }

    case 'ADVANCE_SUBJECT': {
      const { game } = state;
      if (!game || game.mode !== 'subject' || !game.feedback) return state;
      const nextTime = game.time + Math.max(0, (action.now - game.questionStartedAt) / 1000);
      if (game.index + 1 >= game.questions.length) {
        return {
          ...state,
          screen: 'subject-result',
          game: null,
          result: buildSubjectResult({ ...game, time: nextTime }, action.now),
        };
      }
      return {
        ...state,
        game: {
          ...game,
          index: game.index + 1,
          time: nextTime,
          feedback: null,
          questionStartedAt: action.now,
        },
      };
    }

    case 'QUIT_SUBJECT':
      return { ...state, screen: 'subject-map', game: null, result: null };

    // ---- 原 Math4Kids 口算/双人模式（保留） ----
    case 'START': {
      const players = action.players.map((p) => ({ ...p, correct: 0, answered: 0, time: 0 }));
      return {
        ...state,
        screen: 'playing',
        result: null,
        game: {
          mode: action.mode,
          perPlayer: action.perPlayer,
          players,
          current: 0,
          question: generateQuestion(players[0].level),
          questionStartedAt: action.now,
          feedback: null,
        },
      };
    }

    case 'SUBMIT': {
      const { game } = state;
      if (!game || game.feedback || action.value === '') return state;
      const seconds = (action.now - game.questionStartedAt) / 1000;
      const isCorrect = Number(action.value) === game.question.answer;
      const players = game.players.map((p, i) => (i !== game.current ? p : {
        ...p,
        correct: p.correct + (isCorrect ? 1 : 0),
        answered: p.answered + 1,
        time: p.time + seconds,
      }));
      return {
        ...state,
        game: { ...game, players, feedback: { isCorrect, answer: game.question.answer, value: action.value } },
      };
    }

    case 'ADVANCE': {
      const { game } = state;
      if (!game?.feedback) return state;
      const done = game.players.every((p) => p.answered >= game.perPlayer);
      if (done) return { ...state, screen: 'result', game: null, result: buildResult(game, action) };
      if (game.mode === 'duo') {
        return { ...state, screen: 'handover', game: { ...game, current: (game.current + 1) % 2, feedback: null } };
      }
      return {
        ...state,
        game: {
          ...game,
          feedback: null,
          question: generateQuestion(game.players[0].level),
          questionStartedAt: action.now,
        },
      };
    }

    case 'HANDOVER_DONE': {
      const { game } = state;
      if (!game || state.screen !== 'handover') return state;
      return {
        ...state,
        screen: 'playing',
        game: { ...game, question: generateQuestion(game.players[game.current].level), questionStartedAt: action.now },
      };
    }

    case 'QUIT':
      return { ...state, screen: 'menu', game: null };

    default:
      return state;
  }
}
