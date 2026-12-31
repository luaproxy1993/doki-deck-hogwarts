export type HouseId = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';
export type CardId = 'sorting' | 'narrative' | 'potions' | 'duel' | 'dorm' | 'forest';
export type StatKey = 'charms' | 'transfiguration' | 'potions' | 'dada' | 'herbology' | 'reputation';
export type NpcId = 'mcgonagall' | 'snape' | 'hagrid' | 'lily' | 'sirius';

export interface HouseDef {
  id: HouseId;
  name: string;
  en: string;
  motto: string;
  founder: string;
  accent: string;
  accentSoft: string;
  accentBg: string;
  secondary: string;
  commonRoom: string;
  commonRoomDesc: string;
  dormBg: string;
  dormLoop: string;
  statBonus: Partial<Record<StatKey, number>>;
  sortingLine: string;
}

export const HOUSES: Record<HouseId, HouseDef> = {
  gryffindor: {
    id: 'gryffindor',
    name: '格兰芬多',
    en: 'Gryffindor',
    motto: '勇气、胆识与骑士精神',
    founder: '戈德里克·格兰芬多',
    accent: '#d94848',
    accentSoft: 'rgba(217, 72, 72, 0.22)',
    accentBg: 'rgba(92, 22, 22, 0.42)',
    secondary: '#f2c14e',
    commonRoom: '格兰芬多塔楼公共休息室',
    commonRoomDesc: '胖夫人肖像后的圆塔暖室，壁炉噼啪作响，深红绒布扶手椅里总堆着没写完的变形术羊皮纸。',
    dormBg: '/assets/bg_scene_1.webp',
    dormLoop: '/assets/loop_great_hall.mp4',
    statBonus: { dada: 5, transfiguration: 3 },
    sortingLine: '「骨子里有股不怕事的劲头，心里还藏着没熄的火——那就去格兰芬多吧！」',
  },
  slytherin: {
    id: 'slytherin',
    name: '斯莱特林',
    en: 'Slytherin',
    motto: '野心、精明与审时度势',
    founder: '萨拉查·斯莱特林',
    accent: '#2ea87e',
    accentSoft: 'rgba(46, 168, 126, 0.22)',
    accentBg: 'rgba(14, 62, 48, 0.46)',
    secondary: '#c5d6d0',
    commonRoom: '黑湖湖底地窖休息室',
    commonRoomDesc: '石拱窗外是幽绿晃动的黑湖水影，银绿挂毯在壁炉冷光里泛着暗纹，说话声都自觉压低三分。',
    dormBg: '/assets/bg_scene_3.webp',
    dormLoop: '/assets/loop_dungeons.mp4',
    statBonus: { potions: 5, reputation: 3 },
    sortingLine: '「懂得留一手，也知道自己想要什么。你会在这里找到同类——斯莱特林！」',
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: '拉文克劳',
    en: 'Ravenclaw',
    motto: '机敏、博学与独立思考',
    founder: '罗伊纳·拉文克劳',
    accent: '#4a8fe7',
    accentSoft: 'rgba(74, 143, 231, 0.22)',
    accentBg: 'rgba(18, 42, 84, 0.46)',
    secondary: '#d4a373',
    commonRoom: '拉文克劳青铜鹰塔楼',
    commonRoomDesc: '高耸拱窗把苏格兰高地的夜风和星光一起放进来，深蓝地毯与青铜星仪安静地转着。',
    dormBg: '/assets/bg_scene_4.webp',
    dormLoop: '/assets/loop_library.mp4',
    statBonus: { charms: 5, transfiguration: 3 },
    sortingLine: '「脑子转得真快，连帽檐里的旧思绪都被你顺藤摸瓜看穿了——拉文克劳！」',
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: '赫奇帕奇',
    en: 'Hufflepuff',
    motto: '公正、韧性与真诚相待',
    founder: '赫尔加·赫奇帕奇',
    accent: '#e0a938',
    accentSoft: 'rgba(224, 169, 56, 0.22)',
    accentBg: 'rgba(78, 56, 16, 0.44)',
    secondary: '#3d3326',
    commonRoom: '厨房旁圆木暖室',
    commonRoomDesc: '低矮圆窗正对草坪，铜盆里垂着常春藤与迷迭香，空气里永远飘着刚出炉的黄油烤饼香。',
    dormBg: '/assets/bg_scene_7.webp',
    dormLoop: '/assets/loop_hufflepuff_dorm.mp4',
    statBonus: { herbology: 5, potions: 3 },
    sortingLine: '「不急不躁，手里有耐心，心里有分寸——赫奇帕奇正需要你这样的人！」',
  },
};

