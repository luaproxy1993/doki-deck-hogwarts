import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useLedger } from '../deck/ledger';
import { HOUSES, POTION_RECIPES, SPELLS } from '../data/hogwartsLore';
import { deckAudio } from '../deck/audio';

interface OpponentTier {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  fireIntervalMs: number;
  boltSpeed: number;
  boltDamage: number;
  rewardPts: number;
  rewardGalleons: number;
  unlockSpell?: string;
}

const OPPONENTS: OpponentTier[] = [
  {
    id: 'practice',
    name: '学院决斗练习生',
    title: '入门切磋',
    maxHp: 90,
    fireIntervalMs: 2200,
    boltSpeed: 280,
    boltDamage: 12,
    rewardPts: 10,
    rewardGalleons: 12,
  },
  {
    id: 'slytherin_elite',
    name: '斯莱特林决斗精英',
    title: '进阶挑战',
    maxHp: 135,
    fireIntervalMs: 1750,
    boltSpeed: 340,
    boltDamage: 16,
    rewardPts: 18,
    rewardGalleons: 24,
    unlockSpell: 'sectumsempra',
  },
  {
    id: 'dark_wizard',
    name: '神秘蒙面黑巫师',
    title: '大师对决',
    maxHp: 185,
    fireIntervalMs: 1450,
    boltSpeed: 400,
    boltDamage: 21,
    rewardPts: 30,
    rewardGalleons: 40,
    unlockSpell: 'patronus',
  },
];

