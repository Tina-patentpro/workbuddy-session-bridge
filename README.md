<a name="workbuddy-会话桥"></a>

# WorkBuddy 会话桥 · 在 Codex 接着上次讨论做事

上次确认了哪些改动？可以先查 WorkBuddy 的本地记录。需要另一端整理文档时，再交给指定会话，并核对它交回的文件。

**[用虚构数据试读两条消息](#先试本地只读演示)** · [看 8 秒查找演示](docs/demo/mcp-read-session.gif) · [看 10 秒交接演示](docs/demo/handoff-demo.gif)

- **只找记录**　[在 Codex 侧配置](docs/installation.md#只查历史)，选择会话再读取。
- **请另一端处理文档**　[配置两个客户端](docs/installation.md#双端交接)。投递后还要等 WorkBuddy 主动领取，按同一指令 ID 核对回填和产物。

这是独立的本机协作工具。若只想练习怎样把一条研发留言交给代理师，可以直接[填写交接单](https://github.com/Tina-patentpro/oasis-patent-skills/blob/main/docs/inventor-handoff.md)，无需连接任何会话。

## 先试本地只读演示

**需要 Node.js 18 或更高版本。** 演示使用虚构会话，无需账号、Codex、WorkBuddy 或其他依赖。

1. [下载 ZIP](https://github.com/Tina-patentpro/workbuddy-session-bridge/archive/refs/heads/main.zip) 并解压。
2. 打开终端，进入解压后包含 `server.js` 和 `docs` 的文件夹。
   - **macOS** · 在终端输入 `cd`，留一个空格，把该文件夹拖进终端，再按回车。
   - **Windows PowerShell** · 运行 `Set-Location 'C:\Downloads\workbuddy-session-bridge-main'`，把引号内的示例路径换成实际解压目录。
3. 在该目录运行：

   ```sh
   node docs/demo/read-only.cjs
   ```

看到 **`MCP 已连接`** 和 **`demo-session`** 的两条消息，即表示读取成功。演示不调用模型，也不写入任务队列。

[![MCP Inspector 实拍，显示 wb_read_session 读取 demo-session 后返回的两条样例消息](docs/demo/mcp-read-session.png)](docs/demo/mcp-read-session.gif)

*点击截图看操作动图。截图来自 MCP Inspector，终端命令会读取同一份样例。*

## 两种用法

下面两种用法已有 macOS 实测。跟做可以使用虚构材料。

### 在 Codex 找回上次讨论的结论

**实际用法。** 在 Codex 列出 WorkBuddy 的本机会话，选中一条会话后读回实际消息，接着上次讨论继续做事。

**跟做。** 在保存 WorkBuddy 会话的同一台电脑上，只需[配置 Codex 侧 Skill 和 MCP](docs/installation.md#只查历史)。在 Codex 中输入：

> 用会话桥列出最近五个 WorkBuddy 会话，只读取记录。把会话 ID 列出来，等我选定后读取那条会话的最后两条消息。

**成功标志。** 选一条至少有两条消息的会话，确认返回内容与会话记录一致。如果手边没有 WorkBuddy 会话，可以先跑上面的[本地只读演示](#先试本地只读演示)。

### 把一项文档任务交给 WorkBuddy

**实际用法。** 在一次人工触发的文档整理中，Codex 将任务投递给指定 WorkBuddy 会话。WorkBuddy 主动领取、提交文稿并按同一指令 ID 回填。Codex 核对了回执和产物。

[看 10 秒交接演示](docs/demo/handoff-demo.gif) · 已入队 → 已领取 → 已回填 → 打开文件核对。动图在临时队列中用虚构材料离线复现。

[![文档交接演示：投递、领取、回填并打开 demo-summary.md 核对](docs/demo/handoff-demo.png)](docs/demo/handoff-demo.gif)

**跟做。** 先按[双端交接指南](docs/installation.md#双端交接)配置同一台电脑上的两个客户端。选一个专用 WorkBuddy 会话，在 Codex 中搜索其中一条近期的测试消息，再读回该消息确认会话身份。把返回的 `conversationId` 填到投递的 `sessionId`。[查找与核对目标会话 ID](docs/installation.md#查找目标会话-id)

把下面的「目标会话 ID」换成刚核对的值，「测试目录」换成允许写入的本机绝对目录。第二条提示里的 `instructionId` 取自第一条的投递回执。

1. 在 **Codex** 中输入：

   > 把 DEMO-001 一次性投递给「目标会话 ID」。用这段示例材料生成三行摘要：“外壳改为铝材。耐热数据待补。下次核对材料清单。”输出到「测试目录」里的 demo-summary.md。告诉我返回的 instructionId。

2. 在 **目标 WorkBuddy 会话** 中输入：

   > 只处理已授权的 DEMO-001。先只读预览，核对指令 ID 为「Codex 返回的 instructionId」，并确认本会话只有这条获准任务可取。条件满足后再领取并执行，用同一个 ID 回填结果和文件路径。

**成功标志。** 同一 `instructionId` 有 `done` 回执，且你能打开 `demo-summary.md`，核对内容和保存位置。`queued` 表示已入队，等待 WorkBuddy 主动领取。[完整交接步骤](docs/installation.md#第一次使用)

## 快速开始

- **Codex** · [下载 Skill 0.1.0](skills/packages/codex-workbuddy-bridge-0.1.0.zip?raw=true) · [安装与配置](docs/installation.md#先从-codex-开始)
- **WorkBuddy** · [下载 Skill 0.1.2](skills/packages/workbuddy-bridge-consumer-0.1.2.zip?raw=true) · [安装与配置](docs/installation.md#先从-workbuddy-开始)

[只查历史](docs/installation.md#只查历史)走完 Codex 侧配置即可。[双端交接](docs/installation.md#双端交接)可从任一端先装 Skill，之后配置另一端并[核对同一个队列](docs/installation.md#核对同一个队列)。

### 配置示例

[Codex TOML](docs/installation.md#配置-codex-mcp) · [WorkBuddy JSON](docs/installation.md#配置-workbuddy-mcp) · [常见问题与排查](docs/installation.md#更新与排查)

## 使用范围与验证

[包配置](package.json)标有 `private: true` 和 `MIT`，仓库根目录未附对应许可正文。复制或分发连接器与两个 Skill 压缩包前，请分别向维护者确认范围和需保留的声明。

- 连接器只读本机会话，可写入自己的队列目录。消息读入客户端后，按该客户端及所用模型的配置处理。
- 取件按 `sessionId` 筛选。只读预览使用 `markPicked:false`，预览不会锁定指令。领单前请确认目标会话中只有获准任务可取。超时先按原 ID 核对回执与产物。
- 已从公开 ZIP 跑通只读示例。在 macOS 核对了 Codex 的 Skill 加载与只读调用、WorkBuddy 的已装 Skill 和工具发现。[验证与排查说明](docs/installation.md#更新与排查)

<details>
<summary>开发与验证</summary>

```sh
node server.js
node test/smoke-test.js
node test/qa-verify.js
node test/acceptance/run-all.js
```

测试写入隔离到临时目录，部分用例需要本机可读的 WorkBuddy 会话。

[八个 MCP 工具、协议和存储说明](https://github.com/Tina-patentpro/workbuddy-session-bridge/blob/deab4d66c0b3822239256fc5304eb09fd3557bc0/README.md#工具清单8-个) · [工具实现](lib/tools.js) · [队列实现](lib/store.js)

</details>

反馈时请附客户端版本、连接器提交、最小复现步骤及脱敏日志。[提交问题](https://github.com/Tina-patentpro/workbuddy-session-bridge/issues)
