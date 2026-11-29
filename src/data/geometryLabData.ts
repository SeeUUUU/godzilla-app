// ============================================================================
// 초등 2학년 일본 소학교 산수 10단원 「長方形と 正方形 (직사각형과 정사각형)」
//  - 핵심 도형 용어 사전 (후리가나 + 한국어 뜻 + 그림 설명)
//  - 실제 시험지(7가지 유형)를 100% 반영한 인터랙티브 도형 + 서술형 문제 생성기
//  - [漢字/かんじ] 형식으로 모든 한자에 후리가나(요미카타) 지원
// ============================================================================

export interface GeometryTermItem {
  id: string;
  ja: string;
  kana: string;
  ko: string;
  easyRule: string;
  mistakeTip: string;
  diagramType:
    | 'vertex_side'
    | 'triangle'
    | 'quadrilateral'
    | 'right_angle'
    | 'rectangle'
    | 'square'
    | 'right_triangle'
    | 'perimeter';
}

export const GEOMETRY_TERMS: GeometryTermItem[] = [
  {
    id: 'term-hen-choten',
    ja: 'へん と [ちょう点/ちょうてん]',
    kana: 'へん と ちょうてん',
    ko: '변(へん)과 꼭짓점(ちょう点)',
    easyRule:
      '도형을 둘러싼 곧은 선([直線/ちょくせん])은 「へん(변)」, 뾰족한 모서리 끝점은 「[ちょう点/ちょうてん](꼭짓점)」이에요!',
    mistakeTip:
      '화살표가 곧은 선을 가리키면 「へん」, 뾰족한 끝점을 가리키면 「ちょう点」을 써야 해요.',
    diagramType: 'vertex_side',
  },
  {
    id: 'term-sankaku-shikaku',
    ja: '[三角形/さんかくけい] と [四角形/しかくけい]',
    kana: 'さんかくけい と しかくけい',
    ko: '삼각형(세모)과 사각형(네모)',
    easyRule:
      '3개의 곧은 선([直線/ちょくせん])으로 둘러싸인 모양은 「[三角形/さんかくけい]」, 4개의 곧은 선으로 둘러싸인 모양은 「[四角形/しかくけい]」!',
    mistakeTip:
      '구부러진 선(곡선)이 있거나 선이 끊어져 있으면 삼각형·사각형이 아니에요!',
    diagramType: 'triangle',
  },
  {
    id: 'term-chokkaku',
    ja: '[直角/ちょっかく]',
    kana: 'ちょっかく',
    ko: '직각 (반듯한 네모 모서리 각)',
    easyRule:
      '종이를 반으로 두 번 접었을 때 생기는 반듯한 모서리 모양( ㄱ 자 모양 )을 「[直角/ちょっかく]」이라고 해요!',
    mistakeTip:
      '삼각자([三角/さんかく]じょうぎ)에는 뾰족한 각 2개와 반듯한 「[直角/ちょっかく]」 1개가 있어요. 네모 표시(∟)가 들어가는 곳을 찾아요!',
    diagramType: 'right_angle',
  },
  {
    id: 'term-chohokei',
    ja: '[長方形/ちょうほうけい]',
    kana: 'ちょうほうけ이',
    ko: '직사각형 (길쭉한 네모)',
    easyRule:
      '4개의 모서리(かど)가 모두 [直角/ちょっかく]이고, 마주 보는 변의 길이가 같은 사각형이에요!',
    mistakeTip:
      '위가 4cm이면 마주 보는 아래도 4cm! 왼쪽이 2cm이면 오른쪽도 2cm예요.',
    diagramType: 'rectangle',
  },
  {
    id: 'term-seihokei',
    ja: '[正方形/せいほうけい]',
    kana: 'せいほうけい',
    ko: '정사각형 (반듯한 네모)',
    easyRule:
      '4개의 모서리(かど)가 모두 [直角/ちょっかく]이고, 4개의 변(へん)의 길이가 모두 같은([同/おな]じ) 사각형이에요!',
    mistakeTip:
      '직사각형 종이를 대각선으로 접어 남는 부분을 잘라내고 펼치면 네 변의 길이가 같은 「[正方形/せいほうけい]」이 돼요!',
    diagramType: 'square',
  },
  {
    id: 'term-chokkaku-sankakukei',
    ja: '[直角三角形/ちょっかくさんかくけい]',
    kana: 'ちょっかくさんかくけい',
    ko: '직각삼각형 (직각이 있는 세모)',
    easyRule:
      '[直角/ちょっかく]인 모서리(かど)가 1개 있는 삼각형이에요! 직사각형이나 정사각형을 대각선으로 자르면 만들어져요.',
    mistakeTip:
      '「[直角/ちょっかく]の へん(직각인 변 ❌)」이 아니라 「[直角/ちょっかく]の かど(직각인 모서리 ⭕)」가 있어서 직각삼각형이에요!',
    diagramType: 'right_triangle',
  },
  {
    id: 'term-mawari',
    ja: 'まわりの [長/なが]さ',
    kana: 'まわりの ながさ',
    ko: '둘레의 길이 (네 변을 모두 더한 길이)',
    easyRule:
      '「まわりの [長/なが]さ」는 도형의 테두리 4개 변을 한 바퀴 빙 둘러 모두 더한 길이(cm)예요!',
    mistakeTip:
      '시험지에 「おなじ(같다)」라고 쓰면 오답! 「가로 + 세로 + 가로 + 세로」를 계산해서 몇 cm인지 숫자로 써야 해요!',
    diagramType: 'perimeter',
  },
];

