# 习惯与红线

## 这台机器上的坑(每一条都真踩过)

1. **npm 的 `latest` 是废弃线。** `@deepseek-ai/dsh-tools` 的 `latest` = `0.0.1-rc.1`,
   `next` = `0.2.2-rc.5`。裸 `npm i` 会装到坏的那条。用脚手架生成不会错 —— 它锁 `next`。
2. **两个 `dsh` 版本不一致。** PATH 上的 `dsh` 是 `0.2.2-rc.2`,桌面版自带的是 `0.2.2-rc.5`。
   装插件**只用桌面那个**,否则 `engines.dsh` 校验会拒。
3. **PowerShell 禁止运行 `.ps1`。** `npm.ps1` / `dsh.ps1` / `pnpm.ps1` 全废,一律改调 `.cmd` 入口。
4. **`core.autocrlf=true` 会让校验器误报。** 仓库被检出成 CRLF 后,`validate-skill.mjs` 用
   `/^---\n/` 匹配 frontmatter 会失败 —— 那是换行符问题,不是技能坏了。
5. **`publish-to-github.mjs` 和 `real-ui-check.mjs` 在 `template/tools/` 下**,
   不在 `vendor/dsh-plugin-authoring/tools/`。前者只有用 `new-plugin.mjs` 生成项目后才会出现在项目里。
   Kit 自己的 `AGENTS.md` 这处写错了,以本条为准。
6. **装完必须重启 `dsh web`**,否则「设置 → 插件管理」里看不到刚装的插件。

## 验收纪律

- 命令行跑通**不算**做完,**必须在真实 Web 界面看到入口和交互**。
- 截图用合成数据,不要出现真实会话名。
- 「装进 profile」只证明装上了,不证明能用 —— 要真的触发一次功能才算。
- 单测要跑在真实产物上(真 factory + 最小 DOM 桩),不要手搓假 ctx。

## 红线(代码层)

主清单在 [ENTRY.md](../vendor/dsh-plugin-authoring/ENTRY.md) 的「硬规则」12 条,每写一个文件对照一次。
下面是**节选**的四条(改一处要同步):

1. `__ModuleLoader__.load({ id })` 的 id 必须等于 `package.json` 的 `name`,否则浏览器侧永远不加载。
2. 模块只做平铺导出 `exports.apply` / `exports.inject`;写 `export default` 会让 `inject` 静默丢失。
3. 凡读 `ctx.<service>` 必须先写进 `inject`;可选依赖用 `ctx.get('name')`。
4. 插件必须是一条 enabled 的 Loader entry(`dsh.bundle.patch` + profile 的 `dsh.profile.bundles`)。

## 更新内置副本

内置的是**快照**,不跟上游自动同步。上游有更新时:

```bash
git clone --depth 1 https://github.com/DEVbyQIN/dsh-plugin-kit.git "$env:TEMP\kit"
Copy-Item "$env:TEMP\kit\dsh-plugin-authoring\*" "<本技能>\vendor\dsh-plugin-authoring\" -Recurse -Force
# 把 vendor 里的 SKILL.md 改名为 ENTRY.md,再跑一次 check-env
```

改完跑 `node scripts/check-env.mjs`,确认内置资产仍然完整。

## 已知校验噪声(不用管)

`wf.py validate wf-dsh-plugin` 跳过 `vendor/` 快照的内容审计,只由 `wf.py check` 比对哈希。
上游原文里的跨宿主路径和变更记录属于第三方内容,**改上游文件会破坏快照一致性,所以保留**。

真正的闸门是这两条,它们必须全绿:

```bash
node scripts/check-env.mjs          # 期望 结论:通过(退出码 0)
py -3 <wf-maker>/scripts/wf.py check wf-dsh-plugin --strict   # 期望 一切正常
```
