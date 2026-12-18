# 轻鸿浏览器（LiteHarmonyBrowser）

> 运行在华为 Lite Wearable 手表上的纯 JS 文本浏览器 / 小说阅读器。
> 当前版本：**1.2.0.r（versionCode 1200）** ｜ 工具链 DevEco Studio 26.0.1 / SDK 26.0.1 ｜ 包名：`com.example.litewearbrowser`
> 目标设备：**仅 HUAWEI WATCH FIT 5 Pro（408×480 方屏 rect）**。v1.2.0.r 起剔除全部圆屏（GT 466×466）代码与资源，`distroFilter` 收窄为 `rect / 408*480`，只推方表。

## 一、这是什么

- 输入网址或关键词抓取网页正文，按手表屏幕自动分页阅读。
- 支持书签、历史、离线网页、字号/行距、屏幕常亮。
- 支持小说搜索：输入书名 → 必应 RSS → 自动打开第一条结果。
- **增强搜索**：手动保存 DeepSeek API Key（本地持久化）→ Search 找网页 → Fetch 抓取全文 → 纯文本阅读。
  - **v1.2.0.r：彻底取消内置/默认 API Key**（源码、包体、日志均不含 Key）。首次进入增强搜索必须由用户在手表上手动输入并保存；清除后回到设置视图。
- **Key 输入兼容**：系统安全键盘没有 `-` 时，直接输入 `sk` 后面的内容即可，保存时自动补 `sk-`。
- **RSS 新闻**：5 个公共 RSS 源，列表/频道/详情三视图，支持阅读原文。
- **v1.2.0.r 视觉：Liquid Glass 设计语言**（watchOS 风格）。黑底 + 半透明玻璃层（`rgba` 白 9.5%/16%/22% 三档）+ 1px 高光描边 + 大圆角胶囊；tint 蓝 `#0091FF`、语义色 Green `#30D158` / Red `#FF4245`。lite 不支持模糊/阴影/渐变，玻璃感用「半透明层叠 + 高光边 + 8/16/22 明度分层」近似（带 6 位实色回退声明）。
- 无 WebView，全部由 `@system.fetch` + 自研 HTML/RSS 解析 + 分页渲染实现。
- 最终 HAP 为 **BIN-only**：页面图片和应用图标均为 `.bin`，安装包内 0 个 PNG（源文件开发阶段仍保留 PNG）。
- 打包**不含 `.bc` 字节码**：运行时直接解析同名 `.js`。
- **v1.2.0.r 体积**：剔除 9 个圆屏页面与全部圆屏分支后，HAP 329,816 → **187,926 B（-43.0%）**，`.app` 179,031 B（含搜索热修）。
- **平台版本**：`compatibleSdkVersion = targetSdkVersion = 6.1.0(23)`，即最低要求 HarmonyOS 6.1.0 / API 23。

## 二、下载

