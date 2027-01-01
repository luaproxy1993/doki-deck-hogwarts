export type StoryStage = 0 | 1 | 2 | 3 | 4;
export type DiagonItemKey = 'wand' | 'textbooks' | 'robes';

export interface DiagonInventory {
  wand: boolean;
  textbooks: boolean;
  robes: boolean;
}

export interface ProgressionState {
  storyStage: StoryStage;
  inventory: DiagonInventory;
  visitedLocations: string[];
  boathouseCompleted: boolean;
  greatHallCompleted: boolean;
}

export const PROGRESSION_STORAGE_KEY = 'doki_deck_hogwarts_progression_v1';

export const STAGE3_LOCATIONS = [
  'clock_tower',
  'greenhouses',
  'astronomy_tower',
  'quidditch_pitch',
  'owlery',
  'hagrid_hut',
] as const;

export const STAGE4_LOCATIONS = [
  'whomping_willow',
  'forbidden_forest',
  'hogsmeade',
] as const;

export const DIAGON_SHOP_ITEMS: {
  key: DiagonItemKey;
  label: string;
  shop: string;
  quickPrompt: string;
}[] = [
  {
    key: 'wand',
    label: '魔杖',
    shop: '奥利凡德魔杖店',
    quickPrompt: '请奥利凡德先生为我试一根合手的魔杖，我想把入学魔杖定下来并付钱买下。',
  },
  {
    key: 'textbooks',
    label: '课本',
    shop: '丽痕书店',
    quickPrompt: '我先去旁边的丽痕书店按清单买齐《标准咒语，初级》等全部一年级课本，再回来打招呼。',
  },
  {
    key: 'robes',
    label: '法袍',
    shop: '摩金夫人长袍专卖店',
    quickPrompt: '我顺路去摩金夫人长袍专卖店量好尺寸，买齐三套黑色霍格沃茨工作袍和尖顶帽。',
  },
];

export const STAGE_META: Record<
  StoryStage,
  { date: string; label: string; objective: string }
> = {
  0: {
    date: '1991-07-24',
    label: '1991-07-24 · 伦敦郊外',
    objective: '在家中拆开霍格沃茨录取信，迎接海格来访',
  },
  1: {
    date: '1991-07-31',
    label: '1991-07-31 · 对角巷入学采购',
    objective: '在对角巷购置魔杖、课本与法袍',
  },
  2: {
    date: '1991-09-01',
    label: '1991-09-01 · 入学夜 · 黑湖渡船与大礼堂',
    objective: '随海格乘船渡过黑湖，步入大礼堂参加分院仪式',
  },
  3: {
    date: '1991-09-02',
    label: '1991-09-02 · 霍格沃茨正式开学',
    objective: '探索城堡与草坪 6 处校园地点，开启第一周魔法课',
  },
  4: {
    date: '1991-09-14',
    label: '1991-09-14 · 霍格沃茨深处与周末外出',
    objective: '全境已开放：探索打人柳、禁林边缘与霍格莫德村',
  },
};

export function createInitialProgression(): ProgressionState {
  return {
    storyStage: 0,
    inventory: { wand: false, textbooks: false, robes: false },
    visitedLocations: [],
    boathouseCompleted: false,
    greatHallCompleted: false,
  };
}

export function loadProgressionState(): ProgressionState {
  try {
    const raw = localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return createInitialProgression();
    const parsed = JSON.parse(raw) as Partial<ProgressionState>;
    const stage = typeof parsed.storyStage === 'number' && parsed.storyStage >= 0 && parsed.storyStage <= 4
      ? (parsed.storyStage as StoryStage)
      : 0;
    return {
      storyStage: stage,
      inventory: {
        wand: Boolean(parsed.inventory?.wand),
        textbooks: Boolean(parsed.inventory?.textbooks),
        robes: Boolean(parsed.inventory?.robes),
      },
      visitedLocations: Array.isArray(parsed.visitedLocations) ? parsed.visitedLocations : [],
      boathouseCompleted: Boolean(parsed.boathouseCompleted),
      greatHallCompleted: Boolean(parsed.greatHallCompleted),
    };
  } catch {
    return createInitialProgression();
  }
}

export function saveProgressionState(state: ProgressionState): void {
  try {
    localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota
  }
}

