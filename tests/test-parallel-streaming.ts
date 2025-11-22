/**
 * ClaudeAgentの並列ストリーミング出力テスト
 *
 * 複数のエージェントが同時にストリーミング出力することを確認
 */

import { ClaudeAgent } from '@/index';
import { writeFile } from 'fs/promises';
import { join } from 'path';

const OUTPUT_DIR = './tests/output';

/**
 * 並列ストリーミング出力テスト
 */
async function testParallelStreaming() {
  console.log('\n=== テスト: 並列ストリーミング出力 ===\n');

  const outputFile = join(OUTPUT_DIR, 'test-parallel-streaming.txt');
  const logs: string[] = [];

  const agent1 = new ClaudeAgent({
    systemPrompt: 'あなたは物語作家です。',
    model: 'claude-sonnet-4-5',
    allowedTools: [],
    permissionMode: 'bypassPermissions',
  });

  const agent2 = new ClaudeAgent({
    systemPrompt: 'あなたは物語作家です。',
    model: 'claude-sonnet-4-5',
    allowedTools: [],
    permissionMode: 'bypassPermissions',
  });

  try {
    logs.push('=== 並列ストリーミング出力テスト ===\n\n');

    console.log('👤 エージェント1へ: 未来都市をテーマにした800文字の物語を書いてください');
    console.log('👤 エージェント2へ: 古代遺跡をテーマにした800文字の物語を書いてください\n');

    logs.push('👤 エージェント1へ: 未来都市をテーマにした800文字の物語を書いてください\n');
    logs.push('👤 エージェント2へ: 古代遺跡をテーマにした800文字の物語を書いてください\n\n');

    console.log('⏳ 並列ストリーミング実行中...\n');
    console.log('='.repeat(60));

    const startTime = performance.now();

    const agent1Logs: string[] = [];
    const agent2Logs: string[] = [];

    await Promise.all([
      (async () => {
        console.log('\n🤖 エージェント1 (未来都市):');
        console.log('-'.repeat(60));

        for await (const message of agent1.queryStream('未来都市をテーマにした800文字の物語を書いてください')) {
          if (message.type === 'stream_event') {
            const event = message.event;
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              process.stdout.write(event.delta.text);
              agent1Logs.push(event.delta.text);
            }
          }
        }
        console.log('\n');
      })(),

      (async () => {
        console.log('\n🤖 エージェント2 (古代遺跡):');
        console.log('-'.repeat(60));

        for await (const message of agent2.queryStream('古代遺跡をテーマにした800文字の物語を書いてください')) {
          if (message.type === 'stream_event') {
            const event = message.event;
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              process.stdout.write(event.delta.text);
              agent2Logs.push(event.delta.text);
            }
          }
        }
        console.log('\n');
      })(),
    ]);

    const elapsedTime = ((performance.now() - startTime) / 1000).toFixed(2);

    console.log('='.repeat(60));
    console.log(`\n⏱️  実行時間: ${elapsedTime}秒`);

    logs.push('🤖 エージェント1 (未来都市):\n');
    logs.push('-'.repeat(60) + '\n');
    logs.push(agent1Logs.join(''));
    logs.push('\n\n');

    logs.push('🤖 エージェント2 (古代遺跡):\n');
    logs.push('-'.repeat(60) + '\n');
    logs.push(agent2Logs.join(''));
    logs.push('\n\n');

    logs.push(`⏱️  実行時間: ${elapsedTime}秒\n`);

    await writeFile(outputFile, logs.join(''), 'utf-8');
    console.log(`✅ テスト完了！結果を保存: ${outputFile}\n`);
  } catch (error) {
    console.error('❌ エラー:', error);
    throw error;
  }
}

/**
 * 並列 vs 順次ストリーミングの比較
 */
async function testSequentialVsParallelStreaming() {
  console.log('\n=== テスト: 順次 vs 並列ストリーミング ===\n');

  const outputFile = join(OUTPUT_DIR, 'test-streaming-comparison.txt');
  const logs: string[] = [];

  logs.push('=== 順次 vs 並列ストリーミングの比較 ===\n\n');

  try {
    console.log('📊 順次ストリーミングを開始...\n');
    const sequentialStart = performance.now();

    const agent = new ClaudeAgent({
      systemPrompt: 'あなたは詩人です。',
      model: 'claude-sonnet-4-5',
      allowedTools: [],
      permissionMode: 'bypassPermissions',
    });

    console.log('🤖 詩1: 春をテーマにした詩');
    for await (const message of agent.queryStream('春をテーマにした400文字の詩を書いてください')) {
      if (message.type === 'stream_event') {
        const event = message.event;
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          process.stdout.write(event.delta.text);
        }
      }
    }
    console.log('\n');

    console.log('🤖 詩2: 秋をテーマにした詩');
    for await (const message of agent.queryStream('秋をテーマにした400文字の詩を書いてください')) {
      if (message.type === 'stream_event') {
        const event = message.event;
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          process.stdout.write(event.delta.text);
        }
      }
    }
    console.log('\n');

    const sequentialTime = ((performance.now() - sequentialStart) / 1000).toFixed(2);
    console.log(`✅ 順次ストリーミング完了: ${sequentialTime}秒\n`);
    logs.push(`順次ストリーミング時間: ${sequentialTime}秒\n\n`);

    console.log('📊 並列ストリーミングを開始...\n');
    const parallelStart = performance.now();

    const agent1 = new ClaudeAgent({
      systemPrompt: 'あなたは詩人です。',
      model: 'claude-sonnet-4-5',
      allowedTools: [],
      permissionMode: 'bypassPermissions',
    });

    const agent2 = new ClaudeAgent({
      systemPrompt: 'あなたは詩人です。',
      model: 'claude-sonnet-4-5',
      allowedTools: [],
      permissionMode: 'bypassPermissions',
    });

    await Promise.all([
      (async () => {
        console.log('🤖 詩1: 春をテーマにした詩');
        for await (const message of agent1.queryStream('春をテーマにした400文字の詩を書いてください')) {
          if (message.type === 'stream_event') {
            const event = message.event;
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              process.stdout.write(event.delta.text);
            }
          }
        }
        console.log('\n');
      })(),
      (async () => {
        console.log('🤖 詩2: 秋をテーマにした詩');
        for await (const message of agent2.queryStream('秋をテーマにした400文字の詩を書いてください')) {
          if (message.type === 'stream_event') {
            const event = message.event;
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              process.stdout.write(event.delta.text);
            }
          }
        }
        console.log('\n');
      })(),
    ]);

    const parallelTime = ((performance.now() - parallelStart) / 1000).toFixed(2);
    console.log(`✅ 並列ストリーミング完了: ${parallelTime}秒\n`);
    logs.push(`並列ストリーミング時間: ${parallelTime}秒\n\n`);

    const speedup = (parseFloat(sequentialTime) / parseFloat(parallelTime)).toFixed(2);
    console.log(`🚀 高速化率: ${speedup}x`);
    logs.push(`高速化率: ${speedup}x\n`);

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
  console.log('ClaudeAgent 並列ストリーミング出力テスト');
  console.log('='.repeat(60));

  try {
    await testParallelStreaming();
    await testSequentialVsParallelStreaming();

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