每个版本的**未签名 `.app`** 可在仓库的 [Releases](https://github.com/ydbeggar/LiteHarmonyBrowser/releases) 页面下载。由于 GitHub 不允许直接上传 `.app` 扩展名，附件以 zip 封装，解压后得到同名 `.app`。

当前最新 **v1.2.0.r**（含 2026-12-18 搜索热修）：`LiteHarmonyBrowser-v1.2.0.r-unsigned-final.app`，179,031 B，
SHA256 `139922535F4BB81C38F939B4B3A896A38239C2F36CD0AF6DFC7F27A55F388051`；
同名 `.hap` 187,926 B，SHA256 `A865E5D7206651E8956D4CE826F0E75466FE1D368C973111E7B8D4A42AEECEA4`。

未签名包需使用 DevEco Studio 配置本机签名后再安装或上架；仓库内 `dist/unsigned/` 同时保留了历史未签名 `.hap` / `.app`。

## 三、目录

```text
AppScope/                 应用级配置（版本号、图标）
entry/src/main/           页面与公共模块（核心源码）
docs/                     HANDOVER 开发史、设计、设备实测、安装说明
spec/                     需求/设计/任务文档
tools/                    构建、打包、冒烟测试、Git 保存脚本
dist/                     历史构建产物（HAP/APP）
```

## 四、构建

在工程根目录执行：

```powershell
tools\build.cmd            # 推荐：自动绕过执行策略限制（内部用 pwsh 7）
pwsh -ExecutionPolicy Bypass -File tools\build.ps1   # 等价写法
```

流程：冒烟测试（148 条）→ hvigor release 构建 → `pack-app.ps1` 打包到 `dist/unsigned/`（默认剔除 `.bc` 字节码，`-KeepBytecode` 可保留）→ `verify-build.ps1` 检查 0 PNG、0 `.bc`、方屏 10 页齐全、无 `pages/round` 残留、页面 JS <112KB。

> **执行策略**：本机 PowerShell 默认 `Restricted`，直接 `pwsh -File tools\build.ps1` 会被拒绝（"脚本未进行数字签名"）。`build.cmd` 已带 `-ExecutionPolicy Bypass`，不需要改系统策略。

### 工具链来源

本机**不需要**单独安装 commandline-tools：`tools/deveco-env.ps1` 会自动定位 DevEco Studio 安装目录里的 hvigor / node / jbr / SDK，并把 PATH 注入当前会话。

```powershell
. tools\deveco-env.ps1              # 打印工具链路径
. tools\deveco-env.ps1 -Apply       # 同时注入 DEVECO_SDK_HOME / NODE_HOME / JAVA_HOME / PATH
```

装到非默认目录时，设 `DEVECO_HOME` 指向安装根目录即可。

### 当前环境（2026-12 实测）

| 项 | 值 |
|---|---|
| DevEco Studio | 26.0.1.450（`build.txt` = DS-261.23567.138.36.2601450） |
| SDK | HarmonyOS 26.0.1（26.0.1.130，API 26） |
| hvigor | 6.26.22 |
| 内置 Node | `tools\node\node.exe` |
| hdc | `sdk\default\openharmony\toolchains\hdc.exe` |

### 关于产物哈希

- **同机可复现**：清理 `entry/build` 后重新构建，两次得到的 HAP 字节一致。
- **跨机不保证一致**：hvigor 给每个 JS 模块分配的 webpack 模块 ID 由文件枚举顺序决定，换机器后 ID 会重编号（页面 JS 各差几字节）。已验证页面 JS 在"数字归一化"后完全一致，属**语义等价**，功能无差异。
- 因此 `README` / 交付包里记录的 SHA256 只用于**同一台机器**的回归比对；跨机请比对条目数、`.bc`/PNG 数量与冒烟通过数。

## 五、Git 使用

默认分支 `main`，已有标签 `v1.1.0`～`v1.1.5`。仓库双托管，内容完全一致：

| 远端 | 地址 |
|---|---|
| `origin`（GitHub） | https://github.com/ydbeggar/LiteHarmonyBrowser |
| `gitcode`（GitCode） | https://gitcode.com/ydbeggar/LiteHarmonyBrowser |

```powershell
git clone https://github.com/ydbeggar/LiteHarmonyBrowser.git   # 或 gitcode.com 地址
cd LiteHarmonyBrowser
```

### 推送到两个远端

`origin` 已配置**两个 pushurl**（GitHub 在前、GitCode 在后），所以一次 `git push` 会同时推两端：

```powershell
git push                # 等于同时推 GitHub + GitCode（main）
git push --tags         # 标签同样双推
```

需要单独操作某一端时用独立 remote：

```powershell
git push gitcode main   # 只推 GitCode
git push origin main    # 同样会双推（因为 origin 有两个 pushurl）
```

需要逐项汇总时：

```powershell
pwsh -File tools\sync-remotes.ps1
```

### 保存一次版本（最常用）

```powershell
git add -A
git commit -m "说明这次改了什么"
git push
```

或者用封装脚本：

```powershell
pwsh -File tools\git-save.ps1 -Message "说明这次改了什么"
```

### 查看历史

```powershell
git log --oneline --graph --decorate -20
```

### 回到某个历史版本（谨慎）

```powershell
git tag                 # 看有哪些版本标签
git checkout v1.1.1     # 查看 v1.1.1 的代码（只读状态）
git checkout main       # 回到最新主线
```

> 日常只需要记住：**改完代码 → `git add -A` → `git commit -m "说明"` → `git push`**。
> DevEco Studio 自带 Git 面板，也可以在左下角「Git」里点“提交”。

### 注意

- `build-profile.json5` 含本机签名证书配置，**不进入 Git**；首次克隆后可复制 `build-profile.example.json5` 为 `build-profile.json5`，再在 DevEco 里配置签名。
- 构建产物 `dist/` 会进入 Git（体积约 10 MB），方便找回历史版本；`entry/build/`、`.hvigor/` 不进入 Git。
- 仓库不包含签名证书、密钥或 API Key。

## 六、发布新版本时

版本号三处必须同步：

1. `AppScope/app.json5` → `versionCode` / `versionName`
2. `entry/src/main/config.json` → `app.version.code/name`
3. `entry/src/main/js/MainAbility/pages/index/index.js` → `APP_VERSION`

`tools/smoke.js` 的 `[version consistency]` 用例会自动校验三处一致。

## 七、更多文档

- `docs/HANDOVER.md`：完整开发史与关键坑
- `docs/v1.2.0.r.md`：v1.2.0.r 变更记录与 Liquid Glass 设计规范
- `docs/design-v2.md`：视觉/动效设计（v3.x 版本，已被 v1.2.0.r 玻璃语言覆盖部分）
- `docs/device-fit5pro.md`：FIT5 Pro 实测性能
- `docs/install.md`：安装、签名与排错
