import { useEffect, useRef, useState } from 'react';
import { Volume2, HelpCircle, X, Compass, BookOpen, ArrowRight, Sparkles, Settings2, CheckCircle2 } from 'lucide-react';
import { createSchoolRound, emptySchoolProgress, parseSchoolProgress, SCHOOL_WORDS } from '../data/schoolMission';
import type { SchoolProgress, SchoolQuestion } from '../data/schoolMission';
import { SchoolAdventure } from './SchoolAdventure';
import { recordStudyAttempt } from '../data/parentMonitor';
import { savePlayerDataToFirestore } from '../firebase';
import {
  playCardTapSound,
  playDingDongSuccess,
  playErrorBuzzer,
  playVictoryFanfare,
} from '../utils/soundEffects';

interface Props {
  userId: string;
  level: number;
  onClose: () => void;
  onReward: (exp: number) => void;
}

export function SchoolMission({ userId, level, onClose, onReward }: Props) {
  const storageKey = `godzilla_school_v1_${userId}`;
  const [progress, setProgress] = useState(() => {
    try {
      return parseSchoolProgress(localStorage.getItem(storageKey));
    } catch {
      return emptySchoolProgress();
    }
  });
  const [round, setRound] = useState<SchoolQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [notice, setNotice] = useState('');
  const [reward, setReward] = useState(false);
  const [adventure, setAdventure] = useState(false);
  const [showParentRange, setShowParentRange] = useState(false);

  const dialog = useRef<HTMLDivElement>(null);
  const answerLock = useRef(false);
  const completionLock = useRef(false);
  const question = round[index];
  const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const root = dialog.current;
    root?.focus();
    const keydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const buttons = Array.from(
          root?.querySelectorAll<HTMLElement>('button:not(:disabled), select, [tabindex="0"]') || []
        );
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === root)) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    root?.addEventListener('keydown', keydown);
    return () => {
      root?.removeEventListener('keydown', keydown);
      window.speechSynthesis?.cancel();
      previous?.focus();
    };
  }, [onClose]);

  function save(next: SchoolProgress) {
    setProgress(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      void savePlayerDataToFirestore({ schoolProgress: next });
      return true;
    } catch {
      setNotice('기록을 저장하지 못했어요. 이 브라우저의 저장 설정을 확인해 주세요.');
      return false;
    }
  }

  function start() {
    playCardTapSound();
    setRound(createSchoolRound(progress.limit, progress.wrongIds));
    setIndex(0);
    setSelected(null);
    setHint(false);
    setScore(0);
    setFinished(false);
    setReward(false);
    answerLock.current = false;
    completionLock.current = false;
  }

  function speak() {
    playCardTapSound();
    if (!speechAvailable) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(question.word.kana);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.85;
    utterance.onerror = () => setNotice('소리를 재생하지 못했어요. 글자로 풀기를 눌러 주세요.');
    window.speechSynthesis.speak(utterance);
  }

  function answer(value: string) {
    if (answerLock.current) return;
    answerLock.current = true;
    setSelected(value);
    const isCorrect = value === question.answer;
    const mastered = isCorrect && !hint;
    if (isCorrect) {
      playDingDongSuccess();
    } else {
      playErrorBuzzer();
    }
    // 학부모 관리자 대시보드(오답 노트 & 일자별 기록)에 자동 로깅
    recordStudyAttempt({
      mode: 'language',
      isCorrect,
      wrong: isCorrect
        ? undefined
        : {
            id: `school-${question.word.id}`,
            type: 'word',
            question: `[학교 탐험] ${question.word.text} (${
              question.kind === 'reading' ? '읽기' : question.kind === 'meaning' ? '뜻' : '듣기'
            })`,
            correctAnswer: question.answer,
            selectedWrongAnswer: value,
            stage: 0,
          },
    });
    if (mastered) setScore((s) => s + 1);
    const wrong = new Set(progress.wrongIds);
    if (mastered) wrong.delete(question.word.id);
    else wrong.add(question.word.id);
    save({ ...progress, wrongIds: [...wrong] });
  }

  function next() {
    playCardTapSound();
    window.speechSynthesis?.cancel();
    if (index < round.length - 1) {
      setIndex((i) => i + 1);
      setSelected(null);
      setHint(false);
      answerLock.current = false;
      return;
    }
    if (completionLock.current) return;
    completionLock.current = true;
    complete();
    setFinished(true);
    playVictoryFanfare();
  }

  function complete(reviewWords: string[] = []) {
    const date = new Date().toLocaleDateString('sv-SE');
    let storedDate = progress.rewardDate;
    try {
      storedDate = parseSchoolProgress(localStorage.getItem(storageKey)).rewardDate;
    } catch {}
    const earned = storedDate !== date;
    const wrongIds = [
      ...new Set([...progress.wrongIds, ...SCHOOL_WORDS.filter((w) => reviewWords.includes(w.text)).map((w) => w.id)]),
    ];
    const saved = save({ ...progress, wrongIds, completed: progress.completed + 1, rewardDate: date });
    if (earned && saved) {
      onReward(20);
      setReward(true);
    }
    return earned && saved;
  }

  const wrongCount = progress.wrongIds.filter((id) =>
    SCHOOL_WORDS.some((w) => w.id === id && w.page <= progress.limit)
  ).length;

  const kindBadge =
    question?.kind === 'reading'
      ? { label: '📖 읽기 퀴즈', color: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' }
      : question?.kind === 'meaning'
      ? { label: '💡 뜻 맞추기', color: 'bg-amber-500/20 border-amber-400/50 text-amber-200' }
      : { label: '🎧 듣고 찾기', color: 'bg-purple-500/20 border-purple-400/50 text-purple-200' };

  return (
    <div className="school-overlay fixed inset-0 z-[10000] bg-slate-950/95 backdrop-blur-md overflow-y-auto p-3 sm:p-6">
      <div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="school-title"
        className="school-panel mx-auto max-w-2xl rounded-3xl border border-emerald-500/40 bg-gradient-to-b from-slate-900 to-slate-950 p-4 sm:p-6 text-white shadow-[0_0_50px_rgba(16,185,129,0.18)]"
      >
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-lg shrink-0">
              🦖
            </div>
            <div className="min-w-0">
              <h2 id="school-title" className="text-lg sm:text-xl font-black text-emerald-200 truncate">
                고질라 학교 탐험
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                배운 일본어로 모험하고 마을을 키워요 · 시간제한 없음
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playCardTapSound();
              onClose();
            }}
            aria-label="학교 탐험 닫기"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {notice && (
          <p role="status" className="my-3 px-3 py-2 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-200 text-xs font-bold">
            {notice}
          </p>
        )}

        {adventure ? (
          <SchoolAdventure
            limit={progress.limit}
            userId={userId}
            level={level}
            onBack={() => setAdventure(false)}
            onComplete={complete}
          />
        ) : !round.length ? (
          /* 1. 탐험 허브 (메인 화면) */
          <div className="mt-4 flex flex-col gap-3.5">
            {/* 히어로 카드 */}
            <div className="rounded-2xl bg-gradient-to-br from-emerald-950/90 via-teal-950/80 to-slate-900 border border-emerald-500/40 p-5 text-center shadow-lg">
              <div className="text-4xl sm:text-5xl mb-2" aria-hidden="true">
                🏡 🌸 🦖 🌳
              </div>
              <p className="font-black text-lg text-white">오늘도 다섯 번의 즐거운 탐험!</p>
              <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
                  🏆 탐험 완료 {progress.completed}회
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black">
                  🔁 복습할 단어 {wrongCount}개
                </span>
                <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-black">
                  ✨ 하루 첫 완료 +20 EXP
                </span>
              </div>
            </div>

            {/* 메인 플레이 버튼 2종 */}
            <button
              type="button"
              disabled={progress.limit < 5}
              onClick={() => {
                playCardTapSound();
                setAdventure(true);
              }}
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 border border-emerald-300/60 p-4 text-left shadow-lg transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Compass className="w-6 h-6 text-emerald-100" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-base sm:text-lg text-white">🎒 고질라 학교 가는 길 · 모험 시작</div>
                  <div className="text-xs text-emerald-100/90 mt-0.5">
                    일본어 안내를 듣고 고질라와 움직이며 마을 선물을 모아요!
                  </div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-emerald-100 shrink-0" />
            </button>

            <button
              type="button"
              onClick={start}
              className="w-full rounded-2xl bg-gradient-to-r from-slate-800 to-slate-800/90 hover:from-slate-700 hover:to-slate-700/90 border border-cyan-500/40 p-4 text-left shadow-md transition-all active:scale-[0.99] cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-cyan-300" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-base sm:text-lg text-cyan-200">📚 5문제 집중 단어 복습</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    최근 배운 한자와 헷갈린 단어를 읽기·뜻·듣기로 빠르게 복습해요!
                  </div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-cyan-300 shrink-0" />
            </button>

            {/* 부모 설정 (접이식) */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
              <button
                type="button"
                onClick={() => setShowParentRange((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>학부모 출제 범위 설정 (현재: 자료 {progress.limit}번까지)</span>
                </span>
                <span>{showParentRange ? '▲ 접기' : '▼ 변경'}</span>
              </button>
              {showParentRange && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-800">
                  <select
                    id="school-limit"
                    aria-label="학습 완료 자료 범위"
                    className="w-full rounded-xl bg-slate-800 border border-slate-600 p-2.5 text-sm text-white font-bold"
                    value={progress.limit}
                    onChange={(e) => save({ ...progress, limit: Number(e.target.value) })}
                  >
                    {Array.from({ length: 24 }, (_, i) => i + 4).map((p) => (
                      <option key={p} value={p}>
                        자료 {String(p).padStart(3, '0')}번까지 출제
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        ) : finished ? (
          /* 2. 5문제 복습 완료 화면 */
          <div className="py-6 text-center">
            <div className="text-5xl mb-3" aria-hidden="true">
              🏡 🌸 🌳 🦖 🎉
            </div>
            <h3 className="text-2xl font-black text-emerald-300">오늘의 마을 탐험 완료!</h3>
            <p className="mt-2 text-base font-bold text-white">
              혼자 맞힌 문제 <span className="text-amber-300">{score}</span> / {round.length}
            </p>
            <div className="mt-2 inline-block px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
              {reward ? '✨ 고질라에게 +20 EXP를 선물했어요!' : '오늘의 완료 보상은 이미 받았어요.'}
            </div>
            <p className="mt-3 text-xs text-slate-400">
              힌트를 썼거나 헷갈린 단어는 다음 탐험에서 다시 만나요.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playCardTapSound();
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-sm cursor-pointer"
              >
                오늘은 여기까지
              </button>
              <button
                type="button"
                onClick={start}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-black text-sm text-white shadow-lg cursor-pointer"
              >
                한 번 더 복습하기
              </button>
            </div>
          </div>
        ) : (
          question && (
            /* 3. 5문제 집중 단어 복습 퀴즈 화면 */
            <div className="school-quiz mt-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
                    미션 {index + 1} / {round.length}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full border text-xs font-black ${kindBadge.color}`}>
                    {kindBadge.label}
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-400">자료 {question.word.page}번</span>
              </div>

              {/* 프로그레스 바 */}
              <div className="mb-3 flex gap-1.5" aria-label={`${index}문제 완료`}>
                {round.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      i < index || (i === index && selected !== null)
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                        : i === index
                        ? 'bg-cyan-400'
                        : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              {/* 자라는 마을 미니 배너 */}
              <div
                className="rounded-xl bg-emerald-950/70 border border-emerald-500/30 py-2 px-3 text-center text-2xl mb-3"
                aria-label="문제를 풀 때마다 자라는 마을"
              >
                🦖 {['🌱', '🌸', '🌳', '🏡', '🌈'].slice(0, index + (selected !== null ? 1 : 0)).join(' ')}
              </div>

              {/* 문제 카드 */}
              <div className="rounded-2xl bg-gradient-to-b from-slate-800/95 to-slate-900/95 border border-cyan-500/35 p-5 text-center shadow-lg mb-3.5">
                <p className="mb-3 text-xs sm:text-sm font-bold text-slate-300 flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {question.kind === 'reading'
                      ? '이 한자는 어떻게 읽을까요?'
                      : question.kind === 'meaning'
                      ? '이 단어는 무슨 뜻일까요?'
                      : '원어민 소리를 듣고 알맞은 단어를 찾아 주세요!'}
                  </span>
                </p>

                {question.kind === 'listening' ? (
                  <div className="flex flex-col items-center gap-2.5">
                    <button
                      type="button"
                      disabled={!speechAvailable}
                      onClick={speak}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black text-base shadow-lg active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span>일본어 듣기</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playCardTapSound();
                        setHint(true);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>소리 대신 글자로 풀기</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <p lang="ja" className="text-4xl sm:text-5xl font-black text-white leading-snug tracking-wide">
                      {question.word.text}
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      {question.kind === 'meaning' && speechAvailable && (
                        <button
                          type="button"
                          onClick={speak}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-bold cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>발음 듣기</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          playCardTapSound();
                          setHint(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>힌트 보기</span>
                      </button>
                    </div>
                  </>
                )}

                {hint && (
                  <p className="mt-3 text-xs sm:text-sm font-bold text-amber-200 bg-amber-950/40 border border-amber-500/30 rounded-xl px-3 py-1.5 inline-block">
                    💡 <span lang="ja">{question.word.kana}</span> · {question.word.meaning}
                  </p>
                )}
              </div>

              {/* 4지선다 보기 */}
              <div className="school-choices grid grid-cols-2 gap-2.5">
                {question.choices.map((choice) => {
                  const isCorrectChoice = selected !== null && choice === question.answer;
                  const isWrongSelected = selected === choice && choice !== question.answer;
                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={selected !== null}
                      onClick={() => answer(choice)}
                      lang={question.kind === 'meaning' ? 'ko' : 'ja'}
                      className={`rounded-2xl border-2 px-3 py-3.5 font-black text-lg sm:text-xl transition-all shadow-md cursor-pointer ${
                        isCorrectChoice
                          ? 'bg-gradient-to-b from-emerald-600 to-emerald-800 border-emerald-300 text-white shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                          : isWrongSelected
                          ? 'bg-rose-950/80 border-rose-400 text-rose-200'
                          : selected !== null
                          ? 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-60'
                          : 'bg-gradient-to-b from-slate-800 to-slate-900 hover:from-cyan-950/60 hover:to-slate-800 border-slate-600 hover:border-cyan-400 text-white active:scale-95'
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>

              {/* 정답/오답 피드백 */}
              {selected !== null && (
                <div
                  role="status"
                  className={`mt-3.5 rounded-2xl p-4 border ${
                    selected === question.answer
                      ? 'bg-emerald-950/70 border-emerald-400/50'
                      : 'bg-amber-950/60 border-amber-400/50'
                  }`}
                >
                  <p className="font-black text-sm flex items-center gap-1.5 text-white">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        selected === question.answer ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    />
                    <span>
                      {selected === question.answer
                        ? '잘했어요! 마을에 새싹이 났어요!'
                        : '괜찮아요. 함께 익혀 봐요!'}
                    </span>
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-slate-200">
                    <span lang="ja">
                      {question.word.text} → {question.word.kana}
                    </span>{' '}
                    · {question.word.meaning}
                  </p>
                  <button
                    type="button"
                    onClick={next}
                    className="mt-3 w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-black text-white shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{index === round.length - 1 ? '탐험 마치기' : '다음 미션'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
