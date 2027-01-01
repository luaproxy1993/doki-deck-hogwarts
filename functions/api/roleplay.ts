interface Env {
  DEEPSEEK_API_KEY?: string;
}

interface LocationCanon {
  name: string;
  subtitle: string;
  npcName: string;
  npcTitle: string;
  setting: string;
  forbiddenRefs: string;
}

const LOCATION_CANON: Record<string, LocationCanon> = {
  great_hall: {
    name: '大礼堂',
    subtitle: '霍格沃茨城堡主群 · 暮色礼堂',
    npcName: '米勒娃·麦格',
    npcTitle: '霍格沃茨副校长 · 变形术教授',
    setting: '数百支悬浮蜡烛在施了魔法的星空穹顶下微微摇曳，四张长橡木学院餐桌与高耸哥特彩窗映出琥珀光影。',
    forbiddenRefs: '保持在霍格沃茨大礼堂内。',
  },
  astronomy_tower: {
    name: '天文塔',
    subtitle: '霍格沃茨最高塔楼 · 观星石廊',
    npcName: '奥罗拉·辛尼斯塔',
    npcTitle: '天文学教授',
    setting: '高悬于苏格兰高地夜风中的石砌观星露台，黄铜望远镜、羊皮纸星图与缓缓旋转的鎏金浑天仪俯瞰黑湖与群山。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  clock_tower: {
    name: '钟楼与石拱高架桥',
    subtitle: '城堡西翼 · 钟楼庭院',
    npcName: '阿格斯·费尔奇',
    npcTitle: '霍格沃茨管理员（与洛丽丝夫人）',
    setting: '暮色下的哥特石拱回廊与巨型古铜齿轮钟面，铁艺壁灯映照湿润石板地，洛丽丝夫人的黄眼睛在阴影里打量路过的学生。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  boathouse: {
    name: '黑湖船屋',
    subtitle: '黑湖岸畔 · 新生登陆码头',
    npcName: '鲁伯·海格',
    npcTitle: '钥匙保管员与猎场看守',
    setting: '紧贴峭壁水面的深木船屋，提灯在墨蓝湖面上拖出碎金倒影，系缆小木船随涟漪轻晃，湿冷湖风带着松针气息。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  greenhouses: {
    name: '草药学温室',
    subtitle: '城堡东翼 · 维多利亚玻璃穹顶',
    npcName: '波莫娜·斯普劳特',
    npcTitle: '草药学教授 · 赫奇帕奇院长',
    setting: '温热湿润的铸铁与玻璃拱顶温室，挂满黄铜提灯，木台上摆着沾满黑土的陶盆、微光草药、曼德拉草与缓缓舒展的魔鬼网幼苗。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  hagrid_hut: {
    name: '海格小屋',
    subtitle: '禁林边沿 · 南坡南瓜地',
    npcName: '鲁伯·海格',
    npcTitle: '猎场看守（身旁跟着大猎犬牙牙）',
    setting: '连体圆石屋与尖顶石板瓦，烟囱飘着柴火青烟，暖黄窗光映着院外干石墙与巨型橙色南瓜地，屋里飘出浓茶和岩皮饼的味道。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  quidditch_pitch: {
    name: '魁地奇球场',
    subtitle: '西南草场 · 学院竞技场',
    npcName: '奥利弗·伍德与霍琦夫人',
    npcTitle: '魁地奇队长 / 飞行课教练',
    setting: '十二座深木维多利亚看台环绕修剪整齐的绿茵草场，四学院暗金纹章长旗迎风猎猎，六枚金色圆环球门在暮光里闪着微光，球箱里游走球正不安地撞击木板。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  whomping_willow: {
    name: '打人柳',
    subtitle: '城堡南麓 · 独木空地',
    npcName: '高年级格兰芬多学长',
    npcTitle: '守在安全线外的巡逻学长（树影里潜伏着一只神秘大黑犬）',
    setting: '孤零零盘踞在斜坡空地上的扭曲古柳，粗壮嶙峋的树枝在暮风中带着危险节奏微微抽动，树根泥土里隐约露出被压弯的草痕。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  forbidden_forest: {
    name: '禁林边缘',
    subtitle: '东北部山脊 · 银雾古松林',
    npcName: '费伦泽',
    npcTitle: '禁林马人占星者',
    setting: '高耸幽暗的苏格兰冷杉与苔藓古橡树织成阴影拱门，清冷月光穿透漂浮的银色谷雾，林间隐约闪烁着淡蓝与金色的萤火微光。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  owlery: {
    name: '猫头鹰棚屋',
    subtitle: '西侧孤峰 · 残顶圆石塔',
    npcName: '送信白鸮与赫奇帕奇同学',
    npcTitle: '正在绑羊皮纸信筒的同级生',
    setting: '高悬于西侧悬崖的环形石塔，敞开的哥特拱窗直面暮色群山，数十只雪鸮与棕褐猫头鹰栖在橡木椽架上，暖黄提灯下飘着细小绒羽与火漆味。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景。',
  },
  hogsmeade: {
    name: '霍格莫德村',
    subtitle: '三把扫帚酒馆 · 巫师村落主街',
    npcName: '罗斯默塔女士',
    npcTitle: '三把扫帚酒馆老板娘',
    setting: '暮色下的全巫师石板小街，歪斜的都铎石木小屋覆着薄霜，三把扫帚酒馆温暖的橡木吧台后飘着热黄油啤酒与肉桂苹果酒的甜香，壁炉火光映红了窗格。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景！玩家此刻身在霍格莫德村，而不是霍格沃茨城堡里。',
  },
  diagon_alley: {
    name: '对角巷',
    subtitle: '伦敦魔法商业街 · 古灵阁 / 奥利凡德 / 丽痕书店 / 摩金夫人',
    npcName: '鲁伯·海格（向导）与各店铺店主',
    npcTitle: '对角巷群像 · 随前往的店铺切换回应人物',
    setting: '伦敦破釜酒吧后院砖墙之外的鹅卵石魔法长街：街尽头耸立雪白大理石的古灵阁巫师银行，两侧歪斜的都铎店铺挂满暖黄铁艺灯笼——奥利凡德魔杖店堆满细长魔杖盒，丽痕书店桃花心木高架上摆满烫金课本与悬浮羽毛笔，摩金夫人长袍专卖店里量身卷尺正悬在半空轻轻量体。',
    forbiddenRefs: '绝对不要出现麦格教授或大礼堂场景！玩家此刻身在伦敦对角巷，严禁所有店铺都由奥利凡德一人包办回应。',
  },
};

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const apiKey = context.env?.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ ok: false, error: 'DEEPSEEK_API_KEY is not configured on Cloudflare Pages.' }),
      { status: 503, headers: CORS_HEADERS }
    );
  }

  let body: {
    locationId?: string;
    action?: 'enter' | 'turn';
    playerInput?: string;
    dossier?: {
      name?: string;
      gender?: string;
      blood?: string;
      house?: string;
      origin?: string;
      canonKnowledge?: string;
    };
    stats?: { galleons?: number; courage?: number; wisdom?: number };
    storyStage?: number;
    calendarDate?: string;
    inventory?: { wand?: boolean; textbooks?: boolean; robes?: boolean };
    history?: { role: string; text: string }[];
  };

  try {
    body = await context.request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON request body' }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  const locationId = body.locationId || 'hogsmeade';
  const canon = LOCATION_CANON[locationId] || LOCATION_CANON.hogsmeade;
  const dossier = body.dossier || {};
  const stats = body.stats || { galleons: 15, courage: 5, wisdom: 5 };
  const recentHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const storyStage = typeof body.storyStage === 'number' ? body.storyStage : 3;
  const calendarDate = body.calendarDate || '1991-09-02';
  const inv = body.inventory || { wand: true, textbooks: true, robes: true };

  const diagonShoppingHint =
    locationId === 'diagon_alley'
      ? (() => {
          const missing: string[] = [];
          const missingKeys: string[] = [];
          if (!inv.wand) { missing.push('魔杖(wand，奥利凡德魔杖店)'); missingKeys.push('"wand"'); }
          if (!inv.textbooks) { missing.push('课本(textbooks，丽痕书店)'); missingKeys.push('"textbooks"'); }
          if (!inv.robes) { missing.push('法袍(robes，摩金夫人长袍专卖店)'); missingKeys.push('"robes"'); }
          if (missing.length === 0) {
            return '【对角巷采购进度】：玩家已买齐魔杖、课本与法袍三件开学必需品！请干脆利落地结束对角巷行程，由海格招呼玩家前往国王十字车站九又四分之三站台搭乘霍格沃茨特快，并在 stateDelta.readyToDepart 返回 true。禁止拖泥带水闲聊。';
          }
          return `【对角巷开学采购清单、推进节奏与群像切换铁律】：
当前尚未购置：${missing.join('、')}（剩余键：${missingKeys.join(', ')}）。
1. **严格推进、禁止原地兜圈讲废话**：
   - 回复必须干脆利落，严禁反复寒暄、严禁把一次买东西拆成多轮试探或追问「还要不要再看看别的」。
   - 只要玩家本回合提到去买/试/挑某件物品，**必须在这一回合内当场完成挑选、付款并交付给玩家**，立刻在 stateDelta.acquiredItems 数组中填入对应键（如 ["wand"]），并在 stateDelta.acquiredItem 中填入首项！
   - 如果玩家说「一次买齐」「把剩下的都买完」或同时提及多件物品，直接在一回合内用蒙太奇节奏办齐所有提及/剩余项，在 stateDelta.acquiredItems 中返回全部对应键（如 ["wand","textbooks","robes"]），若全部买齐同时设 stateDelta.readyToDepart = true！
   - 如果玩家表示想离开、直接去车站或去霍格沃茨，设 stateDelta.readyToDepart = true。
2. **群像切换铁律（npc.portraitId）**：
   - 初次踏入对角巷、主街漫步、路过古灵阁、一次性采买汇总或准备出发去车站 → 「鲁伯·海格」（钥匙保管员 · 对角巷向导），npc.portraitId = "hagrid"；
   - 前往奥利凡德魔杖店 / 买魔杖(wand) → 「盖瑞克·奥利凡德」（奥利凡德魔杖店店主），npc.portraitId = "ollivander"；
   - 前往丽痕书店 / 买课本(textbooks) → 「丽痕书店掌柜」（丽痕书店店主），npc.portraitId = "none"；
   - 前往摩金夫人长袍专卖店 / 买法袍(robes) → 「摩金夫人」（摩金夫人长袍专卖店店主），npc.portraitId = "none"；
   严禁在丽痕书店或摩金夫人店里让奥利凡德出面回应！
3. **choices 必须导向推进**：3 个选项里必须优先直接给出购买尚未购置物品的明确行动；如果本回合买完后三件已齐，第一选项务必是「采购完毕，随海格前往国王十字车站登车」。`;
        })()
      : '';

  const systemPrompt = [
    '你是 1991 年《哈利·波特》魔法世界旗舰文字扮演游戏的资深文学导演（SillyTavern 三轨剧场品质）。',
    `【当前绝对锁定地点】：${canon.name}（${canon.subtitle}）`,
    `【当前环境实景】：${canon.setting}`,
    `【当前在场核心 NPC】：${canon.npcName}（${canon.npcTitle}）`,
    `【硬性约束】：${canon.forbiddenRefs} 一切描写、道具、气味与人物反应必须严格贴合「${canon.name}」，绝不串戏。`,
    `【当前剧情时间线】：${calendarDate}（第 ${storyStage} 阶段）`,
    ...(diagonShoppingHint ? [diagonShoppingHint] : []),
    `【玩家档案】：姓名 ${dossier.name || '林雾'}，${dossier.gender || '女'}，${dossier.blood || '混血'}，意向学院 ${dossier.house || '拉文克劳'}，出身 ${dossier.origin || '原住民'}（原著了解：${dossier.canonKnowledge || '一无所知'}）。当前状态：${stats.galleons ?? 15} 加隆、勇气 ${stats.courage ?? 5}、智慧 ${stats.wisdom ?? 5}。`,
    '',
    '【三轨叙事铁律】：',
    '1. 必须输出严格 JSON 对象，包含字段：',
    '   - npc: { "name": string, "title": string, "mood": string (2-4字中文神态), "portraitId"?: "hagrid" | "ollivander" | "none" }',
    '   - tracks: 数组（3到5条），每条为 { "type": "SCENE" | "ACTION" | "SAY", "speaker"?: string, "text": string }',
    '     * SCENE：高电影感、有触感/光影/气味/声音细节的环境刻画（45-90字，绝不写空洞概括）。',
    '     * ACTION：NPC 的细微肢体动作、眼神停顿、摆弄道具的剧场微动作（25-60字）。',
    '     * SAY：极其自然、地道、像真人开口说话的中文口语对白（严禁播报场景、严禁舞台指示腔、严禁结尾机械发问「你想做什么？」）。',
    '   - choices: 长度为 3 的中文行动选项数组（每条 10-22 字，贴合当前地点与刚才发生的事，有探索欲和分支差异）。',
    '   - stateDelta: { "galleons": number (-7到+5, 通常0), "courage": number (-1到+2), "wisdom": number (-1到+2), "acquiredItem"?: "wand" | "textbooks" | "robes" | null, "acquiredItems"?: ("wand" | "textbooks" | "robes")[], "readyToDepart"?: boolean }',
    '2. 全程使用简体中文，文风克制、英伦魔幻、细节丰富。',
  ].join('\n');

  const historyText = recentHistory.length
    ? '【本场景近期记录】：\n' + recentHistory.map((h) => `- ${h.role}: ${h.text}`).join('\n')
    : '【本场景近期记录】：玩家刚刚抵达此地。';

  const userPrompt =
    body.action === 'enter'
      ? `${historyText}\n\n玩家刚刚踏入「${canon.name}」。请用三轨剧场格式（SCENE + ACTION + SAY）写出令人沉浸的初见开场，让 ${canon.npcName} 以符合身份的自然方式与玩家互动，并给出 3 个极具此地特色的后续行动选项。`
      : `${historyText}\n\n【玩家本次行动/话语】：${body.playerInput || '环顾四周'}\n请严格承接玩家刚才的话语或动作，在「${canon.name}」内推进三轨剧场（SCENE / ACTION / SAY），给出真实、有回响的结果与 3 个新的后续选项。`;

  try {
    const dsResp = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        temperature: 0.85,
        max_tokens: 900,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!dsResp.ok) {
      const errText = await dsResp.text().catch(() => '');
      return new Response(
        JSON.stringify({ ok: false, error: `DeepSeek upstream error (${dsResp.status}): ${errText.slice(0, 200)}` }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const dsJson = (await dsResp.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const rawContent = dsJson?.choices?.[0]?.message?.content || '';
    const parsed = JSON.parse(rawContent);

    const tracks = Array.isArray(parsed.tracks)
      ? parsed.tracks.filter((t: { type?: string; text?: string }) => t && t.text && ['SCENE', 'ACTION', 'SAY'].includes(String(t.type).toUpperCase()))
      : [];

    if (tracks.length === 0) {
      return new Response(
        JSON.stringify({ ok: false, error: 'DeepSeek returned empty tracks' }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        source: 'deepseek',
        locationId,
        npc: (() => {
          const resolvedName = parsed.npc?.name || (locationId === 'diagon_alley' ? '鲁伯·海格' : canon.npcName);
          const resolvedTitle = parsed.npc?.title || (locationId === 'diagon_alley' ? '钥匙保管员 · 对角巷向导' : canon.npcTitle);
          let portraitId: 'hagrid' | 'ollivander' | 'none' | undefined =
            parsed.npc?.portraitId === 'hagrid' ||
            parsed.npc?.portraitId === 'ollivander' ||
            parsed.npc?.portraitId === 'none'
              ? parsed.npc.portraitId
              : undefined;
          if (locationId === 'diagon_alley' && !portraitId) {
            if (/奥利凡德|ollivander/i.test(resolvedName)) portraitId = 'ollivander';
            else if (/海格|hagrid/i.test(resolvedName)) portraitId = 'hagrid';
            else portraitId = 'none';
          }
          return {
            name: resolvedName,
            title: resolvedTitle,
            mood: parsed.npc?.mood || '神色如常',
            ...(portraitId ? { portraitId } : {}),
          };
        })(),
        tracks: tracks.map((t: { type: string; speaker?: string; text: string }) => ({
          type: String(t.type).toUpperCase(),
          speaker: t.speaker,
          text: String(t.text),
        })),
        choices:
          Array.isArray(parsed.choices) && parsed.choices.length >= 2
            ? parsed.choices.slice(0, 3).map((c: unknown) => String(c))
            : ['仔细打量四周的细节', `向${canon.npcName}继续打听消息`, '准备动身去下一个地方'],
        stateDelta: (() => {
          const validKeys = new Set(['wand', 'textbooks', 'robes']);
          const rawList = Array.isArray(parsed.stateDelta?.acquiredItems)
            ? parsed.stateDelta.acquiredItems.filter((k: unknown): k is 'wand' | 'textbooks' | 'robes' => typeof k === 'string' && validKeys.has(k))
            : [];
          const single =
            typeof parsed.stateDelta?.acquiredItem === 'string' && validKeys.has(parsed.stateDelta.acquiredItem)
              ? (parsed.stateDelta.acquiredItem as 'wand' | 'textbooks' | 'robes')
              : null;
          if (single && !rawList.includes(single)) rawList.unshift(single);
          return {
            galleons: Number(parsed.stateDelta?.galleons) || 0,
            courage: Number(parsed.stateDelta?.courage) || 0,
            wisdom: Number(parsed.stateDelta?.wisdom) || 0,
            acquiredItem: rawList[0] || null,
            acquiredItems: rawList,
            readyToDepart: Boolean(parsed.stateDelta?.readyToDepart),
          };
        })(),
      }),
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Roleplay proxy error',
      }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
};
