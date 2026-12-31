import React, { useState, useMemo } from 'react';
import { useLedger } from '../deck/ledger';
import {
  HOUSES,
  LOCATIONS,
  NPCS,
  NpcId,
  POTION_RECIPES,
  StatKey,
  WANDS,
} from '../data/hogwartsLore';
import { NpcStage } from '../components/NpcStage';
import { deckAudio } from '../deck/audio';

const NARRATIVE_LOCS = ['great_hall', 'library', 'transfiguration', 'hogsmeade', 'astronomy'];

interface StoryChoice {
  label: string;
  tag: string;
  statCheck?: StatKey;
  rewardText: string;
  run: () => string;
}

interface StoryEntry {
  id: string;
  speaker?: string;
  text: string;
  meta?: string;
}

export const NarrativeCard: React.FC = () => {
  const {
    ledger,
    setActiveCard,
    modifyStats,
    modifyNpcAffection,
    logEvent,
    recordRun,
    advancePeriod,
  } = useLedger();

  const [aiMode, setAiMode] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [storyLog, setStoryLog] = useState<StoryEntry[]>(() => {
    const h = HOUSES[ledger.player.houseId];
    return [
      {
        id: 'intro_0',
        speaker: '城堡手记',
        text: `分院帽的余音还在大礼堂穹顶回荡。你穿着${h.name}长袍落座，桌边烛火把银杯照得发亮。整座霍格沃茨五张活动卡已经串成一体——此刻你在哪里落脚，都会把痕迹带去魔药地窖、决斗场与禁林。`,
        meta: 'DokiDeck 跨卡叙事已就绪',
      },
    ];
  });

  const locId = NARRATIVE_LOCS.includes(ledger.activeNarrativeLocation)
    ? ledger.activeNarrativeLocation
    : 'great_hall';
  const loc = LOCATIONS[locId];
  const house = HOUSES[ledger.player.houseId];
  const wand = WANDS.find((w) => w.id === ledger.player.wandId) || WANDS[0];

  const npcsHere = useMemo(
    () => (Object.keys(NPCS) as NpcId[]).filter((id) => ledger.npcs[id].locationId === locId),
    [ledger.npcs, locId]
  );

  const featuredNpcId: NpcId | null = npcsHere[0] || null;
  const featuredNpc = featuredNpcId ? NPCS[featuredNpcId] : null;

  const dynamicNpcLine = useMemo(() => {
    if (!featuredNpc) return null;
    if (ledger.inventory.artifacts.length > 0) return featuredNpc.artifactComment;
    if (ledger.settledRuns.duelsWon > 0) return featuredNpc.duelComment;
    if (ledger.settledRuns.potionsBrewed > 0) return featuredNpc.potionComment;
    return featuredNpc.greeting;
  }, [featuredNpc, ledger.inventory.artifacts.length, ledger.settledRuns.duelsWon, ledger.settledRuns.potionsBrewed]);

  const appendEntry = (entry: Omit<StoryEntry, 'id'>) => {
    setStoryLog((prev) => [...prev.slice(-10), { ...entry, id: `log_${Date.now()}_${Math.random()}` }]);
  };

  const choices: StoryChoice[] = useMemo(() => {
    const list: StoryChoice[] = [];
    if (featuredNpc && featuredNpcId) {
      list.push({
        label: `与${featuredNpc.name}寒暄，聊起最近在城堡的见闻`,
        tag: `好感+5 · 声望+2`,
        rewardText: '跨卡对话反馈',
        run: () => {
          modifyNpcAffection(featuredNpcId, 5);
          modifyStats({ reputation: 2 }, 0, 4);
          recordRun('narrativeTurns');
          logEvent('narrative', `在${loc.shortName}与${featuredNpc.name}深谈，${house.name}加 4 分。`);
          const latestEv = ledger.recentEvents[0]?.summary;
          const extra = latestEv ? `${featuredNpc.name}顺口提起你刚才的事（「${latestEv}」），眼里多出几分赞许。` : '';
          return `${dynamicNpcLine} ${extra}`;
        },
      });
    }

    if (locId === 'great_hall') {
      list.push({
        label: '在学院长桌旁旁听高年级讨论决斗与课业',
        tag: '魔咒+2 · 学院分+5',
        statCheck: 'charms',
        rewardText: '稳健收益',
        run: () => {
          modifyStats({ charms: 2, reputation: 1 }, 0, 5);
          recordRun('narrativeTurns');
          logEvent('narrative', `在大礼堂与${house.name}高年级切磋魔咒笔记，学院分 +5。`);
          return `你把${wand.name}搁在银盘旁，听两位高年级比划缴械咒的起手弧度。聊到兴起时，长桌那头还替${house.name}赢得了几声喝彩。`;
        },
      });
    } else if (locId === 'library') {
      list.push({
        label: '翻找禁书区外沿的旧魔药与古如尼文献',
        tag: '变形+3 · 魔药+2',
        statCheck: 'transfiguration',
        rewardText: '高学识回报',
        run: () => {
          modifyStats({ transfiguration: 3, potions: 2 }, 0, 6);
          recordRun('narrativeTurns');
          logEvent('narrative', '在城堡图书馆查到一批古代如尼文与火候批注。');
          return '你在积灰的书脊后抽出一本夹着干白鲜叶的笔记，上面记着三环机关盒的联动规律，还标出了活地狱汤剂的临界温区。';
        },
      });
    } else if (locId === 'transfiguration') {
      list.push({
        label: '借讲台前的黄铜星盘练一遍高阶变形咒',
        tag: '变形+3 · 学院分+8',
        statCheck: 'transfiguration',
        rewardText: '教授赏识',
        run: () => {
          modifyStats({ transfiguration: 3 }, 0, 8);
          modifyNpcAffection('mcgonagall', 4);
          recordRun('narrativeTurns');
          logEvent('narrative', `在变形术教室完成精准变形演练，${house.name}加 8 分。`);
          return '你手腕干脆一折，锡制高脚杯在银光里稳稳化作一只羽毛分明的画眉。麦格教授虽没多夸，却悄悄把分数记上了沙漏。';
        },
      });
    } else if (locId === 'hogsmeade') {
      list.push({
        label: '去三把扫帚要一杯热黄油啤酒，打听禁林传闻',
        tag: '消耗 4G · 声望+3 · 草药+2',
        rewardText: '村镇情报',
        run: () => {
          const cost = ledger.galleons >= 4 ? -4 : 0;
          modifyStats({ reputation: 3, herbology: 2 }, cost, 0);
          recordRun('narrativeTurns');
          logEvent('narrative', '在霍格莫德三把扫帚打听到禁林独角兽溪涧的草药情报。');
          return '暖融融的泡沫暖透掌心。吧台边熟客压低嗓音告诉你，最近雨后禁林溪涧边常挂着新鲜的独角兽尾毛，去采药可得带够护盾魔药。';
        },
      });
    } else {
      list.push({
        label: '透过黄铜望远镜观测星象并冥想魔力',
        tag: '魔咒+3 · 黑防+2',
        rewardText: '夜间增幅',
        run: () => {
          modifyStats({ charms: 3, dada: 2 }, 0, 4);
          recordRun('narrativeTurns');
          logEvent('narrative', '在天文塔夜观星轨，魔咒与黑魔法防御感知精进。');
          return '高地冷风吹散了白天的倦意。望远镜里的星光落进眼底，你隐约摸清了魔杖里核心魔力流转的节拍。';
        },
      });
    }

    // Cross-card reaction choice if player has a brewed potion
    const firstPotion = POTION_RECIPES.find((r) => (ledger.inventory.potions[r.id] || 0) > 0);
    if (firstPotion && featuredNpc && featuredNpcId) {
      list.push({
        label: `展示你亲手熬制的「${firstPotion.name}」请${featuredNpc.name}指点`,
        tag: `跨卡联动 · 好感+8 · 魔药+2`,
        rewardText: '魔药卡联动',
        run: () => {
          modifyNpcAffection(featuredNpcId, 8);
          modifyStats({ potions: 2, reputation: 2 }, 0, 6);
          recordRun('narrativeTurns');
          logEvent('narrative', `向${featuredNpc.name}展示了自制「${firstPotion.name}」，大获好评。`);
          return `${featuredNpc.name}对着烛光晃了晃药瓶：「${firstPotion.name}色泽透亮，火候抓得够准——看来你在地窖里下了真功夫。」`;
        },
      });
    }

    list.push({
      label: '顺路推进本时段，看看城堡里大家的新去向',
      tag: '推进时段 · 刷新NPC位置',
      rewardText: '时间流转',
      run: () => {
        advancePeriod(1, `在${loc.shortName}度过了一段充实时光。`);
        return '城堡塔楼的钟声低沉敲响，走廊上的脚步声重新流动起来。打开「宿舍与活点地图」即可看到五位角色最新的实时去向。';
      },
    });

    return list;
  }, [featuredNpc, featuredNpcId, locId, loc.shortName, house.name, wand.name, ledger.recentEvents, ledger.galleons, ledger.inventory.potions, dynamicNpcLine, modifyNpcAffection, modifyStats, recordRun, logEvent, advancePeriod]);

  const handleChoice = (choice: StoryChoice) => {
    deckAudio.playChime(560);
    const resultText = choice.run();
    appendEntry({
      speaker: featuredNpc ? featuredNpc.name : loc.name,
      text: resultText,
      meta: choice.tag,
    });
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = customInput.trim();
    if (!text || busy) return;
    setCustomInput('');
    deckAudio.playChime(500);
    appendEntry({ speaker: ledger.player.name, text });

    if (!aiMode) {
      // Instant rich offline response using Shared Ledger context
      recordRun('narrativeTurns');
      modifyStats({ reputation: 1 }, 0, 2);
      logEvent('narrative', `在${loc.shortName}行动：「${text.slice(0, 24)}」`);
      const responder = featuredNpc ? featuredNpc.name : '城堡旁白';
      const reply = featuredNpc
        ? `${featuredNpc.name}听完你的话，微微偏头打量着你胸前的${house.name}徽章：「你这转学生想法倒是直接。不过别光嘴上说——地窖的坩埚、决斗场的白线和禁林的石盒，哪样都得靠手底下的真章。」`
        : `你在${loc.name}四下环顾，石墙烛火轻轻摇曳。方才留下的痕迹已记入你的霍格沃茨账本，随时可以切去其他卡牌继续推进。`;
      appendEntry({ speaker: responder, text: reply, meta: '离线叙事响应 · 声望+1' });
      return;
    }

    setBusy(true);
    try {
      const npcContext = featuredNpc
        ? `在场角色：${featuredNpc.name}（${featuredNpc.title}，当前好感 ${ledger.npcs[featuredNpc.id].affection}）。`
        : '当前场景暂无核心NPC在场。';
      const recentSummary = ledger.recentEvents.slice(0, 4).map((ev) => ev.summary).join('；') || '刚通过分院仪式';
      const res = await fetch('https://card2game.pages.dev/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: `你是《霍格沃茨：异乡人卡组》的叙事主持。请用自然口语化的中文回复（100-180字，禁止舞台腔或机械旁白）。玩家：${ledger.player.name}（${house.name}，魔杖${wand.name}）。当前地点：${loc.name}。${npcContext}近期跨卡经历：${recentSummary}。`,
            },
            { role: 'user', content: text },
          ],
          max_tokens: 280,
          temperature: 0.85,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const reply =
        data?.choices?.[0]?.message?.content ||
        data?.reply ||
        data?.content ||
        `${featuredNpc ? featuredNpc.name : loc.name}安静地回应了你的举动，烛火在石壁上拉出长影。`;
      recordRun('narrativeTurns');
      modifyStats({ reputation: 1 }, 0, 3);
      logEvent('narrative', `在${loc.shortName}与AI叙事互动，${house.name}加 3 分。`);
      appendEntry({ speaker: featuredNpc ? featuredNpc.name : loc.name, text: String(reply).trim(), meta: '实时 AI 叙事 · 学院分+3' });
    } catch {
      recordRun('narrativeTurns');
      const fallback = featuredNpc
        ? `${featuredNpc.name}收起手里的羊皮纸，朝你点了点头：「刚才那番话我记下了。今晚若去魔药地窖或决斗场，可别让我失望。」`
        : `你在${loc.name}沉思片刻，记下了这一刻的线索（实时 AI 接口繁忙，已无缝切回本地叙事引擎）。`;
      appendEntry({ speaker: featuredNpc ? featuredNpc.name : loc.name, text: fallback, meta: '本地无缝回退' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card-screen">
      <div className="stage-bg">
        <img src={loc.bg} alt={loc.name} className="stage-bg__img" />
        {loc.loop && (
          <video key={loc.loop} src={loc.loop} className="stage-bg__video" autoPlay muted loop playsInline />
        )}
        <div className="stage-bg__vignette" />
      </div>

      <div className="card-content narrative-layout">
        <div className="loc-strip">
          {NARRATIVE_LOCS.map((id) => {
            const l = LOCATIONS[id];
            const hereCount = (Object.keys(NPCS) as NpcId[]).filter((nid) => ledger.npcs[nid].locationId === id).length;
            return (
              <button
                key={id}
                className={`loc-chip ${id === locId ? 'loc-chip--active' : ''}`}
                onClick={() => {
                  deckAudio.playChime(520);
                  setActiveCard('narrative', id);
                }}
              >
                <span>{l.shortName}</span>
                {hereCount > 0 && <span className="loc-chip__dot">{hereCount}人</span>}
              </button>
            );
          })}
        </div>

        <div className="narrative-main">
          <div className="narrative-stage-col">
            {featuredNpc ? (
              <>
                <NpcStage npc={featuredNpc} />
                <div className="npc-tag-float">
                  <strong>{featuredNpc.name}</strong>
                  <span>{featuredNpc.title} · 好感 {ledger.npcs[featuredNpc.id].affection}</span>
                </div>
              </>
            ) : (
              <div className="empty-stage-card glass-panel">
                <h3>{loc.name}</h3>
                <p>{loc.desc}</p>
                <p className="muted">此刻没有熟人在此停留。你可以直接探索此地，或去「宿舍与活点地图」查看大家的位置。</p>
                <button className="ghost-btn" onClick={() => setActiveCard('dorm')}>
                  🗺️ 打开活点地图寻人
                </button>
              </div>
            )}
          </div>

          <div className="narrative-dialog-col glass-panel">
            <div className="panel-head">
              <div>
                <h2>{loc.name}</h2>
                <span className="muted">{loc.atmosphere}</span>
              </div>
              <label className="ai-toggle" title="开启后调用实时 AI 叙事（失败时自动无缝本地回退）">
                <input type="checkbox" checked={aiMode} onChange={(e) => setAiMode(e.target.checked)} />
                <span>AI 实时对话</span>
              </label>
            </div>

            {dynamicNpcLine && featuredNpc && (
              <div className="npc-speech-banner">
                <strong>{featuredNpc.name}：</strong>
                <span>{dynamicNpcLine}</span>
              </div>
            )}

            <div className="story-log">
              {storyLog.map((entry) => (
                <div key={entry.id} className="story-entry">
                  <div className="story-entry__top">
                    {entry.speaker && <strong>{entry.speaker}</strong>}
                    {entry.meta && <span className="mini-tag">{entry.meta}</span>}
                  </div>
                  <p>{entry.text}</p>
                </div>
              ))}
            </div>

            <div className="choice-stack">
              {choices.map((c) => (
                <button key={c.label} className="action-btn" onClick={() => handleChoice(c)}>
                  <span>{c.label}</span>
                  <span className="action-btn__tag">{c.tag}</span>
                </button>
              ))}
            </div>

            <form className="custom-input-row" onSubmit={handleCustomSubmit}>
              <input
                type="text"
                className="text-input"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder={aiMode ? '输入你想说的话或行动（实时 AI 叙事）…' : '输入你想说的话或行动…'}
                disabled={busy}
              />
              <button type="submit" className="primary-btn" disabled={busy || !customInput.trim()}>
                {busy ? '回应中…' : '发送'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
