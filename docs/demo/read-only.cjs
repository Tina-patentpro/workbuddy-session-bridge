'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const conversationId = 'demo-session';
const messages = [
  { role: 'user', content: '这周的样机外壳改成什么材料？' },
  { role: 'assistant', content: '演示记录：外壳改为铝材，耐热测试仍待确认。' },
];
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'workbuddy-bridge-demo-'));

function rpc(id, method, params) {
  return { jsonrpc: '2.0', id, method, params };
}

function toolResult(responses, id) {
  const response = responses.get(id);
  assert(response?.result && !response.error && !response.result.isError, `工具调用失败（请求 ${id}）`);
  return JSON.parse(response.result.content[0].text);
}

try {
  const projects = path.join(root, 'projects');
  const fixture = path.join(projects, 'demo-project');
  fs.mkdirSync(fixture, { recursive: true });
  fs.writeFileSync(path.join(fixture, `${conversationId}.jsonl`), messages.map(message => JSON.stringify({ type: 'message', ...message })).join('\n') + '\n');

  const requests = [
    rpc(1, 'initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'read-only-demo', version: '1.0.0' } }),
    rpc(undefined, 'notifications/initialized'),
    rpc(2, 'tools/call', { name: 'wb_list_sessions', arguments: { limit: 5, includeCounts: false } }),
    rpc(3, 'tools/call', { name: 'wb_read_session', arguments: { conversationId, maxMessages: 2 } }),
  ];
  const store = path.join(root, 'queue');
  const server = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'server.js')], {
    input: requests.map(request => JSON.stringify(request)).join('\n') + '\n',
    encoding: 'utf8',
    timeout: 10000,
    env: {
      ...process.env,
      TASK: '1',
      WB_WORKBUDDY_DIR: root,
      WB_PROJECTS_DIR: projects,
      WB_SESSIONS_INDEX: path.join(root, 'sessions.json'),
      WB_BRIDGE_DIR: path.join(root, 'bridge'),
      WB_BRIDGE_STORE: store,
      WB_BRIDGE_LOG: '0',
    },
  });
  if (server.error) throw server.error;
  if (server.status !== 0) throw new Error(server.stderr.trim() || `MCP 退出状态 ${server.status}`);

  const responses = new Map(server.stdout.trim().split('\n').filter(Boolean).map(line => {
    const response = JSON.parse(line);
    return [response.id, response];
  }));
  const initialize = responses.get(1)?.result;
  assert.equal(initialize?.serverInfo?.name, 'workbuddy-session-bridge');

  const list = toolResult(responses, 2);
  const session = toolResult(responses, 3);
  assert.equal(list.returned, 1);
  assert.equal(list.sessions[0].conversationId, conversationId);
  assert.equal(session.conversationId, conversationId);
  assert.deepEqual(session.messages.map(({ role, text }) => ({ role, content: text })), messages);
  assert(!fs.existsSync(store), '只读演示写入了队列目录');

  console.log(`MCP 已连接 · ${initialize.serverInfo.name}`);
  console.log(`wb_list_sessions → ${list.indexSource} · ${conversationId}`);
  console.log('wb_read_session →');
  for (const message of session.messages) console.log(`  ${message.role}: ${message.text}`);
} finally {
  fs.rmSync(root, { force: true, recursive: true });
}
