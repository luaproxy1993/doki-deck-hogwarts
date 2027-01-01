import React, { useEffect, useRef, useState } from 'react';
import { useSceneryView } from '../lib/useSceneryView';
import { EXPLORE_LOCATIONS } from '../data/locations';
import { HOUSE_CARDS, StudentDossier } from '../deck/dossierStore';
import { NotchedFrame } from '../components/ArcaneUi';
import { NpcStage } from '../components/NpcStage';
import { NpcDef } from '../data/hogwartsLore';
import {
  DIAGON_SHOP_ITEMS,
  DiagonItemKey,
  ProgressionState,
  STAGE3_LOCATIONS,
  STAGE_META,
  StoryStage,
  detectAcquiredDiagonItems,
  detectDiagonDepartIntent,
  hasAllDiagonItems,
} from '../data/progression';
import { deckAudio } from '../deck/audio';
import { AudioToggleButton } from '../components/AudioToggleButton';

export interface ExploreTrack {
  type: 'SCENE' | 'ACTION' | 'SAY' | 'PLAYER';
  speaker?: string;
  text: string;
}

export interface ExploreTurn {
  id: string;
  tracks: ExploreTrack[];
  deltaNote?: string;
}

interface LocationMemory {
  npc: { name: string; title: string; mood: string; portraitId?: 'hagrid' | 'ollivander' | 'none' };
  turns: ExploreTurn[];
  choices: string[];
}

interface ExploreStats {
  galleons: number;
  courage: number;
  wisdom: number;
}

interface LocationExploreCardProps {
  locationId: string;
  dossier: StudentDossier;
  progression: ProgressionState;
  onUpdateProgression: (updater: (prev: ProgressionState) => ProgressionState) => void;
  onTravelToLocation: (locId: string) => void;
  onBackToMap: () => void;
  onBackToHome: () => void;
}

const EXPLORE_STORE_KEY = 'doki_deck_hogwarts_explore_v1';
const STATS_STORE_KEY = 'doki_deck_hogwarts_explore_stats_v1';