export interface OriginDef {
  id: string;
  name: string;
  badge: string;
  desc: string;
  bonusText: string;
  galleons: number;
  stats: Partial<Record<StatKey, number>>;
  affection: Partial<Record<NpcId, number>>;
}

export const ORIGINS: OriginDef[] = [
  {
    id: 'muggleborn',
    name: '伦敦异乡转学生',
    badge: '麻瓜出身',
    desc: '直到今年秋天才收到特批转学信。你带着异乡人的清醒眼界踏进古堡，对一切魔法规则既好奇又不盲从。',
    bonusText: '魔咒 +6 · 变形 +4 · 30 加隆 · 莉莉初识好感 +10',
    galleons: 30,
    stats: { charms: 6, transfiguration: 4 },
    affection: { lily: 10 },
  },
  {
    id: 'halfblood',
    name: '翻倒巷旁药剂学徒',
    badge: '混血出身',
    desc: '自小帮家里打理草药账本与药材称量，指尖常年留着干艾草味，对坩埚火候有天然直觉。',
    bonusText: '魔药 +7 · 草药 +4 · 35 加隆 · 斯内普好感 +8',
    galleons: 35,
    stats: { potions: 7, herbology: 4 },
    affection: { snape: 8 },
  },
  {
    id: 'pureblood',
    name: '没落纯血旁支',
    badge: '纯血转学生',
    desc: '带着家族旧魔杖盒与一口袋加隆转入霍格沃茨。人人都猜你站哪边，但你只打算替自己铺路。',
    bonusText: '声望 +7 · 黑魔法防御 +4 · 55 加隆 · 西里斯好感 +8',
    galleons: 55,
    stats: { reputation: 7, dada: 4 },
    affection: { sirius: 8 },
  },
  {
    id: 'forest_walker',
    name: '高地游方林间客',
    badge: '禁林熟客',
    desc: '在苏格兰高地林子里长大，认得毒蘑菇与夜骐脚印，胆子大到敢在晚钟响后绕去禁林边缘。',
    bonusText: '草药 +7 · 黑魔法防御 +5 · 28 加隆 · 海格好感 +12',
    galleons: 28,
    stats: { herbology: 7, dada: 5 },
    affection: { hagrid: 12 },
  },
];

export interface WandDef {
  id: string;
  name: string;
  core: string;
  length: string;
  desc: string;
  trait: string;
  statBonus: Partial<Record<StatKey, number>>;
}

export const WANDS: WandDef[] = [
  {
    id: 'holly_phoenix',
    name: '冬青木 · 凤凰尾羽',
    core: '凤凰尾羽',
    length: '十一英寸 · 柔韧',
    desc: '在危急关头格外敏锐，决斗中护盾反震与连击节奏极为顺手。',
    trait: '决斗场魔力回复加速 · 黑魔法防御 +3',
    statBonus: { dada: 3 },
  },
  {
    id: 'yew_dragon',
    name: '紫杉木 · 龙心弦',
    core: '龙心弦',
    length: '十二又二分之一英寸 · 坚硬',
    desc: '魔力输出凌厉直接，释放魔咒与控火熬药时爆发力十足。',
    trait: '决斗场咒语伤害 +12% · 魔咒 +3',
    statBonus: { charms: 3 },
  },
  {
    id: 'willow_unicorn',
    name: '柳木 · 独角兽尾毛',
    core: '独角兽尾毛',
    length: '十又四分之一英寸 · 轻盈',
    desc: '极少出现魔力波动，适合精细搅拌坩埚与解开古代机关纹路。',
    trait: '魔药控温容错放宽 · 魔药 +3',
    statBonus: { potions: 3 },
  },
  {
    id: 'walnut_thestral',
    name: '黑胡桃木 · 夜骐尾毛',
    core: '夜骐尾毛',
    length: '十一又四分之三英寸 · 微弯',
    desc: '偏爱头脑冷静、心思缜密的转学生，擅长变形术与机关破译。',
    trait: '禁林探索与叙事检定更稳 · 变形 +3',
    statBonus: { transfiguration: 3 },
  },
];

