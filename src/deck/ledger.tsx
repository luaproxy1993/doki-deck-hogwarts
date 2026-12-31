import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CardId,
  HouseId,
  NpcId,
  StatKey,
  HOUSES,
  ORIGINS,
  WANDS,
  NPCS,
  LOCATIONS,
  PERIODS,
  POTION_RECIPES,
} from '../data/hogwartsLore';

export const LEDGER_STORAGE_KEY = 'doki_deck_hogwarts_v1';

export interface LedgerEvent {
  id: string;
  at: string;
  sourceCard: CardId;
  summary: string;
}

export interface OwlLetter {
  id: string;
  from: NpcId;
  senderName: string;
  subject: string;
  body: string;
  read: boolean;
  day: number;
}

export interface NpcRuntimeState {
  affection: number;
  locationId: string;
  cardId: CardId;
  activity: string;
}

export interface HogwartsLedger {
  version: number;
  sorted: boolean;
  activeCard: CardId;
  activeNarrativeLocation: string;
  player: {
    name: string;
    originId: string;
    wandId: string;
    houseId: HouseId;
  };
  calendar: {
    year: number;
    month: number;
    week: number;
    day: number;
    periodIndex: number; // 0..3
  };
  stats: Record<StatKey, number>;
  housePoints: Record<HouseId, number>;
  galleons: number;
  inventory: {
    ingredients: Record<string, number>;
    potions: Record<string, number>;
    artifacts: string[];
    spells: string[];
  };
  npcs: Record<NpcId, NpcRuntimeState>;
  recentEvents: LedgerEvent[];
  settledRuns: {
    potionsBrewed: number;
    duelsWon: number;
    forestExpeditions: number;
    boxesSolved: number;
    narrativeTurns: number;
  };
  owlLetters: OwlLetter[];
  solvedBoxes: string[];
  dailyForageLeft: number;
}

const NPC_ACTIVITIES: Record<NpcId, Record<string, string>> = {
  mcgonagall: {
    transfiguration: '正在批改高年级的变形术论文',
    great_hall: '站在教工席旁巡视各学院长桌',
    library: '在馆藏目录前查阅古代变形文献',
  },
  snape: {
    potions_dungeon: '在冷石地窖里核对坩埚火候',
    library: '翻阅一本边缘泛黄的旧魔药手稿',
    astronomy: '独自站在露台风口采集夜露',
  },
  hagrid: {
    forbidden_forest: '提着黄铜灯检查禁林边缘的树痕',
    hogsmeade: '在三把扫帚门口擦拭大号酒杯',
    great_hall: '端着一盘烤馅饼和低年级聊天',
  },
  lily: {
    library: '在窗边整理魔咒课的重点笔记',
    great_hall: '和格兰芬多长桌的同学核对课表',
    transfiguration: '对着桌上的羽毛反复练习变形咒',
  },
  sirius: {
    hogsmeade: '靠在酒馆暖窗边张望雪地小路',
    duel_hall: '在决斗场边甩着魔杖练缴械咒',
    astronomy: '坐在塔楼石栏上吹高地夜风',
  },
};

