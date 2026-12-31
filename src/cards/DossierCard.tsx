import React, { useState } from 'react';
import {
  ATTR_META,
  AttrKey,
  BloodOption,
  CanonKnowledgeOption,
  GenderOption,
  HOUSE_CARDS,
  OriginOption,
  SKILL_LEVEL_LABELS,
  SKILL_META,
  SkillKey,
  StudentDossier,
  calcRemainingPoints,
} from '../deck/dossierStore';
import { NotchedFrame, SacredGeometryBg, MarbleBar, HouseCrestSvg } from '../components/ArcaneUi';
import { deckAudio } from '../deck/audio';

interface DossierCardProps {
  initialDossier: StudentDossier;
  onConfirm: (dossier: StudentDossier) => void;
}

const GENDERS: GenderOption[] = ['女', '男'];
const BLOODS: BloodOption[] = ['麻瓜出身', '混血', '纯血'];
const ORIGINS: OriginOption[] = ['原住民', '穿越者'];
const CANON_LEVELS: CanonKnowledgeOption[] = ['一无所知', '大致了解', '熟知主线'];

export const DossierCard: React.FC<DossierCardProps> = ({ initialDossier, onConfirm }) => {
  const [dossier, setDossier] = useState<StudentDossier>(initialDossier);
  const [step, setStep] = useState<1 | 2>(1);
  const [cultTab, setCultTab] = useState<'attrs' | 'skills'>('attrs');

  const remaining = calcRemainingPoints(dossier);
  const activeHouse = HOUSE_CARDS.find((h) => h.id === dossier.houseId) || HOUSE_CARDS[2];

  const adjustAttr = (key: AttrKey, delta: number) => {
    const cur = dossier.attrs[key];
    const next = cur + delta;
    if (next < 1 || next > 10) return;
    if (delta > 0 && remaining <= 0) return;
    deckAudio.playChime(delta > 0 ? 580 : 440);
    setDossier((prev) => ({
      ...prev,
      attrs: { ...prev.attrs, [key]: next },
    }));
  };

  const adjustSkill = (key: SkillKey, delta: number) => {
    const cur = dossier.skills[key];
    const next = cur + delta;
    if (next < 0 || next > 5) return;
    if (delta > 0 && remaining <= 0) return;
    deckAudio.playChime(delta > 0 ? 620 : 460);
    setDossier((prev) => ({
      ...prev,
      skills: { ...prev.skills, [key]: next },
    }));
  };

  const handleConfirm = () => {
    deckAudio.playFanfare();
    onConfirm({
      ...dossier,
      name: dossier.name.trim() || '林雾',
    });
  };

  return (
    <div className="hl-page hl-dossier-page">
      {/* Subtle atmospheric backdrop */}
      <div className="hl-bg-layer" aria-hidden="true">
        <video
          className="hl-bg-layer__art"
          src="/assets/dossier_owl_loop.mp4"
          poster="/assets/dossier_owl_art.webp"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
        <div className="hl-bg-layer__scrim" />
      </div>

      {/* Top Hairline Navigation Bar */}
      <header className="hl-topbar">
        <div className="hl-topbar__brand">
          <span className="hl-diamond" />
          <span className="hl-topbar__title">霍格沃茨：异乡人</span>
        </div>

        <nav className="hl-topbar__tabs" aria-label="新生档案步骤">
          <button
            type="button"
            className={`hl-tab-link ${step === 1 ? 'hl-tab-link--active' : ''}`}
            onClick={() => {
              deckAudio.playChime(520);
              setStep(1);
            }}
          >
            01 身份与学院
          </button>
          <button
            type="button"
            className={`hl-tab-link ${step === 2 ? 'hl-tab-link--active' : ''}`}
            onClick={() => {
              deckAudio.playChime(560);
              setStep(2);
            }}
          >
            02 初始培养
          </button>
        </nav>
      </header>

      {/* Main Split Workspace */}
      <main className="hl-dossier-grid">
        {/* Desktop Left Showcase Column: Bespoke SVG House Crest inside Sacred Geometry Rings */}
        <aside className="hl-dossier-showcase">
          <div className="hl-crest-medallion-wrap">
            <SacredGeometryBg size={340} className="hl-crest-medallion__geo" />
            <div className="hl-crest-hero-svg">
              <HouseCrestSvg houseId={activeHouse.id} size={118} />
            </div>
          </div>

          <div className="hl-showcase-meta">
            <div className="hl-eyebrow">ADMISSIONS · AUTUMN 1991</div>
            <h1 className="hl-showcase-name">{dossier.name.trim() || '林雾'}</h1>
            <p className="hl-showcase-sub">
              {activeHouse.name} · {dossier.blood} · {dossier.origin}
            </p>
            <p className="hl-showcase-quote">
              一封盖着霍格沃茨火漆印的信，在七月清晨抵达了十一岁的你手中。
            </p>
          </div>

          <div className="hl-showcase-bars">
            {ATTR_META.slice(0, 3).map((a) => (
              <div key={a.key} className="hl-mini-stat-row">
                <span className="hl-mini-stat-row__label">{a.label}</span>
                <MarbleBar value={dossier.attrs[a.key]} max={10} accent={dossier.attrs[a.key] > 5 ? 'gold' : 'ivory'} />
                <span className="hl-mini-stat-row__val">{dossier.attrs[a.key]}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Right / Mobile Primary Airy Editorial Column */}
        <section className="hl-dossier-form-col">
          <div className="hl-section-heading">
            <div>
              <div className="hl-eyebrow">STUDENT RECORD · 1991</div>
              <h2>{step === 1 ? '填写新生档案' : '初始培养分配'}</h2>
            </div>

            {/* Iconic Diamond-Trimmed Points Counter (no heavy box!) */}
            <div className="hl-points-diamond" title="剩余可分配点数">
              <span className="hl-points-diamond__num">{remaining}</span>
              <span className="hl-points-diamond__label">剩余点数</span>
            </div>
          </div>

          {step === 1 ? (
            <div className="hl-editorial-stack">
              {/* Open Calligraphy Name Input (ZERO rectangular box!) */}
              <div className="hl-name-line-group">
                <label className="hl-editorial-label" htmlFor="student-name">姓名 · NAME</label>
                <div className="hl-name-line-wrap">
                  <input
                    id="student-name"
                    type="text"
                    className="hl-calligraphy-input"
                    value={dossier.name}
                    maxLength={12}
                    placeholder="林雾"
                    onChange={(e) => setDossier((prev) => ({ ...prev, name: e.target.value }))}
                  />
                  <span className="hl-name-line-pip" aria-hidden="true" />
                </div>
              </div>

              {/* Borderless Editorial Typographic Rows (Gender / Blood / Origin / Canon Knowledge) */}
              <div className="hl-editorial-rows">
                <div className="hl-editorial-row">
                  <span className="hl-editorial-row__label">性别</span>
                  <div className="hl-typo-options">
                    {GENDERS.map((g, idx) => (
                      <React.Fragment key={g}>
                        {idx > 0 && <span className="hl-typo-dot" aria-hidden="true">·</span>}
                        <button
                          type="button"
                          className={`hl-typo-opt ${dossier.gender === g ? 'hl-typo-opt--active' : ''}`}
                          onClick={() => {
                            deckAudio.playChime(500);
                            setDossier((prev) => ({ ...prev, gender: g }));
                          }}
                        >
                          {dossier.gender === g && <span className="hl-typo-opt__star">✦</span>}
                          <span>{g}</span>
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="hl-editorial-row">
                  <span className="hl-editorial-row__label">血统</span>
                  <div className="hl-typo-options">
                    {BLOODS.map((b, idx) => (
                      <React.Fragment key={b}>
                        {idx > 0 && <span className="hl-typo-dot" aria-hidden="true">·</span>}
                        <button
                          type="button"
                          className={`hl-typo-opt ${dossier.blood === b ? 'hl-typo-opt--active' : ''}`}
                          onClick={() => {
                            deckAudio.playChime(520);
                            setDossier((prev) => ({ ...prev, blood: b }));
                          }}
                        >
                          {dossier.blood === b && <span className="hl-typo-opt__star">✦</span>}
                          <span>{b}</span>
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="hl-editorial-row">
                  <span className="hl-editorial-row__label">出身</span>
                  <div className="hl-typo-options">
                    {ORIGINS.map((o, idx) => (
                      <React.Fragment key={o}>
                        {idx > 0 && <span className="hl-typo-dot" aria-hidden="true">·</span>}
                        <button
                          type="button"
                          className={`hl-typo-opt ${dossier.origin === o ? 'hl-typo-opt--active' : ''}`}
                          onClick={() => {
                            deckAudio.playChime(540);
                            setDossier((prev) => ({
                              ...prev,
                              origin: o,
                              canonKnowledge: o === '原住民' ? '一无所知' : prev.canonKnowledge === '一无所知' ? '大致了解' : prev.canonKnowledge,
                            }));
                          }}
                        >
                          {dossier.origin === o && <span className="hl-typo-opt__star">✦</span>}
                          <span>{o}</span>
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {dossier.origin === '穿越者' && (
                  <div className="hl-editorial-row">
                    <span className="hl-editorial-row__label">原著知识</span>
                    <div className="hl-typo-options">
                      {CANON_LEVELS.map((c, idx) => (
                        <React.Fragment key={c}>
                          {idx > 0 && <span className="hl-typo-dot" aria-hidden="true">·</span>}
                          <button
                            type="button"
                            className={`hl-typo-opt ${dossier.canonKnowledge === c ? 'hl-typo-opt--active' : ''}`}
                            onClick={() => {
                              deckAudio.playChime(560);
                              setDossier((prev) => ({ ...prev, canonKnowledge: c }));
                            }}
                          >
                            {dossier.canonKnowledge === c && <span className="hl-typo-opt__star">✦</span>}
                            <span>{c}</span>
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sculptural House Banners — borderless radial jewel glow when idle, ONLY selected House gets NotchedFrame! */}
              <div className="hl-house-section">
                <div className="hl-field-label-row">
                  <span className="hl-editorial-label">意向学院 · HOUSE</span>
                  <span className="hl-muted-note">由你决定</span>
                </div>

                <div className="hl-house-banners">
                  {HOUSE_CARDS.map((h) => {
                    const selected = dossier.houseId === h.id;
                    const content = (
                      <div
                        className={`hl-banner-inner ${selected ? 'hl-banner-inner--selected' : ''}`}
                        style={{ ['--banner-glow' as string]: h.bg }}
                      >
                        <HouseCrestSvg houseId={h.id} size={46} />
                        <strong>{h.name}</strong>
                        <span>{h.motto}</span>
                      </div>
                    );

                    if (selected) {
                      return (
                        <NotchedFrame
                          key={h.id}
                          as="button"
                          active
                          accentColor={h.accent}
                          className="hl-banner-slot hl-banner-slot--selected"
                          onClick={() => {
                            deckAudio.playChime(600);
                            setDossier((prev) => ({ ...prev, houseId: h.id }));
                          }}
                        >
                          {content}
                        </NotchedFrame>
                      );
                    }

                    return (
                      <button
                        key={h.id}
                        type="button"
                        className="hl-banner-slot hl-banner-slot--idle"
                        onClick={() => {
                          deckAudio.playChime(600);
                          setDossier((prev) => ({ ...prev, houseId: h.id }));
                        }}
                      >
                        {content}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Single Precious Primary Stepped-Corner CTA */}
              <div className="hl-dossier-actions">
                <NotchedFrame
                  as="button"
                  active
                  className="hl-primary-cta"
                  onClick={() => {
                    deckAudio.playChime(620);
                    setStep(2);
                  }}
                >
                  <span>下一步 · 初始培养（剩余 {remaining} 点）</span>
                  <span className="hl-cta-arrow">→</span>
                </NotchedFrame>
                <button type="button" className="hl-text-link" onClick={handleConfirm}>
                  跳过配点，直接进入 1991 年夏
                </button>
              </div>
            </div>
          ) : (
            <div className="hl-editorial-stack">
              {/* Hairline Sub-tabs for 7 Attributes vs 6 Skills */}
              <div className="hl-subtabs">
                <button
                  type="button"
                  className={`hl-tab-link ${cultTab === 'attrs' ? 'hl-tab-link--active' : ''}`}
                  onClick={() => setCultTab('attrs')}
                >
                  基础属性 (7)
                </button>
                <button
                  type="button"
                  className={`hl-tab-link ${cultTab === 'skills' ? 'hl-tab-link--active' : ''}`}
                  onClick={() => setCultTab('skills')}
                >
                  初始技能 (6)
                </button>
              </div>

              {/* Open, Breathable Allocation List (NO heavy outer rectangular box!) */}
              <div className="hl-open-stepper-list">
                {cultTab === 'attrs'
                  ? ATTR_META.map((a) => {
                      const val = dossier.attrs[a.key];
                      return (
                        <div key={a.key} className="hl-open-stepper-row">
                          <div className="hl-stepper-row__name">
                            <strong>{a.label}</strong>
                            <span>{val} / 10</span>
                          </div>
                          <MarbleBar value={val} max={10} accent={val > 5 ? 'gold' : 'ivory'} />
                          <div className="hl-stepper-btns">
                            <button
                              type="button"
                              className="hl-circle-btn"
                              disabled={val <= 1}
                              onClick={() => adjustAttr(a.key, -1)}
                              aria-label={`减少${a.label}`}
                            >
                              −
                            </button>
                            <button
                              type="button"
                              className="hl-circle-btn"
                              disabled={val >= 10 || remaining <= 0}
                              onClick={() => adjustAttr(a.key, 1)}
                              aria-label={`增加${a.label}`}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })
                  : SKILL_META.map((s) => {
                      const lvl = dossier.skills[s.key];
                      return (
                        <div key={s.key} className="hl-open-stepper-row">
                          <div className="hl-stepper-row__name">
                            <strong>{s.label}</strong>
                            <span>{SKILL_LEVEL_LABELS[lvl]}</span>
                          </div>
                          <MarbleBar value={lvl} max={5} accent={lvl > 0 ? 'emerald' : 'ivory'} />
                          <div className="hl-stepper-btns">
                            <button
                              type="button"
                              className="hl-circle-btn"
                              disabled={lvl <= 0}
                              onClick={() => adjustSkill(s.key, -1)}
                              aria-label={`降低${s.label}`}
                            >
                              −
                            </button>
                            <button
                              type="button"
                              className="hl-circle-btn"
                              disabled={lvl >= 5 || remaining <= 0}
                              onClick={() => adjustSkill(s.key, 1)}
                              aria-label={`提升${s.label}`}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
              </div>

              {/* Step 2 Footer Actions */}
              <div className="hl-dossier-actions hl-dossier-actions--row">
                <button type="button" className="hl-back-link" onClick={() => setStep(1)}>
                  ← 返回身份
                </button>
                <NotchedFrame
                  as="button"
                  active
                  className="hl-primary-cta"
                  onClick={handleConfirm}
                >
                  <span>确认档案 · 进入 1991 年夏</span>
                  <span className="hl-cta-arrow">→</span>
                </NotchedFrame>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
