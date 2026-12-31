import React, { useEffect, useRef, useState } from 'react';
import {
  ATTR_META,
  HOUSE_CARDS,
  HomeActFlags,
  HomeActState,
  HomeStoryEntry,
  HomeVisualStage,
  NarrativeBlock,
  SKILL_LEVEL_LABELS,
  SKILL_META,
} from '../deck/dossierStore';
import { NotchedFrame, SacredGeometryBg, MarbleBar, HouseCrestSvg, ScrollGlyphSvg } from '../components/ArcaneUi';
import { deckAudio } from '../deck/audio';

interface HomeSceneCardProps {
  state: HomeActState;
  onUpdate: (updater: (prev: HomeActState) => HomeActState) => void;
  onEnterCastleDeck: () => void;
  onResetAll: () => void;
}

type HomeTab = 'story' | 'archive' | 'schedule' | 'map';

const STAGE_MEDIA: Record<HomeVisualStage, { video: string; poster: string; objectPos: string }> = {
  kitchen: {
    video: '/assets/bg_home_kitchen_loop.mp4',
    poster: '/assets/bg_home_kitchen.webp',
    objectPos: 'center 34%',
  },
  doorway: {
    video: '/assets/bg_home_doorway_loop.mp4',
    poster: '/assets/bg_home_doorway.webp',
    objectPos: 'center 30%',
  },
  hagrid: {
    video: '/assets/hagrid_doorway_loop.mp4',
    poster: '/assets/hagrid_doorway.webp',
    objectPos: 'center 18%',
  },
};

const SCHEDULE_PREVIEW = [
  { day: '周一', morning: '魔咒课 · 弗立维', afternoon: '草药课 · 温室一' },
  { day: '周二', morning: '变形术 · 麦格', afternoon: '魔药课 · 地下教室' },
  { day: '周三', morning: '魔法史 · 宾斯', afternoon: '飞行课 · 城堡草坪' },
  { day: '周四', morning: '黑魔法防御术', afternoon: '图书馆自习' },
  { day: '周五', morning: '魔药课 · 斯内普', afternoon: '天文课 · 午夜塔楼' },
];

const MAP_NODES = [
  { id: 'home', name: '家中 · 伦敦郊外', desc: '1991 年七月清晨，一切从这封信开始', status: '当前所在', x: 24, y: 68, active: true },
  { id: 'leaky', name: '破釜酒吧', desc: '伦敦查令十字路隐秘入口', status: '7月31日解锁', x: 46, y: 54, active: false },
  { id: 'diagon', name: '对角巷', desc: '古灵阁、奥利凡德魔杖店与丽痕书店', status: '即将前往', x: 64, y: 42, active: false },
  { id: 'kingscross', name: '国王十字车站', desc: '九又四分之三站台 · 9月1日发车', status: '待启程', x: 52, y: 24, active: false },
  { id: 'hogwarts', name: '霍格沃茨城堡', desc: '五张联动玩法卡组所在的苏格兰古堡', status: '可提前试玩', x: 78, y: 18, active: false },
];