export function createInitialLedger(): HogwartsLedger {
  return {
    version: 1,
    sorted: false,
    activeCard: 'sorting',
    activeNarrativeLocation: 'great_hall',
    player: {
      name: '林雾',
      originId: 'muggleborn',
      wandId: 'holly_phoenix',
      houseId: 'gryffindor',
    },
    calendar: {
      year: 1971,
      month: 9,
      week: 1,
      day: 1,
      periodIndex: 0,
    },
    stats: {
      charms: 12,
      transfiguration: 10,
      potions: 10,
      dada: 11,
      herbology: 10,
      reputation: 10,
    },
    housePoints: {
      gryffindor: 120,
      slytherin: 125,
      ravenclaw: 118,
      hufflepuff: 115,
    },
    galleons: 30,
    inventory: {
      ingredients: {
        dittany: 3,
        moonstone: 3,
        sopophorous: 2,
        bicorn: 1,
        boomslang: 1,
        unicorn_hair: 1,
      },
      potions: {
        cheering: 1,
      },
      artifacts: [],
      spells: ['stupefy', 'expelliarmus', 'incendio', 'protego'],
    },
    npcs: {
      mcgonagall: {
        affection: 15,
        locationId: 'great_hall',
        cardId: 'narrative',
        activity: NPC_ACTIVITIES.mcgonagall.great_hall,
      },
      snape: {
        affection: 8,
        locationId: 'potions_dungeon',
        cardId: 'potions',
        activity: NPC_ACTIVITIES.snape.potions_dungeon,
      },
      hagrid: {
        affection: 18,
        locationId: 'forbidden_forest',
        cardId: 'forest',
        activity: NPC_ACTIVITIES.hagrid.forbidden_forest,
      },
      lily: {
        affection: 16,
        locationId: 'library',
        cardId: 'narrative',
        activity: NPC_ACTIVITIES.lily.library,
      },
      sirius: {
        affection: 12,
        locationId: 'duel_hall',
        cardId: 'duel',
        activity: NPC_ACTIVITIES.sirius.duel_hall,
      },
    },
    recentEvents: [],
    settledRuns: {
      potionsBrewed: 0,
      duelsWon: 0,
      forestExpeditions: 0,
      boxesSolved: 0,
      narrativeTurns: 0,
    },
    owlLetters: [
      {
        id: 'welcome_mcgonagall',
        from: 'mcgonagall' as NpcId,
        senderName: '米勒娃·麦格',
        subject: '转学生入学须知与五张活动卡说明',
        body: '欢迎来到霍格沃茨。你的宿舍、魔药地窖、决斗练习场与图书馆权限均已开通。记住：禁林边缘只在有海格陪同的情况下允许靠近，夜间请留意宵禁钟声。',
        read: false,
        day: 1,
      },
    ],
    solvedBoxes: [],
    dailyForageLeft: 4,
  };
}

function loadLedger(): HogwartsLedger {
  try {
    const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return createInitialLedger();
    const parsed = JSON.parse(raw) as HogwartsLedger;
    if (!parsed || parsed.version !== 1 || !parsed.player || !parsed.inventory) {
      return createInitialLedger();
    }
    return parsed;
  } catch {
    return createInitialLedger();
  }
}

export function formatCalendar(cal: HogwartsLedger['calendar']): string {
  return `${cal.year}年${cal.month}月 · 第${cal.week}周 · 第${cal.day}日 · ${PERIODS[cal.periodIndex]}`;
}

export interface LedgerContextValue {
  ledger: HogwartsLedger;
  aiMode: boolean;
  setAiMode: (v: boolean) => void;
  locationDrawerOpen: boolean;
  setLocationDrawerOpen: (v: boolean) => void;
  setActiveCard: (card: CardId, narrativeLoc?: string) => void;
  completeSorting: (opts: { name: string; originId: string; wandId: string; houseId: HouseId }) => void;
  logEvent: (sourceCard: CardId, summary: string) => void;
  modifyStats: (deltas: Partial<Record<StatKey, number>>, galleonDelta?: number, housePtsDelta?: number) => void;
  modifyNpcAffection: (npcId: NpcId, delta: number) => void;
  addIngredient: (id: string, qty: number) => void;
  consumeIngredients: (ids: string[]) => boolean;
  addPotion: (recipeId: string, qty?: number) => void;
  usePotion: (recipeId: string) => boolean;
  unlockSpell: (spellId: string) => void;
  unlockArtifact: (boxId: string, artifactName: string, galleons: number, loreClue: string) => void;
  recordRun: (kind: keyof HogwartsLedger['settledRuns']) => void;
  advancePeriod: (steps?: number, reason?: string) => void;
  consumeForageAction: () => boolean;
  markLetterRead: (id: string) => void;
  addOwlLetter: (letter: Omit<OwlLetter, 'id' | 'read' | 'day'>) => void;
  resetGame: () => void;
}

