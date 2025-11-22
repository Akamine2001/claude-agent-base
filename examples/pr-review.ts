/**
 * PRレビューでの使用例
 */

import { ClaudeAgent } from '@/index';

async function reviewPR(prNumber: number) {
  // MCPツールの出力をキャプチャする変数
  let capturedReviewData: any = null;

  const agent = new ClaudeAgent({
    systemPrompt: '',
    model: 'claude-sonnet-4-5',
    maxThinkingTokens: 10000,
    sanitizeLogs: true, // GitHub Actions対応

    mcpServers: {
      'review-util': {
        type: 'stdio',
        command: 'bun',
        args: ['run', 'path/to/review-util-mcp-server.ts'],
        env: {
          GITHUB_TOKEN: process.env.GITHUB_TOKEN || '',
          PR_NUMBER: String(prNumber)
        }
      }
    },

    allowedTools: [
      'Read',
      'mcp__review-util__submit_review'
    ],

    maxTurns: 150,

    // テキスト・思考過程・ツール呼び出しをログ出力
    onText: (text) => {
      console.log(`[Text] ${text}`);
    },

    onThinking: (thinking) => {
      console.log(`[Thinking] ${thinking}`);
    },

    onToolUse: (toolName, input) => {
      console.log(`[Tool] ${toolName}`);
      console.log(`[Tool Input]`, JSON.stringify(input, null, 2));

      // MCPツールの出力をキャプチャ
      if (toolName === 'mcp__review-util__submit_review') {
        capturedReviewData = input;
      }
    }
  });

  const prompt = `PR #${prNumber} の差分をレビューしてください`;
  await agent.query(prompt);

  return capturedReviewData;
}

// 使用例
reviewPR(45).then(data => {
  console.log('Review completed:', data);
});
