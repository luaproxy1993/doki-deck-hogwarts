import React, { useState } from 'react';
import { useLedger, formatCalendar } from '../deck/ledger';
import {
  CardId,
  HOUSES,
  HouseId,
  INGREDIENTS,
  LOCATIONS,
  NPCS,
  NpcId,
  POTION_RECIPES,
  SPELLS,
  STAT_LABELS,
  StatKey,
} from '../data/hogwartsLore';
import { deckAudio } from '../deck/audio';

const DECK_TABS: { id: CardId; label: string; short: string; icon: string }[] = [
  { id: 'narrative', label: '城堡叙事', short: '城堡', icon: '🏰' },
  { id: 'potions', label: '魔药地窖', short: '魔药', icon: '⚗️' },
  { id: 'duel', label: '决斗场', short: '决斗', icon: '⚡' },
  { id: 'dorm', label: '活点地图', short: '地图', icon: '🗺️' },
  { id: 'forest', label: '禁林秘境', short: '禁林', icon: '🌲' },
];

const NARRATIVE_LOC_IDS = ['great_hall', 'library', 'transfiguration', 'hogsmeade', 'astronomy'];

export const DeckHud: React.FC = () => {
  const {
    ledger,
    aiMode,
    setAiMode,
    locationDrawerOpen,
    setLocationDrawerOpen,
    setActiveCard,
    resetGame,
  } = useLedger();

  const [bgmOn, setBgmOn] = useState(() => deckAudio.isBgmPlaying());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hourglassOpen, setHourglassOpen] = useState(false);

  const house = HOUSES[ledger.player.houseId];
  const unreadLetters = ledger.owlLetters.filter((l) => !l.read).length;

  const currentLoc = LOCATIONS[ledger.activeNarrativeLocation] || LOCATIONS.great_hall;
  const activeCardTitle =
    ledger.activeCard === 'narrative'
      ? currentLoc.shortName
      : ledger.activeCard === 'potions'
        ? '魔药地窖'
        : ledger.activeCard === 'duel'
          ? '决斗场'
          : ledger.activeCard === 'dorm'
            ? '活点地图'
            : '禁林边缘';

  const handleToggleBgm = () => {
    const next = deckAudio.toggleBgm();
    setBgmOn(next);
  };

  const handleSwitchCard = (id: CardId) => {
    setLocationDrawerOpen(false);
    setHourglassOpen(false);
    deckAudio.playChime(id === 'duel' ? 520 : id === 'potions' ? 440 : 620);
    setActiveCard(id);
  };

  const handleSelectNarrativeLoc = (locId: string) => {
    deckAudio.playChime(560);
    setActiveCard('narrative', locId);
    setLocationDrawerOpen(false);
  };

  const handleReset = () => {
    if (window.confirm('要重新回到雨夜书桌、拆开霍格沃茨录取信并重开本局吗？')) {
      setDrawerOpen(false);
      resetGame();
    }
  };

  const npcCountOnCard = (cardId: CardId) =>
    (Object.keys(NPCS) as NpcId[]).filter((id) => ledger.npcs[id].cardId === cardId).length;

  return (
    <>
      <header className="deck-hud" style={{ ['--house-accent' as string]: house.accent }}>
        <div className="deck-hud__left">
          <button
            className="house-crest-btn"
            style={{ borderColor: house.accent, background: house.accentBg }}
            onClick={() => setDrawerOpen(true)}
            title={`${ledger.player.name} · ${house.name}`}
            aria-label="打开巫师账本"
          >
            {house.id === 'gryffindor' ? '🦁' : house.id === 'slytherin' ? '🐍' : house.id === 'ravenclaw' ? '🦅' : '🦡'}
          </button>

          <button
            className="hud-loc-pill"
            onClick={() => {
              setHourglassOpen(false);
              setLocationDrawerOpen(!locationDrawerOpen);
            }}
            title="切换城堡地点"
          >
            <span className="hud-loc-pill__name">{activeCardTitle}</span>
            <span className="hud-loc-pill__caret">▾</span>
          </button>
        </div>

        <div className="deck-hud__right">
          <button
            className="hud-metric-pill"
            onClick={() => {
              setLocationDrawerOpen(false);
              setHourglassOpen((v) => !v);
            }}
            title="查看四学院杯沙漏"
          >
            <span className="hud-metric-pill__icon">⏳</span>
            <span>{ledger.housePoints[ledger.player.houseId]}</span>
          </button>

          <div className="hud-metric-pill" title="金加隆">
            <span className="hud-metric-pill__icon">🪙</span>
            <span>{ledger.galleons}G</span>
          </div>

          <button
            className="hud-ledger-btn"
            onClick={() => {
              setHourglassOpen(false);
              setLocationDrawerOpen(false);
              setDrawerOpen(true);
            }}
            title="账本与设置"
            aria-label="打开账本与设置"
          >
            📜
          </button>
        </div>

        {hourglassOpen && (
          <div className="hourglass-pop" onClick={() => setHourglassOpen(false)}>
            <div className="hourglass-pop__title">四学院杯沙漏</div>
            {(['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'] as HouseId[]).map((hid) => (
              <div key={hid} className="hourglass-row">
                <span style={{ color: HOUSES[hid].accent }}>
                  {HOUSES[hid].name} {hid === ledger.player.houseId ? '★' : ''}
                </span>
                <strong>{ledger.housePoints[hid]} 分</strong>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Castle Location Slide-Over Drawer (replaces bloated 2-row location pills!) */}
      {locationDrawerOpen && (
        <div className="sheet-backdrop" onClick={() => setLocationDrawerOpen(false)}>
          <div className="loc-sheet vellum-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <div>
                <h3>前往城堡地点</h3>
                <p className="muted-gold">{formatCalendar(ledger.calendar)}</p>
              </div>
              <button className="brass-close-btn" onClick={() => setLocationDrawerOpen(false)}>✕</button>
            </div>

            <div className="loc-drawer-list">
              {NARRATIVE_LOC_IDS.map((locId) => {
                const loc = LOCATIONS[locId];
                const npcsHere = (Object.keys(NPCS) as NpcId[]).filter(
                  (id) => ledger.npcs[id].cardId === 'narrative' && ledger.npcs[id].locationId === locId
                );
                const isCurrent = ledger.activeCard === 'narrative' && ledger.activeNarrativeLocation === locId;
                return (
                  <button
                    key={locId}
                    className={`loc-drawer-item ${isCurrent ? 'loc-drawer-item--active' : ''}`}
                    onClick={() => handleSelectNarrativeLoc(locId)}
                  >
                    <div className="loc-drawer-item__main">
                      <strong>{loc.name}</strong>
                      <span>{loc.atmosphere}</span>
                    </div>
                    {npcsHere.length > 0 && (
                      <span className="loc-drawer-item__badge">
                        {npcsHere.map((id) => NPCS[id].name.split('·')[0]).join(' · ')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              className="brass-outline-btn loc-drawer-map-btn"
              onClick={() => handleSwitchCard('dorm')}
            >
              🗺️ 打开活点地图查看全员行踪 →
            </button>
          </div>
        </div>
      )}

      {/* Sleek Bottom 5-Card Deck Dock */}
      <nav className="deck-dock" aria-label="DokiDeck 卡牌切换栏">
        {DECK_TABS.map((tab) => {
          const active = ledger.activeCard === tab.id;
          const npcsHere = npcCountOnCard(tab.id);
          return (
            <button
              key={tab.id}
              data-card-tab={tab.id}
              className={`deck-dock__btn ${active ? 'deck-dock__btn--active' : ''}`}
              style={active ? { ['--tab-accent' as string]: house.accent } : undefined}
              onClick={() => handleSwitchCard(tab.id)}
            >
              <span className="deck-dock__icon">{tab.icon}</span>
              <span className="deck-dock__short">{tab.short}</span>
              {tab.id === 'dorm' && unreadLetters > 0 && (
                <span className="deck-badge deck-badge--alert">{unreadLetters}</span>
              )}
              {npcsHere > 0 && tab.id !== 'dorm' && (
                <span className="deck-badge">{npcsHere}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Unified Ledger & Settings Drawer (houses AI toggle, BGM toggle, Reset & full inventory) */}
      {drawerOpen && (
        <div className="sheet-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside className="ledger-drawer vellum-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <div>
                <h3>{ledger.player.name} · {house.name}</h3>
                <p className="muted-gold">{formatCalendar(ledger.calendar)}</p>
              </div>
              <button className="brass-close-btn" onClick={() => setDrawerOpen(false)}>✕</button>
            </div>

            <section className="ledger-section ledger-controls">
              <div className="setting-row">
                <div>
                  <strong>AI 实时叙事对话</strong>
                  <span>开启后自由输入由大模型实时续写</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={aiMode}
                  className={`brass-switch ${aiMode ? 'brass-switch--on' : ''}`}
                  onClick={() => setAiMode(!aiMode)}
                >
                  <span className="brass-switch__thumb" />
                </button>
              </div>

              <div className="setting-row">
                <div>
                  <strong>城堡背景音乐</strong>
                  <span>切换五张卡牌时保持音乐不断线</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={bgmOn}
                  className={`brass-switch ${bgmOn ? 'brass-switch--on' : ''}`}
                  onClick={handleToggleBgm}
                >
                  <span className="brass-switch__thumb" />
                </button>
              </div>
            </section>

            <section className="ledger-section">
              <h4>巫师能力</h4>
              <div className="stat-grid">
                {(Object.keys(STAT_LABELS) as StatKey[]).map((k) => (
                  <div key={k} className="stat-chip">
                    <span>{STAT_LABELS[k]}</span>
                    <strong>{ledger.stats[k]}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="ledger-section">
              <h4>魔药腰带</h4>
              <div className="pill-wrap">
                {POTION_RECIPES.map((r) => {
                  const qty = ledger.inventory.potions[r.id] || 0;
                  return (
                    <span key={r.id} className={`inv-pill ${qty > 0 ? 'inv-pill--lit' : ''}`}>
                      ⚗️ {r.name} ×{qty}
                    </span>
                  );
                })}
              </div>
            </section>

            <section className="ledger-section">
              <h4>草药材料</h4>
              <div className="pill-wrap">
                {Object.values(INGREDIENTS).map((ing) => (
                  <span key={ing.id} className="inv-pill">
                    {ing.icon} {ing.name} ×{ledger.inventory.ingredients[ing.id] || 0}
                  </span>
                ))}
              </div>
            </section>

            <section className="ledger-section">
              <h4>咒语与遗物</h4>
              <div className="pill-wrap">
                {ledger.inventory.spells.map((sid) => (
                  <span key={sid} className="inv-pill inv-pill--lit">
                    ✨ {SPELLS[sid]?.name || sid}
                  </span>
                ))}
                {ledger.inventory.artifacts.map((art) => (
                  <span key={art} className="inv-pill inv-pill--gold">
                    🗝️ {art}
                  </span>
                ))}
              </div>
            </section>

            <section className="ledger-section">
              <h4>近期跨卡记录</h4>
              <div className="event-feed">
                {ledger.recentEvents.length === 0 ? (
                  <div className="muted-gold">尚无跨卡记录</div>
                ) : (
                  ledger.recentEvents.slice(0, 6).map((ev) => (
                    <div key={ev.id} className="event-item">
                      <span className="event-item__at">{ev.at}</span>
                      <span>{ev.summary}</span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <button className="brass-outline-btn ledger-reset-btn" onClick={handleReset}>
              ↺ 重新回到雨夜书桌（重置本局）
            </button>
          </aside>
        </div>
      )}
    </>
  );
};
