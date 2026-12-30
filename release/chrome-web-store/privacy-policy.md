# Tabloom / 页序 Privacy Policy

_Last updated: 2026-12-30_

Tabloom ("页序", "we", "us") is a Chrome extension that organizes tabs, saves pages for later, manages quick links, and captures selected text in a local clipboard. This policy explains what data the extension handles and how it is kept private.

## Summary

Tabloom does not operate a server and does not transmit your browsing data to the developer or to third parties. All extension features run locally in your browser, and the developer does not collect, sell, or share your personal data.

## Data stored locally in Chrome

Depending on which features you use, Tabloom stores the following data inside Chrome's extension storage:

- **Settings and rules:** theme, accent color, language, grouping rules, ignored/blocked domains, freeze settings, clipboard settings, and onboarding state.
- **Workspace data:** quick links, custom groups, saved pages, and named sessions. Some of this data is stored in `chrome.storage.sync` and may be synchronized across your devices by Chrome according to your Google account settings; the developer cannot access it.
- **Selection clipboard:** selected text, page title, source URL, highlight color, timestamp, local notes, and highlight anchors (URL, XPath, and text context). Clipboard history is stored in `chrome.storage.local`, is limited to 500 records, and is not synchronized by Tabloom.
- **Recent activity:** recently closed entries, today's counters, 7-day usage summaries, and session-scoped tab activity timestamps. Session timestamps use `chrome.storage.session` and expire when the browser session ends.
- **Local backups:** JSON and Markdown files are generated locally on your device when you explicitly export them. Tabloom does not upload these files.

## Permissions and how they are used

- **tabs, tabGroups:** Display, focus, group, ungroup, deduplicate, close, save, and optionally discard tabs at your direction, and manage Chrome tab groups.
- **storage:** Store the local data described above.
- **alarms:** Run optional auto-freeze checks and clear toolbar badge feedback.
- **contextMenus:** Provide right-click actions for saving the current page, pausing the clipboard on a site, freezing idle tabs, and grouping the current window.
- **clipboardWrite:** Copy selected text or a history item you choose to copy to the system clipboard.
- **scripting and HTTP/HTTPS host access:** Run the selection-clipboard helper on ordinary web pages and restore locally saved highlights. Restricted Chrome pages are excluded.
- **sidePanel:** Open Tabloom's native sidebar when you click the sidebar button.
- **bookmarks:** Read bookmarks-bar links only when you click "Import from bookmarks bar", and create a folder only when you click "Export as a bookmarks folder".
- **favicon:** Display site icons locally through Chrome's favicon service for quick links and sidebar tabs.

## Data sharing and third parties

Tabloom has no backend, analytics, advertising, or external API calls. We do not sell, rent, or share user data. Chrome itself may process data as part of browser features such as Chrome Sync or the local favicon service, subject to Google's policies.

## Your choices

You can disable the selection clipboard at any time, pause it per site from the right-click menu, delete clipboard history, edit or delete quick links, delete saved pages, and export or import a local JSON backup. Removing the extension removes its stored data from Chrome.

## Children's privacy

Tabloom is not directed to children and does not knowingly collect personal information from children.

## Changes

We may update this policy when Tabloom's features change. Updates will be published in this repository with a new "Last updated" date.

## Contact

Questions about this policy can be opened as an issue at https://github.com/cuiyuanS/Tabloom/issues or sent to the developer through the contact details on the Chrome Web Store listing.

---

# 页序（Tabloom）隐私政策

_最后更新：2026-12-30_

页序是一款用于整理标签页、稍后阅读、管理快捷入口和本地划词剪贴板的 Chrome 扩展。本政策说明扩展处理哪些数据，以及如何保护这些数据。

## 概要

页序没有服务器，不会把浏览数据发送给开发者或第三方。所有功能都在浏览器本地运行，开发者不会收集、出售或共享你的个人数据。

## 保存在 Chrome 本地的数据

根据你使用的功能，页序会在 Chrome 扩展存储中保存：

- **设置和规则**：主题、强调色、语言、分组规则、忽略/屏蔽域名、冻结设置、剪贴板设置和上手指引状态。
- **工作区数据**：快捷入口、自定义分组、稍后阅读和命名会话。其中部分数据保存在 `chrome.storage.sync`，Chrome 可能依据你的 Google 账号设置在不同设备间同步，开发者无法读取。
- **选区剪贴板**：选中文字、网页标题、来源网址、高亮颜色、时间、本地备注和用于恢复高亮的锚点（网址、XPath 和文本上下文）。剪切板历史保存在 `chrome.storage.local`，最多 500 条，不会通过页序同步。
- **近期活动**：最近关闭记录、今日统计、近 7 日趋势和会话级标签活动时间戳。会话时间戳保存在 `chrome.storage.session`，浏览器会话结束后失效。
- **本地备份**：当你主动导出时，JSON 和 Markdown 文件在本地生成，页序不会上传。

## 权限用途

- **tabs、tabGroups**：按你的指令显示、聚焦、分组、解散分组、去重、关闭、保存和可选休眠标签页，并管理 Chrome 原生标签组。
- **storage**：保存上述本地数据。
- **alarms**：执行可选的自动休眠检查和清除工具栏徽标反馈。
- **contextMenus**：提供保存当前页、按网站暂停剪贴板、冻结空闲标签、整理当前窗口的右键菜单。
- **clipboardWrite**：把选中的文字或你选择重新复制的历史记录写入系统剪贴板。
- **scripting 和 HTTP/HTTPS 网站访问权限**：在普通网页中运行选区剪贴板辅助脚本并恢复本地保存的高亮，不包含受限制的 Chrome 页面。
- **sidePanel**：在你点击侧边栏按钮时打开原生侧边栏。
- **bookmarks**：只有点击「从书签栏导入」时才读取书签栏链接，只有点击「导出为书签文件夹」时才创建书签文件夹。
- **favicon**：通过 Chrome 本地 favicon 服务为快捷入口和侧边栏标签页显示站点图标。

## 数据共享与第三方

页序没有后端、统计、广告或外部 API 调用。我们不会出售、出租或共享用户数据。Chrome 可能作为浏览器功能的一部分处理数据（例如 Chrome Sync 和本地 favicon 服务），适用 Google 的相关政策。

## 你的选择

你可以随时在控制面板关闭选区剪贴板、在右键菜单按网站暂停、删除剪切板历史、编辑或删除快捷入口、删除稍后阅读，以及导出/导入本地 JSON 备份。卸载扩展会从 Chrome 中移除其存储的数据。

## 儿童隐私

页序不面向儿童，也不会主动收集儿童的个人信息。

## 政策更新

功能变化时我们可能更新本政策，更新后会发布在本仓库并修改「最后更新」日期。

## 联系方式

如对本政策有疑问，可在 https://github.com/cuiyuanS/Tabloom/issues 提交 Issue，或通过 Chrome 应用商店页面的开发者联系方式与我们联系。
