# DSH 插件开发 · 详细步骤

六个阶段,每段都写清「接手 → 步骤 → 交出 → 判据 → 停点 → 失败怎么办」。
缺了判据 AI 会自己脑补算不算做完;缺了停点该问的地方会直接往下跑。

## 名词速查

- **插件(plugin)**:给 DSH 加能力的包。一个插件由 **Host 半边**(Node 进程)和 **Client 半边**(浏览器)组成。
- **Host 半边**:给模型注册什么 —— 工具、技能、系统提示、HTTP 路由、数据读写。
- **Client 半边**:给用户看什么 —— 侧栏入口、页面、标签页、右侧面板、设置卡片、主题样式。
- **profile**:一套插件组合。网页版用的是 `web` 这套。
- **patch 行**:插件挂进组合树的一行登记,写在 `cordis.patch.yml`。
- **槽位(slot)**:界面上预留的插口,插件往插口里塞内容。
- **模板(template)**:脚手架的几种起点,决定生成出来的是工具型还是界面型插件。

## 阶段 1 · 起意

**接手**:用户一句模糊的想法,比如「能不能让 DSH 帮我记点东西」。

**步骤**:

1. 问三件事,一次问完,不要挤牙膏:
   - 要解决什么?用户会怎么说这件事?
   - 谁用、什么时候用?
   - 有没有界面入口(没有入口也能做,那就是纯工具)。
2. 判断归属,查下面的表:

   | 用户想要 | 归属 | 落点 |
   | --- | --- | --- |
   | 模型多一个动作 | Host | `ctx.tools.register` |
   | 教模型按规范产出 | Host | 技能提供方 |
   | 侧栏页面 / 工作台 | 双端 | 槽位 + `ctx.webServer` |
   | 斜杠命令、会话标签、右侧面板、设置卡片 | Client | 槽位注册 |
   | 本机存数据 | Host | `$DSH_HOME/<插件名>/` |
   | 调外部 API | Host | 工具 + 异步作业轮询 |

   口诀:**给模型的注册在 Host,给人看的注册在 Client,跑腿的在 Host。** 九成需求 = 工具 + 技能起步。
3. 把结论压成一句话产品描述给用户看。

**交出**:一句话描述 + 归属结论(Host / Client / 双端)。

**判据**:用户能用日常语言复述这句描述,并明确说「对,就是这样」。

**停点**:**必须停。** 用户没点头不要选模板、不要写代码。

**失败怎么办**:用户答不上来就先按最省的方案写一版(Host 工具)给他改,不要替他定死;
连续两轮还定不下来,直接问他「最想解决的第一个痛点是什么」,从最小的一件事切进去。

## 阶段 2 · 选型

**接手**:阶段 1 的一句话描述和归属结论。

**步骤**:

1. 按归属查模板表:

   | 归属 | 模板 | 生成什么 | 运行期依赖 |
   | --- | --- | --- | --- |
   | Host 纯工具 | `tool` | `defineTool()` 工具,带参数与输出 schema | `@deepseek-ai/dsh-tools` |
   | 纯事件钩子 | `events` | 生命周期/事件插件(`ctx.on` + `ctx.effect`) | 无 |
   | 工具 + 简易 UI 卡片 | `webui` | 带 diff 卡片的工具(实验性) | `@deepseek-ai/dsh-tools` |
   | 双端 | `panel` | Host HTTP 路由 + 设置页面板 | 无(Host)+ 客户端包 |
   | 一整套预设 | `preset-pack` | agent 预设包 + 一键应用面板 | 无(Host)+ 客户端包 |
   | 要那套 13 项自测的客户端骨架 | `new-plugin.mjs` | 侧栏/会话级别标记类插件 | 无 peer 依赖,兼容性检查直接过 |

2. 确定三个名字:项目目录名、npm 包名(默认由目录名推导)、工具名(只有 `tool` / `webui` 需要)。
   包名建议 `dsh-` 前缀,小写,避免和社区已有插件撞名。
3. 把选择结果念给用户,一句话说明为什么选它。

**交出**:模板名 + 包名 + 工具名 + 项目目录路径。

**判据**:四项都确定,且用户听到解释没有异议。

**停点**:无。用户已经在大纲阶段确认过流程,这里只在换模板时口头说一句。

**失败怎么办**:两种模板都像时,选 `tool` —— 最小、最不容易坏,后面要界面再补 Client 半边。

## 阶段 3 · 起骨架

**接手**:阶段 2 的模板与名字。

**步骤**:

1. 生成(二选一):

   ```bash
   # 主流:五种模板,生成后自动装进临时 profile 验证装载
   create-dsh-plugin <目录> -t <模板> -n <包名> --verify

   # 需要那套 13 项自测的客户端骨架时
   node vendor/dsh-plugin-authoring/tools/new-plugin.mjs \
     --dir <目录> --name <包名> --title-zh "中文名" --desc-zh "一句话说明" --author <GitHub 用户名>
   ```

