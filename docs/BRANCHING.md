# 分支规范与协作流程

## 分支模型

| 分支 | 定位 | 来源 | 合入方式 | 保护策略 |
| --- | --- | --- | --- | --- |
| `main` | 发布分支，只保留可发布版本 | `dev` 经发布 PR 合入 | 管理员合并（squash / rebase） | 规则集保护：禁止直接推送、强制推送、删除；必须 PR + 1 次批准 + 代码所有者批准 |
| `dev` | 开发集成分支，日常开发汇总 | `main` | 功能 / 修复分支 PR 合入 | 同上 |
| `feature/*`、`fix/*`、`docs/*` | 临时工作分支 | `dev` | 完成后向 `dev` 提 PR 并删除 | 不保护 |

## 权限约定

- 仓库管理员：`@gxdbg27writing-studio`（Admin 角色）。
- 其他协作者仅授予 **Read** 权限，不授予 Write / Maintain / Admin。
- 受保护分支的规则集（Repository ruleset，ID `30966199`）只允许 **管理员角色** 绕过；非管理员既不能直接推送、强制推送或删除受保护分支，也不能合并 PR。
- 审核要求：PR 至少 1 人批准、`.github/CODEOWNERS` 指定的代码所有者批准、最新一次推送需重新批准、所有评审对话必须解决；只允许 Squash 或 Rebase 合并，保持线性历史。

## 日常开发流程

```powershell
# 1. 从 dev 拉取工作分支
git checkout dev
git pull origin dev
git checkout -b feature/xxx

# 2. 开发并本地全量验收
npm run verify

# 3. 推送并从 feature/xxx 向 dev 提 PR（可由管理员合并）
git add -A
git commit -m "feat: 说明"
git push -u origin feature/xxx
```

## 发布流程

1. 在 `dev` 上完成验收，确认 `npm run verify` 全部通过。
2. 由管理员发起 `dev → main` 的发布 PR，批准并合并（Squash 或 Rebase）。
3. 在 `main` 的发布提交上打版本标签（如 `v1.0.1`），创建 GitHub Release，并上传单文件构建产物 `dist/index.html`。
4. 发布完成后 `dev` 与 `main` 保持同步（若采用 squash 合并，将 `main` 合并回 `dev` 或重置到同一提交）。

## 紧急修复

- 从 `main` 拉取 `fix/hotfix-xxx` 分支修复，验证通过后先 PR 到 `main`（管理员合并），再把 `main` 同步回 `dev`，避免两个分支分叉。
