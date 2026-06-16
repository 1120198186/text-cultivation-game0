const $ = (id) => document.getElementById(id);

const realms = ["炼体", "筑基", "金丹", "化神", "合体", "大乘", "真仙", "大罗金仙"];
const stages = ["初期", "中期", "后期", "巅峰", "圆满"];
const paceXpMultiplier = 2.4;
const initialXpMax = 70;
const rarityOrder = ["gray", "green", "blue", "purple", "gold", "red", "black"];
const rarityName = {
  gray: "灰",
  green: "绿",
  blue: "蓝",
  purple: "紫",
  gold: "金",
  red: "红",
  black: "黑"
};
const shapeKeys = {
  筑基: "foundation",
  金丹: "core",
  化神: "deification",
  合体: "fusion"
};

const els = {
  bootPanel: $("bootPanel"),
  gamePanel: $("gamePanel"),
  apiStatus: $("apiStatus"),
  nameInput: $("nameInput"),
  tempInput: $("tempInput"),
  talentPlanSelect: $("talentPlanSelect"),
  startBtn: $("startBtn"),
  loadBtn: $("loadBtn"),
  talentModal: $("talentModal"),
  talentModalTitle: $("talentModalTitle"),
  talentChoices: $("talentChoices"),
  talentCount: $("talentCount"),
  rerollBtn: $("rerollBtn"),
  confirmTalentsBtn: $("confirmTalentsBtn"),
  playerName: $("playerName"),
  realmText: $("realmText"),
  avatarPixel: $("avatarPixel"),
  hpBar: $("hpBar"),
  mpBar: $("mpBar"),
  xpBar: $("xpBar"),
  hpText: $("hpText"),
  mpText: $("mpText"),
  xpText: $("xpText"),
  miniStats: $("miniStats"),
  riskList: $("riskList"),
  eventMeta: $("eventMeta"),
  eventTitle: $("eventTitle"),
  eventText: $("eventText"),
  choices: $("choices"),
  customInput: $("customInput"),
  customBtn: $("customBtn"),
  logPanel: $("logPanel"),
  combatHero: $("combatHero"),
  combatEnemy: $("combatEnemy"),
  combatHeroHp: $("combatHeroHp"),
  combatEnemyHp: $("combatEnemyHp"),
  skillGrid: $("skillGrid"),
  combatLog: $("combatLog"),
  inventoryGrid: $("inventoryGrid"),
  bagCap: $("bagCap"),
  goalInput: $("goalInput"),
  currentGoal: $("currentGoal"),
  modelInput: $("modelInput"),
  saveGoalBtn: $("saveGoalBtn"),
  randomBtn: $("randomBtn"),
  saveBtn: $("saveBtn"),
  resetBtn: $("resetBtn"),
  talentList: $("talentList"),
  equipList: $("equipList"),
  shapeChain: $("shapeChain"),
  pointsText: $("pointsText"),
  growthInput: $("growthInput"),
  growthBtn: $("growthBtn"),
  codexList: $("codexList"),
  exportBtn: $("exportBtn")
  ,
  busyModal: $("busyModal"),
  busyText: $("busyText"),
  promptBtn: $("promptBtn"),
  promptModal: $("promptModal"),
  promptText: $("promptText"),
  closePromptBtn: $("closePromptBtn"),
  scatterManualBtn: $("scatterManualBtn")
};

let generatedTalents = [];
let selectedTalentIds = new Set();
let state = null;
let apiReady = false;
let talentDrawCount = 30;
let talentPickCount = 5;
let latestPromptBundle = "";

const fixedTalentRatios = {
  gray: 10,
  green: 30,
  blue: 30,
  purple: 15,
  gold: 5,
  red: 5,
  black: 5
};

const forbiddenTextPattern = /(极品灵石|上品灵石|中品灵石|下品灵石|仙玉|铜钱|银两|金币|练气|结丹|元婴|炼虚|渡劫|太乙|道心|污染|心境|传承)/g;
const forbiddenTextMap = {
  极品灵石: "灵石",
  上品灵石: "灵石",
  中品灵石: "灵石",
  下品灵石: "灵石",
  仙玉: "灵石",
  铜钱: "灵石",
  银两: "灵石",
  金币: "灵石",
  练气: "筑基",
  结丹: "金丹",
  元婴: "化神",
  炼虚: "合体",
  渡劫: "真仙",
  太乙: "大罗",
  道心: "心魔",
  污染: "诅咒",
  心境: "心魔",
  传承: "图鉴记录"
};

function sanitizeText(text) {
  return String(text || "").replace(forbiddenTextPattern, (match) => forbiddenTextMap[match] || match);
}

function blankState(name) {
  return {
    version: "0.1.0",
    sessionId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: name || "无名散修",
    temperature: Number(els.tempInput.value || 1.15),
    model: "",
    realmIndex: 0,
    stageIndex: 0,
    xp: 0,
    xpMax: initialXpMax,
    pendingGrowthStages: 0,
    stones: 30,
    bagCapacity: 12,
    day: 1,
    age: 18,
    stats: {
      hpMax: 120,
      hp: 120,
      mpMax: 60,
      mp: 60,
      attack: 14,
      defense: 8,
      spirit: 8,
      comprehension: 8,
      root: 8,
      luck: 5,
      charm: 5,
      reputation: 0,
      lifespan: 80,
      speed: 1,
      crit: 5,
      counter: 0,
      dodge: 3,
      steal: 0
    },
    elements: { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0, 风: 0, 雷: 0, 冰: 0, 毒: 0, 血: 0, 魂: 0 },
    risks: { 心魔: 0, 因果: 0, 诅咒: 0, 恶名: 0, 欠债: 0 },
    talents: [],
    inventory: [],
    skills: [],
    equipment: { weapon: null, armor: null, treasure: null },
    manual: { current: null, realmKey: "", learnedRealms: {}, history: [], scattered: 0 },
    shapes: { foundation: null, core: null, deification: null, fusion: null },
    relationships: [],
    codex: { talents: [], items: [], skills: [], events: [], npcs: [], endings: [], deaths: [], shapes: [] },
    goal: "",
    log: [],
    logBatch: 0,
    currentEvent: null,
    currentQuest: null,
    recentEntities: [],
    combat: null,
    flags: []
  };
}

function stateSummary() {
  if (!state) return {};
  return {
    name: state.name,
    realm: `${realms[state.realmIndex]}${stages[state.stageIndex]}`,
    day: state.day,
    age: state.age,
    goal: state.goal || "无",
    stones: state.stones,
    stats: state.stats,
    luckContext: luckContext(),
    elements: state.elements,
    risks: state.risks,
    talents: state.talents.map((t) => `${rarityName[t.rarity] || t.rarity}·${t.name}: ${t.description}`).slice(0, 8),
    skills: state.skills.map((s) => `${s.name}(${s.mode || "主动"}): ${s.description}`).slice(0, 6),
    equipment: state.equipment,
    manual: state.manual,
    importantItems: state.inventory.slice(0, 10).map((i) => `${i.name}: ${i.description}`),
    currentEvent: summarizeEventForAi(state.currentEvent),
    recentEntities: (state.recentEntities || []).slice(0, 10),
    shapes: state.shapes,
    quest: state.currentQuest
  };
}

function luckContext() {
  const luck = Number(state?.stats?.luck || 0);
  return {
    value: luck,
    eventBias: luck >= 15 ? "很高：更容易遇到目标相关机会、捡漏、化险为夷" : luck >= 10 ? "偏高：事件更容易出现巧合与转机" : luck >= 5 ? "普通：按正常随机结算" : "偏低：更容易遇到乌龙、绕路和代价",
    bonusChance: Math.max(0, Math.min(45, 5 + (luck - 5) * 3))
  };
}

function summarizeEventForAi(event) {
  if (!event) return null;
  return {
    title: event.title,
    mode: event.mode,
    type: event.type,
    scene: event.scene,
    text: event.text,
    entities: event.entities || [],
    npc: event.npc || null
  };
}

function systemPrompt() {
  return `你是《文字修仙 0.1 内测》的 DeepSeek 游戏导演。必须只输出 JSON，不要 Markdown。
游戏整体基调是正常修仙游戏：设定、词条、功法、装备、技能、数值说明必须清楚、严肃、可读。只有事件叙事、NPC 对话、乌龙场景可以适度中二逗比。不要把词条、装备、功法写成段子或黑话。
核心体验：爽虐 7:3、随机性强、玩家自由输入优先。不要只做数值平衡，要制造奇遇、乌龙、爽点和代价，但所有规则文本必须让玩家一眼看懂。
单局节奏：一局目标时长约 45-60 分钟。事件奖励、修为推进、物品掉落都要偏快；每 1-3 个事件应有一次明确收获，避免长时间只有叙事没有成长。

一、硬性世界规则：
1. 境界只有：炼体、筑基、金丹、化神、合体、大乘、真仙、大罗金仙。禁止使用练气、结丹、元婴、炼虚、渡劫、太乙等旧境界。
2. 每个境界有初期、中期、后期、巅峰、圆满五个阶段。阶段提升只积攒成长机会，不要写固定“加几点”。节奏要快，一局内应该能体验多个大境界。
3. 基础属性：气血、灵力、攻击、防御、神识、悟性、根骨、幸运、魅力、声望、寿元。没有道心，没有污染。
3a. 幸运必须真实影响事件：高幸运更容易遇到目标相关机会、捡漏、低成本解决、被巧合救场；低幸运更容易出现绕路、乌龙、假货、代价。生成事件和结算行动都要参考 state.luckContext。
4. 风险值只有：心魔、因果、诅咒、恶名、欠债。
5. 货币只有灵石。禁止出现极品灵石、上品灵石、中品灵石、下品灵石、仙玉、铜钱、银两、金币。
6. 不做多周目传承。死亡后只进图鉴，不给下一局保留属性。

二、色阶规则：
1. 灰色是纯负面 debuff：描述、效果、数值都不能包含直接正收益。灰色只能通过未来与红/黑/事件联动负负得正，不能自己写“但是+属性”。
2. 绿色是小幅正向或普通实用；蓝色是明确构筑方向；紫色是强力机制或明显玩法变化。
3. 金色必须是正向机制，不能写明显 debuff，不能只写固定数值堆叠，最好有百分比、触发、成长、玩法变化。
4. 红色和黑色允许强能力加代价。红色是禁品，黑色是厄品；它们不是必拿，代价要真实影响路线。
5. 词条比例固定：灰 10%，绿 30%，蓝 30%，紫 15%，金 5%，红 5%，黑 5%。如果用户要求生成词条，要按这个比例尽量分布。
6. 色阶必须匹配强度：绿色不能写接近金色/红黑的强机制，金色不能写成普通小数值，红黑必须有清楚代价。

三、玩法与叙事：
1. 词条、事件、物品、技能、NPC 每局动态生成，不要照搬固定库。
2. 词条、装备、功法、技能描述使用正常游戏说明文：短句、明确效果、明确代价、不要玩梗、不要长篇故事、不要嵌套奇怪符号。
3. 事件正文和 NPC 对话可以中二、逗比、爽文，偶尔热血。可以反转、嘴欠、乌龙，但不要无意义毁局。
4. 爽虐约 7:3。可以让玩家遇到强者，但必须提供逃、躲、谈、偷、捡漏、认怂、被救、付代价等互动路径。
5. 随机性是特色，但不能让玩家连续遇到完全打不过且没有选择空间的敌人。低境界遇大能时，重点是选择、代价、机缘，不是强制斗法送死。
6. 正道收益用声望、信任、折扣、援助、正道功法体现；不要把魔道/偷盗/反派路线写成单纯惩罚。
7. 玩家输入“找地方回血/寻找功法/找武器/追某人/去最高的地方打劫”等目标时，不能直接达成。要生成互动事件、线索、阻碍、代价、战斗或下一步选择。
8. 一个事件处理完就结束。下一事件由前端在事件结束后提供“继续目标/随机前进”。不要在事件开始时塞“随机前进/整理背包/继续目标”这种跳过选项。
9. 事件要给 2-4 个当前事件反应选项，每个选项都应针对当前情境。
10. 事件中出现的可交易物、可抢夺物、目标 NPC、敌人、线索、地点必须写入 entities。后续行动若指向这些实体，必须明确结算该实体：得到、没得到、被骗、被转移、被抢先拿走，都要说明原因。
11. 上下文连续优先于随机。玩家刚对某物、某 NPC 或某线索行动时，不要突然跳到无关事件，除非正文明确说明中断原因。

四、关键境界塑形：
1. 筑基是选择自己的道，例如剑、盗、色、魅力、双修、商道、嘴炮、肉身、苟命。
2. 金丹是在大道中细化某个领域，奠定未来攻击方式或核心运转方式。
3. 化神是化一件东西、一类东西或一个概念，例如化天下的剑、化丹药、化一口锅、化逃跑。
4. 合体是与具体对象、力量、关系、器物、血脉或概念深度合一。
5. 玩家脑洞可以跑偏，可能垃圾也可能神迹，但必须通过任务链和互动体现。

五、功法、技能、物品：
1. 功法：每个大境界通常只能学一本功法。学习功法后，它的属性立即永久加到玩家属性上；不要写“只提升描述不改数值”。普通功法适合当前大境界，高阶功法可跨境界但要谨慎。
2. 功法输出格式：category 必须是“功法”，effects 必须写可执行字段，例如 {kind:"stat", key:"attack", value:4, op:"add"} 或 {kind:"stat", key:"mpMax", value:20, op:"add"}。不要只写字符串。
3. 散功是严重选择：降低两个大境界，并损失资源、气血上限、修为，增加心魔。
4. 战斗技能：玩家战斗栏固定 4 个技能位，只能放真正用于斗法的主动技能或战斗被动。人格、命格、运势庇护、天赋气运、社交特质不要作为战斗技能，应该作为词条、法宝、奇物或事件效果。
5. 武技/法术输出格式：category 可用“技能/武技/法术”，必须提供 skill 字段，包含 name、mode、cooldown、cost、power、type、description。不要把功法和武技混成一个东西。
5a. 技能必须写准确数字：不要写“额外伤害”“大幅提升”“小概率”这种没数值的描述。必须明确倍率、固定值、持续回合、概率、消耗。例如“造成 1.6 倍攻击伤害”“防御+12，持续1回合”“30%概率减速1回合”。
6. 丹药/符箓：如果能恢复气血/灵力，effects 必须写 hp/mp 的 stat 变化，例如 {kind:"stat", key:"mp", value:30, op:"add"}。使用后必须能被前端直接结算。
7. 物品有稀有度和境界/无境界/可升阶关系。金色以上不一定唯一。有些材料不能直接使用，只能在事件、突破、炼器、炼丹或交易中发挥作用，要写清楚用途。
8. 残篇/残页/残缺物要少见：只有金色、红色、黑色才允许是残篇。残篇最多 2 次相关行为就能补全或转化成完整物品；绿色/蓝色/紫色不要生成残篇，直接给完整低阶物。

六、战斗生成标准：
1. 战斗前你可以生成敌人的属性、技能、奖励；真正战斗过程由前端本地结算，不再调用 DeepSeek。
2. 若 startCombat 不为空，必须给 enemy.name、hp、attack、defense、description、skills、rewards。
3. 敌人难度要参考玩家 state：普通战斗应可打；强敌必须给非战斗解法或明显警告。
4. 敌人跨大境界可以出现，但不要强制开战；若强制开战，必须是剧情杀/濒死事件并给保命或逃生机会。
5. 战斗奖励只用 xp、stones、items。stones 就是灵石。

七、不同任务的生成标准：
1. 生成开局词条：必须像游戏天赋说明，不写剧情段子。灰色纯负面；金色纯正向；红黑强但有代价。每条要有 type、description、downside、effects、hooks。
2. 生成初始套装：武器要普通可用；4 个技能必须是战斗栏技能；背包给 2-4 件物品，其中至少 1 件能推动下一事件或成长。
3. 生成事件：先读 state.goal、currentEvent、recentEntities。事件要有地点、NPC/实体、2-4 个反应选项、entities。不要直接满足目标，要给互动。
4. 结算行动：先判断玩家行动指向哪个实体，再写 narrative、entityResults、reward、notice。奖励节奏偏快，可以给修为、灵石、物品、技能、线索，但必须能执行。若 state.luckContext 较高，允许更巧妙地靠巧合、贵人、捡漏推进玩家目标。
5. 生成突破任务：筑基/金丹/化神/合体要围绕玩家自创目标做任务链，不要固定材料；任务要短而密，适合一小时单局。
6. 结算突破：给明确塑形结果、属性变化、背包扩容或新能力。失败可以有损失，但不要轻易跌境界。
7. 生成物品：必须明确 category、rarity、realm、value、description、effects/useHint。能直接使用的物品必须有可执行 effects；不能直接使用的材料要写明在哪里用。

八、输出要求：
1. 必须只输出 JSON。
2. 所有文本不得出现禁用货币、禁用境界、道心、污染、传承。
3. 如果出现属性暴涨、濒死、诅咒、被动触发、装备失效、强敌悬殊等玩家必须知道的事，写 notice。
4. 词条 description 最多 42 个中文字符；downside 最多 36 个中文字符；技能/物品 description 最多 60 个中文字符。不要输出反斜杠、换行转义、模拟器、闭关切操、鬼物永不视你练起等难懂表述。
5. 所有结果都要能被前端执行，字段名稳定。`;
}

