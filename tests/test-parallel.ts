/**
 * ClaudeAgentの並列実行テスト
 *
 * 複数のエージェントが独立したタスクを並列実行
 * - Agent 1: SF小説執筆
 * - Agent 2: ファンタジー小説執筆
 * その後、各Agentがセッション継続で登場人物を分析
 */

import { ClaudeAgent } from '@/index';
import { writeFile } from 'fs/promises';
import { join } from 'path';

const OUTPUT_DIR = './tests/output';

/**
 * 並列実行テスト
 */
async function testParallelExecution() {
  console.log('\n=== テスト: 並列実行 ===\n');

  const outputFile = join(OUTPUT_DIR, 'test-parallel.txt');
  const logs: string[] = [];

  const agent1 = new ClaudeAgent({
    systemPrompt: 'あなたはSF小説の専門家です。',
    model: 'claude-sonnet-4-5',
    maxThinkingTokens: 10000,
    allowedTools: ['Read', 'Write'],
    permissionMode: 'bypassPermissions',
    cwd: OUTPUT_DIR,
  });

  const agent2 = new ClaudeAgent({
    systemPrompt: 'あなたはファンタジー小説の専門家です。',
    model: 'claude-sonnet-4-5',
    maxThinkingTokens: 10000,
    allowedTools: ['Read', 'Write'],
    permissionMode: 'bypassPermissions',
    cwd: OUTPUT_DIR,
  });

  try {
    logs.push('=== 並列実行テスト: 小説執筆 + 登場人物分析 ===\n\n');

    // Phase 1: 並列で小説を執筆
    console.log('Phase 1: 小説執筆（並列実行）\n');
    console.log('👤 Agent 1へ: 宇宙探査をテーマにしたSF小説を書いてください');
    console.log('👤 Agent 2へ: 魔法学校をテーマにしたファンタジー小説を書いてください\n');

    logs.push('Phase 1: 小説執筆（並列実行）\n\n');
    logs.push('👤 Agent 1へ: 宇宙探査をテーマにしたSF小説を書いてください\n');
    logs.push('👤 Agent 2へ: 魔法学校をテーマにしたファンタジー小説を書いてください\n\n');

    console.log('⏳ 並列実行中...\n');

    const startTime = performance.now();

    const prompt1 = `
tests/output/sf-story.txtに以下の要件を満たすSF短編小説（800-1000文字）を書いてください：

- 舞台: 2150年、火星探査基地
- 登場人物: 船長（冷静沈着）、AI研究者（好奇心旺盛）、通信技師（慎重派）
- テーマ: 未知の信号の発見
- 展開: 科学的発見と人間ドラマの融合
- 結末: 人類の未来への希望を示唆

ファイル保存後、簡潔に完了を報告してください。
`;

    const prompt2 = `
tests/output/fantasy-story.txtに以下の要件を満たすファンタジー短編小説（800-1000文字）を書いてください：

- 舞台: 魔法学校の最上階図書館
- 登場人物: 優等生（真面目）、問題児（天才肌）、司書（謎めいた存在）
- テーマ: 禁断の魔導書の発見
- 展開: 友情と裏切り、成長の物語
- 結末: 予想外の展開で締めくくる

ファイル保存後、簡潔に完了を報告してください。
`;

    const [result1, result2] = await Promise.all([
      agent1.query(prompt1),
      agent2.query(prompt2),
    ]);

    const phase1Time = ((performance.now() - startTime) / 1000).toFixed(2);

    console.log('🤖 Agent 1:', result1.text);
    console.log('🤖 Agent 2:', result2.text);
    console.log(`\n⏱️  Phase 1実行時間: ${phase1Time}秒\n`);

    logs.push(`🤖 Agent 1: ${result1.text}\n`);
    logs.push(`🤖 Agent 2: ${result2.text}\n\n`);
    logs.push(`⏱️  Phase 1実行時間: ${phase1Time}秒\n\n`);

    // Phase 2: セッション継続で登場人物分析（並列実行）
    console.log('Phase 2: 登場人物分析（セッション継続 + 並列実行）\n');
    console.log('👤 Agent 1へ: SF小説の登場人物を分析してください');
    console.log('👤 Agent 2へ: ファンタジー小説の登場人物を分析してください\n');

    logs.push('Phase 2: 登場人物分析（セッション継続 + 並列実行）\n\n');
    logs.push('👤 Agent 1へ: SF小説の登場人物を分析してください\n');
    logs.push('👤 Agent 2へ: ファンタジー小説の登場人物を分析してください\n\n');

    console.log('⏳ 並列実行中...\n');

    const phase2Start = performance.now();

    const analysisPrompt1 = `
先ほど書いたSF小説の登場人物を分析して、tests/output/sf-characters.mdにまとめてください：

# SF小説 登場人物紹介

各キャラクターについて：
- 名前と役割
- 性格の特徴
- 物語での動機
- キャラクター間の関係性
- 成長や変化

詳細に分析してください。保存後、完了を報告してください。
`;

    const analysisPrompt2 = `
先ほど書いたファンタジー小説の登場人物を分析して、tests/output/fantasy-characters.mdにまとめてください：

# ファンタジー小説 登場人物紹介

各キャラクターについて：
- 名前と役割
- 性格の特徴
- 物語での動機
- キャラクター間の関係性
- 成長や変化

詳細に分析してください。保存後、完了を報告してください。
`;

    const [analysis1, analysis2] = await Promise.all([
      agent1.query(analysisPrompt1),
      agent2.query(analysisPrompt2),
    ]);

    const phase2Time = ((performance.now() - phase2Start) / 1000).toFixed(2);
    const totalTime = ((performance.now() - startTime) / 1000).toFixed(2);

    console.log('🤖 Agent 1:', analysis1.text);
    console.log('🤖 Agent 2:', analysis2.text);
    console.log(`\n⏱️  Phase 2実行時間: ${phase2Time}秒`);
    console.log(`⏱️  合計実行時間: ${totalTime}秒\n`);

    logs.push(`🤖 Agent 1: ${analysis1.text}\n`);
    logs.push(`🤖 Agent 2: ${analysis2.text}\n\n`);
    logs.push(`⏱️  Phase 2実行時間: ${phase2Time}秒\n`);
    logs.push(`⏱️  合計実行時間: ${totalTime}秒\n\n`);

    logs.push(`📊 セッション情報:\n`);
    logs.push(`  - Agent 1 SessionID: ${agent1.getSessionId()}\n`);
    logs.push(`  - Agent 2 SessionID: ${agent2.getSessionId()}\n`);
    logs.push(`  - 各Agentの会話ターン数: 2（小説執筆 + 登場人物分析）\n`);

    await writeFile(outputFile, logs.join(''), 'utf-8');
    console.log(`✅ テスト完了！結果を保存: ${outputFile}\n`);
  } catch (error) {
    console.error('❌ エラー:', error);
    throw error;
  }
}