export type GeometryDiagramSpec =
  | { kind: 'vertex_side'; highlightTarget: 'hen' | 'choten' }
  | { kind: 'classify_6'; targetType: 'triangle' | 'quadrilateral' }
  | { kind: 'set_square'; variant: 'left' | 'right' | 'both' }
  | { kind: 'grid_7'; targetType: 'chohokei' | 'seihokei' | 'chokkaku_sankakukei' }
  | { kind: 'fold_paper' }
  | { kind: 'perimeter_rect'; topCm: number; sideCm: number; askMode: 'total_perimeter' | 'opposite_side' }
  | { kind: 'cut_rectangle'; askStep: 'shape_name' | 'reason_blank1' | 'reason_blank2' }
  | { kind: 'grid_draw'; shapeType: 'chohokei' | 'seihokei' | 'chokkaku_sankakukei'; tateCm: number; yokoCm: number };

export interface GeometryProblem {
  id: string;
  category:
    | 'vertex_side'
    | 'classify_shapes'
    | 'set_square_right_angle'
    | 'grid_find_shapes'
    | 'paper_folding'
    | 'perimeter_calc'
    | 'cut_reason_word';
  badgeJa: string;
  badgeKo: string;
  promptJa: string;
  speakJa: string;
  promptKo: string;
  keyTerms: Array<{ ja: string; kana: string; ko: string }>;
  diagram: GeometryDiagramSpec;
  choices: string[];
  answer: string;
  explanationKo: string;
  explanationJa: string;
}

