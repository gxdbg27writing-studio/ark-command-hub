# ARK 指令终端 · 实施计划

> 原则：先出计划再执行；需求同步到仓库文档；每个功能经完整测试通过后才算交付。

## 1. 技术选型

| 项 | 选择 | 理由 |
| --- | --- | --- |
| 框架 | Vue 3.5（`<script setup>` + Composition API） | 与用户既有项目 `biz-track-map-player` 一致，开发效率高 |
| 语言 | TypeScript 5.7（strict） | 数据类型多（指令/物品/生物/连招/词典），静态检查能提前发现字段错误 |
| 构建 | Vite 6 + `vite-plugin-singlefile` | 开发热更新快；产物内联成单个 HTML，可直接 `file://` 离线打开 |
| 路由 | vue-router 4，hash 模式 | 单文件离线打开不依赖服务端 rewrite；深链接 `#/commands?cat=dino` 可用 |
| 样式 | 原生 CSS + CSS 变量（HUD 深空青黑主题） | 不引入 UI 库，包体小、视觉可控 |
| 状态 | Vue `reactive` + `localStorage` | 收藏/最近/计数/音效均本地持久化，无后端 |
| 图标 | 自绘内联 SVG（`AppIcon.vue`） | 满足“真实图标资源，不用文字符号代替”的偏好，离线无外链 |
| 音效 | WebAudio 合成短音 | 无需音频素材文件，可一键静音 |
| 单测 | Vitest 3 | 与 Vite 共用配置，开箱即用 |
| UI 验收 | `shot.py`（CDP + 页面内 JS 断言）+ 截图目检 | 本机 Python 无 playwright 包，shot.py 可驱动系统 Chrome；截图目检不能只看功能 |

## 2. 数据迁移

1. 用 Python 从旧交付 `ARK方舟进化指令大全.html` 截取 `const DATA = {...}`，导出 `src/data/ark-data.json`（约 219 KB）。
2. 结构：`cmds[cat,name,code,desc,tag]` × 170；`items[cat,enName,code,zhAlias]` × 2213；`dinos[cn,en,cls,saddle,note]` × 207；`quick[{title,desc,cmds[]}]` × 16；`faq[q,a]` × 12；`glossary[en,zh,note]` × 23；`attr[en,zh]` × 12。
3. `src/data/index.ts` 负责把元组转成带 `id`、`search`、`cmd` 等字段的领域对象，并导出分类元数据与统计。

## 3. 页面与模块拆分

```
src/
├─ main.ts / App.vue / router/index.ts / types.ts
├─ styles/main.css
├─ data/{ark-data.json,index.ts}
├─ components/{AppIcon,CopyButton,StarButton,ToastHost,BackgroundFx,CommandPalette,ManualCopyModal}.vue
├─ views/{Dashboard,Commands,Items,Creatures,Combos,Glossary,Favorites}View.vue
└─ utils/{entries,search,store,sound,toast,copy}.ts
```

## 4. 里程碑

| 阶段 | 内容 | 状态 |
| --- | --- | --- |
| M1 骨架与数据 | 建项目、装依赖、迁移 JSON、类型定义、路由与全局样式 | ✅ 完成 |
| M2 核心功能 | 7 个页面、全局命令面板、复制/收藏/最近/计数/音效、持久化、背景动效 | ✅ 完成 |
| M3 构建 | `vue-tsc + vite build` 产出单文件 `dist/index.html` | ✅ 完成 |
| M4 UI 验收 | 拆分 5 组页面内 JS 断言（100 项）并全部通过；桌面/移动截图逐页目检 | ✅ 完成 |
| M5 缺陷修复 | 修复复制失败兜底、前缀显示、移动端横向溢出、音效开关状态、`creatureDraft` 空指令等 | ✅ 完成 |
| M6 单测 | Vitest 23 条：数据完整性、搜索排序、指令文本、草稿、store 持久化与容错 | ✅ 完成 |
| M7 文档与仓库 | README、需求文档、计划、CHANGELOG、git 初始化与提交 | ✅ 完成 |

