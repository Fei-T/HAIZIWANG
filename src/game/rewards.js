// 落魄公主爱烧烤 · 本地存档与奖励逻辑
// 规则：当天四科各首次通关 -> 4 片拼图 -> 拼成烧烤图 -> 家长 PIN 确认 -> 买烧烤
// 同时保留：当天闯过 2 关 -> 1 元零花钱（家长 PIN 确认）

import { readJSON, writeJSON, removeKey } from './storage.js';

export const SAVE_KEY = 'haiziwang_v1';
export const SUBJECT_IDS = ['chinese', 'math', 'english', 'encyclopedia'];

const clone = (value) => JSON.parse(JSON.stringify(value));

export function localDate(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function freshDay(date) {
  return {
    date,
    passedKeys: {},
    passedCount: 0,
    pieces: Object.fromEntries(SUBJECT_IDS.map((id) => [id, { got: false, from: null, ts: 0 }])),
    cashEligible: false,
    cashConfirmed: false,
    couponIssued: false,
  };
}

function freshPuzzle() {
  return {
    placed: Object.fromEntries(SUBJECT_IDS.map((id) => [id, false])),
    assembledAt: null,
    lastCouponId: null,
  };
}

export function freshSave() {
  return {
    version: 1,
    progress: { stars: {}, totalQ: 0, rightQ: 0, wrongBank: [] },
    daily: freshDay(localDate()),
    puzzle: freshPuzzle(),
    wallet: { cash: 0, bbq: 0 },
    coupons: [],
    confirmLog: [],
    history: {},
  };
}

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

function normalizeSave(raw) {
  const base = freshSave();
  if (!isObject(raw)) return base;
  const today = localDate();

  const progress = isObject(raw.progress) ? raw.progress : base.progress;
  const stars = isObject(progress.stars) ? progress.stars : {};
  const wrongBank = Array.isArray(progress.wrongBank) ? progress.wrongBank : [];

  const dailyRaw = isObject(raw.daily) ? raw.daily : {};
  const dailySameDay = dailyRaw.date === today;
  const daily = dailySameDay ? {
    date: today,
    passedKeys: isObject(dailyRaw.passedKeys) ? dailyRaw.passedKeys : {},
    passedCount: Number.isFinite(dailyRaw.passedCount) ? dailyRaw.passedCount : 0,
    pieces: Object.fromEntries(SUBJECT_IDS.map((id) => {
      const p = isObject(dailyRaw.pieces?.[id]) ? dailyRaw.pieces[id] : {};
      return [id, { got: Boolean(p.got), from: typeof p.from === 'string' ? p.from : null, ts: Number(p.ts) || 0 }];
    })),
    cashEligible: Boolean(dailyRaw.cashEligible),
    cashConfirmed: Boolean(dailyRaw.cashConfirmed),
    couponIssued: Boolean(dailyRaw.couponIssued),
  } : freshDay(today);

  const puzzleRaw = isObject(raw.puzzle) ? raw.puzzle : {};
  const puzzle = {
    placed: Object.fromEntries(SUBJECT_IDS.map((id) => [id, Boolean(puzzleRaw.placed?.[id])])),
    assembledAt: Number(puzzleRaw.assembledAt) || null,
    lastCouponId: typeof puzzleRaw.lastCouponId === 'string' ? puzzleRaw.lastCouponId : null,
  };

  const walletRaw = isObject(raw.wallet) ? raw.wallet : {};
  return {
    version: 1,
    progress: {
      stars,
      totalQ: Number(progress.totalQ) || 0,
      rightQ: Number(progress.rightQ) || 0,
      wrongBank,
    },
    daily,
    puzzle,
    wallet: {
      cash: Math.max(0, Number(walletRaw.cash) || 0),
      bbq: Math.max(0, Number(walletRaw.bbq) || 0),
    },
    coupons: Array.isArray(raw.coupons) ? raw.coupons.filter(isObject) : [],
    confirmLog: Array.isArray(raw.confirmLog) ? raw.confirmLog.filter(isObject) : [],
    history: isObject(raw.history) ? raw.history : {},
  };
}

export function loadSave() {
  return normalizeSave(readJSON(SAVE_KEY, null));
}

export function persistSave(save) {
  writeJSON(SAVE_KEY, save);
}

export function resetSave() {
  removeKey(SAVE_KEY);
  return freshSave();
}

/** 跨零点重置：启动、切回前台、答题结算时都要调用。返回新对象。 */
export function ensureDaily(save) {
  const next = clone(save);
  if (next.daily.date !== localDate()) {
    next.daily = freshDay(localDate());
    next.puzzle = freshPuzzle();
  }
  return next;
}

export function allPiecesCollected(save) {
  return SUBJECT_IDS.every((id) => save.daily.pieces[id].got);
}

/** 过关结算：更新关卡数、星级、拼图片和 1 元资格。返回 { save, newPiece, cashJustReady } */
export function onLevelPassed(save, { subjectId, levelId, stars, total = 0, right = 0, wrongBank = [] }) {
  let next = ensureDaily(save);
  next = clone(next);

  const day = next.daily;
  const today = day.date;
  const key = `${subjectId}:${levelId}`;

  const oldStars = Number(next.progress.stars[key]) || 0;
  if (stars > oldStars) next.progress.stars[key] = stars;
  next.progress.totalQ += total;
  next.progress.rightQ += right;
  if (wrongBank.length) {
    next.progress.wrongBank = [...next.progress.wrongBank, ...wrongBank].slice(-200);
  }

  const passedAlready = Boolean(day.passedKeys[key]);
  if (!passedAlready && stars >= 1) {
    day.passedKeys[key] = 1;
    day.passedCount += 1;
  }

  const piece = day.pieces[subjectId];
  const newPiece = Boolean(piece && !piece.got && stars >= 1);
  if (newPiece) {
    piece.got = true;
    piece.from = levelId;
    piece.ts = Date.now();
  }

  const cashJustReady = !day.cashEligible && day.passedCount >= 2;
  if (cashJustReady) day.cashEligible = true;

  if (!isObject(next.history[today])) next.history[today] = { passed: 0, cash: 0, bbq: 0 };
  next.history[today].passed = day.passedCount;

  return { save: next, newPiece, cashJustReady, allPieces: allPiecesCollected(next) };
}

/** 孩子把某一科碎片拖到正确位置后锁定。 */
export function markPiecePlaced(save, subjectId) {
  const next = clone(ensureDaily(save));
  if (!SUBJECT_IDS.includes(subjectId) || !next.daily.pieces[subjectId].got) return next;
  next.puzzle.placed[subjectId] = true;
  return next;
}

/** 拼图完成后生成当天唯一的一张烧烤券。返回新对象。 */
export function issueCoupon(save) {
  const next = clone(ensureDaily(save));
  if (next.daily.couponIssued || !allPiecesCollected(next) || next.puzzle.assembledAt) return next;

  const now = Date.now();
  const id = `BBQ-${next.daily.date.replace(/-/g, '')}-${String(next.coupons.length + 1).padStart(3, '0')}`;
  next.puzzle.assembledAt = now;
  next.puzzle.lastCouponId = id;
  next.daily.couponIssued = true;
  next.coupons.push({ id, date: next.daily.date, createdAt: now, status: 'pending', confirmedAt: null });
  return next;
}

/** 家长确认 1 元零花钱。 */
export function confirmCash(save) {
  const next = clone(ensureDaily(save));
  const day = next.daily;
  if (!day.cashEligible || day.cashConfirmed) return next;
  day.cashConfirmed = true;
  next.wallet.cash += 1;
  next.history[day.date].cash = 1;
  next.confirmLog.push({ id: `CF-${Date.now()}`, kind: 'cash', refId: null, amount: 1, at: Date.now() });
  return next;
}

/** 家长确认烧烤券。 */
export function confirmCoupon(save, couponId) {
  const next = clone(ensureDaily(save));
  const coupon = next.coupons.find((c) => c.id === couponId && c.status === 'pending');
  if (!coupon) return next;
  coupon.status = 'confirmed';
  coupon.confirmedAt = Date.now();
  next.wallet.bbq += 1;
  next.history[coupon.date].bbq = 1;
  next.confirmLog.push({ id: `CF-${Date.now()}`, kind: 'bbq', refId: couponId, amount: 1, at: Date.now() });
  return next;
}