export interface SortingQuestion {
  id: string;
  prompt: string;
  options: {
    label: string;
    detail: string;
    weights: Partial<Record<HouseId, number>>;
  }[];
}

export const SORTING_QUESTIONS: SortingQuestion[] = [
  {
    id: 'q1',
    prompt: '午夜钟声刚过，你在四楼走廊尽头发现一扇没上锁的石门，门缝里透出冷蓝色的微光。你会怎么做？',
    options: [
      { label: '握紧魔杖直接推门进去', detail: '危险往往藏着最值得一看的秘密', weights: { gryffindor: 3, slytherin: 1 } },
      { label: '先记下门框上的古如尼文，明早查书', detail: '弄清机关再动手才不吃亏', weights: { ravenclaw: 3, hufflepuff: 1 } },
      { label: '躲进阴影观察是谁留的门', detail: '握住把柄比贸然现身更有用', weights: { slytherin: 3, ravenclaw: 1 } },
      { label: '悄悄把门掩好，顺路提醒巡夜的同伴', detail: '别让不熟路的低年级误闯进去', weights: { hufflepuff: 3, gryffindor: 1 } },
    ],
  },
  {
    id: 'q2',
    prompt: '魔药课上你的坩埚差一步就完美成药，但隔壁桌的药液眼看就要沸腾炸锅。你的第一反应是？',
    options: [
      { label: '顺手甩一道冰冻咒替对方压住火候', detail: '自己的分丢了还能挣回来', weights: { gryffindor: 2, hufflepuff: 2 } },
      { label: '先稳稳熄掉自己的火，再提醒对方退后', detail: '两头都保住才是真本事', weights: { ravenclaw: 2, slytherin: 2 } },
      { label: '立刻拉起护盾罩住自己的坩埚', detail: '别让别人的失误毁了我的成品', weights: { slytherin: 3 } },
      { label: '赶紧递过去一撮白鲜粉帮他中和药性', detail: '稳住场面，谁都有手忙脚乱的时候', weights: { hufflepuff: 3 } },
    ],
  },
  {
    id: 'q3',
    prompt: '如果霍格沃茨只允许你带走一样东西离开毕业，你最想要什么？',
    options: [
      { label: '一段所有人多年后仍会提起的传奇', detail: '活得痛快、不留遗憾', weights: { gryffindor: 3 } },
      { label: '足以改写规则的学识与真正的话语权', detail: '把命运牢牢攥在自己手里', weights: { slytherin: 3 } },
      { label: '解开城堡千年机关与古代魔法的答案', detail: '看透表象背后的原理', weights: { ravenclaw: 3 } },
      { label: '几位无论风雨都能并肩坐下喝黄油啤酒的朋友', detail: '真正能托付后背的羁绊', weights: { hufflepuff: 3 } },
    ],
  },
];

export interface LocationDef {
  id: string;
  name: string;
  shortName: string;
  bg: string;
  loop?: string;
  atmosphere: string;
  cardId: CardId;
  mapX: number; // % on Marauder's Map
  mapY: number;
  desc: string;
}

