# 本番環境デプロイメント ガイド

Real Estate Auto Valuation System を Vercel と MongoDB Atlas にデプロイするための完全なガイドです。

## 📋 目次

1. [デプロイ前チェックリスト](#デプロイ前チェックリスト)
2. [Google OAuth 本番設定](#google-oauth-本番設定)
3. [MongoDB Atlas セットアップ](#mongodb-atlas-セットアップ)
4. [OpenAI API 設定](#openai-api-設定)
5. [Vercel 環境変数](#vercel-環境変数)
6. [Vercel デプロイメント](#vercel-デプロイメント)
7. [本番環境検証](#本番環境検証)
8. [トラブルシューティング](#トラブルシューティング)

---

## ✅ デプロイ前チェックリスト

本番デプロイ前に以下をすべて確認してください：

### コード品質
- [ ] `npm run lint` - 0 エラー
- [ ] `npm run typecheck` - 0 エラー
- [ ] `npm run test` - すべてのテストが passed
- [ ] `npm run build` - ビルド成功
- [ ] `npm audit` - 重大な脆弱性がないことを確認

### セキュリティ
- [ ] `.env.local` が `.gitignore` に含まれていること
- [ ] 実際のシークレットがコードにハードコードされていないこと
- [ ] 秘密情報が Git 履歴に含まれていないこと
- [ ] API キーが環境変数経由のみで使用されていること
- [ ] ログに秘密情報が出ないことを確認

### 機能確認
- [ ] Gmail → 物件抽出 → 査定 → 返信生成 → 下書き保存 の一連フローが動作すること
- [ ] ユーザー認証が正常に機能すること
- [ ] MongoDB 接続が正常に機能すること
- [ ] Gmail API が正常に機能すること
- [ ] OpenAI API が正常に機能すること
- [ ] 自動送信が実装されていないこと（下書き保存までで停止）

---

## 🔐 Google OAuth 本番設定

### Step 1: Google Cloud Console でプロジェクト作成

1. [Google Cloud Console](https://console.cloud.google.com) にアクセス
2. 新しいプロジェクトを作成
3. プロジェクト名: "Real Estate Valuation"

### Step 2: Gmail API と Google+ API を有効化

1. 「API と サービス」→「ライブラリ」
2. 以下の API を検索して有効化：
   - Gmail API
   - Google+ API

### Step 3: OAuth 2.0 認証情報を作成

1. 「API と サービス」→「認証情報」
2. 「認証情報を作成」→「OAuth クライアント ID」
3. 「アプリケーションの種類」→「ウェブ アプリケーション」
4. アプリケーション名: "Real Estate Valuation"

### Step 4: 承認済みリダイレクト URI を設定

**開発環境:**
```
http://localhost:3000/api/auth/callback
```

**本番環境（Vercel）:**
```
https://your-vercel-app.vercel.app/api/auth/callback
```

⚠️ `your-vercel-app` を実際の Vercel デプロイ名に置き換えてください

### Step 5: 認証情報をコピー

表示された以下の情報をコピーして保存：
- **Client ID**: `GOOGLE_CLIENT_ID` として使用
- **Client Secret**: `GOOGLE_CLIENT_SECRET` として使用

⚠️ **重要**: Client Secret は絶対に公開しないでください

---

## 📊 MongoDB Atlas セットアップ

### Step 1: MongoDB Atlas アカウント作成

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) にアクセス
2. 無料アカウントを作成

### Step 2: クラスター作成

1. 「Clusters」→「Create Cluster」
2. 設定：
   - Cloud Provider: AWS（推奨）
   - Region: ap-northeast-1（東京）
   - Cluster Tier: M0 Sandbox（無料）

### Step 3: データベースユーザー作成

1. 「Security」→「Database Access」
2. 「Add New Database User」
3. 設定：
   - Username: 任意（例: `valuation-app`）
   - Password: **強力なパスワード**（20文字以上推奨）
   - Built-in Role: `readWriteAnyDatabase`

⚠️ パスワードは安全に保管してください

### Step 4: IP ホワイトリスト設定

1. 「Security」→「Network Access」
2. Vercel IP のホワイトリスト追加:
   - 開発: ローカル PC の IP
   - 本番: `0.0.0.0/0`（すべての IP を許可）※セキュリティ注意

### Step 5: 接続文字列を取得

1. 「Clusters」→ 自分のクラスター
2. 「Connect」→「Connect your application」
3. Driver: Node.js, Version: 4.x以上
4. 接続文字列をコピー

例：
```
mongodb+srv://valuation-app:PASSWORD@cluster.mongodb.net/myFirstDatabase?retryWrites=true&w=majority
```

### Step 6: 環境変数に設定

```
MONGODB_URI=mongodb+srv://valuation-app:PASSWORD@cluster.mongodb.net/real-estate-valuation?retryWrites=true&w=majority
```

✅ データベース名を `real-estate-valuation` に変更

---

## 🤖 OpenAI API 設定

### Step 1: OpenAI アカウント作成

1. [OpenAI Platform](https://platform.openai.com) にアクセス
2. アカウント登録または ログイン

### Step 2: API キー作成

1. 「API keys」メニュー
2. 「Create new secret key」
3. キーをコピー（画面を離れるともう見られません）

### Step 3: 使用制限設定（推奨）

1. 「Billing」→「Usage limits」
2. Hard limit を設定（例: $50/月）

### Step 4: 環境変数に設定

```
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
```

⚠️ **重要**: このキーは絶対に公開しないでください

### 利用可能なモデル

```
- 物件情報抽出: gpt-4o-mini
- 返信メール生成: gpt-4o-mini
```

---

## 🚀 Vercel 環境変数

### Step 1: Vercel にプロジェクト追加

1. [Vercel](https://vercel.com) にサインイン
2. 「Add New Project」
3. リポジトリを選択

### Step 2: 環境変数を設定

Vercel ダッシュボード → 「Settings」→「Environment Variables」

以下の環境変数を **Production** に設定：

```
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_REDIRECT_URI=https://your-vercel-app.vercel.app/api/auth/callback
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/real-estate-valuation
OPENAI_API_KEY=sk-xxx
NEXT_PUBLIC_APP_URL=https://your-vercel-app.vercel.app
NODE_ENV=production
```

### Step 3: デプロイ前に確認

- [ ] すべての環境変数が設定されていること
- [ ] Redirect URI が正しいこと
- [ ] MongoDB ユーザーが存在すること
- [ ] API キーが有効なこと

---

## 🌐 Vercel デプロイメント

### Step 1: 本番ビルド検証

ローカル環境で本番ビルドをテスト：

```bash
npm run build
npm run test
npm run lint
npm run typecheck
```

すべて成功することを確認してください。

### Step 2: リポジトリにコミット

```bash
git add .
git commit -m "chore: prepare production deployment"
git push origin main
```

### Step 3: Vercel で自動デプロイ

1. Vercel ダッシュボード → デプロイ状況確認
2. ビルドログを確認（エラーがないこと）
3. デプロイ完了まで待つ

### Step 4: デプロイ完了確認

- [ ] ビルド成功
- [ ] 本番 URL にアクセス可能
- [ ] ログインフロー動作確認

---

## ✔️ 本番環境検証

### テスト フロー

以下の完全なフローをテストしてください：

```
1. ログイン
   ↓
   Google OAuth で認証
   ↓
2. 物件メール取得
   ↓
   Gmail から最新メール取得
   ↓
3. 物件情報抽出
   ↓
   OpenAI が物件情報を抽出
   ↓
4. 査定実施
   ↓
   3つの査定方式で価格計算
   ↓
5. 返信生成
   ↓
   OpenAI が日本語返信を生成
   ↓
6. 下書き保存
   ↓
   Gmail ドラフトに保存
   ↓
7. 最終確認
   ↓
   ユーザーが Gmail で確認
```

### パフォーマンス確認

- API レスポンスタイム: < 5秒
- データベースクエリ: < 500ms
- 画面読み込み: < 3秒

### セキュリティ確認

```bash
# ログにシークレット情報が出ていないか確認
npm audit

# 脆弱性のない依存関係確認
npm audit --audit-level=moderate
```

---

## 🔍 トラブルシューティング

### Gmail ログインできない

**原因**: Client ID または Redirect URI が間違っている

**解決:**
1. Google Cloud Console で設定を確認
2. Vercel 環境変数が正しいか確認
3. OAuth 同意画面が設定されているか確認

### MongoDB 接続エラー

**原因**: 
- IP ホワイトリストに入っていない
- ユーザー名またはパスワードが間違っている
- インターネット接続がない

**解決:**
1. MongoDB Atlas で IP ホワイトリストを確認
2. 接続文字列のユーザー名・パスワードを確認
3. ローカルで `mongosh` で接続テスト

### OpenAI API エラー

**原因**: API キーが無効または使用制限に達した

**解決:**
1. API キーが有効か確認
2. 使用額制限を確認
3. API キーを新規作成

### Vercel デプロイ失敗

**原因**: 型エラーまたはビルドエラー

**解決:**
```bash
npm run typecheck  # 型チェック
npm run build      # ビルド確認
npm audit fix      # 脆弱性修正
```

---

## 📝 セキュリティベストプラクティス

✅ **実装済み:**
- [ ] HTTPS のみ（Vercel 自動対応）
- [ ] HttpOnly クッキー（認証トークン）
- [ ] CSRF 保護（OAuth state トークン）
- [ ] ユーザーデータ分離（userId フィルタリング）
- [ ] シークレット情報ログ出力なし

✅ **定期実施:**
- [ ] 月 1 回: `npm audit` で脆弱性確認
- [ ] 月 1 回: API キー ローテーション
- [ ] 月 1 回: MongoDB バックアップ確認
- [ ] 月 1 回: ログアクセス確認

---

## 📊 モニタリング

### Vercel ダッシュボード
- Edge Function 実行時間
- API レスポンスタイム
- エラーレート

### MongoDB Atlas
- クエリパフォーマンス
- ストレージ使用量
- 接続数

### OpenAI ダッシュボード
- API 使用量（トークン数）
- 費用
- レート制限

---

## 📞 サポート

問題が発生した場合：

1. **Vercel ログ確認**: `vercel logs`
2. **ブラウザコンソール**: 開発者ツール（F12）
3. **MongoDB ログ**: Atlas ダッシュボード

---

**デプロイ成功を祈ります！** 🚀
