# ARK 指令终端（ark-command-hub）

《ARK 方舟：生存进化》作弊指令 / 物品 / 生物 / 连招速查工具，**全中文释义、纯前端、离线单文件可用**。

- 170 条控制台指令（9 大类，全部带中文说明与适用标签）
- 2213 件物品（20 类，中文名 + 英文原名 + 完整 `gfi` 指令）
- 207 种生物（GMSummon / Summon / 鞍具三条指令，精英类单独标记）
- 16 套常用连招（整段复制 / 单行复制）
- 23 条英文参数词典 + 12 个 LevelUp 可加点属性 + 12 条生存手册 FAQ

界面为深空青黑 HUD 风格：左侧导轨、四角括号卡片、雷达扫描、网格粒子背景、复制音效、数字滚动。

## 亮点

- **所见即所复制**：卡片上的命令就是写入剪贴板的内容，自动补全 `cheat` 前缀且不重复；`enablecheats` 保持原样。
- **剪贴板三重保障**：Clipboard API → `execCommand` 回退 → 手动复制面板（自动全选 + 快捷键提示）。离线 `file://` 或窗口未聚焦也能复制。
- **全局命令面板**：`Ctrl+K` / `⌘K` 跨指令/物品/生物/连招搜索，`↑↓` 选择、`Enter` 复制、`Esc` 关闭。
- **本地记忆**：收藏、最近复制、累计复制次数、提示音开关全部存在浏览器 `localStorage`（键 `ark-command-hub:v1`），数据损坏自动回退默认值。
- **离线单文件**：`npm run build` 输出 `dist/index.html`（约 433 KB，gzip 约 130 KB），JS/CSS 全内联、无任何外部请求，双击即用。
- **响应式**：≤1080px 导轨收为图标，≤860px 改底部固定导航，手机端无横向溢出。

## 快速开始

环境要求：Node.js ≥ 20（开发时使用 v22.23.2 + npm 10.9.8；本机 pnpm 因 Windows 符号链接权限不可用，请用 npm）。

```powershell
cd E:\DevWorkspace\projects\ark-command-hub

npm install          # 安装依赖
npm run dev          # 本地开发，默认 http://127.0.0.1:5183
npm run build        # 类型检查 + 构建单文件 dist/index.html
npm run preview      # 预览构建产物
npm test             # Vitest 单元测试（23 条）
npm run test:ui      # 页面内 UI 验收（5 组共 100 项，需本机 Chrome）
npm run verify       # 类型检查 + 单测 + 构建 + UI 验收，一条命令全量验收
```

构建完成后直接双击 `dist\index.html` 即可离线使用，也可以把该单文件发给别人。

## 分支规范

| 分支 | 定位 | 说明 |
| --- | --- | --- |
| `main` | 发布分支（主分支） | 只保留已确认发布的版本；只有管理员确认发布后，才把 `dev` 通过发布 PR 合入 `main` |
| `dev` | 开发分支（仓库默认分支） | 日常功能 / 修复默认先合入 `dev`；新建 PR 默认目标分支就是 `dev` |
| `feature/*` / `fix/*` / `docs/*` | 临时分支 | 从 `dev` 拉出，完成后向 `dev` 提 PR 并删除 |

合并顺序：**功能分支 → `dev`（管理员日常合并） → 确认发布 → `main`（发布 PR）**。

`main` 与 `dev` 均为保护分支，已启用仓库规则集保护（ID `30966199`）：

- 禁止直接推送、强制推送和删除分支
- 必须通过 Pull Request 合入：至少 1 次批准 + 代码所有者（`@gxdbg27writing-studio`）批准、最新推送需重新批准、评审对话需全部解决
- 只允许 Squash 或 Rebase 合并，保持线性历史
- 仅仓库管理员角色可绕过规则；**非管理员协作者不得合并**（协作者只授予 Read 权限）

完整流程见 [`docs/BRANCHING.md`](docs/BRANCHING.md)。

## 目录结构

```
ark-command-hub/
├─ index.html                 入口 HTML
├─ vite.config.ts             Vite + Vitest 配置（单文件插件、@ 别名）
├─ tsconfig.json              TypeScript 配置
├─ src/
│  ├─ main.ts                 应用入口
│  ├─ App.vue                 外壳：侧栏 / 顶栏 / 底部导航 / 弹层挂载
│  ├─ router/index.ts         hash 路由与未知路由重定向
│  ├─ types.ts                数据类型
│  ├─ styles/main.css         HUD 主题、布局、响应式
│  ├─ data/
│  │  ├─ ark-data.json        全量内嵌数据（219 KB）
│  │  └─ index.ts             数据转换、分类元数据、统计与计数
│  ├─ components/
│  │  ├─ AppIcon.vue          内联 SVG 图标集
│  │  ├─ CopyButton.vue       复制按钮（已复制态）
│  │  ├─ StarButton.vue       收藏按钮
│  │  ├─ CommandPalette.vue   Ctrl+K 全局搜索面板
│  │  ├─ ManualCopyModal.vue  手动复制兜底面板
│  │  ├─ BackgroundFx.vue     粒子背景（页面隐藏时暂停）
│  │  └─ ToastHost.vue        轻提示
│  ├─ views/                  Dashboard / Commands / Items / Creatures / Combos / Glossary / Favorites
│  └─ utils/
│     ├─ entries.ts           commandText 前缀规则、各类收藏草稿
│     ├─ search.ts            分词、AND 匹配、相关度排序、全局搜索
│     ├─ store.ts             reactive 状态 + localStorage 持久化
│     ├─ copy.ts              剪贴板写入与手动面板状态
│     ├─ sound.ts             WebAudio 合成音效
│     └─ toast.ts             轻提示队列
├─ tests/
│  ├─ unit/                   Vitest 单测（数据/搜索/草稿/store）
│  ├─ ui_a_core.js            UI 验收 A：首页 / 命令面板 / 指令库
│  ├─ ui_b_items.js           UI 验收 B：物品库 / 生物库
│  ├─ ui_c_combos_fav.js      UI 验收 C：连招 / 词典 / 收藏夹 / 持久化
│  ├─ ui_d_manual_copy.js     UI 验收 D：剪贴板失败时的手动复制兜底
│  ├─ ui_mobile.js            UI 验收：移动端布局与交互
│  ├─ run_ui.py               依次运行 5 组 UI 验收并汇总
│  └─ __screenshots__/        各页面截图（gitignore）
├─ .github/
│  ├─ CODEOWNERS              代码所有者（管理员评审）
│  └─ pull_request_template.md PR 验收清单模板
├─ docs/
│  ├─ REQUIREMENTS.md         需求文档
│  ├─ PLAN.md                 实施计划、验收方法与缺陷修复记录
│  └─ BRANCHING.md            分支规范与协作 / 发布流程
├─ CHANGELOG.md               版本记录
└─ dist/index.html            构建产物（gitignore，本地可双击使用）
```

