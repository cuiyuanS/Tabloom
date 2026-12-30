# Permission justifications (Chrome Web Store privacy practices)

## bookmarks

zh-CN:
> 仅在用户点击分组卡片上的"导出为书签文件夹"按钮时使用。扩展会在 Chrome 书签栏的"其他书签"下创建一个以分组命名的文件夹,并把该分组中的标签页保存进去。扩展不会读取、修改或上传任何已有书签,全部操作均在本地、且仅在用户主动点击时发生。

en:
> Used only when you click "Export as a bookmarks folder" on a group card. Tabloom creates a folder under "Other bookmarks" and saves that group's tabs into it. Existing bookmarks are never read, modified, or uploaded — everything happens locally, only on your explicit click.

## favicon

zh-CN:
> 仅用于在新标签页的"快捷入口"中显示用户自行添加网站的站点图标。图标通过 Chrome 本地图标服务(chrome-extension://<扩展ID>/_favicon/)读取,缓存于本地,不会向任何服务器发送网址、浏览记录或其他数据;图标加载失败时回退显示首字母。

en:
> Used only to show site icons for the quick links you add on the new tab page. Icons are read locally through Chrome's favicon service (chrome-extension://<id>/_favicon/) and stay on the device — no URLs or browsing data are sent to any server. If an icon cannot be loaded, the first letter of the site is shown instead.
