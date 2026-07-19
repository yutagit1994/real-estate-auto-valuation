# GitHub Push コマンド

本番デプロイメント前の最終チェック完了。

---

## ✅ 確認事項

すべてのセキュリティチェックが完了しました：

```
✅ .env files は Git 管理外
✅ API キーはハードコードされていない
✅ Google Client Secret はハードコードされていない
✅ Gmail Access Token はコードに含まれていない
✅ Gmail Refresh Token はコードに含まれていない
✅ MongoDB URI にパスワードが含まれていない
✅ 未コミット変更なし
✅ 全 10 コミットが整理済み
```

---

## 📤 GitHub Setup & Push

### Step 1: GitHub で リポジトリを作成

1. https://github.com/new にアクセス
2. Repository name: `real-estate-auto-valuation`
3. Description: `自動不動産査定システム - Gmail Integration with AI Valuation`
4. Public or Private を選択
5. 「Create repository」をクリック

### Step 2: ローカルマシンで Remote を設定

GitHub で作成されたリポジトリの URL をコピーして、下記のコマンドを実行：

**HTTPS を使用する場合:**
```bash
cd C:\Users\User\Documents\real-estate-auto-valuation
git remote add origin https://github.com/YOUR_USERNAME/real-estate-auto-valuation.git
```

**または SSH を使用する場合:**
```bash
cd C:\Users\User\Documents\real-estate-auto-valuation
git remote add origin git@github.com:YOUR_USERNAME/real-estate-auto-valuation.git
```

### Step 3: Push を実行

```bash
git push -u origin main
```

---

## 🔍 Push 後の確認

### コマンドラインでの確認

```bash
# リモート設定の確認
git remote -v

# ブランチの確認
git branch -v

# 最新コミットの確認
git log --oneline | head -1
```

### GitHub での確認

1. https://github.com/YOUR_USERNAME/real-estate-auto-valuation
2. 以下を確認：
   - ✅ 10 個のコミットが表示
   - ✅ README.md が表示
   - ✅ DEPLOYMENT.md が表示
   - ✅ src/ ディレクトリが表示
   - ❌ .env ファイルが表示されていない（正常）

---

## 📋 完全なプッシュコマンド（コピペ用）

**HTTPS を使用する場合:**

```bash
cd C:\Users\User\Documents\real-estate-auto-valuation
git remote add origin https://github.com/YOUR_USERNAME/real-estate-auto-valuation.git
git branch -M main
git push -u origin main
```

**SSH を使用する場合:**

```bash
cd C:\Users\User\Documents\real-estate-auto-valuation
git remote add origin git@github.com:YOUR_USERNAME/real-estate-auto-valuation.git
git branch -M main
git push -u origin main
```

---

## ⚠️ 重要な注意事項

- **YOUR_USERNAME をあなたの GitHub ユーザー名に置き換えてください**
- Vercel へのデプロイメントはまだ実行しないでください
- GitHub Push 後、GITHUB_SETUP.md の「よくある問題」を参照してください

---

## 🎯 次のステップ（別途指示後）

1. Vercel でプロジェクトを作成
2. GitHub リポジトリを Vercel に連携
3. 環境変数を Vercel で設定
4. 本番デプロイメントを実行

詳細は DEPLOYMENT.md を参照

---

**Push の準備完了です！**

GitHub リポジトリを作成後、上記のコマンドを実行してください。
