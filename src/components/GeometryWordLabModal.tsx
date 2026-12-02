import React, { useState, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Volume2,
  BookOpen,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ArrowRight,
  Shapes,
  Award,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  GEOMETRY_TERMS,
  generateGeometryQuizRound,
  type GeometryDiagramSpec,
  type GeometryProblem,
  type GeometryTermItem,
} from '../data/geometryLabData';
import { recordStudyAttempt } from '../data/parentMonitor';
import {
  playCardTapSound,
  playDingDongSuccess,
  playErrorBuzzer,
  playVictoryFanfare,
} from '../utils/soundEffects';

interface GeometryWordLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardEarned?: (expEarned: number, bonusEggEarned: boolean) => void;
}

// ============================================================================
// 루비(Ruby) 태그 기반 후리가나(요미카타) 텍스트 렌더러
// 문장 속의 [漢字/かんじ] 형식 패턴을 브라우저 네이티브 <ruby>漢字<rt>かんじ</rt></ruby> 로 변환
// 베이스라인(baseline)을 일반 텍스트와 100% 수평 일치시켜 글자 높낮이 흔들림 완벽 방지
// ============================================================================
export const RubyText: React.FC<{
  text: string;
  className?: string;
  rtClassName?: string;
}> = ({
  text,
  className = '',
  rtClassName = 'text-[0.55em] text-cyan-300 font-black tracking-normal select-none',
}) => {
  const parts = text.split(/(\[[^\]/]+(?:\/[^\]/]+)?\])/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const match = part.match(/^\[([^\]/]+)(?:\/([^\]/]+))?\]$/);
        if (match) {
          const kanji = match[1];
          const reading = match[2];
          if (reading) {
            return (
              <ruby
                key={idx}
                className="font-inherit mx-0.5"
                style={{ rubyPosition: 'over' }}
              >
                {kanji}
                <rt className={rtClassName}>{reading}</rt>
              </ruby>
            );
          }
          return <span key={idx}>{kanji}</span>;
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
};
export const GeometryDiagramSvg: React.FC<{
  spec: GeometryDiagramSpec;
  showAnswerHint?: boolean;
}> = ({ spec, showAnswerHint = false }) => {
  switch (spec.kind) {
    // [시험지 1장 2번] 변(へん)과 꼭짓점(ちょう点) 화살표 다이어그램
    case 'vertex_side': {
      const isHen = spec.highlightTarget === 'hen';
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-[360px] h-auto mx-auto select-none">
          {/* 왼쪽 삼각형 */}
          <polygon
            points="25,125 95,30 125,125"
            fill="#86efac"
            fillOpacity={0.35}
            stroke="#4ade80"
            strokeWidth="3"
          />
          {/* 오른쪽 사각형 */}
          <polygon
            points="235,35 325,25 340,125 220,125"
            fill="#86efac"
            fillOpacity={0.35}
            stroke="#4ade80"
            strokeWidth="3"
          />

          {/* 강조: 변(へん) */}
          <line
            x1="95"
            y1="30"
            x2="125"
            y2="125"
            stroke={isHen ? '#f43f5e' : '#38bdf8'}
            strokeWidth={isHen ? '6' : '3.5'}
            strokeLinecap="round"
          />
          <line
            x1="235"
            y1="35"
            x2="220"
            y2="125"
            stroke={isHen ? '#f43f5e' : '#38bdf8'}
            strokeWidth={isHen ? '6' : '3.5'}
            strokeLinecap="round"
          />

          {/* 강조: 꼭짓점(ちょう点) */}
          <circle
            cx="95"
            cy="30"
            r={isHen ? 5 : 8}
            fill={isHen ? '#fde047' : '#f43f5e'}
            stroke="#ffffff"
            strokeWidth="2"
          />
          <circle
            cx="235"
            cy="35"
            r={isHen ? 5 : 8}
            fill={isHen ? '#fde047' : '#f43f5e'}
            stroke="#ffffff"
            strokeWidth="2"
          />

          {/* 중앙 라벨 박스 1 (위: 꼭짓점 / 아래: 변) */}
          <rect
            x="136"
            y="22"
            width="88"
            height="34"
            rx="8"
            fill={!isHen ? '#881337' : '#1e293b'}
            stroke={!isHen ? '#fb7185' : '#64748b'}
            strokeWidth="2.5"
          />
          <text
            x="180"
            y="44"
            textAnchor="middle"
            fill={!isHen ? '#fecdd3' : '#94a3b8'}
            fontSize="13"
            fontWeight="900"
          >
            {!isHen ? (showAnswerHint ? 'ちょう点' : '❓ ここ！') : 'ちょう点'}
          </text>
          {/* 꼭짓점 화살표 */}
          <line x1="136" y1="38" x2="105" y2="31" stroke="#fb7185" strokeWidth="2.5" />
          <line x1="224" y1="38" x2="228" y2="35" stroke="#fb7185" strokeWidth="2.5" />

          {/* 중앙 라벨 박스 2 (변) */}
          <rect
            x="136"
            y="84"
            width="88"
            height="34"
            rx="8"
            fill={isHen ? '#881337' : '#1e293b'}
            stroke={isHen ? '#fb7185' : '#64748b'}
            strokeWidth="2.5"
          />
          <text
            x="180"
            y="106"
            textAnchor="middle"
            fill={isHen ? '#fecdd3' : '#94a3b8'}
            fontSize="13"
            fontWeight="900"
          >
            {isHen ? (showAnswerHint ? 'へん' : '❓ ここ！') : 'へん'}
          </text>
          {/* 변 화살표 */}
          <line x1="136" y1="100" x2="114" y2="85" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="224" y1="100" x2="227" y2="85" stroke="#38bdf8" strokeWidth="2.5" />
        </svg>
      );
    }

    // [시험지 1장 1번] ア~カ 도형 분류 (삼각형 / 사각형 찾기)
    case 'classify_6': {
      return (
        <svg viewBox="0 0 360 175" className="w-full max-w-[370px] h-auto mx-auto select-none">
          <rect
            x="4"
            y="4"
            width="352"
            height="167"
            rx="14"
            fill="#fdf2f8"
            fillOpacity={0.1}
            stroke="#f472b6"
            strokeOpacity={0.4}
          />
          {/* ア: 모서리가 둥근 세모 (오답 함정) */}
          <path
            d="M 55 22 Q 65 12 75 22 L 100 68 Q 105 78 92 78 L 38 78 Q 25 78 30 68 Z"
            fill="#fde68a"
            fillOpacity={0.25}
            stroke="#fbbf24"
            strokeWidth="2.5"
          />
          <text x="65" y="58" textAnchor="middle" fill="#fde047" fontSize="14" fontWeight="900">
            ア
          </text>
          {showAnswerHint && (
            <text x="65" y="88" textAnchor="middle" fill="#f87171" fontSize="9" fontWeight="800">
              ✕ かどが丸い
            </text>
          )}

          {/* イ: 올바른 사각형 (정답) */}
          <polygon
            points="140,20 215,32 200,78 135,78"
            fill="#a7f3d0"
            fillOpacity={0.3}
            stroke="#34d399"
            strokeWidth="2.8"
          />
          <text x="174" y="56" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="900">
            イ
          </text>
          {showAnswerHint && spec.targetType === 'quadrilateral' && (
            <circle cx="174" cy="52" r="22" fill="none" stroke="#22c55e" strokeWidth="3" />
          )}

          {/* ウ: 선이 끊어진 사각형 (오답 함정) */}
          <polyline
            points="255,32 330,20 315,78 250,78 253,48"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2.5"
          />
          <circle cx="254" cy="40" r="6" fill="none" stroke="#ef4444" strokeDasharray="2,2" />
          <text x="290" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="14" fontWeight="900">
            ウ
          </text>

          {/* エ: 위아래가 휜 사각형 (오답 함정) */}
          <path
            d="M 28 105 L 105 105 Q 92 130 105 155 L 28 155 Q 40 130 28 105 Z"
            fill="#fca5a5"
            fillOpacity={0.22}
            stroke="#f87171"
            strokeWidth="2.5"
          />
          <text x="66" y="135" textAnchor="middle" fill="#fecaca" fontSize="14" fontWeight="900">
            エ
          </text>

          {/* オ: 납작한 삼각형 (정답!) */}
          <polygon
            points="135,152 185,105 225,152"
            fill="#bae6fd"
            fillOpacity={0.32}
            stroke="#38bdf8"
            strokeWidth="2.8"
          />
          <text x="182" y="142" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="900">
            オ
          </text>
          {showAnswerHint && spec.targetType === 'triangle' && (
            <circle cx="182" cy="136" r="22" fill="none" stroke="#38bdf8" strokeWidth="3" />
          )}

          {/* カ: 뾰족한 삼각형 (정답!) */}
          <polygon
            points="250,115 335,102 305,158"
            fill="#bae6fd"
            fillOpacity={0.32}
            stroke="#38bdf8"
            strokeWidth="2.8"
          />
          <text x="298" y="134" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="900">
            カ
          </text>
          {showAnswerHint && spec.targetType === 'triangle' && (
            <circle cx="298" cy="130" r="22" fill="none" stroke="#38bdf8" strokeWidth="3" />
          )}
        </svg>
      );
    }

    // [시험지 1장 3번] 삼각자(三角じょうぎ)에서 직각(直角) 찾기
    case 'set_square': {
      return (
        <svg viewBox="0 0 360 155" className="w-full max-w-[370px] h-auto mx-auto select-none">
          {/* 왼쪽 삼각자 (직각 = 왼쪽 아래 イ) */}
          <polygon
            points="30,25 30,130 165,130"
            fill="#60a5fa"
            fillOpacity={0.35}
            stroke="#3b82f6"
            strokeWidth="3"
          />
          <circle cx="68" cy="98" r="12" fill="#0f172a" stroke="#60a5fa" strokeWidth="2" />
          {/* 직각 표시 (イ) - 정답 확인 / 사전 모드에서만 표시 */}
          {showAnswerHint && (
            <polyline
              points="30,112 48,112 48,130"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.8"
            />
          )}
          {/* ア, イ, ウ 라벨 */}
          <circle cx="42" cy="52" r="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.8" />
          <text x="42" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="900">
            ア
          </text>
          <circle
            cx="44"
            cy="116"
            r={showAnswerHint ? 12 : 11}
            fill={showAnswerHint ? '#be123c' : '#0f172a'}
            stroke={showAnswerHint ? '#fda4af' : '#94a3b8'}
            strokeWidth={showAnswerHint ? 2.2 : 1.8}
          />
          <text
            x="44"
            y="120"
            textAnchor="middle"
            fill={showAnswerHint ? '#ffffff' : '#e2e8f0'}
            fontSize="12"
            fontWeight="900"
          >
            イ
          </text>
          <circle cx="132" cy="118" r="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.8" />
          <text x="132" y="122" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="900">
            ウ
          </text>

          {/* 오른쪽 삼각자 (꼭대기 エ가 정확한 90°인 직각이등변삼각형: dx=80, dy=80) */}
          <polygon
            points="265,40 185,120 345,120"
            fill="#60a5fa"
            fillOpacity={0.35}
            stroke="#3b82f6"
            strokeWidth="3"
          />
          <circle cx="265" cy="94" r="10" fill="#0f172a" stroke="#60a5fa" strokeWidth="2" />
          {/* 꼭대기 エ의 직각 기호 - 정답 확인 / 사전 모드에서만 표시 */}
          {showAnswerHint && (
            <polyline
              points="253,52 265,64 277,52"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.8"
            />
          )}
          {/* エ, オ, カ 라벨 */}
          <circle
            cx="265"
            cy="58"
            r={showAnswerHint ? 12 : 11}
            fill={showAnswerHint ? '#be123c' : '#0f172a'}
            stroke={showAnswerHint ? '#fda4af' : '#94a3b8'}
            strokeWidth={showAnswerHint ? 2.2 : 1.8}
          />
          <text
            x="265"
            y="62"
            textAnchor="middle"
            fill={showAnswerHint ? '#ffffff' : '#e2e8f0'}
            fontSize="12"
            fontWeight="900"
          >
            エ
          </text>
          <circle cx="215" cy="109" r="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.8" />
          <text x="215" y="113" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="900">
            オ
          </text>
          <circle cx="315" cy="109" r="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.8" />
          <text x="315" y="113" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="900">
            カ
          </text>
        </svg>
      );
    }

    // [시험지 1장 4번] 모눈종이 위의 ア~キ 도형 (직사각형 イ, 정사각형 オ, 직각삼각형 エ·カ)
    case 'grid_7': {
      const cell = 18;
      const cols = 18;
      const rows = 8;
      const w = cols * cell;
      const h = rows * cell;
      return (
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full max-w-[380px] h-auto mx-auto select-none rounded-lg border border-slate-700 bg-slate-950"
        >
          {/* 모눈 격자 */}
          {Array.from({ length: cols + 1 }).map((_, c) => (
            <line
              key={`vc-${c}`}
              x1={c * cell}
              y1={0}
              x2={c * cell}
              y2={h}
              stroke="#334155"
              strokeWidth="0.8"
            />
          ))}
          {Array.from({ length: rows + 1 }).map((_, r) => (
            <line
              key={`hr-${r}`}
              x1={0}
              y1={r * cell}
              x2={w}
              y2={r * cell}
              stroke="#334155"
              strokeWidth="0.8"
            />
          ))}

          {/* ア: 사다리꼴 (직사각형 아님) */}
          <polygon
            points={`${1 * cell},${1 * cell} ${5 * cell},${1 * cell} ${4 * cell},${4 * cell} ${2 * cell},${4 * cell}`}
            fill={showAnswerHint ? '#fde047' : '#38bdf8'}
            fillOpacity={0.24}
            stroke={showAnswerHint ? '#facc15' : '#60a5fa'}
            strokeWidth="2"
          />
          <text x={3 * cell} y={2.8 * cell} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            ア
          </text>

          {/* イ: 직사각형 (가로 4칸, 세로 3칸) */}
          <rect
            x={6 * cell}
            y={1 * cell}
            width={4 * cell}
            height={3 * cell}
            fill="#38bdf8"
            fillOpacity={showAnswerHint && spec.targetType === 'chohokei' ? 0.5 : 0.24}
            stroke={showAnswerHint && spec.targetType === 'chohokei' ? '#fde047' : '#60a5fa'}
            strokeWidth={showAnswerHint && spec.targetType === 'chohokei' ? '2.8' : '2'}
          />
          <text x={8 * cell} y={2.8 * cell} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            イ
          </text>

          {/* ウ: 이등변삼각형 (직각 없음) */}
          <polygon
            points={`${12 * cell},${2.5 * cell} ${17 * cell},${1 * cell} ${17 * cell},${4 * cell}`}
            fill={showAnswerHint ? '#fde047' : '#38bdf8'}
            fillOpacity={0.24}
            stroke={showAnswerHint ? '#facc15' : '#60a5fa'}
            strokeWidth="2"
          />
          <text x={15.3 * cell} y={2.8 * cell} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            ウ
          </text>

          {/* エ: 왼쪽 아래 직각삼각형 */}
          <polygon
            points={`${1 * cell},${4 * cell} ${1 * cell},${7 * cell} ${4 * cell},${7 * cell}`}
            fill={showAnswerHint ? '#fb7185' : '#38bdf8'}
            fillOpacity={showAnswerHint && spec.targetType === 'chokkaku_sankakukei' ? 0.5 : 0.24}
            stroke={showAnswerHint && spec.targetType === 'chokkaku_sankakukei' ? '#fde047' : '#60a5fa'}
            strokeWidth={showAnswerHint && spec.targetType === 'chokkaku_sankakukei' ? '2.8' : '2'}
          />
          {showAnswerHint && (
            <polyline
              points={`${1 * cell},${6.3 * cell} ${1.7 * cell},${6.3 * cell} ${1.7 * cell},${7 * cell}`}
              fill="none"
              stroke="#fde047"
              strokeWidth="1.8"
            />
          )}
          <text x={2 * cell} y={6.3 * cell} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            エ
          </text>

          {/* オ: 정사각형 (가로 3칸, 세로 3칸) */}
          <rect
            x={6 * cell}
            y={4.5 * cell}
            width={3 * cell}
            height={3 * cell}
            fill={showAnswerHint ? '#34d399' : '#38bdf8'}
            fillOpacity={showAnswerHint && spec.targetType === 'seihokei' ? 0.5 : 0.24}
            stroke={showAnswerHint && spec.targetType === 'seihokei' ? '#fde047' : '#60a5fa'}
            strokeWidth={showAnswerHint && spec.targetType === 'seihokei' ? '2.8' : '2'}
          />
          <text x={7.5 * cell} y={6.3 * cell} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            オ
          </text>

          {/* カ: 직각삼각형 (왼쪽 위가 직각) */}
          <polygon
            points={`${10 * cell},${4.5 * cell} ${13 * cell},${4.5 * cell} ${10 * cell},${7.5 * cell}`}
            fill={showAnswerHint ? '#fb7185' : '#38bdf8'}
            fillOpacity={showAnswerHint && spec.targetType === 'chokkaku_sankakukei' ? 0.5 : 0.24}
            stroke={showAnswerHint && spec.targetType === 'chokkaku_sankakukei' ? '#fde047' : '#60a5fa'}
            strokeWidth={showAnswerHint && spec.targetType === 'chokkaku_sankakukei' ? '2.8' : '2'}
          />
          {showAnswerHint && (
            <polyline
              points={`${10 * cell},${5.2 * cell} ${10.7 * cell},${5.2 * cell} ${10.7 * cell},${4.5 * cell}`}
              fill="none"
              stroke="#fde047"
              strokeWidth="1.8"
            />
          )}
          <text x={11 * cell} y={5.9 * cell} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            カ
          </text>

          {/* キ: 일반 삼각형 (직각 없음) */}
          <polygon
            points={`${15.5 * cell},${4.5 * cell} ${14 * cell},${7.5 * cell} ${17 * cell},${7.5 * cell}`}
            fill={showAnswerHint ? '#fde047' : '#38bdf8'}
            fillOpacity={0.24}
            stroke={showAnswerHint ? '#facc15' : '#60a5fa'}
            strokeWidth="2"
          />
          <text x={15.5 * cell} y={6.7 * cell} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            キ
          </text>
        </svg>
      );
    }

    // [시험지 2장 왼쪽 위] 직사각형 종이를 대각선으로 접어 자른 뒤 펼치면 정사각형!
    case 'fold_paper': {
      return (
        <svg viewBox="0 0 370 135" className="w-full max-w-[380px] h-auto mx-auto select-none">
          {/* 1단계: 직사각형 종이 접기 */}
          <rect
            x="10"
            y="25"
            width="65"
            height="80"
            fill="#84cc16"
            fillOpacity={0.35}
            stroke="#a3e635"
            strokeWidth="2"
          />
          <polygon
            points="10,25 75,25 75,90"
            fill="#60a5fa"
            fillOpacity={0.55}
            stroke="#93c5fd"
            strokeWidth="2"
          />
          <line x1="10" y1="90" x2="75" y2="90" stroke="#fde047" strokeWidth="2" strokeDasharray="4,3" />
          <text x="80" y="96" fontSize="14">
            ✂️
          </text>
          <text x="45" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="800">
            ① おって 切る
          </text>

          {/* 화살표 1 */}
          <text x="112" y="68" textAnchor="middle" fill="#f87171" fontSize="18" fontWeight="900">
            ➡
          </text>

          {/* 2단계: 자른 직후 (접힌 삼각형 상태) */}
          <polygon
            points="135,28 200,28 200,93"
            fill="#84cc16"
            fillOpacity={0.45}
            stroke="#a3e635"
            strokeWidth="2.5"
          />
          <path
            d="M 162 55 Q 145 62 145 78"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="2"
          />
          <text x="168" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="800">
            ② ひらく (펼치기!)
          </text>

          {/* 화살표 2 */}
          <text x="228" y="68" textAnchor="middle" fill="#f87171" fontSize="18" fontWeight="900">
            ➡
          </text>

          {/* 3단계: 펼쳤을 때 만들어진 정사각형 (네 변의 길이가 모두 같음!) */}
          <rect
            x="255"
            y="25"
            width="75"
            height="75"
            fill="#22c55e"
            fillOpacity={0.4}
            stroke="#fde047"
            strokeWidth="3"
          />
          <line x1="255" y1="25" x2="330" y2="100" stroke="#fde047" strokeWidth="1.5" strokeDasharray="4,3" />
          {/* 직각 표시 */}
          <polyline points="255,37 267,37 267,25" fill="none" stroke="#ffffff" strokeWidth="2" />
          <polyline points="318,25 318,37 330,37" fill="none" stroke="#ffffff" strokeWidth="2" />
          <text x="292" y="67" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900">
            {showAnswerHint ? '正方形!' : 'どんな 四角形？'}
          </text>
          <text x="292" y="122" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="900">
            {showAnswerHint ? '③ 4つの へんが 同じ!' : '③ どんな とくちょう？'}
          </text>
        </svg>
      );
    }

    // [시험지 2장 왼쪽 아래] 직사각형/정사각형 변의 길이 & 둘레(まわりの 長さ)
    case 'perimeter_rect': {
      const { topCm, sideCm, askMode } = spec;
      const isSquare = topCm === sideCm;
      const boxW = isSquare ? 110 : 165;
      const boxH = isSquare ? 105 : 85;
      const x0 = (340 - boxW) / 2;
      const y0 = 32;
      return (
        <svg viewBox="0 0 340 178" className="w-full max-w-[350px] h-auto mx-auto select-none">
          <rect
            x={x0}
            y={y0}
            width={boxW}
            height={boxH}
            fill="#fef08a"
            fillOpacity={0.3}
            stroke="#facc15"
            strokeWidth="3"
          />
          {/* 네 모서리 직각 표시 */}
          <polyline points={`${x0},${y0 + 12} ${x0 + 12},${y0 + 12} ${x0 + 12},${y0}`} fill="none" stroke="#38bdf8" strokeWidth="2" />
          <polyline points={`${x0 + boxW - 12},${y0} ${x0 + boxW - 12},${y0 + 12} ${x0 + boxW},${y0 + 12}`} fill="none" stroke="#38bdf8" strokeWidth="2" />
          <polyline points={`${x0},${y0 + boxH - 12} ${x0 + 12},${y0 + boxH - 12} ${x0 + 12},${y0 + boxH}`} fill="none" stroke="#38bdf8" strokeWidth="2" />
          <polyline points={`${x0 + boxW - 12},${y0 + boxH} ${x0 + boxW - 12},${y0 + boxH - 12} ${x0 + boxW},${y0 + boxH - 12}`} fill="none" stroke="#38bdf8" strokeWidth="2" />

          {/* 위쪽 변 치수 */}
          <text x="170" y="22" textAnchor="middle" fill="#fde047" fontSize="15" fontWeight="900">
            よこ {topCm}cm
          </text>

          {/* 왼쪽 세로 변 치수 */}
          <text
            x={x0 - 32}
            y={y0 + boxH / 2 + 5}
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="13"
            fontWeight="900"
          >
            {sideCm}cm
          </text>

          {/* 오른쪽 세로 변 */}
          <text
            x={x0 + boxW + 32}
            y={y0 + boxH / 2 + 5}
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="13"
            fontWeight="900"
          >
            {showAnswerHint ? `${sideCm}cm` : '? cm'}
          </text>

          {/* 아래쪽 변 치수 */}
          <text
            x="170"
            y={y0 + boxH + 24}
            textAnchor="middle"
            fill="#fb7185"
            fontSize="15"
            fontWeight="900"
          >
            {askMode === 'opposite_side'
              ? showAnswerHint
                ? `下の へん = ${topCm}cm!`
                : '下の へん = ❓ cm'
              : showAnswerHint
              ? `まわりの 長さ = ${topCm}+${sideCm}+${topCm}+${sideCm} = ${(topCm + sideCm) * 2}cm!`
              : 'まわりの 長さ = ❓ cm'}
          </text>
        </svg>
      );
    }

    // [시험지 2장 오른쪽 3번] 유미코가 직사각형 종이를 대각선 점선으로 자르기
    case 'cut_rectangle': {
      return (
        <svg viewBox="0 0 350 158" className="w-full max-w-[360px] h-auto mx-auto select-none">
          {/* 분홍색 직사각형 종이 */}
          <rect
            x="65"
            y="20"
            width="200"
            height="105"
            fill="#f472b6"
            fillOpacity={0.32}
            stroke="#f472b6"
            strokeWidth="3"
          />
          {/* 대각선 자르기 점선 */}
          <line
            x1="65"
            y1="125"
            x2="265"
            y2="20"
            stroke="#fde047"
            strokeWidth="3"
            strokeDasharray="6,4"
          />
          {/* 직각 모서리 (かど) 강조! */}
          <polyline
            points="65,40 85,40 85,20"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="3.5"
          />
          <polyline
            points="245,125 245,105 265,105"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="3.5"
          />
          <circle cx="75" cy="30" r="14" fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="3,2" />
          <text x="42" y="18" textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="900">
            {showAnswerHint ? '直角の かど!' : '直角!'}
          </text>
          <text x="275" y="26" fontSize="16">
            ✂️
          </text>
          <text x="165" y="144" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="900">
            {showAnswerHint
              ? 'できた 形は 『直角の 【かど】』が ある 三角形！'
              : 'できた 形は 『直角の 【 ❓ 】』が ある 三角形！'}
          </text>
        </svg>
      );
    }

    // [시험지 1장 6번] 모눈종이 작도 (가로·세로 cm 읽기)
    case 'grid_draw': {
      const cell = 24;
      const cols = 10;
      const rows = 5;
      const w = cols * cell;
      const h = rows * cell;
      return (
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full max-w-[340px] h-auto mx-auto select-none rounded-lg border border-slate-700 bg-slate-950"
        >
          {Array.from({ length: cols + 1 }).map((_, c) => (
            <line key={`gdc-${c}`} x1={c * cell} y1={0} x2={c * cell} y2={h} stroke="#334155" strokeWidth="1" />
          ))}
          {Array.from({ length: rows + 1 }).map((_, r) => (
            <line key={`gdr-${r}`} x1={0} y1={r * cell} x2={w} y2={r * cell} stroke="#334155" strokeWidth="1" />
          ))}
          <rect
            x={1 * cell}
            y={1 * cell}
            width={spec.yokoCm * cell}
            height={spec.tateCm * cell}
            fill="#38bdf8"
            fillOpacity={0.35}
            stroke="#fde047"
            strokeWidth="3"
          />
          {/* 풀기 전: 칸 수를 직접 세도록 기준만 안내 / 풀고 난 뒤: 치수 라벨 공개 */}
          <text
            x={w - 6}
            y={4.65 * cell}
            textAnchor="end"
            fill="#94a3b8"
            fontSize="11"
            fontWeight="900"
          >
            1マス = 1cm
          </text>
          {showAnswerHint && (
            <>
              <text
                x={(1 + spec.yokoCm / 2) * cell}
                y={0.75 * cell}
                textAnchor="middle"
                fill="#fde047"
                fontSize="11"
                fontWeight="900"
              >
                よこ = {spec.yokoCm}cm
              </text>
              <text
                x={(1 + spec.yokoCm / 2) * cell}
                y={(1 + spec.tateCm / 2) * cell + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="11"
                fontWeight="900"
              >
                たて = {spec.tateCm}cm
              </text>
            </>
          )}
        </svg>
      );
    }
  }
};