export const LOCATIONS: Record<string, LocationDef> = {
  great_hall: {
    id: 'great_hall',
    name: '霍格沃茨大礼堂',
    shortName: '大礼堂',
    bg: '/assets/bg_scene_1.webp',
    loop: '/assets/loop_great_hall.mp4',
    atmosphere: '星空穹顶 · 悬浮烛火',
    cardId: 'narrative',
    mapX: 48,
    mapY: 46,
    desc: '四张学院长桌在暖金烛火下排开，猫头鹰偶尔掠过高窗，把最新消息丢进麦片碗边。',
  },
  library: {
    id: 'library',
    name: '城堡图书馆',
    shortName: '图书馆',
    bg: '/assets/bg_scene_4.webp',
    loop: '/assets/loop_library.mp4',
    atmosphere: '橡木书架 · 尘埃光束',
    cardId: 'narrative',
    mapX: 68,
    mapY: 32,
    desc: '平斯夫人巡视的过道深处藏着旧羊皮纸与禁书区铁栅，适合查古如尼文，也适合低声交换情报。',
  },
  transfiguration: {
    id: 'transfiguration',
    name: '变形术教室',
    shortName: '变形教室',
    bg: '/assets/bg_scene_2.webp',
    loop: '/assets/loop_transfiguration.mp4',
    atmosphere: '石砌高窗 · 黄铜星盘',
    cardId: 'narrative',
    mapX: 30,
    mapY: 34,
    desc: '桃花心木课桌码得一丝不苟，讲台上的黄铜星盘和羽毛笔总透着麦格教授式的严谨。',
  },
  hogsmeade: {
    id: 'hogsmeade',
    name: '霍格莫德村',
    shortName: '霍格莫德',
    bg: '/assets/bg_scene_12.webp',
    loop: '/assets/loop_hogsmeade_scene.mp4',
    atmosphere: '暖窗冷雾 · 鹅卵石道',
    cardId: 'narrative',
    mapX: 82,
    mapY: 74,
    desc: '三把扫帚酒馆的窗口透出暖黄灯光，冷雾里混着黄油啤酒和蜂蜜公爵糖果的甜味。',
  },
  astronomy: {
    id: 'astronomy',
    name: '天文塔',
    shortName: '天文塔',
    bg: '/assets/bg_scene_8.webp',
    loop: '/assets/loop_astronomy.mp4',
    atmosphere: '高地夜风 · 黄铜望远镜',
    cardId: 'narrative',
    mapX: 54,
    mapY: 16,
    desc: '城堡最高处的露台，望远镜对准清冷星河，黑湖和禁林的轮廓在脚下一览无余。',
  },
  potions_dungeon: {
    id: 'potions_dungeon',
    name: '地下魔药教室',
    shortName: '魔药地窖',
    bg: '/assets/bg_scene_3.webp',
    loop: '/assets/loop_dungeons.mp4',
    atmosphere: '冷石拱顶 · 祖母绿蒸汽',
    cardId: 'potions',
    mapX: 24,
    mapY: 66,
    desc: '锡镴坩埚里翻涌着微光药液，壁架上的玻璃瓶在火把下反光，每一分火候都逃不过斯内普的眼睛。',
  },
  duel_hall: {
    id: 'duel_hall',
    name: '黑魔法防御术教室',
    shortName: '决斗场',
    bg: '/assets/bg_scene_6.webp',
    loop: '/assets/loop_dada.mp4',
    atmosphere: '铁环吊灯 · 雷雨冷光',
    cardId: 'duel',
    mapX: 70,
    mapY: 56,
    desc: '长桌被推到墙边，地板上划着决斗白线，空气里还残留着上一场缴械咒炸开的焦糊味。',
  },
  dormitory: {
    id: 'dormitory',
    name: '学院宿舍',
    shortName: '学院宿舍',
    bg: '/assets/bg_scene_5.webp',
    loop: '/assets/loop_dormitory.mp4',
    atmosphere: '壁炉暖光 · 活点地图',
    cardId: 'dorm',
    mapX: 38,
    mapY: 22,
    desc: '属于你的书桌、猫头鹰栖架与壁炉暖床。摊开活点地图，整座城堡的脚步声都在羊皮纸上现形。',
  },
  forbidden_forest: {
    id: 'forbidden_forest',
    name: '禁林边缘',
    shortName: '禁林边缘',
    bg: '/assets/bg_scene_10.webp',
    loop: '/assets/loop_forest_puzzle.mp4',
    atmosphere: '苔藓橡树 · 提灯冷雾',
    cardId: 'forest',
    mapX: 16,
    mapY: 82,
    desc: '树根旁挂着海格的黄铜提灯，冷雾深处长着罕见魔药草，也埋着霍格沃茨旧时代的石盒机关。',
  },
};

