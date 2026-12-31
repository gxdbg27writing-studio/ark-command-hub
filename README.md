# ARK 指令终端（ark-command-hub）

《ARK 方舟：生存进化》作弊指令 / 物品 / 生物 / 连招速查与新手辅助工具，**全中文释义、纯前端、免费公开、仅供个人学习与参考**。

> 在线版（GitHub Pages，随 `main` 发布自动更新）：<https://gxdbg27writing-studio.github.io/ark-command-hub/>
>
> 仓库：<https://github.com/gxdbg27writing-studio/ark-command-hub>

## v1.1.0 能做什么

- **181 条控制台指令**（9 大类，全部带中文说明与适用标签；v1.1.0 对照 ARK Wiki / Dododex / ARK Unity / Host Havoc 等重新核对，去重后新增 11 条）。
- **2213 件物品**（20 类，中文名 + 英文原名 + 完整 `gfi` 指令）与 **207 种生物**（GMSummon / Summon / 鞍具三条指令，精英类单独标记）。
- **16 套常用连招**、**23 条英文参数词典**、**12 个 LevelUp 属性**、**12 条生存手册 FAQ**。
- **指令助手（零基础友好）**：`/generator`
  - **新手成品**：42 条可直接复制的完整指令，覆盖开局起步、成长加点、资源装备、恐龙坐骑、基地世界、状态恢复 6 个场景；每条带用途、可直接复制的整段命令、逐段解释、操作步骤、关闭/恢复方法、版本与风险提示。除 `enablecheats <管理员密码>` 需替换密码外不含任何占位符。
  - **场景向导**：6 套现成方案（轻松开局、飞行坐骑、强力地面龙、建家搬家、补资源、恢复正常），整套复制直接执行。
  - **指令装配**：选任意原版指令，自动识别 `<参数>` 生成输入项与校验（数字/布尔/必填/非法字符拦截），自动补全 `cheat` 前缀且不重复。
  - **物品 / 生物调参**：按物品生成指定数量、品质的 `gfi`；按生物生成已驯服 / 野生 / 鞍具指令。
  - 指令库、物品库、生物库卡片均有「示例 / 去指令助手调参」入口。
- **新手教程 + 性能优化指南**：`/guide`
  - 新手教程：开启单人游戏 5 步、Host Settings 逐项说明、三套预设（轻松休闲 / 标准官服节奏 / 快速体验后期）、控制台与管理员权限、存档路径与备份恢复、FAQ。
  - 性能优化：`stat fps` 基准测试、ASE/ASA 差异、15 项画质设置与影响程度、三档配置（低配/核显、均衡、高配）、启动项（`-lowmemory`、`-nomansky`、`-sm4` / `-d3d10` 等）、非作弊性能测试命令、系统优化与回滚。
- **更新系统**：侧栏/顶栏版本按钮点击后从 GitHub Releases 获取最新正式版，显示新版本号、发布说明、下载资产与发布页入口；6 秒超时、6 小时缓存、断网安全降级，不影响离线使用。
- **原创 ARK Logo**：六边形方舟环 + 中央 A 形方尖碑 + 琥珀水晶 + 青绿信号点；侧栏、favicon、PWA 图标（192/512 PNG）、`public/logo.svg` 统一使用。
- **免费公开与免责声明**：首页提示条（可关闭）、全站页脚、`/about` 关于页与 `DISCLAIMER.md`，明确免费公开、仅供个人学习与参考、非官方、风险自负。
- **UI 整改**：首页模块、连招、指令、物品、生物、成品指令卡片同行等高；卡片网格 `gap ≥ 8/10px`；奇数尾项 X 轴居中；顶栏、工具栏、提示条垂直居中；移动端 9 项底部导航可横向滚动不溢出、顶栏版本按钮只显示一次版本号。

```
✓ vue-tsc --noEmit           0 错误
✓ Vitest                     3 files / 36 tests passed
✓ vite build                 dist/index.html ≈ 559 kB（gzip ≈ 170 kB）
✓ UI 验收                    7 组 190/190 通过，0 失败
```

## 离线单文件

`npm run build` 输出 `dist/index.html`（JS/CSS 全内联，约 559 KB，gzip 约 170 KB）。双击即可离线使用，也可把该单文件发给别人；更新检查只会在点击版本按钮时联网，断网自动降级为离线提示。

## 快速开始

环境要求：Node.js ≥ 20（开发时使用 v22.23.2 + npm 10.9.8；本机 pnpm 因 Windows 符号链接权限不可用，请用 npm）。

```powershell
cd E:\DevWorkspace\projects\ark-command-hub

npm install          # 安装依赖
npm run dev          # 本地开发，默认 http://127.0.0.1:5183
npm run build        # 类型检查 + 构建单文件 dist/index.html
npm run preview      # 预览构建产物
npm test             # Vitest 单元测试（36 条）
npm run test:ui      # 页面内 UI 验收（7 组共 190 项，需本机 Chrome 与 html skill 的 shot.py）
npm run verify       # 类型检查 + 单测 + 构建 + UI 验收，一条命令全量验收
```

