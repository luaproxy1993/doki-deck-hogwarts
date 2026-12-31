import { HouseId } from '../data/hogwartsLore';

export type GenderOption = '女' | '男' | '自定';
export type BloodOption = '麻瓜出身' | '混血' | '纯血';
export type OriginOption = '原住民' | '穿越者';
export type CanonKnowledgeOption = '一无所知' | '大致了解' | '熟知主线';

export type AttrKey =
  | 'physique'
  | 'dexterity'
  | 'mind'
  | 'insight'
  | 'willpower'
  | 'charisma'
  | 'magic';

export type SkillKey =
  | 'spellcraft'
  | 'lore'
  | 'exploration'
  | 'persuasion'
  | 'combat'
  | 'craft';

export const ATTR_META: { key: AttrKey; label: string; core?: boolean }[] = [
  { key: 'physique', label: '体魄', core: true },
  { key: 'mind', label: '心智', core: true },
  { key: 'magic', label: '魔力', core: true },
  { key: 'dexterity', label: '灵巧' },
  { key: 'insight', label: '洞察' },
  { key: 'willpower', label: '意志' },
  { key: 'charisma', label: '交际' },
];

export const SKILL_META: { key: SkillKey; label: string; core?: boolean }[] = [
  { key: 'spellcraft', label: '施法', core: true },
  { key: 'lore', label: '学识', core: true },
  { key: 'exploration', label: '探索', core: true },
  { key: 'persuasion', label: '交涉' },
  { key: 'combat', label: '对抗' },
  { key: 'craft', label: '生活技艺' },
];

export const SKILL_LEVEL_LABELS = ['未入门', '初窥', '熟练', '精通', '专家', '大师'] as const;

export const HOUSE_CARDS: {
  id: HouseId;
  name: string;
  motto: string;
  bg: string;
  crest: string;
  accent: string;
}[] = [
  { id: 'gryffindor', name: '格兰芬多', motto: '勇气与胆识', bg: '#5c1d24', crest: '🦁', accent: '#d9a441' },
  { id: 'hufflepuff', name: '赫奇帕奇', motto: '忠诚与勤勉', bg: '#6b5520', crest: '🦡', accent: '#e5c158' },
  { id: 'ravenclaw', name: '拉文克劳', motto: '智慧与求知', bg: '#1e4268', crest: '🦅', accent: '#c9a66b' },
  { id: 'slytherin', name: '斯莱特林', motto: '抱负与机敏', bg: '#164432', crest: '🐍', accent: '#b7c9be' },
];

export interface StudentDossier {
  name: string;
  gender: GenderOption;
  blood: BloodOption;
  origin: OriginOption;
  canonKnowledge: CanonKnowledgeOption;
  houseId: HouseId;
  attrs: Record<AttrKey, number>;
  skills: Record<SkillKey, number>;
  totalPool: number;
}

export interface HomeStoryEntry {
  id: string;
  speaker: string;
  text: string;
  tag?: string;
}

export interface HomeActState {
  phase: 'dossier' | 'home' | 'castle';
  dossier: StudentDossier;
  homeDate: string;
  locationLabel: string;
  beat: 0 | 1 | 2 | 3;
  letterRead: boolean;
  owlFed: boolean;
  budgetAsked: boolean;
  health: number;
  money: { galleons: number; sickles: number; knuts: number };
  entries: HomeStoryEntry[];
}

export const DOSSIER_STORAGE_KEY = 'doki_deck_hogwarts_dossier_v2';

export function createDefaultDossier(): StudentDossier {
  return {
    name: '林雾',
    gender: '女',
    blood: '混血',
    origin: '原住民',
    canonKnowledge: '一无所知',
    houseId: 'ravenclaw',
    attrs: {
      physique: 5,
      dexterity: 5,
      mind: 5,
      insight: 5,
      willpower: 5,
      charisma: 5,
      magic: 5,
    },
    skills: {
      spellcraft: 0,
      lore: 0,
      exploration: 0,
      persuasion: 0,
      combat: 0,
      craft: 0,
    },
    totalPool: 8,
  };
}

export function calcSpentPoints(d: StudentDossier): number {
  const attrDelta = (Object.values(d.attrs) as number[]).reduce((acc, v) => acc + (v - 5), 0);
  const skillDelta = (Object.values(d.skills) as number[]).reduce((acc, v) => acc + v, 0);
  return attrDelta + skillDelta;
}

export function calcRemainingPoints(d: StudentDossier): number {
  return d.totalPool - calcSpentPoints(d);
}

export function createInitialHomeEntries(d: StudentDossier): HomeStoryEntry[] {
  const bloodHint =
    d.blood === '麻瓜出身'
      ? '爸妈盯着信封上那枚暗红火漆看了半天，还以为是哪家私立寄宿学校的恶作剧。'
      : d.blood === '纯血'
        ? '家里早早就等着这天了，可真见那只棕褐猫头鹰落在窗台上，厨房里还是安静了一拍。'
        : '妈妈端着红茶杯的手顿了顿，低声念出信封上那一排翡翠绿的字迹。';
  return [
    {
      id: 'home_0',
      speaker: '1991 年 7 月 24 日 · 厨房清晨',
      text: `清晨八点的阳光斜照进厨房。厚实的羊皮纸信封就摊在橡木餐桌中央，${bloodHint}窗外那只棕褐猫头鹰正歪着脑袋打量你，显眼是在等回信。`,
      tag: '第一幕 · 录取通知书',
    },
  ];
}

export function createInitialHomeActState(): HomeActState {
  const dossier = createDefaultDossier();
  return {
    phase: 'dossier',
    dossier,
    homeDate: '1991-07-24 · 08:00',
    locationLabel: '家中 · 厨房',
    beat: 0,
    letterRead: false,
    owlFed: false,
    budgetAsked: false,
    health: 100,
    money: { galleons: 0, sickles: 0, knuts: 0 },
    entries: createInitialHomeEntries(dossier),
  };
}

export function loadHomeActState(): HomeActState {
  try {
    const raw = localStorage.getItem(DOSSIER_STORAGE_KEY);
    if (!raw) return createInitialHomeActState();
    const parsed = JSON.parse(raw) as HomeActState;
    if (!parsed || !parsed.dossier || !parsed.dossier.attrs) {
      return createInitialHomeActState();
    }
    return parsed;
  } catch {
    return createInitialHomeActState();
  }
}

export function saveHomeActState(state: HomeActState): void {
  try {
    localStorage.setItem(DOSSIER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
