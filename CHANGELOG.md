# 更新日志

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.1.0] - 2026-12-31

从离线速查升级为「速查 + 零基础指令助手 + 新手/性能指南 + 在线更新与自动发布」的版本。`main` 为发布分支，`dev` 为默认开发分支。

### 仓库与协作

- 新增 `dev` 开发分支并设为仓库默认分支（新建 PR 默认目标是 `dev`）；`main` 为发布主分支，管理员日常合并先进 `dev`，确认发布后才通过 `dev → main` 发布 PR 进入 `main`。
- `main` 与 `dev` 均为保护分支，均启用仓库规则集保护（禁止直接推送 / 强制推送 / 删除，必须 PR + 1 次批准 + 代码所有者批准，仅管理员可绕过；协作者仅 Read）。
- 新增 `.github/CODEOWNERS`、`.github/pull_request_template.md`、`docs/BRANCHING.md`，补充分支规范、发布流程与 PR 验收清单。
- 新增 `.github/workflows/ci.yml`（PR/push 到 `dev`、`main`：typecheck + vitest + build）与 `.github/workflows/deploy-pages.yml`（`main`：构建并部署 GitHub Pages）。
- 仓库合并设置：关闭 Merge Commit，只保留 Squash / Rebase；关闭合并后自动删除分支，保留 `dev` 长期分支。

### 新增

- **更新系统**：`src/utils/update.ts` + `UpdateModal.vue`。点击侧栏/顶栏版本按钮从 GitHub Releases 检查正式版，展示当前版/最新版、发布说明（纯文本防注入）、资产下载链接与发布页入口，支持复制链接与重试；6 秒超时、6 小时缓存、404 `noRelease`、断网 `networkError` 安全降级。
- **原创 ARK Logo**：`ArkLogo.vue`（六边形方舟环 + A 形方尖碑 + 琥珀水晶 + 青绿信号点）用于侧栏与品牌区；新增 `public/logo.svg`、`favicon.svg`、`site.webmanifest`、192/512 PNG 图标，`index.html` 内联 SVG favicon。
- **免费公开免责声明**：`DisclaimerFooter.vue`（首页可关闭提示条 + 全站页脚）、`/about` 关于页、`DISCLAIMER.md`。
- **指令联网核对补充**：对照 ARK Wiki / Dododex / ARK Unity / Host Havoc 等来源，`supplemental-commands.ts` 去重合并新增 11 条可用指令（固定大小角色、按类型销毁 Actor、直接发放 Boss 奖励、解锁全部 Alpha Boss 奖励、重置新手教程提示、管理员重命名玩家、给目标玩家刷物品、增加六边形货币、清空指定玩家背包、给目标玩家加经验、范围冻结所有生物），总计 181 条；移除误写的 `ShowAdminManager`（真实名称 `ShowMyAdminManager`）。详见 `docs/COMMANDS-SOURCES.md`。
- **零基础成品指令库**：`ready-commands.ts` 42 条、6 个场景（开局起步、成长加点、资源装备、恐龙坐骑、基地世界、状态恢复），每条含用途、完整可复制命令、逐段解释、操作步骤、关闭/恢复、版本与风险提示；除 `enablecheats <管理员密码>` 外无占位符。
- **指令助手页 `/generator`**：新手成品（搜索/场景筛选/收藏/多行逐行复制）、场景向导（6 套整套复制）、指令装配（按 `<参数>` 生成输入与校验、自动补 `cheat` 前缀）、物品/生物调参（数量 1–10000、品质 0–100、强制蓝图；生物已驯服/野生/鞍具、等级 1–1000、精英提示切换）。
- **指令库/物品库/生物库卡片增强**：带参指令展示示例命令、参数词典标签、复制示例、跳转指令助手；物品与生物卡片增加「调数量/品质」「调等级/生成方式」入口；指令库顶部加零基础引导条。
- **新手教程与性能优化指南 `/guide`**：开启单人游戏 5 步、Host Settings 12 项表与三套预设（轻松休闲/标准官服节奏/快速体验后期）、控制台权限、存档备份；`stat fps` 基准、ASE/ASA 差异、15 项画质设置表、三档配置、启动项、非作弊性能命令、系统优化与回滚。
- **侧栏扩展为 9 项**：新增指令助手、指南；首页动态统计 181/2213/207/16、8 个快速入口、最近复制与收藏、12 条 FAQ、分类速览。
- **测试扩充**：新增 `tests/unit/v110.spec.ts`、`tests/ui_e_features.js`、`tests/ui_layout.js`；移动端补充 9 项导航滚动、版本按钮不重复、指令助手/指南/关于页无溢出检查。

