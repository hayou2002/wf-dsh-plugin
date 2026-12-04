---
name: wf-dsh-plugin
description: "做 DSH 插件时先走这条:给 DeepSeek Harness(DSH / dsh)加功能、写插件、把插件装进 DSH 或发布到 GitHub / npm。触发场景:用户说「写一个 DSH 插件」「给 DSH 加个 XX 功能 / 按钮 / 面板 / 命令」「这个插件装不上 DSH」「插件想发布上线」时,走本流程。本技能是选路层,脚手架模板、契约速查、踩坑库、验收清单已全部内置在 vendor/,不依赖任何外部技能。不用于改 DSH 内核源码(用 dsh-doc),也不用于普通网页或前端页面。"
metadata:
  version: "0.0.1"
---

# DSH 插件开发

给 DeepSeek Harness(DSH)增加新能力 = 写一个插件挂到 Cordis 容器上,**不 fork 源码**。
本工作流把「一句人话 → 装得上、看得见、发得出的插件」固定成六步。脚手架模板、契约速查、
37 条踩坑现场、验收清单全部内置在 `vendor/`,不依赖外部技能,断网也能走完。

## 什么时候用

整段按这里走:

- 「写一个 DSH 插件」「给 DSH 加个功能 / 按钮 / 面板 / 斜杠命令」
- 「这个插件装不上 DSH」「插件怎么做才能发布到 GitHub 或 npm」
- 要给已有 DSH 插件改行为、改外观、改安装方式

不要走这里:

- 改 DSH 自身内核或 Cordis 组合树 → 用 `dsh-doc`
- 只改一处文案、调一个间距 → 直接改,不必走六步
- 做普通网页或前端页面 → 用 `oil-ui-pro` 或 `wf-design`

## 六步

| # | 阶段 | 做什么 | 判据 | 停点 |
| --- | --- | --- | --- | --- |
| 1 | 起意 | 用日常话问清加什么、谁用、入口在哪 | 一句话产品描述 + 能力归属(Host / Client / 双端) | **等用户点头这句描述** |
| 2 | 选型 | 按归属选模板:`tool` / `events` / `webui` / `panel` / `preset-pack` | 模板已选定,包名与工具名确定 | 无 |
| 3 | 起骨架 | 跑脚手架生成项目,先证明基线能跑 | 生成的项目 `node --test` 全绿 + 构建通过 | 无 |
| 4 | 填实现 | 按半边填逻辑,逐条对照红线 | 红线逐条对照过,`vendor/.../ENTRY.md` 里的待办标记清零 | 无 |
| 5 | 三层验证 | 单测 → 真实 Web 界面 → 装进 profile | 三层全过,界面截图可交付 | **等用户确认界面效果** |
| 6 | 交付 | 装进 profile 或打包发布,补齐双语文档 | `dsh plugin add` 成功,界面里能看到插件 | 无 |

## 红线

主清单只有一处:[habits.md](references/habits.md)。里面是这台机器上真实踩过的坑
(npm `latest` 是废弃线、CLI 版本错位、`.ps1` 被策略拦、CRLF 误报),开工前读一遍。

插件代码层面的 12 条硬规则在 [ENTRY.md](vendor/dsh-plugin-authoring/ENTRY.md) 的「硬规则」一节,
每写一个文件对照一次,不要凭记忆。

## 重点强调与约束

- C1 真实界面才算做完：命令行和单测通过只证明代码能跑，必须在真实 Web 界面看到入口并触发一次。
- C2 只用桌面版 CLI 安装：PATH 上的 `dsh` 可能版本不一致，装插件统一用桌面版自带 CLI。
- C3 内置快照不跟上游自动同步：只有确认上游更新时才刷新 `vendor/`，改完重跑 `check-env`。

完整字段与执行证据见 [constraints.md](references/constraints.md)。

## 依赖与环境

见 [environment.md](references/environment.md)(由 wf-maker 生成,勿手改)。
开工前跑一次自检,它会一次报出 Node 版本、脚手架、桌面 CLI、内置资产的状况:

```bash
node scripts/check-env.mjs
```

`environment.md` 的技能表里会把 `dsh-plugin-authoring` 记成「只写步骤」,那是 wf-maker 的分类措辞。
它**不需要安装**:内容已经整份放在 `vendor/`,也不跟上游自动同步。

## 文件治理

插件项目按「源码 / `docs/` / `work/` / `outputs/` / `_temp/`」五区放：源码、`cordis.patch.yml`、`test/`、`locale/` 留在项目根；契约和预览进 `docs/`；实验与截图草稿进 `work/`；可安装包和交付截图进 `outputs/`；临时脚手架进 `_temp/`。运行时数据写 `$DSH_HOME/<插件名>/`，不写进源码目录。版本变化写 `CHANGELOG.md`，清理只动 `node_modules/`、构建产物和可重建缓存。

## 维护与治理

- 版本：同一维护批次收口 +0.0.1，用 `wf.py bump` 记一条 `history`；只是用它开发插件、只读检查或刷新环境基线都不升版。
- 体检：每月 `audit`；每季度或每用 10 次跑 `usability`，按冷启动、典型任务、维护任务三场试用判断是否还省事。
- 回看：新增契约或踩坑后先看它该进 ENTRY、contracts、pitfalls 还是 habits，不直接往文件末尾追加。

## 详细步骤

每个阶段的目标、接手、步骤、交出、判据、停点和失败处理在 [playbook.md](references/playbook.md)。
需要具体命令、参数或某个模板的差异时再读,不必整份读完。

## 内置资产

不用去网上找,也不用装别的技能:

| 路径 | 内容 |
| --- | --- |
| `vendor/dsh-plugin-authoring/ENTRY.md` | 原技能主指令:七阶段流程 + 12 条硬规则 |
| `vendor/.../references/contracts.md` | DSH 客户端契约速查:加载器、插槽、样式、主题 |
| `vendor/.../references/pitfalls.md` | 37 条踩坑现场,每条带「症状 → 原因 → 正确写法 → 怎么验证」 |
| `vendor/.../references/checklist.md` | 四张验收清单:实现 / 测试 / 开源 / 上架后 |
| `vendor/.../references/publish.md` | 发布手册:GitHub REST API 与 npm 2FA |
| `vendor/.../template/` | 17 个文件的可运行骨架(客户端插件,13 项自测全绿) |
| `vendor/.../tools/new-plugin.mjs` | 客户端专用脚手架(需要那套 13 项自测模板时用) |
| `vendor/.../template/tools/` | `publish-to-github.mjs` 与 `real-ui-check.mjs`,生成项目后才在项目内可用 |
| `vendor/.../workflow/recon.workflow.js` | 并行侦察脚本:契约 / Windows / 分发三条线 |

注意:`publish-to-github.mjs` 和 `real-ui-check.mjs` 在 `template/tools/` 下,不在
`vendor/.../tools/`。前者只有用 `new-plugin.mjs` 生成项目后才会出现在项目里。

## 收尾

- 没走完第 5 层的插件不算做完,命令行通过不算数。
- 装进 profile 后要重启 `dsh web` 才在「设置 → 插件管理」里看到。
- 收工时报三件事:装在哪、怎么卸载、下一步还能补什么(最多三条)。