2. 立刻跑基线,先证明「原样的模板是好的」,再动手改:

   ```bash
   cd <目录>
   node --test test/verify.mjs      # new-plugin 生成的:期望 13 项全过
   # create-dsh-plugin 生成的按它 README 里的 build / test 命令跑
   ```

   基线不绿就停下 —— 那是环境问题,不是你写错了。

**交出**:一个能构建、能跑测试的插件项目目录。

**判据**:测试命令全绿,且构建通过。基线没绿不许进入阶段 4。

**停点**:无。

**失败怎么办**:见 [habits.md](habits.md) 的「脚手架起不来」一节:先分清是网络、Node 版本还是
`npm latest` 废弃线的问题,不要靠改代码绕。

## 阶段 4 · 填实现

**接手**:基线全绿的项目。

**步骤**:

1. 先读 [ENTRY.md](../vendor/dsh-plugin-authoring/ENTRY.md) 的「硬规则」12 条,再动手。
2. 按半边分工写:
   - **Host**:行为写进入口文件,注册一律走 `ctx`。
   - **Client**:行为写进 `lib/client.js`,顶层只注册工厂,副作用留在 `apply()` 里。
3. 每写完一个文件,对照 [pitfalls.md](../vendor/dsh-plugin-authoring/references/pitfalls.md)
   里对应条目检查一次,不要等最后一起排。
4. 要动侧栏、会话、消息这些真实 DOM 时,先读
   [contracts.md](../vendor/dsh-plugin-authoring/references/contracts.md) 确认稳定钩子,别猜类名。

**交出**:功能可用的插件代码。

**判据**:12 条硬规则逐条对照过、[ENTRY.md](../vendor/dsh-plugin-authoring/ENTRY.md) 里的
待办标记清零、测试仍然全绿。

**停点**:无。

**失败怎么办**:加载不出效果时先分三类:插件根本没进组合树(查 patch 行)、进去了但浏览器没
materialize(查 `__ModuleLoader__` 的 id 是否等于包名)、渲染了但样式被覆盖(查内联样式优先级)。
三类对应的正确写法都在 pitfalls.md 里。

## 阶段 5 · 三层验证

**接手**:写完的插件。

**步骤**:

1. **第一层 单测**:`node --test`,跑在真实产物上(真 factory + 最小 DOM 桩),不是手搓的假 ctx。
2. **第二层 真实界面**:
   - `new-plugin.mjs` 生成的项目:用项目内的 `node tools/real-ui-check.mjs` 驱动真实 GUI,
     打标记 → 截图 → 断言。
   - `create-dsh-plugin` 生成的项目:手工打开 Web 界面确认入口出现、交互可用,留截图。
   - 截图里不要出现真实会话名,**用合成数据**。
3. **第三层 装进 profile**:

   ```bash
   # 用桌面版自带的 CLI(版本和 app 一致),不要用 PATH 上那个
   & "<DSH 安装目录>\resources\runtime\cli\bin\dsh.cmd" plugin --profile web add <包名或路径>
   ```

   装完重启 `dsh web`,在「设置 → 插件管理」里确认它出现且已启用。

**交出**:三层都过的插件 + 界面截图。

**判据**:三层全过;截图能直接放进交付说明;插件管理器里状态是「已启用」。

**停点**:**必须停。** 把截图和现象报给用户,确认效果符合预期再进阶段 6。

**失败怎么办**:
- 单测过、界面空白 → 大概率是 Client 半边没加载,查 `dsh.client` 字段和导出路径。
- 界面正常、装进 profile 后消失 → 查 `engines.dsh` 区间是否拒绝了当前版本。
- 装的时候报 ENOENT → 是 pnpm 调用问题,见 habits.md。

## 阶段 6 · 交付

**接手**:三层验证通过的插件。

**步骤**:

1. 补文档:双语 README(`README.md` + `README_EN.md`)、`CHANGELOG.md`、`LICENSE`。
   安装段落只写对外方式(`github:user/repo` 或 npm 包名),本机绝对路径不要写进去。
2. 按 [checklist.md](../vendor/dsh-plugin-authoring/references/checklist.md) 过四张清单:
   实现 / 测试 / 开源就绪 / 上架后。
3. 要发布时按 [publish.md](../vendor/dsh-plugin-authoring/references/publish.md) 走:
   GitHub 用 REST API(绕开时通时断的 github.com),npm 注意 2FA 与发布后传播延迟。

**交出**:可交付、可发布的插件仓库。

**判据**:`dsh plugin add` 成功 + 界面里能看到;四张清单无未勾项;在临时目录用**用户会用的
那条命令**真装一次也成功。

**停点**:无。

**失败怎么办**:发布失败先分清是认证、权限、还是包内容不全(见 publish.md 的失败处置表),
不要反复重试同一个错误。