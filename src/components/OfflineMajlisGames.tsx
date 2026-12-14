import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Compass,
  MessageSquareQuote,
  RotateCcw,
  ShieldAlert,
  Tag,
  Trophy,
  Volume2,
  VolumeX,
  WifiOff,
  XCircle,
} from 'lucide-react';
import type { Language } from '../types';
import {
  BAQALA_PRICE_CHECK_QUESTIONS,
  GUESS_LANDMARK_QUESTIONS,
  SPEAK_LIKE_LOCAL_QUESTIONS,
  WADI_SMART_SCENARIOS,
  type MajlisQuizQuestion,
} from '../data/majlisGamesData';
import { UI_COPY } from '../i18n/translations';
import {
  SAFAR_STATE_EVENT,
  getHeritageHuntPoints,
  getSafarExplorerScore,
  notifySafarStateChange,
  readMajlisGameScores,
  recordMajlisGameScore,
  type MajlisGameId,
  type MajlisGameScores,
} from '../utils/offlineStorage';
import { ImageWithFallback } from './ImageWithFallback';

interface OfflineMajlisGamesProps {
  lang: Language;
  isOffline: boolean;
}

type GameStage = 'MENU' | 'PLAYING' | 'SUMMARY';

const GAME_ORDER: MajlisGameId[] = ['wadi', 'dialect', 'landmark', 'baqala'];