export const BASE_GEOMETRY_PROBLEMS: GeometryProblem[] = [
  // [시험지 1장 2번 - 아들이 へん/ちょう点 순서를 반대로 써서 틀린 문제!]
  {
    id: 'geo-hen-1',
    category: 'vertex_side',
    badgeJa: 'テスト 2ばん · へん と ちょう点',
    badgeKo: '시험지 2번 · 변과 꼭짓점 구분',
    promptJa: '[矢印/やじるし]（[赤/あか]い [線/せん]）が さして いる [場所/ばしょ]の [名前/なまえ]は [何/なん]ですか？',
    speakJa: 'やじるしが さして いる ばしょの なまえは なんですか？',
    promptKo: '화살표가 가리키는 「도형의 곧은 선(테두리)」의 이름은 무엇일까요?',
    keyTerms: [
      { ja: 'へん', kana: 'へん', ko: '변 (곧은 선)' },
      { ja: 'ちょう点', kana: 'ちょうてん', ko: '꼭짓점 (뾰족한 점)' },
    ],
    diagram: { kind: 'vertex_side', highlightTarget: 'hen' },
    choices: ['へん (변)', '[ちょう点/ちょうてん] (꼭짓점)', '[直角/ちょっかく] (직각)', 'かど (모서리)'],
    answer: 'へん (변)',
    explanationKo:
      '도형을 둘러싼 곧은 선(直線)은 「へん(변)」이에요! 뾰족한 모서리 끝점은 「ちょう点(꼭짓점)」이랍니다.',
    explanationJa: 'まわりの [直線/ちょくせん]は 「へん」 です！',
  },
  {
    id: 'geo-choten-1',
    category: 'vertex_side',
    badgeJa: 'テスト 2ばん · へん と ちょう点',
    badgeKo: '시험지 2번 · 변과 꼭짓점 구분',
    promptJa: '[矢印/やじるし]（[赤/あか]い [点/てん]）가 가리키는 뾰족한 곳의 [名前/なまえ]은?',
    speakJa: 'やじるしが さして いる とがった かどの なまえは なんですか？',
    promptKo: '화살표가 가리키는 「뾰족한 모서리 끝점」의 이름은 무엇일까요?',
    keyTerms: [
      { ja: 'ちょう点', kana: 'ちょうてん', ko: '꼭짓점 (뾰족한 점)' },
      { ja: 'へん', kana: 'へん', ko: '변 (곧은 선)' },
    ],
    diagram: { kind: 'vertex_side', highlightTarget: 'choten' },
    choices: ['[ちょう点/ちょうてん] (꼭짓점)', 'へん (변)', '[直線/ちょくせん] (직선)', '[正方形/せいほうけい] (정사각형)'],
    answer: '[ちょう点/ちょうてん] (꼭짓점)',
    explanationKo:
      '뾰족한 모서리 끝점은 「ちょう点(꼭짓점)」이에요! 시험지에서는 위쪽 빈칸이 꼭짓점(ちょう点), 아래쪽 빈칸이 변(へん)이었어요.',
    explanationJa: 'かどの [点/てん]は 「ちょう点（ちょうてん）」 です！',
  },

  // [시험지 1장 1번 - 삼각형/사각형 모두 고르기 (오를 빠뜨려 감점된 문제)]
  {
    id: 'geo-classify-tri',
    category: 'classify_shapes',
    badgeJa: 'テスト 1ばん · 三角形 さがし',
    badgeKo: '시험지 1번 · 삼각형 모두 찾기',
    promptJa: '[三角形/さんかくけい]は どれですか。ア から カ で すべて えらびましょう。',
    speakJa: 'さんかくけいは どれですか。ア から カ で すべて えらびましょう。',
    promptKo:
      '그림에서 「三角形(삼각형)」을 모두 고른 것은? (곧은 선 3개로 둘러싸인 세모 도형!)',
    keyTerms: [
      { ja: '三角形', kana: 'さんかくけい', ko: '삼각형 (선 3개)' },
      { ja: '直線', kana: 'ちょくせん', ko: '직선 (곧은 선)' },
    ],
    diagram: { kind: 'classify_6', targetType: 'triangle' },
    choices: ['オ と カ', 'カ だけ', 'ア と オ と カ', 'イ と ウ'],
    answer: 'オ と カ',
    explanationKo:
      'ア는 모서리가 둥글고, ウ는 선이 끊어져 있어요. 곧은 직선 3개로 둘러싸인 삼각형은 「オ」와 「カ」 2개예요! (시험지에서 カ만 적으면 반점 감점!)',
    explanationJa: '3[本/ほん]の [直線/ちょくせん]で かこまれた [形/かたち]は 「オ」と「カ」の 2つです！',
  },
  {
    id: 'geo-classify-quad',
    category: 'classify_shapes',
    badgeJa: 'テスト 1ばん · 四角形 さがし',
    badgeKo: '시험지 1번 · 사각형 찾기',
    promptJa: '[四角形/しかくけい]は どれですか。ア から カ で えらびましょう。',
    speakJa: 'しかくけいは どれですか。ア から カ で えらびましょう。',
    promptKo:
      '그림에서 곧은 선 4개로 둘러싸인 「四角形(사각형)」을 골라보세요!',
    keyTerms: [
      { ja: '四角形', kana: 'しかくけい', ko: '사각형 (선 4개)' },
      { ja: '直線', kana: 'ちょくせん', ko: '직선 (곧은 선)' },
    ],
    diagram: { kind: 'classify_6', targetType: 'quadrilateral' },
    choices: ['イ', 'イ と エ', 'エ', 'ウ'],
    answer: 'イ',
    explanationKo:
      'エ는 선이 휘어져 있어서 사각형이 아니에요! 곧은 선 4개로 둘러싸인 사각형은 「イ」뿐이에요.',
    explanationJa: 'エは [線/せん]が まがって います。4[本/ほん]の [直線/ちょくせん]で かこまれた [四角形/しかくけい]は 「イ」 です！',
  },

  // [시험지 1장 3번 - 삼각자에서 직각 찾기 (ア 대신 イ가 정답)]
  {
    id: 'geo-setsquare-both',
    category: 'set_square_right_angle',
    badgeJa: 'テスト 3ばん · 三角じょうぎの 直角',
    badgeKo: '시험지 3번 · 삼각자의 직각 찾기',
    promptJa: '[下/した]の [三角/さんかく]じょうぎで、[直角/ちょっかく]の かどは どれですか。',
    speakJa: 'したの さんかくじょうぎで、ちょっかくの かどは どれですか。',
    promptKo:
      '두 삼각자에서 「直角(직각, 반듯한 90° 네모 모서리)」은 어느 것과 어느 것일까요?',
    keyTerms: [
      { ja: '三角じょうぎ', kana: 'さんかくじょうぎ', ko: '삼각자' },
      { ja: '直角', kana: 'ちょっかく', ko: '직각 (90도 모서리)' },
    ],
    diagram: { kind: 'set_square', variant: 'both' },
    choices: ['イ と エ', 'ア と エ', 'イ と オ', 'ウ と カ'],
    answer: 'イ と エ',
    explanationKo:
      '왼쪽 삼각자의 반듯한 네모 모서리(∟)는 「ア」가 아니라 왼쪽 아래 「イ」예요! 오른쪽 삼각자는 맨 위 「エ」가 직각이에요.',
    explanationJa: '[左/ひだり]の [三角/さんかく]じょうぎは 「イ」、[右/みぎ]の [三角/さんかく]じょうぎは 「エ」が [直角/ちょっかく]です！',
  },

  // [시험지 1장 4번 - 모눈종이에서 직사각형 / 정사각형 / 직각삼각형 찾기]
  {
    id: 'geo-grid-chohokei',
    category: 'grid_find_shapes',
    badgeJa: 'テスト 4ばん · 長方形 さがし',
    badgeKo: '시험지 4번 · 모눈종이에서 직사각형 찾기',
    promptJa: 'ア から キ の [中/なか]で、「[長方形/ちょうほうけい]」は どれですか？',
    speakJa: 'ア から キ の なかで、ちょうほうけいは どれですか？',
    promptKo:
      '모눈종이 도형 중에서 4개의 모서리가 모두 직각인 「長方形(직사각형)」을 골라보세요!',
    keyTerms: [
      { ja: '長方形', kana: 'ちょうほうけい', ko: '직사각형 (네 각이 직각)' },
      { ja: '直角', kana: 'ちょっかく', ko: '직각' },
    ],
    diagram: { kind: 'grid_7', targetType: 'chohokei' },
    choices: ['イ', 'ウ', 'ア', 'オ'],
    answer: 'イ',
    explanationKo:
      '「ウ」는 삼각형이에요! 네 모서리가 모두 직각이고 가로 4칸·세로 3칸인 직사각형은 「イ」예요!',
    explanationJa: '4つの かどが すべて [直角/ちょっかく]の [四角形/しかくけい]（[長方形/ちょうほうけい]）は 「イ」 です！（オは [正方形/せいほうけい]）',
  },
  {
    id: 'geo-grid-seihokei',
    category: 'grid_find_shapes',
    badgeJa: 'テスト 4ばん · 正方形 さがし',
    badgeKo: '시험지 4번 · 모눈종이에서 정사각형 찾기',
    promptJa: 'ア から キ の [中/なか]で、「[正方形/せいほうけい]」は どれですか？',
    speakJa: 'ア から キ の なかで、せいほうけいは どれですか？',
    promptKo:
      '네 각이 모두 직각이고 네 변의 길이가 모두 같은 「正方形(정사각형)」을 골라보세요!',
    keyTerms: [
      { ja: '正方形', kana: 'せいほうけい', ko: '정사각형 (네 변 길이 같음)' },
      { ja: '同じ', kana: 'おなじ', ko: '같다' },
    ],
    diagram: { kind: 'grid_7', targetType: 'seihokei' },
    choices: ['オ', 'イ', 'ア', 'カ'],
    answer: 'オ',
    explanationKo:
      '가로 3칸·세로 3칸으로 4개의 변의 길이가 똑같은 정사각형(正方形)은 「オ」예요! (イ는 가로가 더 긴 직사각형)',
    explanationJa: 'たて 3マス、よこ 3マスで 4つの へんが [同/おな]じ [長/なが]さの 「オ」が [正方形/せいほうけい]です！',
  },
  {
    id: 'geo-grid-right-tri',
    category: 'grid_find_shapes',
    badgeJa: 'テスト 4ばん · 直角三角形 さがし',
    badgeKo: '시험지 4번 · 직각삼각형 찾기',
    promptJa: 'ア から キ の [中/なか]で、「[直角三角形/ちょっかくさんかくけい]」は どれですか？',
    speakJa: 'ア から キ の なかで、ちょっかくさんかくけいは どれですか？',
    promptKo:
      '직각(直角, 90°)인 모서리가 있는 「直角三角形(직각삼각형)」 2개를 골라보세요!',
    keyTerms: [
      { ja: '直角三角形', kana: 'ちょっかくさんかくけい', ko: '직각삼각형' },
      { ja: 'かど', kana: 'かど', ko: '모서리' },
    ],
    diagram: { kind: 'grid_7', targetType: 'chokkaku_sankakukei' },
    choices: ['エ と カ', 'ウ と キ', 'ア と オ', 'イ と オ'],
    answer: 'エ と カ',
    explanationKo:
      '모눈의 가로·세로줄이 반듯하게 만나는 직각(∟) 모서리가 있는 삼각형은 「エ」와 「カ」예요!',
    explanationJa: '[直角/ちょっかく]の かどが ある [三角形/さんかくけい]は 「エ」と「カ」 です！',
  },

  // [시험지 2장 왼쪽 위 - 색종이 접어서 자른 뒤 펼쳤을 때 어떤 사각형이 되는지 (아들이 三角形이라고 써서 틀린 문제!)]
  {
    id: 'geo-fold-paper-1',
    category: 'paper_folding',
    badgeJa: 'テスト 裏1ばん · 紙を おって ひらく',
    badgeKo: '시험지 뒷면 1번 · 색종이 접어 자르고 펼치기',
    promptJa:
      '[長方形/ちょうほうけい]の [紙/かみ]を ななめに おって、あまった ところを [切/き]りとります。[開/ひら]くと どんな [四角形/しかくけい]が できますか。',
    speakJa:
      'ちょうほうけいの かみを ななめに おって、あまった ところを きりとります。ひらくと どんな しかくけいが できますか。',
    promptKo:
      '직사각형 종이를 비스듬히 접어 남는 부분을 자른 뒤, 「다시 펼치면(ひらくと)」 어떤 사각형이 될까요?',
    keyTerms: [
      { ja: 'ひらくと', kana: 'ひらくと', ko: '펼치면 (접힌 상태가 아님!)' },
      { ja: '正方形', kana: 'せいほうけい', ko: '정사각형' },
    ],
    diagram: { kind: 'fold_paper' },
    choices: [
      '[正方形/せいほうけい] (정사각형)',
      '[三角形/さんかくけい] (삼각형)',
      '[長方形/ちょうほうけい] (직사각형)',
      '[直角三角形/ちょっかくさんかくけい] (직각삼각형)',
    ],
    answer: '[正方形/せいほうけい] (정사각형)',
    explanationKo:
      '접은 상태는 삼각형이지만 문제에서 「펼치면(ひらくと)」이라고 했어요! 펼치면 네 변의 길이가 모두 같은 「정사각형(正方形)」이 돼요!',
    explanationJa: 'おった ときは [三角形/さんかくけい]ですが、「[開/ひら]くと」 4つの へんが [同/おな]じ 「[正方形/せいほうけい]」に なります！',
  },

  // [시험지 2장 왼쪽 아래 - 직사각형의 둘레(まわりの 長さ) 또는 마주보는 변 (아들이 おなじ라고 써서 틀린 문제!)]
  {
    id: 'geo-perim-opposite-4cm',
    category: 'perimeter_calc',
    badgeJa: 'テスト 裏2ばん · 向かいあう へん',
    badgeKo: '시험지 뒷면 2번 · 마주 보는 변의 길이',
    promptJa:
      'この [四角形/しかくけい]は [長方形/ちょうほうけい]です。[上/うえ]の へんが 4cm のとき、[下/した]の へんの [長/なが]さは [何/なん]cm ですか。',
    speakJa:
      'この しかくけいは ちょうほうけいです。うえの へんが よんセンチメートルの とき、したの へんの ながさは なんセンチメートル ですか。',
    promptKo:
      '직사각형에서 위쪽 변이 4cm일 때, 마주 보는 아래쪽 변의 길이는 몇 cm일까요? (숫자로 답해요!)',
    keyTerms: [
      { ja: '長方形', kana: 'ちょうほうけい', ko: '직사각형' },
      { ja: '長さ', kana: 'ながさ', ko: '길이 (숫자+cm로 쓰기!)' },
    ],
    diagram: { kind: 'perimeter_rect', topCm: 4, sideCm: 2, askMode: 'opposite_side' },
    choices: ['4cm', 'おなじ (같다)', '2cm', '8cm'],
    answer: '4cm',
    explanationKo:
      '직사각형은 마주 보는 변의 길이가 같아요! 하지만 길이를 물어볼 때는 「おなじ(같다)」가 아니라 반드시 숫자 「4cm」로 써야 정답이에요!',
    explanationJa: '「おなじ」では なく、[数字/すうじ]と [単位/たんい]で 「4cm」 と [書/か]きます！',
  },
  {
    id: 'geo-perim-total-12cm',
    category: 'perimeter_calc',
    badgeJa: 'テスト 裏2ばん · まわりの 長さ',
    badgeKo: '시험지 뒷면 2번 · 직사각형 둘레의 길이',
    promptJa:
      'この [長方形/ちょうほうけい]の まわりの [長/なが]さは [何/なん]cm ですか。（よこ 4cm、たて 2cm）',
    speakJa:
      'この ちょうほうけいの まわりの ながさは なんセンチメートル ですか。',
    promptKo:
      '가로 4cm, 세로 2cm인 직사각형의 「둘레의 길이(まわりの 長さ = 네 변의 합)」는 몇 cm일까요?',
    keyTerms: [
      { ja: 'まわりの 長さ', kana: 'まわりの ながさ', ko: '둘레의 길이 (네 변의 합)' },
      { ja: 'たて / よこ', kana: 'たて / よこ', ko: '세로 / 가로' },
    ],
    diagram: { kind: 'perimeter_rect', topCm: 4, sideCm: 2, askMode: 'total_perimeter' },
    choices: ['12cm', '6cm', '8cm', '16cm'],
    answer: '12cm',
    explanationKo:
      '직사각형은 위·아래가 4cm씩, 왼쪽·오른쪽이 2cm씩이에요! 네 변을 모두 더하면 4 + 2 + 4 + 2 = 12cm 예요.',
    explanationJa: '4cm + 2cm + 4cm + 2cm = 12cm です！',
  },

  // [시험지 2장 오른쪽 3번 - 유미코가 직사각형을 점선으로 잘랐을 때 이유 설명하기 (直角の [かど]를 [へん]으로 써서 틀린 문제!)]
  {
    id: 'geo-cut-step1',
    category: 'cut_reason_word',
    badgeJa: 'テスト 裏3ばん① · 切った 形の 名前',
    badgeKo: '시험지 뒷면 3번① · 대각선으로 자른 세모 이름',
    promptJa:
      'ゆみこさんは [長方形/ちょうほうけい]の [紙/かみ]を、[点線/てんせん]で [切/き]ります。① できた [形/かたち]の [名前/なまえ]は？',
    speakJa:
      'ゆみこさんは ちょうほうけいの かみを、てんせんで きります。できた かたちの なまえを えらびましょう。',
    promptKo:
      '유미코가 직사각형 종이를 점선으로 잘랐어요. ① 만들어진 세모의 정확한 이름은? (촉음 っ 주의!)',
    keyTerms: [
      { ja: '直角三角形', kana: 'ちょっかくさんかくけい', ko: '직각삼각형 (작은 っ 꼭 쓰기!)' },
    ],
    diagram: { kind: 'cut_rectangle', askStep: 'shape_name' },
    choices: [
      '[直角三角形/ちょっかくさんかくけい]',
      '[三角形/さんかくけい]',
      '[正方形/せいほうけい]',
      '[長方形/ちょうほうけい]',
    ],
    answer: '[直角三角形/ちょっかくさんかくけい]',
    explanationKo:
      '아들이 맞혔던 문제예요! 직사각형을 대각선으로 자르면 직각 모서리가 있는 「直角三角形(ちょっかくさんかくけい)」이 돼요!',
    explanationJa: '大せいかい！「[直角三角形/ちょっかくさんかくけい]」です！',
  },
  {
    id: 'geo-cut-step2',
    category: 'cut_reason_word',
    badgeJa: 'テスト 裏3ばん② · わけを せつ明',
    badgeKo: '시험지 뒷면 3번② · 직각삼각형인 이유 설명하기',
    promptJa:
      '② わけを [説明/せつめい]します：『できた [形/かたち]は、[直角/ちょっかく]の 【 ❓ 】が ある [三角形/さんかくけい]だからです。』',
    speakJa:
      'できた かたちは、ちょっかくの なにが ある さんかくけいだからですか？',
    promptKo:
      '② 왜 직각삼각형인지 이유를 설명해요: 『직각인 【 ❓ 】가 있는 삼각형이기 때문입니다.』 빈칸에 알맞은 말은?',
    keyTerms: [
      { ja: '直角の かど', kana: 'ちょっかくの かど', ko: '직각인 모서리 (정답!)' },
      { ja: 'へん', kana: 'へん', ko: '변 (직각은 변이 아님!)' },
    ],
    diagram: { kind: 'cut_rectangle', askStep: 'reason_blank2' },
    choices: [
      'かど (모서리)',
      'へん (변)',
      '[直線/ちょくせん] (직선)',
      '[長/なが]さ (길이)',
    ],
    answer: 'かど (모서리)',
    explanationKo:
      '시험지에서 가장 아쉬웠던 문제예요! 직각(直角)은 선(へん)이 아니라 꺾인 모서리(かど)예요. 항상 「直角の かど(직각인 모서리)」라고 외워두면 백점!',
    explanationJa: '「[直角/ちょっかく]の へん」では なく、「[直角/ちょっかく]の かど」が セットです！',
  },
];