## 分支规范

| 分支 | 定位 | 说明 |
| --- | --- | --- |
| `main` | 发布分支（主分支） | 只保留已确认发布的版本；只有管理员确认发布后，才把 `dev` 通过发布 PR 合入 `main`；`main` 更新自动部署 GitHub Pages |
| `dev` | 开发分支（仓库默认分支） | 日常功能 / 修复默认先合入 `dev`；新建 PR 默认目标分支就是 `dev` |
| `feature/*` / `fix/*` / `docs/*` | 临时分支 | 从 `dev` 拉出，完成后向 `dev` 提 PR 并删除 |

合并顺序：**功能分支（必须）→ `dev`（提 PR 合并、验收检查） → 用户确认发布 → `main`（发布 PR，自动部署 Pages 并执行 Release 发布）**。

> 从 v1.1.0 发布之后开始：任何新开发都必须先从 `dev` 创建分支，再提 PR 请求合并到 `dev`，不得直接推送 `dev` 或 `main`；`dev` 检查无误并经用户确认发布后，才合并到 `main` 并执行发布工作。

`main` 与 `dev` 均为保护分支，已启用仓库规则集保护（ID `30966199`）：

- 禁止直接推送、强制推送和删除分支
- 必须通过 Pull Request 合入：至少 1 次批准 + 代码所有者（`@gxdbg27writing-studio`）批准、最新推送需重新批准、评审对话需全部解决
- 只允许 Squash 或 Rebase 合并，保持线性历史
- 仅仓库管理员角色可绕过规则；**非管理员协作者不得合并**（协作者只授予 Read 权限）

完整流程见 [`docs/BRANCHING.md`](docs/BRANCHING.md)，部署与发布见 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)。

## 目录结构（v1.1.0）

```
ark-command-hub/
├─ index.html                 入口 HTML（内联 favicon、meta 描述、版本注入）
├─ vite.config.ts             Vite + Vitest 配置（单文件插件、版本注入、@ 别名）
├─ public/
│  ├─ logo.svg / favicon.svg  ARK Logo
│  ├─ site.webmanifest        PWA 清单
│  └─ icons/icon-192.png、icon-512.png
├─ src/
│  ├─ App.vue                 外壳：ARK Logo、9 项导航、更新入口、页脚
│  ├─ router/index.ts         hash 路由（/、/commands、/items、/creatures、/combos、/generator、/guide、/glossary、/favorites、/about）
│  ├─ styles/main.css         HUD 主题、布局、响应式
│  ├─ data/
│  │  ├─ ark-data.json        v1.0 内嵌数据
│  │  ├─ supplemental-commands.ts  v1.1.0 联网核对补充指令
│  │  ├─ ready-commands.ts    42 条新手成品指令与 6 个场景
│  │  └─ index.ts             合并去重、分类元数据、统计
│  ├─ components/
│  │  ├─ ArkLogo.vue          原创 ARK Logo
│  │  ├─ UpdateModal.vue      GitHub Releases 更新弹窗
│  │  ├─ DisclaimerFooter.vue 首页提示条 + 全站页脚免责声明
│  │  ├─ AppIcon.vue          内联 SVG 图标集
│  │  └─ …                    CopyButton / StarButton / CommandPalette / ManualCopyModal / BackgroundFx / ToastHost
│  ├─ views/                  Dashboard / Commands / Items / Creatures / Combos / Glossary / Favorites / Generator / Guide / About
│  └─ utils/
│     ├─ update.ts            版本比较、Release 解析、缓存与降级、plainNotes
│     └─ entries / search / store / copy / sound / toast
├─ tests/
│  ├─ unit/                   3 个 Vitest 单测文件（36 条）
│  ├─ ui_a_core.js / ui_b_items.js / ui_c_combos_fav.js / ui_d_manual_copy.js
│  ├─ ui_e_features.js        v1.1.0 新功能验收（38 项）
│  ├─ ui_layout.js            布局审计：等高/间距/奇数尾项居中/对齐（43 项）
│  ├─ ui_mobile.js            移动端验收（23 项）
│  └─ run_ui.py               依次运行 7 组 UI 验收并汇总
├─ .github/
│  ├─ workflows/ci.yml        PR/push：typecheck + vitest + build
│  ├─ workflows/deploy-pages.yml  main：构建并部署 GitHub Pages
│  ├─ CODEOWNERS              代码所有者
│  └─ pull_request_template.md
├─ docs/
│  ├─ REQUIREMENTS.md         需求文档（v1.0 + v1.1.0 增补）
│  ├─ PLAN.md                 实施计划、验收与修复记录
│  ├─ BRANCHING.md            分支规范与协作 / 发布流程
│  ├─ DEPLOYMENT.md           Pages 部署与 Release 更新说明
│  └─ COMMANDS-SOURCES.md     指令来源与 v1.1.0 补充核对
├─ DISCLAIMER.md              免费公开与免责声明
├─ CHANGELOG.md
└─ dist/index.html            构建产物（gitignore，本地可双击使用）
```

