# 从 Codex 或 WorkBuddy 开始安装

Skill 提供操作指引，MCP 提供会话读取和任务交接工具。连接器与 WorkBuddy 会话资料位于同一台电脑。先选你要做的事：

- [只查历史](#只查历史) · 配置 Codex 侧 Skill 和 MCP。
- [双端交接](#双端交接) · 配置两端 Skill 和 MCP，并使用同一个本地队列。

## 只查历史

1. 在保存 WorkBuddy 会话记录的电脑上[准备本地运行环境](#准备本地运行环境)。
2. [安装 Codex Skill](#先从-codex-开始)，再[配置 Codex MCP](#配置-codex-mcp)。
3. 重开 Codex。在新会话中输入：

   > 用会话桥列出最近五个 WorkBuddy 会话，只读取记录。告诉我每条会话的 ID，等我选定后再读消息。

   列表由 `wb_list_sessions({limit:5,includeCounts:false})` 返回。选中会话后，按返回的 `conversationId` 调用 `wb_read_session`。确认能读到所选会话的消息，Codex 侧配置即完成。只查历史所需的步骤到这里结束。

## 双端交接

按清单从上往下做。已经从任一端开始安装时，从未完成的步骤继续。

1. **准备一次** · 在同一台电脑上[准备 Node.js 和连接器源码](#准备本地运行环境)，记下 Node 和 `server.js` 的绝对路径。两端可共用这份源码。
2. **装好 Codex** · [下载 Codex Skill 0.1.0](../skills/packages/codex-workbuddy-bridge-0.1.0.zip?raw=true) → [解压并放到 Skill 目录](#先从-codex-开始) → [配置 Codex MCP](#配置-codex-mcp)。已有 Codex 侧只读配置可以直接继续配置 WorkBuddy。
3. **装好 WorkBuddy** · [下载 WorkBuddy 取件 Skill 0.1.2](../skills/packages/workbuddy-bridge-consumer-0.1.2.zip?raw=true) → [在客户端上传 ZIP](#先从-workbuddy-开始) → [配置 WorkBuddy MCP](#配置-workbuddy-mcp)。
4. **核对队列与会话** · 重开两个客户端，[核对返回的队列路径一致](#核对同一个队列)，再[找出并确认目标会话 ID](#查找目标会话-id)。
5. **跟做一次交接** · [使用虚构材料跟做](#第一次使用)，最后打开 `demo-summary.md`，同时核对回执里的指令 ID。

## 先从 Codex 开始

1. [下载 Codex Skill 0.1.0](../skills/packages/codex-workbuddy-bridge-0.1.0.zip?raw=true)，解压得到 `codex-workbuddy-bridge` 目录。
2. 将整个目录放到用户级 `~/.agents/skills/` 下。Windows 对应 `%USERPROFILE%\.agents\skills\`。最终文件应为 `~/.agents/skills/codex-workbuddy-bridge/SKILL.md`。已下载完整仓库且只在该仓库使用时，可以在仓库目录打开 Codex，使用自带的 `.agents/skills/codex-workbuddy-bridge/`。
3. 新开 Codex 会话。需要安装引导时可调用 `$codex-workbuddy-bridge`，告诉它你要「只查本地历史」或「配置双端交接」。

安装后可[配置 Codex MCP](#配置-codex-mcp)，再回到所选路线的检查步骤。[只查历史](#只查历史) · [双端交接](#双端交接)

## 先从 WorkBuddy 开始

1. [下载 WorkBuddy Skill 0.1.2](../skills/packages/workbuddy-bridge-consumer-0.1.2.zip?raw=true)，保留 ZIP 用于上传。
2. 在 WorkBuddy 桌面端进入「专家·技能·连接器 → 技能 → 添加技能 → 上传技能」，选择该 ZIP。在「已安装」中确认「WorkBuddy 会话桥取件」已启用。
3. 在本地会话中可以用 `/` 菜单选择「WorkBuddy 会话桥取件」，获取 MCP 和对端安装指引。[配置 WorkBuddy MCP](#配置-workbuddy-mcp)后回到[双端交接清单](#双端交接)。

## 准备本地运行环境

把连接器源码保存在 WorkBuddy 会话记录所在的电脑上。只查历史时，用 Codex 侧读取该电脑上已有的会话。交接任务时，使用同一台电脑上的 Codex 和 WorkBuddy 客户端，两端可共用一份源码。

可通过仓库页面的 **Code → Download ZIP** 下载解压，也可以运行下面的命令。

```sh
git clone https://github.com/Tina-patentpro/workbuddy-session-bridge.git
```

把源码放在稳定目录，确认里面存在 `server.js`。运行时要求 Node.js ≥18，连接器零第三方依赖，无需 `npm install`。终端中执行 `node --version` 检查版本。macOS 可用 `command -v node` 查 Node 路径，Windows PowerShell 可用 `(Get-Command node).Source`。

记录 Node 可执行文件和 `server.js` 的本机绝对路径。桌面客户端的 PATH 可能与终端不同，配置中使用绝对路径。MCP 客户端会按配置启动服务进程。

## 配置 Codex MCP

把下面条目合并到 `~/.codex/config.toml`。Windows 对应 `%USERPROFILE%\.codex\config.toml`。保留已有服务，替换示例中的 Node 和源码路径。

macOS 示例使用 TOML 字面字符串。

```toml
[mcp_servers.workbuddy-session-bridge]
command = '/absolute/path/to/node'
args = ['/absolute/path/to/workbuddy-session-bridge/server.js']
```

Windows 示例同样使用单引号，可以直接保留反斜杠。

```toml
[mcp_servers.workbuddy-session-bridge]
command = 'C:\Program Files\nodejs\node.exe'
args = ['D:\tools\workbuddy-session-bridge\server.js']
```

CLI 用户也可选择 `codex mcp add workbuddy-session-bridge -- "/absolute/path/to/node" "/absolute/path/to/workbuddy-session-bridge/server.js"`。已有同名条目时先核对并更新所需字段。重开 Codex 后，按[只查历史](#只查历史)读一条会话，或按[双端交接](#双端交接)核对队列。`codex mcp list` 可检查服务登记。

## 配置 WorkBuddy MCP

在桌面端「自定义连接器」添加本地 stdio 服务，也可将条目合并到 `~/.workbuddy/mcp.json` 的 `mcpServers`。Windows 对应 `%USERPROFILE%\.workbuddy\mcp.json`。保留已有条目。

macOS 示例使用 JSON。

```json
{
  "mcpServers": {
    "workbuddy-session-bridge": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/workbuddy-session-bridge/server.js"]
    }
  }
}
```

Windows 的 JSON 路径需要双反斜杠。命令和参数各自是一个字符串，带空格的 Node 路径仍作为单个 `command` 值。

```json
{
  "mcpServers": {
    "workbuddy-session-bridge": {
      "command": "C:\\Program Files\\nodejs\\node.exe",
      "args": ["D:\\tools\\workbuddy-session-bridge\\server.js"]
    }
  }
}
```

重开 WorkBuddy，继续[核对同一个队列](#核对同一个队列)。

## 核对同一个队列

两端运行的 MCP 进程通过同一个队列目录交接。比较两端 `wb_bridge_info` 返回的 `paths.storeRoot`。同一系统用户、默认配置下通常为 `~/.workbuddy/task-bridge`，Windows 为 `%USERPROFILE%\.workbuddy\task-bridge`。

需要自定义目录时，在 Codex 配置中增加下面的表，替换为实际绝对目录。

```toml
[mcp_servers.workbuddy-session-bridge.env]
WB_BRIDGE_STORE = '/absolute/path/to/shared-queue'
```

WorkBuddy 在对应服务条目中增加 `env` 对象，例如 `"env":{"WB_BRIDGE_STORE":"/absolute/path/to/shared-queue"}`。Windows JSON 路径仍需双反斜杠。两端保存后重新验连，核对实际返回路径。`WB_BRIDGE_STORE` 指向目录。日常配置应使用日常队列，`TASK=1` 是测试隔离选项。

## 查找目标会话 ID

1. 在 WorkBuddy 中选一个已有消息的专用测试会话，记下聊天正文里一句近期、好辨认的测试文字，例如「样例铝壳复核」。
2. 在 Codex 中输入下面的提示，把示例文字换成你自己的：

   > 用会话桥只读搜索 WorkBuddy 会话中的「样例铝壳复核」，列出匹配的 conversationId。读回候选会话里的这条消息，帮我确认目标会话。

   使用 `wb_search_sessions({keyword:"样例铝壳复核"})` 搜索，再用命中的 `conversationId` 调用 `wb_read_session`。若多条命中指向同一个 ID，可按同一会话核对。若多个会话匹配，请用另一句测试文字缩小范围。搜索覆盖近期会话及文件尾部。没搜到时，可列出最近会话，用 `wb_read_session` 只读核对候选；macOS 返回 `indexSource:"project-scan"` 时也可按消息内容核对。
3. 确认后，把这个 `conversationId` 填作投递的 `sessionId`。如果还不能唯一确认目标会话，停在只读核对。投递以后才会拿到 `instructionId`，用它追踪本次交接。

## 第一次使用

完成[双端配置](#双端交接)并[核对目标会话 ID](#查找目标会话-id)后，用[首页的文档交接示例](../README.md#把一项文档任务交给-workbuddy)跟做：

1. 在 Codex 中把 `DEMO-001` 投递一次。填入已确认的 `sessionId`，写清允许读取的样例材料和允许写入的本机绝对路径。记下返回的 `instructionId`。看到 `queued` 表示已入队。
2. 在目标 WorkBuddy 会话中，先按实际 `sessionId` 只读预览（`markPicked:false`），核对预期的 `instructionId`、业务编号和任务内容。工具按会话筛选，预览不会锁定指令。只有能够确认该会话中只有这条获准任务可取时，才主动领取。领取后再次核对实际领到的 ID，再执行。
3. WorkBuddy 用自己领到的同一 ID 回填结果与输出路径。收到 `done` 后，核对回执的指令 ID，打开结果文件检查位置和内容。

投递或回填超时时保留本次 ID、产物和原始参数，先查原任务证据。将暂时无法确认的状态保留为待核实，避免重复投递和重做业务。两个 Skill 会指导这类恢复判断。MCP 当前没有按指令 ID 查询结果的工具，双方通过具名回执、目标会话或授权读取的单条队列记录核对。

## 更新与排查

- **更新 Skill**　下载对应新版包。Codex 更新同一安装目录，避免仓库级和用户级重复安装同名 Skill。WorkBuddy 通过技能管理界面更新上传的包，按当前客户端提示处理同名包。新开会话后确认加载到目标版本。
- **更新源码**　在稳定目录更新源码；源码或 Node 路径改变时同步修改两端配置并重新验连。队列迁移需单独核对未完成任务和原队列，保留原任务身份。
- **工具没有出现**　检查 Skill 是否已加载、MCP 服务是否启用、配置格式、Node 和 `server.js` 路径、文件访问权限及宿主日志。
- **安装了 Skill，但 MCP 仍不可用**　继续按本指南配置 MCP，再用当前会话的 `wb_bridge_info` 验证。Skill 可在配置前提供安装指引。
- **两边都连上但看不到同一任务**　比较 `paths.storeRoot`，核对投递与领取使用的实际 `sessionId`，确认使用同一台电脑、相应本地账号与源码。先只读核对原任务。
- **macOS 索引不可读**　查看 `readAccess.sessionsIndexError` 和 `paths.projectsDir`，用会话列表验证 `project-scan` 结果。空列表仍需区分无记录和路径或权限问题。
- **搜索没有命中**　搜索覆盖近期会话及各文件的尾部，以返回的范围为准。已知会话时直接读取。

已核对公开 ZIP 的只读示例、macOS 上的 Codex Skill 加载与只读调用、WorkBuddy 已装 Skill 和工具发现。macOS 已有一次人工触发的原生交接与同 ID 回填实测。实际使用时，模型费用与工具权限按各自客户端和当前任务处理。

相关官方说明见 [Codex MCP](https://developers.openai.com/codex/mcp)、[Codex Skills](https://developers.openai.com/codex/skills)、[WorkBuddy 技能管理](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)及 [WorkBuddy 自定义连接器](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Connector)。
