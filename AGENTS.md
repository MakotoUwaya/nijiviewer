# Nijiviewer — AI エージェント向け開発ガイド

Turborepo モノレポ（メインアプリ: `apps/nijiviewer`）。新規アプリのパッケージ名は `@oichan/` プレフィックスを使用する。
ルート構成・データフロー・主要 DB テーブル・Context 一覧は [アーキテクチャ詳細リファレンス](./references/nijiviewer-architecture.md) を参照。進捗・設計判断は `memory-bank/` に記録する。

---

## 検証・開発ループ

スクリプト一覧と設定の実体はルート `package.json`・各アプリ `package.json`・`.oxlintrc.json`・`.oxfmtrc.json`・`.mise.toml` を正とする（ESLint/Prettier 不使用、Oxlint/Oxfmt を使用）。

- **実装中の高速ループ（`apps/nijiviewer`）**:
  - 単体テストのみ: `pnpm viewer test:unit <ファイル名>`（Storybook Chromium を起動せず数秒で完了）
  - 単一アプリビルド（型チェック含む）: `pnpm viewer build`
- **コミット・push 前の必須セルフチェック**:
  - `pnpm build`（または変更対象アプリの `build`）
  - `pnpm lint`（Oxlint + RSC `@heroui/react` 直接インポート検査）
  - `pnpm test`（Vitest unit + Storybook Chromium。初回は `pnpm exec playwright install chromium` が必要）
- **pre-commit フック**: `.husky/pre-commit` + `.lintstagedrc.json` により、ステージ済みファイルへ `oxfmt` / `oxlint` が自動実行される。

---

## 重要制約・暗黙規約

### Next.js Server Component と HeroUI

`apps/nijiviewer/app/` 配下の Server Component（`'use client'` が無いファイル）から `@heroui/react` を直接インポートしないこと（`next build` 時に `createContext is not a function` で失敗する）。UI 部品が必要な場合は `'use client'` コンポーネントへ切り出す（`pnpm lint` 内の `scripts/check-rsc-heroui.mjs` で機械検査される）。

### エラーハンドリング

`lib/data.ts` の Holodex API 呼び出しはすべて `neverthrow` の `Result` 型を返す。呼び出し元は `Ok`/`Err` を明示的にハンドリングすること。

### Supabase マイグレーション

- **Data API 最小権限原則**: `public` スキーマに追加したテーブル/シーケンス/関数は、必要な操作のみ `anon` / `authenticated` / `service_role` に明示的に `GRANT` すること（デフォルト権限に依存しない）。
- **RLS と GRANT**: 公開テーブルは RLS を有効化し、`GRANT` と対応ポリシーを同一マイグレーションに含めること。
- **シーケンス**: ID 採番でシーケンスを使う場合は対象ロールへの `USAGE` / `SELECT` を明示すること。

### 画像ルーティング

外部画像は `lib/image-utils.ts` の `getImageUrl()` を通して参照すること。Referer 付与が必須な許可ドメイン（`hdslb.com` / `bilibili.com`）のみ `/api/image-proxy` を経由し、YouTube / Holodex 等の通常画像は Vercel Fast Origin Transfer 消費を抑えるためブラウザから直接読み込む（data URI・相対パスもそのまま通過）。`/api/image-proxy` は許可ドメイン制限および同一オリジン検証（`Sec-Fetch-Site` / `Referer` / `Origin`）を必須とする。

### テスト・Storybook

- Storybook ストーリーの `Meta` / `StoryObj` は型解決維持のため `@storybook/react` からインポートすること。
- 共通モックは `apps/nijiviewer/test/setup.ts` に集約されている。
- `HOLODEX_APIKEY` の変更は Turbo の全ビルドキャッシュを無効化する。`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` はビルド時にも必須（未設定時はエラー）。

---

## Chromatic

This repository is tested by Chromatic. After pushing UI changes, check the Chromatic build for that commit, and before saying a branch can merge, check it is ready in Chromatic.
If the Chromatic tools are missing, tell the person to sign in to the Chromatic MCP.