interface Bolt {
  x: number;
  y: number;
  vx: number;
  fromPlayer: boolean;
  damage: number;
  color: string;
  radius: number;
  reflected?: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export const DuelCard: React.FC = () => {
  const {
    ledger,
    usePotion,
    modifyStats,
    unlockSpell,
    logEvent,
    recordRun,
    setActiveCard,
  } = useLedger();

  const [tierIdx, setTierIdx] = useState(0);
  const [status, setStatus] = useState<'ready' | 'fighting' | 'won' | 'lost'>('ready');
  const [uiState, setUiState] = useState({
    playerHp: 100,
    playerMaxHp: 100,
    mana: 100,
    enemyHp: 90,
    enemyMaxHp: 90,
    shieldMs: 0,
    boostMs: 0,
    banner: '选择对手，准备挥杖！',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    running: false,
    playerHp: 100,
    playerMaxHp: 100,
    mana: 100,
    enemyHp: 90,
    enemyMaxHp: 90,
    shieldMs: 0,
    parryWindowMs: 0,
    boostMs: 0,
    enemySlowMs: 0,
    enemyCooldown: 1400,
    shakeMs: 0,
    hitStopMs: 0,
    bolts: [] as Bolt[],
    sparks: [] as Spark[],
  });

  const opp = OPPONENTS[tierIdx];
  const house = HOUSES[ledger.player.houseId];
  const isDragonWand = ledger.player.wandId === 'yew_dragon';
  const isPhoenixWand = ledger.player.wandId === 'holly_phoenix';

  const spawnSparks = (x: number, y: number, color: string, count = 16) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      stateRef.current.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.25,
        color,
      });
    }
  };

  const startDuel = useCallback(() => {
    const t = OPPONENTS[tierIdx];
    const maxHp = 100 + Math.floor(ledger.stats.dada * 1.5);
    stateRef.current = {
      running: true,
      playerHp: maxHp,
      playerMaxHp: maxHp,
      mana: 100,
      enemyHp: t.maxHp,
      enemyMaxHp: t.maxHp,
      shieldMs: 0,
      parryWindowMs: 0,
      boostMs: 0,
      enemySlowMs: 0,
      enemyCooldown: 1200,
      shakeMs: 0,
      hitStopMs: 0,
      bolts: [],
      sparks: [],
    };
    setUiState({
      playerHp: maxHp,
      playerMaxHp: maxHp,
      mana: 100,
      enemyHp: t.maxHp,
      enemyMaxHp: t.maxHp,
      shieldMs: 0,
      boostMs: 0,
      banner: `决斗开始！迎战 ${t.name}`,
    });
    deckAudio.playChime(600);
    setStatus('fighting');
  }, [tierIdx, ledger.stats.dada]);

  const castSpell = useCallback(
    (spellId: string) => {
      const s = stateRef.current;
      if (!s.running) return;
      const spell = SPELLS[spellId];
      if (!spell) return;
      if (s.mana < spell.cost) {
        setUiState((u) => ({ ...u, banner: '魔力不足，稍候片刻或饮用护盾魔药！' }));
        return;
      }
      s.mana -= spell.cost;

      if (spellId === 'protego') {
        s.shieldMs = 950;
        s.parryWindowMs = 480;
        deckAudio.playParry();
        spawnSparks(126, 155, '#56cfe1', 14);
        setUiState((u) => ({ ...u, banner: '🛡️ 盔甲护身！抓准敌方魔咒到达瞬间可反弹！' }));
        return;
      }

      const statMult = 1 + (ledger.stats.charms + ledger.stats.dada) * 0.008;
      const wandMult = isDragonWand ? 1.12 : 1;
      const boostMult = s.boostMs > 0 ? 1.85 : 1;
      const dmg = Math.round(spell.damage * statMult * wandMult * boostMult);

      if (spellId === 'patronus') {
        s.playerHp = Math.min(s.playerMaxHp, s.playerHp + 20);
      }

      s.bolts.push({
        x: 135,
        y: 150 + (Math.random() * 14 - 7),
        vx: spellId === 'sectumsempra' ? 540 : 420,
        fromPlayer: true,
        damage: dmg,
        color: spell.color,
        radius: spellId === 'incendio' || spellId === 'patronus' ? 12 : 9,
      });
      deckAudio.playSpellCast(spellId === 'incendio' ? 320 : 480);
      spawnSparks(135, 150, spell.color, 10);
      setUiState((u) => ({ ...u, banner: `✨ ${spell.name}（${spell.latin}）！` }));
    },
    [ledger.stats.charms, ledger.stats.dada, isDragonWand]
  );

  const handleDrinkPotion = (recipeId: string) => {
    const s = stateRef.current;
    if (!s.running) return;
    if (!usePotion(recipeId)) return;
    deckAudio.playBubble();
    if (recipeId === 'cheering') {
      s.playerHp = Math.min(s.playerMaxHp, s.playerHp + 40);
      spawnSparks(92, 155, '#f5b041', 18);
      setUiState((u) => ({ ...u, banner: '⚗️ 饮下欢欣剂，恢复 40 点生命！' }));
    } else if (recipeId === 'shield_brew') {
      s.mana = 100;
      s.shieldMs = 6000;
      spawnSparks(92, 155, '#4ea8de', 18);
      setUiState((u) => ({ ...u, banner: '⚗️ 饮下护盾魔药，魔力回满且展开 6 秒强效护盾！' }));
    } else if (recipeId === 'living_death') {
      s.enemySlowMs = 6000;
      s.enemyCooldown += 1400;
      spawnSparks(545, 155, '#9b72cf', 18);
      setUiState((u) => ({ ...u, banner: '⚗️ 掷出活地狱汤剂，对手动作大幅迟缓！' }));
    } else if (recipeId === 'polyjuice') {
      s.boostMs = 8000;
      spawnSparks(92, 155, '#48b878', 22);
      setUiState((u) => ({ ...u, banner: '⚗️ 饮下复方汤剂，8 秒内魔咒威力激增！' }));
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'fighting') return;
      if (e.key === '1') castSpell('stupefy');
      else if (e.key === '2') castSpell('expelliarmus');
      else if (e.key === '3') castSpell('incendio');
      else if (e.key === ' ' || e.key === '4') {
        e.preventDefault();
        castSpell('protego');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, castSpell]);

  // 60fps Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let syncAcc = 0;

    const loop = (now: number) => {
      const dtMs = Math.min(48, now - lastTs);
      lastTs = now;
      const dt = dtMs / 1000;
      const s = stateRef.current;
      const W = canvas.width;
      const H = canvas.height;

      if (s.running) {
        if (s.hitStopMs > 0) {
          s.hitStopMs -= dtMs;
        } else {
          // Mana regen
          const regen = isPhoenixWand ? 22 : 16;
          s.mana = Math.min(100, s.mana + regen * dt);
          s.shieldMs = Math.max(0, s.shieldMs - dtMs);
          s.parryWindowMs = Math.max(0, s.parryWindowMs - dtMs);
          s.boostMs = Math.max(0, s.boostMs - dtMs);
          s.enemySlowMs = Math.max(0, s.enemySlowMs - dtMs);
          s.shakeMs = Math.max(0, s.shakeMs - dtMs);

          // Enemy firing
          s.enemyCooldown -= dtMs * (s.enemySlowMs > 0 ? 0.45 : 1);
          if (s.enemyCooldown <= 0) {
            s.enemyCooldown = opp.fireIntervalMs * (0.85 + Math.random() * 0.3);
            s.bolts.push({
              x: W - 125,
              y: 150 + (Math.random() * 14 - 7),
              vx: -opp.boltSpeed * (s.enemySlowMs > 0 ? 0.65 : 1),
              fromPlayer: false,
              damage: opp.boltDamage,
              color: '#34d399',
              radius: 10,
            });
            deckAudio.playSpellCast(260);
          }

          // Update bolts
          for (let i = s.bolts.length - 1; i >= 0; i--) {
            const b = s.bolts[i];
            b.x += b.vx * dt;

            // Player hit / parry check
            if (!b.fromPlayer && b.x <= 122) {
              if (s.parryWindowMs > 0) {
                b.fromPlayer = true;
                b.reflected = true;
                b.vx = Math.abs(b.vx) * 1.45;
                b.damage = Math.round(b.damage * 1.65);
                b.color = '#56cfe1';
                s.hitStopMs = 55;
                s.shakeMs = 140;
                deckAudio.playParry();
                spawnSparks(122, b.y, '#56cfe1', 22);
                setUiState((u) => ({ ...u, banner: '⚡ 完美盔甲护身！魔咒已强力反震回去！' }));
                continue;
              } else if (s.shieldMs > 0) {
                s.bolts.splice(i, 1);
                spawnSparks(118, b.y, '#56cfe1', 12);
                continue;
              } else if (b.x <= 96) {
                s.playerHp = Math.max(0, s.playerHp - b.damage);
                s.shakeMs = 160;
                s.bolts.splice(i, 1);
                spawnSparks(92, b.y, '#ef476f', 16);
                if (s.playerHp <= 0) {
                  s.running = false;
                  setStatus('lost');
                  setUiState((u) => ({ ...u, playerHp: 0, banner: '魔杖脱手！不妨先去魔药地窖熬几瓶欢欣剂或护盾魔药再战。' }));
                }
                continue;
              }
            }

            // Enemy hit check
            if (b.fromPlayer && b.x >= W - 108) {
              s.enemyHp = Math.max(0, s.enemyHp - b.damage);
              s.hitStopMs = 45;
              s.shakeMs = 120;
              s.bolts.splice(i, 1);
              spawnSparks(W - 102, b.y, b.color, 20);
              if (s.enemyHp <= 0) {
                s.running = false;
                deckAudio.playFanfare();
                modifyStats({ dada: 4, charms: 3 }, opp.rewardGalleons, opp.rewardPts);
                recordRun('duelsWon');
                let spellNote = '';
                if (opp.unlockSpell && !ledger.inventory.spells.includes(opp.unlockSpell)) {
                  unlockSpell(opp.unlockSpell);
                  spellNote = `，并领悟新咒语「${SPELLS[opp.unlockSpell].name}」`;
                }
                logEvent('duel', `在决斗场击败${opp.name}，赢得 ${opp.rewardPts} 学院分与 ${opp.rewardGalleons} 加隆${spellNote}。`);
                setStatus('won');
                setUiState((u) => ({
                  ...u,
                  enemyHp: 0,
                  banner: `🏆 决斗获胜！${house.name} +${opp.rewardPts} 分 · +${opp.rewardGalleons}G${spellNote}`,
                }));
              }
            }
          }
        }

        // Update sparks
        for (let i = s.sparks.length - 1; i >= 0; i--) {
          const sp = s.sparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= dt;
          if (sp.life <= 0) s.sparks.splice(i, 1);
        }

        syncAcc += dtMs;
        if (syncAcc >= 80) {
          syncAcc = 0;
          setUiState((u) => ({
            ...u,
            playerHp: s.playerHp,
            mana: Math.round(s.mana),
            enemyHp: s.enemyHp,
            shieldMs: s.shieldMs,
            boostMs: s.boostMs,
          }));
        }
      }

      // Draw Arena
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      if (s.shakeMs > 0) {
        ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
      }

      // Duel floor strip
      const floorGrad = ctx.createLinearGradient(0, H - 70, 0, H);
      floorGrad.addColorStop(0, 'rgba(18, 22, 34, 0.35)');
      floorGrad.addColorStop(1, 'rgba(10, 12, 18, 0.92)');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, H - 70, W, 70);

      // Golden duel line
      ctx.strokeStyle = 'rgba(242, 193, 78, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, H - 56);
      ctx.lineTo(W - 40, H - 56);
      ctx.stroke();

      // Player Wizard Silhouette
      ctx.fillStyle = house.accent;
      ctx.beginPath();
      ctx.moveTo(74, H - 56);
      ctx.lineTo(92, 118);
      ctx.lineTo(112, H - 56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8e6c8';
      ctx.beginPath();
      ctx.arc(92, 108, 12, 0, Math.PI * 2);
      ctx.fill();
      // Player wand
      ctx.strokeStyle = '#f2c14e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(100, 146);
      ctx.lineTo(132, 148);
      ctx.stroke();

      // Shield arc
      if (s.shieldMs > 0) {
        ctx.strokeStyle = s.parryWindowMs > 0 ? '#a8f9ff' : '#56cfe1';
        ctx.lineWidth = s.parryWindowMs > 0 ? 5 : 3;
        ctx.beginPath();
        ctx.arc(105, 146, 46, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }

      // Opponent Wizard Silhouette
      ctx.fillStyle = '#2d4a43';
      ctx.beginPath();
      ctx.moveTo(W - 112, H - 56);
      ctx.lineTo(W - 92, 118);
      ctx.lineTo(W - 74, H - 56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d8e2dc';
      ctx.beginPath();
      ctx.arc(W - 92, 108, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W - 100, 146);
      ctx.lineTo(W - 132, 148);
      ctx.stroke();

      // Bolts
      for (const b of s.bolts) {
        ctx.save();
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 18;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.radius * 1.9, b.radius * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.radius * 0.9, b.radius * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Sparks
      for (const sp of s.sparks) {
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = Math.max(0, sp.life * 1.6);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [opp, house.accent, house.name, isPhoenixWand, ledger.inventory.spells, logEvent, modifyStats, recordRun, unlockSpell]);

  const attackSpells = ledger.inventory.spells.filter((id) => id !== 'protego' && SPELLS[id]);

  return (
    <div className="card-screen">
      <div className="stage-bg">
        <img src="/assets/bg_scene_6.webp" alt="黑魔法防御术教室" className="stage-bg__img" />
        <video src="/assets/loop_dada.mp4" poster="/assets/bg_scene_6.webp" className="stage-bg__video" autoPlay muted loop playsInline />
        <div className="stage-bg__vignette" />
      </div>

      <div className="card-content duel-layout glass-panel">
        <div className="panel-head">
          <div>
            <h2>黑魔法防御决斗场</h2>
            <span className="muted">快捷键 1/2/3 施咒 · 空格键「盔甲护身」完美反震 · 随时饮用魔药卡自制药剂</span>
          </div>
          <div className="tier-tabs">
            {OPPONENTS.map((o, i) => (
              <button
                key={o.id}
                className={`loc-chip ${tierIdx === i ? 'loc-chip--active' : ''}`}
                disabled={status === 'fighting'}
                onClick={() => setTierIdx(i)}
              >
                {o.title}
              </button>
            ))}
          </div>
        </div>

        <div className="duel-bars">
          <div className="duel-bar-block">
            <div className="duel-bar-label">
              <strong>{ledger.player.name}（{house.name}）</strong>
              <span>HP {uiState.playerHp}/{uiState.playerMaxHp} · 魔力 {uiState.mana}%</span>
            </div>
            <div className="hp-track"><div className="hp-fill" style={{ width: `${(uiState.playerHp / uiState.playerMaxHp) * 100}%`, background: house.accent }} /></div>
            <div className="mana-track"><div className="mana-fill" style={{ width: `${uiState.mana}%` }} /></div>
          </div>

          <div className="duel-bar-block">
            <div className="duel-bar-label">
              <strong>{opp.name}</strong>
              <span>HP {uiState.enemyHp}/{uiState.enemyMaxHp}</span>
            </div>
            <div className="hp-track"><div className="hp-fill" style={{ width: `${(uiState.enemyHp / uiState.enemyMaxHp) * 100}%`, background: '#34d399' }} /></div>
          </div>
        </div>

        <div className="duel-arena-wrap">
          <canvas ref={canvasRef} width={640} height={260} className="duel-canvas" />
          <div className="duel-banner">{uiState.banner}</div>
          {status !== 'fighting' && (
            <div className="duel-overlay">
              <h3>{status === 'won' ? '🏆 决斗大胜！' : status === 'lost' ? '魔杖脱手，择机再战' : `对手：${opp.name}`}</h3>
              <p className="muted">
                胜场奖励：学院分 +{opp.rewardPts} · +{opp.rewardGalleons}G
                {opp.unlockSpell ? ` · 领悟「${SPELLS[opp.unlockSpell].name}」` : ''}
              </p>
              <button className="primary-btn" onClick={startDuel}>
                {status === 'ready' ? '⚡ 拔杖开战' : '↺ 再来一局'}
              </button>
            </div>
          )}
        </div>

        <div className="duel-controls">
          <div className="spell-row">
            {attackSpells.map((sid, idx) => {
              const sp = SPELLS[sid];
              return (
                <button
                  key={sid}
                  className="spell-btn"
                  style={{ borderColor: sp.color }}
                  disabled={status !== 'fighting'}
                  onClick={() => castSpell(sid)}
                >
                  <strong style={{ color: sp.color }}>{sp.name}</strong>
                  <span>[{idx + 1}] {sp.cost}魔力 · {sp.damage}伤</span>
                </button>
              );
            })}
            <button
              className="spell-btn spell-btn--shield"
              disabled={status !== 'fighting'}
              onClick={() => castSpell('protego')}
            >
              <strong>🛡️ 盔甲护身</strong>
              <span>[Space] 完美反震</span>
            </button>
          </div>

          <div className="potion-belt">
            <span className="muted">共享魔药腰带：</span>
            {POTION_RECIPES.map((r) => {
              const qty = ledger.inventory.potions[r.id] || 0;
              return (
                <button
                  key={r.id}
                  className={`belt-btn ${qty > 0 ? 'belt-btn--ready' : ''}`}
                  disabled={status !== 'fighting' || qty <= 0}
                  onClick={() => handleDrinkPotion(r.id)}
                  title={r.effectDesc}
                >
                  ⚗️ {r.name} ×{qty}
                </button>
              );
            })}
            <button className="ghost-btn" onClick={() => setActiveCard('potions')}>去补药 →</button>
          </div>
        </div>
      </div>
    </div>
  );
};
