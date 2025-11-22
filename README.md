# claude-agent-base

A foundational TypeScript library for building Claude AI agents with enhanced callbacks and security features.

## 概要

`claude-agent-base` は、`@anthropic-ai/claude-agent-sdk` の拡張ラッパーライブラリです。
基本的なSDK機能に加えて、以下の機能を提供します:

- **コールバック機能**: onToolUse、onText、onThinking
- **セキュリティ機能**: 機密情報の自動サニタイズ（GitHub Actions対応）
- **セッション管理**: 会話の継続サポート
- **Extended Thinking**: Claude 4モデルの思考過程を可視化
- **型安全性**: 詳細なJSDocコメントとTypeScript型定義

## インストール

```bash
bun install
```

## 基本的な使い方

### 1. シンプルなクエリ

```typescript
import { ClaudeAgent } from 'claude-agent-base';

const agent = new ClaudeAgent({
  systemPrompt: 'あなたは親切なアシスタントです',
  model: 'claude-sonnet-4-5',
  allowedTools: ['Read', 'Write'],
});

const response = await agent.query('こんにちは!');
console.log(response.text);
```

### 2. コールバックの使用

```typescript
const agent = new ClaudeAgent({
  systemPrompt: "コードレビューを実施してください",
  model: "claude-sonnet-4-5",
  maxThinkingTokens: 10000, // Extended Thinking有効化

  // テキスト出力
  onText: (text) => {
    console.log(`[Response] ${text}`);
  },

  // 思考過程（Extended Thinking）
  onThinking: (thinking) => {
    console.log(`[Thinking] ${thinking}`);
  },

  // ツール呼び出し
  onToolUse: (toolName, input) => {
    console.log(`[Tool] ${toolName}`);
    if (toolName === 'mcp__my-tool__save_data') {
      capturedData = input; // データをキャプチャ
    }
  }
});

await agent.query("PRをレビューしてください");
```

### 3. MCPサーバーの設定

```typescript
const agent = new ClaudeAgent({
  systemPrompt: "",
  model: "claude-sonnet-4-5",
  pathToClaudeCodeExecutable: "/path/to/claude",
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
    'mcp__my-mcp-server__my_tool'
  ]
});
```

### 4. 会話の継続

```typescript
const agent = new ClaudeAgent({
  systemPrompt: 'あなたは親切なアシスタントです',
  model: 'claude-sonnet-4-5',
});

// 会話1
const response1 = await agent.query('hello.tsファイルを作成して');
console.log(response1.text);

// 会話2(前の会話を覚えている)
const response2 = await agent.query('そのファイルを実行して');
console.log(response2.text);

// セッション情報
console.log('セッションID:', agent.getSessionId());
console.log('アクティブ:', agent.isActiveSession());
```

### 5. ストリーミングレスポンス

```typescript
// リアルタイムでレスポンスを受け取る
for await (const message of agent.queryStream('長い説明をしてください')) {
  if (message.type === 'assistant') {
    for (const block of message.message.content) {
      if (block.type === 'text') {
        process.stdout.write(block.text);
      }
    }
  }
}
```

## API リファレンス

### ClaudeAgentOptions

| オプション | 型 | 説明 |
|----------|---|------|
| `systemPrompt` | `string` | システムプロンプト（必須） |
| `model` | `ClaudeModel` | 使用するモデル |
| `allowedTools` | `string[]` | 許可するツールのリスト |
| `disallowedTools` | `string[]` | 禁止するツールのリスト |
| `mcpServers` | `Record<string, McpServerConfig>` | MCPサーバー設定 |
| `permissionMode` | `PermissionMode` | 権限モード |
| `cwd` | `string` | 作業ディレクトリ |
| `maxTurns` | `number` | 最大ターン数（デフォルト: 100） |
| `maxThinkingTokens` | `number` | Extended Thinking用トークン数（推奨: 10000） |
| `pathToClaudeCodeExecutable` | `string` | Claude Code CLIのパス |
| `sanitizeLogs` | `boolean` | ログのサニタイズ（デフォルト: true） |
| `onToolUse` | `(toolName, input) => void` | ツール呼び出し時のコールバック |
| `onText` | `(text) => void` | テキスト出力時のコールバック |
| `onThinking` | `(thinking) => void` | 思考過程出力時のコールバック |

