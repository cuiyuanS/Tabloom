# Contributing / 参与贡献

Thanks for your interest in Tabloom! Issues and pull requests are welcome. / 感谢关注页序，欢迎提交 Issue 和 Pull Request。

## Ground rules / 基本规则

- `main` is protected: outside contributors must go through a Pull Request and pass CI before merging. The maintainer (`@cuiyuanS`) can push their own changes directly without a Pull Request. / `main` 分支受保护：外部贡献者的改动必须通过 PR 并让 CI 通过才能合并；维护者（`@cuiyuanS`）自己的改动无需经过 Pull Request，可直接推送。
- Only the maintainer (`@cuiyuanS`) can merge Pull Requests. / 只有维护者（`@cuiyuanS`）可以合并 PR。
- Keep pull requests focused; one logical change per PR is easier to review. / 一个 PR 尽量只做一件事，方便审查。
- Be respectful and constructive in issues and reviews. / 在 Issue 与评审中保持尊重与建设性。

## Development setup / 本地开发

Requirements / 环境要求：Node.js 20+（CI 使用 22）、Chrome 116+。

```bash
git clone https://github.com/cuiyuanS/Tabloom.git
cd Tabloom
npm install
npm run dev
```

Load the generated `dist` folder in `chrome://extensions` (enable **Developer mode** → **Load unpacked**). The development build updates while Vite runs. / 在 `chrome://extensions` 开启开发者模式后加载生成的 `dist` 目录；Vite 运行期间会持续更新。

## Project layout / 目录结构

| Path / 路径 | Purpose / 说明 |
| --- | --- |
| `src/newtab/` | New-tab command center UI and logic / 新标签页指挥中心 |
| `src/options/` | Options page / 设置页 |
| `src/popup/` | Toolbar popup / 工具栏弹窗 |
| `src/clipboard/` | Selection clipboard content script / 划词剪切板内容脚本 |
| `src/services/` | Chrome APIs, storage, grouping, sessions, backup / 业务服务层 |
| `src/i18n/` | App language catalogs (55 locales) / 应用语言目录（55 种） |
| `public/` | Manifest, icons, `_locales`, packaged README / 清单、图标、Chrome 多语言、安装包 README |
| `scripts/` | Build, i18n, release and store tooling / 构建、多语言、发布与商店工具 |
| `docs/` | QA notes, Chrome Web Store listings and design docs / 测试说明、商店文案与设计文档 |

## Quality checks / 提交前检查

Run these before opening a pull request / 提交 PR 前请在本地运行：

```bash
npm run typecheck
npm run lint
npm run i18n:validate
npm run test:scripts
npm test
npm run build
```

- When adding UI text, update `src/i18n/catalogs/en.json` and all other catalogs: `npm run i18n:validate` requires every non-English catalog to contain every English key. Use `npm run i18n:generate` after catalog changes. / 新增界面文案时需要同步所有语言目录并重新生成多语言清单。
- `npm test` runs Vitest; tests under `scripts/validate-release.test.mjs` need the `unzip` CLI and are skipped automatically when it is missing (preinstalled and fully run on GitHub-hosted Ubuntu runners). / `validate-release.test.mjs` 依赖 `unzip` 命令，缺少时会自动跳过，Linux CI 会完整运行。
- Do not commit `dist/`, `node_modules/`, `*.tsbuildinfo`, or private notes. / 不要提交构建产物和依赖目录。

## Pull request process / PR 流程

For outside contributors / 外部贡献者：

1. Fork the repository or create a feature branch from `main` (for example `feat/…`, `fix/…`, `docs/…`). / 从 `main` 创建分支。
2. Make your change and commit with a clear message (Conventional Commits style such as `fix: …`, `feat: …`, `docs: …` is appreciated). / 提交信息清晰说明改动。
3. Push the branch and open a Pull Request using the template; fill in what changed and how it was tested. / 推送分支并按模板创建 PR。
4. Wait for the `CI / verify` checks to pass; the maintainer will review and merge. / 等待 `verify` 检查通过，由维护者审查合并。
5. Delete the head branch after merge (GitHub does this automatically). / 合并后删除分支（默认自动删除）。

## Releases / 版本发布

Releases are cut by the maintainer from tags: bump `public/manifest.json` and `package.json` to the same version, run `npm run release`, then push a `vX.Y.Z` tag; the Release workflow verifies the tag matches the manifest, builds, tests, packs the ZIP with SHA256, and publishes the GitHub Release (see `.github/workflows/release.yml`). / 发布由维护者通过标签完成：同步版本号、运行 `npm run release`、推送 `vX.Y.Z` 标签，Release 工作流会自动校验、构建、测试、打包并发布。

## Security / 安全问题

Please report vulnerabilities privately — see [SECURITY.md](SECURITY.md). / 安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。