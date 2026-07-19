# GitHub セットアップ ガイド

本番デプロイメント前に、プロジェクトを GitHub にプッシュするための完全なガイドです。

## 📋 現在の状態

```
✅ Local Repository Status:
   - Branch: main
   - Latest Commit: 821065c (chore: prepare production deployment)
   - Uncommitted Changes: None
   - Working Tree: Clean

✅ Security Status:
   - .env files: 除外済み (.gitignore)
   - API Keys: ハードコードなし
   - Passwords: ハードコードなし
   - Secrets in History: なし

✅ Documentation Status:
   - README.md: 完全
   - DEPLOYMENT.md: 完全
   - PRODUCTION_AUDIT.md: 完全
   - .env.example: 完全（プレースホルダーのみ）
```

---

## 🚀 GitHub へのセットアップ

### Option 1: 新規 GitHub リポジトリを作成

**GitHub で:**

1. https://github.com/new にアクセス
2. リポジトリ名を入力: `real-estate-auto-valuation`
3. Description: `自動不動産査定システム - Gmail Integration with AI Valuation`
4. Public / Private を選択（推奨: Private）
5. README は作成しない（ローカルが優先）
6. .gitignore は作成しない（ローカルが優先）
7. License は不要（MIT ライセンスはコードに含む）
8. 「Create repository」クリック

**ローカル マシンで:**

```bash
cd C:\Users\User\Documents\real-estate-auto-valuation

# GitHub リポジトリを remote origin として追加
git remote add origin https://github.com/YOUR_USERNAME/real-estate-auto-valuation.git

# ブランチ名を main に確認
git branch -M main

# GitHub にプッシュ
git push -u origin main
```

---

### Option 2: 既存 GitHub リポジトリに接続

**ローカル マシンで:**

```bash
cd C:\Users\User\Documents\real-estate-auto-valuation

# 既存リポジトリを remote origin として追加
git remote add origin https://github.com/YOUR_USERNAME/your-repo-name.git

# ブランチ名を main に確認
git branch -M main

# GitHub にプッシュ
git push -u origin main
```

---

## 🔐 認証設定

### SSH キーを使用（推奨）

**Step 1: SSH キー生成**
```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
# または
ssh-keygen -t rsa -b 4096 -C "your-email@example.com"
```

**Step 2: SSH キーを GitHub に追加**
1. https://github.com/settings/keys
2. 「New SSH key」クリック
3. 公開キー内容をペースト
4. 「Add SSH key」クリック

**Step 3: SSH で接続**
```bash
# SSH URL を使用
git remote set-url origin git@github.com:YOUR_USERNAME/real-estate-auto-valuation.git

# テスト
ssh -T git@github.com
```

### HTTPS + Personal Access Token（代替案）

**Step 1: Personal Access Token を生成**
1. https://github.com/settings/tokens
2. 「Generate new token (classic)」
3. Scopes: `repo` (フルコントロール)を選択
4. トークンをコピー（後で見られません）

**Step 2: HTTPS で接続**
```bash
# HTTPS URL を使用
git remote set-url origin https://github.com/YOUR_USERNAME/real-estate-auto-valuation.git

# Git credentials キャッシュを設定
git config --global credential.helper cache

# 最初のプッシュ時にトークンをパスワードとして使用
git push -u origin main
# ユーザー名: YOUR_USERNAME
# パスワード: YOUR_PERSONAL_ACCESS_TOKEN
```

---

## 📤 プッシュ コマンド

### 前提条件チェック

```bash
cd C:\Users\User\Documents\real-estate-auto-valuation

# 1. ブランチ確認
git branch -v
# 出力: * main 821065c chore: prepare production deployment

# 2. リモート確認
git remote -v
# 出力: origin  https://github.com/YOUR_USERNAME/real-estate-auto-valuation.git (fetch)
#       origin  https://github.com/YOUR_USERNAME/real-estate-auto-valuation.git (push)

# 3. ステータス確認
git status
# 出力: On branch main
#       nothing to commit, working tree clean

# 4. コミット確認
git log --oneline | head -1
# 出力: 821065c chore: prepare production deployment
```

### プッシュ実行

**初回プッシュ（ブランチがリモートに存在しない場合）:**
```bash
git push -u origin main
```

**通常のプッシュ（ブランチがリモートに存在する場合）:**
```bash
git push
```

**詳細出力でプッシュ:**
```bash
git push -u origin main -v
```

---

## ✅ プッシュ後の確認

### GitHub で確認

1. https://github.com/YOUR_USERNAME/real-estate-auto-valuation
2. 10 個のコミットが表示されていることを確認
3. ファイル一覧を確認：
   - ✅ README.md
   - ✅ DEPLOYMENT.md
   - ✅ PRODUCTION_AUDIT.md
   - ✅ .env.example
   - ✅ src/ ディレクトリ
   - ✅ .gitignore
   - ❌ .env (表示されない - 正常)

### コミット履歴確認

```
821065c chore: prepare production deployment
7e86fbe feat: add gmail reply draft creation
d502fd4 feat: add valuation reply generation
761995e feat: add property valuation dashboard and frontend UI
95476fc feat: add application user session management
4828e57 feat: add mongodb persistence for properties and valuations
6e28ca6 feat: integrate real estate valuation engine
c70c6dc feat: add ai property information extraction
2d92973 feat: add gmail message retrieval
9989f15 feat: add gmail oauth authentication
```

---

## Vercel 連携（デプロイメント時）

GitHub にプッシュ後、以下の手順で Vercel と連携：

1. https://vercel.com/dashboard
2. 「New Project」クリック
3. GitHub リポジトリを選択
4. 「Import」クリック
5. Environment Variables を設定
6. 「Deploy」クリック

詳細は [DEPLOYMENT.md](./DEPLOYMENT.md) を参照

---

## 🔍 よくある問題

### "Remote repository not found"

**原因**: リモート URL が間違っている

**解決:**
```bash
git remote -v
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/real-estate-auto-valuation.git
```

### "Permission denied (publickey)"

**原因**: SSH キーが設定されていない

**解決**:
- SSH キーを生成してください（上記参照）
- または HTTPS + Token を使用

### "Your branch is ahead of 'origin/main'"

**原因**: ローカルにコミットがある

**解決**:
```bash
git push origin main
```

### パスワード を何度も聞かれる

**原因**: credentials キャッシュが設定されていない

**解決**:
```bash
git config --global credential.helper cache
git config --global credential.helper 'cache --timeout 3600'
```

---

## 📝 チェックリスト

デプロイ前に確認：

- [ ] GitHub アカウントがある
- [ ] 新規リポジトリを作成した（または既存を選択）
- [ ] ローカル リモート設定が完了している
- [ ] SSH またはトークン認証が設定されている
- [ ] `git remote -v` でリモートが表示される
- [ ] `git status` が clean を表示
- [ ] `git push -u origin main` で成功
- [ ] GitHub で 10 個のコミットが見える
- [ ] .env ファイルが GitHub に見えない
- [ ] README.md が GitHub に表示されている

---

## 🎯 次のステップ

1. ✅ ローカル で `git push` を実行
2. ✅ GitHub で確認
3. ⏳ Vercel 連携（別途指示後）
4. ⏳ 本番デプロイメント（別途指示後）

---

**プッシュ前に必ずこのガイドを確認してください。**

質問やエラーが発生した場合は、このガイドの「よくある問題」を参照してください。
