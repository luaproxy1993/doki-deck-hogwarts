import React, { useState, useMemo } from 'react';
import { useLedger } from '../deck/ledger';
import {
  CardId,
  HOUSES,
  LOCATIONS,
  NPCS,
  NpcId,
  WANDS,
} from '../data/hogwartsLore';
import { NpcStage } from '../components/NpcStage';
import { deckAudio } from '../deck/audio';
import { useSceneryView } from '../lib/useSceneryView';

interface StoryEntry {
  id: string;
  speaker?: string;
  text: string;
  meta?: string;
}

interface ActionChoice {
  label: string;
  tag: string;
  run: () => void;
}

export const NarrativeCard: React.FC = () => {
  const {
    ledger,
    aiMode,
    setActiveCard,
    modifyStats,
    modifyNpcAffection,
    recordRun,
    logEvent,
  } = useLedger();

  const locId = ledger.activeNarrativeLocation || 'great_hall';
  const loc = LOCATIONS[locId] || LOCATIONS.great_hall;
  const house = HOUSES[ledger.player.houseId];
  const wand = WANDS.find((w) => w.id === ledger.player.wandId) || WANDS[0];

  const npcsHere = useMemo(
    () =>
      (Object.keys(NPCS) as NpcId[]).filter(
        (id) => ledger.npcs[id].cardId === 'narrative' && ledger.npcs[id].locationId === locId
      ),
    [ledger.npcs, locId]
  );

  const [selectedNpcId, setSelectedNpcId] = useState<NpcId | null>(null);
  const featuredNpcId: NpcId | null =
    selectedNpcId && npcsHere.includes(selectedNpcId) ? selectedNpcId : npcsHere[0] || null;
  const featuredNpc = featuredNpcId ? NPCS[featuredNpcId] : null;

  const [storyLog, setStoryLog] = useState<StoryEntry[]>([
    {
      id: 'init',
      speaker: '大礼堂',
      text: '数百支浮空蜡烛在施了魔法的夜空下摇曳。你的魔杖隐隐发烫，城堡里的五张卡牌已经彼此连通。',
    },
  ]);

  const [customInput, setCustomInput] = useState('');
  const [inputOpen, setInputOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const appendEntry = (entry: Omit<StoryEntry, 'id'>) => {
    setStoryLog((prev) => [{ ...entry, id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 5)}` }, ...prev].slice(0, 14));
  };

  // Cross-card reactive greeting from NPC
  const dynamicNpcLine = useMemo(() => {
    if (!featuredNpc) return null;
    if (featuredNpc.id === 'snape' && ledger.settledRuns.potionsBrewed > 0) {
      return '「刚才那锅药还没算糟透。要是还想练手，地窖坩埚一直给你留着。」';
    }
    if (featuredNpc.id === 'sirius' && ledger.settledRuns.duelsWon > 0) {
      return '「决斗场那一手盔甲护身反震真漂亮！走，回三把扫帚请你喝黄油啤酒。」';
    }
    if (featuredNpc.id === 'hagrid' && ledger.inventory.artifacts.length > 0) {
      return `「你居然解开了「${ledger.inventory.artifacts[0]}」！海格我可没白带你去禁林！」`;
    }
    if (featuredNpc.id === 'lily' && ledger.inventory.potions.healing > 0) {
      return '「你带了白鲜香精？太好了，待会儿去决斗场练咒也踏实些。」';
    }
    return featuredNpc.greeting;
  }, [featuredNpc, ledger.settledRuns, ledger.inventory.artifacts, ledger.inventory.potions]);

  const latestEntry = storyLog[0];

  // Streamlined: strictly 2-3 clear choices visible at once!
  const choices: ActionChoice[] = useMemo(() => {
    const list: ActionChoice[] = [];

    if (featuredNpc) {
      list.push({
        label: `与${featuredNpc.name.split('·')[0]}交谈`,
        tag: '好感 +4',
        run: () => {
          deckAudio.playChime(600);
          modifyNpcAffection(featuredNpc.id, 4);
          modifyStats({ reputation: 2 }, 0, 3);
          recordRun('narrativeTurns');
          const line =
            featuredNpc.id === 'mcgonagall'
              ? '「站姿挺拔，咒语发音也干脆。给学院加上三分，别骄傲。」'
              : featuredNpc.id === 'snape'
                ? '「少在走廊闲逛。把月长石和白鲜的配比背熟了，再进地窖。」'
                : featuredNpc.id === 'lily'
                  ? '「我刚把魔咒笔记整理完，这页反咒要点你拿去看看吧。」'
                  : featuredNpc.id === 'sirius'
                    ? '「闷在教室哪有意思？跟我去决斗场试两招新咒语！」'
                    : '「哈哈，有空拎上提灯来禁林边缘找我，刚冒头不少新鲜草药！」';
          logEvent('narrative', `在${loc.shortName}与${featuredNpc.name}交谈，好感 +4。`);
          appendEntry({ speaker: featuredNpc.name, text: line, meta: '学院分 +3 · 好感 +4' });
        },
      });
    } else {
      list.push({
        label: `静心打量${loc.shortName}`,
        tag: '声望 +2',
        run: () => {
          deckAudio.playChime(540);
          modifyStats({ reputation: 2, charms: 1 }, 0, 2);
          recordRun('narrativeTurns');
          appendEntry({
            speaker: loc.name,
            text: `你独自留在${loc.name}，烛影掠过石壁。你在角落记下了一段前人留下的魔文注解。`,
            meta: '魔咒 +1 · 声望 +2',
          });
        },
      });
    }

    // Location-contextual portal to linked gameplay card
    const cardJump: { label: string; tag: string; target: CardId } =
      locId === 'library'
        ? { label: '带配方去地窖熬药', tag: '魔药卡', target: 'potions' }
        : locId === 'transfiguration' || locId === 'hogsmeade'
          ? { label: '前往决斗场试招', tag: '决斗卡', target: 'duel' }
          : locId === 'astronomy'
            ? { label: '提灯探访禁林边缘', tag: '禁林卡', target: 'forest' }
            : { label: '摊开活点地图寻人', tag: '地图卡', target: 'dorm' };

    list.push({
      label: cardJump.label,
      tag: cardJump.tag,
      run: () => {
        deckAudio.playChime(650);
        setActiveCard(cardJump.target);
      },
    });

    // Optional 3rd contextual action (artifact clue OR quick practice)
    if (ledger.inventory.artifacts.length > 0 && featuredNpc) {
      list.push({
        label: `出示「${ledger.inventory.artifacts[0]}」`,
        tag: '秘闻 +12分',
        run: () => {
          deckAudio.playFanfare();
          modifyNpcAffection(featuredNpc.id, 8);
          modifyStats({ reputation: 5, charms: 3 }, 10, 12);
          recordRun('narrativeTurns');
          logEvent('narrative', `向${featuredNpc.name}出示遗物「${ledger.inventory.artifacts[0]}」，获赞 +12 学院分。`);
          appendEntry({
            speaker: featuredNpc.name,
            text: `「你竟把「${ledger.inventory.artifacts[0]}」带回来了？这件遗物藏着建校初期的秘密，记你学院十二分！」`,
            meta: '跨卡联动 · +12分 +10G',
          });
        },
      });
    }

    return list.slice(0, 3);
  }, [featuredNpc, loc, locId, ledger.inventory.artifacts, modifyNpcAffection, modifyStats, recordRun, logEvent, setActiveCard]);

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = customInput.trim();
    if (!text || busy) return;
    setCustomInput('');
    deckAudio.playChime(580);

    if (!aiMode) {
      modifyStats({ reputation: 1 }, 0, 1);
      recordRun('narrativeTurns');
      const responder = featuredNpc ? featuredNpc.name : loc.name;
      const reply = featuredNpc
        ? `「${text.slice(0, 16)}……」${featuredNpc.name.split('·')[0]}微微挑眉，目光落在你的${wand.name.split('·')[0]}上，「有意思，等你多闯几张卡牌，咱们再细聊。」`
        : `你在${loc.name}停下脚步，石墙烛火轻轻摇曳，这一刻的思绪已写入你的霍格沃茨账本。`;
      appendEntry({ speaker: responder, text: reply, meta: '声望 +1' });
      setInputOpen(false);
      return;
    }

    setBusy(true);
    try {
      const npcContext = featuredNpc
        ? `在场角色：${featuredNpc.name}（${featuredNpc.title}，当前好感 ${ledger.npcs[featuredNpc.id].affection}）。`
        : '当前场景暂无核心NPC在场。';
      const recentSummary = ledger.recentEvents.slice(0, 3).map((ev) => ev.summary).join('；') || '刚通过分院仪式';
      const res = await fetch('https://card2game.pages.dev/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: `你是《霍格沃茨：异乡人卡组》的角色对话主持。请用自然口语中文回复（50-90字，不要舞台腔或旁白腔）。玩家：${ledger.player.name}（${house.name}）。地点：${loc.name}。${npcContext}近期经历：${recentSummary}。`,
            },
            { role: 'user', content: text },
          ],
          max_tokens: 200,
          temperature: 0.85,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const reply =
        data?.choices?.[0]?.message?.content ||
        data?.reply ||
        data?.content ||
        `${featuredNpc ? featuredNpc.name.split('·')[0] : loc.name}静静听完你的话，烛火在石壁上拉出长影。`;
      recordRun('narrativeTurns');
      appendEntry({ speaker: featuredNpc ? featuredNpc.name : loc.name, text: reply, meta: 'AI 实时对话' });
    } catch {
      appendEntry({
        speaker: featuredNpc ? featuredNpc.name : loc.name,
        text: '壁炉火星噼啪一响，远程猫头鹰信使暂时失联，已自动切回本地叙事。',
      });
    } finally {
      setBusy(false);
      setInputOpen(false);
    }
  };

  // Display either the latest narrative reply or the featured NPC's live greeting
  const activeSpeaker =
    latestEntry && latestEntry.id !== 'init'
      ? latestEntry.speaker || loc.name
      : featuredNpc
        ? `${featuredNpc.name} · 好感 ${ledger.npcs[featuredNpc.id].affection}`
        : loc.name;

  const activeBodyText =
    latestEntry && latestEntry.id !== 'init'
      ? latestEntry.text
      : dynamicNpcLine || `你步入${loc.name}（${loc.atmosphere}），烛火在石壁间静静摇曳。`;

  const scenery = useSceneryView({ resetKey: locId });

  return (
    <div
      className={'narrative-screen scenery-root' + (scenery.uiHidden ? ' scenery-ui-hidden' : '')}
      data-ui-hidden={scenery.uiHidden ? 'true' : 'false'}
      {...scenery.sceneryHandlers}
    >
      {/* Layer 0: Full-bleed illustrated scene backdrop */}
      <div className="stage-bg">
        <img src={loc.bg} alt={loc.name} className="stage-bg__img" />
        {loc.loop && (
          <video key={loc.loop} src={loc.loop} className="stage-bg__video" autoPlay muted loop playsInline />
        )}
        <div className="stage-bg__vignette stage-bg__vignette--stage" />
      </div>

      {/* Layer 1: Large grounded animated NPC anchored behind the dialogue sheet */}
      {featuredNpc && (
        <div className="stage-portrait-anchor">
          <NpcStage npc={featuredNpc} />
        </div>
      )}

      {/* Subtle multi-NPC switcher (only shown if 2+ NPCs share this room) */}
      {npcsHere.length > 1 && (
        <div className="npc-switcher-bar" data-ui-interactive="true">
          {npcsHere.map((id) => {
            const n = NPCS[id];
            const active = featuredNpcId === id;
            return (
              <button
                key={id}
                type="button"
                className={`npc-avatar-pill ${active ? 'npc-avatar-pill--active' : ''}`}
                onClick={() => {
                  deckAudio.playChime(580);
                  setSelectedNpcId(id);
                }}
              >
                <img src={n.bust} alt={n.name} />
                <span>{n.name.split('·')[0]}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Layer 2: Single refined dark-vellum dialogue sheet docked cleanly above the bottom dock */}
      <section className="dialogue-dock">
        <div className="dialogue-sheet vellum-panel" data-ui-interactive="true">
          <div className="dialogue-sheet__top">
            <div className="sheet-speaker-tag">{activeSpeaker}</div>
            <div className="dialogue-sheet__tools">
              {latestEntry?.meta && <span className="sheet-meta-pill">{latestEntry.meta}</span>}
              <button
                type="button"
                className="sheet-mini-btn"
                onClick={() => setLogOpen((v) => !v)}
                title="查看对话记录"
              >
                {logOpen ? '收起' : '记录'}
              </button>
              <button
                type="button"
                className={`sheet-mini-btn ${inputOpen ? 'sheet-mini-btn--active' : ''}`}
                onClick={() => setInputOpen((v) => !v)}
                title="自由输入对话"
              >
                💬
              </button>
            </div>
          </div>

          {logOpen ? (
            <div className="dialogue-history">
              {storyLog.slice(0, 6).map((e) => (
                <div key={e.id} className="dialogue-history__row">
                  <strong>{e.speaker || loc.shortName}：</strong>
                  <span>{e.text}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="dialogue-text">{activeBodyText}</p>
          )}

          {inputOpen ? (
            <form className="dialogue-input-row" onSubmit={handleCustomSubmit}>
              <input
                type="text"
                className="vellum-input"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder={aiMode ? '输入对话（AI 实时续写）…' : '输入你想说的话…'}
                disabled={busy}
                autoFocus
              />
              <button type="submit" className="wax-send-btn" disabled={busy || !customInput.trim()}>
                {busy ? '…' : '发送'}
              </button>
            </form>
          ) : (
            <div className="dialogue-choices">
              {choices.map((c) => (
                <button key={c.label} type="button" className="choice-pill" onClick={c.run}>
                  <span>{c.label}</span>
                  <span className="choice-pill__tag">{c.tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      {scenery.overlay}
    </div>
  );
};
