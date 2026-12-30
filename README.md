# Tabloom｜页序

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Chrome 116+](https://img.shields.io/badge/Chrome-116%2B-blue.svg)](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh)
[![Latest release](https://img.shields.io/github/v/release/cuiyuanS/Tabloom?display_name=tag)](https://github.com/cuiyuanS/Tabloom/releases)
[![CI Release](https://github.com/cuiyuanS/Tabloom/actions/workflows/release.yml/badge.svg)](https://github.com/cuiyuanS/Tabloom/actions/workflows/release.yml)

> 本仓库只包含可安装的 Chrome 扩展构建产物（Manifest V3），不包含 TypeScript / React 源码。
> This repository contains the packaged Manifest V3 Chrome extension build only; the TypeScript / React source code is not included.

**页序 Tabloom** 是一款面向同时打开大量标签页用户的双语 Chrome 扩展：它在每个窗口内按网站整理标签页，把所有窗口的标签汇总到一个干净的新标签页工作台，并附带本地选区剪贴板与划词高亮能力，帮你快速找页面、去重复、稍后再读，同时个人数据始终留在本地浏览器。

Tabloom is a bilingual Chrome extension for people who live with dozens of tabs. It groups tabs by website inside each window, brings every window's tabs together in a clean new-tab workspace, and adds a local selection clipboard with text highlighting — so you can find pages fast, remove duplicates, save things for later, and keep your personal data on your own device.

## 截图 / Screenshots

![指挥中心总览](store-assets/01-command-center.png)

![标签分组与划词高亮](store-assets/02-tabs-and-highlights.png)

![完整工作流](store-assets/03-complete-workflow.png)

## 中文

### 核心功能

**标签页整理**

- 在每个 Chrome 窗口内按网站域名分组标签页
- 跨多个浏览器窗口查看、跳转，关闭单个标签页或整个分组
- 检测并一键清理完全重复的页面
- 将页面保存到稍后阅读队列与归档视图
- 可选自动整理新打开的标签页，开启时立即整理当前窗口（默认关闭）
- 可选自动冻结闲置 30 分钟的标签页以释放内存（默认关闭）
- 页序创建的标签组仅在当前浏览器会话内保留，重启后自动拆组
- 快捷入口：Google、百度与用户自定义网站
- 显示 localhost 端口，便于区分本地开发项目
- 可配置忽略域名、禁止分组域名、自定义分组名称、主题与四套强调色
- 集中整理 Gmail、X、YouTube、LinkedIn、GitHub 首页

**选区剪贴板与划词高亮**

- 在普通网页选中文字，从调色板选择高亮颜色，自动复制并本地保存
- 再次访问同一页面时，基于 URL、XPath 与文本上下文尽力恢复高亮
- 按今天、昨天或指定日期查看剪贴板历史；删除、撤销删除或回到原页面
- 一键重新复制任意已保存选区；最多置顶五条重要选区
- 为已保存选区添加私密备注；复制时附带页面标题与来源 URL
- 将剪贴板记录导出为 Markdown 或 JSON
- 选区剪贴板可在控制面板整体开启或关闭

### 安装

**方式一：从 Chrome 应用商店安装（推荐）**

[在 Chrome 应用商店安装页序](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb)

**方式二：交给编程代理安装**

把下面的仓库地址发给 Claude Code、Codex 等编程代理，并告诉它：

> 安装这个 Chrome 扩展。下载仓库后，指导我在 `chrome://extensions` 中加载它。

```text
https://github.com/cuiyuanS/Tabloom
```

通常约需 1 分钟。

**方式三：手动加载已解压扩展**

1. 点击 GitHub 页面上的 **Code → Download ZIP**。
2. 解压下载的 ZIP 文件。
3. 在 Chrome 地址栏打开 `chrome://extensions`。
4. 开启右上角的“开发者模式”。
5. 点击“加载已解压的扩展程序”。
6. 选择解压后直接包含 `manifest.json` 的文件夹。
7. 打开一个新标签页即可使用页序。

### 隐私说明

扩展不使用作者的服务器，也不会向作者发送浏览历史、标签页标题、网址或剪贴板记录。设置、快捷入口和稍后阅读内容保存在 `chrome.storage.sync` 中；自动冻结的活动时间保存在仅当前会话有效的 `chrome.storage.session` 中；剪贴板记录保存在本地浏览器存储，上限 500 条，不通过 Chrome 同步。Chrome 可能根据账号同步设置在设备之间同步 `chrome.storage.sync` 数据。

自动冻结不会关闭标签页；再次点击后 Chrome 会重新加载页面，滚动位置和未保存状态能否完整恢复取决于网站和浏览器。高亮恢复属于尽力而为，网站大幅改动内容或结构时可能失效；选区剪贴板不会在受限制的 Chrome 页面、输入框、文本域或可编辑区域运行。

### 参与贡献

欢迎提交 Issue 与 Pull Request。`main` 分支受保护：所有改动必须通过 Pull Request 提交，由维护者审查通过后才能合并，不直接向 `main` 推送。

## English

### Features

**Tab organization**

- Group tabs by website domain inside each Chrome window
- Jump across windows and close individual tabs or whole groups
- Detect and remove exact duplicate pages with one click
- Save pages to a reading queue and archive
- Optionally group newly opened tabs automatically and organize the current window when enabled (off by default)
- Optionally discard idle tabs after 30 minutes to free memory (off by default)
- Tab groups created by Tabloom last for the current browser session only and are ungrouped after restart
- Quick links for Google, Baidu, and custom websites
- Keep localhost ports visible to distinguish local development projects
- Configure ignored domains, blocked domains, custom group names, theme, and four accent palettes
- Collect Gmail, X, YouTube, LinkedIn, and GitHub homepages together

**Selection clipboard & highlights**

- Select text on any web page, pick a highlight color, and copy it to a local saved entry automatically
- Restore highlights on revisit using URL, XPath, and text context (best effort)
- Review clipboard history by today, yesterday, or a specific date; delete, undo deletion, or open the source page
- Re-copy any saved selection with one click; pin up to five important selections
- Add private notes; copy selections together with page title and source URL
- Export clipboard records as Markdown or JSON
- Toggle the selection clipboard on or off from the control panel

### Installation

**Option 1: Install from the Chrome Web Store (recommended)**

[Install Tabloom from the Chrome Web Store](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb)

**Option 2: Install with a coding agent**

Send this repository to Claude Code, Codex, or another coding agent and say:

> Install this Chrome extension. Download the repository and guide me through loading it in `chrome://extensions`.

```text
https://github.com/cuiyuanS/Tabloom
```

It usually takes about one minute.

**Option 3: Load the unpacked extension manually**

1. Click **Code → Download ZIP** on GitHub.
2. Extract the downloaded ZIP archive.
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** in the top-right corner.
5. Click **Load unpacked**.
6. Select the extracted folder that directly contains `manifest.json`.
7. Open a new tab to start using Tabloom.

### Privacy

The extension does not use the author's servers and does not send browsing history, tab titles, URLs, or clipboard records to the author. Settings, quick links, and saved pages use `chrome.storage.sync`; freeze timestamps stay in session-only `chrome.storage.session`; clipboard records live in local browser storage, are capped at 500 entries, and are not synced through Chrome Sync. Chrome may synchronize `chrome.storage.sync` data between devices according to your account settings.

Automatic freezing does not close tabs. Chrome reloads the page when you return, but scroll position and unsaved-state restoration depend on the site and browser. Highlight restoration is best effort and may fail if a site changes its content or structure substantially. The selection clipboard does not run on restricted Chrome pages, input fields, textareas, or editable areas.

### Contributing

Issues and pull requests are welcome. The `main` branch is protected: all changes must come through a pull request and are merged by the maintainer after review; do not push directly to `main`.

## 打赏 / Donate

如果页序对你有帮助，欢迎请作者喝杯咖啡。

| 微信 | 支付宝 |
| --- | --- |
| ![WeChat Pay](wechat.jpg) | ![Alipay](alipay.jpg) |

## License

Released under the [MIT License](LICENSE).
