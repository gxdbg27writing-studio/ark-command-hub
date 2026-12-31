# 部署与更新发布说明

## 1. 分支与发布

| 分支 | 用途 | 触发 |
| --- | --- | --- |
| `dev` | 默认分支，日常开发验收，所有 PR 默认合入 `dev` | push / PR 触发 CI |
| `main` | 发布分支，仅在用户确认发布后由 `dev → main` 合入 | push 触发 CI + GitHub Pages 部署 |

- `main` 与 `dev` 均为保护分支（规则集 `30966199`）：禁止直接推送/强推/删除，必须 PR + 1 次批准 + 代码所有者批准，仅管理员可绕过；非管理员协作者仅 `Read`。
- 发布步骤：
  1. 在 `dev` 上跑通 `npm run verify`（类型检查、36 条单测、构建、190 项 UI 验收）。
  2. 更新 `CHANGELOG.md` 与 `package.json` 版本号。
  3. 用户确认发布后，管理员发起 `dev → main` 发布 PR 并 Rebase 合并。
  4. 在 `main` 提交打 `vX.Y.Z` 标签，创建 GitHub Release，上传完整资产（至少包含重命名的单文件 `ark-command-hub-vX.Y.Z.html`，以及源码 zip/tar.gz）。
  5. 等待 **Deploy GitHub Pages** 工作流完成，验证线上地址。

## 2. GitHub Pages

- 工作流：`.github/workflows/deploy-pages.yml`，在 `push main` 或手动 `workflow_dispatch` 时运行。
- 仓库设置：`Settings → Pages → Build and deployment → Source = GitHub Actions`（通过 API 设置 `build_type: workflow`）。
- 访问地址：<https://gxdbg27writing-studio.github.io/ark-command-hub/>
- 构建产物：`npm run build` 生成 `dist/`；`index.html` 内联全部 JS/CSS 并使用相对路径 `base: "./"`，`public/` 下 `logo.svg`、`favicon.svg`、`site.webmanifest`、`icons/` 一并复制到 `dist/` 后由 `actions/upload-pages-artifact@v3` 上传。
- HTTPS：Pages 默认启用 `https_enforced`，可通过 API 强制开启。

## 3. 更新系统

- 页面侧栏版本按钮（小屏位于顶栏）点击后请求：
  `https://api.github.com/repos/gxdbg27writing-studio/ark-command-hub/releases/latest`
- 6 秒超时，6 小时本地缓存（`localStorage` 键 `ark-command-hub:update-cache`）；`force` 重试会绕过缓存。
- 结果状态：`hasUpdate`（比较语义化版本）、`upToDate`、`noRelease`（仓库尚无 Release，404）、`networkError`（断网/超时/限流，离线功能不受影响）。
- 发布说明按纯文本展示（不做 HTML 注入）；展示 Release 资产下载链接与发布页入口，支持复制链接。
- 要让客户端提示新版本，只需在 GitHub 创建**正式 Release**（非 draft / prerelease）且 `tag_name` 为 `vX.Y.Z`、版本号高于 `package.json` 的 `version`。

## 4. 首次开启 Pages（管理员）

1. 浏览器登录 GitHub 管理员账号；或使用本地 git 凭据调用 API（不落盘 token）。
2. 设置 Pages 源为 GitHub Actions，并开启 HTTPS。
3. 推送 `main`（含本工作流）后，在 Actions 页面确认 `Deploy GitHub Pages` 成功。
4. 打开线上地址核对：首页、指令库、物品库、指令助手、指南、免责声明、Logo、更新检查网络请求。

## 5. 回滚

- 线上页面：在 Actions 中重新运行上一成功部署的 `main` 提交，或将 `main` 回退到上一发布标签（由管理员执行）。
- Release：创建新补丁版本说明问题并发布，不静默删除旧标签。
