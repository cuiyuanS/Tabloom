# Chrome Web Store privacy practices copy

Use the English text in the Developer Dashboard. The Chinese text is a reference translation for review preparation.

## Single purpose

en:

> Tabloom provides one integrated browser-workspace purpose: organizing tabs across Chrome windows and helping users capture and return to useful browsing content from the new-tab page.

zh-CN:

> 页序提供一个整合的浏览器工作台用途：跨 Chrome 窗口整理标签页，并帮助用户在新标签页中捕获和返回有价值的浏览内容。

## Permission justifications

### alarms

en:

> Periodically checks for inactive tabs when the optional automatic tab-discarding feature is enabled, and schedules a short local timer to clear the toolbar badge after feedback.

zh-CN:

> 仅在开启可选的自动休眠标签功能时定期检查闲置标签页，并用短时本地定时器清除工具栏徽标反馈。

### bookmarks

en:

> Reads the bookmarks-bar subtree only when the user clicks "Import from bookmarks bar" to turn HTTP(S) bookmarks into quick links, and creates a bookmarks folder only when the user clicks "Export as a bookmarks folder" on a group card.

zh-CN:

> 仅在用户点击「从书签栏导入」时读取书签栏中的 HTTP(S) 书签并转换为快捷入口；仅在用户点击分组卡片上的「导出为书签文件夹」时创建书签文件夹。

### clipboardWrite

en:

> Writes a user-selected passage or a clipboard-history item the user explicitly chooses to copy to the system clipboard.

zh-CN:

> 将用户选中的文本，或用户明确选择重新复制的剪切板历史记录写入系统剪贴板。

### contextMenus

en:

> Adds right-click page actions to save the current page for later, pause or resume the selection clipboard for the current site, freeze idle tabs in the current window, and group tabs in the current window.

zh-CN:

> 在网页右键菜单中提供保存当前页到稍后阅读、按网站暂停/恢复选区剪贴板、冻结当前窗口空闲标签、整理当前窗口标签页等操作。

### favicon

en:

> Displays site icons locally for user-added quick links and tabs in the side panel through Chrome's local _favicon/ service; no URLs are sent to any external server and a letter fallback is shown when an icon is unavailable.

zh-CN:

> 仅用于在快捷入口和侧边栏中通过 Chrome 本地 _favicon/ 服务显示站点图标，不向任何外部服务器发送网址；图标不可用时显示首字母。

### scripting

en:

> Injects the selection-clipboard content script into HTTP/HTTPS tabs that were already open when the extension is installed or updated, so the user does not have to reload existing pages.

zh-CN:

> 在扩展安装或更新时，向已打开的 HTTP/HTTPS 标签页注入选区剪贴板辅助脚本，避免用户刷新已有页面。

### sidePanel

en:

> Displays Tabloom's native side panel when the user clicks "Open sidebar" in the toolbar popup or new-tab header.

zh-CN:

> 仅在用户点击工具栏弹窗或新标签页顶栏的「打开侧边栏」按钮时显示原生侧边栏。

### storage

en:

> Stores synchronized workspace preferences, rules, quick links, custom groups, and saved pages in chrome.storage.sync; local clipboard history, named sessions, recently closed entries, stats, and onboarding state in chrome.storage.local; and session-scoped tab activity timestamps in chrome.storage.session.

zh-CN:

> 在 chrome.storage.sync 保存可同步的设置、规则、快捷入口、自定义分组和稍后阅读；在 chrome.storage.local 保存剪切板历史、命名会话、最近关闭、统计和上手指引状态；在 chrome.storage.session 保存会话级标签活动时间戳。

### tabGroups

en:

> Creates, names, colors, updates, and removes Chrome tab groups used to organize tabs by site and mirrors custom groups to native Chrome tab groups when the user enables that option.

zh-CN:

> 创建、命名、设置颜色、更新和移除用于按网站整理标签页的 Chrome 标签组；在用户开启镜像选项时把自定义分组同步为 Chrome 原生标签组。

### tabs

en:

> Reads tab titles, URLs, window membership, and activity state so Tabloom can display, focus, deduplicate, close, group, save, and optionally discard tabs at the user's direction.

zh-CN:

> 读取标签页标题、网址、所属窗口和活动状态，以便按用户指令显示、聚焦、去重、关闭、分组、保存和可选冻结标签页。

### Host permission: http://_/_ and https://_/_

en:

> Runs the selection-clipboard helper on ordinary HTTP/HTTPS pages so users can capture selected text and Tabloom can display or attempt to restore locally saved highlights. This access does not include Chrome internal or other restricted pages.

zh-CN:

> 在普通网页中运行选区剪贴板辅助脚本，以便用户选中文本时采集剪切板内容，并显示或尝试恢复本地保存的高亮。不包含 Chrome 内部页面或其他受限制页面。

## Other Privacy practices form answers

- Remote code: **No, I am not using remote code.**
- Data collection: **Tabloom does not collect or transmit user data.** All processing and storage happen locally in Chrome; there is no backend or external API.
- Data types to disclose in the privacy policy: website content (selected text and page metadata), browsing activity (tab titles, URLs, and window membership), and bookmarks are processed locally only when needed for the user's requested features. They are never sold, used for unrelated purposes, or transferred to third parties.
- Limited Use certification: **Yes**, data is used only to provide Tabloom's user-facing features.
- Privacy policy URL: `https://github.com/cuiyuanS/Tabloom/blob/main/PRIVACY.md`
- Homepage URL: `https://github.com/cuiyuanS/Tabloom`
- Support URL: `https://github.com/cuiyuanS/Tabloom/issues`

## Reviewer test instructions

> Tabloom is a local-only Manifest V3 extension. To test:
>
> 1. Open a new tab to view the dashboard. Tabs opened in ordinary HTTP/HTTPS pages are grouped by registrable domain. Click the toolbar icon or press Alt+Shift+T to reopen the dashboard.
> 2. Open two pages on the same site (for example, two wikipedia.org pages or the local test pages), then use "Remove duplicates" or the group close button to verify tab management and undo feedback.
> 3. Save a page with Alt+Shift+S or the right-click menu "Save this page for later"; confirm the source tab stays open and the page appears under Saved for later.
> 4. Open a normal HTTP/HTTPS article, select a sentence, choose a highlighter color, and confirm the palette appears (Selection Clipboard is enabled by default). Open Options to disable it, or right-click a page to pause it per site.
> 5. Click "Open sidebar" in the new-tab header or toolbar popup to open the native side panel.
> 6. In Options > Quick Links, click "Import from bookmarks bar" to test the bookmarks permission; the extension reads only the bookmarks bar on that click. On a group card, use "Export as bookmarks folder" to test bookmark creation.
> 7. In Options, verify the Keyboard shortcuts section, the automatic grouping/auto-freeze switches (both disabled by default), and JSON backup export/import. No network requests are required; all data stays in Chrome storage.
