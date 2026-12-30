# Tabloom｜页序

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Chrome 116+](https://img.shields.io/badge/Chrome-116%2B-blue.svg)](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh)
[![CI](https://github.com/cuiyuanS/Tabloom/actions/workflows/ci.yml/badge.svg)](https://github.com/cuiyuanS/Tabloom/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/cuiyuanS/Tabloom?display_name=tag)](https://github.com/cuiyuanS/Tabloom/releases)

一个以新标签页为指挥中心的 Chrome 工作台：跨窗口按网站整理标签页，管理快捷入口与稍后阅读，并用本地划词剪切板保存重要内容。

A focused new-tab command center for Chrome: group tabs across windows, manage quick links and saved pages, and capture highlighted text in a private local clipboard.

[中文](#中文) | [English](#english)

## 界面预览 / Screenshots

![Tabloom 指挥中心总览](store-assets/01-command-center.png)

![标签分组与划词高亮](store-assets/02-tabs-and-highlights.png)

![完整工作流](store-assets/03-complete-workflow.png)

---

## 中文

### 功能特性

- 在整洁的网格中查看所有窗口的标签页，并按网站域名自动归组
- 在“按网站查看标签页”上方使用 Google、百度等快捷入口，并可自行添加或删除常用网站
- 可选自动整理新打开的网页标签页，开启时会立即整理当前窗口
- 页序创建的 Chrome 标签组仅在当前浏览器会话内保留，重启后自动拆组
- 可选自动冻结闲置网页标签页，可设置 15/30/60/120 分钟阈值和例外网站，也可在工具栏或右键菜单一键冻结当前窗口的空闲标签
- 可配置忽略域名、禁止分组域名、自定义分组名称、冻结例外和暂停划词网站，并支持恢复默认设置
- 自动跟随浏览器明暗模式，并提供四套强调色
- 将 Gmail 收件箱、X 首页、YouTube、LinkedIn 和 GitHub 首页集中到“常用入口”
- 点击任意标签页即可跳转到对应窗口，不会重复打开页面
- 智能识别重复页面（忽略 `utm_*` 等跟踪参数、`www.`、末尾斜杠和 HTTP/HTTPS 差异），支持一键清理重复标签页
- 支持右键菜单和快捷键：`Alt+Shift+S` 保存当前页到稍后阅读，`Alt+Shift+G` 整理当前窗口，`Alt+Shift+F` 冻结空闲标签，`Alt+Shift+T` 打开新标签页面板
- 单独关闭标签页，或一次关闭整个网站分组
- 将页面保存到“稍后阅读”，通过待处理清单和归档继续管理
- 开启划词剪切板：选择网页文字、选择荧光色后自动高亮、复制并保存到本地历史
- 划词高亮会记录完整网页地址、XPath 和文本上下文，再次打开同一地址时自动恢复颜色
- 在控制面板按今天、昨天和具体日期查看剪切板历史，删除记录或跳转来源网页
- 可一键重新复制历史划词，置顶重要记录；最多置顶 5 条，超出时自动取消最早的一条置顶
- 可复制“划词 + 网页标题 + 来源网址”，给记录添加本地备注，并导出 Markdown 或完整 JSON 备份
- 在新标签页主页右侧直接查看完整剪切板历史，并可删除、撤销或跳转来源网页
- 从新标签页顶栏的设置图标进入统一配置页，直接开关剪切板功能
- 在主页直接拖动标签页到其他网站分组，或拖到“新建分组”投放卡创建自定义分组，规则按网址持久保存，自定义分组支持重命名和解散
- 关闭标签或分组后可在提示条中一键撤销；也可用标签行的“移动到…”菜单免拖拽归组
- 自定义分组可置顶、可拖动卡片排序、可导出为书签文件夹；反复手动归组会智能建议自动规则
- Ctrl+K 命令面板一键搜索并打开标签页、稍后阅读和快捷入口；“/”快速聚焦搜索，支持关键词高亮与匹配计数
- 命令面板输入 `>` 可执行操作：关闭重复标签、归档过期稍后阅读、冻结空闲标签、保存当前窗口为会话、切换专注模式、打开最近关闭或设置
- 顶栏“最近关闭”保留从页序关闭的标签页与分组（最多 30 条），支持一键恢复或转存到稍后阅读
- 首次安装时显示三步上手指引，介绍 Ctrl+K 命令面板、拖拽分组和划词剪切板；设置页可随时“重新查看上手指引”
- 剪切板历史支持按划词文本、来源标题、网址或备注搜索，并可只查看置顶记录
- 命名会话：把所有窗口保存为命名快照，之后一键按原窗口结构恢复
- 窗口过滤器与“合并所有窗口”；Ctrl/Cmd+点击多选标签批量拖动或批量保存
- 稍后阅读显示保存天数，过期项一键归档；支持批量选择归档/移回队列/删除（删除需二次确认），并可一键导出 Markdown；快捷入口显示真实站点图标
- 仪表盘在窗口重新聚焦或标签页变化时自动刷新；指标栏显示今日关闭/保存计数和近 7 日关闭/保存趋势；专注模式一键隐藏侧栏纯看网格
- 原生侧边栏：从工具栏弹窗或新标签页顶栏一键打开，按域名查看当前窗口标签，支持搜索、跳转、保存到稍后阅读、关闭和冻结空闲标签
- 工具栏弹窗支持一键把当前页收藏到快捷入口；快捷入口管理支持编辑名称/网址、上下移调整顺序，以及从书签栏批量导入 HTTP(S) 书签（自动去重，最多 50 个）
- 所有“保存到稍后阅读”入口（工具栏弹窗、侧边栏、仪表盘、快捷键和右键菜单）行为统一：保存当前页但**不关闭标签页**，重复保存会提示；通过快捷键或右键菜单保存页面也计入今日统计
- 设置页新增“键盘快捷键”区块，展示当前生效的快捷键并可一键打开 Chrome 快捷键设置，也可重新查看上手指引
- 设置页支持设置、规则、快捷入口、自定义分组、稍后阅读和命名会话的 JSON 备份导出/导入（导入前确认），支持恢复默认设置，可选把分组镜像到 Chrome 原生标签组
- 单独显示 localhost 端口，方便区分同时运行的本地开发项目
- 每组默认展示前 8 个标签页，可点击展开其余内容
- 支持中文和英文界面，默认跟随 Chrome 的界面语言
- 支持微信和支付宝打赏
- 无业务服务器、无外部 API 调用，扩展不会把标签页数据发送给作者
- 剪切板功能仅适用于普通 HTTP/HTTPS 网页，可随时在控制面板关闭、按网站暂停，且不会在无痕窗口采集或恢复高亮

### 从 Chrome 应用商店安装（推荐）

[在 Chrome 应用商店安装页序](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb)

Chrome 应用商店的审核与发布可能稍有延迟；如需最新打包版本，请使用下方 GitHub Release 成品。

### 使用编程代理安装

把下面的仓库地址发送给 Claude Code、Codex 等编程代理，并告诉它：

> 安装这个 Chrome 扩展，完成构建后告诉我应该在 `chrome://extensions` 中选择哪个目录。

```text
https://github.com/cuiyuanS/Tabloom
```

代理会完成下载、依赖安装和构建，并引导你在 Chrome 中加载扩展。通常约需 1 分钟。

### 安装 Release 成品（备选手动方式）

此方式不需要 Node.js 或 npm。

1. 打开仓库的 [Releases](https://github.com/cuiyuanS/Tabloom/releases) 页面。
2. 下载最新版本的扩展压缩包并解压。
3. 在 Chrome 地址栏打开 `chrome://extensions`。
4. 开启右上角的“开发者模式”。
5. 点击“加载已解压的扩展程序”。
6. 选择刚才解压得到、内部直接包含 `manifest.json` 的文件夹。
7. 打开一个新标签页，即可看到页序。

> 发布已自动化：把 `public/manifest.json` 中的版本号更新后，本地运行 `npm run release`（构建扩展、打包 zip 到 `release/` 并校验源码与产物）；再推送标签 `git tag v版本号 && git push origin v版本号`，GitHub Actions 会自动构建、测试、校验并发布带 zip 与 SHA256 的 GitHub Release。

### 从源码手动安装

要求：Node.js 20 或更高版本、Chrome 116 或更高版本。

1. 克隆仓库：

   ```bash
   git clone https://github.com/cuiyuanS/Tabloom.git
   cd Tabloom
   ```

2. 安装依赖并构建：

   ```bash
   npm install
   npm run build
   ```

3. 在 Chrome 地址栏打开 `chrome://extensions`。
4. 开启右上角的“开发者模式”。
5. 点击“加载已解压的扩展程序”。
6. 选择仓库内生成的 `dist` 文件夹。不要选择仓库根目录。
7. 打开一个新标签页，即可开始使用。

更新代码后，重新运行 `npm run build`，然后在扩展管理页点击页序卡片上的“重新加载”按钮。

### 使用方式

```text
打开新标签页
  -> 页序按网站整理所有窗口中的标签页
  -> Gmail、X 等首页进入“常用入口”
  -> 点击标题跳转到对应标签页
  -> 清理重复页面或关闭不再需要的分组
  -> 关闭前可把页面保存到“稍后阅读”
```

工具栏图标还提供当前窗口的统计信息和手动分组功能。

### 隐私说明

完整隐私政策见 [PRIVACY.md](PRIVACY.md)。

页序的功能全部在 Chrome 扩展内部运行，不使用作者的服务器，也不会向作者发送浏览记录、标签页标题或网址。设置、快捷入口与“稍后阅读”数据保存在 `chrome.storage.sync` 中；自动冻结使用的标签页活动时间保存在 `chrome.storage.session` 中，并在浏览器会话结束后失效。如果你启用了 Chrome 同步，Chrome 可能按照你的账号设置在设备之间同步 `chrome.storage.sync` 数据。

划词剪切板默认开启，但可以在工具栏控制面板关闭。选中的文字、网页标题、来源网址、颜色、时间、本地备注和可选的精确网页高亮锚点只保存在当前浏览器的 `chrome.storage.local` 中，最多保留 500 条，不参与 Chrome 同步，也不会上传到外部服务。重新打开同一个完整网址时会尝试恢复高亮；如果网页 DOM 已变化导致无法定位，历史记录仍然保留。Markdown/JSON 导出由浏览器在本地生成。剪切板功能只注入 HTTP/HTTPS 网页，并排除输入框、文本域和可编辑区域。

自动冻结通过 Chrome 原生 `tabs.discard()` 释放内存，不会关闭标签页。再次点击标签页时 Chrome 会重新加载页面；能否精确恢复滚动位置和未提交状态取决于网站及 Chrome 自身的恢复能力。

### 参与贡献

欢迎提交 Issue 和 Pull Request！`main` 分支受保护：外部贡献者的改动必须通过 Pull Request，CI 通过并由维护者审查后才能合并；维护者（`@cuiyuanS`）自己的改动无需经过 Pull Request，可直接推送到 `main`。开发环境、提交前检查和 PR 流程见 [CONTRIBUTING.md](CONTRIBUTING.md)；安全问题请按 [SECURITY.md](SECURITY.md) 私下报告，不要公开提交 Issue。

### 开源协议

本项目基于 [MIT License](LICENSE) 开源。

---

## English

### Features

- See tabs from every Chrome window in a clean grid, grouped by domain
- Launch Google, Baidu, and custom sites above the domain workspace
- Optionally group newly opened web tabs automatically, organizing the current window as soon as it is enabled
- Keep Chrome tab groups created by Tabloom session-scoped and automatically ungroup them after a browser restart
- Optionally discard web tabs after a configurable inactivity delay (15/30/60/120 minutes), keep site exceptions, or freeze idle tabs in the current window from the popup, context menu, or shortcut
- Configure ignored domains, blocked domains, custom group names, freeze exceptions, and paused clipboard sites, plus restore all settings to defaults
- Follow the browser color scheme with four selectable accent palettes
- Collect Gmail inbox, X home, YouTube, LinkedIn, and GitHub homepages in a single Launchpads group
- Click any tab to jump to it across windows without opening a duplicate
- Detect smart duplicates across tracking parameters, `www.`, trailing slashes, and HTTP/HTTPS differences, and remove redundant tabs with one click
- Use the page context menu or shortcuts: `Alt+Shift+S` saves the current page, `Alt+Shift+G` groups the current window, `Alt+Shift+F` freezes idle tabs, and `Alt+Shift+T` opens the dashboard
- Close individual tabs or an entire domain group
- Save pages for later in a checklist with queue and archive views
- Select text on ordinary web pages, choose a highlighter color, and automatically copy and save it locally
- Review clipboard history by Today, Yesterday, or date; delete entries, undo a deletion, or jump to the source page
- Copy any saved selection again with one click and pin important records; up to five pins are kept, with the oldest pin automatically released
- Copy a selection with its page title and source URL, add a local note, and export Markdown or a complete JSON backup
- Review the full local clipboard history beside the new-tab reading queue, with delete, undo, and source navigation
- Open the unified Options page from the new-tab settings icon and configure the clipboard switch directly
- Drag tabs onto another domain card or the drop card to build custom groups; overrides persist per URL, and custom groups support renaming and disbanding
- Undo tab or group closes from the toast, or use the per-row Move-to menu to regroup without dragging
- Pin custom groups, drag cards to reorder them, and export a group as a bookmarks folder; repeated manual drags offer a one-click auto rule
- Ctrl+K command palette searches and opens tabs, saved pages, and quick links; '/' focuses search with match highlighting and counts
- Type `>` in the command palette to run actions: close duplicates, archive stale saved items, freeze idle tabs, save the current windows as a session, toggle focus mode, open recently closed, or open settings
- The header's Recently closed view keeps tabs and groups closed from Tabloom (up to 30 entries) so you can restore them or save them for later
- A three-step onboarding tour appears on first install, covering Ctrl+K, drag-and-drop grouping, and the selection clipboard; replay it anytime from the Options page
- Clipboard history can be searched by text, source title, URL, or note, with an optional pinned-only filter
- Named sessions snapshot every window and restore them later as real Chrome windows
- Window filter plus merge-all-windows; Ctrl/Cmd+click multi-select for bulk drag or bulk save
- Saved items show their age with one-click stale archiving and offer bulk selection to archive, restore, or delete (with confirmation), plus one-click Markdown export; quick links show real site favicons
- The dashboard refreshes automatically when it regains focus or tabs change; the metrics rail tracks today's closed/saved counts and a 7-day closed/saved trend; focus mode hides the side panels
- Native side panel: open it from the toolbar popup or the new-tab header to review the current window's tabs by domain, with search, focus, save-for-later, close, and freeze-idle actions
- Save the current page to Quick Links from the toolbar popup in one click; Quick Links management supports editing names/URLs, moving entries up or down, and importing HTTP(S) bookmarks from the bookmark bar (deduplicated, up to 50)
- Every “save for later” entry point (popup, side panel, dashboard, shortcuts, and context menu) saves the page without closing the tab, with duplicate feedback; saves from shortcuts or the context menu count toward today's stats
- Options includes a Keyboard shortcuts section listing active shortcuts, opening Chrome's shortcut settings in one click, and replaying the onboarding tour
- Options page backs up settings, rules, quick links, custom groups, saved pages, and named sessions as JSON with import confirmation, supports restoring defaults, and offers an optional mirror onto native Chrome tab groups
- Keep localhost ports visible so local development projects are easy to tell apart
- Show the first eight tabs in each group and expand the rest on demand
- Switch between English and Simplified Chinese; the initial language follows Chrome
- Support the author through WeChat Pay or Alipay
- Run without an application server or external API calls; tab data is never sent to the author
- Keep the selection clipboard local to HTTP/HTTPS pages, with a control-panel switch, per-site pause list, and no capture or highlight restore in incognito windows
- Restore saved highlights on the exact page URL using local XPath and text context anchors

### Install from the Chrome Web Store (recommended)

[Install Tabloom from the Chrome Web Store](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb)

Chrome Web Store review and rollout can lag behind the latest release. For the newest packaged version, use the GitHub release build below.

### Install with a coding agent

Send this repository to Claude Code, Codex, or another coding agent and say:

> Install this Chrome extension. Build it, then tell me which folder to select in `chrome://extensions`.

```text
https://github.com/cuiyuanS/Tabloom
```

The agent can clone the repository, install dependencies, build the extension, and walk you through loading it in Chrome. It usually takes about one minute.

### Install a release build (manual alternative)

This method does not require Node.js or npm.

1. Open the repository's [Releases](https://github.com/cuiyuanS/Tabloom/releases) page.
2. Download and extract the latest extension archive.
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** using the toggle in the top-right corner.
5. Click **Load unpacked**.
6. Select the extracted folder that directly contains `manifest.json`.
7. Open a new tab to start using Tabloom.

> Releases are automated: bump the version in `public/manifest.json`, run `npm run release` locally (builds, packs the zip into `release/`, and validates the source and build output), then push a tag `git tag vX.Y.Z && git push origin vX.Y.Z` — GitHub Actions builds, tests, validates, and publishes the GitHub Release with the zip and its SHA256.

### Manual setup from source

Requirements: Node.js 20 or newer and Chrome 116 or newer.

1. Clone the repository:

   ```bash
   git clone https://github.com/cuiyuanS/Tabloom.git
   cd Tabloom
   ```

2. Install dependencies and create a production build:

   ```bash
   npm install
   npm run build
   ```

3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** in the top-right corner.
5. Click **Load unpacked**.
6. Select the generated `dist` folder inside the repository. Do not select the repository root.
7. Open a new tab to start using Tabloom.

After updating the source, run `npm run build` again and click **Reload** on the Tabloom card in `chrome://extensions`.

### How it works

```text
Open a new tab
  -> Tabloom groups tabs from every window by domain
  -> Homepages such as Gmail and X move into Launchpads
  -> Click a title to jump to its existing tab
  -> Remove duplicates or close groups you no longer need
  -> Save pages for later (tabs stay open) or close them afterward
```

The toolbar popup also provides current-window statistics and manual tab grouping.

### Privacy

Read the full privacy policy in [PRIVACY.md](PRIVACY.md).

Tabloom runs entirely inside the Chrome extension. It does not use the author's servers and does not send browsing history, tab titles, or URLs to the author. Settings, quick links, and saved pages use `chrome.storage.sync`. Tab activity timestamps used for automatic freezing stay in `chrome.storage.session` and expire with the browser session. When Chrome Sync is enabled, Chrome may synchronize `chrome.storage.sync` data between devices according to your account settings.

The selection clipboard is enabled by default but can be disabled from the toolbar popup. Selected text, page titles, source URLs, colors, timestamps, private notes, and highlight anchors stay in the browser's `chrome.storage.local`, are capped at 500 records, and are never synced or sent to an external service. Reopening the exact URL attempts to restore saved highlights. Markdown and JSON exports are generated locally by the browser. The content script is limited to HTTP/HTTPS pages and ignores inputs, textareas, and editable regions.

Automatic freezing uses Chrome's native `tabs.discard()` API and does not close tabs. Chrome reloads a discarded page when you return to it. Exact scroll position and unsaved page state restoration remain site- and browser-dependent.

### Contributing

Issues and pull requests are welcome! The `main` branch is protected: outside contributors must go through a pull request, pass CI, and have it reviewed by the maintainer before merging; the maintainer (`@cuiyuanS`) can push their own changes directly to `main` without a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md) for the development setup, pre-submit checks, and PR process. For security issues, report privately as described in [SECURITY.md](SECURITY.md) instead of opening a public issue.

### License

Released under the [MIT License](LICENSE).

---

## Tech stack / 技术栈

| Area / 模块               | Technology / 技术            |
| ------------------------- | ---------------------------- |
| Extension / 扩展          | Chrome Manifest V3 + CRXJS   |
| Interface / 界面          | React 18 + TypeScript        |
| Build / 构建              | Vite 6                       |
| Styling / 样式            | Tailwind CSS + component CSS |
| State / 状态              | Zustand + React state        |
| Domain parsing / 域名解析 | tldts                        |
| Storage / 存储            | `chrome.storage.sync`        |
| Icons / 图标              | Lucide React                 |
| Tests / 测试              | Vitest + ESLint + TypeScript |

## Development / 开发

```bash
npm install
npm run dev
```

Load the generated `dist` folder in `chrome://extensions`. The development build updates while Vite is running.

在 `chrome://extensions` 中加载生成的 `dist` 文件夹。Vite 运行期间，开发构建会持续更新。

### Publish a release / 发布版本

Chrome Web Store maintainers should update the canonical English listing in [`docs/chrome-web-store/listing-en.md`](docs/chrome-web-store/listing-en.md) and place final promotional images in [`docs/chrome-web-store/assets/`](docs/chrome-web-store/assets/) / Chrome 应用商店发布维护者应在 [`docs/chrome-web-store/listing-en.md`](docs/chrome-web-store/listing-en.md) 更新英文商店文案，并将最终宣传图片放入 [`docs/chrome-web-store/assets/`](docs/chrome-web-store/assets/)。

1. Run `npm run release` and verify the generated `release/tabloom-<version>-chrome-web-store.zip` / 运行 `npm run release`，并验证生成的 `release/tabloom-<version>-chrome-web-store.zip`。
2. Push a version tag: `git tag v<version> && git push origin v<version>` / 推送版本标签：`git tag v<version> && git push origin v<version>`。
3. GitHub Actions runs CI (typecheck, lint, locale validation, build, tests), packs the zip with its SHA256 checksum, and creates the GitHub Release / GitHub Actions 会运行 CI（类型检查、Lint、多语言校验、构建、测试），打包 zip 及 SHA256 校验文件并创建 GitHub Release。
4. Test the downloaded archive with **Load unpacked** before publishing / 发布前下载该文件，并通过“加载已解压的扩展程序”完成验证。

### Quality checks / 质量检查

```bash
npm run typecheck
npm run lint
npm test
npm run format:check
npm run build
```

## Permissions / 权限

| Permission / 权限 | Purpose / 用途                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `tabs`            | Read, focus, close, and group browser tabs / 读取、切换、关闭和整理标签页                                                                |
| `tabGroups`       | Create and update Chrome tab groups / 创建和更新 Chrome 标签页分组                                                                       |
| `storage`         | Save settings, rules, saved pages, clipboard history, sessions, and stats / 保存设置、规则、稍后阅读、剪切板历史、会话和统计             |
| `alarms`          | Check periodically for inactive tabs and clear transient toolbar badges / 定期检查闲置标签页并清除临时角标                               |
| `contextMenus`    | Add page context-menu actions for saving, grouping, freezing, and clipboard pause / 提供保存、整理、冻结和暂停划词的网页右键菜单         |
| `clipboardWrite`  | Copy a selection or saved clipboard item to the system clipboard / 将划词或历史记录写入系统剪切板                                        |
| `scripting`       | Reinject the clipboard helper into web tabs already open when Tabloom is installed or updated / 安装或更新时向已打开网页补注入划词功能   |
| `bookmarks`       | Import bookmarks-bar links into Quick Links and export a group only when you click the action / 仅在用户点击时导入书签栏或导出书签文件夹 |
| `favicon`         | Show local site icons for quick links and sidebar tabs / 显示快捷入口和侧边栏的本地站点图标                                              |
| `sidePanel`       | Open Tabloom's native sidebar when you click the sidebar button / 点击按钮时打开原生侧边栏                                               |
| HTTP/HTTPS hosts  | Show and restore local highlights on ordinary web pages / 在普通网页显示并恢复本地高亮                                                   |

The selection clipboard content script and host permissions are limited to `http://*/*` and `https://*/*`. Chrome internal pages and the Chrome Web Store remain excluded by browser security rules. Selected page content is processed locally and is never sent to Tabloom servers.
