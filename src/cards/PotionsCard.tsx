import React, { useState, useEffect, useRef } from 'react';
import { useLedger } from '../deck/ledger';
import { INGREDIENTS, NPCS, POTION_RECIPES, PotionRecipe } from '../data/hogwartsLore';
import { NpcStage } from '../components/NpcStage';
import { deckAudio } from '../deck/audio';

type BrewPhase = 'select' | 'ingredients' | 'brewing' | 'result';

export const PotionsCard: React.FC = () => {
  const {
    ledger,
    setActiveCard,
    consumeIngredients,
    addPotion,
    modifyStats,
    modifyNpcAffection,
    logEvent,
    recordRun,
  } = useLedger();

  const [selectedId, setSelectedId] = useState<string>(POTION_RECIPES[0].id);
  const [phase, setPhase] = useState<BrewPhase>('select');
  const [addedIngs, setAddedIngs] = useState<string[]>([]);
  const [temp, setTemp] = useState(48);
  const [heating, setHeating] = useState(false);
  const [stirs, setStirs] = useState<('cw' | 'ccw')[]>([]);
  const [tempHits, setTempHits] = useState(0);
  const [resultInfo, setResultInfo] = useState<{
    grade: 'O' | 'E' | 'A';
    title: string;
    snapeLine: string;
    potionName: string;
    points: number;
  } | null>(null);

  const recipe: PotionRecipe = POTION_RECIPES.find((r) => r.id === selectedId) || POTION_RECIPES[0];
  const isWillowWand = ledger.player.wandId === 'willow_unicorn';
  const [minT, maxT] = [
    Math.max(10, recipe.targetTemp[0] - (isWillowWand ? 5 : 0)),
    Math.min(95, recipe.targetTemp[1] + (isWillowWand ? 5 : 0)),
  ];

  const hasAllIngredients = (r: PotionRecipe) => {
    const counts: Record<string, number> = {};
    r.ingredients.forEach((id) => {
      counts[id] = (counts[id] || 0) + 1;
    });
    return Object.entries(counts).every(([id, need]) => (ledger.inventory.ingredients[id] || 0) >= need);
  };

  const heatingRef = useRef(heating);
  heatingRef.current = heating;

  useEffect(() => {
    if (phase !== 'brewing') return;
    const timer = window.setInterval(() => {
      setTemp((prev) => {
        const delta = heatingRef.current ? 3.2 : -1.9;
        return Math.max(15, Math.min(95, prev + delta));
      });
    }, 120);
    return () => clearInterval(timer);
  }, [phase]);

  const startRecipe = () => {
    if (!hasAllIngredients(recipe)) return;
    deckAudio.playChime(460);
    setAddedIngs([]);
    setStirs([]);
    setTempHits(0);
    setTemp(Math.round((minT + maxT) / 2) - 8);
    setPhase('ingredients');
  };

  const handleDropIngredient = (ingId: string) => {
    if (addedIngs.includes(ingId)) return;
    deckAudio.playBubble();
    const next = [...addedIngs, ingId];
    setAddedIngs(next);
    if (next.length === recipe.ingredients.length) {
      consumeIngredients(recipe.ingredients);
      setTimeout(() => setPhase('brewing'), 260);
    }
  };

  const handleStir = (dir: 'cw' | 'ccw') => {
    if (phase !== 'brewing') return;
    deckAudio.playBubble();
    const inZone = temp >= minT && temp <= maxT;
    const nextHits = tempHits + (inZone ? 1 : 0);
    const nextStirs = [...stirs, dir];
    setTempHits(nextHits);
    setStirs(nextStirs);

    if (nextStirs.length >= recipe.stirPattern.length) {
      const patternMatches = nextStirs.filter((d, i) => d === recipe.stirPattern[i]).length;
      const accuracy = (patternMatches + nextHits) / (recipe.stirPattern.length * 2);
      const grade: 'O' | 'E' | 'A' = accuracy >= 0.8 ? 'O' : accuracy >= 0.5 ? 'E' : 'A';
      const points = grade === 'O' ? recipe.pointsReward : grade === 'E' ? Math.round(recipe.pointsReward * 0.7) : Math.round(recipe.pointsReward * 0.4);
      const snapeDelta = grade === 'O' ? 7 : grade === 'E' ? 4 : 1;

      addPotion(recipe.id, 1);
      modifyStats({ potions: grade === 'O' ? 4 : 2 }, grade === 'O' ? 6 : 2, points);
      modifyNpcAffection('snape', snapeDelta);
      recordRun('potionsBrewed');
      logEvent('potions', `在地下魔药地窖熬制「${recipe.name}」（评级 ${grade}），已存入魔药腰带，学院分 +${points}。`);
      deckAudio.playFanfare();

      setResultInfo({
        grade,
        title: grade === 'O' ? '完美成药 · 优秀 (O)' : grade === 'E' ? '色泽清亮 · 良好 (E)' : '勉强成型 · 及格 (A)',
        snapeLine:
          grade === 'O'
            ? '「……哼。火候和搅拌节奏居然都没出岔子。拿去装瓶吧，别在决斗场上糟蹋了。」'
            : grade === 'E'
              ? '「不算难看，至少没把地窖天花板炸穿。下次温区再抓紧一点。」'
              : '「成色偏浑，勉强能喝。你最好去禁林多采点好草药练手。」',
        potionName: recipe.name,
        points,
      });
      setPhase('result');
    }
  };

  const inGreenZone = temp >= minT && temp <= maxT;
  const nextExpectedStir = recipe.stirPattern[stirs.length];

  return (
    <div className="card-screen">
      <div className="stage-bg">
        <img src="/assets/bg_scene_3.webp" alt="地下魔药教室" className="stage-bg__img" />
        <video src="/assets/loop_dungeons.mp4" className="stage-bg__video" autoPlay muted loop playsInline />
        <div className="stage-bg__vignette" />
      </div>

      <div className="card-content potions-layout">
        <div className="potions-left">
          <NpcStage npc={NPCS.snape} />
          <div className="npc-caption">
            <strong>{NPCS.snape.name}</strong>
            <span>魔药指导 · 好感 {ledger.npcs.snape.affection}</span>
            <p className="npc-caption__quote">
              {phase === 'select' && '「挑好配方就麻利点。材料不够的话，自己去禁林找海格采，别指望我替你垫付。」'}
              {phase === 'ingredients' && '「按配方把材料依次投入坩埚。手别抖，白鲜和月长石顺序错了照样废锅。」'}
              {phase === 'brewing' && (inGreenZone ? '「温度刚好，立刻按提示方向搅拌！」' : '「看火候！温度偏出绿色区间药性就要散了！」')}
              {phase === 'result' && resultInfo?.snapeLine}
            </p>
          </div>
        </div>

        <div className="potions-right glass-panel">
          <div className="panel-head">
            <div>
              <h2>地下魔药坩埚</h2>
              <span className="muted">成品直接进入共享魔药腰带，可在「决斗场」与「城堡叙事」中使用</span>
            </div>
            <button className="ghost-btn" onClick={() => setActiveCard('forest')}>
              🌲 缺草药？去禁林采药
            </button>
          </div>

          {phase === 'select' && (
            <>
              <div className="recipe-grid">
                {POTION_RECIPES.map((r) => {
                  const canBrew = hasAllIngredients(r);
                  const owned = ledger.inventory.potions[r.id] || 0;
                  return (
                    <button
                      key={r.id}
                      className={`recipe-card ${selectedId === r.id ? 'recipe-card--selected' : ''}`}
                      onClick={() => { deckAudio.playChime(440); setSelectedId(r.id); }}
                    >
                      <div className="recipe-card__top">
                        <strong style={{ color: r.color }}>⚗️ {r.name}</strong>
                        <span className="mini-tag">已有 ×{owned}</span>
                      </div>
                      <p className="recipe-card__desc">{r.effectDesc}</p>
                      <div className="recipe-ings">
                        {r.ingredients.map((id) => {
                          const ing = INGREDIENTS[id];
                          const have = ledger.inventory.ingredients[id] || 0;
                          return (
                            <span key={id} className={`ing-tag ${have > 0 ? '' : 'ing-tag--missing'}`}>
                              {ing.icon} {ing.name} ({have}/1)
                            </span>
                          );
                        })}
                      </div>
                      {!canBrew && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>材料不足，请先去禁林采药</div>}
                    </button>
                  );
                })}
              </div>

              <div className="sorting-footer">
                <span className="muted">
                  当前已累计熬制 {ledger.settledRuns.potionsBrewed} 瓶 · 魔药能力 {ledger.stats.potions}
                </span>
                <button className="primary-btn" disabled={!hasAllIngredients(recipe)} onClick={startRecipe}>
                  点起炉火 · 熬制「{recipe.name}」
                </button>
              </div>
            </>
          )}

          {(phase === 'ingredients' || phase === 'brewing') && (
            <div className="cauldron-stage">
              <div className="cauldron-visual">
                <svg viewBox="0 0 220 180" className="cauldron-svg" aria-label="魔药坩埚">
                  <defs>
                    <radialGradient id="brewGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={recipe.color} stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#12161f" stopOpacity="0.2" />
                    </radialGradient>
                  </defs>
                  {/* Flame */}
                  <ellipse
                    cx="110"
                    cy="160"
                    rx={heating ? 52 : 34}
                    ry={heating ? 15 : 9}
                    fill={heating ? '#ff7b29' : '#b84a1b'}
                    opacity="0.8"
                  />
                  {/* Cauldron body */}
                  <path d="M46 66 C42 132, 68 156, 110 156 C152 156, 178 132, 174 66 Z" fill="#1e2430" stroke="#5b667a" strokeWidth="3" />
                  <ellipse cx="110" cy="66" rx="66" ry="18" fill="#141922" stroke="#7c879c" strokeWidth="3" />
                  {/* Liquid */}
                  <ellipse cx="110" cy="68" rx="56" ry="13" fill="url(#brewGlow)" />
                  {/* Bubbles */}
                  <circle cx="92" cy={phase === 'brewing' ? 50 : 62} r="5" fill={recipe.color} opacity="0.85" />
                  <circle cx="118" cy={phase === 'brewing' ? 42 : 58} r="7" fill={recipe.color} opacity="0.7" />
                  <circle cx="132" cy={phase === 'brewing' ? 54 : 64} r="4" fill="#ffffff" opacity="0.6" />
                </svg>
                <div className="cauldron-label">正在熬制：<strong>{recipe.name}</strong></div>
              </div>

              {phase === 'ingredients' && (
                <div className="ing-drop-zone">
                  <p>点击下方所需材料投入坩埚（{addedIngs.length}/{recipe.ingredients.length}）：</p>
                  <div className="ing-drop-btns">
                    {recipe.ingredients.map((id) => {
                      const ing = INGREDIENTS[id];
                      const done = addedIngs.includes(id);
                      return (
                        <button
                          key={id}
                          className={`action-btn ${done ? 'action-btn--done' : ''}`}
                          disabled={done}
                          onClick={() => handleDropIngredient(id)}
                        >
                          <span>{ing.icon} 投入 {ing.name}</span>
                          <span className="action-btn__tag">{done ? '已入锅 ✓' : '点击投放'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {phase === 'brewing' && (
                <div className="brew-controls">
                  <div className="temp-meter">
                    <div className="temp-meter__head">
                      <span>坩埚火候：{Math.round(temp)}°C</span>
                      <span style={{ color: inGreenZone ? '#4ade80' : '#fbbf24' }}>
                        {inGreenZone ? '✓ 处于最佳绿区' : `目标区间 ${minT}°C - ${maxT}°C`}
                      </span>
                    </div>
                    <div className="temp-bar">
                      <div
                        className="temp-bar__zone"
                        style={{ left: `${minT}%`, width: `${maxT - minT}%` }}
                      />
                      <div className="temp-bar__needle" style={{ left: `${temp}%` }} />
                    </div>
                  </div>

                  <div className="stir-sequence">
                    <span>搅拌顺序（{stirs.length}/{recipe.stirPattern.length}）：</span>
                    <div className="stir-dots">
                      {recipe.stirPattern.map((dir, i) => (
                        <span
                          key={i}
                          className={`stir-dot ${i < stirs.length ? 'stir-dot--done' : i === stirs.length ? 'stir-dot--next' : ''}`}
                        >
                          {dir === 'cw' ? '↻ 顺时针' : '↺ 逆时针'}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="brew-btn-row">
                    <button
                      className={`heat-btn ${heating ? 'heat-btn--on' : ''}`}
                      onMouseDown={() => setHeating(true)}
                      onMouseUp={() => setHeating(false)}
                      onMouseLeave={() => setHeating(false)}
                      onTouchStart={(e) => { e.preventDefault(); setHeating(true); }}
                      onTouchEnd={() => setHeating(false)}
                      onClick={() => setTemp((t) => Math.min(95, t + 6))}
                    >
                      🔥 点按 / 长按加火
                    </button>
                    <button
                      className={`primary-btn ${nextExpectedStir === 'cw' ? 'btn-pulse' : ''}`}
                      onClick={() => handleStir('cw')}
                    >
                      ↻ 顺时针搅拌
                    </button>
                    <button
                      className={`primary-btn ${nextExpectedStir === 'ccw' ? 'btn-pulse' : ''}`}
                      onClick={() => handleStir('ccw')}
                    >
                      ↺ 逆时针搅拌
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === 'result' && resultInfo && (
            <div className="brew-result">
              <div className="result-badge">{resultInfo.grade}</div>
              <h3>{resultInfo.title}</h3>
              <p>你成功装瓶了 1 份 <strong>「{resultInfo.potionName}」</strong>，已同步进入全卡组共享魔药腰带！</p>
              <p className="muted">获得：学院分 +{resultInfo.points} · 魔药能力提升 · 斯内普好感上升</p>
              <div className="sorting-footer">
                <button className="ghost-btn" onClick={() => setPhase('select')}>继续熬制下一锅</button>
                <button className="primary-btn" onClick={() => setActiveCard('duel')}>
                  ⚡ 带去决斗场实战 →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
