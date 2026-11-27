# WorkBuddy 会话桥

**在 Codex 查 WorkBuddy 的本地会话，也可以让 WorkBuddy 接手一项任务并回填结果。**

[下载源码试用](https://github.com/Tina-patentpro/workbuddy-session-bridge/archive/refs/heads/main.zip) · [看 8 秒演示](docs/demo/mcp-read-session.gif) · [安装指南](#快速开始) · [反馈问题](https://github.com/Tina-patentpro/workbuddy-session-bridge/issues)

## 先试本地只读演示

**需要 Node.js 18 或更高版本。** 演示使用虚构会话，无需账号、Codex、WorkBuddy 或其他依赖。

1. [下载 ZIP](https://github.com/Tina-patentpro/workbuddy-session-bridge/archive/refs/heads/main.zip) 并解压。
2. 在解压后的仓库目录运行：

   ```sh
   node docs/demo/read-only.cjs
   ```

看到 **`MCP 已连接`** 和 **`demo-session`** 的两条消息，即表示读取成功。演示不调用模型，也不写入任务队列。

[![MCP Inspector 实拍，显示 wb_read_session 读取 demo-session 后返回的两条样例消息](docs/demo/mcp-read-session.png)](docs/demo/mcp-read-session.gif)

*点击截图看操作动图。截图来自 MCP Inspector，终端命令会读取同一份样例。*

## 两种用法

### 在 Codex 查自己的 WorkBuddy 历史

如果想找回上次讨论的结论，在保存 WorkBuddy 会话的电脑上配置 **Codex 侧 Skill 和 MCP**。验连后可在 Codex 里输入：

> 用会话桥列出最近五个 WorkBuddy 会话，只读取记录。

可以再按关键词搜索，或用会话 ID 读取详情。[从 Codex 安装](docs/installation.md#先从-codex-开始)

### 把一项任务交给 WorkBuddy

如果想把一份示例文档交给 WorkBuddy 整理，在同一台电脑上配置 **两端 Skill 和 MCP**，并让两端指向同一个本地队列。

1. Codex 投递，保存返回的 `instructionId`。
2. 在目标 WorkBuddy 会话里主动领取并执行。
3. WorkBuddy 按同一 ID 回填。Codex 核对回执与产物。

`queued` 表示任务已入队，等待领取。投递不会启动 WorkBuddy。回填后仍需要核对产物。[按指南试一次交接](docs/installation.md#第一次使用)

## 快速开始

- **Codex** · [下载 Skill 0.1.0](skills/packages/codex-workbuddy-bridge-0.1.0.zip?raw=true) · [安装与配置](docs/installation.md#先从-codex-开始)
- **WorkBuddy** · [下载 Skill 0.1.2](skills/packages/workbuddy-bridge-consumer-0.1.2.zip?raw=true) · [安装与配置](docs/installation.md#先从-workbuddy-开始)

任选一端开始。安装并重开客户端后，用 `wb_bridge_info({})` 验连。需要交接任务时，再比较两端返回的 `paths.storeRoot`。[核对同一个队列](docs/installation.md#核对同一个队列)

### 配置示例

[Codex TOML](docs/installation.md#配置-codex-mcp) · [WorkBuddy JSON](docs/installation.md#配置-workbuddy-mcp) · [常见问题与排查](docs/installation.md#更新与排查)

## 使用范围与验证

- 连接器只读本机会话，可写入自己的队列目录。消息读入客户端后，按该客户端及所用模型的配置处理。
- 取件按 `sessionId` 筛选。只读预览使用 `markPicked:false`，预览不会锁定指令。领单前请确认目标会话中只有获准任务可取。超时先按原 ID 核对回执与产物。
- 公开样例已从下载的 ZIP 跑通。两端 Skill 安装包与配置已有静态核对，完整的客户端实装路线仍待验证。[验证与排查说明](docs/installation.md#更新与排查)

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
