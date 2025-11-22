/**
 * 基本的な使用例
 */

import { ClaudeAgent } from '@/index';

async function main() {
  const agent = new ClaudeAgent({
    systemPrompt: 'あなたは親切なアシスタントです',
    model: 'claude-sonnet-4-5',
    allowedTools: ['Read', 'Write'],
  });

  const response = await agent.query('こんにちは!');
  console.log(response.text);
}

main();
