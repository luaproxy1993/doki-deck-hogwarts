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

type OpeningStep = 'home' | 'letter' | 'identity' | 'sorting' | 'reveal';

const HOUSE_CRESTS: Record<HouseId, string> = {
  gryffindor: '🦁',
  slytherin: '🐍',
  ravenclaw: '🦅',
  hufflepuff: '🦡',
};

export const SortingCard: React.FC = () => {
  const { completeSorting } = useLedger();
  const [step, setStep] = useState<OpeningStep>('home');
  const [cracking, setCracking] = useState(false);

  const [name, setName] = useState('林雾');
  const [originId, setOriginId] = useState(ORIGINS[0].id);
  const [wandId, setWandId] = useState(WANDS[0].id);
  const [hatAnswer, setHatAnswer] = useState<number | null>(null);
  const [chosenHouse, setChosenHouse] = useState<HouseId | null>(null);

  const featuredQuestion = SORTING_QUESTIONS[0];

  const recommendedHouse: HouseId = useMemo(() => {
    if (hatAnswer === null || !featuredQuestion?.options[hatAnswer]) {
      return 'slytherin';
    }
    const w = featuredQuestion.options[hatAnswer].weights;
    const sorted = (Object.keys(w) as HouseId[]).sort((a, b) => (w[b] || 0) - (w[a] || 0));
    return sorted[0] || 'gryffindor';
  }, [hatAnswer, featuredQuestion]);

  const activeHouseId = chosenHouse || recommendedHouse;
  const activeHouse = HOUSES[activeHouseId];

  const handleBreakSeal = () => {
    if (cracking) return;
    setCracking(true);
    deckAudio.playChime(580);
    setTimeout(() => {
      deckAudio.playChime(740);
      setStep('letter');
      setCracking(false);
    }, 460);
  };

  const handlePickHatAnswer = (idx: number) => {
    deckAudio.playFanfare();
    setHatAnswer(idx);
    const w = featuredQuestion.options[idx]?.weights || {};
    const top = ((Object.keys(w) as HouseId[]).sort((a, b) => (w[b] || 0) - (w[a] || 0))[0]) || 'gryffindor';
    setChosenHouse(top);
    setStep('reveal');
  };

  const handleDirectHousePick = (hid: HouseId) => {
    deckAudio.playFanfare();
    setChosenHouse(hid);
    setStep('reveal');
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

  const isHomePhase = step === 'home' || step === 'letter';

  return (
    <div className={`opening-shell ${isHomePhase ? 'opening-shell--home' : 'opening-shell--hall'}`}>
      {/* Full-bleed atmospheric backdrop */}
      <div className="stage-bg">
        {isHomePhase ? (
          <>
            <img src="/assets/bg_home_desk.webp" alt="雨夜家中书桌" className="stage-bg__img stage-bg__img--desk" />
            <video
              src="/assets/bg_home_desk_loop.mp4"
              poster="/assets/bg_home_desk.webp"
              className="stage-bg__video"
              autoPlay
              muted
              loop
              playsInline
            />
            <div className="rain-overlay" aria-hidden="true" />
            <div className="stage-bg__vignette stage-bg__vignette--warm" />
          </>
        ) : (
          <>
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
          </>
        )}
      </div>

      {/* Grounded McGonagall during Great Hall sorting steps */}
      {!isHomePhase && (
        <div className="opening-npc-stage">
          <NpcStage npc={NPCS.mcgonagall} />
        </div>
      )}

      {/* STEP 0: Sitting at home on a rainy night, wax-sealed Hogwarts envelope arrives */}
      {step === 'home' && (
        <div className="home-scene">
          <div className="home-dateline">
            <span className="home-dateline__dot" />
            <span>1971年夏末 · 雨夜书桌</span>
          </div>

          <div className="home-hero-copy">
            <p className="home-eyebrow">DOKIDECK · 霍格沃茨：异乡人</p>
            <h1>窗外猫头鹰敲响了玻璃</h1>
            <p className="home-sub">雨点顺着铅框窗滑落，一封沉甸甸的羊皮纸信落在了台灯下。</p>
          </div>

          <div className={`envelope-stage ${cracking ? 'envelope-stage--cracking' : ''}`}>
            <div className="envelope-frame">
              <img
                src="/assets/ui_letter_envelope.webp"
                alt="霍格沃茨录取通知书信封"
                className="envelope-art"
                draggable={false}
              />
              <div className="envelope-address">
                <span>致：{name || '林雾'}</span>
                <small>伦敦郊外 · 阁楼书桌前</small>
              </div>
              <button
                type="button"
                className="wax-seal-btn"
                onClick={handleBreakSeal}
                aria-label="拆开火漆录取通知书"
              >
                <img src="/assets/ui_wax_seal.webp" alt="霍格沃茨火漆印章" className="wax-seal-img" draggable={false} />
              </button>
            </div>
            <button type="button" className="seal-hint-btn" onClick={handleBreakSeal}>
              轻触火漆印章 · 拆开来信
            </button>
          </div>
        </div>
      )}

      {/* STEP 1: Unfolded antique parchment acceptance letter */}
      {step === 'letter' && (
        <div className="parchment-scene">
          <article className="parchment-sheet">
            <div className="parchment-crest">
              <img src="/assets/ui_wax_seal.webp" alt="" className="parchment-mini-seal" />
              <div className="parchment-school">HOGWARTS SCHOOL</div>
              <div className="parchment-school-cn">霍格沃茨魔法学校 · 录取通知书</div>
            </div>

            <div className="parchment-body">
              <div className="parchment-salutation">
                <span>亲爱的</span>
                <input
                  type="text"
                  className="parchment-name-input"
                  value={name}
                  maxLength={10}
                  onChange={(e) => setName(e.target.value)}
                  aria-label="收信人姓名"
                />
                <span>：</span>
              </div>
              <p>
                我们愉快地通知您，您已获准作为特别转学生入读霍格沃茨魔法学校。
              </p>
              <p>
                城堡的大礼堂、地下魔药地窖、决斗练习场、活点地图与禁林边缘均已向您开放。请于九月一日清晨携带魔杖，登上九又四分之三站台的霍格沃茨特快。
              </p>
              <div className="parchment-sign">
                <span>谨上</span>
                <strong>米勒娃·麦格 · 副校长</strong>
              </div>
            </div>

            <button
              type="button"
              className="wax-primary-btn"
              onClick={() => {
                deckAudio.playChime(600);
                setStep('identity');
              }}
            >
              收拾行李，登上特快 →
            </button>
          </article>
        </div>
      )}

      {/* STEP 2: Streamlined Origin (3 picks) & Wand (3 picks) */}
      {step === 'identity' && (
        <div className="sorting-dock-wrap">
          <section className="sorting-sheet vellum-panel">
            <div className="sheet-speaker-tag">米勒娃·麦格 · 副校长</div>
            <p className="sorting-lead">「欢迎抵达大礼堂。先确认你的出身来历与掌中魔杖，分院帽马上叫到你的名字。」</p>

            <div className="compact-pick-group">
              <div className="compact-pick-label">转学出身</div>
              <div className="compact-pick-grid">
                {ORIGINS.slice(0, 3).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className={`pick-tile ${originId === o.id ? 'pick-tile--active' : ''}`}
                    onClick={() => {
                      deckAudio.playChime(480);
                      setOriginId(o.id);
                    }}
                  >
                    <strong>{o.name}</strong>
                    <span>{o.bonusText}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="compact-pick-group">
              <div className="compact-pick-label">奥利凡德魔杖</div>
              <div className="compact-pick-grid">
                {WANDS.slice(0, 3).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    className={`pick-tile ${wandId === w.id ? 'pick-tile--active' : ''}`}
                    onClick={() => {
                      deckAudio.playChime(540);
                      setWandId(w.id);
                    }}
                  >
                    <strong>{w.name.split('·')[0].trim()}</strong>
                    <span>{w.desc.slice(0, 14)}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="wax-primary-btn"
              onClick={() => {
                deckAudio.playChime(640);
                setStep('sorting');
              }}
            >
              戴上分院帽 →
            </button>
          </section>
        </div>
      )}

      {/* STEP 3: Single crisp Sorting Hat question (3 choices) or direct House pick */}
      {step === 'sorting' && (
        <div className="sorting-dock-wrap">
          <section className="sorting-sheet vellum-panel">
            <div className="sheet-speaker-tag">分院帽 · THE SORTING HAT</div>
            <p className="sorting-lead">「{featuredQuestion.prompt}」</p>

            <div className="dialogue-choices">
              {featuredQuestion.options.slice(0, 3).map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  className="choice-pill"
                  onClick={() => handlePickHatAnswer(idx)}
                >
                  <span>{opt.label}</span>
                  <span className="choice-pill__arrow">→</span>
                </button>
              ))}
            </div>

            <div className="direct-house-row">
              <span className="direct-house-label">或直接向分院帽自选：</span>
              <div className="direct-house-btns">
                {(['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'] as HouseId[]).map((hid) => (
                  <button
                    key={hid}
                    type="button"
                    className="mini-house-btn"
                    style={{ borderColor: HOUSES[hid].accent }}
                    onClick={() => handleDirectHousePick(hid)}
                  >
                    {HOUSE_CRESTS[hid]} {HOUSES[hid].name.slice(0, 2)}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* STEP 4: House Reveal with Crest Seal */}
      {step === 'reveal' && (
        <div className="sorting-dock-wrap">
          <section className="sorting-sheet vellum-panel sorting-sheet--reveal">
            <div className="reveal-crest-row">
              <span
                className="reveal-crest-badge"
                style={{ borderColor: activeHouse.accent, background: activeHouse.accentBg }}
              >
                {HOUSE_CRESTS[activeHouseId]}
              </span>
              <div>
                <div className="reveal-eyebrow">分院帽高声宣布</div>
                <h2 style={{ color: activeHouse.accent }}>{activeHouse.name}</h2>
                <p className="reveal-motto">{activeHouse.motto}</p>
              </div>
            </div>

            <div className="direct-house-btns reveal-switch-row">
              {(['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'] as HouseId[]).map((hid) => (
                <button
                  key={hid}
                  type="button"
                  className={`mini-house-btn ${activeHouseId === hid ? 'mini-house-btn--active' : ''}`}
                  style={{ borderColor: HOUSES[hid].accent }}
                  onClick={() => {
                    deckAudio.playChime(520);
                    setChosenHouse(hid);
                  }}
                >
                  {HOUSE_CRESTS[hid]} {HOUSES[hid].name}
                </button>
              ))}
            </div>

            <button type="button" className="wax-primary-btn" onClick={handleEnterDeck}>
              步入城堡 · 展开五张卡牌 →
            </button>
          </section>
        </div>
      )}
    </div>
  );
};