const LedgerContext = createContext<LedgerContextValue | null>(null);

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ledger, setLedger] = useState<HogwartsLedger>(() => loadLedger());
  const [aiMode, setAiMode] = useState<boolean>(false);
  const [locationDrawerOpen, setLocationDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(ledger));
    } catch {
      // ignore storage quota errors
    }
  }, [ledger]);

  const setActiveCard = useCallback((card: CardId, narrativeLoc?: string) => {
    setLedger((prev) => ({
      ...prev,
      activeCard: card,
      activeNarrativeLocation: narrativeLoc || prev.activeNarrativeLocation,
    }));
  }, []);

  const completeSorting = useCallback(
    ({ name, originId, wandId, houseId }: { name: string; originId: string; wandId: string; houseId: HouseId }) => {
      const origin = ORIGINS.find((o) => o.id === originId) || ORIGINS[0];
      const wand = WANDS.find((w) => w.id === wandId) || WANDS[0];
      const house = HOUSES[houseId];

      setLedger(() => {
        const base = createInitialLedger();
        const stats = { ...base.stats };
        for (const [k, v] of Object.entries(origin.stats)) {
          stats[k as StatKey] += v || 0;
        }
        for (const [k, v] of Object.entries(wand.statBonus)) {
          stats[k as StatKey] += v || 0;
        }
        for (const [k, v] of Object.entries(house.statBonus)) {
          stats[k as StatKey] += v || 0;
        }
        const npcs = { ...base.npcs };
        for (const [npcId, delta] of Object.entries(origin.affection)) {
          const key = npcId as NpcId;
          npcs[key] = { ...npcs[key], affection: npcs[key].affection + (delta || 0) };
        }
        const cleanName = name.trim() || '林雾';
        const nowStr = formatCalendar(base.calendar);
        return {
          ...base,
          sorted: true,
          activeCard: 'narrative',
          activeNarrativeLocation: 'great_hall',
          player: { name: cleanName, originId, wandId, houseId },
          stats,
          galleons: origin.galleons,
          npcs,
          recentEvents: [
            {
              id: `evt_${Date.now()}`,
              at: nowStr,
              sourceCard: 'sorting',
              summary: `${cleanName}以「${origin.name}」身份通过分院仪式，分入${house.name}，执掌${wand.name}。`,
            },
          ],
          owlLetters: [
            ...base.owlLetters,
            {
              id: 'house_welcome',
              from: houseId === 'slytherin' ? 'snape' : 'lily',
              senderName: houseId === 'slytherin' ? '西弗勒斯·斯内普' : '莉莉·伊万斯',
              subject: `致${house.name}的新转学生`,
              body:
                houseId === 'slytherin'
                  ? `欢迎来到${house.name}。别在地下魔药课上给学院丢人——有空可以去地窖试试欢欣剂或护盾魔药。`
                  : `分院帽喊出${house.name}的时候我在长桌这边替你鼓掌啦！记得随时打开宿舍里的活点地图，能看到大家都在城堡哪儿。`,
              read: false,
              day: 1,
            },
          ],
        };
      });
    },
    []
  );

  const logEvent = useCallback((sourceCard: CardId, summary: string) => {
    setLedger((prev) => ({
      ...prev,
      recentEvents: [
        {
          id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          at: formatCalendar(prev.calendar),
          sourceCard,
          summary,
        },
        ...prev.recentEvents,
      ].slice(0, 20),
    }));
  }, []);

  const modifyStats = useCallback(
    (deltas: Partial<Record<StatKey, number>>, galleonDelta = 0, housePtsDelta = 0) => {
      setLedger((prev) => {
        const stats = { ...prev.stats };
        for (const [k, v] of Object.entries(deltas)) {
          const key = k as StatKey;
          stats[key] = Math.max(0, Math.min(100, stats[key] + (v || 0)));
        }
        const housePoints = { ...prev.housePoints };
        if (housePtsDelta !== 0) {
          housePoints[prev.player.houseId] = Math.max(0, housePoints[prev.player.houseId] + housePtsDelta);
        }
        return {
          ...prev,
          stats,
          galleons: Math.max(0, prev.galleons + galleonDelta),
          housePoints,
        };
      });
    },
    []
  );

  const modifyNpcAffection = useCallback((npcId: NpcId, delta: number) => {
    setLedger((prev) => ({
      ...prev,
      npcs: {
        ...prev.npcs,
        [npcId]: {
          ...prev.npcs[npcId],
          affection: Math.max(0, Math.min(100, prev.npcs[npcId].affection + delta)),
        },
      },
    }));
  }, []);

  const addIngredient = useCallback((id: string, qty: number) => {
    setLedger((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        ingredients: {
          ...prev.inventory.ingredients,
          [id]: (prev.inventory.ingredients[id] || 0) + qty,
        },
      },
    }));
  }, []);

  const consumeIngredients = useCallback((ids: string[]) => {
    let ok = false;
    setLedger((prev) => {
      const next = { ...prev.inventory.ingredients };
      for (const id of ids) {
        if ((next[id] || 0) < 1) return prev;
        next[id] -= 1;
      }
      ok = true;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          ingredients: next,
        },
      };
    });
    return ok;
  }, []);

  const addPotion = useCallback((recipeId: string, qty = 1) => {
    setLedger((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        potions: {
          ...prev.inventory.potions,
          [recipeId]: (prev.inventory.potions[recipeId] || 0) + qty,
        },
      },
    }));
  }, []);

  const usePotion = useCallback((recipeId: string) => {
    let used = false;
    setLedger((prev) => {
      const cur = prev.inventory.potions[recipeId] || 0;
      if (cur <= 0) return prev;
      used = true;
      const recipeName = POTION_RECIPES.find((r) => r.id === recipeId)?.name || recipeId;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          potions: {
            ...prev.inventory.potions,
            [recipeId]: cur - 1,
          },
        },
        recentEvents: [
          {
            id: `evt_${Date.now()}`,
            at: formatCalendar(prev.calendar),
            sourceCard: prev.activeCard,
            summary: `消耗了自制魔药「${recipeName}」。`,
          },
          ...prev.recentEvents,
        ].slice(0, 20),
      };
    });
    return used;
  }, []);

  const unlockSpell = useCallback((spellId: string) => {
    setLedger((prev) => {
      if (prev.inventory.spells.includes(spellId)) return prev;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          spells: [...prev.inventory.spells, spellId],
        },
      };
    });
  }, []);

  const unlockArtifact = useCallback(
    (boxId: string, artifactName: string, galleons: number, loreClue: string) => {
      setLedger((prev) => {
        if (prev.solvedBoxes.includes(boxId)) return prev;
        return {
          ...prev,
          galleons: prev.galleons + galleons,
          solvedBoxes: [...prev.solvedBoxes, boxId],
          inventory: {
            ...prev.inventory,
            artifacts: [...prev.inventory.artifacts, artifactName],
          },
          settledRuns: {
            ...prev.settledRuns,
            boxesSolved: prev.settledRuns.boxesSolved + 1,
          },
          recentEvents: [
            {
              id: `evt_${Date.now()}`,
              at: formatCalendar(prev.calendar),
              sourceCard: 'forest' as CardId,
              summary: `在禁林解开了古代机关盒，获得遗物「${artifactName}」与 ${galleons} 加隆！`,
            },
            ...prev.recentEvents,
          ].slice(0, 20),
          owlLetters: [
            {
              id: `relic_${boxId}_${Date.now()}`,
              from: 'mcgonagall',
              senderName: '米勒娃·麦格',
              subject: `关于「${artifactName}」的备忘`,
              body: `听说你在禁林解开了一只旧校徽石盒。${loreClue} 抽空来大礼堂或图书馆找我聊聊这件事。`,
              read: false,
              day: prev.calendar.day,
            },
            ...prev.owlLetters,
          ],
        };
      });
    },
    []
  );

  const recordRun = useCallback((kind: keyof HogwartsLedger['settledRuns']) => {
    setLedger((prev) => ({
      ...prev,
      settledRuns: {
        ...prev.settledRuns,
        [kind]: prev.settledRuns[kind] + 1,
      },
    }));
  }, []);

  const advancePeriod = useCallback((steps = 1, reason?: string) => {
    setLedger((prev) => {
      let { year, month, week, day, periodIndex } = prev.calendar;
      const oldDay = day;
      periodIndex += steps;
      while (periodIndex >= PERIODS.length) {
        periodIndex -= PERIODS.length;
        day += 1;
        if (day > 7) {
          day = 1;
          week += 1;
          if (week > 4) {
            week = 1;
            month += 1;
            if (month > 12) {
              month = 1;
              year += 1;
            }
          }
        }
      }
      const newDay = day !== oldDay;

      // Rotate NPCs deterministically with strict entity conservation (1 location per NPC)
      const seed = day * 7 + periodIndex + week * 3;
      const nextNpcs = { ...prev.npcs };
      (Object.keys(NPCS) as NpcId[]).forEach((npcId, idx) => {
        const prefs = NPCS[npcId].preferredLocations;
        const locId = prefs[(seed + idx) % prefs.length];
        const loc = LOCATIONS[locId];
        nextNpcs[npcId] = {
          ...nextNpcs[npcId],
          locationId: locId,
          cardId: loc.cardId,
          activity: NPC_ACTIVITIES[npcId][locId] || `在${loc.shortName}驻足`,
        };
      });

      // Small rival house point drift on new day
      const housePoints = { ...prev.housePoints };
      if (newDay) {
        (['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'] as HouseId[]).forEach((h, i) => {
          if (h !== prev.player.houseId) {
            housePoints[h] += ((seed + i * 3) % 7) + 2;
          }
        });
      }

      const nextEvents = reason
        ? [
            {
              id: `evt_${Date.now()}`,
              at: formatCalendar({ year, month, week, day, periodIndex }),
              sourceCard: prev.activeCard,
              summary: reason,
            },
            ...prev.recentEvents,
          ].slice(0, 20)
        : prev.recentEvents;

      const nextLetters = [...prev.owlLetters];
      if (newDay && prev.settledRuns.potionsBrewed > 0 && !nextLetters.some((l) => l.id === 'snape_potion_note')) {
        nextLetters.unshift({
          id: 'snape_potion_note',
          from: 'snape',
          senderName: '西弗勒斯·斯内普',
          subject: '关于你昨天留下的魔药样本',
          body: '你的药液沉淀率比大多数格兰芬多强那么一点。别得意，下次试试活地狱汤剂或复方汤剂，火候差两度就会整锅报废。',
          read: false,
          day,
        });
      }
      if (newDay && prev.settledRuns.duelsWon > 0 && !nextLetters.some((l) => l.id === 'sirius_duel_note')) {
        nextLetters.unshift({
          id: 'sirius_duel_note',
          from: 'sirius',
          senderName: '西里斯·布莱克',
          subject: '决斗场干得漂亮！',
          body: '全城堡都在传新来的转学生把决斗场的对手反震了个措手不及。下回在霍格莫德碰面，黄油啤酒算我账上！',
          read: false,
          day,
        });
      }

      return {
        ...prev,
        calendar: { year, month, week, day, periodIndex },
        npcs: nextNpcs,
        housePoints,
        recentEvents: nextEvents,
        owlLetters: nextLetters,
        dailyForageLeft: newDay ? 4 : prev.dailyForageLeft,
      };
    });
  }, []);

  const consumeForageAction = useCallback(() => {
    let ok = false;
    setLedger((prev) => {
      if (prev.dailyForageLeft <= 0) return prev;
      ok = true;
      return {
        ...prev,
        dailyForageLeft: prev.dailyForageLeft - 1,
        settledRuns: {
          ...prev.settledRuns,
          forestExpeditions: prev.settledRuns.forestExpeditions + 1,
        },
      };
    });
    return ok;
  }, []);

  const markLetterRead = useCallback((id: string) => {
    setLedger((prev) => ({
      ...prev,
      owlLetters: prev.owlLetters.map((l) => (l.id === id ? { ...l, read: true } : l)),
    }));
  }, []);

  const addOwlLetter = useCallback((letter: Omit<OwlLetter, 'id' | 'read' | 'day'>) => {
    setLedger((prev) => ({
      ...prev,
      owlLetters: [
        {
          ...letter,
          id: `owl_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          read: false,
          day: prev.calendar.day,
        },
        ...prev.owlLetters,
      ],
    }));
  }, []);

  const resetGame = useCallback(() => {
    try {
      localStorage.removeItem(LEDGER_STORAGE_KEY);
    } catch {
      // ignore
    }
    setLedger(createInitialLedger());
  }, []);

  return (
    <LedgerContext.Provider
      value={{
        ledger,
        aiMode,
        setAiMode,
        locationDrawerOpen,
        setLocationDrawerOpen,
        setActiveCard,
        completeSorting,
        logEvent,
        modifyStats,
        modifyNpcAffection,
        addIngredient,
        consumeIngredients,
        addPotion,
        usePotion,
        unlockSpell,
        unlockArtifact,
        recordRun,
        advancePeriod,
        consumeForageAction,
        markLetterRead,
        addOwlLetter,
        resetGame,
      }}
    >
      {children}
    </LedgerContext.Provider>
  );
};

export function useLedger(): LedgerContextValue {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error('useLedger must be used within LedgerProvider');
  return ctx;
}
