import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Radio,
  Mic,
  Moon,
  Sun,
  Timer,
  Volume2,
  Repeat,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import type { WordItem } from '../types';
import { getGodzillaEvolution } from '../types';
import { GodzillaCharacter } from './GodzillaCharacter';
import { getSpokenText, type SpeechLang } from '../hooks/useSpeech';
import { normalizeText } from '../hooks/useVoiceRecognition';
import { buildMiniComboSentences, firstMeaning } from '../utils/miniComboSentences';
import { playDingDongSuccess, playWalkieBeepSound, playCardTapSound } from '../utils/soundEffects';

export interface AudioRadioModalProps {
  isOpen: boolean;
  onClose: () => void;
  words: WordItem[];
  wrongWords?: WordItem[];
  level?: number;
  onWordCompleted?: (params: {
    isQuizCorrect: boolean;
    expEarned: number;
    sessionCompletedCount: number;
  }) => void;
}

type AudioMode = 'radio' | 'walkie';
type PlaylistOrder = 'sequential' | 'shuffle' | 'wrong';
type SpeechSpeed = 'slow' | 'normal';
type QuizTarget = 'mix' | 'en' | 'ja' | 'ko';

const STORAGE_KEY_RADIO_INDEX = 'godzilla_audio_radio_index_v1';
const STORAGE_KEY_RADIO_PREFS = 'godzilla_audio_radio_prefs_v1';

interface StoredAudioPrefs {
  mode?: AudioMode;
  speed?: SpeechSpeed;
  includeSentences?: boolean;
  repeatWordTwice?: boolean;
  quizTarget?: QuizTarget;
  sleepMinutes?: number;
  autoPassOnSilence?: boolean;
}

const loadAudioPrefs = (): StoredAudioPrefs => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RADIO_PREFS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed as StoredAudioPrefs;
    }
  } catch {
    // ignore
  }
  return {};
};

const saveAudioPrefs = (prefs: StoredAudioPrefs): void => {
  try {
    localStorage.setItem(STORAGE_KEY_RADIO_PREFS, JSON.stringify(prefs));
  } catch {
    // ignore
  }
};

// Web Speech Recognition 브라우저 호환 인터페이스
interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal?: boolean;
      length?: number;
      [altIndex: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

type ListenOutcome =
  | 'correct'
  | 'pass'
  | 'repeat'
  | 'stop'
  | 'max_wrong'
  | 'silence_timeout'
  | 'mic_error';

const PRAISE_LINES = [
  '딩동댕! 정답이에요!',
  '우와, 정확하게 맞혔어요!',
  '최고예요! 귀가 쫑긋 열려 있네요!',
  '완벽해요! 고질라 에너지가 충전됐어요!',
];

// 일본어 가타카나(ァ~ヶ) → 히라가나(ぁ~ゖ) 변환 (Chrome 일본어 STT가 가타카나로 반환할 때 매칭 보정)
const toHiragana = (input: string): string =>
  input.replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));

const checkVoiceCommand = (rawText: string): 'stop' | 'pass' | 'repeat' | null => {
  const norm = normalizeText(rawText);
  if (!norm) return null;
  if (/^(그만|멈춰|정지|스톱|잠깐만|쉬자|stop|pause)$/.test(norm)) {
    return 'stop';
  }
  if (/^(패스|모르겠어|모르겠어요|몰라|몰라요|넘어가|다음|정답|pass|skip|next)$/.test(norm)) {
    return 'pass';
  }
  if (/^(다시|다시들려줘|뭐라고|한번더|repeat|again)$/.test(norm)) {
    return 'repeat';
  }
  return null;
};

// 아이 발음을 관대하게 판별하는 다국어 매칭 헬퍼
const isSpokenAnswerMatch = (
  spokenRaw: string,
  targetLang: 'en' | 'ja' | 'ko',
  word: WordItem
): boolean => {
  const normSpoken = normalizeText(spokenRaw);
  if (!normSpoken) return false;

  if (targetLang === 'en') {
    const candidates = word.en
      .split('/')
      .map((s) => normalizeText(s.replace(/^(a|an|the)\s+/i, '')))
      .filter(Boolean);
    return candidates.some(
      (cand) =>
        normSpoken === cand ||
        normSpoken === `${cand}s` ||
        cand === `${normSpoken}s` ||
        (cand.length >= 3 &&
          (normSpoken.includes(cand) || (cand.startsWith(normSpoken) && normSpoken.length >= 3)))
    );
  }

  if (targetLang === 'ja') {
    const hiraSpoken = toHiragana(normSpoken);
    const candidates = [word.ja, word.jaKana, word.jpKana, word.reading]
      .filter((v): v is string => Boolean(v && v.trim()))
      .flatMap((v) => v.split('/'))
      .map((v) => toHiragana(normalizeText(v)))
      .filter(Boolean);
    return candidates.some(
      (cand) =>
        hiraSpoken === cand ||
        (cand.length >= 2 &&
          (hiraSpoken.includes(cand) || (cand.includes(hiraSpoken) && hiraSpoken.length >= 2)))
    );
  }

  // targetLang === 'ko'
  const koCandidates = word.ko
    .split('/')
    .map((s) => normalizeText(s.replace(/\([^)]*\)/g, '')))
    .filter(Boolean);
  return koCandidates.some(
    (cand) =>
      normSpoken === cand ||
      (cand.length >= 2 &&
        (normSpoken.includes(cand) || (cand.includes(normSpoken) && normSpoken.length >= 2)))
  );
};

const describeMicError = (errorCode: string): string => {
  if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed' || errorCode === 'NotAllowedError') {
    return '마이크 권한이 차단되어 있어요. 브라우저 주소창 왼쪽 자물쇠(🔒) 아이콘을 눌러 마이크 권한을 [허용]해 주세요.';
  }
  if (errorCode === 'audio-capture' || errorCode === 'NotFoundError') {
    return '연결된 마이크를 찾을 수 없거나 다른 앱에서 마이크를 사용 중이에요.';
  }
  if (errorCode === 'insecure-context') {
    return '보안 연결(HTTPS 또는 localhost)에서만 마이크 음성 인식을 사용할 수 있어요.';
  }
  if (errorCode === 'network') {
    return '음성 인식 네트워크 연결이 불안정해요. 인터넷 연결을 확인해 주세요.';
  }
  return `마이크를 시작하지 못했어요 (${errorCode}). 라디오 듣기 모드는 바로 이용할 수 있어요.`;
};