## 数据说明

| 数据 | 数量 | 说明 |
| --- | --- | --- |
| 指令 `cmds` | 170 | `[分类, 中文名, 代码, 说明, 标签]`；标签如「仅 PC」「ASA」 |
| 物品 `items` | 2213 | `[分类名, 英文原名, GFI 代码, 中文名]`；指令统一为 `cheat gfi <代码> 1 1 0` |
| 生物 `dinos` | 207 | `[中文名, 英文名, 蓝图类名, 鞍具代码, 备注]`；备注 `summon` 表示精英类仅野生召唤 |
| 连招 `quick` | 16 | `{title, desc, cmds[]}`，整段复制为多行文本 |
| FAQ `faq` | 12 | `[问题, 答案(HTML)]` |
| 词典 `glossary` | 23 | `[英文参数, 中文含义, 说明]` |
| 属性 `attr` | 12 | `[属性名, 中文名]`，用于 `cheat LevelUp <属性名> <点数>` |

数据来自前序交付的单文件《ARK方舟进化指令大全.html》，原始来源为 ARK 官方控制台指令与社区 Wiki。游戏版本以 ASE 为主，ASA 有差异的指令在标签中注明；缺失或错误的条目直接修改 `src/data/ark-data.json` 后重新构建即可。

## 测试与验收

- **单元测试**（`tests/unit/*.spec.ts`，23 条）：数据数量与字段完整性、指令前缀规则（`enablecheats`、`cheat cheat`）、多关键词 AND、相关度排序与分类上限、收藏/最近/计数/音效持久化与损坏数据回退。
- **UI 验收**（`tests/ui_*.js`，100 项）：通过 `tests/run_ui.py` 调用豆包 html skill 的 `shot.py`，用本机 Chrome CDP 打开 `dist/index.html` 执行页面内 JS 断言并汇总。
  - 测试环境限制：shot.py 的页面拿不到窗口焦点，真实剪贴板写入会被浏览器拒绝。因此 A/B/C 用“记录型 clipboard stub”验证成功路径与写入内容，D 不 stub、真实覆盖失败兜底路径。
- **视觉验收**：桌面 1440×900 与移动视口截图保存到 `tests/__screenshots__/`，逐页目检布局、配色、裁切和溢出。

最近一次全量验收结果：

```
✓ vue-tsc --noEmit           0 错误
✓ Vitest                     2 files / 23 tests passed
✓ vite build                 dist/index.html 432.64 kB（gzip 130.37 kB）
✓ 桌面 首页/命令面板/指令库    30/30
✓ 桌面 物品库/生物库           21/21
✓ 桌面 连招/词典/收藏/持久化   26/26
✓ 桌面 手动复制兜底            9/9
✓ 移动端 布局/导航/面板/物品库 14/14
                            合计 100/100 通过，0 失败
```

## 使用小贴士

1. 进游戏后先按 `Tab` 打开控制台；联机/私服先输入 `enablecheats <管理员密码>`（单机可跳过）。
2. 卡片上的代码已带 `cheat` 前缀，直接粘贴即可；部分版本单机可省略 `cheat`。
3. 如果点击复制后弹出「手动复制」面板，说明当前浏览器不允许自动写剪贴板：文本已经全选，直接按 `Ctrl+C`（Mac 为 `⌘C`）即可。
4. 收藏夹里「清空收藏」需要连续点两次才会执行。

## 常见问题

- **为什么不用 pnpm？** 本机 pnpm 创建符号链接时报 `Failed to create symlink … os error 6`，改用 npm 生成 `package-lock.json`，依赖完全一致。
- **能在线访问吗？** 1.0 定位为本地离线工具，不依赖服务器；如需分享，直接发 `dist/index.html` 单文件即可。
- **为什么有的生物没有 GMSummon？** 精英类（Alpha / Brute 等）无法用 GMSummon 驯服，页面只提供 `cheat Summon <类名>` 并在卡片上标注。
- **GFI 代码里的 `PrimalItem_` 前缀是什么？** 是物品蓝图类名，`cheat gfi PrimalItem_TekRifle 1 1 0` 可直接生成泰克步枪。

## 版本

当前版本 **1.0.0**，详见 [CHANGELOG.md](CHANGELOG.md)。需求见 [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)，计划与修复记录见 [docs/PLAN.md](docs/PLAN.md)。
