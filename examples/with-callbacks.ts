/**
 * コールバック機能の使用例
 * - onToolUseでMCPツールに渡した引数（input）を変数にキャプチャ
 * - キャプチャしたデータを後続処理で利用する実用例
 */

import { ClaudeAgent } from '@/index';

async function main() {
  // MCPツールに渡した引数を保存する変数
  let capturedReviewComments: any = null;
  let capturedAnalysisResult: any = null;

  const agent = new ClaudeAgent({
    systemPrompt: 'あなたはコードレビュアーです',
    model: 'claude-sonnet-4-5',
    maxThinkingTokens: 10000,

    // MCPツールの設定例
    mcpServers: {
      'review-util': {
        type: 'stdio',
        command: 'bun',
        args: ['run', 'path/to/review-util-mcp-server.ts'],
        env: {
          GITHUB_TOKEN: process.env.GITHUB_TOKEN || '',
          PR_NUMBER: '123'
        }
      }
    },

    allowedTools: [
      'Read',
      'mcp__review-util__submit_review',
      'mcp__review-util__analyze_code'
    ],

    onText: (text) => {
      console.log(`[Text] ${text}`);
    },

    onThinking: (thinking) => {
      console.log(`[Thinking] ${thinking}`);
    },

    // MCPツールに渡した引数をキャプチャ
    onToolUse: (toolName, input) => {
      console.log(`[Tool] ${toolName}`);

      // submit_reviewに渡したレビューコメントをキャプチャ
      if (toolName === 'mcp__review-util__submit_review') {
        capturedReviewComments = input;
        console.log('✅ レビューコメントをキャプチャしました');
      }

      // analyze_codeに渡した分析結果をキャプチャ
      if (toolName === 'mcp__review-util__analyze_code') {
        capturedAnalysisResult = input;
        console.log('✅ 分析結果をキャプチャしました');
      }
    }
  });

  // エージェントを実行
  await agent.query('PRをレビューしてください');

  // ========================================
  // キャプチャしたデータを使った後続処理の例
  // ========================================

  if (capturedReviewComments) {
    console.log('\n=== 後続処理1: Slack通知 ===');
    await sendSlackNotification({
      channel: '#code-review',
      text: `レビュー完了: ${capturedReviewComments.comments?.length || 0}件のコメント`,
      details: capturedReviewComments
    });
  }

  if (capturedAnalysisResult) {
    console.log('\n=== 後続処理2: レポート生成 ===');
    await generateReport({
      analysisData: capturedAnalysisResult,
      outputPath: './reports/code-analysis.json'
    });
  }

  return {
    reviewComments: capturedReviewComments,
    analysisResult: capturedAnalysisResult
  };
}

// ========================================
// 後続処理の実装例
// ========================================

/**
 * Slack通知の例
 */
async function sendSlackNotification(params: {
  channel: string;
  text: string;
  details: any;
}) {
  console.log(`Slack通知: ${params.channel}`);
  console.log(`メッセージ: ${params.text}`);
  console.log('詳細:', JSON.stringify(params.details, null, 2));

  // 実際にはSlack APIを呼ぶ
  // await fetch('https://slack.com/api/chat.postMessage', { ... });
}

/**
 * レポート生成の例
 */
async function generateReport(params: {
  analysisData: any;
  outputPath: string;
}) {
  console.log(`レポート生成: ${params.outputPath}`);
  console.log('分析データ:', params.analysisData);

  // 実際にはファイル書き込みやDB保存
  // await writeFile(params.outputPath, JSON.stringify(params.analysisData));
}

main().then(result => {
  console.log('\n=== 完了 ===');
  console.log('キャプチャされたデータ:', result);
});