### 修改 / 修复

- UI 并排等高：首页模块改为 4 列等高网格；连招卡片把提示从第一张卡移出为独立提示条，网格 stretch、卡片 `height:100%`；指令/物品/生物/成品卡片同行等高。
- 奇数尾项居中：指令（181）、生物（207）、物品（结果奇数时）、连招、成品指令最后一张奇数尾卡跨列居中，小屏恢复整行。
- 间距与对齐：首页模块/统计卡/分类速览间距统一；顶栏搜索、计数与音效按钮垂直居中；工具栏控件、提示条内容居中；更新弹窗版本卡与操作按钮等高。
- 移动端：底部导航 gap/padding 收紧，9 项可横向滚动且不撑破页面；顶栏版本按钮只显示一次 `v1.1.0`（隐藏原始文本、伪元素显示）；窄屏隐藏侧栏版本按钮由顶栏接管。
- 首页与 README 中硬编码的 170 等旧统计改为动态读取；站内副标题/页脚文案更新为免费公开、仅供学习参考。
- 构建配置：`vite.config.ts` 从 `package.json` 注入 `__APP_VERSION__`；`package.json` 版本 1.1.0。

### 测试

- 单元测试 36/36 通过（3 个文件）。
- UI 验收 190/190 通过：桌面 A 30、B 21、C 26、D 9、E 38、布局审计 43，移动端 23；浏览器控制台错误 0。
- `vue-tsc --noEmit` 0 错误；`dist/index.html` 559.34 kB（gzip 170.10 kB）；桌面 1440×900 与移动端 500px 截图目检通过。

### 说明

- 在线版地址：<https://gxdbg27writing-studio.github.io/ark-command-hub/>（需先开启 Pages 并推送 `main` 后生效）。
- 更新系统依赖 GitHub Releases；仓库尚无 Release 时页面提示「尚未发布正式 Release」，不影响离线使用。

## [未发布]

### 仓库与协作

- 新增 `dev` 开发分支并设为仓库默认分支（新建 PR 默认目标是 `dev`）；`main` 为发布主分支，管理员日常合并先进 `dev`，确认发布后才通过 `dev → main` 发布 PR 进入 `main`。
- `main` 与 `dev` 均为保护分支，均启用仓库规则集保护（禁止直接推送 / 强制推送 / 删除，必须 PR + 1 次批准 + 代码所有者批准，仅管理员可绕过）。
- 新增 `.github/CODEOWNERS`、`.github/pull_request_template.md`、`docs/BRANCHING.md`，补充分支规范、发布流程与 PR 验收清单。
- 仓库合并设置：关闭 Merge Commit，只保留 Squash / Rebase；关闭合并后自动删除分支，保留 `dev` 长期分支（临时分支由维护者手动删除）。

## [1.0.0] - 2026-12-31

首个正式可用版本。将单文件 HTML《ARK方舟进化指令大全》升级为可维护的纯前端项目（Vue 3 + TypeScript + Vite），重做界面交互并完成全量测试。

### 新增

