/**
 * コールバック機能のテスト
 * - onToolUseでツールの引数をキャプチャ
 * - キャプチャしたデータを後続処理で利用
 */

import { ClaudeAgent } from '@/index';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

const OUTPUT_DIR = './tests/output';

async function testCallbackCapture() {
  console.log('\n=== テスト: コールバックでデータキャプチャ ===\n');

  // キャプチャ用の変数
  let capturedWriteData: Array<{ file_path: string; content: string }> = [];
  let capturedReadData: Array<{ file_path: string }> = [];
  let allToolCalls: Array<{ toolName: string; input: any; timestamp: string }> = [];

  const agent = new ClaudeAgent({
    systemPrompt: 'あなたは技術ドキュメントを作成するアシスタントです',
    model: 'claude-sonnet-4-5',
    maxThinkingTokens: 10000,
    allowedTools: ['Read', 'Write'],
    permissionMode: 'bypassPermissions',
    cwd: OUTPUT_DIR,

    onText: (text) => {
      console.log(`[Text] ${text}`);
    },

    onThinking: (thinking) => {
      console.log(`[Thinking] ${thinking.substring(0, 100)}...`);
    },

    // ツール呼び出しをキャプチャ
    onToolUse: (toolName, input) => {
      const timestamp = new Date().toISOString();

      console.log(`\n[Tool] ${toolName} at ${timestamp}`);
      console.log(`[Input] ${JSON.stringify(input, null, 2)}`);

      // 全てのツール呼び出しを記録
      allToolCalls.push({ toolName, input, timestamp });

      // Writeツールの引数をキャプチャ
      if (toolName === 'Write') {
        capturedWriteData.push({
          file_path: input.file_path,
          content: input.content
        });
        console.log(`✅ Writeデータをキャプチャ: ${input.file_path}`);
      }

      // Readツールの引数をキャプチャ
      if (toolName === 'Read') {
        capturedReadData.push({
          file_path: input.file_path
        });
        console.log(`✅ Readデータをキャプチャ: ${input.file_path}`);
      }
    }
  });

  try {
    // テストタスク: TypeScriptの型についてのドキュメント作成
    const prompt = `
TypeScriptの基本的な型について、以下のファイルに簡潔なドキュメントを作成してください：

1. tests/output/typescript-types.md
   - プリミティブ型（string, number, boolean）の説明（各100文字程度）
   - 簡単なコード例を含める

ファイル作成後、そのファイルを読み込んで内容を確認してください。
`;

    console.log('👤 ユーザー: TypeScriptの型についてドキュメントを作成して、確認してください\n');

    await agent.query(prompt);

    // ========================================
    // キャプチャしたデータを使った後続処理
    // ========================================

    console.log('\n=== キャプチャしたデータのサマリー ===');
    console.log(`総ツール呼び出し回数: ${allToolCalls.length}`);
    console.log(`Write回数: ${capturedWriteData.length}`);
    console.log(`Read回数: ${capturedReadData.length}`);

    if (capturedWriteData.length > 0) {
      console.log('\n=== 後続処理1: 作成されたファイルの一覧 ===');
      capturedWriteData.forEach((data, index) => {
        console.log(`${index + 1}. ${data.file_path} (${data.content.length}文字)`);
      });
    }

    if (capturedReadData.length > 0) {
      console.log('\n=== 後続処理2: 読み込まれたファイルの一覧 ===');
      capturedReadData.forEach((data, index) => {
        console.log(`${index + 1}. ${data.file_path}`);
      });
    }

    // 後続処理3: レポート生成
    console.log('\n=== 後続処理3: レポート生成 ===');
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalToolCalls: allToolCalls.length,
        writeCount: capturedWriteData.length,
        readCount: capturedReadData.length
      },
      writtenFiles: capturedWriteData.map(d => ({
        path: d.file_path,
        size: d.content.length
      })),
      readFiles: capturedReadData.map(d => d.file_path),
      toolCallHistory: allToolCalls
    };

    const reportPath = join(OUTPUT_DIR, 'callback-test-report.json');
    await writeFile(reportPath, JSON.stringify(report, null, 2), 'utf-8');
    console.log(`📄 レポートを保存: ${reportPath}`);

    // 後続処理4: 統計情報
    console.log('\n=== 後続処理4: 統計情報 ===');
    const avgContentLength = capturedWriteData.length > 0
      ? Math.round(capturedWriteData.reduce((sum, d) => sum + d.content.length, 0) / capturedWriteData.length)
      : 0;
    console.log(`平均ファイルサイズ: ${avgContentLength}文字`);

    console.log('\n✅ テスト完了！');

    return {
      capturedWriteData,
      capturedReadData,
      allToolCalls,
      report
    };
  } catch (error) {
    console.error('❌ エラー:', error);
    throw error;
  }
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('ClaudeAgent コールバック機能テスト');
  console.log('='.repeat(60));

  try {
    const result = await testCallbackCapture();

    console.log('\n' + '='.repeat(60));
    console.log('✅ 全てのテストが完了しました！');
    console.log(`📁 結果は ${OUTPUT_DIR} ディレクトリに保存されています`);
    console.log('='.repeat(60) + '\n');

    return result;
  } catch (error) {
    console.error('\n❌ テストが失敗しました:', error);
    process.exit(1);
  }
}

main();
