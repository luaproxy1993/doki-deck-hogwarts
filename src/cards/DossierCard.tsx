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
import { NotchedFrame, SacredGeometryBg, MarbleBar } from '../components/ArcaneUi';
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
      {/* Subtle full-bleed atmospheric backdrop */}
      <div className="hl-bg-layer" aria-hidden="true">
        <img src="/assets/dossier_owl_art.webp" alt="" className="hl-bg-layer__art" />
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
        {/* Desktop Left Showcase Column: House Crest inside Sacred Geometry Rings */}
        <aside className="hl-dossier-showcase">
          <div className="hl-crest-medallion-wrap">
            <SacredGeometryBg size={340} className="hl-crest-medallion__geo" />
            <div
              className="hl-crest-medallion"
              style={{ borderColor: activeHouse.accent, boxShadow: `0 0 42px ${activeHouse.bg}aa` }}
            >
              <span className="hl-crest-medallion__icon">{activeHouse.crest}</span>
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
                <MarbleBar value={dossier.attrs[a.key]} max={10} accent="ivory" />
                <span className="hl-mini-stat-row__val">{dossier.attrs[a.key]}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Right / Mobile Primary Interactive Column */}
        <section className="hl-dossier-form-col">
          <div className="hl-section-heading">
            <div>
              <div className="hl-eyebrow">STUDENT RECORD · 1991</div>
              <h2>{step === 1 ? '填写新生档案' : '初始培养分配'}</h2>
            </div>
            <div className="hl-points-badge" title="剩余可分配点数">
              <span className="hl-points-badge__num">{remaining}</span>
              <span className="hl-points-badge__label">剩余点数</span>
            </div>
          </div>

          {step === 1 ? (
            <div className="hl-form-stack">
              {/* Name Input */}
              <NotchedFrame className="hl-field-card">
                <label className="hl-field-label" htmlFor="student-name">姓名</label>
                <input
                  id="student-name"
                  type="text"
                  className="hl-text-input"
                  value={dossier.name}
                  maxLength={12}
                  placeholder="输入你的名字（例如：林雾）"
                  onChange={(e) => setDossier((prev) => ({ ...prev, name: e.target.value }))}
                />
              </NotchedFrame>

              {/* Segmented Hairline Toggles: Gender + Blood */}
              <div className="hl-two-col">
                <div className="hl-seg-group">
                  <div className="hl-field-label">性别</div>
                  <div className="hl-seg-row">
                    {GENDERS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        className={`hl-seg-btn ${dossier.gender === g ? 'hl-seg-btn--active' : ''}`}
                        onClick={() => {
                          deckAudio.playChime(500);
                          setDossier((prev) => ({ ...prev, gender: g }));
                        }}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="hl-seg-group">
                  <div className="hl-field-label">血统</div>
                  <div className="hl-seg-row">
                    {BLOODS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        className={`hl-seg-btn ${dossier.blood === b ? 'hl-seg-btn--active' : ''}`}
                        onClick={() => {
                          deckAudio.playChime(520);
                          setDossier((prev) => ({ ...prev, blood: b }));
                        }}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Origin + Conditional Canon Knowledge */}
              <div className="hl-two-col">
                <div className="hl-seg-group">
                  <div className="hl-field-label">出身</div>
                  <div className="hl-seg-row">
                    {ORIGINS.map((o) => (
                      <button
                        key={o}
                        type="button"
                        className={`hl-seg-btn ${dossier.origin === o ? 'hl-seg-btn--active' : ''}`}
                        onClick={() => {
                          deckAudio.playChime(540);
                          setDossier((prev) => ({
                            ...prev,
                            origin: o,
                            canonKnowledge: o === '原住民' ? '一无所知' : prev.canonKnowledge === '一无所知' ? '大致了解' : prev.canonKnowledge,
                          }));
                        }}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>

                {dossier.origin === '穿越者' && (
                  <div className="hl-seg-group">
                    <div className="hl-field-label">原著知识</div>
                    <div className="hl-seg-row">
                      {CANON_LEVELS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={`hl-seg-btn ${dossier.canonKnowledge === c ? 'hl-seg-btn--active' : ''}`}
                          onClick={() => {
                            deckAudio.playChime(560);
                            setDossier((prev) => ({ ...prev, canonKnowledge: c }));
                          }}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Stepped-Corner House Cards */}
              <div className="hl-seg-group">
                <div className="hl-field-label-row">
                  <span className="hl-field-label">意向学院</span>
                  <span className="hl-muted-note">由你决定</span>
                </div>
                <div className="hl-house-grid">
                  {HOUSE_CARDS.map((h) => {
                    const selected = dossier.houseId === h.id;
                    return (
                      <NotchedFrame
                        key={h.id}
                        as="button"
                        active={selected}
                        accentColor={h.accent}
                        className="hl-house-card"
                        onClick={() => {
                          deckAudio.playChime(600);
                          setDossier((prev) => ({ ...prev, houseId: h.id }));
                        }}
                      >
                        <div className="hl-house-card__inner">
                          <span className="hl-house-card__crest" style={{ background: h.bg, borderColor: h.accent }}>
                            {h.crest}
                          </span>
                          <div className="hl-house-card__text">
                            <strong>{h.name}</strong>
                            <span>{h.motto}</span>
                          </div>
                          {selected && <span className="hl-house-card__check" aria-label="已选择">✦</span>}
                        </div>
                      </NotchedFrame>
                    );
                  })}
                </div>
              </div>

              {/* Step 1 Footer Actions */}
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
            <div className="hl-form-stack">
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

              <NotchedFrame className="hl-stepper-panel">
                {cultTab === 'attrs' ? (
                  <div className="hl-stepper-list">
                    {ATTR_META.map((a) => {
                      const val = dossier.attrs[a.key];
                      return (
                        <div key={a.key} className="hl-stepper-row">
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
                    })}
                  </div>
                ) : (
                  <div className="hl-stepper-list">
                    {SKILL_META.map((s) => {
                      const lvl = dossier.skills[s.key];
                      return (
                        <div key={s.key} className="hl-stepper-row">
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
                )}
              </NotchedFrame>

              {/* Step 2 Footer Actions */}
              <div className="hl-dossier-actions hl-dossier-actions--row">
                <button type="button" className="hl-ghost-hairline" onClick={() => setStep(1)}>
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