## 5. 验收方法

- **类型检查**：`npm run typecheck`
- **单元测试**：`npm test`（23 条，node 环境）
- **构建**：`npm run build` → `dist/index.html`
- **UI 自动化**：`npm run test:ui`（内部调用豆包 html skill 的 `shot.py`，逐组打开页面执行 `tests/ui_*.js` 并汇总失败项）
  - `ui_a_core.js`：首页统计/入口/FAQ、命令面板 Ctrl+K/上下键/Enter 复制/Esc、指令库搜索/分类/多关键词/收藏/前缀/深链接/未知路由
  - `ui_b_items.js`：物品库首屏 60、中文名与英文副标、gfi 指令、分类 Weapons 与加载更多、代码搜索/空状态；生物库 207、霸王龙 GMSummon/鞍具、Alpha Rex 仅 Summon
  - `ui_c_combos_fav.js`：连招 16、整段/单行复制内容、词典 23+12、收藏夹多类型/移除/两步清空、音效开关、localStorage 持久化、最近复制
  - `ui_d_manual_copy.js`：不 stub 剪贴板，真实走“自动复制失败 → 手动复制面板”兜底路径（文本一致、自动全选、不计次、关闭按钮/Esc）
  - `ui_mobile.js`：底部导航、侧栏隐藏、无横向溢出、双列统计、面板搜索、物品库
- **视觉目检**：`tests/__screenshots__/` 下保留各页面截图（不入库）；逐张检查布局、配色、裁切与溢出后修复。

## 6. 验收中发现并修复的问题

| 问题 | 根因 | 修复 |
| --- | --- | --- |
| 离线未聚焦页面点击复制必定失败 | `navigator.clipboard.writeText` 要求页面聚焦，`execCommand` 同环境返回 false | 新增 `ManualCopyModal`：全选文本 + 快捷键提示 + 全选/完成/关闭，不计入复制次数 |
| `enablecheats` 被复制成 `cheat enablecheats ...` | `commandText` 只识别 `cheat` 前缀 | 规则改为「`cheat` 或 `enablecheats` 开头均不补前缀」，并补单测 |
| 指令卡片显示与复制文本不一致 | 卡片只对原本带 `cheat` 的数据高亮前缀 | 卡片统一按 `commandText` 逻辑展示，所见即所复制 |
| 物品库某些卡片显示 `cheat gfi PrimalItem_...` 与测试预期不一致 | 预期值写错，数据本身为 Wiki 完整类名 | 以数据为准修正断言，并补充 `PrimalItem_TekRifle` 单测 |
| 移动端指令库横向溢出 57px | 一条指令中文说明含超长英文示例路径，`overflow-wrap` 默认不拆 | 给 `.cc-desc`、`.dc-note`、`.cb-desc` 增加 `overflow-wrap: anywhere`；网格统一 `minmax(min(目标宽, 100%), 1fr)` 与 `minmax(0, 1fr)` 移动列 |
| 小屏顶栏搜索框挤压声音按钮 | ≤860px 仍保留 `.topbar-spacer` 与搜索最小宽度 | 小屏隐藏 spacer，`.crumb` 限宽，搜索框 `flex:1 1 auto; min-width:0` |
| 音效按钮 `on` 状态与 `state.sound` 相反 | 模板写成 `:class="{ on: !state.sound }"` | 改为 `on: state.sound`，与持久化一致 |
| 精英类鞍具草稿为空字符串 | `saddleCmd || tameCmd` 在精英类上均为空 | 回退顺序 `saddleCmd || tameCmd || wildCmd`，并加单测 |
| 整包 UI 验收脚本超时 | `shot.py --eval-file` 单次限时 10s | 拆分为 A/B/C/D + 移动端 5 份，`tests/run_ui.py` 汇总 |