export function resetProgressionState(): ProgressionState {
  try {
    localStorage.removeItem(PROGRESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
  return createInitialProgression();
}

export function hasAllDiagonItems(inv: DiagonInventory): boolean {
  return inv.wand && inv.textbooks && inv.robes;
}

export function isLocationUnlocked(locId: string, prog: ProgressionState): boolean {
  if (locId === 'home') return true;
  if (locId === 'diagon_alley') return prog.storyStage >= 1;
  if (locId === 'boathouse') return prog.storyStage >= 2;
  if (locId === 'great_hall') {
    return prog.storyStage >= 3 || (prog.storyStage >= 2 && prog.boathouseCompleted);
  }
  if ((STAGE3_LOCATIONS as readonly string[]).includes(locId)) {
    return prog.storyStage >= 3;
  }
  if ((STAGE4_LOCATIONS as readonly string[]).includes(locId)) {
    return prog.storyStage >= 4;
  }
  return prog.storyStage >= 3;
}

export function getLocationLockReason(locId: string, prog: ProgressionState): string {
  if (locId === 'diagon_alley') {
    return '先在家中拆开霍格沃茨录取信并迎接海格来访后解锁。';
  }
  if (locId === 'boathouse') {
    return '需先完成对角巷魔杖、课本与法袍采购，9 月 1 日乘霍格沃茨特快抵达后解锁。';
  }
  if (locId === 'great_hall') {
    return prog.storyStage < 2
      ? '完成对角巷入学采购，9 月 1 日乘霍格沃茨特快抵达后解锁。'
      : '请先前往黑湖船屋随海格乘小船渡过黑湖，随后沿石阶步入大礼堂。';
  }
  if ((STAGE3_LOCATIONS as readonly string[]).includes(locId)) {
    return prog.storyStage < 2
      ? '完成对角巷入学采购，9 月 1 日乘霍格沃茨特快抵达并参加分院仪式后解锁。'
      : '请先渡过黑湖并在大礼堂会见麦格教授、完成分院仪式后解锁。';
  }
  if ((STAGE4_LOCATIONS as readonly string[]).includes(locId)) {
    if (prog.storyStage < 3) {
      return '完成对角巷入学采购、9 月 1 日入学分院并探索校园后逐步解锁。';
    }
    return '霍格沃茨开学后，再探索至少 2 处校园地点（或先去拜访海格小屋）即可解锁此地。';
  }
  return '推进当前主线故事后解锁。';
}

/**
 * Robust multi-item detector so Diagon Alley purchases always tick the checklist
 * whether triggered by quick-buy chips, story choices, or freeform player text.
 */
export function detectAcquiredDiagonItems(
  playerInput: string,
  replyText: string,
  inv: DiagonInventory
): DiagonItemKey[] {
  const found: DiagonItemKey[] = [];
  const p = playerInput || '';
  const r = replyText || '';
  const combined = p + ' ' + r;

  // Bulk purchase intent ("一次买齐", "全部买下", "剩下的都买", "买齐所有东西")
  // Avoid matching single-item phrases like "买齐一年级课本"
  const bulkCue = /(一次|全部|全都|一起|把剩下|剩余|三件|所有).{0,6}(买|购|配齐|搞定|收齐|办齐)|(买齐|配齐|收齐).{0,4}(所有|全部|三件|东西|物品|清单|剩余)/;
  if (bulkCue.test(p)) {
    if (!inv.wand) found.push('wand');
    if (!inv.textbooks) found.push('textbooks');
    if (!inv.robes) found.push('robes');
    if (found.length > 0) return found;
  }

  const buyCue = /买|购|收好|付|加隆|装进|递给|拿走|选定|挑中|归你|包好|试好|量好|定下|带走|拿到|到手|选|挑|试|去|逛|进|办/;
  const hasCue = buyCue.test(combined);
  if (!hasCue) return [];

  const wandRe = /魔杖|奥利凡德|杖芯|冬青|紫杉|柳木|凤凰羽|独角兽毛/;
  const bookRe = /课本|丽痕|书店|标准咒语|魔法史|药剂与药水|书单|教材|买书/;
  const robeRe = /法袍|长袍|摩金夫人|工作袍|尖顶帽|制服|量体|量身/;

  if (!inv.wand && (wandRe.test(p) || (wandRe.test(r) && /付|加隆|递给|包好|归你|选定|挑中|收好|带走/.test(r)))) {
    found.push('wand');
  }
  if (!inv.textbooks && (bookRe.test(p) || (bookRe.test(r) && /付|加隆|递给|包好|装进|收好|带走|买齐/.test(r)))) {
    found.push('textbooks');
  }
  if (!inv.robes && (robeRe.test(p) || (/摩金夫人|工作袍|量体|量身|三套.*袍/.test(r) && /付|加隆|递给|包好|量好|定下|收好|带走|改好/.test(r)))) {
    found.push('robes');
  }
  return found;
}

export function detectAcquiredDiagonItem(
  playerInput: string,
  replyText: string,
  inv: DiagonInventory
): DiagonItemKey | null {
  return detectAcquiredDiagonItems(playerInput, replyText, inv)[0] || null;
}

export function detectDiagonDepartIntent(playerInput: string): boolean {
  return /离开对角巷|去车站|国王十字|九又四分之三|霍格沃茨特快|去霍格沃茨|去黑湖|前往船屋|出发吧|启程|直接走|跳过采购|不逛了|买齐了.*走/.test(
    playerInput || ''
  );
}
