import React, { useState } from 'react';
import { useLedger } from '../deck/ledger';
import { HOUSES, LOCATIONS, NPCS, NpcId } from '../data/hogwartsLore';
import { deckAudio } from '../deck/audio';

export const DormMapCard: React.FC = () => {
  const {
    ledger,
    setActiveCard,
    advancePeriod,
    modifyStats,
    markLetterRead,
    logEvent,
  } = useLedger();

  const [tab, setTab] = useState<'map' | 'dorm'>('map');
  const [petMood, setPetMood] = useState('猫头鹰正歪头梳理羽毛，等着你递一块饼干。');
  const house = HOUSES[ledger.player.houseId];

  const handleTeleportToNpc = (npcId: NpcId) => {
    const info = ledger.npcs[npcId];
    deckAudio.playChime(640);
    setActiveCard(info.cardId, info.cardId === 'narrative' ? info.locationId : undefined);
  };

  const handleStudyDesk = () => {
    if (ledger.galleons < 10) {
      setPetMood('加隆不够 10G，去决斗场或禁林机关盒挣点再来研习吧。');
      return;
    }
    deckAudio.playChime(580);
    modifyStats({ charms: 3, transfiguration: 2, potions: 2 }, -10, 6);
    logEvent('dorm', '在学院书桌花费 10 加隆购置参考抄本研习，魔咒/变形/魔药均获提升。');
    setPetMood('你借着壁炉火光整理完一摞羊皮纸，魔咒 +3 · 变形 +2 · 魔药 +2 · 学院分 +6！');
  };

  const handlePetCompanion = () => {
    deckAudio.playChime(700);
    modifyStats({ reputation: 1, herbology: 1 }, 0, 0);
    setPetMood('猫头鹰满足地蹭了蹭你的指尖，叼来一根干薄荷枝（声望 +1 · 草药 +1）。');
  };

  const handleRestFireplace = () => {
    deckAudio.playFanfare();
    advancePeriod(2, '在学院壁炉旁歇息，城堡时段推进，五位角色已前往新的地点，禁林草药与猫头鹰邮筒已刷新。');
    setPetMood('壁炉暖意让你精神焕发！活点地图上的脚步已重新流动，去看看新来信和大家的位置吧。');
  };

  return (
    <div className="card-screen">
      <div className="stage-bg">
        <img src={house.dormBg} alt={house.commonRoom} className="stage-bg__img" />
        <video key={house.dormLoop} src={house.dormLoop} poster={house.dormBg} className="stage-bg__video" autoPlay muted loop playsInline />
        <div className="stage-bg__vignette" />
      </div>

      <div className="card-content dorm-layout vellum-panel">
        <div className="panel-head">
          <div>
            <h2>{house.commonRoom} & 活点地图</h2>
            <span className="muted-gold">点击活点地图上的角色脚印即可直达</span>
          </div>
          <div className="tier-tabs">
            <button className={`loc-chip ${tab === 'map' ? 'loc-chip--active' : ''}`} onClick={() => setTab('map')}>
              🗺️ 活点地图
            </button>
            <button className={`loc-chip ${tab === 'dorm' ? 'loc-chip--active' : ''}`} onClick={() => setTab('dorm')}>
              🦉 宿舍与邮筒 ({ledger.owlLetters.filter((l) => !l.read).length})
            </button>
          </div>
        </div>

        {tab === 'map' ? (
          <div className="marauder-wrap">
            <div className="marauder-parchment">
              <div className="marauder-title">我庄严宣誓我没干好事 · THE MARAUDER&apos;S MAP</div>

              {/* Castle landmarks */}
              {Object.values(LOCATIONS).map((loc) => (
                <div
                  key={loc.id}
                  className="map-landmark"
                  style={{ left: `${loc.mapX}%`, top: `${loc.mapY}%` }}
                >
                  <span>{loc.shortName}</span>
                </div>
              ))}

              {/* Live NPC pins */}
              {(Object.keys(NPCS) as NpcId[]).map((npcId, idx) => {
                const npc = NPCS[npcId];
                const state = ledger.npcs[npcId];
                const loc = LOCATIONS[state.locationId];
                return (
                  <button
                    key={npcId}
                    className="map-npc-pin"
                    style={{
                      left: `${Math.min(78, Math.max(22, loc.mapX + (idx % 2 === 0 ? -4 : 4)))}%`,
                      top: `${Math.min(86, Math.max(16, loc.mapY + (idx % 2 === 0 ? 5 : -5)))}%`,
                    }}
                    onClick={() => handleTeleportToNpc(npcId)}
                    title={`点击直达 ${loc.name} 找 ${npc.name}`}
                  >
                    <img src={npc.bust} alt={npc.name} className="map-npc-pin__avatar" />
                    <div className="map-npc-pin__info">
                      <strong>👣 {npc.name}</strong>
                      <span>{loc.shortName}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="npc-roster">
              {(Object.keys(NPCS) as NpcId[]).map((npcId) => {
                const npc = NPCS[npcId];
                const state = ledger.npcs[npcId];
                const loc = LOCATIONS[state.locationId];
                return (
                  <div key={npcId} className="roster-row">
                    <div>
                      <strong>{npc.name}</strong> · <span className="mini-tag">{loc.shortName}</span>
                      <div className="muted" style={{ fontSize: '0.82rem' }}>{state.activity}（好感 {state.affection}）</div>
                    </div>
                    <button className="ghost-btn" onClick={() => handleTeleportToNpc(npcId)}>
                      直达 →
                    </button>
                  </div>
                );
              })}
              <button className="primary-btn" style={{ marginTop: 8 }} onClick={handleRestFireplace}>
                🔥 壁炉歇息 · 推进时段并刷新角色动向
              </button>
            </div>
          </div>
        ) : (
          <div className="dorm-grid">
            <div className="dorm-actions">
              <h3>宿舍互动设施</h3>
              <p className="npc-speech-banner">{petMood}</p>
              <button className="action-btn" onClick={handleRestFireplace}>
                <span>🔥 壁炉歇息（推进时段 · 刷新动向）</span>
                <span className="action-btn__tag">时间流转</span>
              </button>
              <button className="action-btn" onClick={handleStudyDesk}>
                <span>📖 书桌夜读研习（10G）</span>
                <span className="action-btn__tag">魔咒+3 · 变形+2 · 魔药+2</span>
              </button>
              <button className="action-btn" onClick={handlePetCompanion}>
                <span>🦉 抚摸宠物猫头鹰</span>
                <span className="action-btn__tag">声望+1 · 草药+1</span>
              </button>
            </div>

            <div className="owl-post">
              <h3>猫头鹰邮筒（跨卡动态回信）</h3>
              <div className="letter-list">
                {ledger.owlLetters.map((l) => (
                  <div
                    key={l.id}
                    className={`letter-card ${l.read ? '' : 'letter-card--unread'}`}
                    onClick={() => markLetterRead(l.id)}
                  >
                    <div className="letter-card__top">
                      <strong>✉️ {l.subject}</strong>
                      <span className="mini-tag">{l.senderName} · 第{l.day}日</span>
                    </div>
                    <p>{l.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
