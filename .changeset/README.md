# Changesets

这个仓库用 [changesets](https://github.com/changesets/changesets) 管理版本与发布。

## 日常：写一个 changeset

```bash
pnpm changeset
```

选择要发版的包（`registry/*` 下的 `@hyjkblji/*`）、选择 bump 级别（patch / minor / major）、写一句变更说明。
会在 `.changeset/` 下生成一个 markdown 文件，提交时一起带上。

## 自动发布流程（GitHub Actions）

`.github/workflows/release.yml` 在 push 到 `main` 时运行：

1. `pnpm install --frozen-lockfile` → `pnpm build`
2. 有未消费的 changeset 时，changesets/action 会开一个 **Version Packages** PR（升级版本号 + 更新 CHANGELOG）
3. 该 PR 合并后，下一次运行执行 `changeset publish`，把新版本发到 npm，并打 tag

## 首次发布

所有包目前都是 `0.1.0` 且从未发过 npm，第一次运行 `changeset publish` 会**发布 `registry/*` 下的全部包**。
如果只想先发一部分，在 `.changeset/config.json` 的 `ignore` 里加上暂时不想发的包名。

## 需要的仓库配置

- Settings → Secrets → Actions 里添加 `NPM_TOKEN`（npm 账号的 publish token，需要有 `@hyjkblji` scope 的发布权限）
- `@hyjkblji` scope 必须已经存在于 npm（组织或个人 scope）
- 仓库 Settings → Actions → General 允许 workflow 创建 PR 并写入（`contents: write` / `pull-requests: write` 已在 workflow 里声明）

## 本地手动发布

```bash
pnpm build
pnpm release        # = pnpm run build && changeset publish
```

本地发布需要先 `npm login` 且对 `@hyjkblji` scope 有权限。
