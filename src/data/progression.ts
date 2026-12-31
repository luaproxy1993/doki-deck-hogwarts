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
 * Fallback detector so confirmed Diagon Alley purchases always tick the checklist
 * even if DeepSeek omits stateDelta.acquiredItem on a turn.
 */
export function detectAcquiredDiagonItem(
  playerInput: string,
  replyText: string,
  inv: DiagonInventory
): DiagonItemKey | null {
  const combined = playerInput + ' ' + replyText;
  const buyCue = /买|购|收好|付|加隆|装进|递给|拿走|选定|挑中|归你|包好|试好|量好|定下|带走|拿到|到手/;
  if (!buyCue.test(combined)) return null;

  if (!inv.wand && /魔杖|奥利凡德|杖芯|冬青|紫杉|柳木|凤凰羽|独角兽毛/.test(playerInput)) {
    return 'wand';
  }
  if (!inv.textbooks && /课本|丽痕|书店|标准咒语|魔法史|药剂与药水|书单/.test(playerInput)) {
    return 'textbooks';
  }
  if (!inv.robes && /法袍|长袍|摩金夫人|工作袍|尖顶帽|制服|量体/.test(playerInput)) {
    return 'robes';
  }
  return null;
}