### コールバック詳細

#### onToolUse

MCPツールの入力パラメータをキャプチャ。

**用途**:
- MCPツールが生成したデータを取得
- ツール呼び出しのログ記録
- デバッグ

#### onText

Claudeの通常のテキスト応答を受け取る（全モデル対応）

**用途**:
- リアルタイムなテキスト表示
- ログ記録
- 進捗モニタリング

#### onThinking

Extended Thinking対応モデル（Claude 4 Opus/Sonnet）の思考過程を受け取る

**用途**:
- 推論過程の可視化
- デバッグ
- 思考ログの分析

**要件**:
- `model`: Claude 4 Opus/Sonnet
- `maxThinkingTokens`: 1024以上を設定

## セキュリティ機能

### sanitizeLogs

GitHub Actionsなどのログに機密情報が漏洩するのを防ぎます。

**サニタイズ対象**:
- MCPサーバー設定の `env` フィールド
- 環境変数名（GITHUB_TOKEN、ANTHROPIC_API_KEY等）

**デフォルト**: 有効（`true`）

```typescript
// 本番環境: サニタイズ有効（推奨）
const agent = new ClaudeAgent({
  systemPrompt: "",
  sanitizeLogs: true, // デフォルト
});

// デバッグ時のみ無効化
const debugAgent = new ClaudeAgent({
  systemPrompt: "",
  sanitizeLogs: false,
});
```

## pathToClaudeCodeExecutable

Claude Code CLIのパスを明示的に指定できます。

**設定するメリット**:
- 早期エラー検出（コンストラクタ時にCLIの存在を確認）
- カスタムインストール場所への対応（Homebrew、企業環境など）
- 複数バージョンの使い分け（stable/beta/dev）
- CI/CD環境での一時パス対応

**設定が必須なケース**:
- Homebrewなどのカスタムインストール場所
- 複数バージョンの共存
- CI/CD環境での一時パス
- Docker/コンテナ環境（PATH制限）

## テスト

### 実行方法

```bash
# 基本機能のテスト
bun run tests/test-basic.ts

# 並列実行のテスト
bun run tests/test-parallel.ts

# ストリーミングテスト
bun run tests/test-parallel-streaming.ts
```

テスト出力は `tests/output/` に保存されます（.gitignore済み）。

## 要件

- **Bun**: v1.2.0+
- **Claude Code CLI**: インストール済み（または`CLAUDE_PATH`環境変数で指定）
- **@anthropic-ai/claude-agent-sdk**: 0.1.50+

## ディレクトリ構造

```
claude-agent-base/
├── src/
│   ├── index.ts            # エントリーポイント
│   ├── ClaudeAgent.ts      # メインクラス
│   └── sanitize.ts         # セキュリティ機能
├── examples/               # 実用例
│   ├── basic-usage.ts
│   ├── with-callbacks.ts
│   ├── mcp-integration.ts
│   └── pr-review.ts
├── tests/                  # テストファイル
│   ├── test-basic.ts
│   ├── test-parallel.ts
│   ├── test-parallel-streaming.ts
│   ├── debug-test.ts
│   └── output/             # テスト出力（.gitignore）
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md
```

## 実装の背景

このライブラリは、cc-pulse プロジェクトの自動PRレビュー機能開発中に生まれました。

**開発の経緯**:
1. Claude Agent SDKの基本機能だけでは不十分
2. MCPツールの出力をキャプチャする必要があった（onToolUse）
3. GitHub Actionsでの機密情報漏洩リスクがあった（sanitizeLogs）
4. Extended Thinkingの思考過程を可視化したかった（onThinking）

**設計思想**:
- シンプルで再利用可能な基盤クラス
- 他のプロジェクトでも使える汎用性
- 型安全性とセキュリティの両立

## ライセンス

MIT

## 貢献

プルリクエスト歓迎！

---

**バージョン**: 1.0.0
**作成日**: 2025-11-22
**メンテナー**: Akamine2001
