import React, { useState } from 'react';
import { useLedger, formatCalendar } from '../deck/ledger';
import {
  CardId,
  HOUSES,
  HouseId,
  INGREDIENTS,
  NPCS,
  NpcId,
  POTION_RECIPES,
  SPELLS,
  STAT_LABELS,
  StatKey,
} from '../data/hogwartsLore';
import { deckAudio } from '../deck/audio';

const DECK_TABS: { id: CardId; label: string; short: string; icon: string }[] = [
  { id: 'narrative', label: '城堡叙事', short: '叙事', icon: '🏰' },
  { id: 'potions', label: '魔药坩埚', short: '魔药', icon: '⚗️' },
  { id: 'duel', label: '决斗场', short: '决斗', icon: '⚡' },
  { id: 'dorm', label: '宿舍与活点地图', short: '地图', icon: '🗺️' },
  { id: 'forest', label: '禁林与机关盒', short: '禁林', icon: '🌲' },
];

export const DeckHud: React.FC = () => {
  const { ledger, setActiveCard, resetGame } = useLedger();
  const [bgmOn, setBgmOn] = useState(() => deckAudio.isBgmPlaying());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hourglassOpen, setHourglassOpen] = useState(false);

  const house = HOUSES[ledger.player.houseId];
  const unreadLetters = ledger.owlLetters.filter((l) => !l.read).length;

  const handleToggleBgm = () => {
    const next = deckAudio.toggleBgm();
    setBgmOn(next);
  };

  const handleSwitchCard = (id: CardId) => {
    deckAudio.playChime(id === 'duel' ? 520 : id === 'potions' ? 440 : 620);
    setActiveCard(id);
  };

  const handleReset = () => {
    if (window.confirm('要重新办理霍格沃茨转学手续并重置本局进度吗？')) {
      resetGame();
    }
  };

  const npcCountOnCard = (cardId: CardId) =>
    (Object.keys(NPCS) as NpcId[]).filter((id) => ledger.npcs[id].cardId === cardId).length;

  return (
    <>
      <header className="deck-hud" style={{ ['--house-accent' as string]: house.accent }}>
        <div className="deck-hud__left">
          <span className="house-crest" style={{ borderColor: house.accent, background: house.accentBg }}>
            {house.id === 'gryffindor' ? '🦁' : house.id === 'slytherin' ? '🐍' : house.id === 'ravenclaw' ? '🦅' : '🦡'}
          </span>
          <div className="deck-hud__identity">
            <div className="deck-hud__name-row">
              <strong>{ledger.player.name}</strong>
              <span className="house-pill" style={{ background: house.accentSoft, color: house.accent, borderColor: house.accent }}>
                {house.name}
              </span>
            </div>
            <div className="deck-hud__cal">{formatCalendar(ledger.calendar)}</div>
          </div>
        </div>

        <div className="deck-hud__right">
          <button
            className="hud-pill hud-pill--btn"
            onClick={() => setHourglassOpen((v) => !v)}
            title="查看四学院沙漏积分"
          >
            <span>⏳</span>
            <span>{ledger.housePoints[ledger.player.houseId]} 分</span>
          </button>
          <div className="hud-pill" title="金加隆">
            <span>🪙</span>
            <span>{ledger.galleons}G</span>
          </div>
          <button
            className="hud-icon-btn"
            onClick={() => setDrawerOpen(true)}
            title="查看共享账本与物品"
          >
            📜 <span className="hide-sm">账本</span>
          </button>
          <button
            className={`hud-icon-btn ${bgmOn ? 'hud-icon-btn--active' : ''}`}
            onClick={handleToggleBgm}
            title="切换城堡背景音乐（跨卡不断音）"
          >
            {bgmOn ? '🔊' : '🔇'}
          </button>
          <button className="hud-icon-btn" onClick={handleReset} title="重新分院">
            ↺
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

      <nav className="deck-dock" aria-label="DokiDeck 卡牌切换栏">
        {DECK_TABS.map((tab) => {
          const active = ledger.activeCard === tab.id;
          const npcsHere = npcCountOnCard(tab.id);
          return (
            <button
              key={tab.id}
              data-card-tab={tab.id}
              className={`deck-dock__btn ${active ? 'deck-dock__btn--active' : ''}`}
              style={active ? { borderColor: house.accent, boxShadow: `0 0 18px ${house.accentSoft}` } : undefined}
              onClick={() => handleSwitchCard(tab.id)}
            >
              <span className="deck-dock__icon">{tab.icon}</span>
              <span className="deck-dock__label">{tab.label}</span>
              <span className="deck-dock__short">{tab.short}</span>
              {tab.id === 'dorm' && unreadLetters > 0 && (
                <span className="deck-badge deck-badge--alert">{unreadLetters}</span>
              )}
              {npcsHere > 0 && tab.id !== 'dorm' && (
                <span className="deck-badge" title={`当前有 ${npcsHere} 位角色在此处`}>
                  {npcsHere}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {drawerOpen && (
        <div className="ledger-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside className="ledger-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ledger-drawer__head">
              <div>
                <h3>DokiDeck 共享账本</h3>
                <p className="muted">跨五张机制卡牌实时同步</p>
              </div>
              <button className="hud-icon-btn" onClick={() => setDrawerOpen(false)}>✕</button>
            </div>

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
              <h4>魔药腰带（决斗场 & 叙事可用）</h4>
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
              <h4>已掌握咒语与古代遗物</h4>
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
              <h4>近期跨卡事件流</h4>
              <div className="event-feed">
                {ledger.recentEvents.length === 0 ? (
                  <div className="muted">尚无跨卡记录</div>
                ) : (
                  ledger.recentEvents.slice(0, 8).map((ev) => (
                    <div key={ev.id} className="event-item">
                      <span className="event-item__at">{ev.at}</span>
                      <span>{ev.summary}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </aside>
        </div>
      )}
    </>
  );
};
