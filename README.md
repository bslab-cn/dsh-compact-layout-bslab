# DSH 主题皮肤与高密度紧凑布局美化引擎（`dsh-compact-layout-bslab` v0.2.3）

[![npm version](https://img.shields.io/npm/v/dsh-compact-layout-bslab?style=flat-square&color=e5b869&label=npm)](https://www.npmjs.com/package/dsh-compact-layout-bslab)
[![npm downloads](https://img.shields.io/npm/dm/dsh-compact-layout-bslab?style=flat-square&color=34d399&label=downloads)](https://www.npmjs.com/package/dsh-compact-layout-bslab)
[![GitHub stars](https://img.shields.io/github/stars/bslab-cn/dsh-compact-layout-bslab?style=flat-square&color=60a5fa)](https://github.com/bslab-cn/dsh-compact-layout-bslab)
[![License: MIT](https://img.shields.io/badge/license-MIT-8b5cf6?style=flat-square)](./LICENSE)

> **简体中文** | [English](./README.en.md) | 官网：[bslab.cn](https://bslab.cn)
>
> **v0.2.3 更新亮点**：新增 DOM 突变分类过滤器 `classifyLayoutMutations`，AI 高频流式吐字期间不再反复全页扫描 `blockquote` 与侧栏节点（流式期无效全树扫描降为 0），仅在引用块或导航实质变更时增量同步。

为 **DeepSeek Harness（DSH）** 打造的一站式 **UI 美化、主题皮肤、侧边栏瘦身、阅读排版与禅意专注模式** 插件（BSLab 出品）。
零侵入、不改官方安装包、支持 **零重启实时热切换**，全面适配 **DSH 0.2.x / 0.3.0+**，并与 `dsh-ui-zoom-bslab`（字号缩放）无冲突协同工作。

## 效果演示

![dsh-compact-layout-bslab 昼夜皮肤热切换、三档密度与禅意模式演示](https://raw.githubusercontent.com/bslab-cn/dsh-compact-layout-bslab/main/docs/assets/demo.gif)

*实时动图：零重启秒切昼夜护眼皮肤、极密布局与禅意专注模式*

| 4 套昼夜高定皮肤同屏对比 | 三档信息密度与禅意专注模式 |
| :---: | :---: |
| ![晨纸、暖灰、深林、曜夜 4 套昼夜高定皮肤同屏对比](https://raw.githubusercontent.com/bslab-cn/dsh-compact-layout-bslab/main/docs/assets/themes-showcase.png) | ![舒适、紧凑、极密三档信息密度与禅意专注模式](https://raw.githubusercontent.com/bslab-cn/dsh-compact-layout-bslab/main/docs/assets/density-zen.png) |
| *零重启热切换 · 浅/深双态护栏零反色穿帮* | *舒适 / 紧凑 / 极密三档侧栏 + `⌥⌘Z` 禅意隐藏双栏* |

---

## 为什么装它？解决 4 个高频痛点

- **左侧栏太宽、会话一多翻不到底** → 一键开启「舒适紧凑 / 极客高密」侧边栏瘦身，同屏多看 40%+ 会话，项目树形分层一目了然。
- **默认界面白底刺眼 / 长时间看长文眼睛累** → 内置 7 套昼夜自适应高定皮肤（含护眼暖纸书房、Linear 风格星夜石墨、毛玻璃琉璃静白、远山松烟、深海潮汐、浮板晴空、紫藤与白桃），所见即所得秒切。
- **AI 长回复表格挤、段落散、引用难摘抄** → 开启杂志级阅读排版：圆角斑马纹表格、等宽数字对齐、标题强调竖条、磨砂引用卡片，以及引用块右上角一键复制按钮。
- **深度写方案/读长文时左右栏分散注意力** → 按 `Option + Command + Z` 一键进入「禅意专注模式」，瞬间隐藏左右侧栏，全屏沉浸阅读写作。

---

## 五大核心功能

### 1. 左侧栏瘦身 & Linear 级树形分层
- 压薄顶部留白与「新会话」按钮，支持导航区转为紧凑图标条（自动补全悬停中文提示）。
- 会话行高可按需切换为 **舒适紧凑（26px）**、**极客高密（23px）** 或 **原生默认**。
- 项目组与子会话自动呈现细腻树形缩进引导线，激活会话带左侧 `3px` 柔光竖条与微磨砂胶囊高亮。

### 2. 7 套高定主题皮肤（内置浅色 / 深色双态护栏，绝不反色穿帮）
- **琉璃静白**：清透 Apple 风格毛玻璃画布，轻量通透。
- **暖纸书房**：浅色宣纸米白护眼阅读 / 深色夜读暖胡桃配色。
- **星夜石墨**：Linear 风格三层冷石墨暗色 / 浅色晨雾石墨。
- **远山松烟**：清雅松烟青灰配温润玉青点缀。
- **潮汐**：深海蓝底配冰蓝高光，代码高亮、改动对比与状态色一并换装。
- **晴空**：侧栏、对话与右栏各成一块圆角浮板，配蓝色提问气泡与彩色步骤卡片；选用时自动把截图与快捷指令收进输入框工具箱。
- **紫藤与白桃** 让侧栏、案头、聊天、设置与文件预览共用同一套配色。在「设置 → 通用设置」中选中后，按本地时间自动切换。05:00 清晨为奶白薄荷，09:00 白天为紫藤白桃，17:00 傍晚为杏桃淡紫，21:00 至次日 05:00 为雾紫蓝灰。浅色、深色和跟随系统的选择仍由 DSH 管理。

### 3. 杂志级阅读器排版
- 自动启用等宽数字对齐（`tabular-nums`），报表、代码与财务数字对齐工整。
- 表格升级为圆角微卡片 + 表头轻底色 + 斑马纹 + 悬停行高亮；引用块磨砂卡片化；`H2 / H3` 标题带精致左侧强调色条。
- 聊天正文引用块（`blockquote`）右上角提供**一键复制按钮**，支持纯文本提取、「已复制」即时反馈，并在插件卸载时自动清理。

### 4. 浮空毛玻璃输入框 & 一键禅意专注模式
- 底部输入框升级为浮空微玻璃质感，带柔和环境阴影与聚焦光晕。
- 可选极简降噪模式：将输入框周边散装工具收纳为统一快捷工具箱，收纳菜单浮出输入框并限定样式作用范围，避免裁切或误伤其他界面。
- **禅意专注模式（Zen Mode）**：一键藏起左右栏，居中专注写作与深度阅读。

### 5. 可视化色卡控制台（设置 → 通用）
- 在 DSH「设置 → 通用」中直接提供 8 张可视化色卡、3 档密度切换与 6 枚独立功能开关，点选即刻生效，无需重启。

---

## 快捷键

| 快捷键 | 功能 |
|---|---|
| `Option + Command + L` | 循环切换布局密度（舒适紧凑 → 极客高密 → 原生关闭） |
| `Option + Command + Z` | 一键开启 / 退出「禅意专注模式」 |

---

## 安装与使用

### 命令行安装
```bash
dsh plugin add dsh-compact-layout-bslab
```

### 在 DSH 插件市场安装（推荐）
在 DeepSeek Harness 插件市场搜索 **`dsh-compact-layout-bslab`** 或关键词 **主题皮肤 / 紧凑布局 / 禅意模式 / UI美化 / 一键复制**，点击安装并启用即可。

---

## 更新日志

### v0.2.3
- 新增 DOM 突变分类过滤器 `classifyLayoutMutations`，流式回复吐字期间不再反复全页扫描 `blockquote` 与侧栏节点，仅在引用块或导航发生实质变更时增量同步。

### v0.2.2
- 新增聊天正文引用块右上角**一键复制按钮**（支持纯文本提取、「已复制」即时反馈与卸载自动清理）。
- 优化极简降噪收纳菜单：改为浮出输入框呈现，并收紧样式作用范围，避免裁切或外溢。

### v0.2.1
- 补齐矢量图标、中英文市场介绍与检索关键词。
- 修复 DSH `0.3.0` 失效类名（`_right` → `_rightbarCol`），默认关闭极简降噪收纳以便直接看到截图与快捷指令按钮。

### v0.2.0
- 正式以 `dsh-compact-layout-bslab` 发布，上线 4 套昼夜护眼主题皮肤、杂志级排版、可视化色卡控制台、浮空输入框与禅意专注模式。

---

## 本地验证与测试
```bash
npm test
```

## 开源协议

MIT License · BSLab（[GitHub](https://github.com/bslab-cn/dsh-compact-layout-bslab)）