export interface NpcDef {
  id: NpcId;
  name: string;
  title: string;
  house: string;
  bust: string;
  idleLoop: string;
  preferredLocations: string[];
  accent: string;
  greeting: string;
  potionComment: string;
  duelComment: string;
  artifactComment: string;
}

export const NPCS: Record<NpcId, NpcDef> = {
  mcgonagall: {
    id: 'mcgonagall',
    name: '米勒娃·麦格',
    title: '变形术教授 · 副校长',
    house: '格兰芬多院长',
    bust: '/assets/bust_main.webp',
    idleLoop: '/assets/idle_mcgonagall_illustrated_sbs.mp4',
    preferredLocations: ['transfiguration', 'great_hall', 'library'],
    accent: '#4da378',
    greeting: '「转学手续我昨晚核过一遍了。你的底子不算差，但别以为靠小聪明就能混过变形术期中测试。」',
    potionComment: '「听说你这周在魔药地窖里没把坩埚炸穿，西弗勒斯难得没来我办公室递扣分条。」',
    duelComment: '「决斗场那记盔甲护身立得够快。记住，真本事不是把咒语喊得最响，是出手前看清局势。」',
    artifactComment: '「你手里的那件古代遗物带着旧校徽的魔力残痕……先别声张，改天拿去图书馆对一对目录。」',
  },
  snape: {
    id: 'snape',
    name: '西弗勒斯·斯内普',
    title: '魔药天才 · 斯莱特林',
    house: '斯莱特林',
    bust: '/assets/bust_npc_3.webp',
    idleLoop: '/assets/idle_snape_illustrated_sbs.mp4',
    preferredLocations: ['potions_dungeon', 'library', 'astronomy'],
    accent: '#2ea87e',
    greeting: '「又一个以为晃两下魔杖就能叫魔法的转学生？离我的药材柜远点，除非你知道白鲜和瞌睡豆的区别。」',
    potionComment: '「……成色勉强能看。火候比昨天稳了半拍，至少没浪费那些月长石粉。」',
    duelComment: '「在决斗场上硬接缴械咒？哼，下次对手可不会像练习木桩那样给你喘气的时间。」',
    artifactComment: '「禁林里刨出来的古代机关盒？少拿这种不知底细的东西乱试魔咒——不过，上面的如尼刻痕倒有点意思。」',
  },
  hagrid: {
    id: 'hagrid',
    name: '鲁伯·海格',
    title: '猎场看守 · 禁林向导',
    house: '猎场小屋',
    bust: '/assets/bust_npc_6.webp',
    idleLoop: '/assets/idle_hagrid_illustrated_sbs.mp4',
    preferredLocations: ['forbidden_forest', 'hogsmeade', 'great_hall'],
    accent: '#c98a4b',
    greeting: '「嘿！你就是新来的转学生吧？别听他们把禁林说得那么吓人，跟着我的提灯走，准能采到顶新鲜的草药！」',
    potionComment: '「嚯，你还会自己熬魔药呢？要是顺手熬出护盾药水，进林子深处的时候揣一瓶准没错！」',
    duelComment: '「刚才听学生说你在决斗场赢了！好样的，不过可别拿火焰咒烤我养的小家伙们啊！」',
    artifactComment: '「这石盒子我前几年巡林子也见过一回，硬撬都撬不开——没想到让你给转开了！」',
  },
  lily: {
    id: 'lily',
    name: '莉莉·伊万斯',
    title: '魔咒优等生 · 格兰芬多',
    house: '格兰芬多',
    bust: '/assets/bust_npc_2.webp',
    idleLoop: '/assets/idle_lily_illustrated_sbs.mp4',
    preferredLocations: ['library', 'great_hall', 'transfiguration'],
    accent: '#d96b48',
    greeting: '「你也是从麻瓜世界那边转过来的吗？别紧张，刚来那会儿我也连猫头鹰邮局怎么寄信都搞不懂，笔记可以借你抄。」',
    potionComment: '「你的魔药笔记能借我瞄一眼吗？我刚才按课本逆时针搅了七圈，颜色还是偏淡了一点。」',
    duelComment: '「看你在决斗场里用盔甲护身反震回去那一下太帅了！魔咒课后教教我怎么掐那个提前量吧。」',
    artifactComment: '「哇，这件古代遗物上的符文还会自己发暖光！我好像在图书馆旧史里见过类似的插图。」',
  },
  sirius: {
    id: 'sirius',
    name: '西里斯·布莱克',
    title: '密道探险家 · 格兰芬多',
    house: '格兰芬多',
    bust: '/assets/bust_npc_4.webp',
    idleLoop: '/assets/idle_sirius_illustrated_sbs.mp4',
    preferredLocations: ['hogsmeade', 'duel_hall', 'astronomy'],
    accent: '#8a7ae6',
    greeting: '「转学生？看起来不像那种成天抱着校规念经的乖宝宝。晚上要是想去霍格莫德喝杯热的，记得叫我。」',
    potionComment: '「行啊你，居然没把斯内普的地窖熏黑？下次熬出复方汤剂记得分我半瓶，我有大事要干。」',
    duelComment: '「干得漂亮！刚刚那场决斗要是让费尔奇撞见，估计得气得把拖把都折断。走，去三把扫帚庆祝！」',
    artifactComment: '「禁林里的机关盒居然真藏着好东西？早知道上次夜游我就不光顾着躲人马了。」',
  },
};