/**
 * 順次実行 vs 並列実行の比較
 */
async function testSequentialVsParallel() {
  console.log('\n=== テスト: 順次実行 vs 並列実行 ===\n');

  const outputFile = join(OUTPUT_DIR, 'test-comparison.txt');
  const logs: string[] = [];

  logs.push('=== 順次実行 vs 並列実行の比較 ===\n\n');

  try {
    console.log('📊 順次実行を開始...');
    const sequentialStart = performance.now();

    const agent = new ClaudeAgent({
      systemPrompt: 'あなたは物語作家です。',
      model: 'claude-sonnet-4-5',
      allowedTools: [],
      permissionMode: 'bypassPermissions',
    });

    await agent.query('冒険をテーマにした500文字の物語を書いてください');
    await agent.query('友情をテーマにした500文字の物語を書いてください');

    const sequentialTime = ((performance.now() - sequentialStart) / 1000).toFixed(2);
    console.log(`✅ 順次実行完了: ${sequentialTime}秒\n`);
    logs.push(`順次実行時間: ${sequentialTime}秒\n\n`);

    console.log('📊 並列実行を開始...');
    const parallelStart = performance.now();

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

    await Promise.all([
      agent1.query('冒険をテーマにした500文字の物語を書いてください'),
      agent2.query('友情をテーマにした500文字の物語を書いてください'),
    ]);

    const parallelTime = ((performance.now() - parallelStart) / 1000).toFixed(2);
    console.log(`✅ 並列実行完了: ${parallelTime}秒\n`);
    logs.push(`並列実行時間: ${parallelTime}秒\n\n`);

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
  console.log('ClaudeAgent 並列実行テスト');
  console.log('='.repeat(60));

  try {
    await testParallelExecution();
    await testSequentialVsParallel();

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
