/**
 * デバッグ用の最小テスト
 */

import { query } from '@anthropic-ai/claude-agent-sdk';

async function main() {
  console.log('🔍 Claude Agent SDK デバッグテスト開始...\n');

  try {
    console.log('📝 シンプルなクエリを送信...');

    for await (const message of query({
      prompt: '1+1は?',
      options: {
        model: 'claude-sonnet-4-5',
        allowedTools: [],
        permissionMode: 'bypassPermissions',
        maxTurns: 1,
      },
    })) {
      console.log('📨 メッセージ受信:', message.type);

      if (message.type === 'assistant') {
        console.log('🤖 アシスタント:', message.message.content);
      } else if (message.type === 'result') {
        console.log('✅ 結果:', message);
      } else if (message.type === 'system') {
        console.log('⚙️  システム:', message);
      } else {
        console.log('📄 その他:', message.type);
      }
    }

    console.log('\n✅ テスト完了！');
  } catch (error) {
    console.error('\n❌ エラー発生:');
    console.error(error);

    // エラーの詳細を表示
    if (error instanceof Error) {
      console.error('\nエラーメッセージ:', error.message);
      console.error('スタックトレース:', error.stack);
    }
  }
}

main();
