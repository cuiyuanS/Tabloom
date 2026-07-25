# Tabloom 项目长期记忆

## i18n 系统约定（重要，易踩坑）
- 目录结构：`src/i18n/catalogs/<appLang>.json`（55 个，应用语言码如 `zh-CN`/`pt-BR`）+ `public/_locales/<chromeLocale>/messages.json`（Chrome 下划线码）。
- **严格奇偶校验**：`npm run i18n:validate`（脚本 `scripts/validate-locales.mjs`）要求**每个**非 en 目录都包含 en.json 的**全部**键，且值非空、占位符一致；缺键直接报错。因此给 en.json 增删键后，必须同步到全部 54 个非 en 目录，否则校验/类型检查（`catalogManifest.ts` 从 JSON 推断类型）双失败。
- `_meta.sourceHash`：en.json 内容变化会改变其 SHA-256 哈希；所有非 en 目录的 `_meta.sourceHash` 必须刷新成新值，否则 validate 报 "stale source hash"。不要硬编码旧哈希（`i18n-translate.mjs` 改成 `import { sourceHash }` 动态计算）。
- 真实翻译 vs 英文兜底：25 个真实语言目录（am,ar,bg,bn,ca,cs,da,de,el,es,es-419,fr,id,it,ja,ko,nl,pl,pt-BR,pt-PT,ru,tr,vi,zh-CN,zh-TW）；其余 30 个缺失键会回退英文（运行时 `mergeCatalog` 合并 en）。
- 生成器：`scripts/i18n-translate-selection.mjs` 用 `scripts/i18n-selection-translations.mjs` 的翻译表，把 `selectionClipboard` 子树 deep-merge 进全部 55 目录并刷新哈希；`scripts/i18n-translate.mjs` 负责主目录（已改成注入 selectionClipboard 以免重跑丢失）。
- 内容脚本取文案：`getMessages(resolveEffectiveLanguage(contentLanguage, navigator.language))`；`contentLanguage` 可能是 `'system'`，需用 `resolveEffectiveLanguage` 解析成具体 AppLanguage。

## 划词剪切板（selection clipboard）
- `src/clipboard/content.ts` 是注入网页的浮动面板（选择文字→选色高亮+复制+保存）。现已走 i18n（`selectionClipboard` 子树），不再硬编码中英文三元。

## Git 工作流
- 多语言分支 `codex/all-chrome-locales` 已合并进 `main`。根目录与 `.worktrees/*` 各有独立 `node_modules`；根工具（eslint/vitest）已加 `.worktrees/**` 排除。

## 已知遗留问题（非本任务范围）
- `scripts/validate-release.test.mjs` 24 个用例在 main 上**合并前即失败**：`docs/chrome-web-store/assets/` 多了 `04-small-promo-tile-440x280.png`、`05-marquee-promo-tile-1400x560.png` 两张推广图，但 `validate-release.mjs` 仍硬性要求仅 3 张 1280×800 截图。修复需明确推广图策略，需用户决定。
