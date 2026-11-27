# WorkBuddy 会话桥 · WorkBuddy Session Bridge

**在 Codex 里找回 WorkBuddy 的工作上下文，也能把一项明确的任务交给 WorkBuddy，并按同一个 ID 核对回填。**

连接器是运行在同一台电脑上的 MCP stdio 服务。需要 Node.js 18 或更高版本，零第三方依赖。可从 Codex 或 WorkBuddy 任一端开始安装。

[先试本地只读演示](#先试本地只读演示) · [从 Codex 开始](docs/installation.md#先从-codex-开始) · [从 WorkBuddy 开始](docs/installation.md#先从-workbuddy-开始) · [配置与验连](docs/installation.md#核对同一个队列) · [反馈问题](https://github.com/Tina-patentpro/workbuddy-session-bridge/issues)

## 先试本地只读演示

![实际 MCP Inspector 界面，连接器用 wb_read_session 返回示例会话的两条消息](docs/demo/mcp-read-session.png)

[查看 8 秒操作动图](docs/demo/mcp-read-session.gif)。界面为 MCP Inspector 实拍，连接器实际读取了虚构会话 `demo-session`。

1. 用 GitHub **Code → Download ZIP** 下载源码并解压，或用 Git 克隆本仓库。
2. 在仓库目录用 Node.js 18 或更高版本运行：

   ```sh
   node docs/demo/read-only.cjs
   ```

   看到 `MCP 已连接`、`demo-session` 和两条样例消息就跑通了。脚本只读取临时样例，无需安装 Codex、WorkBuddy 或 MCP Inspector，无需账号或模型调用，也没有任务入队。

3. 想查自己的 WorkBuddy 会话，再 [安装并配置 Codex 侧](docs/installation.md#先从-codex-开始)。想交接任务，则按指南配置两端并核对 [同一个本地队列](docs/installation.md#核对同一个队列)。

## 两种用法

| 我想做什么 | 怎么开始 |
| --- | --- |
| **在 Codex 查 WorkBuddy 历史**。例如，上次讨论最后定了什么？ | 只配置 Codex 侧 Skill 和 MCP。列出或搜索本机会话，再读取相关记录。 |
| **让 WorkBuddy 接手一件事**。例如，把一份示例文档整理成三行摘要，并回填产物路径。 | 配置两端 Skill 和 MCP，使两端使用同一个本地队列。Codex 投递，WorkBuddy 在目标会话中主动领取并回填。 |

```mermaid
flowchart LR
    Codex["Codex"] -->|只读查询| History["WorkBuddy 本机会话"]
    Codex -->|投递并取得任务 ID| Queue["本地任务队列"]
    WorkBuddy["WorkBuddy 目标会话"] -->|主动领取| Queue
    WorkBuddy -->|按同一 ID 回填 done 或 failed| Queue
```

## 快速开始

| 从哪端安装 | 下载与操作 |
| --- | --- |
| **Codex** | [下载 Codex Skill 0.1.0](skills/packages/codex-workbuddy-bridge-0.1.0.zip?raw=true)，解压到 `~/.agents/skills/`，新开会话调用 `$codex-workbuddy-bridge`。[Codex 安装步骤](docs/installation.md#先从-codex-开始) |
| **WorkBuddy** | [下载 WorkBuddy Skill 0.1.2](skills/packages/workbuddy-bridge-consumer-0.1.2.zip?raw=true)，在客户端通过「添加技能 → 上传技能」导入，再调用「WorkBuddy 会话桥取件」。[WorkBuddy 安装步骤](docs/installation.md#先从-workbuddy-开始) |

1. 任选一端，把连接器源码保存到稳定目录，按 [本地环境说明](docs/installation.md#准备本地运行环境) 找到 Node 和 `server.js` 的绝对路径。
2. 安装对应 Skill 并 [配置 MCP](#配置示例)。如果要双端交接，再按同一指南装好另一端。
3. 重开客户端，用 `wb_bridge_info({})` 确认 MCP 可调用。双端交接时，比较两边返回的 `paths.storeRoot`，确认它们指向 [同一个本地队列](docs/installation.md#核对同一个队列)。

## 第一次使用

**先试只读。** 在 Codex 中输入：

> 用会话桥列出最近五个 WorkBuddy 会话，只读取记录。

对应工具为 `wb_list_sessions({limit:5,includeCounts:false})`。选中一个会话后，可按返回的 `conversationId` 精读。macOS 上若会话索引不可读，连接器会尝试只读扫描项目目录，并以 `indexSource: "project-scan"` 标明来源。

**再试一次任务交接。** 用一份无敏感信息的示例文档，在专用 WorkBuddy 会话里试一次。Codex 记录投递返回的 `instructionId`；进入目标会话，核对任务和会话身份后主动取件。WorkBuddy 完成后按同一 ID 回填，Codex 再核对回执和产物。具体操作见 [第一次使用](docs/installation.md#第一次使用)。

- `queued` 表示已入队，等待 WorkBuddy 主动取件。投递本身不会启动 WorkBuddy 或触发会话执行。
- `done` / `failed` 表示队列已回填。产物是否符合要求由接收方核对。
- 取件按 `sessionId` 筛选。预览使用 `markPicked:false`，预览结果不会锁定指令。领单前确认目标会话只有获准任务可取。
- 投递或回填超时时，保留原指令 ID 和产物，先查同一条任务的具名回执，再决定如何处理。

## 配置示例

- [Codex MCP 配置](docs/installation.md#配置-codex-mcp) 提供 macOS、Windows 的 TOML 示例和 CLI 登记命令。
- [WorkBuddy MCP 配置](docs/installation.md#配置-workbuddy-mcp) 提供桌面端设置和 macOS、Windows 的 JSON 示例。
- [更新与排查](docs/installation.md#更新与排查) 涵盖工具未出现、两端队列路径不同，以及 macOS 索引不可读等情况。

## 工具清单（8 个）

| 用途 | 工具 |
| --- | --- |
| 查阅历史 | `wb_list_sessions`、`wb_search_sessions`、`wb_read_session`（可选读取子代理摘要） |
| 交接任务 | `wb_send_instruction` 投递、`wb_pending_instructions` 预览或领取、`wb_complete_instruction` 回填 |
| 排查连接 | `wb_bridge_info` 查看环境与能力、`wb_instruction_stats` 查看队列汇总 |

会话读取覆盖本机索引与 JSONL 文件，队列写入限定在连接器自己的目录。连接器不会访问 WorkBuddy 运行数据库。会话内容经 MCP 读入客户端后，按该客户端与所用模型的配置处理。

## 开发与验证

```sh
node server.js                     # 启动 MCP stdio 服务
node test/smoke-test.js             # 冒烟测试
node test/qa-verify.js              # 独立 QA
node test/acceptance/run-all.js     # 验收矩阵
```

测试写入隔离到临时目录，部分用例需要本机可读的 WorkBuddy 会话。安装指南记录了双端 Skill 包与配置的静态核对范围，两条客户端实装路线的完整验证仍待完成。[安装与验证说明](docs/installation.md#更新与排查)

查参数、响应、协议和存储实现，可读 [固定版本技术参考](https://github.com/Tina-patentpro/workbuddy-session-bridge/blob/deab4d66c0b3822239256fc5304eb09fd3557bc0/README.md#工具清单8-个) 或查看 [工具实现](lib/tools.js)、[队列实现](lib/store.js)。

如果这座桥解决了你的工作交接问题，欢迎点 Star。反馈时请在 [Issues](https://github.com/Tina-patentpro/workbuddy-session-bridge/issues) 附客户端版本、桥接提交、最小复现和脱敏日志。
