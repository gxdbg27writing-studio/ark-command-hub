# 分支规范与协作流程

## 分支模型

| 分支 | 定位 | 来源 | 合入方式 | 保护策略 |
| --- | --- | --- | --- | --- |
| `main` | 发布分支（主分支），只保留已确认发布的版本 | `dev` 经发布 PR 合入 | 管理员确认发布后合并（Rebase / Squash） | 保护分支：禁止直接推送、强制推送、删除；必须 PR + 1 次批准 + 代码所有者批准 |
| `dev` | 开发分支，**仓库默认分支** | `main`（初始） | 功能 / 修复分支 PR 默认合入这里 | 保护分支：同上 |
| `feature/*`、`fix/*`、`docs/*` | 临时工作分支 | `dev` | 完成后向 `dev` 提 PR 并删除 | 不保护 |

**核心规则：从 v1.1.0 发布之后开始，任何新开发（包括管理员的提交）都必须先从 `dev` 创建功能 / 修复 / 文档分支，通过 PR 合并到 `dev`，不再直接向 `dev` 推送；`dev` 检查验收无误且得到发布确认后，才允许 `dev → main` 合入主分支并执行发布。**

仓库默认分支已设为 `dev`，所以在 GitHub 新建 Pull Request 时目标分支默认就是 `dev`。

## 权限约定

- 仓库管理员：`@gxdbg27writing-studio`（Admin 角色）。
- 其他协作者仅授予 **Read** 权限，不授予 Write / Maintain / Admin。
- 受保护分支的规则集（Repository ruleset，ID `30966199`）只允许 **管理员角色** 绕过；非管理员既不能直接推送、强制推送或删除受保护分支，也不能合并 PR。
- 审核要求：PR 至少 1 人批准、`.github/CODEOWNERS` 指定的代码所有者批准、最新一次推送需重新批准、所有评审对话必须解决；只允许 Squash 或 Rebase 合并，保持线性历史。

## 日常开发流程（默认合入 dev）

```powershell
# 1. 从 dev 拉取工作分支
git checkout dev
git pull origin dev
git checkout -b feature/xxx

# 2. 开发并本地全量验收
npm run verify

# 3. 推送并从 feature/xxx 向 dev 提 PR（目标分支保持 dev，由管理员合并）
git add -A
git commit -m "feat: 说明"
git push -u origin feature/xxx
```

管理员自己的改动同样从 `dev` 拉分支、提 PR 合并到 `dev`，功能分支合并后即删除；全员（含管理员）均不直接向 `dev` 或 `main` 推送。

## 发布流程（确认发布后才进入 main）

1. 在 `dev` 上完成验收：`npm run verify` 全部通过，CI 在 `dev` 最新提交上通过，CHANGELOG 已更新版本号与日期。
2. 管理员确认「本次发布」：明确版本号（如 `v1.1.1`）与发布范围。
3. 由管理员发起 `dev → main` 的发布 PR（目标分支选 `main`），批准并合并（Rebase，保持线性历史）。
4. 在 `main` 的发布提交上打版本标签并创建 GitHub Release，上传完整资产（至少包含单文件 `ark-command-hub-vX.Y.Z.html`、校验和；源码 zip/tar.gz 由 GitHub 自动附带）。
5. 等待 `Deploy GitHub Pages` 工作流成功，验证线上地址与更新检查接口。
6. 发布完成后把 `dev` 同步到 `main` 的同一提交，保持两个分支内容一致、不分叉。

> 未确认发布前，`main` 保持不变，`dev` 可以持续领先于 `main`。

## 紧急修复

- 从 `dev` 拉取 `fix/hotfix-xxx` 分支修复，验证通过后先 PR 到 `dev`；如属紧急线上问题，由管理员确认后走 `dev → main` 发布流程合入主分支，避免绕过 `dev` 直接改 `main`。