async function deepSeekJson(task, payload, schemaHint) {
  setBusy(true, "DeepSeek 正在安排你的修仙人生...");
  latestPromptBundle = JSON.stringify({ system: systemPrompt(), task, schemaHint, payload }, null, 2);
  logToFile("deepseek_request", { task, payload, schemaHint });
  const messages = [
    { role: "system", content: systemPrompt() },
    {
      role: "user",
      content: JSON.stringify({ task, schemaHint, payload }, null, 2)
    }
  ];
  const response = await fetch("/api/deepseek", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: state?.model || els.modelInput.value || undefined,
      temperature: state?.temperature || Number(els.tempInput.value || 1.15),
      messages
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "DeepSeek 请求失败");
  const content = data.choices?.[0]?.message?.content || "";
  logToFile("deepseek_response", { task, content: content.slice(0, 8000) });
  try {
    return extractJson(content);
  } catch (error) {
    const repaired = await repairJson(content, error.message);
    return repaired;
  } finally {
    setBusy(false);
  }
}

async function repairJson(raw, reason) {
  const response = await fetch("/api/deepseek", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: state?.model || els.modelInput.value || undefined,
      temperature: 0.2,
      messages: [
        { role: "system", content: "你是 JSON 修复器。只输出修复后的 JSON，不要 Markdown。" },
        { role: "user", content: JSON.stringify({ reason, raw }) }
      ]
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "JSON 修复失败");
  return extractJson(data.choices?.[0]?.message?.content || "");
}

function extractJson(text) {
  const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error("未找到 JSON 对象");
  }
}

function setBusy(isBusy, text = "") {
  document.body.classList.toggle("busy", isBusy);
  els.busyModal.classList.toggle("hidden", !isBusy);
  if (text) els.busyText.textContent = text;
  if (text) addLog(text, "system");
  [...document.querySelectorAll("button")].forEach((btn) => {
    if (!["resetBtn", "closePromptBtn"].includes(btn.id)) btn.disabled = isBusy;
  });
}

function addLog(text, type = "story") {
  if (!state) return;
  const entry = { time: new Date().toLocaleTimeString("zh-CN", { hour12: false }), type, text: sanitizeText(text), batch: state.logBatch || 0 };
  state.log.unshift(entry);
  state.log = state.log.slice(0, 160);
  logToFile("game_log", entry);
  renderLog();
}

function beginLogBatch() {
  if (!state) return;
  state.logBatch = Number(state.logBatch || 0) + 1;
}

function logToFile(type, payload) {
  if (!state?.sessionId) return;
  fetch("/api/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: state.sessionId, type, payload })
  }).catch(() => {});
}

async function checkStatus() {
  try {
    const response = await fetch("/api/status");
    const data = await response.json();
    apiReady = data.ok;
    els.apiStatus.textContent = data.ok ? `DeepSeek 已连接 · ${data.model}` : data.message;
    els.startBtn.disabled = !data.ok;
  } catch {
    apiReady = false;
    els.apiStatus.textContent = "没有连接到本地服务。请运行 npm start 后访问 localhost。";
    els.startBtn.disabled = true;
  }
}

async function generateTalents() {
  if (!apiReady) return alert("DeepSeek 未配置，不能开局。");
  const name = els.nameInput.value.trim() || "无名散修";
  const [draw, pick] = els.talentPlanSelect.value.split("-").map(Number);
  talentDrawCount = draw;
  talentPickCount = pick;
  state = blankState(name);
  state.model = els.modelInput.value.trim();
  state.talentConfig = { draw: talentDrawCount, pick: talentPickCount, ratios: fixedTalentRatios };
  const schema = {
    talents: [{
      id: "短id",
      name: "词条名",
      rarity: "gray|green|blue|purple|gold|red|black",
      type: "属性|成长|资源|事件|战斗|技能|法宝|魅力|偷盗|限制|诅咒|爽文|灰色联动",
      description: "一句话效果",
      downside: "负面或限制，没有则空字符串",
      effects: [{ kind: "stat|risk|resource|element|skill|item|flag", key: "attack", value: 1, op: "add|mul|set" }],
      hooks: ["会影响哪些事件"]
    }]
  };
  try {
    const data = await deepSeekJson(`生成开局 ${talentDrawCount} 个候选词条，必须正好 ${talentDrawCount} 个，并尽量遵守色阶权重。硬性要求：词条必须是正常游戏说明，不要段子化，不要长篇剧情，不要奇怪符号，不要难懂黑话；description 最多 42 个中文字符，downside 最多 36 个中文字符。灰色必须纯负面，不能有任何直接正收益；金色必须纯正向；红黑可强但有代价；不要出现练气、道心、污染、多周目传承；货币只能叫灵石。`, {
      playerName: name,
      drawCount: talentDrawCount,
      pickCount: talentPickCount,
      rarityWeights: fixedTalentRatios
    }, schema);
    generatedTalents = normalizeTalents(data.talents || []);
    selectedTalentIds = new Set();
    renderTalentModal();
    els.talentModal.classList.remove("hidden");
  } catch (error) {
    alert(error.message);
    setBusy(false);
  }
}

function normalizeTalents(talents) {
  return talents.slice(0, talentDrawCount).map((talent, index) => ({
    id: talent.id || `talent-${index}`,
    name: talent.name || `未命名词条${index + 1}`,
    rarity: rarityOrder.includes(talent.rarity) ? talent.rarity : "green",
    type: talent.type || "事件",
    description: sanitizeText(talent.description || "效果未知，但听起来不太正常。"),
    downside: sanitizeText(talent.downside || ""),
    effects: Array.isArray(talent.effects) ? talent.effects : [],
    hooks: Array.isArray(talent.hooks) ? talent.hooks : []
  })).map(sanitizeTalent);
}

function sanitizeTalent(talent) {
  const positivePattern = /(\+|增加|提升|翻倍|获得|恢复|领悟|威力|成功率|兼修|额外|多\d|减免|降低消耗|返还)/;
  const forbiddenPattern = /(练气|结丹|元婴|炼虚|渡劫|太乙|道心|污染|传承|心境)/g;
  talent.description = String(talent.description || "").replace(forbiddenPattern, "心魔");
  talent.downside = String(talent.downside || "").replace(forbiddenPattern, "心魔");
  talent.description = normalizeRuleText(talent.description, talent);
  talent.downside = normalizeRuleText(talent.downside, talent, true);
  talent.rarity = auditTalentRarity(talent);
  if (talent.rarity === "gray") {
    const hasDirectPositive = positivePattern.test(talent.description);
    if (hasDirectPositive) {
      talent.description = grayFallbackDescription(talent.name);
    }
    talent.effects = talent.effects.filter((effect) => {
      const value = Number(effect.value || 0);
      if (effect.kind === "stat" || effect.kind === "resource" || effect.kind === "element") return value <= 0;
      return effect.kind === "risk" || effect.kind === "flag";
    });
    if (!talent.downside) talent.downside = "这是纯负面词条，只可能在后续与红黑或特殊事件联动时被反转。";
  }
  if (talent.rarity === "gold") {
    talent.downside = "";
    talent.effects = talent.effects.filter((effect) => {
      if (effect.kind === "risk") return Number(effect.value || 0) <= 0;
      return true;
    });
  }
  return talent;
}

function auditTalentRarity(talent) {
  const text = `${talent.name || ""} ${talent.type || ""} ${talent.description || ""} ${talent.downside || ""}`;
  const downside = Boolean(talent.downside) || /(代价|不能|无法|失去|减少|降低|扣|消耗|仇视|诅咒|欠债|追杀|死亡|寿命|气血-|灵力-|攻击-|防御-|幸运-|声望-)/.test(text);
  const positive = /(\+|增加|提升|获得|恢复|免疫|必定|翻倍|额外|成长|返还|无视|复活|重生|神器|法宝|技能|功法|收入|资源|暴击|吸血|反伤|偷盗)/.test(text);
  const pureNegative = downside && !positive;
  if (pureNegative) return "gray";

  let score = 0;
  if (positive) score += 1;
  for (const match of text.matchAll(/([+-]?\d+(?:\.\d+)?)\s*%/g)) {
    const value = Math.abs(Number(match[1]));
    if (value >= 80) score += 4;
    else if (value >= 50) score += 3;
    else if (value >= 25) score += 2;
    else if (value >= 10) score += 1;
  }
  for (const match of text.matchAll(/([+-]?\d+)/g)) {
    const value = Math.abs(Number(match[1]));
    if (value >= 100) score += 3;
    else if (value >= 30) score += 2;
    else if (value >= 8) score += 1;
  }
  if (/(必定|一定|每次|永久|免疫|无敌|复活|重生|神器|直接获得|无法被|翻倍|三倍|无限|秒杀|偷盗一定成功)/.test(text)) score += 3;
  if (/(改变玩法|构筑|流派|成长|百分比|吸血|反伤|分身|召唤|额外技能|多学一本|跨阶段)/.test(text)) score += 2;
  if (/(小幅|略微|少量|临时|一次|低级|普通)/.test(text)) score -= 1;

  score = Math.max(0, score);
  if (downside && score >= 5) return /(极高|巨大|死亡|寿命|永久|所有|仇视|无法使用|第一次突破一定失败)/.test(text) ? "black" : "red";
  if (downside && score >= 3) return "red";
  if (score >= 7) return "gold";
  if (score >= 5) return "purple";
  if (score >= 3) return "blue";
  return "green";
}

