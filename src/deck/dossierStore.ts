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

export type NarrativeTrackKind = 'scene' | 'action' | 'say';

export interface NarrativeBlock {
  kind: NarrativeTrackKind;
  speaker?: string;
  text: string;
}

export interface HomeStoryEntry {
  id: string;
  chapterLabel?: string;
  tag?: string;
  blocks: NarrativeBlock[];
}

export interface HomeActFlags {
  fedOwl: boolean;
  readLetter: boolean;
  showedParents: boolean;
  askedFinancialAid: boolean;
  checkedSavings: boolean;
  invitedHagridTea: boolean;
}

export type HomeVisualStage = 'kitchen' | 'doorway' | 'hagrid';

export interface HomeActState {
  phase: 'dossier' | 'home' | 'castle';
  dossier: StudentDossier;
  homeDate: string;
  locationLabel: string;
  visualStage: HomeVisualStage;
  beat: 0 | 1 | 2 | 3 | 4;
  letterRead: boolean;
  owlFed: boolean;
  budgetAsked: boolean;
  flags: HomeActFlags;
  health: number;
  money: { galleons: number; sickles: number; knuts: number };
  entries: HomeStoryEntry[];
}

export const DOSSIER_STORAGE_KEY = 'doki_deck_hogwarts_dossier_v3';

export function createDefaultFlags(): HomeActFlags {
  return {
    fedOwl: false,
    readLetter: false,
    showedParents: false,
    askedFinancialAid: false,
    checkedSavings: false,
    invitedHagridTea: false,
  };
}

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
  const houseName = HOUSE_CARDS.find((h) => h.id === d.houseId)?.name || '拉文克劳';
  const blocks: NarrativeBlock[] = [
    {
      kind: 'scene',
      text: '七月下旬的清晨八点，伦敦郊外的阳光已经把厨房薄纱窗帘晒得发亮。炉灶上的锡壶发出细微的嗡鸣，两只碎花瓷杯里冒着薄薄的红茶热气。橡木餐桌中央摊着一封沉甸甸的淡黄羊皮纸信封，暗红火漆印在晨光下微微反光，信封正面用翡翠绿墨水写着你的名字。窗台上，那只送信来的棕褐猫头鹰正歪着脑袋，一双琥珀色圆眼直勾勾盯着桌角。',
    },
  ];

  if (d.blood === '麻瓜出身') {
    blocks.push(
      {
        kind: 'action',
        text: '妈妈端着茶杯站在灶台边，眉心微微蹙着，像是怕那枚火漆印会自己跳起来；爸爸凑近信封又退开半步，拿眼镜腿轻轻敲了敲桌面。',
      },
      {
        kind: 'say',
        speaker: '爸爸',
        text: '“连邮票都没贴，靠一只活生生的猫头鹰送到窗台……这要真是哪家寄宿学校的恶作剧，手笔未免也太大了点。”',
      },
      {
        kind: 'say',
        speaker: '妈妈',
        text: `“别先急着下结论。信上连${d.name}的卧室朝向都写得分毫不差，先拆开看看里头到底写了什么吧。”`,
      }
    );
  } else if (d.blood === '纯血') {
    blocks.push(
      {
        kind: 'action',
        text: '妈妈慢条斯理地替茶杯添了半勺奶，唇角藏着一丝早有预料的笑意；爸爸则伸手抚平羊皮纸微微卷起的边角，目光在暗红火漆上多停了两秒。',
      },
      {
        kind: 'say',
        speaker: '爸爸',
        text: `“比我当年收到信还早了两天。等你进了霍格沃茨，分院帽八成会把你送去${houseName}——不过别有压力，先看看今年的书单添了什么新名目。”`,
      },
      {
        kind: 'say',
        speaker: '妈妈',
        text: '“窗外那位邮差还在等呢，别让人家干晾着。”',
      }
    );
  } else {
    blocks.push(
      {
        kind: 'action',
        text: '妈妈握着瓷杯靠在灶台边，眼底藏着一点熬夜后的疲倦，却还是忍不住往餐桌那头瞟了两眼；爸爸探过身子，顺着翡翠绿的字迹逐行看下去，喉结轻滚了一下。',
      },
      {
        kind: 'say',
        speaker: '妈妈',
        text: `“昨天夜里我还在想，你的信是不是该到了。没想到天一亮，它就直接敲开了厨房的窗。”`,
      },
      {
        kind: 'say',
        speaker: '爸爸',
        text: '“霍格沃茨……我听你妈提过很多回，真见着羊皮纸摆在自家饭桌上，还是觉得像在做梦。快拆开瞧瞧吧。”',
      }
    );
  }

  if (d.origin === '穿越者') {
    blocks.push({
      kind: 'action',
      text: `指尖触到微凉粗糙的羊皮纸面时，你心里忽然一沉又一亮——1991 年 7 月 24 日，翡翠绿墨水，霍格沃茨录取通知书。那不是书页里的桥段，此刻就真实地摊在你触手可及的橡木桌上。`,
    });
  }

  return [
    {
      id: 'home_0',
      chapterLabel: '1991 年 7 月 24 日 · 家中厨房',
      tag: '第一幕 · 翡翠绿来信',
      blocks,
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
    visualStage: 'kitchen',
    beat: 0,
    letterRead: false,
    owlFed: false,
    budgetAsked: false,
    flags: createDefaultFlags(),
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
    if (
      !parsed ||
      !parsed.dossier ||
      !parsed.dossier.attrs ||
      !parsed.flags ||
      !Array.isArray(parsed.entries) ||
      !parsed.entries[0]?.blocks
    ) {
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
