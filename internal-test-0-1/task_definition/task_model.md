task_name: internal-test-0-1
surface_request: 制作文字修仙游戏 0.1 内测版，要求实现框架中的所有核心功能。
real_goal: 交付一个联网依赖 DeepSeek 的网页端文字修仙游戏，可用于玩法内测。
purpose: 验证 AI 随机叙事、自由输入、侧边栏目标、境界塑形、斗法、背包和图鉴是否能组成可玩循环。
task_type: engineering + product_design
deliverables:
  - index.html
  - styles.css
  - game.js
  - server.js
  - package.json
  - README.md
success_criteria:
  - 必须要求 DeepSeek API 才能游玩。
  - 开局抽 15 选 5。
  - DeepSeek 生成事件、行动结果、突破任务链、塑形结果。
  - 玩家可自由输入行动和近期目标。
  - 有背包、灵石、斗法、境界阶段、属性点、图鉴、存档。
  - 可通过本地服务在浏览器打开。
constraints:
  - 不做离线可玩兜底。
  - API Key 不应直接暴露到浏览器页面。
assumptions:
  - 用户会提供 DeepSeek API Key 并联网游玩。
  - 0.1 接受玩法和数值不稳定，但核心系统要完整接通。
main_risks:
  - DeepSeek 输出 JSON 偶发不合规。
  - 无 API Key 时无法验证真实 AI 内容。
  - AI 动态内容可能出现强度离谱，需要后续内测调参。