// ============================================================================
// 2. 도형 용어 사전 카드용 미니 다이어그램
// ============================================================================
const TermMiniDiagram: React.FC<{ type: GeometryTermItem['diagramType'] }> = ({ type }) => {
  switch (type) {
    case 'vertex_side':
      return <GeometryDiagramSvg spec={{ kind: 'vertex_side', highlightTarget: 'hen' }} showAnswerHint />;
    case 'triangle':
    case 'quadrilateral':
      return <GeometryDiagramSvg spec={{ kind: 'classify_6', targetType: 'triangle' }} showAnswerHint />;
    case 'right_angle':
      return <GeometryDiagramSvg spec={{ kind: 'set_square', variant: 'both' }} showAnswerHint />;
    case 'rectangle':
      return <GeometryDiagramSvg spec={{ kind: 'grid_7', targetType: 'chohokei' }} showAnswerHint />;
    case 'square':
      return <GeometryDiagramSvg spec={{ kind: 'fold_paper' }} showAnswerHint />;
    case 'right_triangle':
      return <GeometryDiagramSvg spec={{ kind: 'cut_rectangle', askStep: 'reason_blank2' }} showAnswerHint />;
    case 'perimeter':
      return (
        <GeometryDiagramSvg
          spec={{ kind: 'perimeter_rect', topCm: 4, sideCm: 2, askMode: 'total_perimeter' }}
          showAnswerHint
        />
      );
  }
};