## 数据说明

| 数据 | 数量 | 说明 |
| --- | --- | --- |
| 指令 `commands` | 181 | v1.0 的 170 条 + 补充去重后 11 条；标签如「仅 PC」「ASA」 |
| 新手成品指令 `readyCommands` | 42 | 6 个场景；完整可复制命令 + 解释 + 步骤 + 关闭恢复 + 风险提示 |
| 物品 `items` | 2213 | 20 类；指令统一为 `cheat gfi <代码> 1 1 0` |
| 生物 `dinos` | 207 | 精英类标注 `summon` 仅野生召唤 |
| 连招 `quick` | 16 | 整段复制为多行文本 |
| FAQ / 词典 / 属性 | 12 / 23 / 12 | 生存手册、英文参数、LevelUp 属性 |

数据主要来自 ARK Wiki、Dododex、ARK Unity、Host Havoc 与社区资料；详见 [`docs/COMMANDS-SOURCES.md`](docs/COMMANDS-SOURCES.md)。缺失或错误条目可修改 `src/data/ark-data.json` 或补充指令文件后重新构建。

## 测试与验收

- **单元测试** 36 条（`tests/unit/*.spec.ts`）：数据数量与完整性、搜索排序、指令前缀与草稿、store 持久化与容错；v1.1.0 新增 `v110.spec.ts` 覆盖版本比较、Release 解析、更新检查（新版本/最新/404/网络错误/缓存与强制刷新）、`plainNotes`、补充指令去重与总数 181、42 条成品指令字段/前缀/占位符/关键代码。
- **UI 验收** 190 项（7 组）：A 首页/命令面板/指令库 30、B 物品库/生物库 21、C 连招/词典/收藏/持久化 26、D 手动复制兜底 9、E v1.1.0 新功能 38、布局审计 43、移动端 23。
  - 布局审计覆盖：首页统计卡/快速入口/分类速览、连招卡、指令卡（181 条奇数尾项居中）、物品卡、生物卡（207 条奇数尾项居中）、成品卡、指南预设、更新弹窗版本卡与按钮的同行等高（≤1.5px）、间距（≥8/10px）、垂直居中、无横向溢出。
  - 测试环境限制：`shot.py` 页面拿不到窗口焦点，真实剪贴板写入会被拒绝；A/B/C/E 用记录型 clipboard stub，D 不 stub 验证失败兜底。
- **CI**：`.github/workflows/ci.yml` 在 PR/push 到 `dev`、`main` 时自动执行 typecheck、单测、构建；UI 验收依赖本机 Chrome，在本地执行 `npm run test:ui`。

最近一次全量验收（2026-12-31，v1.1.0）：

```
✓ vue-tsc --noEmit           0 错误
✓ Vitest                     3 files / 36 tests passed
✓ vite build                 dist/index.html 559.34 kB（gzip 170.10 kB）
✓ 桌面 首页/命令面板/指令库    30/30
✓ 桌面 物品库/生物库           21/21
✓ 桌面 连招/词典/收藏/持久化   26/26
✓ 桌面 手动复制兜底            9/9
✓ 桌面 v1.1.0 新功能          38/38
✓ 桌面 布局审计                43/43
✓ 移动端 布局/导航/面板/物品库 23/23
                            合计 190/190 通过，0 失败
```

## 使用小贴士

1. 进游戏后先按 `Tab` 打开控制台；联机/私服先输入 `enablecheats <管理员密码>`（单机可在主机设置开启管理员/作弊后直接输入 `cheat` 指令）。
2. 完全不懂指令：直接进「指令助手 → 新手成品」，按场景选一条，点「复制」后进游戏粘贴；不确定 Host Settings 怎么调，看「指南 → 新手教程」三套预设。
3. 指令库卡片带 `<参数>` 的指令会显示「示例」与「去指令助手按参数生成」，不用自己记引号和参数顺序。
4. 如果点击复制后弹出「手动复制」面板，说明浏览器不允许自动写剪贴板：文本已经全选，直接按 `Ctrl+C`（Mac 为 `⌘C`）即可。

## 免责声明

本项目免费公开，**仅供个人学习与参考**，是非官方作品，与 Studio Wildcard 无关联；使用作弊指令、修改主机设置或画质可能影响游戏平衡、存档或设备表现，风险自负，建议先备份存档。完整条款见 [`DISCLAIMER.md`](DISCLAIMER.md)。

## 版本

当前版本 **1.1.0**，详见 [CHANGELOG.md](CHANGELOG.md)。需求见 [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)，计划见 [docs/PLAN.md](docs/PLAN.md)。
