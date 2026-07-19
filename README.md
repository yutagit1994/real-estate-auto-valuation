# Real Estate Auto Valuation System

🏠 **自動不動産査定システム** - Gmailから不動産物件紹介メールを自動取得し、AIで物件情報を抽出、複数の査定方式を用いて物件価格を算出し、買付推奨価格を提示するシステムです。

**完全性**: Issue #1-9 実装完了、本番デプロイ準備済み ✅

---

## 📊 システム概要

### 完全なワークフロー

```
Gmail受信
   ↓
1️⃣ Gmail OAuth認証
   ↓
2️⃣ メール取得 & 物件抽出
   ↓
3️⃣ AI物件情報抽出
   ↓
4️⃣ 3方式査定計算
   ↓
5️⃣ 総合査定価格
   ↓
6️⃣ 推奨買付価格計算
   ↓
7️⃣ AI返信メール生成
   ↓
8️⃣ Gmail下書き保存
   ↓
9️⃣ ユーザー確認後Gmail送信
```

### 主要機能

| 機能 | 説明 | Status |
|------|------|--------|
| **Gmail統合** | Gmail OAuthで認証、メール自動取得 | ✅ |
| **物件抽出** | OpenAI APIで30項目の物件情報を自動抽出 | ✅ |
| **3方式査定** | 収益還元法・比較法・原価法で価格計算 | ✅ |
| **総合査定** | 3方式の加重平均で最終価格決定 | ✅ |
| **価格推奨** | 買付推奨価格・上限価格を自動計算 | ✅ |
| **投資判断** | strong_buy/buy/negotiate/pass/insufficient_data | ✅ |
| **返信生成** | OpenAI GPT-4o-miniで日本語返信を自動作成 | ✅ |
| **下書き保存** | RFC 2822形式でGmail下書きに保存 | ✅ |
| **ユーザー管理** | Google OAuth統合、複数ユーザー対応 | ✅ |
| **データ分離** | userId完全分離、他ユーザーアクセス不可 | ✅ |
| **フロントエンド** | ダッシュボード・物件詳細・査定結果表示 | ✅ |

---

## 🏗️ アーキテクチャ

### スタック

- **フロントエンド**: Next.js 14 + React 18 + TypeScript + Tailwind CSS
- **バックエンド**: Next.js API Routes + Node.js
- **データベース**: MongoDB Atlas
- **認証**: Google OAuth 2.0 + HttpOnly Cookies
- **API**: Gmail API, OpenAI API
- **デプロイ**: Vercel + MongoDB Atlas
- **テスト**: Vitest (159テスト, 100% pass)
- **品質**: ESLint 0エラー, TypeScript strict mode

### ディレクトリ構造

```
src/
├── app/
│   ├── api/                    # API Routes
│   │   ├── auth/              # OAuth & Session
│   │   ├── gmail/             # Gmail Integration
│   │   ├── properties/        # Property CRUD
│   │   ├── valuations/        # Valuation CRUD
│   │   └── replies/           # Reply Generation & Draft
│   ├── dashboard/             # ダッシュボード
│   ├── login/                 # ログインページ
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Home
│   └── globals.css
├── components/                # React Components
│   ├── Header.tsx
│   ├── PropertyList.tsx
│   ├── PropertyDetail.tsx
│   ├── ValuationResultCard.tsx
│   └── InvestmentDecisionBadge.tsx
├── lib/                       # Utilities & Business Logic
│   ├── auth.ts               # Google OAuth
│   ├── gmail.ts              # Gmail API
│   ├── mongodb.ts            # DB Connection
│   ├── mongodb-models.ts     # CRUD Operations
│   ├── property-extraction.ts # AI Extraction
│   ├── valuation-engine.ts   # Valuation Logic
│   ├── reply-generation.ts   # Reply Generation
│   ├── gmail-draft.ts        # Draft Creation
│   ├── session.ts            # Cookie Management
│   ├── user-management.ts    # User Operations
│   ├── format.ts             # Formatting Utilities
│   └── google-api.ts         # Google User Info
├── types/                     # TypeScript Definitions
│   ├── auth.ts
│   ├── gmail.ts
│   ├── mongodb-models.ts
│   ├── property-extraction.ts
│   ├── valuation-engine.ts
│   ├── reply-generation.ts
│   ├── gmail-draft.ts
│   └── user.ts
└── middleware.ts              # Authentication Middleware
```

---

## 🚀 クイックスタート

### 前提条件

- Node.js 18+
- npm または yarn
- MongoDB Atlas アカウント
- Google Cloud プロジェクト（Gmail API有効）
- OpenAI API キー

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd real-estate-auto-valuation

# 依存関係をインストール
npm install

# 環境ファイルを作成
cp .env.example .env.local

# .env.local に認証情報を入力
# 詳細は DEPLOYMENT.md を参照
```

### 開発環境での実行

```bash
# 開発サーバー起動
npm run dev

# http://localhost:3000 にアクセス
```

### テスト実行

```bash
# 全テスト実行
npm test

# 特定のテストファイル実行
npm test -- src/lib/auth.test.ts

