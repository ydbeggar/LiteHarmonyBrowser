# 轻鸿浏览器（LiteHarmonyBrowser）

> 运行在华为 Lite Wearable 手表上的纯 JS 文本浏览器 / 小说阅读器。
> 当前版本：**1.2.0.r（versionCode 1201）** ｜ 工具链 DevEco Studio 26.0.1 / SDK 26.0.1 ｜ 包名：`com.example.litewearbrowser`
> 目标设备：**仅** HUAWEI WATCH FIT 5 Pro（408×480 方屏）；v1.2.0.r 起移除圆屏（GT 系列）界面与代码

## 一、这是什么

- 输入网址或关键词抓取网页正文，按手表屏幕自动分页阅读。
- 支持书签、历史、离线网页、字号/行距、屏幕常亮。
- 支持小说搜索：输入书名 → 必应 RSS → 自动打开第一条结果。
- **v1.1.2 新增增强搜索 / v1.2.0.r 起取消内置 Key**：首次使用必须手动输入并保存 DeepSeek API Key（本地持久化，清除后回到设置视图）→ Search 找网页 → Fetch 抓取全文 → 纯文本阅读；源码/产物/日志/Git 均不含任何 Key。
- **Key 输入兼容**：系统安全键盘没有 `-` 时，直接输入 `sk` 后面的内容即可，保存时自动补 `sk-`。
- **v1.1.2 新增 RSS 新闻**：5 个公共 RSS 源，列表/频道/详情三视图，支持阅读原文。
- **v1.2.0.r 视觉/形态**：Liquid Glass 风格（黑底、半透明玻璃层、1px 高光边、胶囊）；仅方屏 408×480，删除全部圆屏页面与分支；`distroFilter` 仅匹配 `rect` / `408*480`。
- **v1.2.0.r 已知问题**：必应 RSS 网页搜索在部分网络下仍可能失败（入口 301/302 重定向或返回非 RSS 时被判定失败），待手表稳定后单独修复；本版未改动 `net.js` 搜索链路。
- 无 WebView，全部由 `@system.fetch` + 自研 HTML/RSS 解析 + 分页渲染实现。
- 最终 HAP 为 **BIN-only**：页面图片和应用图标均为 `.bin`，安装包内 0 个 PNG（源文件开发阶段仍保留 PNG）。
- 打包**不含 `.bc` 字节码**：运行时直接解析同名 `.js`，HAP 526,880 → 329,816 B（-37.4%），真机验证正常。
- **平台版本**：`compatibleSdkVersion = targetSdkVersion = 6.1.0(23)`，即最低要求 HarmonyOS 6.1.0 / API 23（v1.1.3 起；v1.1.2 及更早为兼容 API 10 / 目标 API 12）。

## 二、下载

每个版本的**未签名 `.app`** 可在仓库的 [Releases](https://github.com/ydbeggar/LiteHarmonyBrowser/releases) 页面下载。由于 GitHub 不允许直接上传 `.app` 扩展名，附件以 zip 封装，文件名形如 `LiteHarmonyBrowser-v1.1.2-unsigned-final.app.zip`，解压后得到同名 `.app`。

当前本地最新构建为 **v1.2.0.r（1201，尚未推送 Release）**：`.app` 173,309 B，SHA256 `6E3181809E7EFFC1932CBBF00FB6A25E74677494EF7737482E84ED13D9E14A54`；变更与已知问题见 `docs/v1.2.0.r.md`。历史 v1.1.5：`.app` 319,270 B，SHA256 `777DC6922A0F66019A5E2666AE9BFD5EA38A832EF993CEC1B0147960E056418C`。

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

流程：冒烟测试（148 条）→ hvigor release 构建 → `pack-app.ps1` 打包到 `dist/unsigned/`（默认剔除 `.bc` 字节码，`-KeepBytecode` 可保留）→ `verify-build.ps1` 检查 0 PNG、0 `.bc`、方屏 10 页齐全且无圆屏页、页面 JS <112KB。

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
- **跨机不保证一致**：hvigor 给每个 JS 模块分配的 webpack 模块 ID 由文件枚举顺序决定，换机器后 ID 会重编号（页面 JS 各差几字节，整包约差 46 B）。已验证 20 个页面 JS 在"数字归一化"后与发布版完全一致，属**语义等价**，功能无差异。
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
- `docs/design-v2.md`：视觉/动效设计
- `docs/device-fit5pro.md`：FIT5 Pro 实测性能
- `docs/install.md`：安装、签名与排错

