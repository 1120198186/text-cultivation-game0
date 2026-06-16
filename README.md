# 文字修仙 0.1 内测

这是 `框架.md` 的第一个可玩实现版本。  
0.1 的定位不是玩法稳定版，而是把框架中的核心功能尽量完整落地，供后续反复内测和改玩法。

## 启动方式

本游戏要求联网，并且必须配置 DeepSeek API Key。

推荐使用 Codex 自带 Node，不依赖系统 PATH：

```bash
cd /Users/zyy/Desktop/clawoutput/main/codex/text-cultivation-game
DEEPSEEK_API_KEY=你的DeepSeekKey /Users/zyy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node server.js
```

如果你的系统已经有 Node.js 和 npm，也可以：

```bash
cd /Users/zyy/Desktop/clawoutput/main/codex/text-cultivation-game
DEEPSEEK_API_KEY=你的DeepSeekKey npm start
```

然后打开：

```text
http://localhost:8787
```

可选环境变量：

```bash
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
PORT=8787
```

## 0.1 已实现

- DeepSeek 游戏导演：词条、事件、行动结果、突破任务链、塑形结果都由 DeepSeek 生成。
- 开局可选 `15 选 3`、`15 选 5`、`30 选 5`，不满意可重随。
- 开局词条比例固定：灰 10%，绿 30%，蓝 30%，紫 15%，金 5%，红 5%，黑 5%。
- 可切换暗色/亮色主题。
- 灰、绿、蓝、紫、金、红、黑色阶。
- 灰色为纯负面，但允许与红黑联动。
- 侧边栏近期目标：玩家可输入想发展的方向。
- 事件后可按目标前进，也可随机前进。
- 主动事件与被动事件结构。
- 自由输入行动：讲价、偷、抢、嘴炮、逃跑、追美人等都可输入。
- 背包容量随境界提升，所有物品都可卖灵石。
- 单一货币：灵石。
- 前端会过滤 DeepSeek 偶尔生成的其他货币名，统一为灵石。
- 境界：炼体、筑基、金丹、化神、合体、大乘、真仙、大罗金仙。
- 境界阶段：初期、中期、后期、巅峰、圆满。
- 阶段提升获得属性点，可用自然语言分配。
- 阶段成长会积攒，玩家一次许愿时全部使用，不按固定点数手动加。
- 一个阶段通常只能学一本普通功法；金色及以上或特殊功法可持续或突破限制。
- 支持散功，代价是降低两个大境界并损失资源、气血上限和心魔稳定性。
- 筑基、金丹、化神、合体自创塑形链。
- 突破不使用固定材料，由 DeepSeek 生成任务链。
- 斗法战斗：固定武器、普通攻击、四个技能位、主动/被动技能、冷却、灵力、敌人反击。
- 控制、禁术、普攻流、反伤流等可由技能和词条生成。
- 装备、法宝、法衣、功法、丹药、奇物等背包物品。
- 美人、NPC、偷盗、商会、宗门、乌龙等事件类型由 DeepSeek 动态生成。
- 图鉴：记录词条、物品、技能、事件、NPC、塑形、死法、结局。
- 本地存档与导出 JSON。
- 像素风 UI。
- DeepSeek 等待期间会显示小鲸鱼等待弹窗。
- 战斗前由 DeepSeek 写好敌人属性和技能，战斗中完全本地结算，不再调用 DeepSeek。
- 每局会生成 JSONL 日志，位置在 `text-cultivation-game/logs/session-*.jsonl`。出 bug 时把对应日志文件发给 Codex。

## 日志文件

游戏会把以下内容写入日志：

- DeepSeek 请求任务和上下文。
- DeepSeek 返回文本摘要。
- 玩家行动结果。
- 游戏日志。

日志目录：

```text
/Users/zyy/Desktop/clawoutput/main/codex/text-cultivation-game/logs/
```

文件名类似：

```text
session-1781450000000-abc123.jsonl
```

## 注意

- 这个版本没有离线可玩模式。DeepSeek 是游戏内容的核心。
- 由于内容由 AI 动态生成，偶尔可能返回格式不标准；前端会请求 DeepSeek 自动修复 JSON。
- API Key 不会发给浏览器页面，服务端只在本机代理转发请求。
- 0.1 重点是验证玩法可能性，不是数值平衡。