export function OfflineMajlisGames({ lang, isOffline }: OfflineMajlisGamesProps) {
  const isAr = lang === 'ar';
  const t = UI_COPY[lang].home.games;

  const [stage, setStage] = useState<GameStage>('MENU');
  const [activeGame, setActiveGame] = useState<MajlisGameId>('wadi');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [scoresRecord, setScoresRecord] = useState<MajlisGameScores>(() =>
    readMajlisGameScores()
  );
  const [heritagePoints, setHeritagePoints] = useState<number>(() => getHeritageHuntPoints());

  useEffect(() => {
    const syncScores = () => {
      setScoresRecord(readMajlisGameScores());
      setHeritagePoints(getHeritageHuntPoints());
    };
    window.addEventListener(SAFAR_STATE_EVENT, syncScores);
    return () => window.removeEventListener(SAFAR_STATE_EVENT, syncScores);
  }, []);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = (freq: number, durationSec: number, type: OscillatorType = 'sine') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch {
      // Audio playback blocked or unavailable; ignore safely
    }
  };

  const getQuestionsForGame = (gameId: MajlisGameId): MajlisQuizQuestion[] => {
    switch (gameId) {
      case 'dialect':
        return SPEAK_LIKE_LOCAL_QUESTIONS;
      case 'landmark':
        return GUESS_LANDMARK_QUESTIONS;
      case 'baqala':
        return BAQALA_PRICE_CHECK_QUESTIONS;
      case 'wadi':
        return WADI_SMART_SCENARIOS;
    }
  };

  const getBestForGame = (gameId: MajlisGameId, record: MajlisGameScores): number => {
    switch (gameId) {
      case 'dialect':
        return record.dialectBest;
      case 'landmark':
        return record.landmarkBest;
      case 'baqala':
        return record.baqalaBest;
      case 'wadi':
        return record.wadiBest;
    }
  };

  const questions = getQuestionsForGame(activeGame);
  const currentQuestion = questions[questionIdx];
  const totalQuestions = questions.length;
  const explorerScore = getSafarExplorerScore(scoresRecord);
  const maxExplorerScore = 20 + Math.max(20, heritagePoints);

  const startGame = (gameId: MajlisGameId) => {
    setActiveGame(gameId);
    setQuestionIdx(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setStage('PLAYING');
    playTone(523.25, 0.08);
  };

  const handleChooseOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    const isCorrect = idx === currentQuestion.correctIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      playTone(659.25, 0.12);
    } else {
      setStreak(0);
      playTone(261.63, 0.14, 'triangle');
    }
  };

  const handleNext = () => {
    if (questionIdx + 1 < totalQuestions) {
      setQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }
    const updated = recordMajlisGameScore(activeGame, score);
    setScoresRecord(updated);
    notifySafarStateChange();
    setStage('SUMMARY');
    playTone(783.99, 0.18);
  };

  const letterLabels = isAr ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const bestForActive = getBestForGame(activeGame, scoresRecord);

  const nextGameId: MajlisGameId =
    GAME_ORDER[(GAME_ORDER.indexOf(activeGame) + 1) % GAME_ORDER.length];

  const getRankLabel = (finalScore: number): string => {
    if (finalScore === totalQuestions) {
      switch (activeGame) {
        case 'dialect':
          return t.ranks.dialectMaster;
        case 'landmark':
          return t.ranks.landmarkMaster;
        case 'baqala':
          return t.ranks.baqalaMaster;
        case 'wadi':
          return t.ranks.wadiMaster;
      }
    }
    if (finalScore >= 3) {
      switch (activeGame) {
        case 'dialect':
          return t.ranks.dialectGood;
        case 'landmark':
          return t.ranks.landmarkGood;
        case 'baqala':
          return t.ranks.baqalaGood;
        case 'wadi':
          return t.ranks.wadiGood;
      }
    }
    return t.ranks.practice;
  };

  const gameCards: Array<{
    id: MajlisGameId;
    copy: (typeof t.catalog)[MajlisGameId];
    best: number;
    icon: typeof MessageSquareQuote;
    tone: 'teal' | 'copper';
  }> = [
    {
      id: 'wadi',
      copy: t.catalog.wadi,
      best: scoresRecord.wadiBest,
      icon: ShieldAlert,
      tone: 'copper',
    },
    {
      id: 'dialect',
      copy: t.catalog.dialect,
      best: scoresRecord.dialectBest,
      icon: MessageSquareQuote,
      tone: 'teal',
    },
    {
      id: 'landmark',
      copy: t.catalog.landmark,
      best: scoresRecord.landmarkBest,
      icon: Camera,
      tone: 'copper',
    },
    {
      id: 'baqala',
      copy: t.catalog.baqala,
      best: scoresRecord.baqalaBest,
      icon: Tag,
      tone: 'teal',
    },
  ];

  return (
    <section
      aria-labelledby="majlis-games-heading"
      className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 lg:p-7 space-y-5 lg:space-y-6"
    >
      {/* Editorial Hub Header with Shared Safar Explorer Score */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 pb-4 lg:pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B4E20] dark:text-[#E4B887] font-medium">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{t.offlineReadyKicker}</span>
            {isOffline && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                  {t.offlineActiveNow}
                </span>
              </>
            )}
          </div>
          <h2
            id="majlis-games-heading"
            className="font-display-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6] tracking-tight"
          >
            {t.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* Shared Safar Explorer Score + Sound Control */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl border border-[#0E4D52]/20 dark:border-[#5DC2C9]/25 bg-[#FBF9F5] dark:bg-[#1B2326]">
            <Trophy className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
            <div className="leading-tight">
              <div className="text-[11px] font-medium text-[#5C554C] dark:text-[#BDB4A6]">
                {t.explorerScoreLabel}
              </div>
              <div className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                {explorerScore} / {maxExplorerScore}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? t.muteSound : t.enableSound}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:hover:bg-[#222C30] text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6] transition-colors whitespace-nowrap cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#5C554C] dark:text-[#BDB4A6]" />
            )}
            <span>{soundEnabled ? t.soundOn : t.soundOff}</span>
          </button>
        </div>
      </div>

      {/* Stage 1: Compact 2x2 Grid for Instant One-Tap Launch */}
      {stage === 'MENU' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gameCards.map((card) => {
            const Icon = card.icon;
            const isTeal = card.tone === 'teal';
            return (
              <div
                key={card.id}
                className="rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-medium ${
                        isTeal
                          ? 'text-[#0E4D52] dark:text-[#5DC2C9]'
                          : 'text-[#8B4E20] dark:text-[#E4B887]'
                      }`}
                    >
                      {card.copy.kicker}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#5C554C] dark:text-[#BDB4A6]">
                      {t.bestScoreLabel}: {card.best}/5
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isTeal
                          ? 'bg-[#0E4D52]/10 dark:bg-[#146B72]/30 text-[#0E4D52] dark:text-[#5DC2C9]'
                          : 'bg-[#B56E37]/15 dark:bg-[#B56E37]/25 text-[#8B4E20] dark:text-[#E4B887]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display-serif text-lg sm:text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6] leading-snug">
                        {card.copy.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                        {card.copy.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                  <span className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                    {card.copy.meta}
                  </span>
                  <button
                    type="button"
                    onClick={() => startGame(card.id)}
                    className={`w-full sm:w-auto min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isTeal
                        ? 'bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87]'
                        : 'bg-[#B56E37] hover:bg-[#9E5E2D] dark:bg-[#B56E37] dark:hover:bg-[#C77E45]'
                    }`}
                  >
                    <span>{card.copy.startBtn}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stage 2: Active Play View */}
      {stage === 'PLAYING' && currentQuestion && (
        <div className="space-y-5">
          {/* Unobtrusive Top HUD */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {t.catalog[activeGame].title}
              </span>
              <span aria-hidden="true" className="text-[#8E8477]">
                ·
              </span>
              <span className="font-mono tabular-nums text-[#5C554C] dark:text-[#BDB4A6]">
                {t.questionProgress
                  .replace('{current}', String(questionIdx + 1))
                  .replace('{total}', String(totalQuestions))}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 font-mono tabular-nums text-xs sm:text-sm">
                <span className="text-[#1D1B18] dark:text-[#F4EFE6] font-semibold">
                  {t.scoreLabel}: {score}/{totalQuestions}
                </span>
                {streak > 1 && (
                  <span className="text-[#B56E37] dark:text-[#E4B887] font-semibold">
                    {t.streakLabel}: {streak}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setStage('MENU')}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 text-xs font-medium text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6] whitespace-nowrap cursor-pointer"
              >
                {t.backToMenuBtn}
              </button>
            </div>
          </div>

          {/* Progress Track */}
          <div className="h-1.5 w-full rounded-full bg-[#EFE9DF] dark:bg-[#0D1112] overflow-hidden">
            <div
              className="h-full bg-[#0E4D52] dark:bg-[#5DC2C9] rounded-full transition-[width] duration-200"
              style={{
                width: `${((questionIdx + (selectedOption !== null ? 1 : 0)) / totalQuestions) * 100}%`,
              }}
            />
          </div>

          {/* Question Content (with optional Landmark / Product Visual Photo) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {currentQuestion.imageUrl && (
              <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#0D2326]">
                <div className="aspect-[4/3] w-full relative">
                  <ImageWithFallback
                    src={currentQuestion.imageUrl}
                    alt={
                      isAr
                        ? currentQuestion.imageAltAr || t.catalog[activeGame].title
                        : currentQuestion.imageAltEn || t.catalog[activeGame].title
                    }
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            )}

            <div className={`${currentQuestion.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
              <div className="text-xs font-medium text-[#8B4E20] dark:text-[#E4B887]">
                {isAr ? currentQuestion.tagAr : currentQuestion.tagEn}
              </div>

              {activeGame === 'baqala' && (
                <div className="text-[11px] font-medium text-[#5C554C] dark:text-[#BDB4A6]">
                  {t.baqalaPriceNote}
                </div>
              )}

              <h3 className="text-base sm:text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6] leading-relaxed">
                {isAr ? currentQuestion.promptAr : currentQuestion.promptEn}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(isAr ? currentQuestion.optionsAr : currentQuestion.optionsEn).map((opt, idx) => {
                  const answered = selectedOption !== null;
                  const isChosen = selectedOption === idx;
                  const isRight = idx === currentQuestion.correctIndex;

                  let btnStyle =
                    'bg-[#FBF9F5] border-[#1D1B18]/12 hover:border-[#0E4D52]/50 hover:bg-[#EFE9DF]/60 text-[#1D1B18] dark:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:hover:border-[#5DC2C9]/50 dark:hover:bg-[#222C30] dark:text-[#F4EFE6]';

                  if (answered) {
                    if (isRight) {
                      btnStyle =
                        'bg-emerald-50 border-emerald-500 text-emerald-950 dark:bg-emerald-950/50 dark:border-emerald-500/70 dark:text-emerald-100';
                    } else if (isChosen) {
                      btnStyle =
                        'bg-red-50 border-red-400 text-red-950 dark:bg-red-950/50 dark:border-red-500/70 dark:text-red-100';
                    } else {
                      btnStyle =
                        'bg-[#FBF9F5]/60 border-[#1D1B18]/8 text-[#8E8477] dark:bg-[#1B2326]/60 dark:border-[#F4EFE6]/8 dark:text-[#7D7569]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleChooseOption(idx)}
                      className={`min-h-[54px] w-full text-start p-3.5 sm:p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                        answered ? 'cursor-default' : 'cursor-pointer'
                      } ${btnStyle}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono tabular-nums text-xs font-bold mt-0.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0">
                          {letterLabels[idx]}
                        </span>
                        <span className="text-xs sm:text-sm font-medium leading-snug">{opt}</span>
                      </div>

                      {answered && isRight && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {answered && isChosen && !isRight && (
                        <XCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Instant Feedback & Insider Tip */}
          {selectedOption !== null && (
            <div className="rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold">
                  {selectedOption === currentQuestion.correctIndex ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      <span className="text-emerald-800 dark:text-emerald-300">
                        {t.correctFeedback}
                      </span>
                    </>
                  ) : (
                    <>
                      <Compass className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                      <span className="text-[#8B4E20] dark:text-[#E4B887]">
                        {t.incorrectFeedback}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#4A433B] dark:text-[#C5BCB0] leading-relaxed">
                  {isAr ? currentQuestion.explanationAr : currentQuestion.explanationEn}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {questionIdx + 1 < totalQuestions ? t.nextQuestionBtn : t.finishRoundBtn}
                </span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 3: Round Summary Screen */}
      {stage === 'SUMMARY' && (
        <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 p-5 sm:p-6 lg:p-8 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0E4D52]/10 dark:bg-[#146B72]/30 text-[#0E4D52] dark:text-[#5DC2C9] flex items-center justify-center">
            {score >= 4 ? <Trophy className="w-6 h-6" /> : <Award className="w-6 h-6" />}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#8B4E20] dark:text-[#E4B887]">
              {t.catalog[activeGame].title}
            </div>
            <h3 className="font-display-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
              {getRankLabel(score)}
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-4 sm:gap-8 py-3 border-y border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 text-xs sm:text-sm">
            <div>
              <div className="text-[#5C554C] dark:text-[#BDB4A6]">{t.finalScoreLabel}</div>
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#0E4D52] dark:text-[#5DC2C9] mt-0.5">
                {score} / {totalQuestions}
              </div>
            </div>
            <div>
              <div className="text-[#5C554C] dark:text-[#BDB4A6]">{t.bestStreakLabel}</div>
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#1D1B18] dark:text-[#F4EFE6] mt-0.5">
                {bestStreak}
              </div>
            </div>
            <div>
              <div className="text-[#5C554C] dark:text-[#BDB4A6]">{t.bestScoreLabel}</div>
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#B56E37] dark:text-[#E4B887] mt-0.5">
                {bestForActive} / {totalQuestions}
              </div>
            </div>
            <div>
              <div className="text-[#5C554C] dark:text-[#BDB4A6]">{t.explorerScoreLabel}</div>
              <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#0E4D52] dark:text-[#5DC2C9] mt-0.5">
                {explorerScore} / {maxExplorerScore}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => startGame(activeGame)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>{t.playAgainBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => startGame(nextGameId)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white hover:bg-[#EFE9DF] dark:bg-[#151C1E] dark:hover:bg-[#222C30] text-xs sm:text-sm font-medium text-[#1D1B18] dark:text-[#F4EFE6] transition-colors text-center sm:whitespace-nowrap cursor-pointer"
            >
              <span>
                {t.tryNextGameBtn}: {t.catalog[nextGameId].title}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStage('MENU')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6] whitespace-nowrap cursor-pointer"
            >
              {t.backToMenuBtn}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
