import React, { useState } from 'react';
import { useLedger } from '../deck/ledger';
import {
  FORAGING_NODES,
  INGREDIENTS,
  NPCS,
  RUNE_BOXES,
} from '../data/hogwartsLore';
import { NpcStage } from '../components/NpcStage';
import { deckAudio } from '../deck/audio';

const RUNE_SYMBOLS = ['◈', 'ᛟ', 'ᚨ', 'ᚦ', 'ᚱ', 'ᛊ', 'ᛏ', 'ᛉ'];

function mod8(n: number): number {
  return ((n % 8) + 8) % 8;
}

export const ForestPuzzleCard: React.FC = () => {
  const {
    ledger,
    addIngredient,
    modifyStats,
    modifyNpcAffection,
    consumeForageAction,
    unlockArtifact,
    logEvent,
    setActiveCard,
  } = useLedger();

  const [mode, setMode] = useState<'forage' | 'puzzle'>('forage');
  const [forageLog, setForageLog] = useState<string>('跟着海格的黄铜提灯，挑选一处禁林地点采摘稀有魔药草药。');
  const [boxIdx, setBoxIdx] = useState(0);
  const [rings, setRings] = useState<[number, number, number]>(() => [...RUNE_BOXES[0].initialRings]);
  const [history, setHistory] = useState<[number, number, number][]>([]);
  const [showHint, setShowHint] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState<string | null>(null);

  const box = RUNE_BOXES[boxIdx];
  const alreadySolved = ledger.solvedBoxes.includes(box.id);

  const selectBox = (idx: number) => {
    setBoxIdx(idx);
    setRings([...RUNE_BOXES[idx].initialRings]);
    setHistory([]);
    setShowHint(false);
    setJustUnlocked(null);
  };

  const handleForage = (nodeId: string) => {
    const node = FORAGING_NODES.find((n) => n.id === nodeId);
    if (!node) return;
    if (!consumeForageAction()) {
      setForageLog('今日禁林提灯油快耗尽了！回「宿舍与活点地图」在壁炉旁歇息推进一天，明天就能继续采药。');
      return;
    }
    deckAudio.playChime(500);
    const totalW = node.loot.reduce((s, x) => s + x.weight, 0);
    let roll = Math.random() * totalW;
    let picked = node.loot[0].id;
    for (const item of node.loot) {
      roll -= item.weight;
      if (roll <= 0) {
        picked = item.id;
        break;
      }
    }
    const qty = Math.random() < 0.35 ? 2 : 1;
    const bonusGalleons = Math.random() < node.galleonChance ? Math.floor(Math.random() * 6) + 3 : 0;
    addIngredient(picked, qty);
    modifyStats({ herbology: 2 }, bonusGalleons, 3);
    modifyNpcAffection('hagrid', 3);
    const ingName = INGREDIENTS[picked].name;
    const msg = `在「${node.name}」采得 ${INGREDIENTS[picked].icon} ${ingName} ×${qty}${bonusGalleons ? `，顺手捡到 ${bonusGalleons} 加隆` : ''}！（已同步至魔药卡）`;
    setForageLog(msg);
    logEvent('forest', msg);
  };

  const rotateRing = (ringIndex: 0 | 1 | 2, dir: 1 | -1) => {
    if (alreadySolved) return;
    deckAudio.playRuneClick();
    setHistory((h) => [...h.slice(-15), [...rings] as [number, number, number]]);
    const c = box.coupling[ringIndex];
    const next: [number, number, number] = [
      mod8(rings[0] + c[0] * dir),
      mod8(rings[1] + c[1] * dir),
      mod8(rings[2] + c[2] * dir),
    ];
    setRings(next);

    if (next[0] === 0 && next[1] === 0 && next[2] === 0) {
      deckAudio.playFanfare();
      unlockArtifact(box.id, box.artifactName, box.galleons, box.loreClue);
      modifyStats({ transfiguration: 4, reputation: 4 }, 0, 15);
      setJustUnlocked(`✨ 机关解锁！获得唯一遗物「${box.artifactName}」、${box.galleons} 加隆与 15 学院分！`);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    deckAudio.playRuneClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRings(prev);
  };

  const handleResetBox = () => {
    deckAudio.playRuneClick();
    setHistory([]);
    setRings([...box.initialRings]);
  };

  return (
    <div className="card-screen">
      <div className="stage-bg">
        <img src="/assets/bg_scene_10.webp" alt="禁林边缘" className="stage-bg__img" />
        <video src="/assets/loop_forest_puzzle.mp4" poster="/assets/bg_scene_10.webp" className="stage-bg__video" autoPlay muted loop playsInline />
        <div className="stage-bg__vignette" />
      </div>

      <div className="card-content forest-layout">
        <div className="forest-left vellum-mini-npc">
          <NpcStage npc={NPCS.hagrid} />
          <div className="npc-caption">
            <strong>{NPCS.hagrid.name}</strong>
            <span>禁林向导 · 好感 {ledger.npcs.hagrid.affection}</span>
            <p className="npc-caption__quote">
              {mode === 'forage'
                ? '「采到的草药直接塞进你的背包就行，回头去斯内普的地窖熬魔药正好用得上！」'
                : '「把三层石环的金色圣纹（◈）全都转到正上方凤凰指针下，石匣咔哒一声就开啦！」'}
            </p>
          </div>
        </div>

        <div className="forest-right vellum-panel">
          <div className="panel-head">
            <div>
              <h2>禁林秘境 & 古代机关盒</h2>
              <span className="muted">采药补给魔药卡 · 解开石盒获取跨卡唯一遗物与密语线索</span>
            </div>
            <div className="tier-tabs">
              <button className={`loc-chip ${mode === 'forage' ? 'loc-chip--active' : ''}`} onClick={() => setMode('forage')}>
                🌿 禁林采药 ({ledger.dailyForageLeft}/4)
              </button>
              <button className={`loc-chip ${mode === 'puzzle' ? 'loc-chip--active' : ''}`} onClick={() => setMode('puzzle')}>
                🗝️ 古代机关盒 ({ledger.solvedBoxes.length}/3)
              </button>
            </div>
          </div>

          {mode === 'forage' ? (
            <div className="forage-panel">
              <div className="npc-speech-banner">{forageLog}</div>
              <div className="option-grid">
                {FORAGING_NODES.map((node) => (
                  <button
                    key={node.id}
                    className="choice-card"
                    onClick={() => handleForage(node.id)}
                  >
                    <div className="choice-card__top">
                      <strong>{node.name}</strong>
                      <span className="mini-tag">{node.risk}</span>
                    </div>
                    <p className="choice-card__desc">{node.desc}</p>
                    <div className="choice-card__meta">
                      可采：{node.loot.map((l) => INGREDIENTS[l.id].icon + INGREDIENTS[l.id].name).join(' · ')}
                    </div>
                  </button>
                ))}
              </div>
              <div className="sorting-footer">
                <span className="muted">剩余提灯探索次数：{ledger.dailyForageLeft}（壁炉歇息可刷新）</span>
                <button className="primary-btn" onClick={() => setActiveCard('potions')}>
                  ⚗️ 带草药回魔药地窖 →
                </button>
              </div>
            </div>
          ) : (
            <div className="puzzle-panel">
              <div className="box-selector">
                {RUNE_BOXES.map((b, i) => (
                  <button
                    key={b.id}
                    className={`loc-chip ${boxIdx === i ? 'loc-chip--active' : ''}`}
                    onClick={() => selectBox(i)}
                  >
                    {ledger.solvedBoxes.includes(b.id) ? '✓ ' : ''}{b.name}
                  </button>
                ))}
              </div>

              <div className="rune-stage">
                <svg viewBox="0 0 260 260" className="rune-svg" aria-label="三环古代魔法机关盒">
                  {/* Top Phoenix Pointer */}
                  <polygon points="130,6 122,22 138,22" fill="#f2c14e" />
                  {/* 3 concentric rings */}
                  {[
                    { r: 104, idx: 0 as const, stroke: '#c79a4b', label: '外环' },
                    { r: 74, idx: 1 as const, stroke: '#56cfe1', label: '中环' },
                    { r: 44, idx: 2 as const, stroke: '#d97757', label: '内环' },
                  ].map((ring) => {
                    const aligned = rings[ring.idx] === 0 || alreadySolved;
                    const angleDeg = (alreadySolved ? 0 : rings[ring.idx]) * 45;
                    return (
                      <g
                        key={ring.idx}
                        transform={`rotate(${angleDeg} 130 130)`}
                        style={{ transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)', cursor: alreadySolved ? 'default' : 'pointer' }}
                        onClick={() => rotateRing(ring.idx, 1)}
                      >
                        <circle
                          cx="130"
                          cy="130"
                          r={ring.r}
                          fill="none"
                          stroke={aligned ? '#f2c14e' : ring.stroke}
                          strokeWidth="22"
                          opacity={aligned ? 0.38 : 0.22}
                        />
                        <circle
                          cx="130"
                          cy="130"
                          r={ring.r}
                          fill="none"
                          stroke={aligned ? '#f2c14e' : ring.stroke}
                          strokeWidth="2"
                        />
                        {RUNE_SYMBOLS.map((sym, si) => {
                          const rad = ((si * 45 - 90) * Math.PI) / 180;
                          const x = 130 + Math.cos(rad) * ring.r;
                          const y = 130 + Math.sin(rad) * ring.r + 5;
                          return (
                            <text
                              key={si}
                              x={x}
                              y={y}
                              textAnchor="middle"
                              fontSize={si === 0 ? '15' : '11'}
                              fill={si === 0 ? '#ffd166' : '#cbd5e1'}
                              fontWeight={si === 0 ? 'bold' : 'normal'}
                            >
                              {sym}
                            </text>
                          );
                        })}
                      </g>
                    );
                  })}
                  {/* Center gemstone */}
                  <circle cx="130" cy="130" r="18" fill={alreadySolved ? '#f2c14e' : '#1b2232'} stroke="#f2c14e" strokeWidth="2" />
                  <text x="130" y="135" textAnchor="middle" fontSize="14" fill={alreadySolved ? '#111' : '#f2c14e'}>
                    {alreadySolved ? '✓' : '◈'}
                  </text>
                </svg>

                <div className="rune-controls">
                  <div className="muted" style={{ fontSize: '0.84rem' }}>
                    {box.subtitle} · 将三环的金色圣纹 <strong>◈</strong> 全部对齐正上方指针
                  </div>

                  {justUnlocked || alreadySolved ? (
                    <div className="unlock-box">
                      <strong>🗝️ 已解开 · {box.artifactName}</strong>
                      <p>{justUnlocked || box.artifactDesc}</p>
                      <p className="muted">{box.loreClue}</p>
                      <button className="primary-btn" onClick={() => setActiveCard('narrative', 'great_hall')}>
                        带着遗物回城堡触发新对话 →
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="ring-btn-group">
                        {(['外环', '中环', '内环'] as const).map((lbl, idx) => (
                          <div key={lbl} className="ring-row">
                            <span>{lbl}（偏差 {rings[idx]}）</span>
                            <div>
                              <button className="ghost-btn" onClick={() => rotateRing(idx as 0 | 1 | 2, -1)}>↺ 逆转</button>
                              <button className="primary-btn" onClick={() => rotateRing(idx as 0 | 1 | 2, 1)}>↻ 顺转</button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="ring-util-row">
                        <button className="ghost-btn" onClick={handleUndo} disabled={history.length === 0}>↶ 撤销</button>
                        <button className="ghost-btn" onClick={handleResetBox}>↺ 重置</button>
                        <button className="ghost-btn" onClick={() => setShowHint((v) => !v)}>💡 提示</button>
                      </div>
                      {showHint && <div className="npc-speech-banner">{box.hintText}</div>}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
