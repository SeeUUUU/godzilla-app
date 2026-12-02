export interface AdventureChoice {
  id: string;
  label: string;
  icon: string;
}

export interface AdventureMission {
  id: string;
  page: number;
  word: string;
  title: string;
  text: string;
  hint: string;
  action: string;
  scene: string;
  goal: string;
  story: string;
  deliverIcon?: string;
  choices: AdventureChoice[];
}

const movementChoices: AdventureChoice[] = [
  { id: 'walk', label: '歩く', icon: '🚶 걷기' },
  { id: 'run', label: '走る', icon: '🏃 달리기' },
  { id: 'stop', label: '止まる', icon: '✋ 멈추기' },
];

const moves = [
  {
    action: 'walk',
    word: '歩く',
    texts: ['あるいてね！', 'ゆっくり あるいてね！', 'あるいて ください！'],
    hint: '걸어서 이동해 주세요.',
  },
  {
    action: 'run',
    word: '走る',
    texts: ['はしってね！', 'はしって ください！', 'げんきに はしってね！'],
    hint: '안전한 운동장에서 힘차게 달려 주세요.',
  },
  {
    action: 'stop',
    word: '止まる',
    texts: ['とまってね！', 'ここで とまってね！', 'とまって ください！'],
    hint: '그 자리에서 멈춰 주세요.',
  },
];

const places = [
  { title: '친구와 만나는 길', goal: '🐱', story: '친구가 기다리고 있어요. 안내를 듣고 알맞게 움직여 봐요!' },
  { title: '운동장 놀이 시간', goal: '⚽', story: '넓고 안전한 운동장이에요. 고질라와 함께 움직여 볼까요?' },
  { title: '학교 앞 작은 공원', goal: '🌳', story: '공원에서 동작 퀴즈가 열렸어요. 어떤 행동을 해야 할까요?' },
];

// Vocabulary and source-image numbers checked against the school word bank (SCHOOL_WORDS).
const items = [
  { page: 4, word: '雪', kana: 'ゆき', emoji: '❄️', meaning: '눈', title: '겨울 하늘의 선물', story: '하얀 눈 결정 카드를 찾는 친구가 있어요!' },
  { page: 4, word: '顔', kana: 'かお', emoji: '🙂', meaning: '얼굴', title: '웃는 얼굴 카드', story: '반짝이는 웃는 얼굴 카드를 골라 전해 줘요.' },
  { page: 8, word: '雪だるま', kana: 'ゆきだるま', emoji: '⛄', meaning: '눈사람', title: '귀여운 눈사람', story: '겨울 친구 눈사람 그림 카드를 찾아볼까요?' },
  { page: 11, word: '絵', kana: 'え', emoji: '🖼️', meaning: '그림', title: '미술 시간 작품', story: '멋진 그림 액자 카드를 친구에게 건네줘요.' },
  { page: 20, word: '海', kana: 'うみ', emoji: '🌊', meaning: '바다', title: '푸른 바다 여행', story: '시원한 파도가 치는 바다 카드를 골라 주세요.' },
  { page: 21, word: '雲', kana: 'くも', emoji: '☁️', meaning: '구름', title: '하늘 위 뭉게구름', story: '두둥실 떠다니는 구름 카드를 찾아봐요!' },
  { page: 21, word: '船', kana: 'ふね', emoji: '🚢', meaning: '배', title: '바다를 건너는 배', story: '큰 배 그림 카드를 친구에게 배달해 줘요.' },
  { page: 23, word: 'お茶', kana: 'おちゃ', emoji: '🍵', meaning: '차', title: '따뜻한 차 한 잔', story: '향기로운 차 카드를 골라 대접해 볼까요?' },
  { page: 23, word: '三角形', kana: 'さんかくけい', emoji: '🔺', meaning: '삼각형', title: '반듯한 도형 카드', story: '세 변으로 이루어진 삼각형 카드를 찾아줘요!' },
  { page: 24, word: '図書館', kana: 'としょかん', emoji: '📚', meaning: '도서관', title: '조용한 도서관', story: '책이 가득한 도서관 카드를 찾아 전해 줘요!' },
  { page: 21, word: '店', kana: 'みせ', emoji: '🏪', meaning: '가게', title: '학교 앞 문구점', story: '신나는 물건이 있는 가게 카드를 골라볼까요?' },
  { page: 22, word: '朝', kana: 'あさ', emoji: '🌅', meaning: '아침', title: '상쾌한 아침 인사', story: '해가 떠오르는 아침 그림 카드를 찾아주세요.' },
  { page: 25, word: '夏', kana: 'なつ', emoji: '🌻', meaning: '여름', title: '반짝이는 여름', story: '해바라기가 피는 여름 카드를 골라 전달해요!' },
];

