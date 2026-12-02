import { useEffect, useRef, useState } from 'react';
import { Volume2, HelpCircle, ArrowLeft, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { GodzillaCharacter } from './GodzillaCharacter';
import './SchoolAdventure.css';
import { createAdventure, readAdventureHistory } from '../data/schoolAdventure';
import { savePlayerDataToFirestore } from '../firebase';
import { recordStudyAttempt } from '../data/parentMonitor';
import {
  playCardTapSound,
  playDingDongSuccess,
  playErrorBuzzer,
  playVictoryFanfare,
} from '../utils/soundEffects';

const decorations = [
  { id: 'sakura', label: '벚꽃나무', icon: '🌸' },
  { id: 'house', label: '작은 집', icon: '🏡' },
  { id: 'tree', label: '초록 나무', icon: '🌳' },
];

interface Props {
  limit: number;
  userId: string;
  level: number;
  onBack: () => void;
  onComplete: (reviewWords: string[]) => boolean;
}

export function SchoolAdventure({ limit, userId, level, onBack, onComplete }: Props) {
  const historyKey = `godzilla_school_adventure_history_v1_${userId}`;
  const [stages] = useState(() => {
    let previous: string[] = [];
    try {
      previous = readAdventureHistory(localStorage.getItem(historyKey));
    } catch {}
    return createAdventure(limit, previous);
  });

  useEffect(() => {
    try {
      localStorage.setItem(historyKey, JSON.stringify(stages.map((m) => m.id)));
    } catch {}
  }, [historyKey, stages]);

  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState(false);
  const [motion, setMotion] = useState('');
  const [message, setMessage] = useState('');
  const [isWrongFeedback, setIsWrongFeedback] = useState(false);
  const [finished, setFinished] = useState(false);
  const [earned, setEarned] = useState(false);
  const [gift, setGift] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(false);

  const storageKey = `godzilla_school_village_v1_${userId}`;
  const [garden, setGarden] = useState<string[]>(() => {
    try {
      const p: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(p)
        ? p.filter((id): id is string => typeof id === 'string' && decorations.some((d) => d.id === id)).slice(0, 6)
        : [];
    } catch {
      return [];
    }
  });

  const review = useRef(new Set<string>());
  const locked = useRef(false);
  const done = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mission = stages[index];

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  function listen() {
    playCardTapSound();
    if (!('speechSynthesis' in window)) {
      setHint(true);
      setMessage('소리를 사용할 수 없어 글자 힌트를 열었어요.');
      return;
    }
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(mission.text);
    speech.lang = 'ja-JP';
    speech.rate = 0.85;
    speech.onerror = () => {
      setHint(true);
      setMessage('소리를 재생하지 못했어요. 글자를 보고 풀어도 좋아요.');
    };
    window.speechSynthesis.speak(speech);
  }

  function act(action: string) {
    if (locked.current) return;
    if (timer.current) clearTimeout(timer.current);

    if (action === mission.action) {
      locked.current = true;
      setSolved(true);
      setIsWrongFeedback(false);
      setMotion(mission.scene === 'delivery' ? 'tea' : action);
      setMessage('성공! 고질라가 멋지게 해냈어요!');
      playDingDongSuccess();
      recordStudyAttempt({ mode: 'language', isCorrect: true });
    } else {
      review.current.add(mission.word);
      setMotion('oops');
      setIsWrongFeedback(true);
      setMessage('앗, 고질라가 고개를 갸웃해요. 다시 듣거나 힌트를 확인해 볼까요?');
      playErrorBuzzer();
      const correctChoice = mission.choices.find((c) => c.id === mission.action);
      const pickedChoice = mission.choices.find((c) => c.id === action);
      recordStudyAttempt({
        mode: 'language',
        isCorrect: false,
        wrong: {
          id: `school-adv-${mission.id}`,
          type: 'word',
          question: `[학교 모험] ${mission.text} (${mission.word})`,
          correctAnswer: `${correctChoice?.label ?? ''} ${correctChoice?.icon ?? ''}`.trim(),
          selectedWrongAnswer: `${pickedChoice?.label ?? ''} ${pickedChoice?.icon ?? ''}`.trim(),
          stage: 0,
        },
      });
      timer.current = setTimeout(() => setMotion(''), 500);
    }
  }

  function next() {
    if (!solved || done.current) return;
    playCardTapSound();
    window.speechSynthesis?.cancel();
    if (index === stages.length - 1) {
      done.current = true;
      setEarned(onComplete([...review.current]));
      setFinished(true);
      playVictoryFanfare();
      return;
    }
    setIndex((i) => i + 1);
    setSolved(false);
    setHint(false);
    setMotion('');
    setMessage('');
    setIsWrongFeedback(false);
    locked.current = false;
  }

  function chooseGift(id: string) {
    if (gift) return;
    playDingDongSuccess();
    const updated = [...garden, id].slice(-6);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
      void savePlayerDataToFirestore({ schoolGarden: updated });
      setGarden(updated);
      setGift(id);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  const choices = mission?.choices || [];

  return (
    <section className="school-adventure mt-3" aria-label="고질라 학교 가는 길">
      {/* 상단 진행 바 & 돌아가기 */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-black">
            🎒 학교 가는 길 · {finished ? '도착!' : `${index + 1} / ${stages.length}`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            playCardTapSound();
            onBack();
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>탐험 홈</span>
        </button>
      </div>

      {/* 스텝 프로그레스 바 */}
      {!finished && stages.length > 0 && (
        <div className="flex gap-1.5 mb-2.5" aria-label={`${index}문제 완료`}>
          {stages.map((s, i) => (
            <div
              key={s.id}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i < index || (i === index && solved)
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'
                  : i === index
                  ? 'bg-cyan-400/80'
                  : 'bg-slate-700'
              }`}
            />
          ))}
        </div>
      )}

      {/* 나의 마을 배너 */}
      <div
        className="mb-3 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-emerald-950/90 to-teal-950/80 border border-emerald-500/35 flex items-center justify-between gap-2 shadow-inner"
        aria-label="내가 꾸민 마을"
      >
        <div className="flex items-center gap-1.5 flex-wrap text-xl sm:text-2xl">
          <span>🏡</span>
          {garden.length > 0 ? (
            garden.map((id, i) => <span key={i}>{decorations.find((d) => d.id === id)?.icon}</span>)
          ) : (
            <span className="text-xs text-emerald-300/70 font-semibold">모험을 완료해 마을을 꾸며 보세요!</span>
          )}
        </div>
        <span className="text-[11px] font-black text-emerald-300 shrink-0">나의 마을</span>
      </div>

      {finished ? (
        <div className="py-5 text-center rounded-2xl bg-slate-800/60 border border-emerald-500/40 p-5 shadow-xl">
          <div className="adventure-finish-character mb-2">
            <GodzillaCharacter level={level} isShooting={false} />
          </div>
          <h3 className="text-2xl font-black text-emerald-300">학교에 도착했어요! 🎉</h3>
          <p className="mt-2 text-sm text-slate-200">
            LV.{level} 고질라와 일본어로 {stages.length}개의 미션을 해결했어요.
          </p>
          <div className="mt-2 inline-block px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-black">
            {earned ? '✨ +20 EXP! 오늘의 학교 보상을 받았어요!' : '학교 탐험 완료! (경험치 보상은 하루 1회)'}
          </div>

          <h4 className="mt-5 font-black text-amber-300 text-sm">
            {gift ? '🌸 마을에 새 장식이 놓였어요!' : '🎁 마을에 놓을 선물을 하나 골라요!'}
          </h4>
          <div className="adventure-controls mt-3">
            {decorations.map((d) => (
              <button
                key={d.id}
                type="button"
                disabled={gift !== null}
                onClick={() => chooseGift(d.id)}
                aria-pressed={gift === d.id}
                className="cursor-pointer"
              >
                <span>{d.icon}</span>
                <small>{d.label}</small>
              </button>
            ))}
          </div>
          {storageError && (
            <p role="alert" className="text-rose-300 text-xs mt-2">
              장식을 저장하지 못했어요. 저장 공간을 확인하고 다시 골라 주세요.
            </p>
          )}
          <p className="text-xs text-slate-400 mt-3">최근에 고른 장식 6개가 내 마을에 남아요.</p>
          <button
            type="button"
            onClick={() => {
              playCardTapSound();
              onBack();
            }}
            className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-black text-white shadow-lg transition-all cursor-pointer"
          >
            오늘은 여기까지
          </button>
        </div>
      ) : mission ? (
        <>
          {/* 미션 제목 & 스토리 */}
          <div className="mb-2.5">
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{mission.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{mission.story}</p>
          </div>

          {/* 씬 무대 */}
          <div
            className={`adventure-scene scene-${mission.scene} shadow-xl`}
            role="img"
            aria-label={`${mission.title}. ${solved ? '미션 성공' : '고질라가 지시를 기다립니다'}`}
          >
            <div className="adventure-cloud">☁️</div>
            <div className="adventure-sun">☀️</div>
            <div className="adventure-hill" />
            <div className="adventure-road" />
            {mission.scene === 'north' && <div className="adventure-north">北 ↑</div>}
            {mission.scene === 'stop' && <div className="adventure-crossing" />}
            <div className="adventure-goal">{mission.goal}</div>
            <div className={`adventure-actor motion-${motion}`}>
              <div className="adventure-dino">
                <GodzillaCharacter level={level} isShooting={false} />
              </div>
              {motion === 'tea' && <span className="adventure-delivery">{mission.deliverIcon || '🎁'}</span>}
              {motion === 'stop' && <span className="adventure-stop">✋</span>}
            </div>
            {solved && <div className="adventure-stars">✨ ⭐ ✨</div>}
          </div>

          {/* 일본어 지시 카드 */}
          <div className="my-3 rounded-2xl bg-gradient-to-b from-slate-800/95 to-slate-900/95 border border-cyan-500/35 p-3.5 sm:p-4 text-center shadow-lg">
            <p lang="ja" className="text-xl sm:text-2xl font-black text-white tracking-wide leading-snug">
              {mission.text}
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={listen}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-black transition-all cursor-pointer active:scale-95"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>안내 듣기</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playCardTapSound();
                  setHint(true);
                  review.current.add(mission.word);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black transition-all cursor-pointer active:scale-95"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>힌트 보기</span>
              </button>
            </div>
            {hint && (
              <p className="mt-2.5 text-xs sm:text-sm font-bold text-amber-200 bg-amber-950/40 border border-amber-500/30 rounded-xl px-3 py-1.5 inline-block">
                💡 {mission.hint}
              </p>
            )}
          </div>

          {/* 3지선다 액션 버튼 */}
          <div className="adventure-controls">
            {choices.map((c) => {
              const isCorrectSolved = solved && c.id === mission.action;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => act(c.id)}
                  disabled={solved}
                  className={`cursor-pointer transition-all ${
                    isCorrectSolved
                      ? '!bg-gradient-to-b !from-emerald-600 !to-emerald-800 !border-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                      : ''
                  }`}
                >
                  <span lang="ja">{c.label}</span>
                  <small className="text-slate-200">{c.icon}</small>
                </button>
              );
            })}
          </div>

          {/* 피드백 배너 */}
          <div
            role="status"
            className={`mt-3 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-2 border ${
              solved
                ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200'
                : isWrongFeedback
                ? 'bg-rose-950/60 border-rose-400/40 text-rose-200'
                : 'bg-slate-800/70 border-slate-700 text-slate-300'
            }`}
          >
            {solved && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            <span>{message || '안내를 듣고 고질라에게 알맞은 행동을 골라 주세요!'}</span>
          </div>

          {solved && (
            <button
              type="button"
              onClick={next}
              className="mt-3 w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-base shadow-lg flex items-center justify-center gap-1.5 transition-all active:scale-[0.99] cursor-pointer"
            >
              <span>{index === stages.length - 1 ? '학교 도착 · 선물 고르기 🎁' : '다음 장소로 이동'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </>
      ) : (
        <p className="text-sm text-slate-300 py-4 text-center">
          걷기·달리기를 배운 자료 5번부터 모험을 시작할 수 있어요.
        </p>
      )}
    </section>
  );
}