// ============================================================================
// 3. 메인 모달 컴포넌트 (탭 1: 📐 그림 도형 용어 도감 / 탭 2: 🎯 시험지 완벽 정복 퀴즈)
// ============================================================================
const DAILY_GEO_REWARD_KEY = 'godzilla_geometry_lab_reward_date';

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const GeometryWordLabModal: React.FC<GeometryWordLabModalProps> = ({
  isOpen,
  onClose,
  onRewardEarned,
}) => {
  const [activeTab, setActiveTab] = useState<'quiz' | 'dict'>('quiz');
  const [dictIndex, setDictIndex] = useState(0);
  const [problems, setProblems] = useState<GeometryProblem[]>(() => generateGeometryQuizRound(8));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showKoHelp, setShowKoHelp] = useState(true);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [rewardGranted, setRewardGranted] = useState(false);

  const currentProblem = problems[currentIndex] || problems[0];

  const speakJapanese = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'ja-JP';
      utt.rate = 0.85;
      window.speechSynthesis.speak(utt);
    } catch {
      // ignore TTS failure
    }
  }, []);

  const speakKorean = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'ko-KR';
      utt.rate = 0.95;
      window.speechSynthesis.speak(utt);
    } catch {
      // ignore TTS failure
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [isOpen]);

  // 사전 모드에서 키보드 좌/우 화살표로 카드 넘기기 지원
  useEffect(() => {
    if (!isOpen || activeTab !== 'dict') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setDictIndex((prev) => (prev > 0 ? prev - 1 : GEOMETRY_TERMS.length - 1));
      } else if (e.key === 'ArrowRight') {
        setDictIndex((prev) => (prev < GEOMETRY_TERMS.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeTab]);

  const handleRestartQuiz = useCallback(() => {
    playCardTapSound();
    setProblems(generateGeometryQuizRound(8));
    setCurrentIndex(0);
    setSelectedChoice(null);
    setScore(0);
    setIsFinished(false);
    setRewardGranted(false);
  }, []);

  const handleSelectChoice = useCallback(
    (choice: string) => {
      if (selectedChoice !== null || !currentProblem) return;
      setSelectedChoice(choice);
      const isCorrect = choice === currentProblem.answer;

      // 학부모 관리자 대시보드(오답 분석 노트 & 일자별 기록)에 자동 로깅
      recordStudyAttempt({
        mode: 'math',
        isCorrect,
        wrong: isCorrect
          ? undefined
          : {
              id: currentProblem.id,
              type: 'math',
              question: `[도형·서술형] ${currentProblem.promptJa}`,
              correctAnswer: currentProblem.answer,
              selectedWrongAnswer: choice,
              stage: 10,
            },
      });

      if (isCorrect) {
        playDingDongSuccess();
        setScore((s) => s + 1);
      } else {
        playErrorBuzzer();
      }
    },
    [selectedChoice, currentProblem]
  );

  const handleNextQuestion = useCallback(() => {
    playCardTapSound();
    if (currentIndex + 1 < problems.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedChoice(null);
      return;
    }

    // 라운드 완료!
    setIsFinished(true);
    playVictoryFanfare();
    confetti({
      particleCount: 110,
      spread: 90,
      origin: { y: 0.55 },
    });

    const expEarned = Math.max(20, score * 10);
    const todayKey = getTodayKey();
    let bonusEgg = false;
    try {
      const prevDate = localStorage.getItem(DAILY_GEO_REWARD_KEY);
      if (score >= 6 && prevDate !== todayKey) {
        bonusEgg = true;
        localStorage.setItem(DAILY_GEO_REWARD_KEY, todayKey);
      }
    } catch {
      // ignore storage errors
    }
    setRewardGranted(bonusEgg);
    onRewardEarned?.(expEarned, bonusEgg);
  }, [currentIndex, problems.length, score, onRewardEarned]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="고질라 도형·서술형 연구소"
      className="fixed inset-0 z-[9999] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none"
    >
      <div className="w-full max-w-2xl sm:max-w-3xl h-[92dvh] sm:h-[88dvh] flex flex-col rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950/90 to-slate-950 border-2 border-cyan-400/80 shadow-[0_0_40px_rgba(34,211,238,0.3)] text-white overflow-hidden">
        {/* 상단 헤더 */}
        <div className="flex-none flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-lg shrink-0">
              📐
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-cyan-300 truncate">
                고질라 도형·서술형 특훈 (長方形と 正方形)
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                일본 소학교 2학년 도형 용어 · 모눈종이 · 이유 설명(わけ) 완벽 마스터!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* 상단 모드 전환 탭 */}
        <div className="flex-none flex items-center gap-2 px-4 pt-2.5 pb-2 bg-slate-900/60 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => {
              playCardTapSound();
              setActiveTab('quiz');
            }}
            className={`flex-1 py-2 px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 border-cyan-200 shadow-lg'
                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Shapes size={16} />
            <span>🎯 시험지 도형·서술형 퀴즈 ({problems.length}문제)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playCardTapSound();
              setActiveTab('dict');
            }}
            className={`flex-1 py-2 px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'dict'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-yellow-200 shadow-lg'
                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <BookOpen size={16} />
            <span>📖 그림으로 보는 도형 용어 사전 (7종)</span>
          </button>
        </div>

        {/* 본문 영역 (완료 화면만 스크롤, 퀴즈와 사전은 스크롤 없이 고정 슬라이더) */}
        <div
          className={`flex-1 min-h-0 p-3 sm:p-4 ${
            isFinished
              ? 'overflow-y-auto space-y-4'
              : 'overflow-hidden flex flex-col justify-between'
          }`}
        >
          {activeTab === 'dict' ? (
            /* ───────────────── 탭 2: 그림 도형 용어 사전 (스크롤 없는 옆으로 넘기기 카드 슬라이더) ───────────────── */
            <div className="h-full flex flex-col justify-between gap-2 min-h-0 select-none">
              {/* 상단 1: 7개 도형 퀵 셀렉터 칩 바 */}
              <div className="flex-none flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {GEOMETRY_TERMS.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playCardTapSound();
                      setDictIndex(idx);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-xs sm:text-sm font-black shrink-0 transition-all cursor-pointer border ${
                      dictIndex === idx
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 border-yellow-200 shadow-md scale-105'
                        : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    <span>{idx + 1}. {t.ko.split('(')[0].trim()}</span>
                  </button>
                ))}
              </div>

              {/* 중앙: 현재 선택된 도형 1장 카드 (스크롤 없이 창 안에 쏙 들어옴) */}
              <div className="flex-1 min-h-0 rounded-2xl bg-slate-900/95 border-2 border-amber-400/50 p-3 sm:p-4 flex flex-col justify-between gap-2 shadow-xl">
                {/* 카드 상단: 표제어 + 일본어 발음 듣기 + 한국어 뜻 */}
                <div className="flex-none flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
                  <div className="min-w-0">
                    <div className="flex items-baseline flex-wrap gap-2.5">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-black border border-amber-400/40 self-center">
                        도형 {dictIndex + 1} / {GEOMETRY_TERMS.length}
                      </span>
                      <RubyText
                        text={GEOMETRY_TERMS[dictIndex].ja}
                        className="text-lg sm:text-2xl font-black text-yellow-300 inline"
                      />
                      <span className="text-xs sm:text-sm font-bold text-cyan-300" lang="ja">
                        ({GEOMETRY_TERMS[dictIndex].kana})
                      </span>
                    </div>
                    <div className="text-sm sm:text-base font-black text-white mt-0.5">
                      🇰🇷 {GEOMETRY_TERMS[dictIndex].ko}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakJapanese(GEOMETRY_TERMS[dictIndex].kana)}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-cyan-950 border border-cyan-400 text-cyan-200 text-xs sm:text-sm font-black flex items-center gap-1.5 hover:bg-cyan-900 cursor-pointer shadow-md"
                  >
                    <Volume2 size={16} />
                    <span>발음 듣기</span>
                  </button>
                </div>

                {/* 중앙 다이어그램 (크고 선명하게) */}
                <div className="flex-1 min-h-[110px] max-h-[170px] sm:max-h-[190px] rounded-xl bg-slate-950/90 border border-slate-800 p-2 flex items-center justify-center overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center">
                    <TermMiniDiagram type={GEOMETRY_TERMS[dictIndex].diagramType} />
                  </div>
                </div>

                {/* 하단 설명: 핵심 규칙 & 시험지 실수 주의 */}
                <div className="flex-none space-y-1.5">
                  <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/40 p-2 sm:p-2.5">
                    <p className="text-xs sm:text-sm text-emerald-200 font-bold leading-relaxed">
                      ✅ <strong>핵심 규칙:</strong> <RubyText text={GEOMETRY_TERMS[dictIndex].easyRule} />
                    </p>
                  </div>
                  <div className="rounded-xl bg-rose-950/50 border border-rose-500/40 p-2 sm:p-2.5">
                    <p className="text-xs sm:text-sm text-rose-200 font-bold leading-relaxed">
                      ⚠️ <strong>시험지 실수 주의:</strong> <RubyText text={GEOMETRY_TERMS[dictIndex].mistakeTip} />
                    </p>
                  </div>
                </div>
              </div>

              {/* 하단 네비게이션: [ ◀ 이전 도형 ] [ 인디케이터 점 7개 ] [ 다음 도형 ▶ ] */}
              <div className="flex-none flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playCardTapSound();
                    setDictIndex((prev) => (prev > 0 ? prev - 1 : GEOMETRY_TERMS.length - 1));
                  }}
                  className="px-3 sm:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95 transition-all"
                >
                  <ChevronLeft size={16} />
                  <span>이전 도형</span>
                </button>

                {/* 인디케이터 점 7개 */}
                <div className="flex items-center gap-1.5">
                  {GEOMETRY_TERMS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`도형 ${idx + 1}`}
                      onClick={() => {
                        playCardTapSound();
                        setDictIndex(idx);
                      }}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        dictIndex === idx
                          ? 'w-6 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                          : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playCardTapSound();
                    setDictIndex((prev) => (prev < GEOMETRY_TERMS.length - 1 ? prev + 1 : 0));
                  }}
                  className="px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-110 border border-yellow-200 text-slate-950 text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95 transition-all"
                >
                  <span>다음 도형</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ) : isFinished ? (
            /* ───────────────── 퀴즈 결과 화면 ───────────────── */
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border-2 border-yellow-400 flex items-center justify-center text-3xl animate-bounce">
                🏆
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-yellow-300">
                도형·서술형 특훈 클리어!
              </h3>
              <p className="text-sm sm:text-base text-slate-200 font-bold">
                총 <span className="text-cyan-300 font-black">{problems.length}문제</span> 중{' '}
                <span className="text-emerald-300 font-black">{score}문제</span>를 맞혔어요!
              </p>

              <div className="max-w-sm mx-auto rounded-2xl bg-slate-900 border border-cyan-500/40 p-3.5 space-y-1.5 text-xs sm:text-sm">
                <div className="text-cyan-300 font-black flex items-center justify-center gap-1">
                  <Sparkles size={15} />
                  <span>고질라 성장 EXP +{Math.max(20, score * 10)} 획득!</span>
                </div>
                {rewardGranted && (
                  <div className="text-yellow-300 font-black flex items-center justify-center gap-1">
                    <Award size={15} />
                    <span>🥚 오늘의 도형 마스터 보너스 괴수 알 +1개 획득!</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-sm flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <RotateCcw size={16} />
                  <span>한 번 더 풀기</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('dict')}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-sm flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <BookOpen size={16} />
                  <span>도형 용어 사전 복습하기</span>
                </button>
              </div>
            </div>
          ) : (
            /* ───────────────── 탭 1: 인터랙티브 도형·서술형 퀴즈 (스크롤 없는 고정 뷰) ───────────────── */
            <div className="h-full flex flex-col justify-between gap-2 min-h-0">
              {/* 진행 바 & 상단 컨트롤 */}
              <div className="flex-none flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-400/70 text-cyan-200 text-xs sm:text-sm font-black shrink-0">
                    문제 {currentIndex + 1} / {problems.length}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-950/90 border border-purple-400/60 text-purple-200 text-xs sm:text-sm font-bold truncate">
                    {currentProblem.badgeKo}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKoHelp((prev) => !prev)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-600 text-xs sm:text-sm font-bold text-amber-300 hover:bg-slate-700 cursor-pointer shrink-0"
                >
                  {showKoHelp ? '🙈 한국어 힌트 숨기기 (실전 시험 모드)' : '👀 한국어 힌트 보기'}
                </button>
              </div>

              {/* 그림 다이어그램 박스 (높이 자동 조절 및 축소 유지) */}
              <div className="flex-1 min-h-[95px] max-h-[145px] sm:max-h-[170px] rounded-2xl bg-slate-950/95 border border-indigo-500/50 p-1.5 flex items-center justify-center shadow-inner overflow-hidden">
                <div className="w-full h-full flex items-center justify-center">
                  <GeometryDiagramSvg
                    spec={currentProblem.diagram}
                    showAnswerHint={selectedChoice !== null}
                  />
                </div>
              </div>

              {/* 일본어 원문 지문 (후리가나 루비 탑재 + 초등 2학년 맞춤형 큼직한 폰트) */}
              <div className="flex-none rounded-2xl bg-slate-900/90 border border-slate-700 p-2.5 sm:p-3 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <RubyText
                      text={currentProblem.promptJa}
                      className="text-base sm:text-xl font-black text-yellow-200 leading-relaxed drop-shadow inline"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(currentProblem.speakJa)}
                    title="일본어 문제 소리 듣기"
                    className="shrink-0 px-2.5 py-1.5 rounded-xl bg-cyan-950 border border-cyan-400 text-cyan-200 text-xs sm:text-sm font-black flex items-center gap-1 hover:bg-cyan-900 cursor-pointer"
                  >
                    <Volume2 size={14} />
                    <span>🇯🇵 듣기</span>
                  </button>
                </div>

                {showKoHelp && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-slate-200 font-bold leading-tight">
                        🇰🇷 {currentProblem.promptKo}
                      </p>
                      <button
                        type="button"
                        onClick={() => speakKorean(currentProblem.promptKo)}
                        title="한국어 설명 듣기"
                        className="shrink-0 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-[11px] font-bold text-slate-300 hover:text-white cursor-pointer"
                      >
                        🔊 한국어
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {currentProblem.keyTerms.slice(0, 2).map((kt) => (
                        <button
                          key={kt.ja}
                          type="button"
                          onClick={() => speakJapanese(kt.kana)}
                          className="px-2 py-0.5 rounded-lg bg-indigo-950/90 border border-indigo-400/50 text-xs font-black text-amber-300 hover:bg-indigo-900 cursor-pointer flex items-center gap-1"
                          title={`${kt.ja} = ${kt.ko}`}
                        >
                          <RubyText
                            text={kt.ja}
                            className="font-black"
                            rtClassName="text-[9px] text-cyan-300 font-bold"
                          />
                          <span>= {kt.ko.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 하단 영역: 4지선다 보기 OR 정답 해설 (높이 고정 슬롯으로 화면 덜컹거림 100% 방지) */}
              <div className="flex-none min-h-[120px] sm:min-h-[135px] flex flex-col justify-end">
                {selectedChoice === null ? (
                  /* 4지선다 선택 버튼 (초2 맞춤형 큼직한 폰트 + 루비 요미카타) */
                  <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                    {currentProblem.choices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => handleSelectChoice(choice)}
                        className="py-3 sm:py-3.5 px-3 sm:px-4 rounded-xl border-2 border-slate-700 bg-slate-800/90 hover:bg-slate-750 hover:border-cyan-400 font-black text-white active:scale-95 transition-all cursor-pointer shadow-md flex items-center justify-center text-center"
                      >
                        <RubyText
                          text={choice}
                          className="text-sm sm:text-base font-black tracking-wide inline"
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  /* 정답/오답 해설 및 다음 버튼 (동일한 슬롯 높이에 표시) */
                  <div
                    className={`rounded-2xl p-3 sm:p-3.5 border-2 flex flex-col justify-between gap-2 shadow-lg animate-fadeIn ${
                      selectedChoice === currentProblem.answer
                        ? 'bg-emerald-950/85 border-emerald-400 text-emerald-100'
                        : 'bg-rose-950/85 border-rose-400 text-rose-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-black text-sm sm:text-base flex items-center gap-1.5">
                        {selectedChoice === currentProblem.answer ? (
                          <>
                            <CheckCircle2 size={18} className="text-emerald-300 shrink-0" />
                            <span>정답! 완벽해요 👏</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle size={18} className="text-rose-300 shrink-0" />
                            <span>아까워요! 그림을 확인해 봐요 💡</span>
                          </>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-300">
                        정답:{' '}
                        <RubyText
                          text={currentProblem.answer}
                          className="text-yellow-300 font-black inline"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      {currentProblem.explanationJa && (
                        <div className="text-xs sm:text-sm text-cyan-200 font-bold leading-tight">
                          <RubyText
                            text={currentProblem.explanationJa}
                            className="inline"
                          />
                        </div>
                      )}
                      <p className="text-xs sm:text-sm text-slate-100 font-bold leading-snug">
                        {currentProblem.explanationKo}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-110 active:scale-95 text-slate-950 font-black text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                    >
                      <span>
                        {currentIndex + 1 < problems.length ? '다음 문제로 이동 ➔' : '결과 확인하기 🏆'}
                      </span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
