import React, { useState } from 'react';
import {
  ATTR_META,
  HOUSE_CARDS,
  HomeActState,
  HomeStoryEntry,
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

  const { dossier } = state;
  const house = HOUSE_CARDS.find((h) => h.id === dossier.houseId) || HOUSE_CARDS[2];
  const latestEntry = state.entries[0];

  const pushEntry = (
    entry: Omit<HomeStoryEntry, 'id'>,
    patch?: Partial<HomeActState>
  ) => {
    onUpdate((prev) => ({
      ...prev,
      ...patch,
      entries: [
        { ...entry, id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 5)}` },
        ...prev.entries,
      ].slice(0, 16),
    }));
  };

  const openLetterModal = (page: 0 | 1 | 2 = 0) => {
    deckAudio.playChime(580);
    setLetterPage(page);
    setLetterOpen(true);
    if (!state.letterRead) {
      onUpdate((prev) => ({ ...prev, letterRead: true }));
    }
  };

  // Playable 4-Beat Home Arc (1991-07-24 08:00 -> 1991-07-31 08:00)
  const choices = (() => {
    if (state.beat === 0) {
      return [
        {
          label: '拆开细读录取信、书单与海格便条',
          tag: '翻阅来信',
          run: () => {
            openLetterModal(0);
            pushEntry(
              {
                speaker: '厨房餐桌',
                text: '你挑开猩红火漆，抽出三张沉甸甸的羊皮纸——校长邓布利多的录取通知书、一年级课本清单，还有一张字迹粗大、沾着茶渍的海格手写便条：他约好 7 月 31 日一早来接你去对角巷。',
                tag: '已收入档案',
              },
              { beat: 1, letterRead: true }
            );
          },
        },
        {
          label: '先给窗外等回信的猫头鹰倒一碟清水',
          tag: '洞察 +1',
          run: () => {
            deckAudio.playChime(620);
            onUpdate((prev) => ({
              ...prev,
              owlFed: true,
              beat: 1,
              dossier: {
                ...prev.dossier,
                attrs: { ...prev.dossier.attrs, insight: Math.min(10, prev.dossier.attrs.insight + 1) },
              },
              entries: [
                {
                  id: `h_${Date.now()}`,
                  speaker: '窗台边',
                  text: '猫头鹰低头啜了两口清水，轻轻蹭了蹭你的指节，又把脚边那张夹着便条的羊皮纸往你手边推了推。身后父母已经凑过来盯着书单小声嘀咕起来。',
                  tag: '洞察 +1',
                },
                ...prev.entries,
              ],
            }));
          },
        },
        {
          label: '把信和书单直接递给厨房里的爸妈看',
          tag: '家人商议',
          run: () => {
            deckAudio.playChime(540);
            pushEntry(
              {
                speaker: '母亲 · 厨房',
                text: '「霍格沃茨……真有这所学校？」妈妈捏着羊皮纸看了两遍，爸爸皱着眉点着第二页的书单，「魔杖、锡镴坩埚、黄铜天平……英镑在这地方能花吗？别到时候钱不够，让孩子为难。」',
                tag: '预算隐忧',
              },
              { beat: 1, letterRead: true }
            );
          },
        },
      ];
    }

    if (state.beat === 1) {
      return [
        {
          label: '提笔回信给海格：确认 7 月 31 日并打听二手书与助学金',
          tag: '稳妥周全',
          run: () => {
            deckAudio.playFanfare();
            pushEntry(
              {
                speaker: '1991 年 7 月 31 日 · 玄关',
                text: '猫头鹰衔着你的回信振翅掠过七月晴空。一星期在收拾旧行李箱与翻看书单中飞快过去——七月三十一日清晨八点整，门铃不紧不慢响起了一声闷沉的长音。',
                tag: '时间推进 · 7月31日',
              },
              { beat: 2, budgetAsked: true, homeDate: '1991-07-31 · 08:00', locationLabel: '家中 · 玄关' }
            );
          },
        },
        {
          label: '安抚爸妈，写封简短回信直接约好时间',
          tag: '干脆利落',
          run: () => {
            deckAudio.playFanfare();
            pushEntry(
              {
                speaker: '1991 年 7 月 31 日 · 玄关',
                text: '「放心，到时候见了来接我的人一问就清楚。」你绑好回信放飞猫头鹰。转眼到了七月三十一日早上八点，院门外传来一阵低沉浑厚的引擎轰鸣，紧接着门铃响了起来。',
                tag: '时间推进 · 7月31日',
              },
              { beat: 2, homeDate: '1991-07-31 · 08:00', locationLabel: '家中 · 玄关' }
            );
          },
        },
        {
          label: '再翻一遍录取通知书与书单核对细节',
          tag: '查看信件',
          run: () => openLetterModal(1),
        },
      ];
    }

    if (state.beat === 2) {
      return [
        {
          label: '立刻跑去玄关拉开大门',
          tag: '迎接来客',
          run: () => {
            deckAudio.playFanfare();
            pushEntry(
              {
                speaker: '鲁伯·海格',
                text: `「早上好啊，${dossier.name}！」七月的大热天里，门外站着个足有两米多高、裹着鼹鼠皮大衣的大个子，手里提着一把粉红旧雨伞，路边停着辆漆黑的边斗摩托，「我是海格，霍格沃茨的钥匙保管员！${state.budgetAsked ? '你信里问的二手书和助学金我都打听妥了，别犯愁！' : '收拾好了没？咱们这就去对角巷！'}」`,
                tag: '海格登门',
              },
              { beat: 3 }
            );
          },
        },
        {
          label: '先从窗帘缝里瞄一眼门外是谁',
          tag: '谨慎观察',
          run: () => {
            deckAudio.playChime(600);
            pushEntry(
              {
                speaker: '鲁伯·海格',
                text: `窗帘外几乎被一整片毛茸茸的棕色大胡子挡住了大半视野，一只大手正轻手轻脚地又按了一下门铃。「屋里有人吗？${dossier.name}？我是海格，来接你去对角巷买魔杖的！」`,
                tag: '海格登门',
              },
              { beat: 3 }
            );
          },
        },
      ];
    }

    // Beat 3: Hagrid at the door
    return [
      {
        label: '背上书包，跟海格坐摩托出发去对角巷 →',
        tag: '完成第一幕',
        run: () => {
          deckAudio.playFanfare();
          setChapterDoneModal(true);
        },
      },
      {
        label: '请海格进屋喝杯红茶，打听几句魔法界与学院',
        tag: '拉近关系',
        run: () => {
          deckAudio.playChime(580);
          pushEntry({
            speaker: '鲁伯·海格',
            text: `海格小心翼翼地猫腰挤进厨房，接过妈妈递来的大号马克杯：「想去${house.name}？好眼光！不过进城堡以后，有空一定来禁林边的小屋找我喝岩皮饼配茶！」`,
            tag: '临行闲谈',
          });
        },
      },
    ];
  })();

  const handleQuillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = quillInput.trim();
    if (!txt) return;
    setQuillInput('');
    deckAudio.playChime(560);
    pushEntry({
      speaker: dossier.name,
      text: `你${txt}。厨房里的晨光静静落在羊皮纸与茶杯上，窗外风声吹过七月的树梢，一切都在朝九月一日的列车缓缓靠近。`,
      tag: '自由行动',
    });
  };

  return (
    <div className="hl-page hl-home-page">
      {/* Full-Bleed Scene Backdrop */}
      <div className="hl-bg-layer">
        <img src="/assets/bg_home_kitchen.webp" alt="1991年七月清晨英国厨房" className="hl-bg-layer__art hl-bg-layer__art--scene" />
        <div className={`hl-bg-layer__scrim ${tab === 'story' ? 'hl-bg-layer__scrim--scene' : 'hl-bg-layer__scrim--deep'}`} />
      </div>

      {/* Minimal Top Hairline HUD */}
      <header className="hl-topbar hl-topbar--scene">
        <div className="hl-topbar__loc">
          <span className="hl-topbar__loc-name">{state.locationLabel}</span>
          <span className="hl-diamond hl-diamond--sm" />
          <span className="hl-topbar__date" data-testid="home-date">{state.homeDate}</span>
        </div>

        <nav className="hl-topbar__tabs hl-topbar__tabs--desktop" aria-label="主界面导航">
          {([
            ['story', '剧情'],
            ['archive', '档案'],
            ['schedule', '课表'],
            ['map', '地图'],
          ] as [HomeTab, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-home-tab={id}
              className={`hl-tab-link ${tab === id ? 'hl-tab-link--active' : ''}`}
              onClick={() => {
                deckAudio.playChime(520);
                setTab(id);
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {/* TAB 1: STORY — Full-Bleed Kitchen + Floating Stepped Toast + Clean Dialogue Panel */}
      {tab === 'story' && (
        <main className="hl-story-stage">
          {/* Floating Stepped-Corner Objective / Letter Toast (Hogwarts Legacy CAVE EXPLORATION style) */}
          <div className="hl-floating-toast-wrap">
            <NotchedFrame
              as="button"
              active
              className="hl-objective-toast"
              onClick={() => openLetterModal(0)}
            >
              <span className="hl-objective-toast__icon"><ScrollGlyphSvg size={20} /></span>
              <div className="hl-objective-toast__text">
                <small>入学来信 · 1991</small>
                <strong>翻阅录取信与书单</strong>
              </div>
            </NotchedFrame>
          </div>

          {/* Bottom Translucent Stepped-Corner Dialogue & Choices */}
          <section className="hl-story-dock">
            <NotchedFrame className="hl-dialogue-panel">
              <div className="hl-dialogue-head">
                <span className="hl-speaker-pill">{latestEntry?.speaker || '家中 · 厨房'}</span>
                {latestEntry?.tag && <span className="hl-meta-tag">{latestEntry.tag}</span>}
              </div>

              <p className="hl-dialogue-body">{latestEntry?.text}</p>

              <div className="hl-choice-list">
                {choices.map((c) => (
                  <NotchedFrame
                    key={c.label}
                    as="button"
                    interactive
                    className="hl-choice-bar"
                    onClick={c.run}
                  >
                    <span className="hl-choice-bar__label">{c.label}</span>
                    <span className="hl-choice-bar__tag">{c.tag}</span>
                  </NotchedFrame>
                ))}
              </div>

              <form className="hl-quill-row" onSubmit={handleQuillSubmit}>
                <input
                  type="text"
                  className="hl-quill-input"
                  value={quillInput}
                  onChange={(e) => setQuillInput(e.target.value)}
                  placeholder="写下你想做的事……"
                />
                <button type="submit" className="hl-quill-send" disabled={!quillInput.trim()}>
                  发送
                </button>
              </form>
            </NotchedFrame>
          </section>
        </main>
      )}

      {/* TAB 2: ARCHIVE — CHARACTER Screen with Sacred Geometry + MarbleBars + Inspectable Letter */}
      {tab === 'archive' && (
        <main className="hl-scroll-view">
          <div className="hl-archive-hero">
            <div className="hl-crest-medallion-wrap hl-crest-medallion-wrap--sm">
              <SacredGeometryBg size={210} className="hl-crest-medallion__geo" />
              <div className="hl-crest-hero-svg">
                <HouseCrestSvg houseId={house.id} size={78} />
              </div>
            </div>
            <div className="hl-archive-id">
              <div className="hl-eyebrow">STUDENT ARCHIVE · 1991</div>
              <h2>{dossier.name}</h2>
              <p>{house.name} · {dossier.gender} · {dossier.blood} · {dossier.origin}</p>
              <div className="hl-archive-vitals">
                <span>生命 {state.health}%</span>
                <span className="hl-diamond hl-diamond--sm" />
                <span>{state.money.galleons} 加隆 · {state.money.sickles} 西可 · {state.money.knuts} 纳特</span>
              </div>
            </div>
          </div>

          {/* Inventory with inspectable Acceptance Letter */}
          <NotchedFrame className="hl-panel-card">
            <div className="hl-panel-title">随身物品</div>
            <NotchedFrame
              as="button"
              active
              className="hl-item-row"
              onClick={() => openLetterModal(0)}
            >
              <div className="hl-item-row__main">
                <strong className="hl-item-title-inline"><ScrollGlyphSvg size={16} /> 霍格沃茨录取通知书</strong>
                <span>含一年级书单与海格 7 月 31 日上门便条</span>
              </div>
              <span className="hl-choice-bar__tag">点击翻阅</span>
            </NotchedFrame>
          </NotchedFrame>

          {/* 7 Attributes */}
          <NotchedFrame className="hl-panel-card">
            <div className="hl-panel-title">基础属性</div>
            <div className="hl-stat-bars-grid">
              {ATTR_META.map((a) => (
                <div key={a.key} className="hl-mini-stat-row">
                  <span className="hl-mini-stat-row__label">{a.label}</span>
                  <MarbleBar value={dossier.attrs[a.key]} max={10} accent={dossier.attrs[a.key] > 5 ? 'gold' : 'ivory'} />
                  <span className="hl-mini-stat-row__val">{dossier.attrs[a.key]}</span>
                </div>
              ))}
            </div>
          </NotchedFrame>

          {/* 6 Skills */}
          <NotchedFrame className="hl-panel-card">
            <div className="hl-panel-title">初始技能</div>
            <div className="hl-stat-bars-grid">
              {SKILL_META.map((s) => {
                const lvl = dossier.skills[s.key];
                return (
                  <div key={s.key} className="hl-mini-stat-row">
                    <span className="hl-mini-stat-row__label">{s.label}</span>
                    <MarbleBar value={lvl} max={5} accent={lvl > 0 ? 'emerald' : 'ivory'} />
                    <span className="hl-mini-stat-row__val hl-mini-stat-row__val--wide">{SKILL_LEVEL_LABELS[lvl]}</span>
                  </div>
                );
              })}
            </div>
          </NotchedFrame>

          <button type="button" className="hl-text-link hl-reset-link" onClick={onResetAll}>
            ↺ 重置档案并回到 1991 年开场
          </button>
        </main>
      )}

      {/* TAB 3: SCHEDULE */}
      {tab === 'schedule' && (
        <main className="hl-scroll-view">
          <div className="hl-section-heading">
            <div>
              <div className="hl-eyebrow">ACADEMIC YEAR 1991 · 入学前</div>
              <h2>一年级课表预览</h2>
            </div>
          </div>

          <NotchedFrame className="hl-panel-card">
            <div className="hl-schedule-list">
              {SCHEDULE_PREVIEW.map((row) => (
                <div key={row.day} className="hl-schedule-row">
                  <strong>{row.day}</strong>
                  <span>{row.morning}</span>
                  <span>{row.afternoon}</span>
                </div>
              ))}
            </div>
          </NotchedFrame>
        </main>
      )}

      {/* TAB 4: MAP */}
      {tab === 'map' && (
        <main className="hl-scroll-view">
          <div className="hl-section-heading">
            <div>
              <div className="hl-eyebrow">CARTOGRAPHY · 1991</div>
              <h2>旅途星图</h2>
            </div>
          </div>

          <NotchedFrame className="hl-map-stage">
            <SacredGeometryBg size={300} className="hl-map-geo" />
            {MAP_NODES.map((n) => (
              <div
                key={n.id}
                className={`hl-map-node ${n.active ? 'hl-map-node--active' : ''}`}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
              >
                <span className="hl-map-node__dot" />
                <div className="hl-map-node__label">
                  <strong>{n.name}</strong>
                  <small>{n.status}</small>
                </div>
              </div>
            ))}
          </NotchedFrame>

          <NotchedFrame as="button" active className="hl-primary-cta" onClick={onEnterCastleDeck}>
            <span>提前预览 · 霍格沃茨五卡联动城堡</span>
            <span className="hl-cta-arrow">→</span>
          </NotchedFrame>
        </main>
      )}

      {/* Mobile Bottom 4-Icon Hairline Dock */}
      <nav className="hl-mobile-dock" aria-label="移动端底部导航">
        {([
          ['story', '剧情', '✦'],
          ['archive', '档案', '◈'],
          ['schedule', '课表', '☷'],
          ['map', '地图', '◎'],
        ] as [HomeTab, string, string][]).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            data-mobile-tab={id}
            className={`hl-dock-item ${tab === id ? 'hl-dock-item--active' : ''}`}
            onClick={() => {
              deckAudio.playChime(520);
              setTab(id);
            }}
          >
            <span className="hl-dock-item__icon">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* 3-Page Interactive Acceptance Letter Modal (ZERO raw Markdown!) */}
      {letterOpen && (
        <div className="hl-modal-backdrop" onClick={() => setLetterOpen(false)}>
          <div className="hl-modal-wrap" onClick={(e) => e.stopPropagation()}>
            <NotchedFrame active className="hl-letter-modal">
              <div className="hl-letter-modal__head">
                <div>
                  <div className="hl-eyebrow">HOGWARTS ADMISSIONS · 1991</div>
                  <h3>霍格沃茨入学来信</h3>
                </div>
                <button
                  type="button"
                  className="hl-circle-btn"
                  onClick={() => setLetterOpen(false)}
                  aria-label="关闭信件"
                >
                  ✕
                </button>
              </div>

              <div className="hl-subtabs">
                {(['录取通知书', '一年级书单', '海格便条'] as const).map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    className={`hl-tab-link ${letterPage === idx ? 'hl-tab-link--active' : ''}`}
                    onClick={() => {
                      deckAudio.playChime(540 + idx * 40);
                      setLetterPage(idx as 0 | 1 | 2);
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="hl-letter-paper">
                {letterPage === 0 && (
                  <>
                    <div className="hl-letter-crest">HOGWARTS SCHOOL OF WITCHCRAFT AND WIZARDRY</div>
                    <p className="hl-letter-salute">亲爱的 {dossier.name} 同学：</p>
                    <p>我们愉快地通知您，您已获准在霍格沃茨魔法学校就读一年级。随信附上所需书籍及装备一览表。</p>
                    <p>学期定于一九九一年九月一日开始。我们将于七月三十一日前静候您的猫头鹰带来您的回信。</p>
                    <div className="hl-letter-sign">
                      <span>校长：阿不思·邓布利多</span>
                      <strong>副校长：米勒娃·麦格 谨上</strong>
                    </div>
                  </>
                )}

                {letterPage === 1 && (
                  <>
                    <div className="hl-letter-crest">一年级新生必需装备与课本</div>
                    <ul className="hl-letter-list">
                      <li>三套素面工作袍（黑色）与一顶日间尖顶帽</li>
                      <li>《标准咒语，初级》《魔法史》《魔法理论》《初级变形指南》</li>
                      <li>《千种神奇草药及蕈类》《魔法药剂与药水》《怪兽及其产地》</li>
                      <li>魔杖一根、标准二号锡镴坩埚一只、水晶药瓶与黄铜天平</li>
                    </ul>
                    <p className="hl-letter-note">备注：上述全部物品均可在伦敦对角巷购齐，普通英镑可于古灵阁兑换加隆。</p>
                  </>
                )}

                {letterPage === 2 && (
                  <>
                    <div className="hl-letter-crest">鲁伯·海格的手写便条</div>
                    <p className="hl-letter-salute">{dossier.name} 收：</p>
                    <p>别给信封吓着！我是霍格沃茨的钥匙保管员海格。要是家里不熟去对角巷的路，让窗外那只猫头鹰带句话回来就行。</p>
                    <p>咱约在 7 月 31 日早上八点，我亲自上门接你和爸妈去挑魔杖、换加隆！</p>
                    <div className="hl-letter-sign">
                      <strong>鲁伯·海格（字迹略微歪斜，角落沾着一圈红茶渍）</strong>
                    </div>
                  </>
                )}
              </div>
            </NotchedFrame>
          </div>
        </div>
      )}

      {/* Chapter 1 Complete Milestone Modal */}
      {chapterDoneModal && (
        <div className="hl-modal-backdrop" onClick={() => setChapterDoneModal(false)}>
          <div className="hl-modal-wrap" onClick={(e) => e.stopPropagation()}>
            <NotchedFrame active className="hl-letter-modal">
              <div className="hl-eyebrow">ACT I COMPLETE · 1991-07-31</div>
              <h3 style={{ margin: '4px 0 8px' }}>第一幕「家中」已完成</h3>
              <p className="hl-dialogue-body">
                你已经带着录取通知书与海格汇合，坐上了通往对角巷的边斗摩托。下一幕「破釜酒吧与对角巷」筹备中——现在你也可以直接进入已建成的霍格沃茨五卡联动城堡提前体验。
              </p>
              <div className="hl-dossier-actions" style={{ marginTop: 14 }}>
                <NotchedFrame as="button" active className="hl-primary-cta" onClick={onEnterCastleDeck}>
                  <span>步入霍格沃茨五卡城堡体验 →</span>
                </NotchedFrame>
                <button type="button" className="hl-text-link" onClick={() => setChapterDoneModal(false)}>
                  留在第一幕继续探索
                </button>
              </div>
            </NotchedFrame>
          </div>
        </div>
      )}
    </div>
  );
};
