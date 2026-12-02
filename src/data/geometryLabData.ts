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
  {
    id: 'geo-hen-1',
    category: 'vertex_side',
    badgeJa: 'へん と ちょう点',
    badgeKo: '변과 꼭짓점',
    promptJa: '[矢印/やじるし]が さして いる [直線/ちょくせん]の [名前/なまえ]は [何/なん]ですか？',
    speakJa: 'やじるしが さして いる ちょくせんの なまえは なんですか？',
    promptKo: '화살표가 가리키는 「곧은 선」의 이름은?',
    keyTerms: [
      { ja: 'へん', kana: 'へん', ko: '변 (곧은 선)' },
      { ja: 'ちょう点', kana: 'ちょうてん', ko: '꼭짓점 (뾰족한 점)' },
    ],
    diagram: { kind: 'vertex_side', highlightTarget: 'hen' },
    choices: ['へん (변)', '[ちょう点/ちょうてん] (꼭짓점)', '[直角/ちょっかく] (직각)', 'かど (모서리)'],
    answer: 'へん (변)',
    explanationKo:
      '도형을 둘러싼 곧은 선은 「へん(변)」이에요! 뾰족한 끝점은 「ちょう点(꼭짓점)」이랍니다.',
    explanationJa: 'まわりの [直線/ちょくせん]は 「へん」 です！',
  },
  {
    id: 'geo-choten-1',
    category: 'vertex_side',
    badgeJa: 'へん と ちょう点',
    badgeKo: '변과 꼭짓점',
    promptJa: '[矢印/やじるし]が さして いる とがった かどの [名前/なまえ]は [何/なん]ですか？',
    speakJa: 'やじるしが さして いる とがった かどの なまえは なんですか？',
    promptKo: '화살표가 가리키는 「뾰족한 점」의 이름은?',
    keyTerms: [
      { ja: 'ちょう点', kana: 'ちょうてん', ko: '꼭짓점 (뾰족한 점)' },
      { ja: 'へん', kana: 'へん', ko: '변 (곧은 선)' },
    ],
    diagram: { kind: 'vertex_side', highlightTarget: 'choten' },
    choices: ['[ちょう点/ちょうてん] (꼭짓점)', 'へん (변)', '[直線/ちょくせん] (직선)', '[正方形/せいほうけい] (정사각형)'],
    answer: '[ちょう点/ちょうてん] (꼭짓점)',
    explanationKo:
      '뾰족한 모서리 끝점은 「ちょう点(꼭짓점)」이에요!',
    explanationJa: 'かどの [点/てん]は 「ちょう点（ちょうてん）」 です！',
  },

  {
    id: 'geo-classify-tri',
    category: 'classify_shapes',
    badgeJa: '三角形 さがし',
    badgeKo: '삼각형 찾기',
    promptJa: '[三角形/さんかくけい]は どれですか。ア から カ で すべて えらびましょう。',
    speakJa: 'さんかくけいは どれですか。ア から カ で すべて えらびましょう。',
    promptKo: '그림에서 「삼각형」을 모두 고른 것은?',
    keyTerms: [
      { ja: '三角形', kana: 'さんかくけい', ko: '삼각형' },
      { ja: '直線', kana: 'ちょくせん', ko: '직선' },
    ],
    diagram: { kind: 'classify_6', targetType: 'triangle' },
    choices: ['オ と カ', 'カ だけ', 'ア と オ と カ', 'イ と ウ'],
    answer: 'オ と カ',
    explanationKo:
      'ア는 모서리가 둥글고, ウ는 선이 끊어져 있어요. 곧은 직선 3개로 둘러싸인 삼각형은 「オ」와 「カ」 2개예요!',
    explanationJa: '3[本/ほん]の [直線/ちょくせん]で かこまれた [形/かたち]は 「オ」と「カ」の 2つです！',
  },
  {
    id: 'geo-classify-quad',
    category: 'classify_shapes',
    badgeJa: '四角形 さがし',
    badgeKo: '사각형 찾기',
    promptJa: '[四角形/しかくけい]は どれですか。ア から カ で えらびましょう。',
    speakJa: 'しかくけいは どれですか。ア から カ で えらびましょう。',
    promptKo: '그림에서 「사각형」을 골라보세요!',
    keyTerms: [
      { ja: '四角形', kana: 'しかくけい', ko: '사각형' },
      { ja: '直線', kana: 'ちょくせん', ko: '직선' },
    ],
    diagram: { kind: 'classify_6', targetType: 'quadrilateral' },
    choices: ['イ', 'イ と エ', 'エ', 'ウ'],
    answer: 'イ',
    explanationKo:
      'エ는 선이 휘어져 있어서 사각형이 아니에요! 곧은 선 4개로 둘러싸인 사각형은 「イ」뿐이에요.',
    explanationJa: 'エは [線/せん]が まがって います。4[本/ほん]の [直線/ちょくせん]で かこまれた [四角形/しかくけい]は 「イ」 です！',
  },

  {
    id: 'geo-setsquare-both',
    category: 'set_square_right_angle',
    badgeJa: '三角じょうぎの 直角',
    badgeKo: '삼각자의 직각 찾기',
    promptJa: '[下/した]の [三角/さんかく]じょうぎで、[直角/ちょっかく]の かどは どれですか。',
    speakJa: 'したの さんかくじょうぎで、ちょっかくの かどは どれですか。',
    promptKo: '두 삼각자에서 「직각」인 모서리는?',
    keyTerms: [
      { ja: '三角じょうぎ', kana: 'さんかくじょうぎ', ko: '삼각자' },
      { ja: '直角', kana: 'ちょっかく', ko: '직각' },
    ],
    diagram: { kind: 'set_square', variant: 'both' },
    choices: ['イ と エ', 'ア と エ', 'イ と オ', 'ウ と カ'],
    answer: 'イ と エ',
    explanationKo:
      '왼쪽 삼각자는 「イ」, 오른쪽 삼각자는 맨 위 「エ」가 반듯한 직각이에요!',
    explanationJa: '[左/ひだり]の [三角/さんかく]じょうぎは 「イ」、[右/みぎ]の [三角/さんかく]じょうぎは 「エ」が [直角/ちょっかく]です！',
  },

  {
    id: 'geo-grid-chohokei',
    category: 'grid_find_shapes',
    badgeJa: '長方形 さがし',
    badgeKo: '직사각형 찾기',
    promptJa: 'ア から キ の [中/なか]で、「[長方形/ちょうほうけい]」は どれですか？',
    speakJa: 'ア から キ の なかで、ちょうほうけいは どれですか？',
    promptKo: '모눈종이에서 「직사각형」을 골라보세요!',
    keyTerms: [
      { ja: '長方形', kana: 'ちょうほうけい', ko: '직사각형' },
      { ja: '直角', kana: 'ちょっかく', ko: '직각' },
    ],
    diagram: { kind: 'grid_7', targetType: 'chohokei' },
    choices: ['イ', 'ウ', 'ア', 'オ'],
    answer: 'イ',
    explanationKo:
      '네 모서리가 모두 직각이고 가로 4칸·세로 3칸인 직사각형은 「イ」예요!',
    explanationJa: '4つの かどが すべて [直角/ちょっかく]の [長方形/ちょうほうけい]は 「イ」 です！',
  },
  {
    id: 'geo-grid-seihokei',
    category: 'grid_find_shapes',
    badgeJa: '正方形 さがし',
    badgeKo: '정사각형 찾기',
    promptJa: 'ア から キ の [中/なか]で、「[正方形/せいほうけい]」は どれですか？',
    speakJa: 'ア から キ の なかで、せいほうけいは どれですか？',
    promptKo: '모눈종이에서 「정사각형」을 골라보세요!',
    keyTerms: [
      { ja: '正方形', kana: 'せいほうけい', ko: '정사각형' },
      { ja: '同じ', kana: 'おなじ', ko: '같다' },
    ],
    diagram: { kind: 'grid_7', targetType: 'seihokei' },
    choices: ['オ', 'イ', 'ア', 'カ'],
    answer: 'オ',
    explanationKo:
      '가로 3칸·세로 3칸으로 4개의 변의 길이가 똑같은 정사각형은 「オ」예요!',
    explanationJa: 'たて 3マス、よこ 3マスで 4つの へんが [同/おな]じ [長/なが]さの 「オ」が [正方形/せいほうけい]です！',
  },
  {
    id: 'geo-grid-right-tri',
    category: 'grid_find_shapes',
    badgeJa: '直角三角形 さがし',
    badgeKo: '직각삼각형 찾기',
    promptJa: 'ア から キ の [中/なか]で、「[直角三角形/ちょっかくさんかくけい]」は どれですか？',
    speakJa: 'ア から キ の なかで、ちょっかくさんかくけいは どれですか？',
    promptKo: '모눈종이에서 「직각삼각형」 2개를 골라보세요!',
    keyTerms: [
      { ja: '直角三角形', kana: 'ちょっかくさんかくけい', ko: '직각삼각형' },
      { ja: 'かど', kana: 'かど', ko: '모서리' },
    ],
    diagram: { kind: 'grid_7', targetType: 'chokkaku_sankakukei' },
    choices: ['エ と カ', 'ウ と キ', 'ア と オ', 'イ と オ'],
    answer: 'エ と カ',
    explanationKo:
      '모눈의 가로·세로줄이 반듯하게 만나는 직각 모서리가 있는 삼각형은 「エ」와 「カ」예요!',
    explanationJa: '[直角/ちょっかく]の かどが ある [三角形/さんかくけい]は 「エ」と「カ」 です！',
  },

  {
    id: 'geo-fold-paper-1',
    category: 'paper_folding',
    badgeJa: '紙を おって ひらく',
    badgeKo: '색종이 접어 펼치기',
    promptJa:
      '[長方形/ちょうほうけい]の [紙/かみ]を ななめに おって、あまった ところを [切/き]りとります。[開/ひら]くと どんな [四角形/しかくけい]が できますか。',
    speakJa:
      'ちょうほうけいの かみを ななめに おって、あまった ところを きりとります。ひらくと どんな しかくけいが できますか。',
    promptKo: '직사각형 종이를 접어 남는 부분을 자른 뒤, 「펼치면」 어떤 사각형이 될까요?',
    keyTerms: [
      { ja: 'ひらくと', kana: 'ひらくと', ko: '펼치면' },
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
      '접은 상태는 삼각형이지만 「펼치면」 네 변의 길이가 모두 같은 「정사각형」이 돼요!',
    explanationJa: '「[開/ひら]くと」 4つの へんが [同/おな]じ 「[正方形/せいほうけい]」に なります！',
  },

  {
    id: 'geo-perim-opposite-4cm',
    category: 'perimeter_calc',
    badgeJa: '向かいあう へん',
    badgeKo: '마주 보는 변의 길이',
    promptJa:
      'この [四角形/しかくけい]は [長方形/ちょうほうけい]です。[上/うえ]の へんが 4cm のとき、[下/した]の へんの [長/なが]さは [何/なん]cm ですか。',
    speakJa:
      'この しかくけいは ちょうほうけいです。うえの へんが よんセンチメートルの とき、したの へんの ながさは なんセンチメートル ですか。',
    promptKo: '직사각형에서 위쪽 변이 4cm일 때, 아래쪽 변의 길이는 몇 cm일까요?',
    keyTerms: [
      { ja: '長方形', kana: 'ちょうほうけい', ko: '직사각형' },
      { ja: '長さ', kana: 'ながさ', ko: '길이' },
    ],
    diagram: { kind: 'perimeter_rect', topCm: 4, sideCm: 2, askMode: 'opposite_side' },
    choices: ['4cm', 'おなじ (같다)', '2cm', '8cm'],
    answer: '4cm',
    explanationKo:
      '직사각형은 마주 보는 변의 길이가 같아요! 길이를 물어볼 때는 숫자 「4cm」로 답해요.',
    explanationJa: '「おなじ」では なく、[数字/すうじ]で 「4cm」 と [書/か]きます！',
  },
  {
    id: 'geo-perim-total-12cm',
    category: 'perimeter_calc',
    badgeJa: 'まわりの 長さ',
    badgeKo: '직사각형 둘레 구하기',
    promptJa:
      'この [長方形/ちょうほうけい]の まわりの [長/なが]さは [何/なん]cm ですか。（よこ 4cm、たて 2cm）',
    speakJa:
      'この ちょうほうけいの まわりの ながさは なんセンチメートル ですか。',
    promptKo: '가로 4cm, 세로 2cm인 직사각형의 둘레는 몇 cm일까요?',
    keyTerms: [
      { ja: 'まわりの 長さ', kana: 'まわりの ながさ', ko: '둘레의 길이' },
      { ja: 'たて / よこ', kana: 'たて / よこ', ko: '세로 / 가로' },
    ],
    diagram: { kind: 'perimeter_rect', topCm: 4, sideCm: 2, askMode: 'total_perimeter' },
    choices: ['12cm', '6cm', '8cm', '16cm'],
    answer: '12cm',
    explanationKo:
      '네 변을 모두 더하면 4 + 2 + 4 + 2 = 12cm 예요.',
    explanationJa: '4cm + 2cm + 4cm + 2cm = 12cm です！',
  },

  {
    id: 'geo-cut-step1',
    category: 'cut_reason_word',
    badgeJa: '切った 形の 名前',
    badgeKo: '자른 도형 이름',
    promptJa:
      'ゆみこさんは [長方形/ちょうほうけい]の [紙/かみ]を、[点線/てんせん]で [切/き]ります。できた [形/かたち]の [名前/なまえ]は？',
    speakJa:
      'ゆみこさんは ちょうほうけいの かみを、てんせんで きります。できた かたちの なまえを えらびましょう。',
    promptKo: '유미코가 직사각형 종이를 점선으로 잘랐어요. 만들어진 도형의 이름은?',
    keyTerms: [
      { ja: '直角三角形', kana: 'ちょっかくさんかくけい', ko: '직각삼각형' },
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
      '직사각형을 대각선으로 자르면 직각 모서리가 있는 「직각삼각형(直角三角形)」이 돼요!',
    explanationJa: '「[直角三角形/ちょっかくさんかくけい]」です！',
  },
  {
    id: 'geo-cut-step2',
    category: 'cut_reason_word',
    badgeJa: 'わけを せつ明',
    badgeKo: '이유 설명하기',
    promptJa:
      'わけを [説明/せつめい]します：『できた [形/かたち]は、[直角/ちょっかく]の 【 ❓ 】が ある [三角形/さんかくけい]だからです。』',
    speakJa:
      'できた かたちは、ちょっかくの なにが ある さんかくけいだからですか？',
    promptKo: '『직각인 【 ❓ 】가 있는 삼각형이기 때문입니다.』 빈칸에 알맞은 말은?',
    keyTerms: [
      { ja: '直角の かど', kana: 'ちょっかくの かど', ko: '직각인 모서리' },
      { ja: 'へん', kana: 'へん', ko: '변' },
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
      '직각(直角)은 선(へん)이 아니라 모서리(かど)예요. 「直角の かど」가 정답!',
    explanationJa: '「[直角/ちょっかく]の かど」が せいかいです！',
  },
];

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function buildNumericChoices(answerNum: number, candidates: number[], suffix = 'cm'): string[] {
  const unique = new Set<number>([answerNum]);
  for (const n of candidates) {
    if (n > 0 && unique.size < 4) unique.add(n);
  }
  let offset = 1;
  while (unique.size < 4) {
    if (answerNum + offset > 0) unique.add(answerNum + offset);
    if (unique.size < 4 && answerNum - offset > 0) unique.add(answerNum - offset);
    offset++;
  }
  return Array.from(unique).map((n) => `${n}${suffix}`);
}

export function generateGeometryQuizRound(count = 8): GeometryProblem[] {
  const pickFromBase = (id: string): GeometryProblem =>
    BASE_GEOMETRY_PROBLEMS.find((p) => p.id === id) ?? BASE_GEOMETRY_PROBLEMS[0];

  // 1. 변(へん)과 꼭짓점(ちょう点) 랜덤 택 1
  const vertexProblem = pickFromBase(pickRandom(['geo-hen-1', 'geo-choten-1']));

  // 2. 도형 분류(삼각형 vs 사각형) 랜덤 택 1
  const classifyProblem = pickFromBase(pickRandom(['geo-classify-tri', 'geo-classify-quad']));

  // 3. 삼각자 직각 찾기 (왼쪽 イ / 오른쪽 エ / 둘 다)
  const setSquareVariant = pickRandom(['left', 'right', 'both'] as const);
  const setSquareProblem: GeometryProblem =
    setSquareVariant === 'both'
      ? pickFromBase('geo-setsquare-both')
      : setSquareVariant === 'left'
      ? {
          id: `geo-setsquare-left-${Math.random().toString(36).slice(2, 6)}`,
          category: 'set_square_right_angle',
          badgeJa: '三角じょうぎの 直角',
          badgeKo: '왼쪽 삼각자의 직각',
          promptJa:
            '[左/ひだり]の [三角/さんかく]じょうぎで、[直角/ちょっかく]に なって いる かどは どれですか？',
          speakJa: 'ひだりの さんかくじょうぎで、ちょっかくに なって いる かどは どれですか？',
          promptKo: '왼쪽 삼각자에서 「직각」인 모서리는?',
          keyTerms: [{ ja: '直角', kana: 'ちょっかく', ko: '직각 (90도 반듯한 모서리)' }],
          diagram: { kind: 'set_square', variant: 'left' },
          choices: ['イ', 'ア', 'ウ', 'ア と ウ'],
          answer: 'イ',
          explanationKo:
            '왼쪽 삼각자에서 네모(∟) 표시가 딱 들어맞는 반듯한 모서리는 「イ」예요!',
          explanationJa: '[左/ひだり]の [三角/さんかく]じょうぎの [直角/ちょっかく]は 「イ」 です！',
        }
      : {
          id: `geo-setsquare-right-${Math.random().toString(36).slice(2, 6)}`,
          category: 'set_square_right_angle',
          badgeJa: '三角じょうぎの 直角',
          badgeKo: '오른쪽 삼각자의 직각',
          promptJa:
            '[右/みぎ]の [三角/さんかく]じょうぎで、[直角/ちょっかく]に なって いる かどは どれですか？',
          speakJa: 'みぎの さんかくじょうぎで、ちょっかくに なって いる かどは どれですか？',
          promptKo: '오른쪽 삼각자에서 「직각」인 모서리는?',
          keyTerms: [{ ja: '直角', kana: 'ちょっかく', ko: '직각 (90도 반듯한 모서리)' }],
          diagram: { kind: 'set_square', variant: 'right' },
          choices: ['エ', 'オ', 'カ', 'オ と カ'],
          answer: 'エ',
          explanationKo:
            '오른쪽 삼각자에서 꼭대기에 있는 「エ」가 반듯한 「직각(直角)」이에요!',
          explanationJa: '[右/みぎ]の [三角/さんかく]じょうぎの [直角/ちょっかく]は 「エ」 です！',
        };

  // 4. 모눈종이 도형 찾기 (직사각형 / 정사각형 / 직각삼각형 중 랜덤)
  const gridFindProblem = pickFromBase(
    pickRandom(['geo-grid-chohokei', 'geo-grid-seihokei', 'geo-grid-right-tri'])
  );

  // 5. 색종이 접어 자르기 (도형 이름 or 정사각형인 이유 질문 랜덤)
  const foldAskReason = Math.random() < 0.5;
  const foldProblem: GeometryProblem = foldAskReason
    ? {
        id: `geo-fold-reason-${Math.random().toString(36).slice(2, 6)}`,
        category: 'paper_folding',
        badgeJa: 'せい方形に なる わけ',
        badgeKo: '정사각형이 되는 이유',
        promptJa:
          '[長方形/ちょうほうけい]の [紙/かみ]を [図/ず]のように [折/お]って [切/き]ると [正方形/せいほうけい]に なります。なぜですか？',
        speakJa:
          'ちょうほうけいの かみを おって きると せいほうけいに なります。なぜですか？',
        promptKo:
          '직사각형 종이를 접어 자른 뒤 펼치면 「정사각형」이 되는 이유는?',
        keyTerms: [
          { ja: '正方形', kana: 'せいほうけい', ko: '정사각형 (네 변의 길이가 같음)' },
        ],
        diagram: { kind: 'fold_paper' },
        choices: [
          '4つの へんの [長/なが]さが すべて [同/おな]じだから',
          'へんが 3つ しか ないから',
          '[直角/ちょっかく]が 1つ しか ないから',
          'かどが 丸く なって いるから',
        ],
        answer: '4つの へんの [長/なが]さが すべて [同/おな]じだから',
        explanationKo:
          '접어서 길이를 똑같이 맞췄기 때문에 4개의 모서리가 모두 직각이고 「4개의 변 길이가 모두 같은」 정사각형이 돼요!',
        explanationJa: '4つの かどが [直角/ちょっかく]で、4つの へんの [長/なが]さが すべて [同/おな]じだからです！',
      }
    : pickFromBase('geo-fold-paper-1');

  // 6. 동적 직사각형 문제 (매번 가로/세로 숫자 + 질문 유형 랜덤)
  const rectTop = pickRandom([3, 4, 5, 6, 7, 8]);
  const rectSide = pickRandom([2, 3, 4, 5].filter((n) => n !== rectTop));
  const askOpposite = Math.random() < 0.45;
  const rectTotal = (rectTop + rectSide) * 2;
  const dynamicRectProblem: GeometryProblem = askOpposite
    ? {
        id: `geo-dyn-rect-opp-${rectTop}x${rectSide}`,
        category: 'perimeter_calc',
        badgeJa: 'むかいあう へん',
        badgeKo: '마주 보는 변의 길이',
        promptJa: `[長方形/ちょうほうけい]の よこが ${rectTop}cm、たてが ${rectSide}cm のとき、[下/した]の へんは [何/なん]cm ですか？`,
        speakJa: `ちょうほうけいの よこが ${rectTop}センチメートル、たてが ${rectSide}センチメートルの とき、したの へんは なんセンチメートル ですか？`,
        promptKo: `가로 ${rectTop}cm, 세로 ${rectSide}cm인 직사각형에서 「아래쪽 변」은 몇 cm일까요?`,
        keyTerms: [
          { ja: 'むかいあう へん', kana: 'むかいあう へん', ko: '마주 보는 변 (길이 같음)' },
        ],
        diagram: { kind: 'perimeter_rect', topCm: rectTop, sideCm: rectSide, askMode: 'opposite_side' },
        choices: buildNumericChoices(rectTop, [rectSide, rectTop + rectSide, rectTotal]),
        answer: `${rectTop}cm`,
        explanationKo: `직사각형은 마주 보는 변의 길이가 같아요! 위쪽이 ${rectTop}cm이므로 아래쪽도 ${rectTop}cm예요.`,
        explanationJa: `[長方形/ちょうほうけい]の むかいあう へんは [同/おな]じ ${rectTop}cm です！`,
      }
    : {
        id: `geo-dyn-rect-perim-${rectTop}x${rectSide}`,
        category: 'perimeter_calc',
        badgeJa: 'まわりの 長さ',
        badgeKo: '직사각형 둘레 구하기',
        promptJa: `よこ ${rectTop}cm、たて ${rectSide}cm の [長方形/ちょうほうけい]の まわりの [長/なが]さは [何/なん]cm ですか？`,
        speakJa: `よこ ${rectTop}センチメートル、たて ${rectSide}センチメートルの ちょうほうけいの まわりの ながさは なんセンチメートル ですか？`,
        promptKo: `가로 ${rectTop}cm, 세로 ${rectSide}cm인 직사각형의 둘레는 몇 cm일까요?`,
        keyTerms: [
          { ja: 'まわりの 長さ', kana: 'まわりの ながさ', ko: '둘레의 길이 (4개 변 모두 더하기)' },
        ],
        diagram: { kind: 'perimeter_rect', topCm: rectTop, sideCm: rectSide, askMode: 'total_perimeter' },
        choices: buildNumericChoices(rectTotal, [rectTop + rectSide, rectTop * 2 + rectSide, rectTotal + 2]),
        answer: `${rectTotal}cm`,
        explanationKo: `직사각형의 둘레는 네 변을 모두 더해요! ${rectTop} + ${rectSide} + ${rectTop} + ${rectSide} = ${rectTotal}cm예요.`,
        explanationJa: `${rectTop} + ${rectSide} + ${rectTop} + ${rectSide} = ${rectTotal}cm です！`,
      };

  // 7. 동적 정사각형 둘레 문제 (매번 한 변 길이 랜덤)
  const sqSide = pickRandom([2, 3, 4, 5, 6, 7]);
  const sqTotal = sqSide * 4;
  const dynamicSquareProblem: GeometryProblem = {
    id: `geo-dyn-sq-perim-${sqSide}`,
    category: 'perimeter_calc',
    badgeJa: '正方形の まわりの 長さ',
    badgeKo: '정사각형 둘레 구하기',
    promptJa: `1つの へんの [長/なが]さが ${sqSide}cm の [正方形/せいほうけい]の まわりの [長/なが]さは [何/なん]cm ですか？`,
    speakJa: `ひとつの へんの ながさが ${sqSide}センチメートルの せいほうけいの まわりの ながさは なんセンチメートル ですか？`,
    promptKo: `한 변이 ${sqSide}cm인 정사각형의 둘레는 몇 cm일까요?`,
    keyTerms: [
      { ja: '正方形', kana: 'せいほうけい', ko: '정사각형' },
      { ja: 'まわりの 長さ', kana: 'まわりの ながさ', ko: '둘레의 길이' },
    ],
    diagram: { kind: 'perimeter_rect', topCm: sqSide, sideCm: sqSide, askMode: 'total_perimeter' },
    choices: buildNumericChoices(sqTotal, [sqSide * 2, sqSide * 3, sqSide]),
    answer: `${sqTotal}cm`,
    explanationKo: `정사각형은 4개의 변이 모두 ${sqSide}cm예요! ${sqSide} + ${sqSide} + ${sqSide} + ${sqSide} = ${sqTotal}cm예요.`,
    explanationJa: `[正方形/せいほうけい]は 4つの へんが すべて ${sqSide}cm なので、${sqTotal}cm です！`,
  };

  // 8. 동적 모눈종이 가로·세로·둘레 문제 (매번 칸 수 + 질문 랜덤)
  const gridTate = pickRandom([2, 3]);
  const gridYoko = pickRandom([4, 5, 6, 7, 8]);
  const gridPerim = (gridTate + gridYoko) * 2;
  const gridAskMode = pickRandom(['yoko', 'tate', 'perim'] as const);
  const dynamicGridDrawProblem: GeometryProblem =
    gridAskMode === 'yoko'
      ? {
          id: `geo-dyn-grid-yoko-${gridTate}x${gridYoko}`,
          category: 'grid_find_shapes',
          badgeJa: '方がん紙の よこ',
          badgeKo: '모눈종이 가로 길이',
          promptJa: `1マスが 1cm の [方眼紙/ほうがんし]に [長方形/ちょうほうけい]を [書/か]きました。[下/した]の へんは [何/なん]cm ですか？ マスを かぞえましょう。`,
          speakJa: `ほうがんしに かいた ちょうほうけいの したの へんは なんセンチメートル ですか？ マスを かぞえましょう。`,
          promptKo: `모눈종이에 그린 직사각형의 아래쪽 변은 몇 cm일까요? 칸을 세어 보세요! (1칸 = 1cm)`,
          keyTerms: [
            { ja: 'たて', kana: 'たて', ko: '세로 (위아래)' },
            { ja: 'よこ', kana: 'よこ', ko: '가로 (좌우)' },
          ],
          diagram: { kind: 'grid_draw', shapeType: 'chohokei', tateCm: gridTate, yokoCm: gridYoko },
          choices: buildNumericChoices(gridYoko, [gridTate, gridTate + gridYoko, gridPerim], 'cm'),
          answer: `${gridYoko}cm`,
          explanationKo: `가로(よこ)가 ${gridYoko}cm이므로 위쪽과 아래쪽 가로 변은 모두 ${gridYoko}cm예요!`,
          explanationJa: `よこ（[下/した]の へん）は ${gridYoko}cm です！`,
        }
      : gridAskMode === 'tate'
      ? {
          id: `geo-dyn-grid-tate-${gridTate}x${gridYoko}`,
          category: 'grid_find_shapes',
          badgeJa: '方がん紙の たて',
          badgeKo: '모눈종이 세로 길이',
          promptJa: `1マスが 1cm の [方眼紙/ほうがんし]に [長方形/ちょうほうけい]を [書/か]きました。[右/みぎ]の へんは [何/なん]cm ですか？ マスを かぞえましょう。`,
          speakJa: `ほうがんしに かいた ちょうほうけいの みぎの へんは なんセンチメートル ですか？ マスを かぞえましょう。`,
          promptKo: `모눈종이에 그린 직사각형의 오른쪽 변은 몇 cm일까요? 칸을 세어 보세요! (1칸 = 1cm)`,
          keyTerms: [
            { ja: 'たて', kana: 'たて', ko: '세로 (위아래)' },
            { ja: 'よこ', kana: 'よこ', ko: '가로 (좌우)' },
          ],
          diagram: { kind: 'grid_draw', shapeType: 'chohokei', tateCm: gridTate, yokoCm: gridYoko },
          choices: buildNumericChoices(gridTate, [gridYoko, gridTate + gridYoko, gridPerim], 'cm'),
          answer: `${gridTate}cm`,
          explanationKo: `세로(たて)가 ${gridTate}cm이므로 왼쪽과 오른쪽 세로 변은 모두 ${gridTate}cm예요!`,
          explanationJa: `たて（[右/みぎ]の へん）は ${gridTate}cm です！`,
        }
      : {
          id: `geo-dyn-grid-perim-${gridTate}x${gridYoko}`,
          category: 'grid_find_shapes',
          badgeJa: '方がん紙の まわり',
          badgeKo: '모눈종이 직사각형 둘레',
          promptJa: `1マスが 1cm の [方眼紙/ほうがんし]に [書/か]いた [長方形/ちょうほうけい]の まわりの [長/なが]さは [何/なん]cm ですか？`,
          speakJa: `ほうがんしに かいた ちょうほうけいの まわりの ながさは なんセンチメートル ですか？`,
          promptKo: `모눈종이에 그린 직사각형의 둘레는 몇 cm일까요? 칸을 세어 보세요! (1칸 = 1cm)`,
          keyTerms: [
            { ja: 'まわりの 長さ', kana: 'まわりの ながさ', ko: '둘레의 길이' },
          ],
          diagram: { kind: 'grid_draw', shapeType: 'chohokei', tateCm: gridTate, yokoCm: gridYoko },
          choices: buildNumericChoices(gridPerim, [gridTate + gridYoko, gridYoko * 2 + gridTate, gridYoko]),
          answer: `${gridPerim}cm`,
          explanationKo: `${gridTate} + ${gridYoko} + ${gridTate} + ${gridYoko} = ${gridPerim}cm예요!`,
          explanationJa: `${gridTate} + ${gridYoko} + ${gridTate} + ${gridYoko} = ${gridPerim}cm です！`,
        };

  // 9. 서술형 이유 설명 문제 (대각선 자르기 이름/이유 랜덤 택 1)
  const cutProblem = pickFromBase(pickRandom(['geo-cut-step1', 'geo-cut-step2']));

  const dynamicPool: GeometryProblem[] = [
    vertexProblem,
    classifyProblem,
    setSquareProblem,
    gridFindProblem,
    foldProblem,
    dynamicRectProblem,
    dynamicSquareProblem,
    dynamicGridDrawProblem,
    cutProblem,
  ];

  const shuffledPool = shuffleArray(dynamicPool).map((prob) => ({
    ...prob,
    choices: shuffleArray(prob.choices),
  }));

  return shuffledPool.slice(0, Math.min(count, shuffledPool.length));
}
