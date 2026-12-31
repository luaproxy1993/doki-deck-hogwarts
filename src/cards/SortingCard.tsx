import React, { useState, useMemo } from 'react';
import {
  HOUSES,
  HouseId,
  NPCS,
  ORIGINS,
  SORTING_QUESTIONS,
  WANDS,
} from '../data/hogwartsLore';
import { useLedger } from '../deck/ledger';
import { NpcStage } from '../components/NpcStage';
import { deckAudio } from '../deck/audio';

export const SortingCard: React.FC = () => {
  const { completeSorting } = useLedger();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [name, setName] = useState('林雾');
  const [originId, setOriginId] = useState(ORIGINS[0].id);
  const [wandId, setWandId] = useState(WANDS[0].id);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [chosenHouse, setChosenHouse] = useState<HouseId | null>(null);

  const recommendedHouse: HouseId = useMemo(() => {
    const scores: Record<HouseId, number> = {
      gryffindor: 0,
      slytherin: 0,
      ravenclaw: 0,
      hufflepuff: 0,
    };
    SORTING_QUESTIONS.forEach((q) => {
      const idx = answers[q.id];
      if (idx !== undefined && q.options[idx]) {
        const w = q.options[idx].weights;
        (Object.keys(w) as HouseId[]).forEach((h) => {
          scores[h] += w[h] || 0;
        });
      }
    });
    const sorted = (Object.keys(scores) as HouseId[]).sort((a, b) => scores[b] - scores[a]);
    return sorted[0] || 'gryffindor';
  }, [answers]);

  const activeHouseId = chosenHouse || recommendedHouse;
  const activeHouse = HOUSES[activeHouseId];

  const handleAnswer = (qId: string, idx: number) => {
    deckAudio.playChime(520 + idx * 55);
    setAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  const allAnswered = SORTING_QUESTIONS.every((q) => answers[q.id] !== undefined);

  const handleReveal = () => {
    deckAudio.playFanfare();
    setChosenHouse(recommendedHouse);
    setStep(3);
  };

  const handleEnterDeck = () => {
    deckAudio.playFanfare();
    completeSorting({
      name: name.trim() || '林雾',
      originId,
      wandId,
      houseId: activeHouseId,
    });
  };

  return (
    <div className="sorting-shell">
      <div className="stage-bg">
        <img src="/assets/bg_scene_1.webp" alt="霍格沃茨大礼堂" className="stage-bg__img" />
        <video
          src="/assets/loop_great_hall.mp4"
          className="stage-bg__video"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="stage-bg__vignette" />
      </div>

      <div className="sorting-layout">
        <div className="sorting-npc-col">
          <div className="brand-ribbon">DOKIDECK · 心动卡组旗舰示范</div>
          <NpcStage npc={NPCS.mcgonagall} />
          <div className="npc-caption">
            <strong>{NPCS.mcgonagall.name}</strong>
            <span>{NPCS.mcgonagall.title}</span>
            <p className="npc-caption__quote">
              {step === 0 && '「欢迎来到霍格沃茨。先核对你的转学名册与出身，大礼堂的烛火可不会一直等着。」'}
              {step === 1 && '「魔杖选择巫师。仔细感受它在掌心里的回响，它会陪你度过地窖、决斗场与禁林。」'}
              {step === 2 && '「坐上四脚凳吧。分院帽会听见你真正的念头——当然，你也可以向它坚持自己的选择。」'}
              {step === 3 && `「欢迎加入${activeHouse.name}。五张校园机制卡牌已经为你展开，祝你学年顺利。」`}
            </p>
          </div>
        </div>

        <div className="sorting-panel glass-panel">
          <div className="sorting-header">
            <h1>霍格沃茨：异乡人卡组</h1>
            <p className="muted">从转学分院出发，以五张跨卡联动的玩法卡牌展开一整座魔法城堡</p>
            <div className="step-dots">
              {['① 转学名册', '② 奥利凡德魔杖', '③ 分院帽问询', '④ 学院揭晓'].map((lbl, i) => (
                <span key={lbl} className={`step-dot ${step === i ? 'step-dot--active' : step > i ? 'step-dot--done' : ''}`}>
                  {lbl}
                </span>
              ))}
            </div>
          </div>

          {step === 0 && (
            <div className="sorting-body">
              <label className="field-label">
                <span>转学生姓名</span>
                <input
                  type="text"
                  className="text-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={14}
                  placeholder="输入你的名字"
                />
              </label>

              <div className="field-label"><span>选择出身背景（影响初始属性、加隆与角色初识好感）</span></div>
              <div className="option-grid">
                {ORIGINS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className={`choice-card ${originId === o.id ? 'choice-card--selected' : ''}`}
                    onClick={() => {
                      deckAudio.playChime(480);
                      setOriginId(o.id);
                    }}
                  >
                    <div className="choice-card__top">
                      <strong>{o.name}</strong>
                      <span className="mini-tag">{o.badge}</span>
                    </div>
                    <p className="choice-card__desc">{o.desc}</p>
                    <div className="choice-card__meta">{o.bonusText}</div>
                  </button>
                ))}
              </div>

              <div className="sorting-footer">
                <button className="primary-btn" onClick={() => { deckAudio.playChime(580); setStep(1); }}>
                  下一步：挑选魔杖 →
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="sorting-body">
              <div className="field-label"><span>奥利凡德魔杖共鸣（提供跨卡被动特性）</span></div>
              <div className="option-grid">
                {WANDS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    className={`choice-card ${wandId === w.id ? 'choice-card--selected' : ''}`}
                    onClick={() => {
                      deckAudio.playChime(540);
                      setWandId(w.id);
                    }}
                  >
                    <div className="choice-card__top">
                      <strong>🪄 {w.name}</strong>
                      <span className="mini-tag">{w.length}</span>
                    </div>
                    <p className="choice-card__desc">{w.desc}</p>
                    <div className="choice-card__meta">{w.trait}</div>
                  </button>
                ))}
              </div>

              <div className="sorting-footer">
                <button className="ghost-btn" onClick={() => setStep(0)}>← 返回</button>
                <button className="primary-btn" onClick={() => { deckAudio.playChime(620); setStep(2); }}>
                  戴上分院帽 →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="sorting-body sorting-body--scroll">
              {SORTING_QUESTIONS.map((q, qi) => (
                <div key={q.id} className="hat-question">
                  <div className="hat-question__title">
                    <span className="mini-tag">问题 {qi + 1}/3</span> {q.prompt}
                  </div>
                  <div className="hat-options">
                    {q.options.map((opt, oi) => (
                      <button
                        key={opt.label}
                        type="button"
                        className={`hat-opt ${answers[q.id] === oi ? 'hat-opt--selected' : ''}`}
                        onClick={() => handleAnswer(q.id, oi)}
                      >
                        <strong>{opt.label}</strong>
                        <span>{opt.detail}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="sorting-footer">
                <button className="ghost-btn" onClick={() => setStep(1)}>← 返回</button>
                <button className="primary-btn" disabled={!allAnswered} onClick={handleReveal}>
                  {allAnswered ? '听取分院帽宣判 ✨' : '请先回答完 3 道问询'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="sorting-body">
              <div
                className="house-reveal"
                style={{
                  borderColor: activeHouse.accent,
                  background: `linear-gradient(135deg, ${activeHouse.accentBg}, rgba(12, 14, 20, 0.92))`,
                }}
              >
                <div className="house-reveal__badge">
                  {activeHouse.id === 'gryffindor' ? '🦁' : activeHouse.id === 'slytherin' ? '🐍' : activeHouse.id === 'ravenclaw' ? '🦅' : '🦡'}
                </div>
                <h2 style={{ color: activeHouse.accent }}>{activeHouse.name} · {activeHouse.en}</h2>
                <div className="house-reveal__motto">{activeHouse.motto}</div>
                <p className="house-reveal__line">{activeHouse.sortingLine}</p>
                <p className="muted">{activeHouse.commonRoom}：{activeHouse.commonRoomDesc}</p>
              </div>

              <div className="insist-bar">
                <span className="muted">像哈利一样向分院帽坚持你的意愿？切换学院：</span>
                <div className="insist-btns">
                  {(['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'] as HouseId[]).map((hid) => (
                    <button
                      key={hid}
                      type="button"
                      className={`insist-btn ${activeHouseId === hid ? 'insist-btn--active' : ''}`}
                      style={activeHouseId === hid ? { borderColor: HOUSES[hid].accent, color: HOUSES[hid].accent } : undefined}
                      onClick={() => {
                        deckAudio.playChime(580);
                        setChosenHouse(hid);
                      }}
                    >
                      {HOUSES[hid].name}
                      {hid === recommendedHouse ? ' (推荐)' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sorting-footer">
                <button className="ghost-btn" onClick={() => setStep(2)}>← 重答问询</button>
                <button
                  className="primary-btn"
                  style={{ background: activeHouse.accent }}
                  onClick={handleEnterDeck}
                >
                  展开霍格沃茨五卡组 →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
