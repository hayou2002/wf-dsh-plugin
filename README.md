# wf-dsh-plugin

![wf-dsh-plugin 工作流示意:六步把一句需求做成装得上、看得见、发得出的 DSH 插件](assets/readme/hero.svg)

给 DeepSeek Harness（DSH）加功能时先走这条：写一个插件挂到 Cordis 容器上，不 fork 源码。
工作流把「一句人话」固定成六步，最后要能装进 DSH、在真实界面看到入口、模型能真正调用。

它是选路层。模板、契约速查、踩坑库、验收清单已经整份放在 `vendor/`，不依赖外部技能，断网也能走完。

## 什么时候用

整段按这里走：

- 「写一个 DSH 插件」「给 DSH 加个功能 / 按钮 / 面板 / 斜杠命令」
- 「这个插件装不上 DSH」「插件怎么做才能发布到 GitHub 或 npm」
- 给已有 DSH 插件改行为、改外观、改安装方式

不在这里：

- 改 DSH 自身内核或 Cordis 组合树 → 用 `dsh-doc`
- 只改一处文案、调一个间距 → 直接改
- 普通网页或前端页面 → `oil-ui-pro` 或 `wf-design`
- 从 Hana App 移植 → `wf-hana-to-dsh`

## 六步

| 步骤 | 做什么 | 判据 | 停点 |
| --- | --- | --- | --- |
| 1 起意 | 问清加什么、谁用、入口在哪 | 一句话产品描述 + 能力归属（Host / Client / 双端） | 等用户点头这句描述 |
| 2 选型 | 按归属选模板：`tool` / `events` / `webui` / `panel` / `preset-pack` | 模板已选定，包名与工具名确定 | 无 |
| 3 起骨架 | 跑脚手架生成项目，先证明基线能跑 | `node --test` 全绿 + 构建通过 | 无 |
| 4 填实现 | 按半边填逻辑，逐条对照红线 | 红线逐条对照过，待办标记清零 | 无 |
| 5 三层验证 | 单测 → 真实 Web 界面 → 装进 profile | 三层全过，界面截图可交付 | 等用户确认界面效果 |
| 6 交付 | 装进 profile 或打包发布，补齐双语文档 | `dsh plugin add` 成功，界面里能看到插件 | 无 |

没走完第 5 层的插件不算做完。装进 profile 后要重启 `dsh web`，才在「设置 → 插件管理」里看到。

## 红线

主清单在 [`references/habits.md`](references/habits.md)，都是这台机器上真踩过的坑：npm `latest` 是废弃线、
两个 `dsh` 版本不一致、`.ps1` 被策略拦、`core.autocrlf` 让校验器误报。

代码层 12 条硬规则在 [`vendor/dsh-plugin-authoring/ENTRY.md`](vendor/dsh-plugin-authoring/ENTRY.md)，
每写一个文件对照一次。

## 开工前自检

```bash
node scripts/check-env.mjs
```

一次报出 Node 版本、脚手架、桌面 CLI 和内置资产四项状态。退出码 0 通过，1 有版本错位，2 缺关键组件，3 内置资产需要刷新。

## 内置资产

| 路径 | 内容 |
| --- | --- |
| `vendor/dsh-plugin-authoring/ENTRY.md` | 原技能主指令：七阶段流程 + 12 条硬规则 |
| `vendor/.../references/contracts.md` | 加载器、插槽、样式、主题 |
| `vendor/.../references/pitfalls.md` | 37 条踩坑现场：症状 → 原因 → 正确写法 → 怎么验证 |
| `vendor/.../references/checklist.md` | 四张验收清单：实现 / 测试 / 开源 / 上架后 |
| `vendor/.../references/publish.md` | GitHub REST API 与 npm 2FA 发布手册 |
| `vendor/.../template/` | 17 个文件的可运行骨架，13 项自测 |
| `vendor/.../tools/new-plugin.mjs` | 客户端插件脚手架 |
| `vendor/.../workflow/recon.workflow.js` | 契约 / Windows / 分发三条并行侦察线 |

内置的是上游快照，不跟上游自动同步；升级时整体替换，再跑一次 `check-env.mjs`。

## 安装

```bash
npx skills add hayou2002/wf-dsh-plugin
```

也可以直接把整个目录放进技能目录（如 `~/.agents/skills/`）。

## 依赖

- Node.js 22.19+ 或 24+
- `create-dsh-plugin`：生成插件骨架，锁死 `@deepseek-ai/dsh-tools` 的 `next` 版本
- DSH 桌面版 CLI：装插件和验证装载，版本必须与 app 一致

## 同系列

- [wf-hana-to-dsh](https://github.com/hayou2002/wf-hana-to-dsh)：把 Hana App 移植成 DSH 插件
- [wf-maker](https://github.com/hayou2002/wf-maker)：把流程做成工作流 Skill
- [wf-github-ops](https://github.com/hayou2002/wf-github-ops)：本地 Git 整理与 GitHub 上传

## 许可

MIT