- **项目工程化**：Vue 3.5 + TypeScript 5.7 + Vite 6 + vue-router 4（hash）；`vite-plugin-singlefile` 构建单文件 `dist/index.html`，`file://` 直接打开。
- **HUD 游戏感界面**：深空青黑主题、左侧导轨、四角括号卡片、雷达扫描动画、网格 + 粒子背景、扫描线、Toast 提示、复制按钮「已复制」动画、WebAudio 合成提示音（可静音）。
- **7 个页面**：
  - 终端概览：统计数字滚动（170 / 2213 / 207 / 16）、6 个快速入口、最近复制、我的收藏、12 条 FAQ 手风琴、分类速览。
  - 指令库：170 条，9 大类 chips、多关键词 AND 搜索、只看收藏、`?cat=` 深链接、重置筛选、空状态。
  - 物品库：2213 件，中文名主标题 + 英文原名副标、分类下拉、分页 60 条/页、加载更多。
  - 生物库：207 种，GMSummon / Summon / 鞍具三条指令，精英类仅野生召唤标记。
  - 连招库：16 套，整段复制 + 单行复制。
  - 参数词典：23 条参数 + 12 个 LevelUp 属性 + 汉化说明卡。
  - 收藏夹：多类型汇总、单项移除、两步确认清空。
- **全局命令面板**：`Ctrl+K` / `⌘K` 跨类型搜索，`↑↓` 选择、`Enter` 复制、`Esc` 关闭，示例关键词与空状态。
- **手动复制兜底面板**：自动写剪贴板失败时弹出，自动全选文本并提示 `Ctrl+C` / `⌘C`，支持全选、关闭按钮与 `Esc`。
- **本地持久化**：`ark-command-hub:v1` 保存收藏、最近复制（最多 18 条去重）、累计复制次数、提示音开关；数据损坏时安全回退。
- **响应式**：≤1080px 导轨折叠为图标；≤860px 底部固定导航，顶栏搜索框自适应。
- **测试体系**：Vitest 23 条单元测试；`tests/run_ui.py` 驱动 5 组共 100 项页面内 UI 验收；各页面截图目检。

### 修复

- 修复 `enablecheats <管理员密码>` 被错误补全为 `cheat enablecheats ...` 的问题；规则调整为 `cheat` / `enablecheats` 开头均不重复补前缀。
- 指令卡片统一展示带 `cheat` 前缀的完整指令，保证“所见即所复制”，且不出现 `cheat cheat`。
- 修复移动端指令库横向溢出（57px）：长说明文本增加 `overflow-wrap: anywhere`；自动填充网格改为 `minmax(min(目标宽, 100%), 1fr)`，窄屏单列改为 `minmax(0, 1fr)`；卡片补齐 `min-width: 0`。
- 修复小屏顶栏搜索框挤压声音按钮的问题：≤860px 隐藏 `.topbar-spacer`，搜索框可收缩。
- 修复音效按钮 `on` 状态与 `sound` 状态相反的问题。
- 修复精英类生物在鞍具模式下生成空指令草稿的问题（回退顺序 `saddleCmd || tameCmd || wildCmd`）。
- 修复旧版「指令前缀」复制时可能产生 `cheat cheat` 的隐患，并加入单测防回归。
- 移除失效的 Playwright 验收脚本（`ui_acceptance.py`）与超时的整包脚本（`ui_acceptance.js`），拆分为可稳定运行的 5 组验收。

### 测试

- 单元测试 23/23 通过：数据完整性、搜索与排序、指令文本规则、收藏草稿、store 持久化与容错。
- UI 验收 100/100 通过：桌面 A 30、B 21、C 26、D 9，移动端 14；浏览器控制台错误 0。
- `vue-tsc --noEmit` 0 错误；`dist/index.html` 432.64 kB（gzip 130.37 kB）。

### 说明

- 本机 pnpm 因符号链接权限报错（`os error 6`），改用 npm，仓库使用 `package-lock.json`。
- 1.0 仅提供本地离线单文件，不含在线发布、账号或后端功能。