export function mix<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function adventurePool(limit: number): AdventureMission[] {
  if (limit < 5) return [];
  const result: AdventureMission[] = moves.flatMap((move) =>
    places.map((place, i) => ({
      id: `${move.action}-${i}`,
      page: 5,
      word: move.word,
      ...place,
      text: move.texts[i],
      hint: move.hint,
      action: move.action,
      scene: move.action === 'stop' ? 'stop' : 'move',
      choices: movementChoices,
    }))
  );

  if (limit >= 15) {
    result.push({
      id: 'north-school',
      page: 15,
      word: '北',
      title: '나침반을 보고 학교 찾기',
      text: 'きたへ いってね！',
      hint: '북쪽(きた), 지도의 위쪽 방향으로 이동해 주세요.',
      action: 'north',
      scene: 'north',
      goal: '🏫',
      story: '지도를 보고 안내하는 방향으로 힘차게 걸어가요!',
      choices: [
        { id: 'west', label: '←', icon: '왼쪽 (西)' },
        { id: 'north', label: '↑', icon: '위쪽 (北)' },
        { id: 'east', label: '→', icon: '오른쪽 (東)' },
      ],
    });
  }

  const eligible = items.filter((item) => item.page <= limit);
  if (eligible.length >= 3) {
    for (const item of eligible) {
      result.push({
        id: `find-${item.word}`,
        page: item.page,
        word: item.word,
        title: item.title,
        text: `${item.kana}の カードを えらんでね！`,
        hint: `「${item.meaning}」 그림 카드를 골라 친구에게 전해 주세요.`,
        action: item.word,
        scene: 'delivery',
        goal: '🐱',
        story: item.story,
        deliverIcon: item.emoji,
        choices: eligible.map((i) => ({ id: i.word, label: i.emoji, icon: i.meaning })),
      });
    }
  }
  return result;
}

export function createAdventure(
  limit: number,
  previous: readonly string[] = [],
  random: () => number = Math.random
): AdventureMission[] {
  const pool = adventurePool(limit);
  if (!pool.length) return [];
  const selected: AdventureMission[] = [];
  for (const mission of mix(pool, random)) {
    if (selected.filter((m) => m.word === mission.word).length >= 2) continue;
    selected.push(mission);
    if (selected.length === 5) break;
  }
  // Ensure a different mission set, even if the random source repeats itself.
  if (selected.every((m) => previous.includes(m.id))) {
    const fresh = pool.find((m) => !previous.includes(m.id));
    if (fresh) selected[selected.length - 1] = fresh;
  }
  if (selected[0].id === previous[0]) {
    const swap = selected.findIndex((m) => m.text !== selected[0].text);
    if (swap > 0) [selected[0], selected[swap]] = [selected[swap], selected[0]];
  }
  return selected.map((m) => {
    const correct = m.choices.find((c) => c.id === m.action)!;
    const others = mix(m.choices.filter((c) => c.id !== m.action), random).slice(0, 2);
    return { ...m, choices: mix([correct, ...others], random) };
  });
}

export function readAdventureHistory(raw: string | null): string[] {
  try {
    const p: unknown = JSON.parse(raw || '[]');
    return Array.isArray(p) ? p.filter((id): id is string => typeof id === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}