export interface IngredientDef {
  id: string;
  name: string;
  icon: string;
  rarity: '常见' | '稀有' | '珍稀';
  desc: string;
}

export const INGREDIENTS: Record<string, IngredientDef> = {
  moonstone: { id: 'moonstone', name: '月长石粉', icon: '🌙', rarity: '常见', desc: '在月光下研细的银白石粉，稳定药性必备。' },
  dittany: { id: 'dittany', name: '白鲜香精', icon: '🌿', rarity: '常见', desc: '带清凉草木香的翠绿滴液，疗伤与护盾药核心。' },
  sopophorous: { id: 'sopophorous', name: '瞌睡豆', icon: '🫘', rarity: '常见', desc: '用银刀背压出的银色汁液，熬制活地狱汤剂关键。' },
  bicorn: { id: 'bicorn', name: '双角兽角粉', icon: '🦴', rarity: '稀有', desc: '禁林枯树穴中偶得的稀缺粉末，复方汤剂主料。' },
  boomslang: { id: 'boomslang', name: '非洲树蛇皮', icon: '🐍', rarity: '稀有', desc: '带着微弱魔力光泽的干蜕皮，令药剂产生质变。' },
  unicorn_hair: { id: 'unicorn_hair', name: '独角兽尾毛', icon: '✨', rarity: '珍稀', desc: '挂在禁林溪边树枝上的银光尾毛，顶级护盾与增幅材。' },
};

export interface PotionRecipe {
  id: string;
  name: string;
  en: string;
  color: string;
  glow: string;
  ingredients: string[];
  targetTemp: [number, number]; // 0-100
  stirPattern: ('cw' | 'ccw')[];
  effectDesc: string;
  duelEffect: 'heal' | 'shield' | 'weaken' | 'boost';
  pointsReward: number;
}

