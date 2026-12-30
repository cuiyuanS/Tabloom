# Security Policy / 安全策略

## Supported versions / 支持的版本

Security fixes are provided for the latest release on the `main` branch and in the Chrome Web Store. / 安全修复仅覆盖 `main` 分支上的最新版本以及 Chrome 应用商店中的最新版本。

| Version / 版本 | Supported / 是否支持 |
| --- | --- |
| Latest release / 最新发布 | ✅ |
| Older releases / 旧版本 | ❌ |

## Reporting a vulnerability / 报告漏洞

Please **do not** open a public issue for security problems.

请**不要**通过公开 Issue 报告安全问题。

1. Open a private report at [Security advisories](https://github.com/cuiyuanS/Tabloom/security/advisories/new) (GitHub Private Vulnerability Reporting). / 通过 [Security advisories](https://github.com/cuiyuanS/Tabloom/security/advisories/new) 私下提交报告。
2. Include the affected version, Chrome version, reproduction steps, and any proof-of-concept details. / 请附上受影响的版本、Chrome 版本、复现步骤和必要的 PoC 说明。
3. You can expect an initial response within a few days. Please allow time for a fix before public disclosure. / 通常会在几天内给出初步回复，请在修复发布前暂时保密。

## Scope / 范围

Tabloom is a local-first Chrome extension. It has no backend service and does not send tab data, clipboard records, or settings to the author. / 页序是本地优先的 Chrome 扩展，没有后端服务，不会向作者发送标签页数据、剪切板记录或设置。

In scope / 属于范围：

- Extension permission or content-script issues that could expose browsing data or page content. / 可能泄露浏览数据或网页内容的权限、内容脚本问题。
- Vulnerabilities in the build, release archive, or GitHub Actions workflows. / 构建、发布压缩包或 GitHub Actions 工作流中的安全问题。
- Dependency vulnerabilities that affect the shipped extension. / 影响扩展运行依赖的漏洞。

Out of scope / 不属于范围：

- Issues that require malicious extensions or a compromised browser profile. / 需要恶意扩展或被攻破的浏览器配置才能触发的问题。
- Best-effort highlight restoration failing on sites that changed their DOM. / 网站 DOM 变化导致的高亮恢复失败。
- Missing hardening features that do not constitute a vulnerability. / 不构成漏洞的加固建议。