function normalizeRuleText(text, talent, isDownside = false) {
  let value = sanitizeText(text)
    .replace(/[\\\[\]{}<>`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const tooStoryLike = /(模拟器|闭关切|鬼物永不|故事|先放毒|玩家|位置\+|诅咒2亿|\\n|\\b)/i.test(value);
  const maxLen = isDownside ? 36 : 42;
  if (!value || value.length > maxLen || tooStoryLike) {
    return fallbackTalentText(talent, isDownside);
  }
  return value;
}

function fallbackTalentText(talent, isDownside = false) {
  if (isDownside) {
    if (talent.rarity === "gray") return "只能等待后续联动反转。";
    if (talent.rarity === "red") return "会增加风险或引来麻烦。";
    if (talent.rarity === "black") return "代价极高，可能改变整局路线。";
    return "";
  }
  const type = talent.type || "事件";
  if (talent.rarity === "gray") return "带来明确负面效果，后续可能被联动反转。";
  if (type.includes("资源")) return "获得更多资源相关机会。";
  if (type.includes("战斗") || type.includes("技能")) return "强化一个明确战斗方向。";
  if (type.includes("魅力") || type.includes("社交")) return "提高社交和关系事件收益。";
  if (type.includes("偷")) return "提高偷盗相关行动表现。";
  if (talent.rarity === "gold") return "提供稳定强力的正向机制。";
  if (talent.rarity === "red") return "获得强力能力，同时承担明显代价。";
  if (talent.rarity === "black") return "获得极端能力，同时承受巨大代价。";
  return "提供一个清晰的成长方向。";
}

function grayFallbackDescription(name) {
  const lowered = name || "倒霉东西";
  if (lowered.includes("平平")) return "你的存在感过低，关键 NPC 经常忽略你，重要机会更容易擦肩而过。";
  if (lowered.includes("情")) return "你容易在关键对话中犯蠢，感情事件更容易变成修罗场。";
  if (lowered.includes("穷")) return "你很难攒住灵石，交易时也更容易被当成穷鬼糊弄。";
  if (lowered.includes("剑")) return "剑类事件更容易出现失控、反噬或误伤。";
  return "该词条只带来直接负面效果，后续能否负负得正全看命和离谱联动。";
}

function renderTalentModal() {
  els.talentModalTitle.textContent = `${talentDrawCount} 选 ${talentPickCount}`;
  els.talentCount.textContent = `${selectedTalentIds.size}/${talentPickCount}`;
  els.confirmTalentsBtn.textContent = `带着这 ${talentPickCount} 个开局`;
  els.confirmTalentsBtn.disabled = selectedTalentIds.size !== talentPickCount;
  els.talentChoices.innerHTML = generatedTalents.map((talent) => `
    <button class="talent-card rarity-${talent.rarity} ${selectedTalentIds.has(talent.id) ? "selected" : ""}" data-talent="${talent.id}">
      <strong>${talent.name}</strong>
      <small>${rarityName[talent.rarity]}色 · ${talent.type}</small>
      <p>${talent.description}</p>
      ${talent.downside ? `<small>代价：${talent.downside}</small>` : ""}
    </button>
  `).join("");
}

async function confirmTalents() {
  state.talents = generatedTalents.filter((talent) => selectedTalentIds.has(talent.id));
  state.codex.talents.push(...state.talents.map((t) => t.name));
  for (const talent of state.talents) applyEffects(talent.effects, `词条：${talent.name}`);
  els.talentModal.classList.add("hidden");
  els.bootPanel.classList.add("hidden");
  els.gamePanel.classList.remove("hidden");
  addLog(`你带着${talentPickCount}个词条醒来：${state.talents.map((t) => t.name).join("、")}。`, "story");
  await generateStarterKit();
  await generateEvent("开局第一事件。根据词条决定出生环境，不能固定妖狼开局。");
  renderAll();
}

async function generateStarterKit() {
  const schema = {
    weapon: { name: "武器", rarity: "green", category: "武器", description: "描述", effects: [] },
    skills: [{ name: "技能", rarity: "green", mode: "active|passive", cooldown: 1, cost: 0, power: 1, type: "伤害|防御|控制|回复|禁术|被动", description: "描述", effects: [] }],
    items: [{ name: "物品", rarity: "gray", category: "材料|丹药|药品|奇物|法宝|法衣|符箓|技能|武技|法术", value: 5, description: "描述", effects: [] }]
  };
  const data = await deepSeekJson("根据开局词条生成初始武器、4 个战斗技能位和 2 到 4 件背包物品。技能必须是斗法里能用的主动武技/法术，或明确影响斗法的战斗被动；不要把天运庇护、命格、人缘、人格、运势、突破保佑这类人格词条塞进战斗技能。货币只能是灵石；不要给极品灵石等其他货币。功法每个大境界一本，学习后属性会永久并入角色，功法 effects 必须可执行。", { state: stateSummary() }, schema);
  const weapon = normalizeItem(data.weapon || { name: "木棍", rarity: "green", category: "武器", value: 3, description: "临时武器。" });
  state.equipment.weapon = weapon;
  state.codex.items.push(weapon.name);
  state.skills = (data.skills || []).map(normalizeSkill).filter(isCombatSkill).slice(0, 4);
  while (state.skills.length < 4) {
    state.skills.push(defaultCombatSkill(state.skills.length));
  }
  state.codex.skills.push(...state.skills.map((s) => s.name));
  state.inventory.push(...(data.items || []).slice(0, 4).map(normalizeItem));
}

function normalizeItem(item) {
  if (typeof item === "string") {
    item = { name: item, rarity: "green", category: "材料", value: 8, description: "战利品，需要在事件或交易中进一步确认用途。" };
  }
  const normalized = {
    id: item.id || crypto.randomUUID(),
    name: sanitizeText(item.name || "不知道干嘛用的石头"),
    rarity: rarityOrder.includes(item.rarity) ? item.rarity : "green",
    category: sanitizeText(item.category || "奇物"),
    realm: sanitizeText(item.realm || "无境界"),
    value: Number(item.value || 8),
    description: sanitizeText(item.description || "看起来有故事，但它不说。"),
    effects: Array.isArray(item.effects) ? item.effects : [],
    skill: item.skill || null,
    usable: item.usable !== false,
    allowPersistent: Boolean(item.allowPersistent || ["gold", "red", "black"].includes(item.rarity)),
    allowExtraManual: Boolean(item.allowExtraManual),
    useHint: sanitizeText(item.useHint || "")
  };
  return normalizeFragmentItem(normalized);
}

function normalizeSkill(skill) {
  const rarity = rarityOrder.includes(skill.rarity) ? skill.rarity : "green";
  const type = sanitizeText(skill.type || inferSkillType(skill));
  const mode = skill.mode === "passive" ? "passive" : "active";
  const power = safeNumber(skill.power, defaultSkillPower(rarity, type));
  const cooldown = Math.max(0, Math.round(safeNumber(skill.cooldown, mode === "passive" ? 0 : defaultSkillCooldown(type))));
  const cost = Math.max(0, Math.round(safeNumber(skill.cost, mode === "passive" ? 0 : defaultSkillCost(rarity, type, power))));
  const normalized = {
    id: skill.id || crypto.randomUUID(),
    name: sanitizeText(skill.name || "抡拳"),
    rarity,
    mode,
    type,
    cooldown,
    currentCd: 0,
    cost,
    power,
    description: sanitizeText(skill.description || "造成一点伤害，至少态度到了。"),
    control: skill.control || "",
    downside: sanitizeText(skill.downside || ""),
    effects: Array.isArray(skill.effects) ? skill.effects : []
  };
  normalized.description = normalizeSkillDescription(normalized);
  return normalized;
}

function safeNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function inferSkillType(skill) {
  const text = `${skill.name || ""} ${skill.description || ""}`;
  if (/回复|恢复|回血|回气|灵力/.test(text)) return "回复";
  if (/防|盾|护|格挡|罡/.test(text)) return "防御";
  if (/眩晕|冰冻|沉默|缴械|减速|控制/.test(text)) return "控制";
  if (/被动/.test(text)) return "被动";
  return "伤害";
}

function defaultSkillPower(rarity, type) {
  if (type === "防御") return { gray: 4, green: 8, blue: 12, purple: 18, gold: 25, red: 30, black: 38 }[rarity] || 8;
  if (type === "回复") return { gray: 8, green: 12, blue: 18, purple: 26, gold: 36, red: 45, black: 55 }[rarity] || 12;
  if (type === "控制") return { gray: 0.8, green: 1, blue: 1.15, purple: 1.3, gold: 1.5, red: 1.7, black: 1.9 }[rarity] || 1;
  return rarityPower(rarity);
}

function defaultSkillCooldown(type) {
  return type === "回复" ? 4 : type === "控制" ? 3 : type === "防御" ? 3 : 2;
}

function defaultSkillCost(rarity, type, power) {
  if (type === "回复") return Math.max(5, Math.round(power / 2));
  if (type === "防御") return Math.max(4, Math.round(power / 2));
  return Math.max(3, Math.round(Number(power || 1) * 6));
}

function normalizeSkillDescription(skill) {
  const base = sanitizeText(skill.description || "")
    .split("（实际效果")[0]
    .replace(/NaN/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (skill.mode === "passive") return base || "被动生效。";
  if (skill.type === "防御") return `${base.replace(/大幅|少量|大量|额外/g, "").trim() || "施展护体罡气"}（实际效果：防御+${Math.round(skill.power)}，持续1回合；灵力消耗${skill.cost}。）`;
  if (skill.type === "回复") return `${base.replace(/立即|少量|大量/g, "").trim() || "运转气血玄功"}（实际效果：恢复${Math.round(skill.power)}点气血；灵力消耗${skill.cost}。）`;
  if (skill.type === "控制") return `${base.replace(/小概率|有几率/g, `${controlChance(skill)}%概率`).trim() || "施展控制招式"}（实际效果：造成${formatNumber(skill.power)}倍攻击伤害；${controlChance(skill)}%概率附加${skill.control || "减速"}1回合；灵力消耗${skill.cost}。）`;
  return `${base.replace(/额外伤害/g, `${Math.round((state?.stats?.attack || 10) * skill.power)}点预估伤害`).trim() || "凝聚灵力攻击"}（实际效果：造成${formatNumber(skill.power)}倍攻击伤害；灵力消耗${skill.cost}。）`;
}

function formatNumber(value) {
  return Number(value).toFixed(2).replace(/\.?0+$/, "");
}

function controlChance(skill) {
  return Math.max(10, Math.min(60, Math.round(25 + (skill.power - 1) * 20)));
}

function normalizeFragmentItem(item) {
  const text = `${item.name} ${item.description}`;
  if (!/(残篇|残页|残缺|碎片|残卷)/.test(text)) return item;
  if (!["gold", "red", "black"].includes(item.rarity)) {
    item.name = item.name.replace(/残篇|残页|残缺|碎片|残卷/g, "抄本");
    item.description = item.description
      .replace(/残篇|残页|残缺|碎片|残卷/g, "完整抄本")
      .replace(/补全后|若补全|还需.*?才能/g, "研读后");
    item.useHint = item.useHint || "这是完整低阶物，可以直接使用或在事件中发挥作用。";
  } else {
    item.fragmentNeeded = Math.min(2, Math.max(1, Number(item.fragmentNeeded || 2)));
    item.fragmentProgress = Math.max(0, Number(item.fragmentProgress || 0));
    item.useHint = item.useHint || `高阶残篇，最多 ${item.fragmentNeeded} 次相关行动可补全。`;
  }
  return item;
}

function defaultCombatSkill(index) {
  const defaults = [
    { name: "劈砍", rarity: "green", mode: "active", cooldown: 1, cost: 4, power: 1.1, type: "伤害", description: "以武器劈砍敌人，造成稳定伤害。" },
    { name: "护身架", rarity: "green", mode: "active", cooldown: 2, cost: 5, power: 0.6, type: "防御", description: "短暂护住要害，降低下一次受到的伤害。" },
    { name: "疾刺", rarity: "green", mode: "active", cooldown: 2, cost: 7, power: 1.4, type: "伤害", description: "快速突刺，造成较高单体伤害。" },
    { name: "凝息", rarity: "green", mode: "active", cooldown: 3, cost: 0, power: 0, type: "回复", description: "调整气息，回复少量灵力。" }
  ];
  return normalizeSkill(defaults[index] || defaults[0]);
}

function isCombatSkill(skill) {
  const text = `${skill.name || ""} ${skill.type || ""} ${skill.description || ""}`;
  if (/(天运|气运|命格|人格|人缘|魅力|声望|交易|讲价|突破|保佑|庇护|幸运|运势|机缘)/.test(text) && !/(伤害|防御|回复|控制|反伤|吸血|闪避|格挡|斗法|攻击|敌人|战斗)/.test(text)) {
    return false;
  }
  return /(伤害|防御|控制|回复|禁术|被动|攻击|护盾|格挡|闪避|反伤|吸血|沉默|缴械|冰冻|斗法|敌人)/.test(text);
}

function itemTeachesSkill(item) {
  const text = `${item.category || ""} ${item.name || ""} ${item.description || ""} ${item.useHint || ""}`;
  return Boolean(item.skill)
    || item.effects?.some((effect) => effect.kind === "skill")
    || /(技能|武技|法术|招式|图谱|玉简|残页)/.test(text) && /(习得|学习|领悟|可学|可习得|主动技能|被动技能)/.test(text);
}

function skillFromItem(item) {
  const embedded = item.skill || item.effects?.find((effect) => effect.kind === "skill")?.skill;
  if (embedded) return normalizeSkill({ rarity: item.rarity, ...embedded });
  const text = `${item.name || ""} ${item.description || ""}`;
  const nameMatch = text.match(/[《【]([^》】]+)[》】]/) || text.match(/(?:技能|武技|法术|招式)[：: ]*([\u4e00-\u9fa5A-Za-z0-9·]{2,10})/);
  const powerMatch = text.match(/(\d+(?:\.\d+)?)\s*倍/);
  const cdMatch = text.match(/(?:CD|冷却)[：: ]?(\d+)/i);
  const costMatch = text.match(/(?:灵力|消耗)[：: ]?(\d+)/);
  const name = nameMatch?.[1] || item.name.replace(/(图谱|玉简|残页|秘籍|功法|技能)$/g, "") || item.name;
  const power = powerMatch ? Number(powerMatch[1]) : rarityPower(item.rarity);
  return normalizeSkill({
    name,
    rarity: item.rarity,
    mode: /被动/.test(text) ? "passive" : "active",
    type: /回复|治疗|回春/.test(text) ? "回复" : /防|盾|护/.test(text) ? "防御" : /晕|沉默|缴械|冰冻|控制/.test(text) ? "控制" : "伤害",
    cooldown: cdMatch ? Number(cdMatch[1]) : Math.max(1, Math.round(4 - power)),
    cost: costMatch ? Number(costMatch[1]) : Math.max(3, Math.round(power * 6)),
    power,
    description: item.description || `从${item.name}中习得的招式。`,
    effects: []
  });
}

function rarityPower(rarity) {
  return { gray: 0.8, green: 1.2, blue: 1.5, purple: 1.9, gold: 2.3, red: 2.6, black: 3 }[rarity] || 1.2;
}

async function generateEvent(intent = "") {
  beginLogBatch();
  advanceTimeForEvent();
  const breakthroughReady = state.stageIndex === stages.length - 1 && state.xp >= state.xpMax;
  const schema = {
    title: "事件标题",
    mode: "主动|被动",
    type: "战斗|交易|偷盗|奇遇|美人|宗门|坊市|秘境|心魔|诅咒|乌龙|突破|其他",
    scene: "场景",
    text: "事件正文，150字以内，中二逗比",
    options: [{ id: "a", label: "选项", intent: "做法", risk: "低|中|高|离谱" }],
    entities: [{ id: "entity-id", name: "事件中的物/人/线索/地点", type: "物品|NPC|敌人|线索|地点|交易物", status: "可交易|可抢夺|可追踪|可交互", description: "它在当前事件里的具体情况" }],
    npc: { name: "可选NPC", attitude: "态度" },
    enemy: { name: "敌人名", hp: 80, attack: 10, defense: 3, description: "描述", skills: [{ name: "敌技", cooldown: 2, power: 1.2, control: "", description: "描述" }], rewards: { xp: 20, stones: 5, items: [] } }
  };
  const data = await deepSeekJson("生成下一个事件。若玩家有侧边栏目标，应倾向目标但不能保证如愿。若 breakthroughReady 为真，至少给一个突破相关选项。事件进行中不要提供“随机前进/继续目标/整理背包”这种跳过选项；那些只在事件结束后由前端提供。若事件可能开战，提前写好 enemy 的属性、技能、奖励。必须把事件中可交易、可抢、可追踪、可交互的物品/NPC/线索/地点写进 entities；后续上下文要围绕这些实体延展。必须参考 luckContext：幸运高时，提高目标相关事件、巧合解法、捡漏和低代价转机概率。", {
    intent: withLuckIntent(intent),
    breakthroughReady,
    state: stateSummary()
  }, schema);
  setEvent(normalizeEvent(data));
}

function withLuckIntent(intent) {
  const luck = Number(state?.stats?.luck || 0);
  if (luck < 10) return intent;
  return `${intent}\n幸运修正：玩家幸运=${luck}，更容易触发与目标相关的巧合、低代价解决、贵人/线索/捡漏，但不要直接无条件达成。`;
}

function advanceTimeForEvent(days = null) {
  if (!state) return;
  const step = days ?? Math.max(1, Math.ceil(3 + Math.random() * (7 + state.realmIndex * 2)));
  state.day += step;
  state.age = 18 + Math.floor((state.day - 1) / 360);
  if (state.age >= state.stats.lifespan) {
    die({ title: "寿元耗尽", description: `你活到了 ${state.age} 岁，终于被时间这个最不讲价的债主收走。` });
  }
}

function normalizeEvent(event) {
  const options = Array.isArray(event.options) && event.options.length ? event.options : [
    { id: "observe", label: "先观察一下", intent: "谨慎观察", risk: "低" },
    { id: "act", label: "莽上去", intent: "主动行动", risk: "中" }
  ];
  return {
    id: crypto.randomUUID(),
    title: sanitizeText(event.title || "无名事件"),
    mode: event.mode || "主动",
    type: event.type || "奇遇",
    scene: sanitizeText(event.scene || "不知名角落"),
    text: sanitizeText(event.text || "世界沉默了一下，似乎在等你先犯病。"),
    ended: Boolean(event.ended),
    options: options.slice(0, 4).map((option, index) => ({
      id: option.id || `opt-${index}`,
      label: sanitizeText(option.label || `选择 ${index + 1}`),
      intent: sanitizeText(option.intent || option.label || "行动"),
      risk: option.risk || "中"
    })),
    entities: inferEventEntities(event, normalizeEntities(event.entities)),
    npc: event.npc || null,
    enemy: event.enemy || null
  };
}

function setEvent(event) {
  state.currentEvent = event;
  rememberEventEntities(event);
  state.codex.events.unshift(event.title);
  state.codex.events = unique(state.codex.events).slice(0, 120);
  if (event.npc?.name) state.codex.npcs.unshift(event.npc.name);
  renderEvent();
  renderCodex();
  saveLocal();
}

function normalizeEntities(entities = []) {
  return (Array.isArray(entities) ? entities : []).slice(0, 8).map((entity, index) => ({
    id: sanitizeText(entity.id || `entity-${index}`),
    name: sanitizeText(entity.name || "未命名实体"),
    type: sanitizeText(entity.type || "线索"),
    status: sanitizeText(entity.status || "可交互"),
    description: sanitizeText(entity.description || "")
  })).filter((entity) => entity.name && entity.name !== "未命名实体");
}

function inferEventEntities(event, existing = []) {
  const entities = [...existing];
  if (event.npc?.name && event.npc.name !== "未知") {
    entities.push({ id: "npc", name: sanitizeText(event.npc.name), type: "NPC", status: sanitizeText(event.npc.attitude || "可交互"), description: "当前事件中的人物。" });
  }
  if (event.enemy?.name) {
    entities.push({ id: "enemy", name: sanitizeText(event.enemy.name), type: "敌人", status: "可能开战", description: sanitizeText(event.enemy.description || "当前事件中的敌人。") });
  }
  const text = `${event.title || ""} ${event.scene || ""} ${event.text || ""} ${(event.options || []).map((option) => `${option.label || ""} ${option.intent || ""}`).join(" ")}`;
  for (const match of text.matchAll(/[《【]([^》】]{2,16})[》】]/g)) {
    entities.push({ id: `mentioned-${entities.length}`, name: sanitizeText(match[1]), type: "线索", status: "被提及", description: "当前事件中明确提到的目标。" });
  }
  const saleMatch = text.match(/(?:卖|出售|兜售|摊上|摊位上|货架上)([^。；，,.]{2,18})/);
  if (saleMatch) {
    entities.push({ id: "sale-target", name: sanitizeText(saleMatch[1].replace(/一件|一个|一本|几件|的/g, "").trim()), type: "交易物", status: "可交易或可抢夺", description: "当前事件里正在交易的东西。" });
  }
  return uniqueByName(entities).slice(0, 8);
}

function rememberEventEntities(event) {
  if (!event?.entities?.length) return;
  const stamped = event.entities.map((entity) => ({
    ...entity,
    fromEvent: event.title,
    scene: event.scene,
    day: state.day
  }));
  state.recentEntities = uniqueByName([...stamped, ...(state.recentEntities || [])]).slice(0, 24);
}

function extractActionTargets(actionText, event) {
  const text = actionText || "";
  const entities = [...(event?.entities || []), ...(state.recentEntities || [])];
  const direct = entities.filter((entity) => text.includes(entity.name));
  if (direct.length) return uniqueByName(direct).slice(0, 6);
  if (/(抢|偷|骗|买|卖|讲价|夺|拿|搜刮|追|找|学|救|杀)/.test(text)) {
    return uniqueByName(entities).slice(0, 6);
  }
  return [];
}

async function resolveAction(actionText, source = "选项") {
  if (!state.currentEvent) return;
  beginLogBatch();
  const event = state.currentEvent;
  const schema = {
    narrative: "行动结果正文，200字以内",
    success: true,
    reward: {
      xp: 0,
      stones: 0,
      items: [],
      skills: [],
      statChanges: [],
      risks: [],
      relations: [],
      codex: []
    },
    entityResults: [{ name: "被行动指向的实体", result: "获得|未获得|被骗|逃走|转为线索|开战", reason: "为什么" }],
    startCombat: null,
    notice: "",
    questProgress: false,
    death: null,
    nextHint: "接下来可能发生什么"
  };
  try {
    const result = await deepSeekJson("解析并结算玩家行动。玩家可以自由输入，允许抢、偷、讲价、嘴炮、逃跑、美人线等。输出可执行奖励和后果。重要：如果玩家行动是寻找、前往、打听、回血、找功法、找武器、追某人，不要直接达成目标，要给线索、互动、阻碍、代价、战斗或下一步事件；只有合理完成行动后才给奖励。若玩家行动指向 event.entities 或 targetEntities，必须逐个写 entityResults，并在 narrative 说明该实体的去向；不能忽略摊主正在卖的东西、NPC手里的物品、线索目标。若抢夺/诈骗没有得到目标物，必须说明它是假货、被藏起、被抢先转移、触发护卫等原因。必须参考 luckContext：幸运高时更可能出现巧妙转机、目标相关线索、低代价解决；幸运低时更可能绕路或吃小亏。若出现属性暴涨、濒死、诅咒、被动触发、装备失效等玩家必须知道的事，写 notice。若 startCombat 不为空，必须写好敌人 hp/attack/defense/skills/rewards，战斗中不再调用 DeepSeek。货币只能是灵石。", {
      source,
      actionText,
      event,
      targetEntities: extractActionTargets(actionText, event),
      state: stateSummary()
    }, schema);
    await applyOutcome(result);
  } catch (error) {
    alert(error.message);
    setBusy(false);
  }
}

async function applyOutcome(result) {
  addLog(sanitizeText(result.narrative || "你做了点什么，世界也做了点什么。"), "story");
  if (result.notice) addLog(`重要提醒：${sanitizeText(result.notice)}`, "notice");
  for (const entityResult of result.entityResults || []) {
    if (!entityResult?.name) continue;
    addLog(`实体结算：${sanitizeText(entityResult.name)} -> ${sanitizeText(entityResult.result || "未说明")}。${sanitizeText(entityResult.reason || "")}`, "system");
  }
  const reward = result.reward || {};
  if (reward.xp) gainXp(Number(reward.xp));
  if (reward.stones) {
    state.stones = Math.max(0, state.stones + Number(reward.stones));
    addLog(`灵石变化：${reward.stones > 0 ? "+" : ""}${reward.stones}`, "system");
  }
  for (const item of reward.items || []) addItem(normalizeItem(item));
  for (const skill of reward.skills || []) addSkill(normalizeSkill(skill));
  for (const change of reward.statChanges || []) applyStatChange(change);
  for (const risk of reward.risks || []) applyRiskChange(risk);
  for (const relation of reward.relations || []) addRelation(relation);
  for (const entry of reward.codex || []) addCodex(entry);
  applyLuckAfterOutcome(result);
  if (result.death) {
    die(result.death);
    return;
  }
  if (result.startCombat) {
    startCombat(result.startCombat);
    showTab("combat");
  } else if (result.questProgress || shouldProgressQuest(result)) {
    await advanceQuest();
  } else {
    finishCurrentEvent(result.nextHint);
  }
  renderAll();
  saveLocal();
}

function shouldProgressQuest(result) {
  if (!state.currentQuest || state.currentEvent?.type !== "突破") return false;
  if (result.success === false || result.death || result.startCombat) return false;
  const text = `${result.narrative || ""} ${result.notice || ""}`;
  return !/(暂缓|等待|放弃|失败|未能|没有推进)/.test(text);
}

function applyLuckAfterOutcome(result) {
  if (!result || result.success === false || result.death) return;
  const chance = luckContext().bonusChance;
  if (chance <= 0 || Math.random() * 100 >= chance) return;
  const roll = Math.random();
  if (roll < 0.45) {
    const bonus = Math.max(10, Math.round((state.stats.luck + state.realmIndex * 4) * 3));
    state.stones += bonus;
    addLog(`幸运生效：你顺手捡漏，额外获得${bonus}灵石。`, "notice");
  } else if (roll < 0.8) {
    const xp = Math.max(8, Math.round((state.stats.luck + state.stageIndex * 2) * 2));
    gainXp(xp / paceXpMultiplier);
    addLog("幸运生效：你从细节里悟到一点门道。", "notice");
  } else if (state.goal) {
    state.recentEntities = uniqueByName([
      { id: crypto.randomUUID(), name: short(state.goal, 16), type: "目标线索", status: "幸运触发", description: "幸运让这个目标更容易在后续事件中出现。", day: state.day },
      ...(state.recentEntities || [])
    ]).slice(0, 24);
    addLog(`幸运生效：关于「${short(state.goal, 18)}」的线索变得更近了。`, "notice");
  }
}

function finishCurrentEvent(nextHint = "") {
  const previous = state.currentEvent || {};
  setEvent({
    title: `${previous.title || "事件"} · 已处理`,
    mode: previous.mode || "主动",
    type: "事件结束",
    scene: previous.scene || "路上",
    text: sanitizeText(nextHint || "这件事处理完了。接下来你可以沿着目标继续，也可以让世界随机安排。"),
    ended: true,
    options: [
      { id: "next-goal", label: state.goal ? `继续目标：${short(state.goal, 22)}` : "先设目标再继续", intent: "__next_goal", risk: "中" },
      { id: "next-random", label: "随机进入下一事件", intent: "__next_random", risk: "离谱" }
    ]
  });
}

function gainXp(amount) {
  const gained = Math.max(0, Math.round(Number(amount || 0) * paceXpMultiplier));
  state.xp += gained;
  addLog(`修为 +${gained}`, "system");
  while (state.xp >= state.xpMax && state.stageIndex < stages.length - 1) {
    state.xp -= state.xpMax;
    state.stageIndex += 1;
    state.pendingGrowthStages += 1;
    state.xpMax = Math.round(state.xpMax * 1.15 + 25);
    expireManualIfNeeded();
    addLog(`阶段提升到${realms[state.realmIndex]}·${stages[state.stageIndex]}，积攒 1 次阶段成长。真正升大境界需要圆满后的自创突破。`, "system");
  }
}

function applyEffects(effects = [], reason = "") {
  for (const rawEffect of effects || []) {
    const effect = normalizeEffect(rawEffect);
    if (!effect) continue;
    if (effect.kind === "stat") applyStatChange(effect);
    if (effect.kind === "risk") applyRiskChange(effect);
    if (effect.kind === "resource" && effect.key === "stones") {
      state.stones = Math.max(0, state.stones + signedEffectValue(effect));
      addLog(`${reason || "效果"}：灵石 ${signedEffectValue(effect) >= 0 ? "+" : ""}${signedEffectValue(effect)}`, "system");
    }
    if (effect.kind === "element" && state.elements[effect.key] !== undefined) state.elements[effect.key] += signedEffectValue(effect);
    if (effect.kind === "flag") state.flags.push(effect.key || reason);
  }
}

function applyStatChange(change) {
  const key = normalizeStatKey(change.key || change.stat || change.name);
  if (!key || state.stats[key] === undefined) return;
  const value = signedEffectValue(change);
  const before = state.stats[key];
  if (change.op === "mul") state.stats[key] = Math.round(state.stats[key] * value);
  else if (change.op === "set") state.stats[key] = value;
  else state.stats[key] += value;
  if (key === "hp") state.stats.hp = Math.min(state.stats.hpMax, Math.max(0, state.stats.hp));
  if (key === "mp") state.stats.mp = Math.min(state.stats.mpMax, Math.max(0, state.stats.mp));
  if (key === "hpMax") state.stats.hp = Math.min(state.stats.hpMax, state.stats.hp + value);
  if (key === "mpMax") state.stats.mp = Math.min(state.stats.mpMax, state.stats.mp + value);
  if (before !== state.stats[key]) addLog(`${statLabel(key)} ${value >= 0 ? "+" : ""}${value}`, "system");
}

function normalizeEffect(effect) {
  if (!effect) return null;
  if (typeof effect === "string") return parseEffectText(effect);
  const normalized = { ...effect };
  normalized.key = normalizeStatKey(normalized.key || normalized.stat || normalized.name) || normalized.key;
  if (!normalized.kind && normalized.key && state.stats[normalized.key] !== undefined) normalized.kind = "stat";
  return normalized;
}

function parseEffectText(text) {
  const value = String(text || "").trim();
  const statMatch = value.match(/(气血上限|气血|生命|血量|灵力上限|灵力|法力|蓝量|攻击|防御|神识|悟性|根骨|幸运|魅力|声望|寿元)\s*([+-])\s*(\d+)/);
  if (statMatch) {
    return {
      kind: "stat",
      key: normalizeStatKey(statMatch[1]),
      value: Number(statMatch[3]) * (statMatch[2] === "-" ? -1 : 1),
      op: "add"
    };
  }
  const restoreMatch = value.match(/(?:恢复|回复|回)\s*(\d+)\s*点?\s*(气血|生命|血量|灵力|法力|蓝量)/);
  if (restoreMatch) {
    return { kind: "stat", key: normalizeStatKey(restoreMatch[2]), value: Number(restoreMatch[1]), op: "add" };
  }
  const stoneMatch = value.match(/灵石\s*([+-])\s*(\d+)/);
  if (stoneMatch) return { kind: "resource", key: "stones", value: Number(stoneMatch[2]) * (stoneMatch[1] === "-" ? -1 : 1), op: "add" };
  return null;
}

function normalizeStatKey(key) {
  const map = {
    气血: "hp", 生命: "hp", 血量: "hp", hp: "hp",
    气血上限: "hpMax", 生命上限: "hpMax", 血量上限: "hpMax", hpMax: "hpMax",
    灵力: "mp", 法力: "mp", 蓝量: "mp", mp: "mp",
    灵力上限: "mpMax", 法力上限: "mpMax", 蓝量上限: "mpMax", mpMax: "mpMax",
    攻击: "attack", attack: "attack",
    防御: "defense", defense: "defense",
    神识: "spirit", spirit: "spirit",
    悟性: "comprehension", insight: "comprehension", comprehension: "comprehension",
    根骨: "root", bones: "root", root: "root",
    幸运: "luck", luck: "luck",
    魅力: "charm", charm: "charm",
    声望: "reputation", reputation: "reputation",
    寿元: "lifespan", lifespan: "lifespan"
  };
  return map[key] || key;
}

function signedEffectValue(change) {
  const value = Number(change.value || 0);
  return change.op === "sub" ? -Math.abs(value) : value;
}

function statLabel(key) {
  return {
    hp: "气血", hpMax: "气血上限", mp: "灵力", mpMax: "灵力上限",
    attack: "攻击", defense: "防御", spirit: "神识", comprehension: "悟性",
    root: "根骨", luck: "幸运", charm: "魅力", reputation: "声望", lifespan: "寿元"
  }[key] || key;
}

function applyRiskChange(change) {
  const key = change.key || change.risk;
  if (!key || state.risks[key] === undefined) return;
  state.risks[key] = Math.max(0, state.risks[key] + Number(change.value || 0));
}

function addItem(item) {
  if (state.inventory.length >= state.bagCapacity) {
    const choice = prompt(`背包满了，获得「${item.name}」。输入要替换的背包序号 1-${state.inventory.length}，输入 0 放弃：\n${state.inventory.map((entry, index) => `${index + 1}. ${entry.name}（${rarityName[entry.rarity] || entry.rarity}，价值${entry.value}）`).join("\n")}`);
    const slot = Number(choice);
    if (!Number.isInteger(slot) || slot < 1 || slot > state.inventory.length) {
      addLog(`背包满了，你放弃了${item.name}。`, "system");
      return;
    }
    const replaced = state.inventory[slot - 1];
    state.inventory[slot - 1] = item;
    state.codex.items.unshift(item.name);
    state.codex.items = unique(state.codex.items).slice(0, 160);
    addLog(`背包替换：丢下${replaced.name}，留下${item.name}。`, "system");
    return;
  }
  state.inventory.push(item);
  state.codex.items.unshift(item.name);
  state.codex.items = unique(state.codex.items).slice(0, 160);
  addLog(`获得物品：${item.name}`, "system");
}

function addSkill(skill) {
  if (!isCombatSkill(skill)) {
    state.talents.push({
      id: skill.id || crypto.randomUUID(),
      name: skill.name,
      rarity: skill.rarity,
      type: "人格/命格",
      description: skill.description,
      downside: skill.downside || "",
      effects: skill.effects || [],
      hooks: ["事件", "命格"]
    });
    state.codex.talents.unshift(skill.name);
    state.codex.talents = unique(state.codex.talents).slice(0, 160);
    addLog(`${skill.name}更像人格词条，已归入词条，不占战斗技能位。`, "system");
    return;
  }
  state.codex.skills.unshift(skill.name);
  state.codex.skills = unique(state.codex.skills).slice(0, 160);
  if (state.skills.length < 4) {
    state.skills.push(skill);
    addLog(`领悟技能：${skill.name}`, "system");
    return;
  }
  const slot = Number(prompt(`技能位已满，领悟「${skill.name}」。输入要替换的技能位 1-4，输入 0 放弃：\n${state.skills.map((s, i) => `${i + 1}. ${s.name}`).join("\n")}`));
  if (!Number.isInteger(slot) || slot < 1 || slot > 4) {
    addLog(`技能位已满，你放弃了${skill.name}。`, "system");
    return;
  }
  const old = state.skills[slot - 1];
  state.skills[slot - 1] = skill;
  addLog(`技能替换：${old?.name || "空位"} -> ${skill.name}`, "system");
}

function currentStageKey() {
  return `${realms[state.realmIndex]}-${stages[state.stageIndex]}`;
}

function currentRealmKey() {
  return realms[state.realmIndex];
}

function canLearnManual(item) {
  if (item.category !== "功法") return { ok: false, reason: "这不是功法。" };
  if (!state.manual.learnedRealms) state.manual.learnedRealms = {};
  const realmKey = currentRealmKey();
  if (!state.manual.learnedRealms[realmKey]) return { ok: true, reason: `可以学习。本大境界(${realmKey})尚未学习功法。` };
  if (item.allowExtraManual || item.allowPersistent || ["gold", "red", "black"].includes(item.rarity)) {
    return { ok: true, reason: "高阶或特殊功法允许突破本境界一本功法限制，但仍需谨慎。" };
  }
  return { ok: false, reason: `本大境界(${realmKey})已经学过一本普通功法。想重学需要先散功。` };
}

function learnManual(item) {
  const check = canLearnManual(item);
  if (!check.ok) {
    addLog(`无法学习${item.name}：${check.reason}`, "system");
    alert(check.reason);
    return false;
  }
  state.manual.current = item;
  state.manual.realmKey = currentRealmKey();
  if (!state.manual.learnedRealms) state.manual.learnedRealms = {};
  state.manual.learnedRealms[currentRealmKey()] = item.name;
  state.manual.history.unshift(`${realms[state.realmIndex]} 学习 ${item.name}`);
  applyEffects(item.effects, item.name);
  applyEffects(inferManualEffects(item), item.name);
  addLog(`学习功法：${item.name}。功法属性已并入自身。${check.reason}`, "system");
  return true;
}

function inferManualEffects(item) {
  const existingKeys = new Set((item.effects || []).map((effect) => normalizeEffect(effect)?.key).filter(Boolean));
  const inferred = [];
  const text = `${item.description || ""} ${item.useHint || ""}`;
  for (const match of text.matchAll(/(气血上限|气血|灵力上限|灵力|攻击|防御|神识|悟性|根骨|幸运|魅力|声望|寿元)\s*([+-])\s*(\d+)/g)) {
    const key = normalizeStatKey(match[1]);
    if (!key || existingKeys.has(key)) continue;
    inferred.push({ kind: "stat", key, value: Number(match[3]) * (match[2] === "-" ? -1 : 1), op: "add" });
  }
  if (!inferred.length && !(item.effects || []).length) {
    const fallback = {
      gray: [{ kind: "stat", key: "hpMax", value: 5, op: "add" }],
      green: [{ kind: "stat", key: "attack", value: 2, op: "add" }, { kind: "stat", key: "mpMax", value: 8, op: "add" }],
      blue: [{ kind: "stat", key: "attack", value: 4, op: "add" }, { kind: "stat", key: "mpMax", value: 15, op: "add" }],
      purple: [{ kind: "stat", key: "attack", value: 6, op: "add" }, { kind: "stat", key: "mpMax", value: 25, op: "add" }],
      gold: [{ kind: "stat", key: "attack", value: 8, op: "add" }, { kind: "stat", key: "mpMax", value: 35, op: "add" }],
      red: [{ kind: "stat", key: "attack", value: 10, op: "add" }, { kind: "risk", key: "因果", value: 3, op: "add" }],
      black: [{ kind: "stat", key: "attack", value: 14, op: "add" }, { kind: "risk", key: "诅咒", value: 5, op: "add" }]
    };
    return fallback[item.rarity] || fallback.green;
  }
  return inferred;
}

function scatterManual() {
  if (!state.manual.current) {
    alert("你现在没有功法可散。");
    return;
  }
  if (!confirm("散功会降低两个大境界，并损失灵石、气血上限、修为，还会增加心魔。确定？")) return;
  const lost = state.manual.current.name;
  state.manual.current = null;
  state.manual.realmKey = "";
  state.manual.learnedRealms = {};
  state.manual.scattered += 1;
  state.realmIndex = Math.max(0, state.realmIndex - 2);
  state.stageIndex = 0;
  state.xp = 0;
  state.stones = Math.max(0, Math.floor(state.stones * 0.55));
  state.stats.hpMax = Math.max(30, Math.floor(state.stats.hpMax * 0.75));
  state.stats.hp = Math.min(state.stats.hp, state.stats.hpMax);
  state.risks.心魔 += 15;
  addLog(`你散去了${lost}。境界跌落、灵石折损、心魔上涨，屋外的风都替你倒吸一口凉气。`, "death");
  renderAll();
  saveLocal();
}

function replaceSkillFromItem(item) {
  const skill = skillFromItem(item);
  if (!skill) {
    addLog(`${item.name}不是可学习技能玉简。`, "system");
    return false;
  }
  const slot = Number(prompt(`选择要替换的技能位 1-4：\n${state.skills.map((s, i) => `${i + 1}. ${s.name}`).join("\n")}`));
  if (!Number.isInteger(slot) || slot < 1 || slot > 4) {
    addLog("取消替换技能。", "system");
    return false;
  }
  const old = state.skills[slot - 1];
  state.skills[slot - 1] = skill;
  addLog(`技能替换：${old?.name || "空位"} -> ${state.skills[slot - 1].name}`, "system");
  return true;
}

function addRelation(relation) {
  if (!relation?.name) return;
  const existing = state.relationships.find((r) => r.name === relation.name);
  if (existing) Object.assign(existing, relation);
  else state.relationships.push(relation);
  state.codex.npcs.unshift(relation.name);
  state.codex.npcs = unique(state.codex.npcs).slice(0, 120);
}

function addCodex(entry) {
  if (!entry) return;
  const category = entry.category || "events";
  if (!state.codex[category]) state.codex[category] = [];
  state.codex[category].unshift(entry.name || entry);
  state.codex[category] = unique(state.codex[category]).slice(0, 160);
}

async function startBreakthrough() {
  beginLogBatch();
  const targetRealm = realms[Math.min(state.realmIndex + 1, realms.length - 1)];
  const schema = {
    concept: "玩家本次突破/塑形目标",
    targetRealm: "筑基|金丹|化神|合体|大乘|真仙|大罗金仙",
    steps: [{ title: "任务名", description: "任务描述", risk: "低|中|高|离谱", rewardHint: "奖励倾向" }],
    warning: "风险提示"
  };
  const data = await deepSeekJson("生成突破任务链。筑基=选择自己的道，金丹=细化攻击/运转核心，化神=化物/化类/化概念，合体=与具体对象/力量/关系合一。不要固定材料。目标要变成可互动任务链，不要一步达成。货币只能是灵石。", {
    targetRealm,
    playerGoal: state.goal,
    state: stateSummary()
  }, schema);
  state.currentQuest = {
    targetRealm,
    concept: data.concept || state.goal || `${targetRealm}突破`,
    steps: Array.isArray(data.steps) ? data.steps : [],
    index: 0,
    warning: data.warning || ""
  };
  if (!state.currentQuest.steps.length) {
    state.currentQuest.steps.push({ title: "硬着头皮突破", description: "没有路就自己撞一条路。", risk: "高", rewardHint: "未知" });
  }
  const step = state.currentQuest.steps[0];
  setEvent({
    title: `突破任务：${step.title}`,
    mode: "主动",
    type: "突破",
    scene: "命运岔路",
    text: `${step.description}\n${state.currentQuest.warning}`,
    options: [
      { id: "try", label: "推进这一步", intent: `推进突破任务：${step.title}`, risk: step.risk || "中" },
      { id: "clever", label: "想个骚办法绕过去", intent: `用脑洞解决突破任务：${step.title}`, risk: "离谱" },
      { id: "wait", label: "先缓缓，随机找机会", intent: "暂缓突破任务，等待随机机会", risk: "低" }
    ]
  });
}

async function advanceQuest() {
  if (!state.currentQuest) return;
  state.currentQuest.index += 1;
  if (state.currentQuest.index < state.currentQuest.steps.length) {
    const step = state.currentQuest.steps[state.currentQuest.index];
    setEvent({
      title: `突破任务：${step.title}`,
      mode: "主动",
      type: "突破",
      scene: "破境路上",
      text: step.description,
      options: [
        { id: "try", label: "推进这一步", intent: `推进突破任务：${step.title}`, risk: step.risk || "中" },
        { id: "weird", label: "整点离谱操作", intent: `用离谱方式推进：${step.title}`, risk: "离谱" }
      ]
    });
  } else {
    await completeBreakthrough();
  }
}

async function completeBreakthrough() {
  const quest = state.currentQuest;
  const schema = {
    success: true,
    narrative: "突破结果",
    shape: { key: "foundation|core|deification|fusion|other", name: "自创结果名", description: "效果", strength: "垃圾|普通|优秀|离谱|神迹" },
    rewards: { statChanges: [], risks: [], items: [], skills: [], xpMaxBonus: 0, bagSlots: 0 },
    death: null
  };
  const result = await deepSeekJson("结算突破任务链。允许失败、乌龙、神迹、垃圾结果。原则上不跌境界，严重失败可死亡。货币只能是灵石，不要出现旧境界。", { quest, state: stateSummary() }, schema);
  addLog(result.narrative || "你突破了，天道看了看你，觉得算了。", "story");
  if (result.death) {
    die(result.death);
    return;
  }
  if (result.success !== false) {
    state.realmIndex = Math.min(state.realmIndex + 1, realms.length - 1);
    state.stageIndex = 0;
    state.xp = 0;
    state.xpMax = Math.round(state.xpMax * 1.25 + 45);
    state.pendingGrowthStages += 1;
    state.bagCapacity += 4 + state.realmIndex;
    expireManualIfNeeded();
    const key = shapeKeys[realms[state.realmIndex]];
    if (key && result.shape) {
      state.shapes[key] = result.shape;
      state.codex.shapes.unshift(`${result.shape.name}: ${result.shape.description}`);
    }
    const rewards = result.rewards || {};
    for (const change of rewards.statChanges || []) applyStatChange(change);
    for (const risk of rewards.risks || []) applyRiskChange(risk);
    for (const item of rewards.items || []) addItem(normalizeItem(item));
    for (const skill of rewards.skills || []) addSkill(normalizeSkill(skill));
    if (rewards.bagSlots) state.bagCapacity += Number(rewards.bagSlots);
    addLog(`境界提升：${realms[state.realmIndex]}·初期`, "system");
  }
  state.currentQuest = null;
  renderAll();
  saveLocal();
  await generateEvent("突破之后的第一个事件。");
}

function expireManualIfNeeded() {
  return;
}

function startCombat(enemyData) {
  enemyData = enemyData?.enemy || enemyData;
  enemyData = balanceEnemy(enemyData || {});
  const enemy = {
    name: sanitizeText(enemyData.name || "不知名倒霉蛋"),
    hpMax: Number(enemyData.hp || enemyData.hpMax || 80 + state.realmIndex * 60),
    hp: Number(enemyData.hp || enemyData.hpMax || 80 + state.realmIndex * 60),
    attack: Number(enemyData.attack || 10 + state.realmIndex * 7),
    defense: Number(enemyData.defense || 3 + state.realmIndex * 3),
    description: sanitizeText(enemyData.description || "它看起来很想证明自己。"),
    skills: normalizeEnemySkills(enemyData.skills || []),
    rewards: enemyData.rewards || { xp: 45 + state.realmIndex * 20, stones: 10 + state.realmIndex * 8 },
    statuses: {}
  };
  state.combat = {
    enemy,
    heroStatuses: {},
    skillCd: state.skills.map(() => 0),
    enemySkillCd: enemy.skills.map(() => 0),
    turn: 1,
    log: [
      `${enemy.name}出现了：${enemy.description}`,
      "战斗说明：普通攻击和技能都在本地结算；DeepSeek 不参与战斗中每一步。技能 CD 每次开战重置。"
    ]
  };
  state.lastCombatResult = null;
  addLog(`斗法开始：${enemy.name}。战斗中不能离开战场。`, "notice");
  renderCombat();
  showTab("combat");
}

function balanceEnemy(enemyData) {
  const heroPower = Math.max(1, state.stats.attack + state.stats.defense + Math.round(state.stats.hpMax / 8) + state.realmIndex * 18 + state.stageIndex * 5);
  const maxHp = Math.round(state.stats.hpMax * (1.15 + state.realmIndex * 0.08));
  const maxAttack = Math.max(4, Math.round(state.stats.defense + state.stats.hpMax / 9));
  const maxDefense = Math.max(1, Math.round(state.stats.attack * 0.65));
  const hp = Number(enemyData.hp || enemyData.hpMax || 80 + state.realmIndex * 60);
  const attack = Number(enemyData.attack || 10 + state.realmIndex * 7);
  const defense = Number(enemyData.defense || 3 + state.realmIndex * 3);
  const enemyPower = attack + defense + Math.round(hp / 8);
  if (enemyPower > heroPower * 1.45) {
    addLog(`难度修正：${sanitizeText(enemyData.name || "敌人")}原本强得不讲道理，天道把它按回了可内测范围。`, "notice");
  }
  return {
    ...enemyData,
    hp: Math.min(hp, maxHp),
    hpMax: Math.min(hp, maxHp),
    attack: Math.min(attack, maxAttack),
    defense: Math.min(defense, maxDefense)
  };
}

function normalizeEnemySkills(skills) {
  const normalized = skills.slice(0, 3).map((skill, index) => ({
    name: sanitizeText(skill.name || `敌技${index + 1}`),
    cooldown: Math.max(1, Number(skill.cooldown || 3)),
    power: Math.max(0.4, Number(skill.power || 1.1)),
    type: skill.type || "伤害",
    control: skill.control || "",
    description: sanitizeText(skill.description || "敌人的普通招式。")
  }));
  if (!normalized.length) {
    normalized.push({ name: "胡乱扑击", cooldown: 2, power: 1.1, type: "伤害", control: "", description: "没什么章法，但挺疼。" });
  }
  return normalized;
}

function useSkill(index) {
  if (!state.combat) return;
  logToFile("combat_click", { kind: "skill", index, skill: state.skills[index]?.name, combat: Boolean(state.combat) });
  if (state.combat.heroStatuses["眩晕"] || state.combat.heroStatuses["冰冻"]) {
    pushCombat("你被控住了，暂时不能行动。");
    tickCombatCooldowns();
    enemyTurn();
    renderAll();
    return;
  }
  const skill = state.skills[index];
  const currentCd = state.combat.skillCd[index] || 0;
  if (!skill || skill.mode === "passive" || currentCd > 0) {
    pushCombat(!skill ? "这个技能位空空如也。" : skill.mode === "passive" ? `${skill.name}是被动，已经在背后偷偷生效。` : `${skill.name}还在冷却。`);
    renderCombat();
    return;
  }
  if (state.stats.mp < skill.cost) {
    pushCombat("灵力不够，你尴尬地摆了个姿势。");
    return;
  }
  state.stats.mp -= skill.cost;
  state.combat.skillCd[index] = skill.cooldown;
  const enemy = state.combat.enemy;
  const passiveBonus = passiveDamageBonus();
  if (skill.type === "防御") {
    state.combat.heroGuard = Math.max(state.combat.heroGuard || 0, Math.round(skill.power));
    pushCombat(`你释放${skill.name}，本回合防御+${Math.round(skill.power)}。`);
    applyEffects(skill.effects, skill.name);
    afterHeroAction();
    return;
  }
  if (skill.type === "回复") {
    const heal = Math.round(skill.power);
    state.stats.hp = Math.min(state.stats.hpMax, state.stats.hp + heal);
    pushCombat(`你释放${skill.name}，恢复${heal}点气血。`);
    applyEffects(skill.effects, skill.name);
    afterHeroAction();
    return;
  }
  let damage = Math.max(1, Math.round((state.stats.attack * skill.power + passiveBonus) - enemy.defense));
  if (Math.random() * 100 < state.stats.crit) {
    damage = Math.round(damage * 1.8);
    pushCombat(`暴击！${skill.name}打出了${damage}点伤害。`);
  } else {
    pushCombat(`你释放${skill.name}，造成${damage}点伤害。`);
  }
  enemy.hp -= damage;
  if (skill.control && Math.random() * 100 < controlChance(skill)) {
    enemy.statuses[skill.control] = 1;
    pushCombat(`${enemy.name}陷入${skill.control}1回合。`);
  }
  applyEffects(skill.effects, skill.name);
  afterHeroAction();
}

function basicAttack() {
  if (!state.combat) return;
  logToFile("combat_click", { kind: "basic", weapon: state.equipment.weapon?.name, combat: Boolean(state.combat) });
  if (state.combat.heroStatuses["眩晕"] || state.combat.heroStatuses["冰冻"]) {
    pushCombat("你被控住了，普攻也打不出来。");
    tickCombatCooldowns();
    enemyTurn();
    renderAll();
    return;
  }
  if (state.combat.heroStatuses["缴械"]) {
    pushCombat("你被缴械了，普通攻击暂时不可用。");
    tickCombatCooldowns();
    enemyTurn();
    renderAll();
    return;
  }
  const enemy = state.combat.enemy;
  const weapon = state.equipment.weapon;
  const damage = Math.max(1, Math.round(state.stats.attack + passiveDamageBonus() * 0.6 - enemy.defense));
  enemy.hp -= damage;
  pushCombat(`你用${weapon?.name || "拳头"}普攻，造成${damage}点伤害。`);
  afterHeroAction();
}

function afterHeroAction() {
  const enemy = state.combat.enemy;
  if (enemy.hp <= 0) {
    winCombat();
    return;
  }
  enemyTurn();
  if (!state.combat) return;
  if (state.combat.enemy.hp <= 0) {
    winCombat();
    return;
  }
  tickCombatCooldowns();
  state.combat.turn += 1;
  renderAll();
}

function enemyTurn() {
  const enemy = state.combat.enemy;
  if (enemy.statuses["眩晕"] || enemy.statuses["冰冻"]) {
    pushCombat(`${enemy.name}被控住了，怒而罚站。`);
    tickStatuses(enemy.statuses);
    return;
  }
  const usableIndex = state.combat.enemySkillCd.findIndex((cd) => cd <= 0);
  const enemySkill = usableIndex >= 0 ? enemy.skills[usableIndex] : null;
  const guard = state.combat.heroGuard || 0;
  let damage = Math.max(1, Math.round((enemy.attack * (enemySkill?.power || 1)) - state.stats.defense - guard));
  state.combat.heroGuard = 0;
  if (Math.random() * 100 < state.stats.dodge) {
    pushCombat(`你一个滑步躲开，${enemy.name}看起来更生气了。`);
    return;
  }
  state.stats.hp -= damage;
  if (enemySkill) {
    state.combat.enemySkillCd[usableIndex] = enemySkill.cooldown;
    pushCombat(`${enemy.name}施展${enemySkill.name}，造成${damage}点伤害。`);
    if (enemySkill.control) {
      state.combat.heroStatuses[enemySkill.control] = 1;
      pushCombat(`你陷入${enemySkill.control}。`);
    }
  } else {
    pushCombat(`${enemy.name}反击，造成${damage}点伤害。`);
  }
  if (state.stats.counter > 0) {
    const reflected = Math.round(damage * state.stats.counter / 100);
    enemy.hp -= reflected;
    pushCombat(`反伤弹回${reflected}点。`);
  }
  tickStatuses(enemy.statuses);
  tickStatuses(state.combat.heroStatuses);
  if (state.stats.hp <= 0) {
    if (tryDeathSave(`你被${enemy.name}打到眼前一黑。`)) return;
    die({ title: "斗法失败", description: `你被${enemy.name}打到眼前一黑。` });
  }
}

function tickCombatCooldowns() {
  if (!state.combat) return;
  state.combat.skillCd = state.combat.skillCd.map((cd) => Math.max(0, cd - 1));
  state.combat.enemySkillCd = state.combat.enemySkillCd.map((cd) => Math.max(0, cd - 1));
}

function tryDeathSave(reason) {
  if (!state.usedDeathSaves) state.usedDeathSaves = [];
  const sources = [
    ...state.talents.map((entry) => ({ type: "词条", entry })),
    ...state.skills.map((entry) => ({ type: "技能", entry })),
    ...Object.values(state.equipment).filter(Boolean).map((entry) => ({ type: "装备", entry })),
    ...state.inventory.map((entry) => ({ type: "物品", entry }))
  ];
  const source = sources.find(({ entry }) => {
    const key = entry.id || entry.name;
    const text = `${entry.name || ""}${entry.description || ""}${entry.downside || ""}`;
    return !state.usedDeathSaves.includes(key) && /(复生|重生|不死|保命|死亡时|续命|护主)/.test(text);
  });
  if (!source) return false;
  const key = source.entry.id || source.entry.name;
  state.usedDeathSaves.push(key);
  state.stats.hp = Math.max(1, Math.round(state.stats.hpMax * 0.35));
  state.stats.mp = Math.max(0, Math.round(state.stats.mpMax * 0.25));
  state.risks.因果 += 8;
  pushCombat(`${source.type}「${source.entry.name}」触发保命：${reason} 但你硬是续了一口气。`);
  addLog(`${source.type}「${source.entry.name}」触发保命，气血恢复到 ${state.stats.hp}。`, "system");
  return true;
}

function tickStatuses(statuses) {
  for (const key of Object.keys(statuses)) {
    statuses[key] -= 1;
    if (statuses[key] <= 0) delete statuses[key];
  }
}

function passiveDamageBonus() {
  return state.skills
    .filter((skill) => skill.mode === "passive")
    .reduce((sum, skill) => sum + Number(skill.power || 0) * 3, 0);
}

function winCombat() {
  beginLogBatch();
  const enemy = state.combat.enemy;
  pushCombat(`${enemy.name}倒下了，临倒前的表情像是在举报你开挂。`);
  const rewards = enemy.rewards || {};
  if (rewards.xp) gainXp(Number(rewards.xp));
  if (rewards.stones) state.stones += Number(rewards.stones);
  for (const item of rewards.items || []) addItem(normalizeItem(item));
  const victoryLog = [...state.combat.log];
  state.combat = null;
  state.lastCombatResult = {
    type: "victory",
    title: "斗法胜利",
    text: `你击败了${enemy.name}。奖励已结算，可以离开战场。`,
    log: victoryLog
  };
  state.currentEvent = {
    title: "斗法胜利",
    mode: "主动",
    type: "战斗",
    scene: "战后",
    text: `你击败了${enemy.name}。战场已经安静下来，战利品和后续线索都还在现场。`,
    entities: normalizeEntities([
      { id: "defeated-enemy", name: enemy.name, type: "敌人", status: "已击败，可搜刮", description: enemy.description || "刚被你打倒的敌人。" },
      ...((rewards.items || []).map((item, index) => ({
        id: `loot-${index}`,
        name: typeof item === "string" ? item : item.name,
        type: "战利品",
        status: "可搜刮",
        description: typeof item === "string" ? "敌人身上可能携带的战利品。" : item.description
      })))
    ]),
    options: [
      { id: "loot", label: "搜刮战利品", intent: "搜刮战利品", risk: "中" },
      { id: "goal", label: "继续近期目标", intent: "沿着近期目标继续", risk: "中" },
      { id: "random", label: "随机前进", intent: "随机前进", risk: "离谱" }
    ]
  };
  rememberEventEntities(state.currentEvent);
  addLog(`斗法胜利：击败${enemy.name}。`, "notice");
  renderAll();
  showTab("combat");
  saveLocal();
}

function pushCombat(text) {
  if (!state.combat) return;
  state.combat.log.unshift(text);
  state.combat.log = state.combat.log.slice(0, 80);
}

function die(death) {
  const title = death.title || "身死道消";
  const description = death.description || death.reason || "你死了，死得很有节目效果。";
  state.codex.deaths.unshift(`${title}: ${description}`);
  state.codex.endings.unshift(title);
  addLog(`${title}：${description}`, "death");
  state.currentEvent = {
    title,
    mode: "被动",
    type: "死亡",
    scene: "终局",
    text: description,
    options: [{ id: "restart", label: "重开一世", intent: "restart", risk: "低" }]
  };
  state.lastCombatResult = {
    type: "defeat",
    title,
    text: description,
    log: state.combat?.log ? [...state.combat.log] : []
  };
  state.combat = null;
  renderAll();
  showTab("combat");
  saveLocal();
}

async function allocateGrowth() {
  if (state.pendingGrowthStages <= 0) return alert("没有积攒的阶段成长。");
  const intent = els.growthInput.value.trim();
  if (!intent) return alert("说说你想怎么变强。");
  beginLogBatch();
  const schema = {
    explanation: "解释",
    statChanges: [{ key: "attack", value: 1, op: "add" }],
    risks: []
  };
  const result = await deepSeekJson("根据玩家积攒的阶段成长次数和分配意图，给出一次性合理属性提升。不要提固定点数；积攒越多提升越明显。幸运、寿元、魅力、声望要谨慎。", {
    pendingGrowthStages: state.pendingGrowthStages,
    intent,
    state: stateSummary()
  }, schema);
  const spent = state.pendingGrowthStages;
  state.pendingGrowthStages = 0;
  for (const change of result.statChanges || []) applyStatChange(change);
  for (const risk of result.risks || []) applyRiskChange(risk);
  addLog(sanitizeText(result.explanation || `你把积攒的 ${spent} 次阶段成长一次用完，感觉自己确实变强了一点。`), "system");
  els.growthInput.value = "";
  renderAll();
}

function sellItem(id) {
  beginLogBatch();
  const index = state.inventory.findIndex((item) => item.id === id);
  if (index < 0) return;
  const [item] = state.inventory.splice(index, 1);
  state.stones += item.value;
  addLog(`卖出${item.name}，获得${item.value}灵石。`, "system");
  renderAll();
}

function useItem(id) {
  beginLogBatch();
  const index = state.inventory.findIndex((entry) => entry.id === id);
  const item = state.inventory[index];
  if (!item) return;
  if (item.fragmentNeeded) {
    studyFragment(item);
    renderAll();
    saveLocal();
    return;
  }
  const category = item.category;
  if (category === "材料") {
    const reason = item.useHint || "材料不能直接使用，需要在事件、突破、炼器、炼丹或交易中消耗。";
    addLog(`无法使用${item.name}：${reason}`, "system");
    alert(reason);
    return;
  }
  if (category === "功法") {
    if (!learnManual(item)) return;
    state.inventory.splice(index, 1);
  } else if (itemTeachesSkill(item)) {
    if (!replaceSkillFromItem(item)) return;
    state.inventory.splice(index, 1);
  } else if (category === "武器" || category === "法衣" || category === "法宝" || category === "奇物") {
    const slot = category === "武器" ? "weapon" : category === "法衣" ? "armor" : "treasure";
    const old = state.equipment[slot];
    state.equipment[slot] = item;
    state.inventory.splice(index, 1);
    if (old) state.inventory.push(old);
    applyEffects(item.effects, item.name);
    addLog(`已装备${item.name}${old ? `，替下${old.name}` : ""}。${item.useHint || item.description}`, "system");
  } else if (["丹药", "药品", "符箓"].includes(category)) {
    applyEffects(item.effects, item.name);
    applyEffects(inferConsumableEffects(item), item.name);
    state.inventory.splice(index, 1);
    addLog(`使用${item.name}。${item.useHint || item.description}`, "system");
  } else {
    const reason = item.useHint || "这东西暂时只能在事件里发挥作用，不能直接点了生效。";
    addLog(`无法直接使用${item.name}：${reason}`, "system");
    alert(reason);
    return;
  }
  renderAll();
  saveLocal();
}

function studyFragment(item) {
  item.fragmentProgress = Math.min(item.fragmentNeeded, Number(item.fragmentProgress || 0) + 1);
  if (item.fragmentProgress >= item.fragmentNeeded) {
    item.name = item.name.replace(/残篇|残页|残缺|碎片|残卷/g, "完整本");
    item.description = item.description
      .replace(/残篇|残页|残缺|碎片|残卷/g, "完整本")
      .replace(/补全后|若补全|还需.*?才能/g, "现在可以");
    item.useHint = "已补全，可以正常使用或在事件中发挥完整效果。";
    delete item.fragmentNeeded;
    delete item.fragmentProgress;
    addLog(`你补全了${item.name}。`, "notice");
  } else {
    addLog(`研究${item.name}：进度 ${item.fragmentProgress}/${item.fragmentNeeded}，再推进一次相关行动即可补全。`, "system");
  }
}

function inferConsumableEffects(item) {
  const existingKeys = new Set((item.effects || []).map((effect) => normalizeEffect(effect)?.key).filter(Boolean));
  const inferred = [];
  const text = `${item.name || ""} ${item.description || ""} ${item.useHint || ""}`;
  for (const parsed of text.matchAll(/(?:恢复|回复|回)\s*(\d+)\s*点?\s*(气血|生命|血量|灵力|法力|蓝量)/g)) {
    const amount = Number(parsed[1]);
    const key = normalizeStatKey(parsed[2]);
    if (!key || existingKeys.has(key)) continue;
    inferred.push({ kind: "stat", key, value: amount, op: "add" });
  }
  for (const parsed of text.matchAll(/(气血|生命|血量|灵力|法力|蓝量)\s*[+＋]\s*(\d+)/g)) {
    const key = normalizeStatKey(parsed[1]);
    const amount = Number(parsed[2]);
    if (!key || existingKeys.has(key)) continue;
    inferred.push({ kind: "stat", key, value: amount, op: "add" });
  }
  return inferred;
}

function renderAll() {
  if (!state) return;
  sanitizeRuntimeState();
  renderStats();
  renderEvent();
  renderTalents();
  renderEquipment();
  renderInventory();
  renderGrowth();
  renderCodex();
  renderCombat();
}

function sanitizeRuntimeState() {
  for (const [key, value] of Object.entries(state.stats || {})) {
    if (!Number.isFinite(Number(value))) {
      const fallback = key === "hp" ? state.stats.hpMax : key === "mp" ? state.stats.mpMax : key.endsWith("Max") ? 60 : 0;
      state.stats[key] = Number(fallback) || 0;
      addLog(`数值修正：${statLabel(key)}出现异常，已修复为${state.stats[key]}。`, "notice");
    }
  }
  state.stats.hp = Math.min(state.stats.hpMax, Math.max(0, state.stats.hp));
  state.stats.mp = Math.min(state.stats.mpMax, Math.max(0, state.stats.mp));
  state.skills = (state.skills || []).map(normalizeSkill).filter(isCombatSkill).slice(0, 4);
  while (state.skills.length < 4) state.skills.push(defaultCombatSkill(state.skills.length));
}

function renderStats() {
  els.playerName.textContent = state.name;
  els.avatarPixel.textContent = state.name.slice(0, 1) || "修";
  els.realmText.textContent = `${realms[state.realmIndex]} · ${stages[state.stageIndex]}`;
  els.hpBar.style.width = `${pct(state.stats.hp, state.stats.hpMax)}%`;
  els.mpBar.style.width = `${pct(state.stats.mp, state.stats.mpMax)}%`;
  els.xpBar.style.width = `${pct(state.xp, state.xpMax)}%`;
  els.hpText.textContent = `${Math.max(0, state.stats.hp)}/${state.stats.hpMax}`;
  els.mpText.textContent = `${Math.max(0, state.stats.mp)}/${state.stats.mpMax}`;
  els.xpText.textContent = `${state.xp}/${state.xpMax}`;
  const statKeys = ["attack", "defense", "spirit", "comprehension", "root", "luck", "charm", "reputation", "lifespan"];
  const labels = { attack: "攻", defense: "防", spirit: "神识", comprehension: "悟", root: "根", luck: "运", charm: "魅", reputation: "声望", lifespan: "寿元" };
  els.miniStats.innerHTML = [
    `<div class="stat-pill">年龄：${state.age} / 第${state.day}天</div>`,
    `<div class="stat-pill">功法：${state.manual?.current?.name || "无"}</div>`,
    ...statKeys.map((key) => `<div class="stat-pill">${labels[key]}：${state.stats[key]}</div>`)
  ].join("");
  els.riskList.innerHTML = Object.entries(state.risks).map(([key, value]) => `<div class="risk-pill">${key}：${value}</div>`).join("");
  els.currentGoal.textContent = state.goal || "暂无目标，世界会随便安排你。";
  els.goalInput.value = state.goal || "";
}

function renderEvent() {
  const event = state?.currentEvent;
  if (!event) return;
  els.eventMeta.textContent = `${event.mode} · ${event.type} · ${event.scene}`;
  els.eventTitle.textContent = event.title;
  els.eventText.textContent = event.text;
  const extra = [];
  if (event.type === "死亡") {
    extra.push(`<button class="choice-btn" data-special="restart">重开一世</button>`);
  } else if (state.stageIndex === stages.length - 1 && state.xp >= state.xpMax) {
    extra.push(`<button class="choice-btn primary-btn" data-special="breakthrough">开始突破 / 自创塑形</button>`);
  }
  els.choices.innerHTML = [
    ...(event.options || []).map((choice) => `<button class="choice-btn" data-choice="${choice.id}">${choice.label}<br><small>风险：${choice.risk || "中"}</small></button>`),
    ...extra
  ].join("");
}

function renderTalents() {
  els.talentList.innerHTML = state.talents.map((t) => `<span class="tag rarity-${t.rarity}">${rarityName[t.rarity]}·${t.name}</span>`).join("");
}

function renderEquipment() {
  const entries = [
    ["武器", state.equipment.weapon],
    ["法衣", state.equipment.armor],
    ["法宝", state.equipment.treasure],
    ["功法", state.manual?.current]
  ];
  els.equipList.innerHTML = `${entries.map(([label, item]) => `
    <div class="item-card ${item ? `rarity-${item.rarity}` : ""}">
      <strong>${label}：${item?.name || "无"}</strong>
      <small>${item?.description || "空位，风吹得很响。"}</small>
    </div>
  `).join("")}
  ${state.skills.slice(0, 4).map((s, i) => `<div class="skill-card rarity-${s.rarity}"><strong>${i + 1}. ${s.name}</strong><small>${s.mode === "passive" ? "被动" : `CD ${s.cooldown} / 灵力 ${s.cost}`} · ${s.description}</small></div>`).join("")}`;
}

function renderInventory() {
  els.bagCap.textContent = `${state.inventory.length}/${state.bagCapacity} · 灵石 ${state.stones}`;
  els.inventoryGrid.innerHTML = state.inventory.length ? state.inventory.map((item) => `
    <div class="item-card rarity-${item.rarity}">
      <strong>${rarityName[item.rarity]} · ${item.name}</strong>
      <small>${item.category} · ${item.realm} · 价值 ${item.value} 灵石</small>
      <p>${item.description}</p>
      <small>${itemUseHint(item)}</small>
      <div class="item-actions">
        <button data-use="${item.id}">${itemActionLabel(item)}</button>
        <button data-sell="${item.id}">卖出</button>
      </div>
    </div>
  `).join("") : `<div class="item-card">背包空空，穷得很立体。</div>`;
}

function itemActionLabel(item) {
  if (item.fragmentNeeded) return "研究残篇";
  if (item.category === "功法") return "学习功法";
  if (itemTeachesSkill(item)) return "学习武技";
  if (["武器", "法衣", "法宝", "奇物"].includes(item.category)) return "装备";
  if (["丹药", "药品", "符箓"].includes(item.category)) return "使用";
  return "查看原因";
}

function itemUseHint(item) {
  if (item.fragmentNeeded) return `高阶残篇进度 ${item.fragmentProgress || 0}/${item.fragmentNeeded}，最多两次相关行动补全。`;
  if (item.category === "材料") return item.useHint || "材料需在事件/突破/炼器/交易中使用，不能直接点。";
  if (item.category === "功法") return canLearnManual(item).reason;
  if (itemTeachesSkill(item)) return "可学习为武技，并选择 1-4 号技能位进行替换。";
  return item.useHint || "可尝试使用，具体效果会写入日志。";
}

function renderGrowth() {
  const shapes = [
    ["筑基道基", state.shapes.foundation],
    ["金丹丹相", state.shapes.core],
    ["化神对象", state.shapes.deification],
    ["合体对象", state.shapes.fusion]
  ];
  els.shapeChain.innerHTML = shapes.map(([label, shape]) => `
    <div class="shape-item">
      <strong>${label}：${shape?.name || "未塑形"}</strong>
      <small>${shape?.description || "等你脑洞开门。"}</small>
    </div>
  `).join("");
  els.pointsText.textContent = `积攒阶段成长：${state.pendingGrowthStages || 0} 次。输入愿望后会一次用完，不按固定点数分配。`;
}

function renderCodex() {
  const groups = [
    ["词条", state.codex.talents],
    ["物品", state.codex.items],
    ["技能", state.codex.skills],
    ["事件", state.codex.events],
    ["NPC", state.codex.npcs],
    ["塑形", state.codex.shapes],
    ["死法", state.codex.deaths],
    ["结局", state.codex.endings]
  ];
  els.codexList.innerHTML = groups.map(([title, list]) => `
    <div class="codex-item">
      <strong>${title}</strong>
      <small>${(list || []).slice(0, 24).join("、") || "暂无记录"}</small>
    </div>
  `).join("");
}

function renderCombat() {
  const combat = state?.combat;
  if (!combat) {
    const result = state?.lastCombatResult;
    els.combatEnemy.textContent = result?.type === "victory" ? "已击败" : result?.type === "defeat" ? "斗法失败" : "暂无敌人";
    els.combatLog.innerHTML = result ? `
      <div class="combat-result ${result.type}">
        <h2>${result.title}</h2>
        <p>${result.text}</p>
        <button data-leave-combat>离开战场</button>
      </div>
      ${(result.log || []).map((line) => `<div class="log-entry">${line}</div>`).join("")}
    ` : "没有斗法。你甚至可以假装自己很和平。";
    els.combatHeroHp.style.width = `${pct(state?.stats.hp || 0, state?.stats.hpMax || 1)}%`;
    els.combatEnemyHp.style.width = "0%";
  } else {
    els.combatHero.textContent = state.name;
    els.combatEnemy.textContent = combat.enemy.name;
    els.combatHeroHp.style.width = `${pct(state.stats.hp, state.stats.hpMax)}%`;
    els.combatEnemyHp.style.width = `${pct(combat.enemy.hp, combat.enemy.hpMax)}%`;
    els.combatLog.innerHTML = combat.log.map((line) => `<div class="log-entry">${line}</div>`).join("");
  }
  const activeSkills = (state?.skills || []).slice(0, 4);
  els.skillGrid.innerHTML = `
    <button class="skill-card" data-basic ${!combat ? "disabled" : ""}>普通攻击<small>固定武器：${state?.equipment.weapon?.name || "拳头"}</small></button>
    ${activeSkills.map((skill, index) => {
      const cd = combat ? (combat.skillCd[index] || 0) : 0;
      const disabledReason = !combat ? "没有正在进行的斗法" : skill.mode === "passive" ? "被动技能自动生效，不能点击" : cd > 0 ? `冷却中：还剩 ${cd}` : "可点击释放";
      return `
      <button class="skill-card rarity-${skill.rarity}" data-skill="${index}" title="${disabledReason}" ${!combat || skill.mode === "passive" || cd > 0 ? "disabled" : ""}>
        ${skill.name}
        <small>${skill.mode === "passive" ? "被动生效" : `CD ${cd}/${skill.cooldown} · 灵力 ${skill.cost}`} · ${disabledReason}</small>
      </button>`;
    }).join("")}
  `;
}

function renderLog() {
  const logs = state?.log || [];
  const latestBatch = state?.logBatch || 0;
  const latest = logs.filter((entry) => entry.batch === latestBatch);
  const all = logs;
  els.logPanel.innerHTML = `
    <div class="log-section-title">上一轮信息</div>
    ${latest.length ? latest.map(renderLogEntry).join("") : `<div class="log-entry">暂无新的结算信息。</div>`}
    <div class="log-section-title">完整历史</div>
    ${all.length ? all.map(renderLogEntry).join("") : `<div class="log-entry">暂无历史。</div>`}
  `;
}

function renderLogEntry(entry) {
  return `<div class="log-entry ${entry.type || ""}">[${entry.time}] ${entry.text}</div>`;
}

function showTab(name) {
  if (state?.combat && name !== "combat") {
    addLog("斗法进行中，不能离开战场。", "notice");
    name = "combat";
  }
  document.querySelectorAll(".top-tabs button").forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === name));
  document.querySelectorAll(".tab-view").forEach((tab) => tab.classList.add("hidden"));
  $(`${name}Tab`).classList.remove("hidden");
}

function saveLocal() {
  if (state) localStorage.setItem("text-cultivation-save-0.1", JSON.stringify(state));
}

function loadLocal() {
  const raw = localStorage.getItem("text-cultivation-save-0.1");
  if (!raw) return alert("没有本地存档。");
  state = JSON.parse(raw);
  els.bootPanel.classList.add("hidden");
  els.gamePanel.classList.remove("hidden");
  renderAll();
}

function restart() {
  if (!confirm("确定重开？本局没有传承，只留图鉴在导出的存档里。")) return;
  localStorage.removeItem("text-cultivation-save-0.1");
  location.reload();
}

function exportSave() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `文字修仙-${state.name}-0.1.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function pct(value, max) {
  return Math.max(0, Math.min(100, (Number(value) / Math.max(1, Number(max))) * 100));
}

function short(text, len) {
  return text.length > len ? `${text.slice(0, len)}...` : text;
}

function unique(list) {
  return [...new Set((list || []).filter(Boolean))];
}

function uniqueByName(list) {
  const seen = new Set();
  return (list || []).filter((entry) => {
    const key = entry?.name || entry?.id;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function setTheme(theme) {
  const value = theme === "light" ? "light" : "dark";
  document.body.dataset.theme = value;
  document.querySelectorAll("[data-theme-pick]").forEach((button) => {
    button.classList.toggle("active", button.dataset.themePick === value);
  });
  localStorage.setItem("text-cultivation-theme", value);
}

document.addEventListener("click", async (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.dataset.tab) showTab(target.dataset.tab);
  if (target.dataset.talent) {
    const id = target.dataset.talent;
    if (selectedTalentIds.has(id)) selectedTalentIds.delete(id);
    else if (selectedTalentIds.size < talentPickCount) selectedTalentIds.add(id);
    renderTalentModal();
  }
  if (target.dataset.choice) {
    const choice = state.currentEvent.options.find((entry) => entry.id === target.dataset.choice);
    if (choice?.intent === "restart") restart();
    else if (choice?.intent === "__next_random") await generateEvent("事件结束后，玩家选择随机进入下一事件。");
    else if (choice?.intent === "__next_goal") await generateEvent(state.goal || "事件结束后，玩家还没设目标，只能随机给一个新事件。");
    else await resolveAction(choice?.intent || choice?.label || "行动", "系统选项");
  }
  if (target.dataset.special === "breakthrough") await startBreakthrough();
  if (target.dataset.special === "restart") restart();
  if (target.dataset.skill !== undefined) useSkill(Number(target.dataset.skill));
  if (target.dataset.basic !== undefined) basicAttack();
  if (target.dataset.leaveCombat !== undefined) {
    state.lastCombatResult = null;
    showTab("event");
    renderAll();
    saveLocal();
  }
  if (target.dataset.sell) sellItem(target.dataset.sell);
  if (target.dataset.use) useItem(target.dataset.use);
});

els.startBtn.addEventListener("click", generateTalents);
els.rerollBtn.addEventListener("click", generateTalents);
els.confirmTalentsBtn.addEventListener("click", confirmTalents);
els.loadBtn.addEventListener("click", loadLocal);
els.customBtn.addEventListener("click", async () => {
  const text = els.customInput.value.trim();
  if (!text) return;
  els.customInput.value = "";
  if (state.currentEvent?.ended) {
    state.goal = text;
    await generateEvent(`事件结束后，玩家输入新的发展方向：${text}`);
  } else {
    await resolveAction(text, "自由输入");
  }
});
els.saveGoalBtn.addEventListener("click", () => {
  state.goal = els.goalInput.value.trim();
  addLog(state.goal ? `近期目标更新：${state.goal}` : "你暂时放空了目标。", "system");
  renderAll();
  saveLocal();
});
els.randomBtn.addEventListener("click", () => generateEvent("玩家选择随机前进，不参考目标也可以突然歪到目标上。"));
els.saveBtn.addEventListener("click", () => {
  saveLocal();
  alert("已保存到浏览器本地。");
});
els.resetBtn.addEventListener("click", restart);
els.growthBtn.addEventListener("click", allocateGrowth);
els.exportBtn.addEventListener("click", exportSave);
els.scatterManualBtn.addEventListener("click", scatterManual);
document.querySelectorAll("[data-theme-pick]").forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.themePick));
});
els.promptBtn.addEventListener("click", () => {
  els.promptText.textContent = latestPromptBundle || systemPrompt();
  els.promptModal.classList.remove("hidden");
});
els.closePromptBtn.addEventListener("click", () => els.promptModal.classList.add("hidden"));

checkStatus();
setTheme(localStorage.getItem("text-cultivation-theme") || "dark");
