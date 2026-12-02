# wf-dsh-plugin 环境清单

> 由 wf-maker 生成，请勿手改；要改就改 `sources.json` 后重跑 `wf.py env`。

更新时间：2026-11-29

## 技能依赖

| 技能 | 版本 | 关系 | 来源 | 安装方式 |
| --- | --- | --- | --- | --- |
| dsh-plugin-authoring | — | 只写步骤 | GitHub DEVbyQIN/dsh-plugin-kit › dsh-plugin-authoring | npx skills add DEVbyQIN/dsh-plugin-kit --skill dsh-plugin-authoring |

## 系统依赖

| 依赖 | 用途 | 安装 / 检查 |
| --- | --- | --- |
| Node.js | 构建与测试插件、运行本工作流的自检脚本 | 安装：需要 22.19+ 或 24+,装好后 node -v 确认；检查：node -v |
| create-dsh-plugin | 生成插件骨架:5 种模板,锁死 @deepseek-ai/dsh-tools 的 next 版本 | 安装：npm install -g create-dsh-plugin；检查：create-dsh-plugin --version |
| DeepSeek Harness 桌面版 CLI | 把插件装进 profile 并验证装载;版本必须与 app 一致,不要用 PATH 上的 dsh | 安装：随 DSH 桌面版安装,路径 %LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd；检查：dsh.cmd --version |

## 自定义配置

第一次用到下面这些技能或工作流时,先问用户一次,再把结果记到对应位置;不改技能文件,不记密钥值。

- 暂无登记。需要用户本人配置时,用 `wf.py config <工作流> --needs "要定什么" --where "记在哪"`(工作流级)或 `wf.py link ... --config ...`(技能级)登记。

## 凭据与配置

本清单不记录任何密钥值。需要你自行准备的项目：

- 暂无登记；如果用到了需要密钥的步骤，用 `wf.py link <工作流> <技能> --credentials "需要什么、放在哪"` 补上。

## 恢复步骤

1. 按上表逐项安装或确认技能已就位。
2. 用 `wf.py check <工作流>` 核对每个技能的版本是否和登记时一致。
3. 按「自定义配置」逐项确认；待配置的先问用户，不要替用户选。
4. 凭据按「凭据与配置」一节自行准备，不要写进本目录。
