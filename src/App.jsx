import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { useI18n } from './i18n/index.jsx';
import { gameReducer, initialState } from './game/reducer.js';
import { Background } from './components/ui.jsx';
import MenuScreen from './screens/MenuScreen.jsx';
import SubjectMapScreen from './screens/SubjectMapScreen.jsx';
import SubjectPlayingScreen from './screens/SubjectPlayingScreen.jsx';
import SubjectResultScreen from './screens/SubjectResultScreen.jsx';
import PuzzleScreen from './screens/PuzzleScreen.jsx';
import RewardScreen from './screens/RewardScreen.jsx';
import SettingsScreen from './screens/SettingsScreen.jsx';
import ParentGateScreen from './screens/ParentGateScreen.jsx';
import { getSubject, findLevel } from './game/subjects.js';
import { hasPin } from './game/parentLock.js';
import {
  loadSave, persistSave, ensureDaily, resetSave, onLevelPassed,
  markPiecePlaced, issueCoupon, confirmCash, confirmCoupon,
} from './game/rewards.js';

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [save, setSave] = useState(loadSave);
  const [lastNewPiece, setLastNewPiece] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [gateMode, setGateMode] = useState('unlock');
  const [pinNotice, setPinNotice] = useState(false);

  const saveRef = useRef(save);
  saveRef.current = save;
  const gateActionRef = useRef(null);
  const appliedRoundRef = useRef(null);
  const lastSubjectRef = useRef({ subjectId: 'chinese', levelId: 'l01' });
  const screenRef = useRef(state.screen);
  screenRef.current = state.screen;
  const legacyRef = useRef({ rewards: [], penalties: [], records: {} });

  // 跨零点自动重置今日拼片和闯关计数
  useEffect(() => {
    setSave((prev) => ensureDaily(prev));
    const onVisible = () => { if (!document.hidden) setSave((prev) => ensureDaily(prev)); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => { persistSave(save); }, [save]);

  // PWA 安装提示
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  // 答完一题后延迟进入下一题 / 结算
  useEffect(() => {
    const game = state.game;
    if (!game?.feedback) return undefined;
    const isSubject = game.mode === 'subject';
    const delay = isSubject
      ? (game.feedback.isCorrect ? 800 : 1700)
      : (game.feedback.isCorrect ? 900 : 2000);
    const id = setTimeout(() => {
      if (isSubject) dispatch({ type: 'ADVANCE_SUBJECT', now: Date.now() });
      else dispatch({ type: 'ADVANCE', now: Date.now(), ...legacyRef.current });
    }, delay);
    return () => clearTimeout(id);
  }, [state.game?.feedback]);

  // 结算后发拼片、记过关数、判断 1 元资格
  useEffect(() => {
    const result = state.result;
    if (result?.mode !== 'subject' || !result.roundId || appliedRoundRef.current === result.roundId) return;
    appliedRoundRef.current = result.roundId;
    const outcome = onLevelPassed(saveRef.current, {
      subjectId: result.subjectId,
      levelId: result.levelId,
      stars: result.stars,
      total: result.total,
      right: result.correct,
    });
    saveRef.current = outcome.save;
    setSave(outcome.save);
    setLastNewPiece(outcome.newPiece);
  }, [state.result]);

  // 安卓返回键
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    const listener = NativeApp.addListener('backButton', () => {
      if (screenRef.current === 'menu') NativeApp.exitApp();
      else if (screenRef.current === 'subject-playing') dispatch({ type: 'QUIT_SUBJECT' });
      else dispatch({ type: 'NAVIGATE', screen: 'menu' });
    });
    return () => { listener.then((l) => l.remove()); };
  }, []);

  const go = useCallback((screen, subjectId) => dispatch({ type: 'NAVIGATE', screen, subjectId }), []);

  const startSubject = useCallback((subjectId, levelId) => {
    const subject = getSubject(subjectId);
    const level = findLevel(subjectId, levelId);
    lastSubjectRef.current = { subjectId, levelId };
    setLastNewPiece(false);
    dispatch({
      type: 'START_SUBJECT',
      subjectId,
      levelId,
      levelName: level.name,
      questions: level.questions,
      now: Date.now(),
    });
  }, []);

  const openParentGate = useCallback((action, couponId) => {
    gateActionRef.current = { action, couponId };
    setPinNotice(false);
    setGateMode(hasPin() ? 'unlock' : 'setup');
    dispatch({ type: 'NAVIGATE', screen: 'parent-gate' });
  }, []);

  const handleGateSuccess = useCallback(() => {
    const action = gateActionRef.current;
    gateActionRef.current = null;
    if (action?.action === 'cash') setSave((prev) => confirmCash(prev));
    else if (action?.action === 'coupon') setSave((prev) => confirmCoupon(prev, action.couponId));
    else if (action?.action === 'settings') setPinNotice(true);
    dispatch({ type: 'NAVIGATE', screen: action?.action === 'settings' ? 'settings' : 'reward' });
  }, []);

  const handleGateBack = useCallback(() => {
    const action = gateActionRef.current;
    gateActionRef.current = null;
    dispatch({ type: 'NAVIGATE', screen: action?.action === 'settings' ? 'menu' : 'reward' });
  }, []);

  const handleReset = useCallback(() => {
    const fresh = resetSave();
    saveRef.current = fresh;
    setSave(fresh);
    setPinNotice(true);
  }, []);

  const renderScreen = () => {
    switch (state.screen) {
      case 'subject-map':
        return (
          <SubjectMapScreen
            subject={getSubject(state.subjectId)}
            records={save.progress.stars}
            onBack={() => go('menu')}
            onStart={startSubject}
          />
        );
      case 'subject-playing':
        return (
          <SubjectPlayingScreen
            game={state.game}
            onSubmit={(value) => dispatch({ type: 'ANSWER_SUBJECT', value })}
            onQuit={() => dispatch({ type: 'QUIT_SUBJECT' })}
          />
        );
      case 'subject-result':
        return (
          <SubjectResultScreen
            result={state.result}
            newPiece={lastNewPiece}
            onAgain={() => startSubject(lastSubjectRef.current.subjectId, lastSubjectRef.current.levelId)}
            onMap={() => go('subject-map', state.result.subjectId)}
            onPuzzle={() => go('puzzle')}
          />
        );
      case 'puzzle':
        return (
          <PuzzleScreen
            save={save}
            onBack={() => go('menu')}
            onPlaced={(subjectId) => setSave((prev) => markPiecePlaced(prev, subjectId))}
            onAssembled={() => setSave((prev) => issueCoupon(prev))}
            onToRewards={() => go('reward')}
          />
        );
      case 'reward':
        return (
          <RewardScreen
            save={save}
            onBack={() => go('menu')}
            onPuzzle={() => go('puzzle')}
            onConfirmCash={() => openParentGate('cash')}
            onConfirmCoupon={(couponId) => openParentGate('coupon', couponId)}
          />
        );
      case 'parent-gate':
        return (
          <ParentGateScreen
            key={gateMode}
            mode={gateMode === 'unlock' ? 'unlock' : 'setup'}
            onBack={handleGateBack}
            onSuccess={handleGateSuccess}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            pinNotice={pinNotice}
            onChangePin={() => openParentGate('settings')}
            onReset={handleReset}
            onBack={() => go('menu')}
          />
        );
      default:
        return (
          <MenuScreen
            save={save}
            records={save.progress.stars}
            onSubject={(subjectId) => go('subject-map', subjectId)}
            onPuzzle={() => go('puzzle')}
            onReward={() => go('reward')}
            onSettings={() => openParentGate('settings')}
            onInstall={installPrompt ? async () => {
              installPrompt.prompt();
              await installPrompt.userChoice;
              setInstallPrompt(null);
            } : null}
          />
        );
    }
  };

  const tall = ['subject-playing', 'subject-result', 'puzzle', 'reward', 'parent-gate', 'settings'].includes(state.screen);

  return (
    <div className="relative h-full">
      <Background />
      <div className="safe-area-padding relative flex h-full items-stretch justify-center sm:items-center">
        <main
          className={`flex w-full max-w-md flex-col rounded-[2rem] bg-white p-5 shadow-2xl shadow-orange-900/20 ${
            tall ? 'h-full overflow-y-auto sm:h-[min(100%,52rem)]' : 'max-h-full overflow-y-auto overscroll-contain'
          }`}
        >
          {renderScreen()}
        </main>
      </div>
    </div>
  );
}