export const POTION_RECIPES: PotionRecipe[] = [
  {
    id: 'cheering',
    name: '欢欣剂',
    en: 'Cheering Charm Draught',
    color: '#f5b041',
    glow: 'rgba(245, 176, 65, 0.5)',
    ingredients: ['dittany', 'moonstone'],
    targetTemp: [42, 68],
    stirPattern: ['cw', 'cw', 'ccw'],
    effectDesc: '决斗中回复 40 点生命值，或赠予 NPC 提升好感。',
    duelEffect: 'heal',
    pointsReward: 8,
  },
  {
    id: 'shield_brew',
    name: '护盾魔药',
    en: 'Aegis Draught',
    color: '#4ea8de',
    glow: 'rgba(78, 168, 222, 0.5)',
    ingredients: ['dittany', 'unicorn_hair'],
    targetTemp: [50, 72],
    stirPattern: ['ccw', 'cw', 'ccw', 'cw'],
    effectDesc: '决斗中瞬间补满魔力并获得 6 秒强效护盾。',
    duelEffect: 'shield',
    pointsReward: 14,
  },
  {
    id: 'living_death',
    name: '活地狱汤剂',
    en: 'Draught of Living Death',
    color: '#9b72cf',
    glow: 'rgba(155, 114, 207, 0.5)',
    ingredients: ['sopophorous', 'moonstone', 'bicorn'],
    targetTemp: [58, 78],
    stirPattern: ['ccw', 'ccw', 'cw', 'ccw'],
    effectDesc: '决斗中令对手晕眩减速并削弱其下一发魔咒。',
    duelEffect: 'weaken',
    pointsReward: 16,
  },
  {
    id: 'polyjuice',
    name: '复方汤剂',
    en: 'Polyjuice Potion',
    color: '#48b878',
    glow: 'rgba(72, 184, 120, 0.5)',
    ingredients: ['bicorn', 'boomslang', 'dittany'],
    targetTemp: [62, 82],
    stirPattern: ['cw', 'ccw', 'cw', 'cw', 'ccw'],
    effectDesc: '决斗中 8 秒咒语威力翻倍，并大幅提升斯内普评价。',
    duelEffect: 'boost',
    pointsReward: 20,
  },
];

export interface SpellDef {
  id: string;
  name: string;
  latin: string;
  cost: number;
  damage: number;
  color: string;
  desc: string;
  starter?: boolean;
}

export const SPELLS: Record<string, SpellDef> = {
  stupefy: {
    id: 'stupefy',
    name: '昏昏倒地',
    latin: 'Stupefy',
    cost: 16,
    damage: 18,
    color: '#ef476f',
    desc: '红光击退咒，弹速快、消耗低，最稳的起手压制咒。',
    starter: true,
  },
  expelliarmus: {
    id: 'expelliarmus',
    name: '除你武器',
    latin: 'Expelliarmus',
    cost: 24,
    damage: 25,
    color: '#ffd166',
    desc: '猩红金弧缴械咒，命中可打断敌方蓄力并击飞魔杖。',
    starter: true,
  },
  incendio: {
    id: 'incendio',
    name: '火焰熊熊',
    latin: 'Incendio',
    cost: 34,
    damage: 36,
    color: '#ff7b29',
    desc: '炽热烈焰冲击，高爆发伤害并附带灼烧余波。',
    starter: true,
  },
  protego: {
    id: 'protego',
    name: '盔甲护身',
    latin: 'Protego',
    cost: 14,
    damage: 0,
    color: '#56cfe1',
    desc: '精准抓时机架起屏障，完美格挡可直接反弹敌方魔咒！',
    starter: true,
  },
  sectumsempra: {
    id: 'sectumsempra',
    name: '神锋无影',
    latin: 'Sectumsempra',
    cost: 42,
    damage: 48,
    color: '#c77dff',
    desc: '极快银紫斩击咒，击败斯莱特林精英后领悟。',
  },
  patronus: {
    id: 'patronus',
    name: '呼神护卫',
    latin: 'Expecto Patronum',
    cost: 48,
    damage: 54,
    color: '#a8f9ff',
    desc: '银白守护神光潮，击碎一切黑魔法并回复 20 点生命。',
  },
};

export interface ForagingNode {
  id: string;
  name: string;
  risk: '低风险' | '中风险' | '高风险';
  desc: string;
  loot: { id: string; weight: number }[];
  galleonChance: number;
}