export const HomeSceneCard: React.FC<HomeSceneCardProps> = ({
  state,
  onUpdate,
  onEnterCastleDeck,
  onResetAll,
}) => {
  const [tab, setTab] = useState<HomeTab>('story');
  const [letterOpen, setLetterOpen] = useState(false);
  const [letterPage, setLetterPage] = useState<0 | 1 | 2>(0);
  const [quillInput, setQuillInput] = useState('');
  const [chapterDoneModal, setChapterDoneModal] = useState(false);
  const logRef = useRef<HTMLDivElement | null>(null);

  const { dossier, flags } = state;
  const house = HOUSE_CARDS.find((h) => h.id === dossier.houseId) || HOUSE_CARDS[2];
  const stageMedia = STAGE_MEDIA[state.visualStage] || STAGE_MEDIA.kitchen;

  // Auto-scroll smoothly to latest narrative beat
  useEffect(() => {
    if (tab === 'story' && logRef.current) {
      logRef.current.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [state.entries.length, tab]);

  const appendEntry = (
    entry: Omit<HomeStoryEntry, 'id'>,
    patch?: Partial<HomeActState>,
    flagPatch?: Partial<HomeActFlags>
  ) => {
    onUpdate((prev) => ({
      ...prev,
      ...patch,
      flags: flagPatch ? { ...prev.flags, ...flagPatch } : prev.flags,
      entries: [
        ...prev.entries,
        { ...entry, id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 5)}` },
      ].slice(-12),
    }));
  };

  const openLetterModal = (page: 0 | 1 | 2 = 0) => {
    deckAudio.playChime(580);
    setLetterPage(page);
    setLetterOpen(true);
    if (!state.letterRead) {
      onUpdate((prev) => ({
        ...prev,
        letterRead: true,
        flags: { ...prev.flags, readLetter: true },
      }));
    }
  };

  const buildHagridArrivalBlocks = (curFlags: HomeActFlags): NarrativeBlock[] => {
    const blocks: NarrativeBlock[] = [
      {
        kind: 'scene',
        text: '门闩拉开的一瞬，七月末炽白的晨光连同玄关里扬起的金尘一并灌了进来。门外站着个高得几乎把门楣整个遮住的巨人——浓密纠结的黑胡子垂到胸口，身上裹着件厚实的棕色鼹鼠皮大衣，肩头斜靠着一把褪了色的破旧粉红雨伞。街边树荫下，一辆漆黑的老式重型摩托正安静地熄着火，边斗擦得发亮。',
      },
      {
        kind: 'action',
        text: '他不得不深深弯下腰，先把半颗乱蓬蓬的大脑袋探进玄关，那双甲虫般乌黑发亮的眼睛瞬间笑弯起来，顺手拿粉红伞柄轻轻叩了叩门框。',
      },
      {
        kind: 'say',
        speaker: '鲁伯·海格',
        text: `“早安，${dossier.name}！我没迟到吧？路上风挺大，这老伙计跑得比平时还顺些。我是鲁伯·海格，霍格沃茨的钥匙保管员和猎场看守——邓布利多教授特意嘱咐我今天一早来接你去对角巷置办东西。”`,
      },
    ];

    if (curFlags.fedOwl) {
      blocks.push(
        {
          kind: 'action',
          text: '海格说着咧嘴乐出了声，大巴掌在鼹鼠皮大衣口袋上拍得砰砰响。',
        },
        {
          kind: 'say',
          speaker: '鲁伯·海格',
          text: '“对了，上周给你送信那只灰褐猫头鹰飞回棚屋时，喙上还沾着水珠呢！死活赖在窗台边不肯走，我拿两块培根皮才把它哄回架子上——它可喜欢你家厨房了！”',
        }
      );
    }

    if (curFlags.askedFinancialAid) {
      blocks.push(
        {
          kind: 'action',
          text: '他顿了顿，伸进大衣最深的内袋里摸索半天，避开一小包发硬的岩皮饼，郑重其事地掏出一张边角微皱、沾着淡淡茶印的羊皮纸凭证递到你手里。',
        },
        {
          kind: 'say',
          speaker: '鲁伯·海格',
          text: '“你上周在回信里问起助学金的事，麦格教授一转头就报给了邓布利多教授。拿着这张霍格沃茨助学凭证——对角巷的二手课本、铅锡坩埚和长袍都够着呢，千万别拘束。”',
        }
      );
    } else if (curFlags.checkedSavings) {
      blocks.push(
        {
          kind: 'action',
          text: '爸爸从厨房走出来，把早已封好的一只牛皮纸信封放到玄关小桌上，里头整整齐齐码着准备换汇的英镑钞票；海格一眼瞅见，赞许地点了点头。',
        },
        {
          kind: 'say',
          speaker: '鲁伯·海格',
          text: '“准备得真周全！古灵阁那帮妖精最喜欢清清楚楚的账目，一会儿进了对角巷，我先带你们去换加隆。”',
        }
      );
    }

    if (dossier.blood === '麻瓜出身') {
      blocks.push({
        kind: 'say',
        speaker: '妈妈',
        text: '“天哪……您比信里写得还要高大得多。快请进吧，水壶刚烧开。”',
      });
    } else {
      blocks.push({
        kind: 'say',
        speaker: '爸爸',
        text: '“真是辛苦您大老远跑这一趟，海格先生。书单和行囊都收拾在门边了。”',
      });
    }

    return blocks;
  };

  // Playable 5-Beat Home Arc (1991-07-24 08:00 -> 1991-07-31 08:05)
  const choices = (() => {
    if (state.beat === 0) {
      return [
        {
          label: '挑开火漆，细读录取信、书单与海格便条',
          tag: '翻阅来信',
          run: () => {
            openLetterModal(0);
            const blocks: NarrativeBlock[] = [
              {
                kind: 'scene',
                text: '脆裂的暗红火漆在指腹下分开，三张厚实微糙的羊皮纸滑落桌面——正上方印着狮、蛇、鹰、獾交缠的校徽，字迹笔锋利落，底下附着一年级课本与器材清单，最末还压着一张字迹歪扭粗大、沾着一点茶渍的手写便条。',
              },
              {
                kind: 'action',
                text: '爸爸凑过头来，食指抵着清单从上往下逐行轻点，念到“标准二号铅锡坩埚”和“自带魔杖”时，嘴角抽了一下。',
              },
              {
                kind: 'say',
                speaker: '爸爸',
                text:
                  dossier.blood === '麻瓜出身'
                    ? '“猫头鹰、坩埚、水晶小瓶……这些东西伦敦哪条街有卖？总不能真打个公共电话去问吧。”'
                    : '“书单还是老样子，不过海格特意留了条子，说 7 月 31 日一早亲自登门接你去对角巷。”',
              },
            ];
            appendEntry(
              { chapterLabel: '1991-07-24 · 08:10', tag: '已收入档案', blocks },
              { beat: 1, letterRead: true, homeDate: '1991-07-24 · 08:10' },
              { readLetter: true }
            );
          },
        },
        {
          label: '先给窗台上等回信的猫头鹰倒一碟清水',
          tag: '洞察 +1',
          run: () => {
            deckAudio.playChime(620);
            const blocks: NarrativeBlock[] = [
              {
                kind: 'scene',
                text: '你从橱柜边取了一只浅沿白瓷碟，接了半碟凉白开轻轻推到木窗台上。阳光穿过薄纱帘，照得水面微微晃动。',
              },
              {
                kind: 'action',
                text: '那只棕褐猫头鹰先警觉地偏了偏头，随后把尖喙探进水里连啜三口，满意地抖了抖翅羽，顺带伸出绑着细麻绳的右爪，轻轻敲了敲窗棂。',
              },
              {
                kind: 'say',
                speaker: '妈妈',
                text: '“它倒是通人性得很。快把信拆开看看吧，省得人家等急了。”',
              },
            ];
            onUpdate((prev) => ({
              ...prev,
              beat: 1,
              owlFed: true,
              homeDate: '1991-07-24 · 08:10',
              flags: { ...prev.flags, fedOwl: true },
              dossier: {
                ...prev.dossier,
                attrs: {
                  ...prev.dossier.attrs,
                  insight: Math.min(10, prev.dossier.attrs.insight + 1),
                },
              },
              entries: [
                ...prev.entries,
                {
                  id: `h_${Date.now()}_owl`,
                  chapterLabel: '1991-07-24 · 08:10',
                  tag: '洞察 +1 · 猫头鹰记住了你',
                  blocks,
                },
              ].slice(-12),
            }));
          },
        },
        {
          label: '先把信推到爸妈手边，看看他们怎么商量',
          tag: '家人的态度',
          run: () => {
            deckAudio.playChime(540);
            const blocks: NarrativeBlock[] = [
              {
                kind: 'action',
                text: '你把沉甸甸的信封往前一推。妈妈放下茶杯，小心地揭开火漆，抽出三张羊皮纸与爸爸并肩读了起来，厨房里一时间只剩锡壶的轻微水声。',
              },
              {
                kind: 'say',
                speaker: '爸爸',
                text:
                  dossier.blood === '纯血'
                    ? '“海格 7 月 31 日亲自来接，倒省得我们再挤破釜酒吧的早高峰。你心里有什么盘算？”'
                    : '“落款是副校长米勒娃·麦格，后面还夹了张叫海格的人写的便条——他说下周三早上八点亲自上门解释。听起来不像是糊弄人的。”',
              },
              {
                kind: 'say',
                speaker: '妈妈',
                text: `“不管是真是假，${dossier.name}，你自己想去看看吗？”`,
              },
            ];
            appendEntry(
              { chapterLabel: '1991-07-24 · 08:10', tag: '家人商议', blocks },
              { beat: 1, letterRead: true, homeDate: '1991-07-24 · 08:10' },
              { showedParents: true, readLetter: true }
            );
          },
        },
      ];
    }

    if (state.beat === 1) {
      return [
        {
          label: '在回信里附笔询问霍格沃茨助学金与二手课本',
          tag: '助学申请',
          run: () => {
            deckAudio.playChime(580);
            const blocks: NarrativeBlock[] = [
              {
                kind: 'action',
                text: '你扯过一张便签纸，在同意入学的回信末尾补写了两行关于助学金与二手教材渠道的询问。妈妈站在桌边看着你落笔，眼里紧绷的弧度松下来一点。',
              },
              {
                kind: 'say',
                speaker: '妈妈',
                text: '“想得真细。既然是一所正规学校，总该给新生留条稳妥的办法。”',
              },
              {
                kind: 'scene',
                text: '你把折好的回信绑在猫头鹰脚踝的细绳上。棕褐色的身影振翅掠过花园树冠，眨眼融进七月淡蓝的天色里。',
              },
            ];
            appendEntry(
              { chapterLabel: '1991-07-24 · 08:30', tag: '回信已寄出 · 助学问询', blocks },
              { beat: 2, budgetAsked: true, homeDate: '1991-07-24 · 08:30' },
              { askedFinancialAid: true }
            );
          },
        },
        {
          label: '陪爸爸核对家里的储蓄，提前备好对角巷换汇预算',
          tag: '预算核对',
          run: () => {
            deckAudio.playChime(560);
            const blocks: NarrativeBlock[] = [
              {
                kind: 'action',
                text: '爸爸从餐柜抽屉里翻出账本和一只厚实的牛皮纸信封，对照着羊皮纸书单一件件估价，最后数出整整齐齐一叠英镑钞票封好。',
              },
              {
                kind: 'say',
                speaker: '爸爸',
                text: '“不管魔法世界怎么换算，先把路费和头一年的行头备足。书单上写了海格 7 月 31 日上门，到时候咱们直接问他银行怎么走。”',
              },
              {
                kind: 'scene',
                text: '回信稳妥地系上猫头鹰的脚爪。它低鸣一声拍翅起飞，窗台边只剩几粒在阳光里打转的绒羽。',
              },
            ];
            appendEntry(
              { chapterLabel: '1991-07-24 · 08:30', tag: '回信已寄出 · 预算已备', blocks },
              { beat: 2, homeDate: '1991-07-24 · 08:30' },
              { checkedSavings: true }
            );
          },
        },
        {
          label: '先把录取信收好，干脆利落写完回信交给猫头鹰',
          tag: '寄出回信',
          run: () => {
            deckAudio.playChime(520);
            const blocks: NarrativeBlock[] = [
              {
                kind: 'action',
                text: '你将三张羊皮纸仔细折回原封收进随身小包，又用家里的圆珠笔写下“准时入学”，系在猫头鹰伸出的脚爪上。',
              },
              {
                kind: 'scene',
                text: '猫头鹰振翅掠过盛夏的绿篱，很快消失在晨光尽头。厨房墙上的挂钟滴答走着，离 7 月 31 日只剩整整七天。',
              },
            ];
            appendEntry(
              { chapterLabel: '1991-07-24 · 08:30', tag: '等待 7 月 31 日', blocks },
              { beat: 2, homeDate: '1991-07-24 · 08:30' }
            );
          },
        },
      ];
    }

    if (state.beat === 2) {
      return [
        {
          label: '快进至 7 月 31 日清晨 · 门铃长鸣',
          tag: '时间推进 · 7月31日',
          run: () => {
            deckAudio.playFanfare();
            const blocks: NarrativeBlock[] = [
              {
                kind: 'scene',
                text: '七天在暑气与翻烂的书单边角里飞快过去。1991 年 7 月 31 日清晨八点整，一阵沉稳而不疾不徐的门铃声骤然响起，震得玄关木门框上的灰尘在晨光里簌簌飘落。',
              },
              {
                kind: 'action',
                text: '透过玄关半开的木门与斑驳树影，门廊外隐约投下一道高大得异乎寻常的轮廓；更远处的路边树荫下，停着一辆通体漆黑、带着铁皮边斗的老式摩托车。',
              },
              {
                kind: 'say',
                speaker: '妈妈',
                text: `“来了！${dossier.name}，那位海格先生准点得很——快去玄关开门吧！”`,
              },
            ];
            appendEntry(
              { chapterLabel: '1991 年 7 月 31 日 · 家中玄关', tag: '门铃响起', blocks },
              {
                beat: 3,
                homeDate: '1991-07-31 · 08:00',
                locationLabel: '家中 · 玄关',
                visualStage: 'doorway',
              }
            );
          },
        },
        {
          label: '趁出发前再翻一遍录取通知书与书单',
          tag: '翻阅来信',
          run: () => openLetterModal(1),
        },
      ];
    }

    if (state.beat === 3) {
      return [
        {
          label: '上前拉开门闩，迎海格进屋',
          tag: '海格登门',
          run: () => {
            deckAudio.playFanfare();
            const blocks = buildHagridArrivalBlocks(flags);
            appendEntry(
              { chapterLabel: '1991-07-31 · 08:05', tag: '鲁伯·海格抵达', blocks },
              {
                beat: 4,
                homeDate: '1991-07-31 · 08:05',
                locationLabel: '家中 · 玄关',
                visualStage: 'hagrid',
              }
            );
          },
        },
        {
          label: '拎上书单和随身行囊，镇定地走到门前迎接',
          tag: '意志沉稳',
          run: () => {
            deckAudio.playFanfare();
            const blocks = buildHagridArrivalBlocks(flags);
            appendEntry(
              { chapterLabel: '1991-07-31 · 08:05', tag: '鲁伯·海格抵达', blocks },
              {
                beat: 4,
                homeDate: '1991-07-31 · 08:05',
                locationLabel: '家中 · 玄关',
                visualStage: 'hagrid',
              }
            );
          },
        },
      ];
    }

    // Beat 4: Animated Hagrid in doorway!
    const finalChoices = [];
    if (!flags.invitedHagridTea) {
      finalChoices.push({
        label: '请海格喝杯热茶，顺便打听对角巷与魔杖店',
        tag: '热茶款待',
        run: () => {
          deckAudio.playChime(660);
          const blocks: NarrativeBlock[] = [
            {
              kind: 'action',
              text: '海格小心地把粉红雨伞靠在伞架旁，接过那只在他掌心里显得像顶针一样小的瓷茶杯，痛快地抿了一大口。',
            },
            {
              kind: 'say',
              speaker: '鲁伯·海格',
              text: '“好茶！咱们先穿过破釜酒吧的后院墙，进对角巷头一站就是古灵阁。魔杖呢，当然只认奥利凡德一家——记住咯，不是你挑魔杖，是魔杖挑巫师。”',
            },
            {
              kind: 'scene',
              text: '门外盛夏的风吹过树梢，老式摩托车的金属车把在日光下闪过一道暖亮的反光。属于 1991 年的魔法世界，就在这道门阶之外。',
            },
          ];
          appendEntry(
            { chapterLabel: '1991-07-31 · 08:15', tag: '对角巷前瞻', blocks },
            {
              homeDate: '1991-07-31 · 08:15',
              money: flags.askedFinancialAid || flags.checkedSavings ? { galleons: 15, sickles: 8, knuts: 0 } : state.money,
            },
            { invitedHagridTea: true }
          );
        },
      });
    }

    finalChoices.push({
      label: '拎起录取信与行囊，随海格出发前往对角巷',
      tag: '第一幕完 · 启程',
      run: () => {
        deckAudio.playFanfare();
        setChapterDoneModal(true);
      },
    });

    return finalChoices;
  })();

  const handleQuillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = quillInput.trim();
    if (!text) return;
    deckAudio.playChime(600);
    setQuillInput('');

    const blocks: NarrativeBlock[] = [
      { kind: 'say', speaker: dossier.name, text: `“${text}”` },
    ];

    if (state.visualStage === 'hagrid') {
      if (/伞|粉红|魔杖|摩托/.test(text)) {
        blocks.push(
          {
            kind: 'action',
            text: '海格闻言下意识把那把褪色的粉红雨伞往身后藏了半寸，胡子底下却忍不住露出一丝憨笑。',
          },
          {
            kind: 'say',
            speaker: '鲁伯·海格',
            text: '“咳，一把顺手的老雨伞罢了！至于外头那辆摩托——借朋友的，坐上去比麻瓜地铁快得多，待会儿到了伦敦市中心咱们还是搭地铁低调些。”',
          }
        );
      } else if (/学院|分院|拉文克劳|格兰芬多|斯莱特林|赫奇帕奇/.test(text)) {
        blocks.push(
          {
            kind: 'action',
            text: '海格拍了拍厚实的鼹鼠皮大衣，甲虫般的黑眼睛眨了眨。',
          },
          {
            kind: 'say',
            speaker: '鲁伯·海格',
            text: `“${house.name}挺好！不管分院帽最后把你送去哪儿，霍格沃茨四个学院各有各的厉害处，你放宽心就行。”`,
          }
        );
      } else {
        blocks.push(
          {
            kind: 'action',
            text: '海格哈哈大笑两声，顺手替你扶稳门边的行李带，阳光把玄关地毯照得暖融融的。',
          },
          {
            kind: 'say',
            speaker: '鲁伯·海格',
            text: '“有劲头！咱们这就动身去破釜酒吧，路上我再慢慢给你讲霍格沃茨的事。”',
          }
        );
      }
    } else if (state.visualStage === 'doorway') {
      blocks.push(
        {
          kind: 'action',
          text: '玄关门外又传来两声轻缓礼貌的敲门声，门板跟着轻轻一震。',
        },
        {
          kind: 'say',
          speaker: '爸爸',
          text: '“先开门请人家进屋说吧，外头太阳晒得厉害。”',
        }
      );
    } else {
      if (/猫头鹰|鸟|喂|水|面包/.test(text)) {
        blocks.push(
          {
            kind: 'action',
            text: '窗台上的棕褐猫头鹰听见动静，偏头眨了眨琥珀色的圆眼，喉间发出极轻的一声咕噜。',
          },
          {
            kind: 'say',
            speaker: '妈妈',
            text: '“看来它真把这儿当驿站了，回信写好就早些放它回去吧。”',
          }
        );
      } else {
        blocks.push(
          {
            kind: 'action',
            text: '爸爸端起红茶抿了一口，目光又落回桌角那枚暗红火漆印上。',
          },
          {
            kind: 'say',
            speaker: '妈妈',
            text: '“别急，咱们一件件来——先把录取信和书单理顺了，等海格 7 月 31 日上门再当面问个明白。”',
          }
        );
      }
    }

    appendEntry({ chapterLabel: state.homeDate, tag: '自由行动', blocks });
  };

  return (
    <div className="hl-page hl-home-page">
      {/* Live Seamless PixVerse v6 Scene Loop Backdrop */}
      <div className="hl-bg-layer" aria-hidden="true">
        <video
          key={stageMedia.video}
          className="hl-bg-layer__art hl-bg-layer__art--scene"
          style={{ objectPosition: stageMedia.objectPos }}
          src={stageMedia.video}
          poster={stageMedia.poster}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
        <div
          className={
            tab === 'story'
              ? 'hl-bg-layer__scrim hl-bg-layer__scrim--scene'
              : 'hl-bg-layer__scrim hl-bg-layer__scrim--deep'
          }
        />
      </div>

      {/* Minimal Hairline Top Location & Date Bar */}
      <header className="hl-topbar hl-topbar--scene">
        <div className="hl-topbar__loc">
          <span className="hl-topbar__place">{state.locationLabel}</span>
          <span className="hl-diamond hl-diamond--sm" />
          <span className="hl-topbar__date">{state.homeDate}</span>
        </div>
        {tab === 'story' && (
          <button type="button" className="hl-letter-chip" onClick={() => openLetterModal(0)}>
            <ScrollGlyphSvg size={14} />
            <span>录取信</span>
          </button>
        )}
      </header>

      {/* Main Content */}
      <main className="hl-home-main">
        {/* TAB 1: THREE-TRACK THEATRICAL STORY STAGE */}
        {tab === 'story' && (
          <section className="hl-story-stage">
            <div className="hl-story-spacer" />

            <NotchedFrame className="hl-story-panel hl-story-panel--theatrical" active>
              <div className="hl-story-panel__head">
                <span className="hl-story-panel__speaker">
                  {state.visualStage === 'hagrid'
                    ? '鲁伯·海格 · 玄关登门'
                    : state.visualStage === 'doorway'
                      ? '1991-07-31 · 门铃响起'
                      : '第一幕 · 1991 年夏'}
                </span>
                <div className="hl-continuity-pills">
                  {flags.fedOwl && <span className="hl-cont-pill">猫头鹰已喂水</span>}
                  {flags.askedFinancialAid && <span className="hl-cont-pill">助学金</span>}
                  {flags.checkedSavings && <span className="hl-cont-pill">英镑已备</span>}
                </div>
              </div>

              {/* Scrollable SillyTavern-grade Three-Track Narrative Log */}
              <div className="hl-three-track-log" ref={logRef}>
                {state.entries.map((entry, idx) => (
                  <article
                    key={entry.id}
                    className={
                      idx === state.entries.length - 1
                        ? 'hl-beat-group hl-beat-group--latest'
                        : 'hl-beat-group'
                    }
                  >
                    {(entry.chapterLabel || entry.tag) && (
                      <div className="hl-beat-meta">
                        {entry.chapterLabel && <span>{entry.chapterLabel}</span>}
                        {entry.tag && <span className="hl-beat-meta__tag">{entry.tag}</span>}
                      </div>
                    )}
                    {entry.blocks.map((blk, bIdx) => {
                      if (blk.kind === 'scene') {
                        return (
                          <p key={bIdx} className="hl-track hl-track--scene">
                            {blk.text}
                          </p>
                        );
                      }
                      if (blk.kind === 'action') {
                        return (
                          <p key={bIdx} className="hl-track hl-track--action">
                            <span className="hl-track__mark" aria-hidden="true">◇</span>
                            {blk.text}
                          </p>
                        );
                      }
                      return (
                        <div key={bIdx} className="hl-track hl-track--say">
                          {blk.speaker && <span className="hl-track__speaker">{blk.speaker}</span>}
                          <p className="hl-track__speech">{blk.text}</p>
                        </div>
                      );
                    })}
                  </article>
                ))}
              </div>

              {/* Compact Stepped-Corner Choice Bars */}
              <div className="hl-choice-list">
                {choices.map((c, idx) => (
                  <NotchedFrame
                    key={idx}
                    as="button"
                    className="hl-choice-btn"
                    onClick={c.run}
                  >
                    <span className="hl-choice-btn__label">{c.label}</span>
                    <span className="hl-choice-btn__tag">{c.tag}</span>
                  </NotchedFrame>
                ))}
              </div>

              {/* Hairline Quill Free-Input */}
              <form className="hl-quill-row" onSubmit={handleQuillSubmit}>
                <input
                  type="text"
                  className="hl-quill-input"
                  value={quillInput}
                  onChange={(e) => setQuillInput(e.target.value)}
                  placeholder={
                    state.visualStage === 'hagrid'
                      ? '对海格说些什么，或问问粉红雨伞与对角巷……'
                      : '写下你想做的事……'
                  }
                />
                <button type="submit" className="hl-quill-send" disabled={!quillInput.trim()}>
                  回应
                </button>
              </form>
            </NotchedFrame>
          </section>
        )}

        {/* TAB 2: ARCHIVE */}
        {tab === 'archive' && (
          <section className="hl-tab-scroll">
            <div className="hl-archive-hero">
              <div className="hl-archive-hero__geo">
                <SacredGeometryBg size={172} />
                <div className="hl-archive-hero__crest">
                  <HouseCrestSvg houseId={house.id} size={74} />
                </div>
              </div>
              <div className="hl-eyebrow">STUDENT ARCHIVE · 1991</div>
              <h2 className="hl-archive-name">{dossier.name}</h2>
              <p className="hl-archive-sub">
                {house.name} · {dossier.gender} · {dossier.blood} · {dossier.origin}
              </p>
              <div className="hl-archive-vitals">
                <span>生命 {state.health}%</span>
                <span className="hl-diamond hl-diamond--sm" />
                <span>
                  {state.money.galleons} 加隆 · {state.money.sickles} 西可 · {state.money.knuts} 纳特
                </span>
              </div>
            </div>

            <NotchedFrame className="hl-panel hl-panel--mb">
              <div className="hl-panel__title">随身物品与线索</div>
              <div className="hl-archive-items-stack">
                <NotchedFrame as="button" className="hl-item-row" onClick={() => openLetterModal(0)} active>
                  <div className="hl-item-row__main">
                    <strong className="hl-item-title-inline">
                      <ScrollGlyphSvg size={16} />
                      <span>霍格沃茨录取通知书</span>
                    </strong>
                    <span>含一年级书单与海格 7 月 31 日上门便条</span>
                  </div>
                  <span className="hl-item-row__cta">点击翻阅</span>
                </NotchedFrame>

                {flags.askedFinancialAid && state.beat >= 4 && (
                  <div className="hl-clue-row">
                    <strong>霍格沃茨助学金凭证</strong>
                    <span>海格自大衣内袋递来 · 可抵扣对角巷二手书与坩埚费用</span>
                  </div>
                )}

                {flags.checkedSavings && (
                  <div className="hl-clue-row">
                    <strong>古灵阁换汇英镑信封</strong>
                    <span>爸爸在厨房提前核对封存 · 准备进入对角巷兑换加隆</span>
                  </div>
                )}

                {flags.fedOwl && (
                  <div className="hl-clue-row">
                    <strong>猫头鹰的好感</strong>
                    <span>曾给送信的灰褐猫头鹰喂过清水 · 海格对此印象深刻</span>
                  </div>
                )}
              </div>
            </NotchedFrame>

            <NotchedFrame className="hl-panel hl-panel--mb">
              <div className="hl-panel__title">基础属性</div>
              <div className="hl-bar-list">
                {ATTR_META.map((a) => (
                  <div key={a.key} className="hl-bar-row">
                    <span className="hl-bar-row__name">{a.label}</span>
                    <div className="hl-bar-row__track">
                      <MarbleBar
                        value={dossier.attrs[a.key]}
                        max={10}
                        accent={dossier.attrs[a.key] > 5 ? 'gold' : 'ivory'}
                      />
                    </div>
                    <span className="hl-bar-row__num">{dossier.attrs[a.key]}</span>
                  </div>
                ))}
              </div>
            </NotchedFrame>

            <NotchedFrame className="hl-panel hl-panel--mb">
              <div className="hl-panel__title">初始技能</div>
              <div className="hl-bar-list">
                {SKILL_META.map((s) => (
                  <div key={s.key} className="hl-bar-row">
                    <span className="hl-bar-row__name">{s.label}</span>
                    <div className="hl-bar-row__track">
                      <MarbleBar
                        value={dossier.skills[s.key]}
                        max={5}
                        accent={dossier.skills[s.key] > 0 ? 'gold' : 'ivory'}
                      />
                    </div>
                    <span className="hl-bar-row__num hl-bar-row__num--wide">
                      {SKILL_LEVEL_LABELS[dossier.skills[s.key]]}
                    </span>
                  </div>
                ))}
              </div>
            </NotchedFrame>

            <div className="hl-archive-footer-actions">
              <NotchedFrame as="button" className="hl-cta-btn" onClick={onEnterCastleDeck}>
                <span>前往霍格沃茨城堡五卡组试玩</span>
              </NotchedFrame>
              <button type="button" className="hl-text-link" onClick={onResetAll}>
                重置档案 · 重新填写新生资料
              </button>
            </div>
          </section>
        )}

        {/* TAB 3: SCHEDULE */}
        {tab === 'schedule' && (
          <section className="hl-tab-scroll">
            <div className="hl-section-head">
              <div className="hl-eyebrow">TERM TIMETABLE · 1991</div>
              <h2 className="hl-section-title">一年级课程预告</h2>
              <p className="hl-section-desc">当前处于 1991 年暑假，9 月 1 日开学后正式按课表上课。</p>
            </div>
            <NotchedFrame className="hl-panel">
              <div className="hl-schedule-list">
                {SCHEDULE_PREVIEW.map((row) => (
                  <div key={row.day} className="hl-schedule-row">
                    <span className="hl-schedule-row__day">{row.day}</span>
                    <div className="hl-schedule-row__slots">
                      <span>上午：{row.morning}</span>
                      <span>下午：{row.afternoon}</span>
                    </div>
                  </div>
                ))}
              </div>
            </NotchedFrame>
          </section>
        )}

        {/* TAB 4: MAP */}
        {tab === 'map' && (
          <section className="hl-tab-scroll">
            <div className="hl-section-head">
              <div className="hl-eyebrow">WORLD MAP · BRITAIN 1991</div>
              <h2 className="hl-section-title">魔法英国行迹图</h2>
              <p className="hl-section-desc">从伦敦郊外家中启程，经破釜酒吧与对角巷，驶向苏格兰高地。</p>
            </div>

            <NotchedFrame className="hl-map-frame">
              <svg viewBox="0 0 100 84" className="hl-map-svg" aria-hidden="true">
                <polyline
                  points="24,68 46,54 64,42 52,24 78,18"
                  fill="none"
                  stroke="rgba(201,169,110,0.45)"
                  strokeWidth="0.55"
                  strokeDasharray="1.8 1.5"
                />
                {MAP_NODES.map((n) => (
                  <g key={n.id}>
                    {n.active && (
                      <circle cx={n.x} cy={n.y} r="4.6" fill="none" stroke="#e8d09c" strokeWidth="0.45" opacity="0.65" />
                    )}
                    <rect
                      x={n.x - 1.6}
                      y={n.y - 1.6}
                      width="3.2"
                      height="3.2"
                      transform={`rotate(45 ${n.x} ${n.y})`}
                      fill={n.active ? '#e8d09c' : '#111b24'}
                      stroke="#c9a96e"
                      strokeWidth="0.55"
                    />
                  </g>
                ))}
              </svg>
              <div className="hl-map-list">
                {MAP_NODES.map((n) => (
                  <div key={n.id} className={n.active ? 'hl-map-node hl-map-node--active' : 'hl-map-node'}>
                    <div>
                      <strong>{n.name}</strong>
                      <span>{n.desc}</span>
                    </div>
                    <em className="hl-map-node__status">{n.status}</em>
                  </div>
                ))}
              </div>
            </NotchedFrame>

            <div className="hl-archive-footer-actions">
              <NotchedFrame as="button" className="hl-cta-btn" onClick={onEnterCastleDeck} active>
                <span>提前进入霍格沃茨城堡五卡组</span>
              </NotchedFrame>
            </div>
          </section>
        )}
      </main>

      {/* Bottom 4-Tab Hairline Dock */}
      <nav className="hl-dock" aria-label="主导航">
        {(
          [
            { id: 'story', label: '剧情', icon: '✦' },
            { id: 'archive', label: '档案', icon: '◈' },
            { id: 'schedule', label: '课表', icon: '☷' },
            { id: 'map', label: '地图', icon: '◎' },
          ] as { id: HomeTab; label: string; icon: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'hl-dock__item hl-dock__item--active' : 'hl-dock__item'}
            onClick={() => {
              deckAudio.playChime(500);
              setTab(item.id);
            }}
          >
            <span className="hl-dock__icon" aria-hidden="true">{item.icon}</span>
            <span className="hl-dock__label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* 3-Page Hogwarts Letter Inspection Modal */}
      {letterOpen && (
        <div className="hl-modal-backdrop" onClick={() => setLetterOpen(false)}>
          <div className="hl-modal-box" onClick={(e) => e.stopPropagation()}>
            <NotchedFrame className="hl-letter-modal" active>
              <div className="hl-letter-modal__head">
                <div className="hl-letter-modal__tabs">
                  {(['录取通知书', '一年级书单', '海格便条'] as const).map((t, i) => (
                    <button
                      key={t}
                      type="button"
                      className={
                        letterPage === i
                          ? 'hl-seg-tab hl-seg-tab--active'
                          : 'hl-seg-tab'
                      }
                      onClick={() => setLetterPage(i as 0 | 1 | 2)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button type="button" className="hl-modal-close" onClick={() => setLetterOpen(false)}>
                  ×
                </button>
              </div>

              <div className="hl-letter-sheet">
                {letterPage === 0 && (
                  <>
                    <div className="hl-letter-sheet__crest">HOGWARTS SCHOOL OF WITCHCRAFT AND WIZARDRY</div>
                    <h3>霍格沃茨魔法学校</h3>
                    <p className="hl-letter-sheet__meta">校长：阿不思·邓布利多（国际魔法师联合会主席、威森加摩首席魔法师）</p>
                    <p>亲爱的 {dossier.name}：</p>
                    <p>
                      我们愉快地通知您，您已获准在霍格沃茨魔法学校就读。随信附上所需书籍及装备一览表。
                      学期定于九月一日开始，我们将于七月三十一日前静候您的猫头鹰带来您的回信。
                    </p>
                    <p className="hl-letter-sheet__sign">副校长（女）<br />米勒娃·麦格 谨上</p>
                  </>
                )}
                {letterPage === 1 && (
                  <>
                    <div className="hl-letter-sheet__crest">FIRST-YEAR REQUIREMENTS · 1991</div>
                    <h3>一年级新生制服与课本</h3>
                    <ul className="hl-letter-list">
                      <li>三套素面工作袍（黑色）与一顶日间尖顶帽</li>
                      <li>《标准咒语，初级》— 米兰达·戈沙克 著</li>
                      <li>《魔法史》— 巴希达·巴沙特 著</li>
                      <li>《魔法药剂与药水》— 阿森尼·吉格 著</li>
                      <li>一支魔杖、一只标准二号铅锡坩埚与一套玻璃小药瓶</li>
                    </ul>
                  </>
                )}
                {letterPage === 2 && (
                  <>
                    <div className="hl-letter-sheet__crest">HANDWRITTEN NOTE · R. HAGRID</div>
                    <h3>海格的便条</h3>
                    <p>亲爱的 {dossier.name}：</p>
                    <p>
                      邓布利多教授嘱咐我 7 月 31 日早上八点亲自上门接你，顺道领你去破釜酒吧后面的对角巷买齐书本、坩埚和魔杖。
                      别担心路费换算，到了古灵阁一切都好办！
                    </p>
                    <p className="hl-letter-sheet__sign">— 鲁伯·海格（钥匙保管员与猎场看守）</p>
                  </>
                )}
              </div>
            </NotchedFrame>
          </div>
        </div>
      )}

      {/* Act I Completion Modal */}
      {chapterDoneModal && (
        <div className="hl-modal-backdrop" onClick={() => setChapterDoneModal(false)}>
          <div className="hl-modal-box" onClick={(e) => e.stopPropagation()}>
            <NotchedFrame className="hl-panel hl-done-modal" active>
              <div className="hl-eyebrow">ACT I COMPLETE · 1991-07-31</div>
              <h3 className="hl-done-modal__title">启程前往对角巷</h3>
              <p className="hl-done-modal__desc">
                {dossier.name} 已收好录取通知书，在海格的带领下迈出家门。接下来可直接体验霍格沃茨城堡五张联动玩法卡组（魔药、决斗、禁林、宿舍地图与剧情回响）。
              </p>
              <div className="hl-done-modal__actions">
                <NotchedFrame as="button" className="hl-cta-btn" onClick={onEnterCastleDeck} active>
                  <span>进入霍格沃茨五卡组</span>
                </NotchedFrame>
                <button type="button" className="hl-text-link" onClick={() => setChapterDoneModal(false)}>
                  留在玄关继续翻看档案
                </button>
              </div>
            </NotchedFrame>
          </div>
        </div>
      )}
    </div>
  );
};
