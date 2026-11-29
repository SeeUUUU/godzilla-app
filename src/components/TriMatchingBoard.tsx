import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { WordItem, Language, SelectedCards } from '../types';
import { useSpeech } from '../hooks/useSpeech';
import type { SpeechLang } from '../hooks/useSpeech';
import { playCardTapSound, playDingDongSuccess, playErrorBuzzer } from '../utils/soundEffects';
import { CheckCircle2, Volume2, Sparkles, Ear } from 'lucide-react';

interface TriMatchingBoardProps {
  words: WordItem[];
  clearedIds: (string | number)[];
  onMatchSuccess: (matched: WordItem | string | number) => void;
  onMatchFail: (failedIds?: (string | number)[]) => void;
  stageLabel?: string;
  stageRangeLabel?: string;
  hintWordId?: string | number | null;
  isScreenShaking?: boolean;
  showIconHint?: boolean;
}

import { createIndependentShuffledColumns } from '../utils/shuffleUtils';
import type { ShuffledCard } from '../utils/shuffleUtils';

export const TriMatchingBoard: React.FC<TriMatchingBoardProps> = ({
  words,
  clearedIds,
  onMatchSuccess,
  onMatchFail,
  stageLabel,
  stageRangeLabel,
  hintWordId,
  isScreenShaking = false,
  showIconHint = true,
}) => {
  const { speak } = useSpeech();

  // 안전장치: words prop으로 들어온 배열의 유효성을 검증 (undefined 방어)
  const displayWords = useMemo<WordItem[]>(() => {
    if (!Array.isArray(words) || words.length === 0) return [];
    return words.filter((w): w is WordItem => !!w && typeof w === 'object' && 'id' in w);
  }, [words]);

  // 셔플된 카드 열 상태 (State로 관리하여 단어 매칭/선택 시 카드 위치가 변하지 않도록 고정 유지)
  const [shuffledColumns, setShuffledColumns] = useState(() =>
    createIndependentShuffledColumns(displayWords)
  );

  const wordsSignature = useMemo(
    () => displayWords.map((w) => w.id).join('-'),
    [displayWords]
  );
  const prevWordsSigRef = React.useRef(wordsSignature);
  const hadClearedCardsRef = React.useRef(false);

  // 1) 단어 세트 자체가 달라지면 새로운 독립 셔플 생성
  React.useEffect(() => {
    if (prevWordsSigRef.current !== wordsSignature) {
      prevWordsSigRef.current = wordsSignature;
      setShuffledColumns(createIndependentShuffledColumns(displayWords));
      hadClearedCardsRef.current = false;
    }
  }, [wordsSignature, displayWords]);

  // 2) 이미 맞춘 카드가 있던 상태에서 clearedIds가 0으로 리셋된 경우 ([다시하기]/재도전) 새 셔플 갱신
  React.useEffect(() => {
    if (clearedIds.length > 0) {
      hadClearedCardsRef.current = true;
    } else if (hadClearedCardsRef.current) {
      hadClearedCardsRef.current = false;
      setShuffledColumns(createIndependentShuffledColumns(displayWords));
    }
  }, [clearedIds.length, displayWords]);

  const { ko: koList, en: enList, ja: jaList } = shuffledColumns;

  const [selected, setSelected] = useState<SelectedCards>({
    ko: null,
    en: null,
    ja: null,
  });

  const [isShaking, setIsShaking] = useState(false);
  const [isMatchingSuccess, setIsMatchingSuccess] = useState(false);
  const [isListeningMode, setIsListeningMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('godzilla_blind_listening_mode') === 'true';
    } catch {
      return false;
    }
  });
  const isLockedRef = useRef(false);
  const mismatchTimerRef = useRef<number | null>(null);
  const matchFallbackTimerRef = useRef<number | null>(null);
  const matchDelayTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (mismatchTimerRef.current !== null) window.clearTimeout(mismatchTimerRef.current);
    if (matchFallbackTimerRef.current !== null) window.clearTimeout(matchFallbackTimerRef.current);
    if (matchDelayTimerRef.current !== null) window.clearTimeout(matchDelayTimerRef.current);
  }, []);

  const handleCardClick = (card: ShuffledCard) => {
    if (clearedIds.includes(card.id) || isShaking || isMatchingSuccess || isLockedRef.current) return;

    playCardTapSound();

    const langMap: Record<Language, SpeechLang> = {
      ko: 'ko-KR',
      en: 'en-US',
      ja: 'ja-JP',
    };
    // 일본어는 한자 음독 오류(예: '雲' -> '운')를 방지하기 위해 후리가나/히라가나(subText)를 우선 전달
    const textToSpeak = card.lang === 'ja' && card.subText ? card.subText : card.text;
    const speechPromise = speak(textToSpeak, langMap[card.lang], undefined, card.subText);

    const currentSelectedId = selected[card.lang];
    const newSelectedId = currentSelectedId === card.id ? null : card.id;

    const newSelected: SelectedCards = {
      ...selected,
      [card.lang]: newSelectedId,
    };
    setSelected(newSelected);

    if (
      newSelected.ko !== null &&
      newSelected.en !== null &&
      newSelected.ja !== null
    ) {
      if (
        newSelected.ko === newSelected.en &&
        newSelected.en === newSelected.ja
      ) {
        isLockedRef.current = true;
        setIsMatchingSuccess(true);
        playDingDongSuccess();
        const matchedId = newSelected.ko;
        const matchedWord = displayWords.find((w) => String(w.id) === String(matchedId));

        let isCompleted = false;
        const complete = () => {
          if (isCompleted) return;
          isCompleted = true;
          if (matchFallbackTimerRef.current !== null) {
            window.clearTimeout(matchFallbackTimerRef.current);
            matchFallbackTimerRef.current = null;
          }
          if (matchDelayTimerRef.current !== null) {
            window.clearTimeout(matchDelayTimerRef.current);
            matchDelayTimerRef.current = null;
          }
          isLockedRef.current = false;
          setSelected({ ko: null, en: null, ja: null });
          setIsMatchingSuccess(false);
          onMatchSuccess(matchedWord || matchedId);
        };

        // 안전 폴백 타이머 (음성 합성 미지원/에러/지연 시 최대 2.8초 후 강제 완료)
        matchFallbackTimerRef.current = window.setTimeout(complete, 2800);

        // 마지막 단어(일본어 등) 발음 onend 이벤트 완료 대기
        speechPromise
          .then(() => {
            // 발음 종료 후 약 400ms(300~500ms 여유) 대기 후 정답 처리 및 모달 오픈
            matchDelayTimerRef.current = window.setTimeout(() => {
              complete();
            }, 400);
          })
          .catch(() => {
            complete();
          });
      } else {
        isLockedRef.current = true;
        setIsShaking(true);
        playErrorBuzzer();
        const failedIds = [newSelected.ko, newSelected.en, newSelected.ja].filter(
          (id): id is string | number => id !== null
        );
        onMatchFail(failedIds);
        mismatchTimerRef.current = window.setTimeout(() => {
          mismatchTimerRef.current = null;
          setSelected({ ko: null, en: null, ja: null });
          setIsShaking(false);
          isLockedRef.current = false;
        }, 550);
      }
    }
  };

  const columns: {
    lang: Language;
    title: string;
    sub: string;
    list: ShuffledCard[];
    borderColor: string;
    headerBg: string;
    headerTextColor: string;
    activeBorderColor: string;
    activeBgColor: string;
  }[] = [
    {
      lang: 'ko',
      title: '🇰🇷 한국어',
      sub: 'KR',
      list: koList,
      borderColor: '#f59e0b',
      headerBg: 'rgba(245, 158, 11, 0.15)',
      headerTextColor: '#fbbf24',
      activeBorderColor: '#f59e0b',
      activeBgColor: 'rgba(120, 53, 15, 0.85)',
    },
    {
      lang: 'en',
      title: '🇺🇸 English',
      sub: 'EN',
      list: enList,
      borderColor: '#06b6d4',
      headerBg: 'rgba(6, 182, 212, 0.15)',
      headerTextColor: '#22d3ee',
      activeBorderColor: '#06b6d4',
      activeBgColor: 'rgba(22, 78, 99, 0.85)',
    },
    {
      lang: 'ja',
      title: '🇯🇵 日本語',
      sub: 'JP',
      list: jaList,
      borderColor: '#10b981',
      headerBg: 'rgba(16, 185, 129, 0.15)',
      headerTextColor: '#34d399',
      activeBorderColor: '#10b981',
      activeBgColor: 'rgba(6, 78, 59, 0.85)',
    },
  ];

  return (
    <div
      className={`w-full flex-1 min-h-0 h-full flex flex-col px-1 sm:px-2 md:px-3 pb-16 ${
        isScreenShaking ? 'animate-screen-shake' : ''
      }`}
    >
      {/* 스테이지 라벨 바 (출제 범위 안내 및 소리 듣기 챌린지 모드 토글) */}
      <div className="flex items-center justify-between gap-1 sm:gap-2 pb-0.5 sm:pb-1 flex-shrink-0 px-0.5">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-hidden">
          {stageLabel && (
            <span
              className="text-[9px] sm:text-[10px] md:text-xs font-black px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/35 tracking-wider truncate"
            >
              ⚔️ {stageLabel}
            </span>
          )}
          {stageRangeLabel && (
            <span className="text-[8px] sm:text-[9px] md:text-xs font-bold text-slate-400 tracking-tight truncate hidden sm:inline">
              {stageRangeLabel}
            </span>
          )}
        </div>

        {/* L2 귀 기울여 듣기 (블라인드 리스닝 챌린지) 모드 원클릭 토글 버튼 */}
        <button
          type="button"
          onClick={() => {
            playCardTapSound();
            setIsListeningMode((prev) => {
              const next = !prev;
              try {
                localStorage.setItem('godzilla_blind_listening_mode', String(next));
              } catch {}
              return next;
            });
          }}
          title={
            isListeningMode
              ? '일반 보기 모드로 전환'
              : '영어·일본어 글자를 가리고 원어민 소리만 듣고 한국어와 매칭하는 블라인드 리스닝 모드'
          }
          className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] md:text-xs font-black flex items-center gap-1 border transition-all cursor-pointer active:scale-95 shadow-sm ${
            isListeningMode
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.5)] animate-pulse'
              : 'bg-slate-800/80 hover:bg-slate-700/80 text-purple-300 border-purple-500/40 hover:border-purple-400'
          }`}
        >
          <Ear className="w-3 h-3 text-purple-300" />
          <span>{isListeningMode ? '🎧 블라인드 리스닝 ON' : '👂 블라인드 리스닝'}</span>
        </button>
      </div>

      {/* 3열 그리드 또는 클리어/빈 상태 폴백 UI */}
      {displayWords.length === 0 ? (
        <div className="w-full flex-1 flex flex-col items-center justify-center p-6 text-center rounded-2xl bg-slate-900/90 border border-slate-700 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-3xl mb-3 shadow-inner animate-bounce">
            🎉✨
          </div>
          <h3 className="text-lg sm:text-xl font-black text-emerald-300 mb-1">
            모든 단어를 클리어했어요!
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-sm leading-relaxed mb-3">
            모든 약점 단어를 성공적으로 맞혔습니다. 다음 스테이지나 메인 배틀로 복귀합니다!
          </p>
          <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div
          className="w-full grid grid-cols-3 gap-1.5 sm:gap-2.5 md:gap-3 lg:gap-4 flex-1 min-h-0 h-full"
        >
          {columns.map(
            ({
              lang,
              title,
              sub,
              list,
              borderColor,
              headerBg,
              headerTextColor,
              activeBorderColor,
              activeBgColor,
            }) => (
              <div
                key={lang}
                className="rounded-xl sm:rounded-2xl bg-slate-900 border p-1 sm:p-1.5 md:p-2 flex flex-col h-full min-h-0 justify-between shadow-md overflow-hidden"
                style={{
                  backgroundColor: '#0f172a',
                  borderColor: `${borderColor}55`,
                  borderWidth: '1.5px',
                }}
              >
                {/* 1. 슬림 언어별 헤더 */}
                <div
                  className="flex items-center justify-between px-2 sm:px-2.5 md:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl mb-1.5 sm:mb-2 flex-none"
                  style={{
                    backgroundColor: headerBg,
                    border: `1px solid ${borderColor}66`,
                  }}
                >
                  <div className="flex items-center gap-1 min-w-0">
                    <span
                      className="font-black text-xs xs:text-sm sm:text-base truncate tracking-tight"
                      style={{ color: headerTextColor }}
                    >
                      <span className="hidden xs:inline">{title}</span>
                      <span className="inline xs:hidden">{sub}</span>
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black px-1.5 sm:px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/20 text-slate-200 flex-shrink-0"
                  >
                    <Sparkles className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-400 flex-shrink-0" />
                    <span>{clearedIds.length}/{displayWords.length}</span>
                  </div>
                </div>

                {/* 2. 낱말 카드 균등 분할 그리드 (단어 개수에 맞춤 동적 행 & 화면 잘림 방지) */}
                <div
                  className="flex-1 min-h-0 grid gap-1.5 sm:gap-2"
                  style={{ gridTemplateRows: `repeat(${displayWords.length || 6}, minmax(0, 1fr))` }}
                >
                  {list.map((card) => {
                    const isCleared = clearedIds.includes(card.id);
                    const isSelected = selected[lang] === card.id;

                    let borderStyle = '1px solid #334155';
                    let bgStyle = '#1e293b';
                    let colorStyle = '#ffffff';
                    let opacityStyle = 1;
                    let textDeco = 'none';

                    if (isCleared) {
                      bgStyle = '#0b1120';
                      borderStyle = '1px solid #1e293b';
                      colorStyle = '#64748b';
                      opacityStyle = 0.4;
                      textDeco = 'line-through';
                    } else if (isSelected) {
                      bgStyle = activeBgColor;
                      borderStyle = `2px solid ${activeBorderColor}`;
                      colorStyle = '#ffffff';
                    }

                    // 텍스트 길이 및 일본어 여부에 따른 반응형 최적 폰트 크기 계산
                    const textLen = (card.text || '').length;
                    const isVeryLongText = textLen >= 13;
                    const isLongText = textLen >= 9;
                    const isMediumText = textLen >= 7;

                    let mainTextSizeClass = 'text-sm sm:text-base md:text-lg lg:text-xl font-bold sm:font-black';
                    if (card.lang === 'ja') {
                      mainTextSizeClass = card.subText
                        ? 'text-xs sm:text-sm md:text-base font-bold sm:font-black'
                        : isLongText
                        ? 'text-[11px] sm:text-xs md:text-sm lg:text-base font-bold sm:font-black'
                        : 'text-xs sm:text-sm md:text-base lg:text-lg font-bold sm:font-black';
                    } else if (isVeryLongText) {
                      mainTextSizeClass = 'text-[11px] sm:text-xs md:text-sm lg:text-base font-bold sm:font-black';
                    } else if (isLongText) {
                      mainTextSizeClass = 'text-xs sm:text-sm md:text-base lg:text-lg font-bold sm:font-black';
                    } else if (isMediumText) {
                      mainTextSizeClass = 'text-xs sm:text-base md:text-lg font-bold sm:font-black';
                    }

                    const isHint = hintWordId !== undefined && hintWordId !== null && String(card.id) === String(hintWordId) && !isCleared;

                    return (
                      <button
                        key={`${card.lang}-${card.id}`}
                        type="button"
                        onClick={() => handleCardClick(card)}
                        disabled={isCleared}
                        className={`w-full h-full min-h-0 rounded-xl sm:rounded-2xl px-2 sm:px-2.5 md:px-3 py-1 sm:py-1.5 flex items-center justify-between transition-all duration-150 relative overflow-hidden group select-none ${
                          isCleared
                            ? 'cursor-default'
                            : 'cursor-pointer hover:brightness-110 active:scale-[0.98]'
                        } ${isSelected ? 'ring-2 ring-white/70 shadow-lg scale-[1.01]' : ''} ${
                          isHint && !isSelected ? 'ring-2 ring-amber-400 shadow-md shadow-amber-400/40 animate-pulse' : ''
                        }`}
                        style={{
                          backgroundColor: isHint && !isSelected && !isCleared ? '#1e293b' : bgStyle,
                          border: isHint && !isSelected && !isCleared ? '1.5px solid #f59e0b' : borderStyle,
                          color: colorStyle,
                          opacity: opacityStyle,
                        }}
                      >
                        {/* 큼직하고 시원시원한 단어 텍스트 (블라인드 리스닝 시 영어·일본어만 가리고 소리로 매칭) */}
                        <div className="flex flex-col min-w-0 flex-1 text-left justify-center pr-1 overflow-hidden">
                          {isListeningMode && card.lang !== 'ko' && !isCleared ? (
                            <div className="flex items-center gap-1.5 text-purple-300/90 py-0.5">
                              <span className="text-base sm:text-lg flex-shrink-0 animate-pulse">🎧</span>
                              <span className="text-xs sm:text-sm font-black tracking-wider text-purple-200 truncate">
                                {isSelected ? '🔊 선택됨 (???)' : '🔊 소리 듣고 찾기'}
                              </span>
                              {isHint && (
                                <span className="text-[8px] font-black text-amber-300 px-1 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 flex-shrink-0 animate-bounce">
                                  🦅힌트
                                </span>
                              )}
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-1.5 min-w-0">
                                {showIconHint && card.lang === 'ko' && card.emoji && (
                                  <span className="text-base sm:text-lg flex-shrink-0 select-none">
                                    {card.emoji}
                                  </span>
                                )}
                                <span
                                  className={`${mainTextSizeClass} leading-snug line-clamp-2 break-words tracking-tight`}
                                  style={{ textDecoration: textDeco }}
                                >
                                  {card.text}
                                </span>
                                {isHint && !isCleared && (
                                  <span className="text-[8px] font-black text-amber-300 px-1 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 flex-shrink-0 animate-bounce">
                                    🦅힌트
                                  </span>
                                )}
                              </div>
                              {card.subText && (
                                <span
                                  className="text-[11px] sm:text-xs md:text-sm font-bold text-emerald-300 leading-tight line-clamp-1 break-all mt-0.5"
                                  style={{ textDecoration: textDeco }}
                                >
                                  {card.subText}
                                </span>
                              )}
                            </>
                          )}
                        </div>

                        {/* 스피커 발음 청취 아이콘 (수직 중앙 정렬 및 아동 오터치 방지 여유 크기 확보) */}
                        <div className="ml-1 sm:ml-1.5 md:ml-2 flex-shrink-0 flex items-center justify-center">
                          {isCleared ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center">
                              <CheckCircle2 className="w-4 h-4 sm:w-4.5 sm:h-4.5 md:w-5 md:h-5 text-emerald-400" />
                            </div>
                          ) : (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isMatchingSuccess) return;
                                playCardTapSound();
                                const langMap: Record<Language, SpeechLang> = {
                                  ko: 'ko-KR',
                                  en: 'en-US',
                                  ja: 'ja-JP',
                                };
                                const textToSpeak = card.lang === 'ja' && card.subText ? card.subText : card.text;
                                speak(textToSpeak, langMap[card.lang], undefined, card.subText);
                              }}
                              className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px] rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer shadow-sm hover:scale-105 active:scale-90 ${
                                isSelected
                                  ? 'bg-cyan-400 text-slate-950 shadow-cyan-400/50'
                                  : 'bg-slate-950/75 text-slate-200 border border-slate-700/70 hover:bg-slate-800 hover:text-white'
                              }`}
                              title="발음 듣기"
                              aria-label={`${card.text} 발음 듣기`}
                            >
                              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-current transition-transform group-hover:scale-105" />
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};
