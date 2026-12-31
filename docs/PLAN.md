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

---

## 7. v1.1.0 实施（2026-12-31）

### 里程碑

| 阶段 | 内容 | 状态 |
| --- | --- | --- |
| M1 基础 | 版本 1.1.0 与 `__APP_VERSION__` 注入；更新系统 `update.ts` + `UpdateModal.vue`；原创 `ArkLogo` 与 favicon/PWA 图标；免责声明组件 + `/about` | ✅ 完成 |
| M2 指令 | 联网核对补充 11 条（总 181）；42 条零基础成品指令；`/generator` 四标签；指令/物品/生物卡片示例与调参入口；零基础引导条 | ✅ 完成 |
| M3 指南 | `/guide`：新手教程（开局 5 步、Host Settings 12 项、3 套预设、存档备份、FAQ）+ 性能优化（`stat fps`、15 项画质、3 档配置、启动项、回滚） | ✅ 完成 |
| M4 UI | 9 项导航与首页模块；并排卡片等高；奇数尾项居中；间距与垂直对齐；移动端导航与顶栏版本按钮 | ✅ 完成 |
| M5 部署 | `ci.yml`、`deploy-pages.yml`、Pages 配置、发布流程文档 | ✅ 工作流完成；Pages 开启与 `main` 发布待确认 |
| M6 验收 | 单测 36、UI 190（含新功能 38 + 布局审计 43）、截图目检、文档更新 | ✅ 完成 |
| M7 发布 | 推送 `dev`、`v1.1.0` 标签、GitHub Release 全套资产、部署 `main` 并验证线上地址 | ⏳ 待用户确认发布 |

### 验收方法（v1.1.0）

- `npm run typecheck`：0 错误。
- `npm test`：3 个文件 36 条，新增 `tests/unit/v110.spec.ts` 覆盖：
  - `parseVersion` / `compareVersion`（含 `v` 前缀、1.10 > 1.9、相等/旧版）；
  - `normalizeRelease` 与 `plainNotes`（Markdown 清理、HTML 不注入执行）；
  - `checkForUpdate`：hasUpdate、upToDate、404 noRelease、500 networkError、断网/超时降级、6 小时缓存命中与过期/force 刷新；
  - 数据：`supplementalCount = 11`、`stats.commands = 181`、首词去重、42 条成品指令字段完整、前缀合法、除 `r01` 外无占位符、关键命令文本与物品/生物数据一致。
- `npm run build`：`dist/index.html` 559.34 kB（gzip 170.10 kB）。
- `npm run test:ui`（7 组 190 项，全部 PASS）：
  - `ui_e_features.js`（38）：Logo 与 favicon、首页提示条可关闭、页脚免责与仓库链接、9 项导航；指令助手默认 42 条、零基础说明、展开详解字段、复制内容、场景筛选 9 条、搜索金属锭；场景向导整套复制多行；指令装配必填校验/非法数字拦截/生成与复制；物品调参 `gfi ... 5 2 0`、生物调参 GMSummon 与野生 Summon；指南两标签关键内容；关于页免责与数据来源；更新弹窗 mock GitHub Release（新版本识别、说明与资产、发布页入口、关闭）、断网降级后首页正常。
  - `ui_layout.js`（43）：首页无横向溢出、Hero 按钮等高、统计卡/快速入口/分类速览等高与间距、顶栏与提示条垂直居中、连招/指令/物品/生物/成品卡片等高与间距、指令（181）与生物（207）奇数尾项 X 轴居中、工具栏居中、场景向导 6 项、装配与调参两栏顶部对齐、指南预设与性能预设等高、宽表格容器内滚动、关于页信息卡等高、更新弹窗版本卡与按钮等高。
  - `ui_mobile.js`（23）：原 14 项更新指令数 181；新增 9 项底部导航可横向滚动且页面不溢出、顶栏版本按钮只显示一次 `v1.1.0`、搜索入口未被挤压、页脚免责可见、指令助手/指南/关于页无横向溢出且内容可读。
- 截图目检：桌面首页、指令助手（成品列表）与移动端首页（切片）已检查：Logo/图标正常、无白屏、无横向溢出、卡片间距与等高正常；移动端底部导航固定在视口底部（长截图中出现在画面中部属固定层截图现象），9 项可横向滑动。

### v1.1.0 发现并修复的问题

| 问题 | 根因 | 修复 |
| --- | --- | --- |
| 移动端顶栏版本按钮可能重复显示 `v1.1.0` | `UpdateModal.vue` ≤1080px 用 `::after` 显示版本号，`App.vue` ≤860px 又恢复原文字 | 模板文字包进 `.vb-label`，≤860px 隐藏标签、由 `::after` 单次显示 `v1.1.0` |
| 指令（181）/生物（207）等奇数条目最后一卡左对齐留空 | CSS Grid 自动排列不居中尾项 | 最后一张 `:nth-child(odd)` 跨列 `justify-self:center`，宽为半行；小屏恢复整行 |
| 连招库第一张卡带提示导致比其它卡高 | 提示放在第一张卡内部 | 提示移出为独立 `.hint-bar`，网格 `align-items:stretch`，卡片 `height:100%`、列表 `flex:1` |
| 旧数据统计多处硬编码 170 | 首页 Hero、按钮与模块文案写死旧数字 | 改为读取 `stats` 动态计数 |
| 误写不存在的 `ShowAdminManager` | 第三方页面误传，真实名为 `ShowMyAdminManager`（已存在） | 删除误写条目，按首词去重合并后实际新增 11 条 |
| 更新弹窗快速关闭在无头验收中仍可见 | 自动化等待时间短于 Vue Transition 收尾 | 验收等待增至 600ms；弹窗本身由 `v-if` 控制，真实交互正常 |
| `shot.py` 截图 `--eval` 修改 hash 后仍截到首页 | shot.py 先截图后执行 eval（工具行为） | 页面内功能由 `ui_e_features.js`/`ui_layout.js` 逐项验证，截图用于首屏目检，不影响交付 |

### 发布前检查（M7 待确认）

1. 在 `dev` 提交并推送本次 v1.1.0 改动，等待 CI 通过。
2. 用户确认发布后：管理员发起 `dev → main` 发布 PR 并合并；等待 Deploy Pages 成功。
3. 创建 `v1.1.0` 标签与 GitHub Release（`name` 和 `tag_name` 用 `v1.1.0`，正文取 CHANGELOG 1.1.0；上传单文件 `ark-command-hub-v1.1.0.html` 与 GitHub 自动源码包，确保全套资产）。
4. 验证线上页面与更新检查接口；将 `dev` 同步到 `main` 同一提交。