export const AudioRadioModal: React.FC<AudioRadioModalProps> = ({
  isOpen,
  onClose,
  words,
  wrongWords = [],
  level = 1,
  onWordCompleted,
}) => {
  const initialPrefs = useMemo(() => loadAudioPrefs(), []);

  const [mode, setMode] = useState<AudioMode>(initialPrefs.mode ?? 'radio');
  const [playlistOrder, setPlaylistOrder] = useState<PlaylistOrder>('sequential');
  const [speed, setSpeed] = useState<SpeechSpeed>(initialPrefs.speed ?? 'slow');
  const [includeSentences, setIncludeSentences] = useState<boolean>(
    initialPrefs.includeSentences ?? true
  );
  const [repeatWordTwice, setRepeatWordTwice] = useState<boolean>(
    initialPrefs.repeatWordTwice ?? false
  );
  const [quizTarget, setQuizTarget] = useState<QuizTarget>(initialPrefs.quizTarget ?? 'mix');
  // 기본값 false: 아이가 말할 때까지 기다림 (멋대로 다음 문제로 넘어가지 않음!)
  const [autoPassOnSilence, setAutoPassOnSilence] = useState<boolean>(
    initialPrefs.autoPassOnSilence ?? false
  );
  const [sleepMinutes, setSleepMinutes] = useState<number>(initialPrefs.sleepMinutes ?? 15);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    (initialPrefs.sleepMinutes ?? 15) * 60
  );

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isNightDim, setIsNightDim] = useState<boolean>(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [micErrorMessage, setMicErrorMessage] = useState<string | null>(null);

  // 현재 트랙 인덱스
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_KEY_RADIO_INDEX) || '0', 10);
      if (!Number.isNaN(saved) && saved >= 0) return saved;
    } catch {
      // ignore
    }
    return 0;
  });

  // 실시간 진행 피드백 상태
  const [statusLabel, setStatusLabel] = useState<string>(
    '▶ 시작 버튼을 누르면 눈을 감고도 계속 학습해요'
  );
  const [activeSpokenLine, setActiveSpokenLine] = useState<string>('');
  const [activeLangBadge, setActiveLangBadge] = useState<'ko' | 'en' | 'ja' | 'quiz' | null>(null);
  const [isMicListening, setIsMicListening] = useState<boolean>(false);
  const [isMicReady, setIsMicReady] = useState<boolean>(false);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [wrongFeedbackText, setWrongFeedbackText] = useState<string>('');
  const [listenCountdownPct, setListenCountdownPct] = useState<number>(0);
  const [sessionCompletedCount, setSessionCompletedCount] = useState<number>(0);
  const [sessionEarnedExp, setSessionEarnedExp] = useState<number>(0);
  const [sessionQuizCorrect, setSessionQuizCorrect] = useState<number>(0);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  const evo = useMemo(() => getGodzillaEvolution(level), [level]);

  const isSttSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

  // 플레이리스트 구성
  const playlist = useMemo<WordItem[]>(() => {
    const base =
      playlistOrder === 'wrong' && wrongWords.length > 0
        ? wrongWords
        : words.length > 0
        ? words
        : [];
    if (playlistOrder === 'shuffle' && base.length > 1) {
      // 렌더링 순수성 유지: shuffleSeed 기반 결정적(seeded) 셔플
      let state = (shuffleSeed + 1) * 2654435761;
      const seededRandom = () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const copy = [...base];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(seededRandom() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    return base;
  }, [playlistOrder, words, wrongWords, shuffleSeed]);

  const safeIndex = playlist.length > 0 ? currentIndex % playlist.length : 0;
  const currentWord = playlist[safeIndex] ?? null;
  const currentSentences = useMemo(
    () => (currentWord ? buildMiniComboSentences(currentWord) : null),
    [currentWord]
  );

  // 설정 변경 시 로컬 저장
  useEffect(() => {
    saveAudioPrefs({
      mode,
      speed,
      includeSentences,
      repeatWordTwice,
      quizTarget,
      sleepMinutes,
      autoPassOnSilence,
    });
  }, [mode, speed, includeSentences, repeatWordTwice, quizTarget, sleepMinutes, autoPassOnSilence]);

  // 순차 모드일 때 이어듣기 인덱스 영구 저장
  useEffect(() => {
    if (playlistOrder === 'sequential' && playlist.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY_RADIO_INDEX, String(safeIndex));
      } catch {
        // ignore
      }
    }
  }, [playlistOrder, playlist.length, safeIndex]);

  // 비동기 오디오 루프 제어용 Refs
  const runIdRef = useRef<number>(0);
  const activeRecognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const manualQuizActionRef = useRef<((action: 'pass' | 'repeat') => void) | null>(null);
  const activeTimersRef = useRef<Set<number>>(new Set());
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const sessionCompletedRef = useRef<number>(0);
  const mixTurnRef = useRef<number>(0);
  const onWordCompletedRef = useRef(onWordCompleted);
  const micVerifiedRef = useRef<boolean>(false);

  useEffect(() => {
    onWordCompletedRef.current = onWordCompleted;
  }, [onWordCompleted]);

  // 브라우저 TTS 음성 목록 로드
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) voicesRef.current = list;
      } catch {
        // ignore
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  // 모든 타이머 / TTS / STT 즉시 정리 헬퍼
  const stopAllMediaEngine = useCallback(() => {
    runIdRef.current += 1;
    manualQuizActionRef.current = null;
    activeTimersRef.current.forEach((id) => window.clearTimeout(id));
    activeTimersRef.current.clear();

    if (activeRecognitionRef.current) {
      try {
        activeRecognitionRef.current.onstart = null;
        activeRecognitionRef.current.onresult = null;
        activeRecognitionRef.current.onerror = null;
        activeRecognitionRef.current.onend = null;
        activeRecognitionRef.current.abort();
      } catch {
        // ignore
      }
      activeRecognitionRef.current = null;
    }
    setIsMicListening(false);
    setIsMicReady(false);
    setListenCountdownPct(0);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  // 사용자 버튼 클릭 시점에 마이크 권한을 미리 확보 (Chrome 권한 팝업 동안 타임아웃 방지)
  const ensureMicrophoneAccess = useCallback(async (): Promise<boolean> => {
    setMicErrorMessage(null);
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      const msg = describeMicError('insecure-context');
      setMicErrorMessage(msg);
      setStatusLabel('⚠️ 마이크 보안 연결 확인 필요');
      return false;
    }
    if (micVerifiedRef.current) return true;
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        micVerifiedRef.current = true;
        return true;
      } catch (err) {
        const name = (err as { name?: string } | null)?.name || 'NotAllowedError';
        const msg = describeMicError(name);
        setMicErrorMessage(msg);
        setStatusLabel('⚠️ 마이크 권한을 허용해 주세요');
        return false;
      }
    }
    return true;
  }, []);

  // 갤럭시 탭(Android Chrome) 화면 꺼짐 방지 (Screen Wake Lock API)
  const requestScreenWakeLock = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    try {
      if (wakeLockRef.current && !wakeLockRef.current.released) {
        setWakeLockActive(true);
        return;
      }
      const nav = navigator as unknown as {
        wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      const sentinel = await nav.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  const releaseScreenWakeLock = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // ignore
      }
      wakeLockRef.current = null;
    }
    setWakeLockActive(false);
  }, []);

  useEffect(() => {
    if (!isOpen || !isPlaying) {
      void releaseScreenWakeLock();
      return;
    }
    void requestScreenWakeLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && isPlaying) {
        void requestScreenWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isOpen, isPlaying, requestScreenWakeLock, releaseScreenWakeLock]);

  // 모달 닫힘 / 언마운트 시 클린업
  useEffect(() => {
    if (!isOpen) {
      stopAllMediaEngine();
      setIsPlaying(false);
      setIsNightDim(false);
      void releaseScreenWakeLock();
    }
    return () => {
      stopAllMediaEngine();
      void releaseScreenWakeLock();
    };
  }, [isOpen, stopAllMediaEngine, releaseScreenWakeLock]);

  // 취소 가능한 딜레이
  const waitMs = useCallback((ms: number, myRunId: number): Promise<boolean> => {
    return new Promise((resolve) => {
      if (runIdRef.current !== myRunId) {
        resolve(false);
        return;
      }
      const timerId = window.setTimeout(() => {
        activeTimersRef.current.delete(timerId);
        resolve(runIdRef.current === myRunId);
      }, ms);
      activeTimersRef.current.add(timerId);
    });
  }, []);

  // 단일 문장/단어 TTS 발화 (Android Chrome 멈춤 방지 워치독 포함)
  const speakLine = useCallback(
    (
      text: string,
      lang: SpeechLang,
      myRunId: number,
      options?: {
        reading?: string;
        displayLine?: string;
        badge?: 'ko' | 'en' | 'ja' | 'quiz';
        rateOverride?: number;
      }
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        if (runIdRef.current !== myRunId || !text.trim()) {
          resolve(runIdRef.current === myRunId);
          return;
        }

        if (options?.displayLine !== undefined) {
          setActiveSpokenLine(options.displayLine);
        } else {
          setActiveSpokenLine(text);
        }
        if (options?.badge) {
          setActiveLangBadge(options.badge);
        }

        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          const fallbackTimer = Number(
            globalThis.setTimeout(() => {
              activeTimersRef.current.delete(fallbackTimer);
              resolve(runIdRef.current === myRunId);
            }, 1200)
          );
          activeTimersRef.current.add(fallbackTimer);
          return;
        }

        let settled = false;
        let watchdogId: number | null = null;

        const finish = () => {
          if (settled) return;
          settled = true;
          if (watchdogId !== null) {
            window.clearTimeout(watchdogId);
            activeTimersRef.current.delete(watchdogId);
          }
          resolve(runIdRef.current === myRunId);
        };

        try {
          window.speechSynthesis.cancel();
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }

          const spokenText = getSpokenText(text, lang, options?.reading);
          const utt = new SpeechSynthesisUtterance(spokenText);
          utt.lang = lang;

          const baseRate =
            options?.rateOverride ??
            (speed === 'slow'
              ? lang === 'ja-JP'
                ? 0.74
                : 0.76
              : lang === 'ja-JP'
              ? 0.86
              : 0.9);
          utt.rate = baseRate;
          utt.pitch = 1.03;

          const voices =
            voicesRef.current.length > 0
              ? voicesRef.current
              : window.speechSynthesis.getVoices();
          const matchedVoice = voices.find(
            (v) => v.lang === lang || v.lang.replace('_', '-').startsWith(lang.slice(0, 2))
          );
          if (matchedVoice) {
            utt.voice = matchedVoice;
          }

          const maxDuration = Math.max(4500, Math.ceil(spokenText.length * 300));
          watchdogId = window.setTimeout(finish, maxDuration);
          activeTimersRef.current.add(watchdogId);

          utt.onend = finish;
          utt.onerror = finish;

          window.speechSynthesis.speak(utt);
        } catch {
          finish();
        }
      });
    },
    [speed]
  );

  /**
   * 무전기 음성 인식 청취
   * - 실제 rec.onstart 이후부터만 타이머 카운트다운 시작!
   * - 권한/마이크 오류 시 무음 스킵하지 않고 'mic_error'를 반환해 즉시 원인을 안내!
   * - 오답을 말했을 때는 실시간 피드백을 띄우며 계속 기다려 주고, 3회 오답 시에만 정답 안내로 이동!
   */
  const listenForVoiceAnswer = useCallback(
    (
      targetLang: 'en' | 'ja' | 'ko',
      word: WordItem,
      myRunId: number,
      waitDurationMs: number
    ): Promise<{ outcome: ListenOutcome; errorCode?: string }> => {
      return new Promise((resolve) => {
        if (runIdRef.current !== myRunId) {
          resolve({ outcome: 'stop' });
          return;
        }
        if (!isSttSupported) {
          resolve({ outcome: 'mic_error', errorCode: 'unsupported' });
          return;
        }

        const SpeechRecognitionClass =
          (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
            .SpeechRecognition ||
          (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
            .webkitSpeechRecognition;

        if (!SpeechRecognitionClass) {
          resolve({ outcome: 'mic_error', errorCode: 'unsupported' });
          return;
        }

        setLiveTranscript('');
        setWrongFeedbackText('');
        setIsMicListening(true);
        setIsMicReady(false);
        setListenCountdownPct(100);
        playWalkieBeepSound();

        let settled = false;
        let micStartedAt: number | null = null;
        let wrongCount = 0;
        let lastCountedFinalText = '';
        let listenTimeoutId: number | null = null;
        let progressIntervalId: number | null = null;

        const cleanupAndResolve = (outcome: ListenOutcome, errorCode?: string) => {
          if (settled) return;
          settled = true;
          manualQuizActionRef.current = null;
          if (progressIntervalId !== null) {
            window.clearInterval(progressIntervalId);
            progressIntervalId = null;
          }
          if (listenTimeoutId !== null) {
            window.clearTimeout(listenTimeoutId);
            activeTimersRef.current.delete(listenTimeoutId);
            listenTimeoutId = null;
          }
          activeTimersRef.current.delete(startWatchdogId);
          window.clearTimeout(startWatchdogId);
          setIsMicListening(false);
          setIsMicReady(false);
          setListenCountdownPct(0);
          if (activeRecognitionRef.current) {
            try {
              activeRecognitionRef.current.onstart = null;
              activeRecognitionRef.current.onresult = null;
              activeRecognitionRef.current.onerror = null;
              activeRecognitionRef.current.onend = null;
              activeRecognitionRef.current.abort();
            } catch {
              // ignore
            }
            activeRecognitionRef.current = null;
          }
          resolve({ outcome, errorCode });
        };

        // 화면의 [패스] / [문제 다시 듣기] 버튼 클릭 연동
        manualQuizActionRef.current = (action) => {
          cleanupAndResolve(action);
        };

        // onstart가 8초 이상 전혀 안 불리면 마이크 시작 실패로 진단
        const startWatchdogId = window.setTimeout(() => {
          if (micStartedAt === null && !settled) {
            cleanupAndResolve('mic_error', 'start-timeout');
          }
        }, 8000);
        activeTimersRef.current.add(startWatchdogId);

        const beginActiveCountdown = () => {
          if (micStartedAt !== null || settled) return;
          micStartedAt = Date.now();
          setIsMicReady(true);

          listenTimeoutId = window.setTimeout(() => {
            cleanupAndResolve('silence_timeout');
          }, waitDurationMs);
          activeTimersRef.current.add(listenTimeoutId);

          progressIntervalId = window.setInterval(() => {
            if (runIdRef.current !== myRunId || micStartedAt === null) return;
            const elapsed = Date.now() - micStartedAt;
            const pct = Math.max(0, Math.round(((waitDurationMs - elapsed) / waitDurationMs) * 100));
            setListenCountdownPct(pct);
          }, 150);
        };

        const startInstance = () => {
          if (settled || runIdRef.current !== myRunId) return;
          try {
            const rec = new SpeechRecognitionClass();
            // Android Chrome & Desktop Chrome에서 가장 안정적인 단일 발화 + 자동 재시작 조합
            rec.continuous = false;
            rec.interimResults = true;
            rec.maxAlternatives = 5;
            rec.lang =
              targetLang === 'en' ? 'en-US' : targetLang === 'ja' ? 'ja-JP' : 'ko-KR';

            rec.onstart = () => {
              if (settled || runIdRef.current !== myRunId) return;
              beginActiveCountdown();
            };

            rec.onresult = (event: SpeechRecognitionEventLike) => {
              if (settled || runIdRef.current !== myRunId) return;
              beginActiveCountdown();

              const candidates: string[] = [];
              let displayLatest = '';
              let hasFinalResult = false;

              for (let i = 0; i < event.results.length; i++) {
                const res = event.results[i];
                if (res.isFinal) hasFinalResult = true;
                const altLen = typeof res.length === 'number' ? res.length : 1;
                for (let a = 0; a < altLen; a++) {
                  const text = res[a]?.transcript?.trim();
                  if (text) {
                    candidates.push(text);
                    if (a === 0) displayLatest = text;
                  }
                }
              }

              if (displayLatest) {
                setLiveTranscript(displayLatest);
              }

              for (const cand of candidates) {
                const cmd = checkVoiceCommand(cand);
                if (cmd === 'stop') {
                  cleanupAndResolve('stop');
                  return;
                }
                if (cmd === 'pass') {
                  cleanupAndResolve('pass');
                  return;
                }
                if (cmd === 'repeat') {
                  cleanupAndResolve('repeat');
                  return;
                }
                if (isSpokenAnswerMatch(cand, targetLang, word)) {
                  cleanupAndResolve('correct');
                  return;
                }
              }

              // 최종 발화(isFinal)인데 정답이 아닌 경우: 즉시 피드백을 주고 다시 말할 기회를 줌
              if (hasFinalResult && displayLatest && displayLatest !== lastCountedFinalText) {
                lastCountedFinalText = displayLatest;
                wrongCount += 1;
                if (wrongCount >= 3) {
                  cleanupAndResolve('max_wrong');
                  return;
                }
                setWrongFeedbackText(
                  `아까워요! "${displayLatest}" 대신 다시 한 번 외쳐볼까요? (${wrongCount}/3)`
                );
                // 오답 시도 시 남은 대기 시간을 다시 넉넉히 연장
                if (micStartedAt !== null && listenTimeoutId !== null) {
                  micStartedAt = Date.now();
                  window.clearTimeout(listenTimeoutId);
                  activeTimersRef.current.delete(listenTimeoutId);
                  listenTimeoutId = window.setTimeout(() => {
                    cleanupAndResolve('silence_timeout');
                  }, waitDurationMs);
                  activeTimersRef.current.add(listenTimeoutId);
                }
              }
            };

            rec.onerror = (ev: { error: string }) => {
              if (settled || runIdRef.current !== myRunId) return;
              if (
                ev.error === 'not-allowed' ||
                ev.error === 'service-not-allowed' ||
                ev.error === 'audio-capture' ||
                ev.error === 'network'
              ) {
                cleanupAndResolve('mic_error', ev.error);
              }
              // 'no-speech'나 'aborted'는 onend에서 자연스럽게 재청취로 이어짐
            };

            rec.onend = () => {
              if (settled || runIdRef.current !== myRunId) return;
              const elapsed = micStartedAt !== null ? Date.now() - micStartedAt : 0;
              if (elapsed < waitDurationMs - 600) {
                const restartTimer = window.setTimeout(() => {
                  activeTimersRef.current.delete(restartTimer);
                  startInstance();
                }, 160);
                activeTimersRef.current.add(restartTimer);
              }
            };

            activeRecognitionRef.current = rec;
            rec.start();
          } catch {
            cleanupAndResolve('mic_error', 'start-exception');
          }
        };

        // 스피커 질문 TTS 잔향이 마이크로 들어가지 않도록 320ms 대기 후 마이크 오픈
        const initTimer = window.setTimeout(() => {
          activeTimersRef.current.delete(initTimer);
          startInstance();
        }, 320);
        activeTimersRef.current.add(initTimer);
      });
    },
    [isSttSupported]
  );

  // 취침/휴식 타이머 카운트다운
  useEffect(() => {
    if (!isOpen || !isPlaying || sleepMinutes <= 0) return;

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          stopAllMediaEngine();
          setIsPlaying(false);
          setStatusLabel('⏲️ 휴식 타이머 종료! 따뜻한 물 한 모금 마시고 눈을 쉬어요 💧');
          setActiveSpokenLine('오늘 음성 학습 완료! 푹 쉬어요 🦖💤');
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try {
              const utt = new SpeechSynthesisUtterance(
                '약속한 음성 학습 시간이 끝났어요. 따뜻한 물 한 모금 마시고 푹 쉬어요!'
              );
              utt.lang = 'ko-KR';
              utt.rate = 0.82;
              window.speechSynthesis.speak(utt);
            } catch {
              // ignore
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isOpen, isPlaying, sleepMinutes, stopAllMediaEngine]);

  // 메인 연속 오디오 루프
  useEffect(() => {
    if (!isOpen || !isPlaying || !currentWord || !currentSentences) return;

    stopAllMediaEngine();
    const myRunId = runIdRef.current;

    const koWord = firstMeaning(currentWord.ko);
    const enWord = firstMeaning(currentWord.en);
    const jaDisplay = firstMeaning(currentWord.ja);
    const jaReading = firstMeaning(currentWord.jaKana || currentWord.ja);

    const speakPromptForTarget = async (target: 'en' | 'ja' | 'ko'): Promise<boolean> => {
      if (target === 'en') {
        return speakLine(`${koWord}! 영어로 뭐라고 할까요?`, 'ko-KR', myRunId, {
          displayLine: `❓ "${koWord}" → 영어로 말해보세요!`,
          badge: 'quiz',
          rateOverride: 0.88,
        });
      }
      if (target === 'ja') {
        return speakLine(`${koWord}! 일본어로 뭐라고 할까요?`, 'ko-KR', myRunId, {
          displayLine: `❓ "${koWord}" → 일본어로 말해보세요!`,
          badge: 'quiz',
          rateOverride: 0.88,
        });
      }
      if (
        !(await speakLine('잘 듣고 우리말 뜻을 말해 보세요!', 'ko-KR', myRunId, {
          displayLine: '❓ 발음을 듣고 우리말 뜻을 말해보세요!',
          badge: 'quiz',
          rateOverride: 0.9,
        }))
      )
        return false;
      if (!(await waitMs(250, myRunId))) return false;
      if (
        !(await speakLine(enWord, 'en-US', myRunId, {
          displayLine: `🔊 🇺🇸 ${enWord}`,
          badge: 'en',
        }))
      )
        return false;
      if (!(await waitMs(250, myRunId))) return false;
      return speakLine(jaDisplay, 'ja-JP', myRunId, {
        reading: jaReading,
        displayLine: `🔊 🇯🇵 ${jaReading}`,
        badge: 'ja',
      });
    };

    const runWordCycle = async () => {
      if (!(await waitMs(220, myRunId))) return;

      if (mode === 'radio' || !isSttSupported) {
        // ───────────────────────────────────────────
        // 📻 1. 라디오 연속 듣기 모드
        // ───────────────────────────────────────────
        setStatusLabel(`📻 라디오 연속 재생 중 (${safeIndex + 1} / ${playlist.length})`);
        setLiveTranscript('');
        setWrongFeedbackText('');

        if (
          !(await speakLine(koWord, 'ko-KR', myRunId, {
            displayLine: `🇰🇷 ${koWord}`,
            badge: 'ko',
          }))
        )
          return;
        if (!(await waitMs(420, myRunId))) return;

        if (
          !(await speakLine(enWord, 'en-US', myRunId, {
            displayLine: `🇺🇸 ${enWord}`,
            badge: 'en',
          }))
        )
          return;
        if (!(await waitMs(420, myRunId))) return;

        if (
          !(await speakLine(jaDisplay, 'ja-JP', myRunId, {
            reading: jaReading,
            displayLine:
              jaDisplay !== jaReading ? `🇯🇵 ${jaDisplay} (${jaReading})` : `🇯🇵 ${jaDisplay}`,
            badge: 'ja',
          }))
        )
          return;

        if (repeatWordTwice) {
          if (!(await waitMs(480, myRunId))) return;
          if (
            !(await speakLine(enWord, 'en-US', myRunId, {
              displayLine: `🔁 🇺🇸 ${enWord}`,
              badge: 'en',
            }))
          )
            return;
          if (!(await waitMs(380, myRunId))) return;
          if (
            !(await speakLine(jaDisplay, 'ja-JP', myRunId, {
              reading: jaReading,
              displayLine:
                jaDisplay !== jaReading
                  ? `🔁 🇯🇵 ${jaDisplay} (${jaReading})`
                  : `🔁 🇯🇵 ${jaDisplay}`,
              badge: 'ja',
            }))
          )
            return;
        }

        if (includeSentences) {
          if (!(await waitMs(550, myRunId))) return;
          if (
            !(await speakLine(currentSentences.ko, 'ko-KR', myRunId, {
              displayLine: `💬 ${currentSentences.ko}`,
              badge: 'ko',
            }))
          )
            return;
          if (!(await waitMs(380, myRunId))) return;

          if (
            !(await speakLine(currentSentences.en, 'en-US', myRunId, {
              displayLine: `💬 ${currentSentences.en}`,
              badge: 'en',
            }))
          )
            return;
          if (!(await waitMs(380, myRunId))) return;

          if (
            !(await speakLine(currentSentences.ja.spoken, 'ja-JP', myRunId, {
              reading: currentSentences.ja.spoken,
              displayLine: `💬 ${currentSentences.ja.before}${currentSentences.ja.term}${currentSentences.ja.after}`,
              badge: 'ja',
            }))
          )
            return;
        }

        if (!(await waitMs(1250, myRunId))) return;

        const nextCount = sessionCompletedRef.current + 1;
        sessionCompletedRef.current = nextCount;
        setSessionCompletedCount(nextCount);
        const expEarned = nextCount % 5 === 0 ? 20 : 0;
        if (expEarned > 0) {
          setSessionEarnedExp((prev) => prev + expEarned);
        }
        onWordCompletedRef.current?.({
          isQuizCorrect: false,
          expEarned,
          sessionCompletedCount: nextCount,
        });

        if (runIdRef.current === myRunId) {
          setCurrentIndex((prev) => prev + 1);
        }
      } else {
        // ───────────────────────────────────────────
        // 🎙️ 2. 고질라 무전기 음성 퀴즈 모드
        // ───────────────────────────────────────────
        const target: 'en' | 'ja' | 'ko' =
          quizTarget === 'mix'
            ? (safeIndex + mixTurnRef.current) % 2 === 0
              ? 'en'
              : 'ja'
            : quizTarget;

        setStatusLabel(`🎙️ 고질라 무전기 퀴즈 (${safeIndex + 1} / ${playlist.length})`);
        setLiveTranscript('');
        setWrongFeedbackText('');

        let finalOutcome: ListenOutcome = 'silence_timeout';
        let hintGiven = false;

        // 질문 → 대답 청취 루프 ('repeat' 요청 또는 1차 무응답 후 힌트 재도전 처리)
        while (runIdRef.current === myRunId) {
          if (!hintGiven) {
            if (!(await speakPromptForTarget(target))) return;
          }

          setStatusLabel(
            autoPassOnSilence
              ? '🎤 지금 말해보세요! (10초간 말이 없으면 자동 패스)'
              : '🎤 마이크 켜짐! 대답을 말할 때까지 기다리고 있어요'
          );

          const waitTimeMs = autoPassOnSilence ? 10000 : hintGiven ? 18000 : 15000;
          const res = await listenForVoiceAnswer(target, currentWord, myRunId, waitTimeMs);
          if (runIdRef.current !== myRunId) return;

          if (res.outcome === 'mic_error') {
            const msg = describeMicError(res.errorCode || 'unknown');
            setMicErrorMessage(msg);
            setIsPlaying(false);
            setStatusLabel('⚠️ 마이크 확인이 필요해요 (일시정지됨)');
            void speakLine(
              '마이크가 켜지지 않아 일시정지했어요. 화면의 안내를 확인해 주세요.',
              'ko-KR',
              myRunId,
              {
                displayLine: '⚠️ 마이크 권한 또는 연결을 확인해 주세요',
                badge: 'ko',
              }
            );
            return;
          }

          if (res.outcome === 'repeat') {
            hintGiven = false;
            continue;
          }

          // 기본 모드(대답 기다리기)에서 무응답일 때: 절대 멋대로 다음 문제로 넘어가지 않음!
          if (res.outcome === 'silence_timeout' && !autoPassOnSilence) {
            if (!hintGiven) {
              hintGiven = true;
              const firstCharHint =
                target === 'en'
                  ? `힌트 줄게요! 첫 글자는 알파벳 ${enWord.charAt(0).toUpperCase()} 로 시작해요. 한 번 말해볼까요?`
                  : target === 'ja'
                  ? `힌트 줄게요! 첫 소리는 '${jaReading.charAt(0)}' 로 시작해요. 한 번 말해볼까요?`
                  : `힌트 줄게요! 첫 글자는 '${koWord.charAt(0)}' 로 시작해요. 한 번 말해볼까요?`;

              if (
                !(await speakLine(firstCharHint, 'ko-KR', myRunId, {
                  displayLine: `💡 ${firstCharHint}`,
                  badge: 'quiz',
                  rateOverride: 0.88,
                }))
              )
                return;
              continue;
            } else {
              // 1차(15초) + 힌트 + 2차(18초) 동안 아무 목소리도 없으면 현재 문제에 멈춰서 대기!
              setIsPlaying(false);
              setStatusLabel('⏸ 대답이 들리지 않아 현재 문제에서 멈췄어요');
              void speakLine(
                '목소리가 들리지 않아 잠시 멈췄어요. 준비되면 다시 시작 버튼을 눌러주세요!',
                'ko-KR',
                myRunId,
                {
                  displayLine: '⏸ 준비되면 [무전기 퀴즈 시작]을 눌러 이어서 도전해요!',
                  badge: 'ko',
                }
              );
              return;
            }
          }

          finalOutcome = res.outcome;
          break;
        }

        if (runIdRef.current !== myRunId) return;

        if (finalOutcome === 'stop') {
          setIsPlaying(false);
          setStatusLabel('⏸ 음성 명령("멈춰")으로 일시정지되었어요');
          void speakLine('네, 잠시 멈출게요. 편하게 쉬어요!', 'ko-KR', myRunId, {
            displayLine: '⏸ 잠시 멈춤 · 편하게 쉬어요!',
            badge: 'ko',
          });
          return;
        }

        const isCorrect = finalOutcome === 'correct';
        if (isCorrect) {
          playDingDongSuccess();
          setSessionQuizCorrect((prev) => prev + 1);
          const praise = PRAISE_LINES[safeIndex % PRAISE_LINES.length];
          if (
            !(await speakLine(praise, 'ko-KR', myRunId, {
              displayLine: `🎉 ${praise}`,
              badge: 'ko',
              rateOverride: 0.92,
            }))
          )
            return;
        } else {
          const revealIntro =
            finalOutcome === 'max_wrong'
              ? '아까웠어요! 정답을 같이 확인해 볼까요?'
              : '좋아요, 정답을 같이 들어볼까요?';
          if (
            !(await speakLine(revealIntro, 'ko-KR', myRunId, {
              displayLine: `💡 ${revealIntro}`,
              badge: 'ko',
              rateOverride: 0.88,
            }))
          )
            return;
        }

        // 정답 3개 국어 복습 낭독
        if (!(await waitMs(250, myRunId))) return;
        if (
          !(await speakLine(koWord, 'ko-KR', myRunId, {
            displayLine: `🇰🇷 ${koWord}`,
            badge: 'ko',
          }))
        )
          return;
        if (!(await waitMs(280, myRunId))) return;
        if (
          !(await speakLine(enWord, 'en-US', myRunId, {
            displayLine: `🇺🇸 ${enWord}`,
            badge: 'en',
          }))
        )
          return;
        if (!(await waitMs(280, myRunId))) return;
        if (
          !(await speakLine(jaDisplay, 'ja-JP', myRunId, {
            reading: jaReading,
            displayLine:
              jaDisplay !== jaReading ? `🇯🇵 ${jaDisplay} (${jaReading})` : `🇯🇵 ${jaDisplay}`,
            badge: 'ja',
          }))
        )
          return;

        if (includeSentences) {
          if (!(await waitMs(420, myRunId))) return;
          if (
            !(await speakLine(currentSentences.en, 'en-US', myRunId, {
              displayLine: `💬 ${currentSentences.en}`,
              badge: 'en',
            }))
          )
            return;
          if (!(await waitMs(320, myRunId))) return;
          if (
            !(await speakLine(currentSentences.ja.spoken, 'ja-JP', myRunId, {
              reading: currentSentences.ja.spoken,
              displayLine: `💬 ${currentSentences.ja.before}${currentSentences.ja.term}${currentSentences.ja.after}`,
              badge: 'ja',
            }))
          )
            return;
        }

        const nextCount = sessionCompletedRef.current + 1;
        sessionCompletedRef.current = nextCount;
        setSessionCompletedCount(nextCount);
        const expEarned = (isCorrect ? 10 : 0) + (nextCount % 5 === 0 ? 15 : 0);
        if (expEarned > 0) {
          setSessionEarnedExp((prev) => prev + expEarned);
        }
        onWordCompletedRef.current?.({
          isQuizCorrect: isCorrect,
          expEarned,
          sessionCompletedCount: nextCount,
        });

        mixTurnRef.current += 1;
        if (!(await waitMs(1100, myRunId))) return;
        if (runIdRef.current === myRunId) {
          setCurrentIndex((prev) => prev + 1);
        }
      }
    };

    void runWordCycle();

    return () => {
      stopAllMediaEngine();
    };
  }, [
    isOpen,
    isPlaying,
    currentIndex,
    currentWord,
    currentSentences,
    mode,
    isSttSupported,
    safeIndex,
    playlist.length,
    repeatWordTwice,
    includeSentences,
    quizTarget,
    autoPassOnSilence,
    waitMs,
    speakLine,
    listenForVoiceAnswer,
    stopAllMediaEngine,
  ]);

  const handleTogglePlay = async () => {
    playCardTapSound();
    if (isPlaying) {
      stopAllMediaEngine();
      setIsPlaying(false);
      setStatusLabel('⏸ 일시정지됨 · 언제든 이어서 들을 수 있어요');
    } else {
      if (mode === 'walkie') {
        const ok = await ensureMicrophoneAccess();
        if (!ok) return;
      }
      if (sleepMinutes > 0 && remainingSeconds <= 0) {
        setRemainingSeconds(sleepMinutes * 60);
      }
      setIsPlaying(true);
    }
  };

  const handleSwitchMode = async (nextMode: AudioMode) => {
    playCardTapSound();
    if (nextMode === 'walkie') {
      if (!isSttSupported) return;
      const ok = await ensureMicrophoneAccess();
      if (!ok) {
        setMode('walkie');
        setIsPlaying(false);
        return;
      }
    } else {
      setMicErrorMessage(null);
    }
    setMode(nextMode);
  };

  const handlePrevWord = () => {
    playCardTapSound();
    stopAllMediaEngine();
    setCurrentIndex(
      (prev) => (prev - 1 + Math.max(1, playlist.length)) % Math.max(1, playlist.length)
    );
  };

  const handleNextWord = () => {
    playCardTapSound();
    stopAllMediaEngine();
    setCurrentIndex((prev) => prev + 1);
  };

  const handleSelectSleepMinutes = (mins: number) => {
    playCardTapSound();
    setSleepMinutes(mins);
    setRemainingSeconds(mins * 60);
  };

  const formatTimer = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  // 🌙 이불 속 눈부심 방지 나이트 암전 화면
  if (isNightDim) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="고질라 눈 보호 나이트 오디오 화면"
        onClick={() => setIsNightDim(false)}
        className="fixed inset-0 z-[10000] bg-[#010308] text-slate-400 flex flex-col items-center justify-between p-6 select-none cursor-pointer"
      >
        <div className="w-full flex items-center justify-between text-xs text-slate-600 font-bold">
          <span>🌙 눈 보호 암전 모드 {wakeLockActive ? '· 화면꺼짐 방지 중' : ''}</span>
          {sleepMinutes > 0 && <span>⏲️ 남은 시간 {formatTimer(remainingSeconds)}</span>}
        </div>

        <div className="flex flex-col items-center text-center max-w-md gap-3 my-auto">
          <div className="text-3xl opacity-45">{mode === 'radio' ? '📻' : '🎙️'}</div>
          <p className="text-sm font-bold text-slate-500">{statusLabel}</p>
          {currentWord && (
            <p className="text-lg font-black text-slate-400/80">
              {firstMeaning(currentWord.ko)}
              {mode === 'radio' && (
                <>
                  {' '}
                  · {firstMeaning(currentWord.en)} ·{' '}
                  {firstMeaning(currentWord.jaKana || currentWord.ja)}
                </>
              )}
            </p>
          )}
          {activeSpokenLine && <p className="text-xs text-slate-500 mt-1">{activeSpokenLine}</p>}
        </div>

        <div
          className="flex flex-col items-center gap-3 w-full max-w-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className="w-full py-3 rounded-2xl bg-slate-900/80 border border-slate-800 text-slate-300 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? '일시정지' : '다시 재생'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsNightDim(false)}
            className="text-xs text-slate-500 underline py-1 cursor-pointer flex items-center gap-1"
          >
            <Sun className="w-3.5 h-3.5" /> 밝은 화면으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="고질라 연속 음성 학습 센터"
      className="fixed inset-0 z-[9995] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto select-none"
    >
      <div className="w-full max-w-lg bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-cyan-500/60 rounded-3xl p-4 sm:p-5 shadow-2xl text-white flex flex-col gap-3.5 max-h-[95dvh] overflow-y-auto">
        {/* 1. 상단 타이틀 & 눈 보호 암전 / 닫기 */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-cyan-950 border border-cyan-400/60 flex items-center justify-center text-xl shrink-0 shadow-inner">
              {evo.icon}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-cyan-200 truncate flex items-center gap-1.5">
                <span>고질라 핸즈프리 음성 학습</span>
              </h2>
              <p className="text-[11px] text-slate-400 font-semibold truncate">
                손대지 않고 누워서 귀로 듣고 말로 답해요 {wakeLockActive ? '· 🔒화면유지 ON' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsNightDim(true)}
              title="눈부심 방지 어두운 화면으로 전환"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-400/50 text-indigo-200 text-xs font-black cursor-pointer active:scale-95"
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">화면 어둡게</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAllMediaEngine();
                setIsPlaying(false);
                onClose();
              }}
              aria-label="닫기"
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 마이크 권한/연결 경고 배너 */}
        {micErrorMessage && mode === 'walkie' && (
          <div className="rounded-2xl bg-rose-950/70 border border-rose-400/70 p-3 flex items-start gap-2.5 text-xs text-rose-200">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-black text-rose-300">마이크 확인이 필요해요</p>
              <p className="leading-relaxed">{micErrorMessage}</p>
            </div>
          </div>
        )}

        {/* 2. 핵심 모드 전환 스위치 (라디오 듣기 vs 무전기 퀴즈) */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950/90 p-1.5 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => void handleSwitchMode('radio')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              mode === 'radio'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-4 h-4 shrink-0" />
            <div className="text-left leading-tight">
              <div>📻 라디오 연속 듣기</div>
              <div className="text-[10px] font-bold opacity-85">눈 감고 듣기 전용</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => void handleSwitchMode('walkie')}
            disabled={!isSttSupported}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer disabled:opacity-45 ${
              mode === 'walkie'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-4 h-4 shrink-0" />
            <div className="text-left leading-tight">
              <div>🎙️ 무전기 음성 퀴즈</div>
              <div className="text-[10px] font-bold opacity-85">
                {isSttSupported ? '말로 답할 때까지 대기' : '이 브라우저 미지원'}
              </div>
            </div>
          </button>
        </div>

        {/* 3. 현재 재생 중인 단어 & 회화 카드 */}
        <div
          className={`rounded-2xl p-4 border-2 transition-all relative overflow-hidden ${
            isMicListening
              ? 'bg-amber-950/35 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.25)]'
              : isPlaying
              ? 'bg-slate-950/90 border-cyan-400/60 shadow-[0_0_20px_rgba(6,182,212,0.18)]'
              : 'bg-slate-950/75 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-2">
            <span className="text-cyan-300 truncate">{statusLabel}</span>
            <span className="shrink-0 ml-2 px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
              {playlist.length > 0 ? `${safeIndex + 1} / ${playlist.length}` : '0 / 0'}
            </span>
          </div>

          {currentWord ? (
            <div className="text-center py-2 space-y-2">
              <div className="flex items-center justify-center gap-3">
                <div className="w-[94px] h-16 sm:w-[116px] sm:h-20 shrink-0 flex items-end justify-center relative">
                  <GodzillaCharacter level={level} isShooting={false} />
                </div>
                {currentWord.emoji && (
                  <div className="text-3xl sm:text-4xl leading-none bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5 shadow-inner">
                    {currentWord.emoji}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-1">
                <span
                  className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black border ${
                    activeLangBadge === 'ko'
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200 scale-105'
                      : 'bg-slate-900 border-slate-800 text-amber-300'
                  } transition-all`}
                >
                  🇰🇷{' '}
                  {mode === 'walkie' && quizTarget === 'ko' && isMicListening
                    ? '???'
                    : firstMeaning(currentWord.ko)}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black border ${
                    activeLangBadge === 'en'
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 scale-105'
                      : 'bg-slate-900 border-slate-800 text-cyan-300'
                  } transition-all`}
                >
                  🇺🇸{' '}
                  {mode === 'walkie' && quizTarget !== 'ko' && isMicListening
                    ? '???'
                    : firstMeaning(currentWord.en)}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black border ${
                    activeLangBadge === 'ja'
                      ? 'bg-purple-500/25 border-purple-400 text-purple-200 scale-105'
                      : 'bg-slate-900 border-slate-800 text-purple-300'
                  } transition-all`}
                >
                  🇯🇵{' '}
                  {mode === 'walkie' && quizTarget !== 'ko' && isMicListening
                    ? '???'
                    : firstMeaning(currentWord.jaKana || currentWord.ja)}
                </span>
              </div>

              {/* 현재 읽고 있는 문장 또는 음성 인식 자막 */}
              <div className="min-h-[54px] flex flex-col items-center justify-center pt-1">
                {isMicListening ? (
                  <div className="w-full max-w-sm space-y-2">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-black text-amber-300 animate-pulse">
                      <Mic className="w-4 h-4" />
                      <span>
                        {!isMicReady
                          ? '마이크 연결 중...'
                          : liveTranscript
                          ? `들린 목소리: "${liveTranscript}"`
                          : '🟢 마이크 ON! 대답을 말해보세요 ("패스"도 가능)'}
                      </span>
                    </div>
                    {wrongFeedbackText && (
                      <p className="text-[11px] font-bold text-rose-300">{wrongFeedbackText}</p>
                    )}
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 transition-all duration-150"
                        style={{ width: `${listenCountdownPct}%` }}
                      />
                    </div>
                    {/* 청취 중 보조 버튼: 다시 듣기 / 패스하고 정답 듣기 */}
                    <div className="flex items-center justify-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => manualQuizActionRef.current?.('repeat')}
                        className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> 문제 다시 듣기
                      </button>
                      <button
                        type="button"
                        onClick={() => manualQuizActionRef.current?.('pass')}
                        className="px-3 py-1 rounded-xl bg-amber-900/60 hover:bg-amber-800/70 border border-amber-400/60 text-[11px] font-bold text-amber-200 flex items-center gap-1 cursor-pointer"
                      >
                        <HelpCircle className="w-3 h-3" /> 패스 (정답 듣기)
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm font-extrabold text-emerald-200 leading-snug px-2">
                    {activeSpokenLine ||
                      (currentSentences ? `💬 ${currentSentences.ko}` : '준비가 완료되었어요!')}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-400">재생할 단어가 없습니다.</p>
          )}

          {/* 큰 미디어 컨트롤 버튼 */}
          <div className="flex items-center justify-center gap-3 mt-2 pt-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={handlePrevWord}
              aria-label="이전 단어"
              className="w-12 h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center active:scale-95 cursor-pointer"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => void handleTogglePlay()}
              className={`flex-1 max-w-[220px] h-12 sm:h-14 py-3 px-5 rounded-2xl font-black text-base flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all cursor-pointer border ${
                isPlaying
                  ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white shadow-rose-600/30'
                  : 'bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 text-slate-950 border-white shadow-cyan-400/30'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-5 h-5 fill-current" />
                  <span>일시정지</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>{mode === 'radio' ? '라디오 재생 시작' : '무전기 퀴즈 시작'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNextWord}
              aria-label="다음 단어"
              className="w-12 h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center active:scale-95 cursor-pointer"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4. 무전기 퀴즈 전용 질문 언어 & 대기 방식 선택 */}
        {mode === 'walkie' && (
          <div className="rounded-2xl bg-amber-950/25 border border-amber-500/35 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-black text-amber-300">🎙️ 고질라가 물어볼 언어</span>
              <button
                type="button"
                onClick={() => setAutoPassOnSilence((prev) => !prev)}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer transition-all ${
                  autoPassOnSilence
                    ? 'bg-cyan-900/70 border-cyan-400 text-cyan-200'
                    : 'bg-emerald-950/80 border-emerald-400/70 text-emerald-200'
                }`}
              >
                {autoPassOnSilence
                  ? '🌊 무응답 10초 후 자동 넘김 ON'
                  : '🙋 대답할 때까지 기다리기 (기본)'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'mix', label: '🔀 영·일 번갈아' },
                  { id: 'en', label: '🇺🇸 영어 답하기' },
                  { id: 'ja', label: '🇯🇵 일본어 답하기' },
                  { id: 'ko', label: '🇰🇷 뜻 맞히기' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQuizTarget(opt.id)}
                  className={`py-1.5 px-1.5 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                    quizTarget === opt.id
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. 플레이리스트 & 읽기 옵션 */}
        <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 space-y-2.5 text-xs">
          {/* 재생 순서 */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-black text-slate-300 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> 재생 목록
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPlaylistOrder('sequential');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                  playlistOrder === 'sequential'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                📘 200단어 이어듣기
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaylistOrder('shuffle');
                  setShuffleSeed((s) => s + 1);
                  setCurrentIndex(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                  playlistOrder === 'shuffle'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                🎲 랜덤 셔플
              </button>
              {wrongWords.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPlaylistOrder('wrong');
                    setCurrentIndex(0);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                    playlistOrder === 'wrong'
                      ? 'bg-rose-500 text-white border-rose-300'
                      : 'bg-slate-900 text-rose-300 border-rose-500/40'
                  }`}
                >
                  🎯 오답노트({wrongWords.length})
                </button>
              )}
            </div>
          </div>

          {/* 속도 & 회화 예문 포함 여부 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setSpeed((prev) => (prev === 'slow' ? 'normal' : 'slow'))}
              className="py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>{speed === 'slow' ? '🐢 천천히 (요양 추천)' : '🐇 보통 속도'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIncludeSentences((prev) => !prev)}
              className={`py-1.5 px-2.5 rounded-xl border font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer ${
                includeSentences
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              <span>💬 회화 예문 {includeSentences ? '포함 ✓' : '꺼짐'}</span>
            </button>

            {mode === 'radio' && (
              <button
                type="button"
                onClick={() => setRepeatWordTwice((prev) => !prev)}
                className={`col-span-2 sm:col-span-1 py-1.5 px-2.5 rounded-xl border font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer ${
                  repeatWordTwice
                    ? 'bg-purple-950/60 border-purple-400/60 text-purple-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                <Repeat className="w-3 h-3" />
                <span>단어 2번 반복 {repeatWordTwice ? 'ON' : 'OFF'}</span>
              </button>
            )}
          </div>

          {/* 취침 / 휴식 타이머 */}
          <div className="pt-1.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-black text-slate-300 flex items-center gap-1 text-[11px]">
              <Timer className="w-3.5 h-3.5 text-amber-400" /> 휴식 타이머
              {sleepMinutes > 0 && (
                <span className="text-amber-300 ml-1">({formatTimer(remainingSeconds)})</span>
              )}
            </span>
            <div className="flex gap-1">
              {[
                { min: 10, label: '10분' },
                { min: 15, label: '15분' },
                { min: 20, label: '20분' },
                { min: 30, label: '30분' },
                { min: 0, label: '계속' },
              ].map((t) => (
                <button
                  key={t.min}
                  type="button"
                  onClick={() => handleSelectSleepMinutes(t.min)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                    sleepMinutes === t.min
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 6. 오늘의 음성 학습 성취 요약 배너 */}
        <div className="rounded-2xl bg-cyan-950/35 border border-cyan-500/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 text-cyan-200 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              오늘 들은 단어 <strong className="text-white">{sessionCompletedCount}개</strong>
              {sessionQuizCorrect > 0 && (
                <>
                  {' '}
                  · 말로 맞힌 정답{' '}
                  <strong className="text-emerald-300">{sessionQuizCorrect}개</strong>
                </>
              )}
              {sessionCompletedCount < 6 && (
                <span className="text-slate-400 ml-1">
                  ({6 - sessionCompletedCount}단어 더 들으면 오늘 출석+알 달성!)
                </span>
              )}
            </span>
          </div>
          {sessionEarnedExp > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-black">
              ⚡ +{sessionEarnedExp} EXP
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AudioRadioModal;
