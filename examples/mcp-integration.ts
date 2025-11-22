/**
 * MCPサーバー統合の使用例
 */

import { ClaudeAgent } from '@/index';

async function main() {
  const agent = new ClaudeAgent({
    systemPrompt: 'あなたはコードレビュアーです',
    model: 'claude-sonnet-4-5',
    mcpServers: {
      'my-mcp-server': {
        type: 'stdio',
        command: 'bun',
        args: ['run', 'path/to/mcp-server.ts'],
        env: {
          API_KEY: process.env.MY_API_KEY || ''
        }
      }
    },
    allowedTools: [
      'Read',
      'Write',
      'mcp__my-mcp-server__analyze_code'
    ]
  });

  await agent.query('コードをレビューしてください');
}

main();
