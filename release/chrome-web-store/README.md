# Tabloom 0.1.5 Chrome 应用商店上线材料

当前线上版本是 `0.1.4`（2026-11-04 更新），本次准备的是可直接提交的 `0.1.5` 更新包。商店条目已存在，**不需要重新创建条目，也不需要再付 $5 注册费**。

- 商店条目 ID：`ljhcfhoahkhngdmgpgpldaacdgimifbh`
- 线上商店页：<https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh>
- 版本：`0.1.5`
- 上传包：本目录 `tabloom-0.1.5-chrome-web-store.zip`（841.4 KiB，154 个文件，manifest.json 在压缩包根目录）
- SHA-256：`9e9a1aeabc4b12660972eb782813b7cddea3cb1c6c38d6b169e32415370bfee1`
- 公开隐私政策：<https://github.com/cuiyuanS/Tabloom/blob/main/PRIVACY.md>（已随本次提交加入仓库，推送后生效）

## 一、目录里有什么

| 文件                                       | 用途                                                               |
| ------------------------------------------ | ------------------------------------------------------------------ |
| `tabloom-0.1.5-chrome-web-store.zip`       | 直接上传到 Chrome Web Store 的扩展包                               |
| `screenshots/01-03`                        | 3 张 1280×800 商店截图，按顺序上传                                 |
| `promo/04-small-promo-tile-440x280.png`    | 440×280 小型宣传图                                                 |
| `promo/05-marquee-promo-tile-1400x560.png` | 1400×560 大图（Marquee）                                           |
| `store-listing-en.md`                      | 英文商店文案：商品名称、简短说明、详细说明                         |
| `store-listing-zh-CN.md`                   | 简体中文商店文案：商品名称、简短说明、详细说明                     |
| `privacy-practices.md`                     | 隐私权实务表单：单一用途、每个权限的理由、数据收集、审核员测试步骤 |
| `privacy-policy.md`                        | 隐私政策副本（线上地址见上）                                       |
| `copy-paste/`                              | 方便直接复制粘贴的纯文本字段                                       |

## 二、上传步骤（Chrome Web Store Developer Dashboard）

1. 用维护者账号登录 <https://chrome.google.com/webstore/devconsole>，找到已有的「页序」条目。
2. 进入 **Package / 软件包**，点击 **Upload new package / 上传新软件包**，选择本目录的 `tabloom-0.1.5-chrome-web-store.zip`。
   - 确认显示版本为 `0.1.5`，没有 manifest 错误或权限新增提示（权限列表与 0.1.4 相同）。
3. 进入 **Store listing / 商品详情**：
   - **语言 / Language**：默认英文；分别编辑 English 与 简体中文两套文案，其他语言保留原有翻译即可。
   - **Summary / 简短说明**：复制 `copy-paste/short-description.txt`（中文可用 `store-listing-zh-CN.md` 的「简短说明」）。
   - **Description / 详细说明**：复制 `copy-paste/detailed-description-en.txt` 和 `copy-paste/detailed-description-zh-CN.txt`。
   - **Category / 类别**：Productivity（生产力）。
   - **Homepage URL**：`https://github.com/cuiyuanS/Tabloom`
   - **Support URL**：`https://github.com/cuiyuanS/Tabloom/issues`
   - **Privacy policy URL**：`https://github.com/cuiyuanS/Tabloom/blob/main/PRIVACY.md`
   - **Screenshots / 截图**：按顺序上传 `screenshots/01-command-center.png`、`02-tabs-and-highlights.png`、`03-complete-workflow.png`。
   - **Small promo tile**：上传 `promo/04-small-promo-tile-440x280.png`。
   - **Marquee promo tile**：上传 `promo/05-marquee-promo-tile-1400x560.png`。
   - 商店图标沿用扩展包内的 128×128 图标，无需单独上传。
4. 进入 **Privacy practices / 隐私权实务**：
   - **Single purpose / 单一用途**：复制 `privacy-practices.md` 中「Single purpose」的英文段落。
   - **Permission justifications / 权限理由**：逐个复制 `alarms`、`bookmarks`、`clipboardWrite`、`contextMenus`、`favicon`、`scripting`、`sidePanel`、`storage`、`tabGroups`、`tabs`、`Host permission` 的英文段落。
   - **Remote code**：选择 **No, I am not using remote code**。
   - **Data collection / 数据使用**：选择不收集用户数据（与当前线上披露一致：此产品不会收集或使用您的数据）；如在文本框中需要说明，写明所有数据仅在本地 Chrome 存储中处理，无后端、无外部 API。
   - **Limited Use**：勾选符合 Limited Use 要求。
   - **Reviewer notes / 审核员说明**：复制 `copy-paste/reviewer-notes.txt`。
5. 进入 **Distribution / 分发**：Public（公开）、Free（免费）、所有地区；建议先选择 **Defer publishing / 审核通过后手动发布**，以便审核通过后自己确认再上线。
6. 点击 **Submit for review / 提交审核**。审核通常几小时到几天；通过后如为手动发布，再点击 Publish。

## 三、提交前已经做过的校验

- 本地完整校验通过：`typecheck`、`lint`、`i18n:validate`、`vitest`（278 passed，24 skipped 为 Windows 缺少 `unzip` 的发布脚本单测，Linux CI 会跑）、`build`、`release:validate --source-only`。
- 商店素材已用当前最新生产界面重新截图和渲染，包含 0.1.4 之后新增的侧边栏、批量管理、命令面板、快捷入口等变化；截图不再出现首次上手指引遮挡。
- ZIP 已校验可正常解压、manifest 版本为 `0.1.5`、所有引用文件存在，未打包 `src`、`docs`、`node_modules` 或任何密钥文件。
- 权限理由已按当前代码更新，特别是 `bookmarks` 现在包含用户主动点击「从书签栏导入」的使用场景，不能继续沿用旧版“从不读取已有书签”的说法。

## 四、上线后顺手做（可选）

- 推送标签 `git tag v0.1.5 && git push origin v0.1.5` 会自动触发 GitHub Release，生成 `tabloom-0.1.5-chrome-web-store.zip` 和 `.sha256` 并挂到 Releases；本地仓库的 `release/tabloom-0.1.5-chrome-web-store.zip` 已经是同一个包。
- 当前 `README.md` 商店安装链接和 GitHub Releases 链接无需修改（仍指向同一商店条目）；商店审核通过后线上会自动显示 0.1.5 和更新日期。
- 其余 53 种语言的商店文案保持旧版即可正常提交；如需同步新功能，只需后续更新 `docs/chrome-web-store/listings/` 下对应语言文件。