export const FORAGING_NODES: ForagingNode[] = [
  {
    id: 'moss_slope',
    name: '月光苔藓坡',
    risk: '低风险',
    desc: '海格提灯刚好照得到的坡地，石缝间长满白鲜与月长石碎屑。',
    loot: [
      { id: 'dittany', weight: 45 },
      { id: 'moonstone', weight: 40 },
      { id: 'sopophorous', weight: 15 },
    ],
    galleonChance: 0.25,
  },
  {
    id: 'root_hollow',
    name: '枯橡树根穴',
    risk: '中风险',
    desc: '盘根错节的古树洞，偶尔能捡到双角兽角粉与干枯蛇蜕。',
    loot: [
      { id: 'bicorn', weight: 38 },
      { id: 'boomslang', weight: 32 },
      { id: 'sopophorous', weight: 30 },
    ],
    galleonChance: 0.4,
  },
  {
    id: 'unicorn_brook',
    name: '独角兽溪涧',
    risk: '高风险',
    desc: '冷雾深处的银色溪流，灌木枝头挂着罕见的独角兽尾毛。',
    loot: [
      { id: 'unicorn_hair', weight: 42 },
      { id: 'bicorn', weight: 30 },
      { id: 'boomslang', weight: 28 },
    ],
    galleonChance: 0.55,
  },
  {
    id: 'ancient_stela',
    name: '迷雾古碑旁',
    risk: '中风险',
    desc: '刻满旧校徽的断碑下散落着魔药干材与旧时代的金加隆。',
    loot: [
      { id: 'moonstone', weight: 30 },
      { id: 'unicorn_hair', weight: 25 },
      { id: 'boomslang', weight: 25 },
      { id: 'dittany', weight: 20 },
    ],
    galleonChance: 0.7,
  },
];

export interface RuneBoxDef {
  id: string;
  name: string;
  subtitle: string;
  artifactName: string;
  artifactDesc: string;
  galleons: number;
  loreClue: string;
  // 8 positions (0..7), target is 0 for all 3 rings [outer, mid, inner]
  initialRings: [number, number, number];
  // When rotating ring i by +1, which rings move by how much
  coupling: [
    [number, number, number],
    [number, number, number],
    [number, number, number]
  ];
  hintText: string;
}

export const RUNE_BOXES: RuneBoxDef[] = [
  {
    id: 'raven_seal',
    name: '青铜星纹石盒',
    subtitle: '机关难度 · 入门',
    artifactName: '拉文克劳星象残页',
    artifactDesc: '一页泛着淡蓝微光的旧羊皮纸，记载着四楼暗门与星轨的对应法则。',
    galleons: 25,
    loreClue: '残页背面写着：「当三环归零，四巨头留下的旧契约便会在星空穹顶下回应异乡人。」',
    initialRings: [2, 6, 4],
    coupling: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 1],
    ],
    hintText: '先转外环让它归零，再转中环对齐，最后微调内环。',
  },
  {
    id: 'serpent_clasp',
    name: '翡翠蛇鳞锁盒',
    subtitle: '机关难度 · 进阶',
    artifactName: '斯莱特林银蛇纹扣',
    artifactDesc: '冰凉沉手的银绿斗篷扣，靠近黑湖地窖时会发出低沉的嘶鸣共鸣。',
    galleons: 35,
    loreClue: '盒底暗刻着一段拉丁小字：「非纯血亦非庸才，唯能驾驭火候与秘密者得见真章。」',
    initialRings: [3, 5, 2],
    coupling: [
      [1, 1, 0],
      [0, 1, 2],
      [1, 0, 1],
    ],
    hintText: '中环每转一格会带动内环走两格，善用内环联动外环来找零点。',
  },
  {
    id: 'gryffin_wax',
    name: '金狮火漆秘匣',
    subtitle: '机关难度 · 大师',
    artifactName: '戈德里克火漆印章',
    artifactDesc: '温热如炭火的黄铜狮纹印章，携带着城堡最早一批决斗者的勇气余温。',
    galleons: 50,
    loreClue: '印章内侧藏着一句赠言：「给所有不请自来的转学生——霍格沃茨从不拒绝真正敢推门的人。」',
    initialRings: [5, 3, 6],
    coupling: [
      [1, 2, 0],
      [0, 1, 1],
      [1, 1, 1],
    ],
    hintText: '内环可同步推动三环，先用外环和中环拉平差值，再用内环整体归零。',
  },
];

export const PERIODS = ['清晨', '上午课', '午后', '夜晚'] as const;

export const STAT_LABELS: Record<StatKey, string> = {
  charms: '魔咒',
  transfiguration: '变形',
  potions: '魔药',
  dada: '黑防',
  herbology: '草药',
  reputation: '声望',
};