# テスト UI でインタラクティブ実行
npm run test:ui
```

### 品質チェック

```bash
# ESLint
npm run lint

# TypeScript型チェック
npm run typecheck

# プロダクション build
npm run build

# セキュリティ脆弱性チェック
npm audit
```

---

## 🔑 環境変数設定

`.env.local` に以下を設定（詳細は `.env.example` と `DEPLOYMENT.md` を参照）:

```bash
# Google OAuth
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/callback

# MongoDB
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/real-estate-valuation

# OpenAI
OPENAI_API_KEY=sk-xxx

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

⚠️ **重要**: `.env.local` は `.gitignore` に含まれており、絶対にコミットされません

---

## 📋 API エンドポイント

### 認証
- `GET /api/auth/google` - OAuth開始
- `GET /api/auth/callback` - OAuth コールバック
- `POST /api/auth/logout` - ログアウト

### 物件管理
- `GET /api/properties` - 物件一覧取得
- `POST /api/properties` - 物件作成
- `GET /api/properties/[id]` - 物件詳細取得
- `POST /api/properties/extract` - AI物件抽出

### 査定
- `POST /api/valuations` - 査定作成
- `GET /api/valuations/[id]` - 査定取得

### 返信
- `POST /api/replies/generate` - 返信メール生成
- `GET /api/replies/[id]` - 返信取得
- `POST /api/replies/[id]/send-draft` - Gmail下書き保存

### Gmail
- `GET /api/gmail/messages` - Gmail メール取得

---

## ✅ テスト & 品質

### テストカバレッジ: 159/159 ✅

```
Auth (8):             ✅ 8/8
Gmail (12):           ✅ 12/12
Property Extract (18):✅ 18/18
Valuation (23):       ✅ 23/23
Valuation Engine (14):✅ 14/14
MongoDB Models (8):   ✅ 8/8
User Management (9):  ✅ 9/9
Reply Generation (29):✅ 29/29
Gmail Draft (38):     ✅ 38/38
```

### 品質指標

| 指標 | 結果 |
|------|------|
| ESLint | 0 errors |
| TypeScript | 0 errors (strict mode) |
| Tests | 159/159 pass |
| Build | Successful |
| npm audit | Documented |

---

## 🔐 セキュリティ

✅ **実装済みセキュリティ**

- OAuth 2.0 認証（Google）
- HttpOnly Secure Cookie
- CSRF 保護（state token）
- ユーザーデータ完全分離（userId filter）
- 秘密情報ログ出力なし
- API トークン自動更新
- MongoDB 接続暗号化

✅ **確認済み**

- ハードコード秘密情報なし
- Git 履歴に機密情報なし
- 自動送信機能なし（下書きまで）
- HTTPS のみ（Vercel）

---

## 📦 本番デプロイメント

### Vercelへのデプロイ

詳細は `DEPLOYMENT.md` を参照

```bash
# 本番ビルド確認
npm run build

# ローカルテスト
npm run test

# Vercelへプッシュ
git push origin main
```

### 必要な環境変数

| 変数 | 例 | 備考 |
|------|-----|------|
| GOOGLE_CLIENT_ID | xxx.apps.googleusercontent.com | Google Cloud |
| GOOGLE_CLIENT_SECRET | xxx | Google Cloud |
| GOOGLE_REDIRECT_URI | https://app.vercel.app/api/auth/callback | 本番 URL |
| MONGODB_URI | mongodb+srv://... | MongoDB Atlas |
| OPENAI_API_KEY | sk-xxx | OpenAI Platform |
| NEXT_PUBLIC_APP_URL | https://app.vercel.app | Vercel URL |
| NODE_ENV | production | Vercel 自動設定 |

### デプロイ前チェックリスト

- [ ] `npm run lint` - 0 errors
- [ ] `npm run typecheck` - 0 errors
- [ ] `npm run test` - all pass
- [ ] `npm run build` - successful
- [ ] `npm audit` - reviewed
- [ ] `.env.local` は `.gitignore` に含まれる
- [ ] 秘密情報がコードにハードコードされていない
- [ ] Git 履歴に秘密情報がない
- [ ] 完全なワークフローが動作確認済み

---

## 📚 ドキュメント

- [`DEPLOYMENT.md`](./DEPLOYMENT.md) - 本番デプロイメント完全ガイド
- [`API_ENDPOINTS.md`](./API_ENDPOINTS.md) - API詳細仕様（別ファイル）

---

## 🐛 トラブルシューティング

### Gmail ログイン できない
→ Google Cloud Console で Redirect URI 設定確認

### MongoDB 接続エラー
→ MongoDB Atlas で IP ホワイトリスト確認

### OpenAI エラー
→ API キー有効性と使用制限確認

詳細は `DEPLOYMENT.md` の トラブルシューティング セクション を参照

---

## 📊 パフォーマンス

- API レスポンス: < 5秒
- データベースクエリ: < 500ms
- 画面読み込み: < 3秒
- バンドルサイズ: 94 KB

---

## 📄 ライセンス

MIT

---

**開発者**: Real Estate Auto Valuation Team
**最終更新**: 2026年7月19日
**本番状態**: 🟢 デプロイ準備完了
