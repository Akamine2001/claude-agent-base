/**
 * ClaudeAgentの基本機能テスト
 *
 * 1. 複雑なタスク実行（小説執筆）
 * 2. セッション継続（登場人物分析）
 * 3. ストリーミングレスポンス
 */

import { ClaudeAgent } from '@/index';
import { writeFile } from 'fs/promises';
import { join } from 'path';

const OUTPUT_DIR = './tests/output';

/**
 * 複雑なタスク実行とセッション継続テスト
 */
async function testComplexTaskWithContinuation() {
  console.log('\n=== テスト1: 小説執筆 + 登場人物分析（セッション継続） ===\n');

  const outputFile = join(OUTPUT_DIR, 'test-novel-analysis.txt');
  const logs: string[] = [];

  const agent = new ClaudeAgent({
    systemPrompt: 'あなたはクリエイティブなストーリーテラーです。',
    model: 'claude-sonnet-4-5',
    maxThinkingTokens: 10000,
    allowedTools: ['Read', 'Write'],
    permissionMode: 'bypassPermissions',
    cwd: OUTPUT_DIR,
  });

  try {
    // タスク1: 短編小説を執筆
    const prompt1 = `
tests/output/mystery-story.txtに以下の要件を満たす短編小説（800-1000文字）を書いてください：

- ジャンル: ミステリー
- 舞台: 雪山の研究所
- 登場人物: 最低3人（科学者、助手、謎の訪問者）
- テーマ: 失踪事件
- 構成: 起承転結を明確に
- 結末: 読者に考えさせる余韻を残す

ファイルに保存後、簡潔に執筆完了を報告してください。
`;

    console.log('👤 ユーザー: 雪山の研究所を舞台にしたミステリー小説を書いてください\n');
    logs.push('👤 ユーザー: 雪山の研究所を舞台にしたミステリー小説を書いてください\n');
    logs.push('   - 登場人物: 最低3人\n');
    logs.push('   - テーマ: 失踪事件\n');
    logs.push('   - 構成: 起承転結\n\n');

    const response1 = await agent.query(prompt1);
    console.log(`🤖 エージェント: ${response1.text}\n`);
    logs.push(`🤖 エージェント: ${response1.text}\n\n`);
    logs.push(`📊 使用トークン: 入力=${response1.usage?.inputTokens}, 出力=${response1.usage?.outputTokens}\n\n`);

    // タスク2: 登場人物を分析（セッション継続）
    const prompt2 = `
先ほど書いた小説の登場人物を分析して、tests/output/characters.mdに以下の形式でまとめてください：

# 登場人物紹介

## [キャラクター名]
- **役割**:
- **性格**:
- **動機**:
- **物語での役割**:

各キャラクターについて、物語での行動や心理状態を詳しく分析してください。
保存後、簡潔に完了を報告してください。
`;

    console.log('👤 ユーザー: その小説の登場人物を分析してmarkdownファイルにまとめてください\n');
    logs.push('👤 ユーザー: その小説の登場人物を分析してmarkdownファイルにまとめてください\n\n');

    const response2 = await agent.query(prompt2);
    console.log(`🤖 エージェント: ${response2.text}\n`);
    logs.push(`🤖 エージェント: ${response2.text}\n\n`);
    logs.push(`📊 使用トークン: 入力=${response2.usage?.inputTokens}, 出力=${response2.usage?.outputTokens}\n\n`);

    // セッション情報
    logs.push(`\n📊 セッション情報:\n`);
    logs.push(`  - セッションID: ${agent.getSessionId()}\n`);
    logs.push(`  - アクティブ: ${agent.isActiveSession()}\n`);
    logs.push(`  - 会話ターン数: 2\n`);

    await writeFile(outputFile, logs.join(''), 'utf-8');
    console.log(`✅ テスト完了！結果を保存: ${outputFile}\n`);
  } catch (error) {
    console.error('❌ エラー:', error);
    throw error;
  }
}

/**
 * ストリーミングレスポンステスト（技術解説）
 */
async function testStreamingWithTechnicalContent() {
  console.log('\n=== テスト2: ストリーミング（技術解説） ===\n');

  const outputFile = join(OUTPUT_DIR, 'test-streaming-tech.txt');
  const logs: string[] = [];

  const agent = new ClaudeAgent({
    systemPrompt: 'あなたは技術的な解説が得意なエンジニアです。',
    model: 'claude-sonnet-4-5',
    maxThinkingTokens: 10000,
    allowedTools: [],
    permissionMode: 'bypassPermissions',
  });

  try {
    const prompt = `
以下のトピックについて、1000文字程度で技術解説を書いてください：

**トピック**: 「分散システムにおけるCAP定理と実践的なトレードオフ」

**要件**:
- CAP定理の基本概念を説明
- Consistency、Availability、Partition Toleranceの具体例
- 実際のシステム設計での選択（MongoDB、Cassandra、PostgreSQLなど）
- ビジネス要件に応じた選択基準
- 実装時の注意点

初心者にも分かりやすく、かつ実践的な内容にしてください。
`;

    console.log('👤 ユーザー: CAP定理について技術解説を書いてください（ストリーミング）\n');
    logs.push('👤 ユーザー: CAP定理について技術解説を書いてください\n\n');
    logs.push('🤖 エージェント:\n');

    console.log('🤖 エージェント:');
    console.log('');

    for await (const message of agent.queryStream(prompt)) {
      if (message.type === 'stream_event') {
        const event = message.event;
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          process.stdout.write(event.delta.text);
          logs.push(event.delta.text);
        }
      }
    }

    console.log('\n');
    logs.push('\n');

    await writeFile(outputFile, logs.join(''), 'utf-8');
    console.log(`✅ テスト完了！結果を保存: ${outputFile}\n`);
  } catch (error) {
    console.error('❌ エラー:', error);
    throw error;
  }
}

/**
 * メイン関数
 */
async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('ClaudeAgent 基本機能テスト');
  console.log('='.repeat(60));

  try {
    await testComplexTaskWithContinuation();
    await testStreamingWithTechnicalContent();

    console.log('\n' + '='.repeat(60));
    console.log('✅ 全てのテストが完了しました！');
    console.log(`📁 結果は ${OUTPUT_DIR} ディレクトリに保存されています`);
    console.log('='.repeat(60) + '\n');
  } catch (error) {
    console.error('\n❌ テストが失敗しました:', error);
    process.exit(1);
  }
}

main();