function loadLocationMemory(locId: string): LocationMemory | null {
  try {
    const raw = localStorage.getItem(EXPLORE_STORE_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, LocationMemory>;
    return all[locId] || null;
  } catch {
    return null;
  }
}

function saveLocationMemory(locId: string, mem: LocationMemory) {
  try {
    const raw = localStorage.getItem(EXPLORE_STORE_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, LocationMemory>) : {};
    all[locId] = { ...mem, turns: mem.turns.slice(-14) };
    localStorage.setItem(EXPLORE_STORE_KEY, JSON.stringify(all));
  } catch {
    // ignore quota
  }
}

function loadStats(dossier: StudentDossier): ExploreStats {
  try {
    const raw = localStorage.getItem(STATS_STORE_KEY);
    if (raw) return JSON.parse(raw) as ExploreStats;
  } catch {
    // fallback
  }
  return {
    galleons: 18,
    courage: dossier.attrs.willpower || 5,
    wisdom: dossier.attrs.mind || 5,
  };
}

export const LocationExploreCard: React.FC<LocationExploreCardProps> = ({
  locationId,
  dossier,
  progression,
  onUpdateProgression,
  onTravelToLocation,
  onBackToMap,
  onBackToHome,
}) => {
  const loc = EXPLORE_LOCATIONS[locationId] || EXPLORE_LOCATIONS.hogsmeade;
  const houseName = HOUSE_CARDS.find((h) => h.id === dossier.houseId)?.name || '拉文克劳';

  const [stats, setStats] = useState<ExploreStats>(() => loadStats(dossier));
  const [memory, setMemory] = useState<LocationMemory>(() => {
    const saved = loadLocationMemory(loc.id);
    if (saved && saved.turns.length > 0) return saved;
    return {
      npc: {
        name: loc.npcName,
        title: loc.npcTitle,
        mood: '初见',
        ...(loc.id === 'diagon_alley' ? { portraitId: 'hagrid' as const } : {}),
      },
      turns: [],
      choices: [],
    };
  });

  // Resolve active animated portrait dynamically (Diagon Alley supports Hagrid, Ollivander, or pure montage)
  const stageNpc: NpcDef | null = (() => {
    if (loc.id === 'diagon_alley') {
      const pid = memory.npc.portraitId;
      const nName = memory.npc.name || '';
      const isOllivander = pid === 'ollivander' || (!pid && /奥利凡德|ollivander/i.test(nName));
      const isHagrid = pid === 'hagrid' || (!pid && /海格|hagrid/i.test(nName));
      if (pid === 'none' || (!isOllivander && !isHagrid)) {
        return null;
      }
      if (isOllivander) {
        return {
          id: 'ollivander' as NpcDef['id'],
          name: '盖瑞克·奥利凡德',
          title: '奥利凡德魔杖店店主',
          house: loc.name,
          bust: '/assets/bust_ollivander.webp',
          idleLoop: '/assets/idle_ollivander_illustrated_sbs.mp4',
          preferredLocations: [loc.id],
          accent: '#c9a96e',
          greeting: '',
          potionComment: '',
          duelComment: '',
          artifactComment: '',
        };
      }
      return {
        id: 'hagrid',
        name: '鲁伯·海格',
        title: '钥匙保管员 · 对角巷向导',
        house: loc.name,
        bust: '/assets/bust_npc_6.webp',
        idleLoop: '/assets/idle_hagrid_illustrated_sbs.mp4',
        preferredLocations: [loc.id],
        accent: '#c9a96e',
        greeting: '',
        potionComment: '',
        duelComment: '',
        artifactComment: '',
      };
    }
    return {
      id: 'mcgonagall',
      name: loc.npcName,
      title: loc.npcTitle,
      house: loc.name,
      bust: loc.npcBust,
      idleLoop: loc.npcIdleLoop,
      preferredLocations: [loc.id],
      accent: '#c9a96e',
      greeting: '',
      potionComment: '',
      duelComment: '',
      artifactComment: '',
    };
  })();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playerText, setPlayerText] = useState('');
  const [unlockToast, setUnlockToast] = useState<string | null>(null);
  const [canQuickDepart, setCanQuickDepart] = useState(false);
  const logRef = useRef<HTMLDivElement | null>(null);
  const enterRequestedRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORE_KEY, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  // Track visited locations & Stage 3 -> Stage 4 outer/restricted unlock
  useEffect(() => {
    onUpdateProgression((prev) => {
      const visited = prev.visitedLocations.includes(loc.id)
        ? prev.visitedLocations
        : [...prev.visitedLocations, loc.id];
      let nextStage = prev.storyStage;
      if (prev.storyStage === 3) {
        const stage3Visited = visited.filter((id) => (STAGE3_LOCATIONS as readonly string[]).includes(id));
        if (visited.includes('hagrid_hut') || stage3Visited.length >= 2) {
          nextStage = 4;
          setUnlockToast('秘境已开启！打人柳、禁林边缘与霍格莫德村已解锁');
        }
      }
      if (visited === prev.visitedLocations && nextStage === prev.storyStage) return prev;
      return { ...prev, visitedLocations: visited, storyStage: nextStage };
    });
  }, [loc.id]);

  // Smooth scroll to latest beat
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [memory.turns.length, loading]);

  const callRoleplay = async (action: 'enter' | 'turn', playerInput?: string, explicitItem?: DiagonItemKey) => {
    setLoading(true);
    setErrorMsg(null);

    // Flatten recent turns for DeepSeek continuity
    const recentHistory = memory.turns.slice(-5).flatMap((turn) =>
      turn.tracks.map((tr) => ({
        role: tr.type === 'PLAYER' ? dossier.name : tr.speaker || tr.type,
        text: tr.text,
      }))
    );

    try {
      const resp = await fetch('/api/roleplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationId: loc.id,
          action,
          playerInput,
          dossier: {
            name: dossier.name,
            gender: dossier.gender,
            blood: dossier.blood,
            house: houseName,
            origin: dossier.origin,
            canonKnowledge: dossier.canonKnowledge,
          },
          stats,
          storyStage: progression.storyStage,
          calendarDate: STAGE_META[progression.storyStage].date,
          inventory: progression.inventory,
          history: recentHistory,
        }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || `服务响应异常 (${resp.status})`);
      }

      const delta = data.stateDelta || {};
      const deltaParts: string[] = [];
      if (delta.galleons) deltaParts.push(`加隆 ${delta.galleons > 0 ? '+' : ''}${delta.galleons}`);
      if (delta.courage) deltaParts.push(`勇气 ${delta.courage > 0 ? '+' : ''}${delta.courage}`);
      if (delta.wisdom) deltaParts.push(`智慧 ${delta.wisdom > 0 ? '+' : ''}${delta.wisdom}`);

      if (delta.galleons || delta.courage || delta.wisdom) {
        setStats((prev) => ({
          galleons: Math.max(0, prev.galleons + (Number(delta.galleons) || 0)),
          courage: Math.max(1, prev.courage + (Number(delta.courage) || 0)),
          wisdom: Math.max(1, prev.wisdom + (Number(delta.wisdom) || 0)),
        }));
      }

      // Diagon Alley Year-1 checklist acquisition (supports multi-item acquisition, explicit quick-buy, API delta, and robust intent fallback)
      if (loc.id === 'diagon_alley' && action === 'turn') {
        const replyCombined = ((data.tracks || []) as { text?: string }[]).map((t) => t.text || '').join(' ');
        const acqSet = new Set<DiagonItemKey>();
        if (explicitItem) acqSet.add(explicitItem);
        if (Array.isArray(delta.acquiredItems)) {
          for (const k of delta.acquiredItems) {
            if (k === 'wand' || k === 'textbooks' || k === 'robes') acqSet.add(k);
          }
        }
        if (delta.acquiredItem === 'wand' || delta.acquiredItem === 'textbooks' || delta.acquiredItem === 'robes') {
          acqSet.add(delta.acquiredItem);
        }
        if (!explicitItem) {
          for (const k of detectAcquiredDiagonItems(playerInput || '', replyCombined, progression.inventory)) {
            acqSet.add(k);
          }
        }
        const newlyAcquired = Array.from(acqSet).filter((k) => !progression.inventory[k]);
        if (newlyAcquired.length > 0) {
          const labels = newlyAcquired.map((k) => DIAGON_SHOP_ITEMS.find((i) => i.key === k)?.label || k);
          deltaParts.push(`已购入${labels.join('、')}`);
          deckAudio.playCoin();
          window.setTimeout(() => deckAudio.playMagicChime(), 180);
          onUpdateProgression((prev) => {
            const nextInv = { ...prev.inventory };
            let changed = false;
            for (const k of newlyAcquired) {
              if (!nextInv[k]) {
                nextInv[k] = true;
                changed = true;
              }
            }
            if (!changed) return prev;
            if (hasAllDiagonItems(nextInv)) {
              setUnlockToast('对角巷入学物品已全部买齐（3/3）！点击下方金色按钮搭乘霍格沃茨特快前往黑湖船屋');
            } else {
              setUnlockToast(`入学采购进度更新：已购入「${labels.join('、')}」`);
            }
            return { ...prev, inventory: nextInv };
          });
        }
        if (delta.readyToDepart || detectDiagonDepartIntent(playerInput || '')) {
          setCanQuickDepart(true);
        }
      }

      // Stage 2: Boathouse unlocks Great Hall; Great Hall turn advances to Stage 3 (Campus Opens)
      if (loc.id === 'boathouse' && progression.storyStage === 2 && !progression.boathouseCompleted) {
        onUpdateProgression((prev) => ({ ...prev, boathouseCompleted: true }));
        deckAudio.playMagicChime();
        setUnlockToast('已抵达城堡码头！新地点「大礼堂」已解锁');
      }
      if (loc.id === 'great_hall' && action === 'turn' && progression.storyStage === 2) {
        onUpdateProgression((prev) => ({
          ...prev,
          greatHallCompleted: true,
          storyStage: 3,
        }));
        deckAudio.playMagicChime();
        setUnlockToast('分院落定 · 9 月 2 日正式开学！霍格沃茨 6 处校园地点已解锁');
      }

      const incomingTracks: ExploreTrack[] = [];
      if (action === 'turn' && playerInput) {
        incomingTracks.push({
          type: 'PLAYER',
          speaker: dossier.name,
          text: playerInput,
        });
      }
      for (const tr of data.tracks || []) {
        incomingTracks.push({
          type: tr.type,
          speaker: tr.speaker,
          text: tr.text,
        });
      }

      const nextTurn: ExploreTurn = {
        id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        tracks: incomingTracks,
        deltaNote: deltaParts.length > 0 ? deltaParts.join(' · ') : undefined,
      };

      setMemory((prev) => {
        const updated: LocationMemory = {
          npc: data.npc || prev.npc,
          turns: [...prev.turns, nextTurn].slice(-14),
          choices: Array.isArray(data.choices) ? data.choices : prev.choices,
        };
        saveLocationMemory(loc.id, updated);
        return updated;
      });
      deckAudio.playPageTurn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '与魔法叙事引擎连接失败，请重试。');
    } finally {
      setLoading(false);
    }
  };

  // Auto-trigger live DeepSeek opening when entering a location for the first time
  useEffect(() => {
    const saved = loadLocationMemory(loc.id);
    if (saved && saved.turns.length > 0) {
      setMemory(saved);
      return;
    }
    if (enterRequestedRef.current === loc.id) return;
    enterRequestedRef.current = loc.id;
    void callRoleplay('enter');
  }, [loc.id]);

  const diagonOwnedCount = DIAGON_SHOP_ITEMS.filter((i) => progression.inventory[i.key]).length;
  const diagonComplete = hasAllDiagonItems(progression.inventory);

  const handleDepartToBoathouse = () => {
    deckAudio.playFanfare();
    onUpdateProgression((prev) => ({
      ...prev,
      inventory: { wand: true, textbooks: true, robes: true },
      storyStage: (prev.storyStage < 2 ? 2 : prev.storyStage) as StoryStage,
    }));
    onTravelToLocation('boathouse');
  };

  const handleQuickCompleteDiagon = () => {
    if (loading || diagonComplete) return;
    const missing = DIAGON_SHOP_ITEMS.filter((i) => !progression.inventory[i.key]);
    if (missing.length === 0) return;
    const labels = missing.map((m) => m.label).join('、');
    deckAudio.playCoin();
    window.setTimeout(() => deckAudio.playMagicChime(), 160);
    onUpdateProgression((prev) => ({
      ...prev,
      inventory: { wand: true, textbooks: true, robes: true },
    }));
    setUnlockToast(`已配齐剩余物品（${labels}）！点击下方金色按钮搭乘霍格沃茨特快前往黑湖船屋`);
    const summaryTurn: ExploreTurn = {
      id: `t_quick_${Date.now()}`,
      tracks: [
        {
          type: 'SCENE',
          text: `海格拎着大包小包领着你在对角巷一路疾走，赶在夕阳落进砖墙前把${labels}全部置办妥当，打包塞进了崭新的魔法行李箱。`,
        },
        {
          type: 'SAY',
          speaker: '鲁伯·海格',
          text: '“齐活儿！魔杖、课本、法袍一样不落——走吧，9 月 1 日的霍格沃茨特快可不等人，咱们直奔国王十字车站九又四分之三站台！”',
        },
      ],
      deltaNote: `已购入${labels}`,
    };
    setMemory((prev) => {
      const updated: LocationMemory = {
        npc: {
          name: '鲁伯·海格',
          title: '钥匙保管员 · 对角巷向导',
          mood: '爽快',
          portraitId: 'hagrid',
        },
        turns: [...prev.turns, summaryTurn].slice(-14),
        choices: ['采购完毕，随海格前往国王十字车站登车'],
      };
      saveLocationMemory(loc.id, updated);
      return updated;
    });
  };

  const handleChoice = (choiceText: string) => {
    if (loading) return;
    if (loc.id === 'diagon_alley' && diagonComplete && progression.storyStage < 2 && detectDiagonDepartIntent(choiceText)) {
      handleDepartToBoathouse();
      return;
    }
    deckAudio.playChime(540);
    void callRoleplay('turn', choiceText);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = playerText.trim();
    if (!trimmed || loading) return;
    setPlayerText('');
    if (loc.id === 'diagon_alley' && diagonComplete && progression.storyStage < 2 && detectDiagonDepartIntent(trimmed)) {
      handleDepartToBoathouse();
      return;
    }
    deckAudio.playChime(580);
    void callRoleplay('turn', trimmed);
  };

  const scenery = useSceneryView({ resetKey: loc.id });

  return (
    <div
      className={'hl-page hl-explore-page scenery-root' + (scenery.uiHidden ? ' scenery-ui-hidden' : '')}
      data-ui-hidden={scenery.uiHidden ? 'true' : 'false'}
      {...scenery.sceneryHandlers}
    >
      {/* Full-Bleed Location-Specific PixVerse v6 Seamless Loop Backdrop */}
      <div className="hl-bg-layer" aria-hidden="true">
        <video
          key={loc.videoLoop}
          className="hl-bg-layer__art hl-bg-layer__art--scene"
          src={loc.videoLoop}
          poster={loc.poster}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
        <div className="hl-bg-layer__scrim hl-bg-layer__scrim--scene" />
      </div>

      {/* High screen-occupancy transparent idle portrait, behind the bottom dialogue panel */}
      {stageNpc && (
        <div className="explore-npc-stage" aria-hidden="true" data-npc-portrait={stageNpc.id}>
          <NpcStage key={stageNpc.idleLoop || stageNpc.bust} npc={stageNpc} />
        </div>
      )}

      {/* Location-Accurate Top HUD */}
      <header className="hl-topbar hl-topbar--scene" data-ui-interactive="true">
        <div className="hl-topbar__loc">
          <span className="hl-topbar__place">{loc.name}</span>
          <span className="hl-diamond hl-diamond--sm" />
          <span className="hl-topbar__date">{loc.subtitle}</span>
        </div>

        <div className="hl-explore-nav">
          <span className="hl-explore-stat" title="加隆">{stats.galleons} 加隆</span>
          <span className="hl-explore-stat hl-explore-stat--hide-sm">勇气 {stats.courage}</span>
          <span className="hl-explore-stat hl-explore-stat--hide-sm">智慧 {stats.wisdom}</span>
          <button
            type="button"
            className="hl-letter-chip"
            onClick={() => {
              deckAudio.playMapWhoosh();
              onBackToMap();
            }}
          >
            <span>◎ 地图</span>
          </button>
          <button
            type="button"
            className="hl-letter-chip"
            onClick={() => {
              deckAudio.playClick();
              onBackToHome();
            }}
          >
            <span>家中</span>
          </button>
          <AudioToggleButton />
        </div>
      </header>

      {/* Golden Unlock Notification Toast */}
      {unlockToast && (
        <div className="hl-unlock-toast" role="status">
          <span className="hl-diamond hl-diamond--sm" />
          <span>{unlockToast}</span>
          <button type="button" className="hl-unlock-toast__close" onClick={() => setUnlockToast(null)} aria-label="关闭提示">×</button>
        </div>
      )}

      {/* Main Theatrical Exploration Stage */}
      <main className="hl-home-main">
        <section className="hl-story-stage hl-explore-stage">
          <div className="hl-story-spacer" />



          <NotchedFrame className="hl-story-panel hl-story-panel--theatrical" active>
            <div className="hl-story-panel__head">
              <div className="hl-npc-head">
                <span className="hl-story-panel__speaker">{memory.npc.name}</span>
                <span className="hl-npc-head__title">{memory.npc.title}</span>
              </div>
              <div className="hl-continuity-pills">
                <span className="hl-cont-pill">{memory.npc.mood}</span>
                <span className="hl-cont-pill hl-cont-pill--live">DeepSeek 实时</span>
              </div>
            </div>

            {/* Diagon Alley Year-1 Shopping Checklist Bar */}
            {loc.id === 'diagon_alley' && (
              <div className="hl-diagon-checklist" aria-label="一年级入学采购清单">
                <span className="hl-diagon-checklist__label">入学采购 ({diagonOwnedCount}/3)</span>
                <div className="hl-diagon-checklist__items">
                  {DIAGON_SHOP_ITEMS.map((item) => {
                    const owned = progression.inventory[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        disabled={owned || loading}
                        className={owned ? 'hl-shop-chip hl-shop-chip--done' : 'hl-shop-chip'}
                        title={owned ? `已购入${item.label}（${item.shop}）` : `点击前往${item.shop}购置${item.label}`}
                        onClick={() => {
                          if (owned || loading) return;
                          deckAudio.playChime(560);
                          void callRoleplay('turn', item.quickPrompt, item.key);
                        }}
                      >
                        <span className="hl-shop-chip__mark">{owned ? '✓' : '◇'}</span>
                        <span>{item.label}</span>
                        <span className="hl-shop-chip__shop">{item.shop}</span>
                      </button>
                    );
                  })}
                  {!diagonComplete && (
                    <button
                      type="button"
                      disabled={loading}
                      className="hl-shop-chip hl-shop-chip--shortcut"
                      title="一次性买齐剩余未购置的入学物品"
                      onClick={handleQuickCompleteDiagon}
                    >
                      <span>一键配齐剩余</span>
                    </button>
                  )}
                  {!diagonComplete && progression.storyStage < 2 && (memory.turns.length >= 2 || canQuickDepart) && (
                    <button
                      type="button"
                      disabled={loading}
                      className="hl-shop-chip hl-shop-chip--depart"
                      title="直接前往国王十字车站搭乘霍格沃茨特快"
                      onClick={handleDepartToBoathouse}
                    >
                      <span>直接去车站 →</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Scrollable Live DeepSeek Three-Track Log */}
            <div className="hl-three-track-log" ref={logRef}>
              {memory.turns.map((turn, idx) => (
                <article
                  key={turn.id}
                  className={
                    idx === memory.turns.length - 1
                      ? 'hl-beat-group hl-beat-group--latest'
                      : 'hl-beat-group'
                  }
                >
                  {turn.deltaNote && (
                    <div className="hl-beat-meta">
                      <span>{loc.name}</span>
                      <span className="hl-beat-meta__tag">{turn.deltaNote}</span>
                    </div>
                  )}
                  {turn.tracks.map((tr, tIdx) => {
                    if (tr.type === 'PLAYER') {
                      return (
                        <div key={tIdx} className="hl-track hl-track--player">
                          <span className="hl-track__speaker">{tr.speaker || dossier.name}</span>
                          <p className="hl-track__speech">{tr.text}</p>
                        </div>
                      );
                    }
                    if (tr.type === 'SCENE') {
                      return (
                        <p key={tIdx} className="hl-track hl-track--scene">
                          {tr.text}
                        </p>
                      );
                    }
                    if (tr.type === 'ACTION') {
                      return (
                        <p key={tIdx} className="hl-track hl-track--action">
                          <span className="hl-track__mark" aria-hidden="true">◇</span>
                          {tr.text}
                        </p>
                      );
                    }
                    return (
                      <div key={tIdx} className="hl-track hl-track--say">
                        {tr.speaker && <span className="hl-track__speaker">{tr.speaker}</span>}
                        <p className="hl-track__speech">{tr.text}</p>
                      </div>
                    );
                  })}
                </article>
              ))}

              {loading && (
                <div className="hl-explore-loading">
                  <span className="hl-diamond hl-diamond--sm" />
                  <span>正在以 DeepSeek 实时织就「{loc.name}」的回应……</span>
                </div>
              )}

              {errorMsg && (
                <div className="hl-explore-error">
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    className="hl-quill-send"
                    onClick={() => void callRoleplay(memory.turns.length === 0 ? 'enter' : 'turn', '环顾四周')}
                  >
                    重试
                  </button>
                </div>
              )}
            </div>

            <div className="hl-explore-footer">
              {/* Prominent Golden Departure CTA right above the input bar */}
              {loc.id === 'diagon_alley' && diagonComplete && progression.storyStage < 2 && (
                <button
                  type="button"
                  className="hl-explore-depart-cta"
                  onClick={handleDepartToBoathouse}
                >
                  <span className="hl-diamond hl-diamond--sm" />
                  <span>采购完毕 · 搭乘霍格沃茨特快前往黑湖船屋 →</span>
                </button>
              )}

              {loc.id === 'boathouse' && progression.storyStage === 2 && progression.boathouseCompleted && (
                <button
                  type="button"
                  className="hl-explore-depart-cta"
                  onClick={() => {
                    deckAudio.playFanfare();
                    onTravelToLocation('great_hall');
                  }}
                >
                  <span className="hl-diamond hl-diamond--sm" />
                  <span>沿提灯石阶步入大礼堂 · 参加分院仪式 →</span>
                </button>
              )}

              {/* Contextual Live DeepSeek Choices (compact row on desktop) */}
              {memory.choices.length > 0 && !(loc.id === 'diagon_alley' && diagonComplete && progression.storyStage < 2) && (
                <div className="hl-choice-list">
                  {memory.choices.map((c, idx) => (
                    <NotchedFrame
                      key={idx}
                      as="button"
                      className="hl-choice-btn"
                      onClick={() => handleChoice(c)}
                    >
                      <span className="hl-choice-btn__label">{c}</span>
                      <span className="hl-choice-btn__tag">行动</span>
                    </NotchedFrame>
                  ))}
                </div>
              )}

              {/* Always-Pinned Freeform Chinese Player Input */}
              <form className="hl-quill-row" onSubmit={handleSubmit}>
                <input
                  type="text"
                  className="hl-quill-input"
                  value={playerText}
                  onChange={(e) => setPlayerText(e.target.value)}
                  disabled={loading}
                  placeholder={
                    loc.id === 'diagon_alley'
                      ? '输入你想说的话或行动（如：买齐魔杖、课本和法袍，准备去车站）……'
                      : `在${loc.name}输入你想说的话或行动……`
                  }
                />
                <button type="submit" className="hl-quill-send" disabled={loading || !playerText.trim()}>
                  {loading ? '…' : '发送'}
                </button>
              </form>
            </div>
          </NotchedFrame>
        </section>
      </main>
      {scenery.overlay}
    </div>
  );
};