export function generateGeometryQuizRound(count = 8): GeometryProblem[] {
  const dynamicProblems: GeometryProblem[] = [
    {
      id: 'geo-perim-square-3cm',
      category: 'perimeter_calc',
      badgeJa: '応用 · 正方形の まわりの 長さ',
      badgeKo: '응용 · 정사각형의 둘레 구하기',
      promptJa:
        '1つの へんの [長/なが]さが 3cm の [正方形/せいほうけい]の まわりの [長/なが]さは [何/なん]cm ですか。',
      speakJa:
        'ひとつの へんの ながさが さんセンチメートルの せいほうけいの まわりの ながさは なんセンチメートル ですか。',
      promptKo:
        '한 변이 3cm인 정사각형의 둘레(まわりの 長さ = 네 변의 합)는 몇 cm일까요?',
      keyTerms: [
        { ja: '正方形', kana: 'せいほうけい', ko: '정사각형' },
        { ja: 'まわりの 長さ', kana: 'まわりの ながさ', ko: '둘레의 길이' },
      ],
      diagram: { kind: 'perimeter_rect', topCm: 3, sideCm: 3, askMode: 'total_perimeter' },
      choices: ['12cm', '6cm', '9cm', '3cm'],
      answer: '12cm',
      explanationKo:
        '정사각형(正方形)은 4개의 변의 길이가 모두 같아요! 따라서 3 + 3 + 3 + 3 = 12cm 예요.',
      explanationJa: '[正方形/せいほうけい]は 4つの へんが すべて 3cm なので、3 + 3 + 3 + 3 = 12cm です！',
    },
    {
      id: 'geo-grid-draw-rect',
      category: 'grid_find_shapes',
      badgeJa: 'テスト 6ばん · 方がん紙の 作図',
      badgeKo: '시험지 6번 · 모눈종이 가로·세로 읽기',
      promptJa:
        '1マスが 1cm の [方眼紙/ほうがんし]に、「たて 3cm、よこ 7cm の [長方形/ちょうほうけい]」を [書/か]きました。[上/うえ]の へんは [何/なん]cm ですか？',
      speakJa:
        'たて さんセンチメートル、よこ ななセンチメートルの ちょうほうけいを かきました。うえの へんは なんセンチメートル ですか？',
      promptKo:
        '세로(たて) 3cm, 가로(よこ) 7cm인 직사각형을 그렸어요. 위쪽 가로 변은 몇 cm일까요?',
      keyTerms: [
        { ja: 'たて', kana: 'たて', ko: '세로 (위아래)' },
        { ja: 'よこ', kana: 'よこ', ko: '가로 (좌우)' },
      ],
      diagram: { kind: 'grid_draw', shapeType: 'chohokei', tateCm: 3, yokoCm: 7 },
      choices: ['7cm (7칸)', '3cm (3칸)', '10cm (10칸)', '20cm (20칸)'],
      answer: '7cm (7칸)',
      explanationKo:
        '「たて」는 세로 3cm, 「よこ」는 가로 7cm예요! 위쪽 변은 가로 변이므로 7cm 예요!',
      explanationJa: '「たて」は 3cm、「よこ（[上/うえ]の へん）」は 7cm です！',
    },
  ];

  const allPool = [...BASE_GEOMETRY_PROBLEMS, ...dynamicProblems];
  const shuffledChoices = allPool.map((prob) => {
    const copy = [...prob.choices];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return { ...prob, choices: copy };
  });

  return shuffledChoices.slice(0, Math.min(count, shuffledChoices.length));
}
